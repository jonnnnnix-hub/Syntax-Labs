"""Polygon WebSocket feed — real-time trades, quotes, and aggregates.

Connects to Polygon's stock and options WebSocket streams and maintains
rolling buffers of recent data.  The scanner reads derived metrics
(trade imbalance, quote pressure, tick velocity, spread) each cycle
to enrich signal snapshots.

Channels:
  AM.{ticker}       — stock minute aggregates (completed bars)
  T.{ticker}        — stock trades (tick-by-tick)
  Q.{ticker}        — stock NBBO quotes
  Q.O:{ticker}*     — options quotes (all expirations/strikes)

Graceful degradation:
  If the WebSocket disconnects or POLYGON_API_KEY is missing, the scanner
  falls back to REST polling.  All accessor methods return None when no
  data is available.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import time
from collections import deque
from typing import Any

import websockets
import websockets.exceptions

logger = logging.getLogger("polygon.ws")

STOCKS_WS_URL = "wss://socket.polygon.io/stocks"
OPTIONS_WS_URL = "wss://socket.polygon.io/options"

# Rolling window sizes
TRADES_BUFFER_MAX = 5_000        # ~5 min of SPY trades
VELOCITY_WINDOW_SEC = 30.0       # tick velocity = trades per second over this window
IMBALANCE_WINDOW = 2_000         # recent trades for buy/sell imbalance calc
RECONNECT_BASE_DELAY = 2.0       # initial reconnect delay (seconds)
RECONNECT_MAX_DELAY = 60.0       # max reconnect delay (seconds)
HEARTBEAT_TIMEOUT = 30.0         # reconnect if no message in this many seconds


class PolygonWebSocketFeed:
    """Real-time Polygon WebSocket feed with derived metrics.

    Usage::

        feed = PolygonWebSocketFeed()
        await feed.start(["SPY", "QQQ", "IWM"])
        ...
        imbalance = feed.get_trade_imbalance("SPY")  # 0.0-1.0
        ...
        await feed.stop()
    """

    def __init__(self, api_key: str | None = None) -> None:
        self._api_key = api_key or os.getenv("POLYGON_API_KEY", "")
        self._tickers: list[str] = []
        self._tasks: list[asyncio.Task] = []
        self._stop_event = asyncio.Event()

        # Connection state
        self.connected_stocks = False
        self.connected_options = False

        # ── Per-ticker buffers ──────────────────────────────
        # Minute aggregates
        self._latest_agg: dict[str, dict[str, Any]] = {}

        # Trade ticks: deque of (timestamp_s, price, size, is_buy_estimate)
        self._trades: dict[str, deque] = {}

        # NBBO quotes: {ticker: {bid, ask, bid_size, ask_size, ts}}
        self._latest_quote: dict[str, dict[str, Any]] = {}

        # Options quotes: {option_symbol: {bid, ask, bid_size, ask_size}}
        self._options_quotes: dict[str, dict[str, Any]] = {}

        # ── Derived metrics (updated on each message) ───────
        self._trade_imbalance: dict[str, float | None] = {}
        self._quote_pressure: dict[str, float | None] = {}
        self._tick_velocity: dict[str, float | None] = {}
        self._spread_bps: dict[str, float | None] = {}

    @property
    def connected(self) -> bool:
        return self.connected_stocks or self.connected_options

    # ── Public accessors ─────────────────────────────────────

    def get_trade_imbalance(self, ticker: str) -> float | None:
        """Buy volume / total volume (0-1). >0.5 = buy-heavy."""
        return self._trade_imbalance.get(ticker)

    def get_quote_pressure(self, ticker: str) -> float | None:
        """Bid size / (bid + ask size) (0-1). >0.5 = bid-heavy (support)."""
        return self._quote_pressure.get(ticker)

    def get_tick_velocity(self, ticker: str) -> float | None:
        """Trades per second over the last 30s window."""
        return self._tick_velocity.get(ticker)

    def get_spread_bps(self, ticker: str) -> float | None:
        """Current NBBO spread in basis points."""
        return self._spread_bps.get(ticker)

    def get_options_spread(self, ticker: str, option_symbol: str) -> float | None:
        """Bid-ask spread for a specific option contract in dollars."""
        quote = self._options_quotes.get(option_symbol)
        if quote and quote.get("bid") and quote.get("ask"):
            return quote["ask"] - quote["bid"]
        return None

    def get_latest_agg(self, ticker: str) -> dict[str, Any] | None:
        """Most recent completed minute aggregate bar."""
        return self._latest_agg.get(ticker)

    # ── Lifecycle ────────────────────────────────────────────

    async def start(self, tickers: list[str]) -> None:
        """Start WebSocket connections for the given tickers."""
        if not self._api_key:
            logger.info("POLYGON_API_KEY not set — WebSocket feed disabled")
            return

        self._tickers = tickers
        for t in tickers:
            self._trades[t] = deque(maxlen=TRADES_BUFFER_MAX)
            self._trade_imbalance[t] = None
            self._quote_pressure[t] = None
            self._tick_velocity[t] = None
            self._spread_bps[t] = None

        self._stop_event.clear()

        # Stock channels: trades, quotes, minute aggs
        stock_subs = []
        for t in tickers:
            stock_subs.extend([f"AM.{t}", f"T.{t}", f"Q.{t}"])

        # Options channels: quotes for all contracts of each ticker
        options_subs = [f"Q.O:{t}*" for t in tickers]

        self._tasks = [
            asyncio.create_task(
                self._run_stream(STOCKS_WS_URL, stock_subs, "stocks"),
                name="polygon-ws-stocks",
            ),
            asyncio.create_task(
                self._run_stream(OPTIONS_WS_URL, options_subs, "options"),
                name="polygon-ws-options",
            ),
        ]
        logger.info(
            "WebSocket feed started — tickers=%s, stock_subs=%d, options_subs=%d",
            tickers, len(stock_subs), len(options_subs),
        )

    async def stop(self) -> None:
        """Stop all WebSocket connections."""
        self._stop_event.set()
        for task in self._tasks:
            task.cancel()
        for task in self._tasks:
            try:
                await task
            except asyncio.CancelledError:
                pass
        self._tasks.clear()
        self.connected_stocks = False
        self.connected_options = False
        logger.info("WebSocket feed stopped")

    # ── Connection loop with auto-reconnect ──────────────────

    async def _run_stream(
        self, url: str, subscriptions: list[str], label: str,
    ) -> None:
        """Connect, authenticate, subscribe, and process messages.

        Reconnects with exponential backoff on failure.
        """
        delay = RECONNECT_BASE_DELAY

        while not self._stop_event.is_set():
            try:
                async with websockets.connect(
                    url,
                    ping_interval=20,
                    ping_timeout=10,
                    close_timeout=5,
                ) as ws:
                    # Authenticate
                    auth_msg = json.dumps({"action": "auth", "params": self._api_key})
                    await ws.send(auth_msg)

                    auth_resp = await asyncio.wait_for(ws.recv(), timeout=10)
                    auth_data = json.loads(auth_resp)
                    if isinstance(auth_data, list):
                        auth_data = auth_data[0] if auth_data else {}
                    status = auth_data.get("status")
                    if status != "auth_success":
                        logger.error(
                            "WebSocket %s auth failed: %s", label, auth_data,
                        )
                        await asyncio.sleep(delay)
                        delay = min(delay * 2, RECONNECT_MAX_DELAY)
                        continue

                    # Subscribe
                    sub_msg = json.dumps({
                        "action": "subscribe",
                        "params": ",".join(subscriptions),
                    })
                    await ws.send(sub_msg)
                    logger.info(
                        "WebSocket %s connected — %d subscriptions",
                        label, len(subscriptions),
                    )

                    if label == "stocks":
                        self.connected_stocks = True
                    else:
                        self.connected_options = True
                    delay = RECONNECT_BASE_DELAY

                    # Message loop
                    async for raw in ws:
                        if self._stop_event.is_set():
                            break
                        try:
                            messages = json.loads(raw)
                            if not isinstance(messages, list):
                                messages = [messages]
                            for msg in messages:
                                self._handle_message(msg)
                        except (json.JSONDecodeError, KeyError) as exc:
                            logger.debug("Malformed WS message: %s", exc)

            except asyncio.CancelledError:
                break
            except (
                websockets.exceptions.ConnectionClosed,
                websockets.exceptions.WebSocketException,
                OSError,
                asyncio.TimeoutError,
            ) as exc:
                if label == "stocks":
                    self.connected_stocks = False
                else:
                    self.connected_options = False
                logger.warning(
                    "WebSocket %s disconnected: %s — reconnecting in %.0fs",
                    label, exc, delay,
                )
                await asyncio.sleep(delay)
                delay = min(delay * 2, RECONNECT_MAX_DELAY)

    # ── Message dispatch ─────────────────────────────────────

    def _handle_message(self, msg: dict[str, Any]) -> None:
        """Route a single WebSocket message to the appropriate handler."""
        ev = msg.get("ev")
        if ev is None:
            return

        if ev == "AM":
            self._on_minute_agg(msg)
        elif ev == "T":
            self._on_trade(msg)
        elif ev == "Q":
            self._on_quote(msg)
        elif ev == "QO":
            self._on_options_quote(msg)

    # ── Minute aggregate ─────────────────────────────────────

    def _on_minute_agg(self, msg: dict[str, Any]) -> None:
        """Handle a completed minute aggregate bar.

        Polygon AM fields: sym, o, h, l, c, v, s (start ts ms), e (end ts ms)
        """
        ticker = msg.get("sym", "")
        if ticker not in self._trades:
            return
        self._latest_agg[ticker] = {
            "t": int(msg.get("s", 0)) * 1_000_000,  # ms → ns
            "o": float(msg.get("o", 0)),
            "h": float(msg.get("h", 0)),
            "l": float(msg.get("l", 0)),
            "c": float(msg.get("c", 0)),
            "v": int(msg.get("v", 0)),
        }

    # ── Stock trades ─────────────────────────────────────────

    def _on_trade(self, msg: dict[str, Any]) -> None:
        """Handle a stock trade tick.

        Polygon T fields: sym, p (price), s (size), t (sip ts ns), c (conditions)
        """
        ticker = msg.get("sym", "")
        buf = self._trades.get(ticker)
        if buf is None:
            return

        price = float(msg.get("p", 0))
        size = int(msg.get("s", 0))
        ts_ns = int(msg.get("t", 0))
        ts_s = ts_ns / 1e9 if ts_ns > 1e15 else ts_ns / 1e3  # handle ns or ms

        # Tick rule: estimate buy/sell direction from price vs prev trade
        is_buy = True
        if buf:
            prev_price = buf[-1][1]
            if price < prev_price:
                is_buy = False
            elif price == prev_price and not buf[-1][3]:
                is_buy = False

        buf.append((ts_s, price, size, is_buy))

        # Update derived metrics
        self._update_trade_metrics(ticker)

    def _update_trade_metrics(self, ticker: str) -> None:
        """Recompute trade imbalance and tick velocity from buffer."""
        buf = self._trades.get(ticker)
        if not buf:
            return

        now = time.time()

        # Trade imbalance: buy volume / total volume (recent trades)
        recent = list(buf)[-IMBALANCE_WINDOW:]
        if recent:
            buy_vol = sum(t[2] for t in recent if t[3])
            total_vol = sum(t[2] for t in recent)
            self._trade_imbalance[ticker] = (
                buy_vol / total_vol if total_vol > 0 else 0.5
            )

        # Tick velocity: trades per second in rolling window
        cutoff = now - VELOCITY_WINDOW_SEC
        recent_ticks = [t for t in buf if t[0] >= cutoff]
        if recent_ticks:
            elapsed = now - recent_ticks[0][0]
            self._tick_velocity[ticker] = (
                len(recent_ticks) / elapsed if elapsed > 0 else 0.0
            )
        else:
            self._tick_velocity[ticker] = 0.0

    # ── Stock quotes ─────────────────────────────────────────

    def _on_quote(self, msg: dict[str, Any]) -> None:
        """Handle an NBBO stock quote update.

        Polygon Q fields: sym, bp (bid price), ap (ask price),
        bs (bid size), as_ (ask size), t (sip ts)
        """
        ticker = msg.get("sym", "")
        if ticker not in self._trades:
            return

        bid = float(msg.get("bp", 0))
        ask = float(msg.get("ap", 0))
        bid_size = int(msg.get("bs", 0))
        ask_size = int(msg.get("as", 0))

        self._latest_quote[ticker] = {
            "bid": bid,
            "ask": ask,
            "bid_size": bid_size,
            "ask_size": ask_size,
        }

        # Quote pressure: bid_size / (bid_size + ask_size)
        total_size = bid_size + ask_size
        self._quote_pressure[ticker] = (
            bid_size / total_size if total_size > 0 else 0.5
        )

        # Spread in basis points
        mid = (bid + ask) / 2
        if mid > 0 and ask > bid:
            self._spread_bps[ticker] = (ask - bid) / mid * 10_000
        else:
            self._spread_bps[ticker] = None

    # ── Options quotes ───────────────────────────────────────

    def _on_options_quote(self, msg: dict[str, Any]) -> None:
        """Handle an options NBBO quote update.

        Polygon QO fields: sym (O:SPY250414C00500000), bp, ap, bs, as_
        """
        symbol = msg.get("sym", "")
        if not symbol:
            return

        self._options_quotes[symbol] = {
            "bid": float(msg.get("bp", 0)),
            "ask": float(msg.get("ap", 0)),
            "bid_size": int(msg.get("bs", 0)),
            "ask_size": int(msg.get("as", 0)),
        }
