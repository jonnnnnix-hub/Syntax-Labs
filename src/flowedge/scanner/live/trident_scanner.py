"""Trident — Live ETF 0DTE options scalper.

SPY / QQQ / IWM, both calls and puts, 0-90 min hold windows,
same-day only. Signal-optimized via combinatorial backtest.

Architecture mirrors scalp_v2_scanner.py:
  - Pulls 1-min bars from Polygon every 60s
  - Aggregates to 5-min for signal detection
  - Uses 1-min for exit monitoring (fresher prices)
  - Executes via Alpaca paper trading
  - Tags orders with 'trident_scalp' in client_order_id
  - Sends email alerts on entry/exit
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import signal
import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

from flowedge.notifications.email_alerts import (
    send_trade_entry_alert,
    send_trade_exit_alert,
)
from flowedge.scanner.backtest.trident.signals import (
    Bar,
    SignalSnapshot,
    compute_all_signals,
    evaluate_signals,
)
from flowedge.scanner.backtest.trident.config import (
    Direction,
    EntrySignals,
    ExitParams,
    OptionsParams,
    PositionParams,
    TimeFilter,
    TridentConfig,
)
from flowedge.scanner.data_feeds.alpaca_execution import AlpacaExecutor
from flowedge.scanner.data_feeds.polygon_intraday import PolygonIntradayProvider
from flowedge.scanner.providers.orats_client import OratsClient
from flowedge.scanner.providers.polygon_ws import PolygonWebSocketFeed

logger = logging.getLogger("trident.live")

MODEL_NAME = "trident_scalp"
TRIDENT_TICKERS = ["SPY", "QQQ", "IWM"]

_ET = ZoneInfo("America/New_York")

# ── Data directory ────────────────────────────────────────────────
LOG_DIR = Path("data/live_logs/trident")
LOG_DIR.mkdir(parents=True, exist_ok=True)
STATE_PATH = LOG_DIR / "trident_state.json"

MAX_CONSECUTIVE_ERRORS = 20


def _et_minutes_since_open(utc_now: datetime) -> int:
    """Minutes elapsed since 9:30 AM Eastern, DST-aware."""
    et = utc_now.astimezone(_ET)
    return (et.hour - 9) * 60 + (et.minute - 30)


async def _retry_async(coro_factory, *, attempts: int = 3, base_delay: float = 2.0):
    """Retry an async callable with exponential backoff.

    Args:
        coro_factory: Zero-arg callable that returns an awaitable.
        attempts: Max number of tries.
        base_delay: Initial delay in seconds (doubled each retry).
    """
    last_exc = None
    for i in range(attempts):
        try:
            return await coro_factory()
        except Exception as exc:
            last_exc = exc
            if i < attempts - 1:
                delay = base_delay * (2 ** i)
                logger.warning(
                    "Retry %d/%d after %.1fs: %s", i + 1, attempts, delay, exc,
                )
                await asyncio.sleep(delay)
    raise last_exc  # type: ignore[misc]


# ── Position tracking ────────────────────────────────────────────

@dataclass
class TridentPosition:
    """Tracks an active Trident options position."""

    ticker: str
    is_call: bool
    option_symbol: str
    entry_time: datetime
    entry_underlying: float
    entry_option_price: float
    contracts: int
    conviction: float
    signals_fired: int
    peak_option_price: float
    bars_held: int = 0
    order_id: str = ""
    # ORATS Greeks captured at entry
    contract_delta: float | None = None
    contract_gamma: float | None = None
    contract_theta: float | None = None


# ── Scanner ──────────────────────────────────────────────────────

class TridentScanner:
    """Live Trident scanner — detects signals and executes trades."""

    def __init__(
        self,
        config: TridentConfig | None = None,
        dry_run: bool = False,
    ) -> None:
        self.cfg = config or TridentConfig()
        self.dry_run = dry_run

        # Load credentials from env
        self._polygon_key = os.getenv("POLYGON_API_KEY", "")
        self._alpaca_key = os.getenv("TRIDENT_ALPACA_KEY_ID", "")
        self._alpaca_secret = os.getenv("TRIDENT_ALPACA_SECRET_KEY", "")

        if not self._polygon_key:
            raise ValueError("POLYGON_API_KEY required for live data")
        if not self._alpaca_key and not dry_run:
            raise ValueError(
                "TRIDENT_ALPACA_KEY_ID / TRIDENT_ALPACA_SECRET_KEY required"
            )

        self.polygon = PolygonIntradayProvider(self._polygon_key)
        self.alpaca: AlpacaExecutor | None = None
        if not dry_run:
            self.alpaca = AlpacaExecutor(
                self._alpaca_key, self._alpaca_secret, paper=True,
            )

        # ORATS client (optional — graceful degradation if no key)
        self.orats: OratsClient | None = None
        if os.getenv("ORATS_API_KEY"):
            self.orats = OratsClient()
            logger.info("ORATS client initialized")
        else:
            logger.info("ORATS_API_KEY not set — running without ORATS data")

        # Polygon WebSocket feed (optional — graceful degradation)
        self.ws_feed: PolygonWebSocketFeed | None = None
        if self._polygon_key:
            self.ws_feed = PolygonWebSocketFeed(self._polygon_key)
            logger.info("Polygon WebSocket feed initialized")
        else:
            logger.info("No Polygon key — WebSocket feed disabled")

        # State
        self.positions: dict[str, TridentPosition] = {}
        self.daily_bars_1m: dict[str, list[dict[str, Any]]] = {
            t: [] for t in TRIDENT_TICKERS
        }
        self.daily_bars_5m: dict[str, list[Bar]] = {
            t: [] for t in TRIDENT_TICKERS
        }
        self.daily_closes: dict[str, list[float]] = {}
        # ORATS cached data (refreshed each scan cycle)
        self._orats_iv: dict[str, dict[str, Any]] = {}
        self._orats_cores: dict[str, dict[str, Any]] = {}
        self.trade_count = 0
        self.last_trade_bar: dict[str, int] = {t: -999 for t in TRIDENT_TICKERS}
        self._shutdown = False

        # Load persisted state from previous run
        self._load_state()

        # Log file
        today = datetime.now(UTC).strftime("%Y-%m-%d")
        self.log_path = LOG_DIR / f"trident_{today}.jsonl"

    # ── Data loading ──────────────────────────────────────────

    async def load_daily_bars(self) -> None:
        """Load recent daily bars for trend detection."""
        for ticker in TRIDENT_TICKERS:
            try:
                bars = await self.polygon.get_intraday_bars(
                    ticker, "1", "day",
                    (datetime.now(UTC)).strftime("%Y-%m-%d"),
                    days_back=60,
                )
                self.daily_closes[ticker] = [
                    float(b.get("c", 0)) for b in bars if float(b.get("c", 0)) > 0
                ]
                logger.info(
                    "%s: loaded %d daily bars", ticker,
                    len(self.daily_closes.get(ticker, [])),
                )
            except Exception as exc:
                logger.warning("Failed to load daily bars for %s: %s", ticker, exc)
                self.daily_closes[ticker] = []

    async def refresh_bars(self) -> None:
        """Pull today's 1-min bars from Polygon and aggregate to 5-min."""
        today = datetime.now(UTC).strftime("%Y-%m-%d")
        for ticker in TRIDENT_TICKERS:
            try:
                bars = await self.polygon.get_intraday_bars(
                    ticker, "1", "minute", today,
                )
                if not bars:
                    continue
                self.daily_bars_1m[ticker] = bars
                self.daily_bars_5m[ticker] = self._aggregate_to_5m(bars)
            except Exception as exc:
                logger.warning("Failed to refresh %s: %s", ticker, exc)

    def _aggregate_to_5m(self, bars_1m: list[dict[str, Any]]) -> list[Bar]:
        """Aggregate 1-min bars to 5-min bars."""
        if not bars_1m:
            return []
        window_ns = 5 * 60 * 1_000_000_000
        buckets: dict[int, list[dict[str, Any]]] = {}
        for b in bars_1m:
            ts = int(b.get("t", 0))
            if ts == 0:
                continue
            key = ts // window_ns
            buckets.setdefault(key, []).append(b)

        result: list[Bar] = []
        for key in sorted(buckets):
            chunk = buckets[key]
            result.append(Bar(
                ts=int(chunk[0].get("t", 0)),
                o=float(chunk[0].get("o", 0)),
                h=max(float(b.get("h", 0)) for b in chunk),
                lo=min(float(b.get("l", 0)) for b in chunk),
                c=float(chunk[-1].get("c", 0)),
                v=sum(int(b.get("v", 0)) for b in chunk),
            ))
        return result

    # ── ORATS data refresh ─────────────────────────────────────

    async def refresh_orats(self) -> None:
        """Refresh ORATS IV rank and cores data for all tickers."""
        if self.orats is None:
            return

        for ticker in TRIDENT_TICKERS:
            try:
                iv_data = await self.orats.get_iv_rank(ticker)
                if iv_data:
                    self._orats_iv[ticker] = iv_data

                cores = await self.orats.get_cores(ticker)
                if cores:
                    self._orats_cores[ticker] = cores
            except Exception as exc:
                logger.debug("ORATS refresh failed for %s: %s", ticker, exc)

    # ── Signal detection ──────────────────────────────────────

    async def scan_signals(self) -> list[dict[str, Any]]:
        """Scan all tickers for entry signals on the latest 5-min bar."""
        signals: list[dict[str, Any]] = []

        for ticker in TRIDENT_TICKERS:
            bars = self.daily_bars_5m.get(ticker, [])
            if len(bars) < 10:
                continue

            snapshots = compute_all_signals(
                bars,
                daily_closes=self.daily_closes.get(ticker),
                ema_fast_period=self.cfg.entry.ema_fast,
                ema_slow_period=self.cfg.entry.ema_slow,
            )
            if not snapshots:
                continue

            # Only check the latest bar
            snap = snapshots[-1]
            bar_idx = snap.bar_idx

            # Enrich with ORATS data
            iv_data = self._orats_iv.get(ticker)
            cores = self._orats_cores.get(ticker)
            if iv_data:
                snap.iv_rank = iv_data.get("iv_rank")
                snap.iv_percentile = iv_data.get("iv_percentile")
                snap.current_iv = iv_data.get("current_iv")
                snap.orats_available = True
            if cores:
                c_vol = int(cores.get("cVolu", 0))
                p_vol = int(cores.get("pVolu", 0))
                snap.put_call_vol_ratio = (
                    p_vol / max(c_vol, 1) if c_vol > 0 else None
                )
                snap.atm_iv = float(
                    cores.get("atmIvM1", 0),
                ) or None
                snap.orats_available = True

            # Enrich with WebSocket data
            if self.ws_feed and self.ws_feed.connected:
                snap.trade_imbalance = self.ws_feed.get_trade_imbalance(ticker)
                snap.quote_pressure = self.ws_feed.get_quote_pressure(ticker)
                snap.tick_velocity = self.ws_feed.get_tick_velocity(ticker)
                snap.spread_bps = self.ws_feed.get_spread_bps(ticker)
                snap.ws_available = True

            # Time gate
            now = datetime.now(UTC)
            mins_since_open = _et_minutes_since_open(now)
            if mins_since_open < self.cfg.time_filter.skip_first_n_minutes:
                continue
            if mins_since_open > (390 - self.cfg.time_filter.skip_last_n_minutes):
                continue

            # Cooldown
            if (bar_idx - self.last_trade_bar.get(ticker, -999)
                    < self.cfg.position.min_bars_between_trades):
                continue

            # Already have position in this ticker?
            if ticker in self.positions:
                continue

            # Max positions
            if len(self.positions) >= self.cfg.position.max_positions:
                continue

            call_count, put_count, conviction = evaluate_signals(
                snap, self.cfg.entry,
            )

            take_call = (
                call_count >= self.cfg.entry.min_signals_call
                and self.cfg.direction in (Direction.LONG, Direction.BOTH)
            )
            take_put = (
                put_count >= self.cfg.entry.min_signals_put
                and self.cfg.direction in (Direction.SHORT, Direction.BOTH)
            )

            if take_call and take_put:
                if call_count >= put_count:
                    take_put = False
                else:
                    take_call = False

            if not take_call and not take_put:
                continue

            is_call = take_call
            sigs = call_count if is_call else put_count

            signals.append({
                "ticker": ticker,
                "is_call": is_call,
                "conviction": conviction,
                "signals_fired": sigs,
                "price": snap.bar.c,
                "bar_idx": bar_idx,
                "rsi3": snap.rsi3,
                "ibs": snap.ibs,
                "vwap_dist": snap.vwap_distance_pct,
                "vol_ratio": snap.volume_ratio,
            })

        return signals

    # ── Trade execution ───────────────────────────────────────

    async def execute_signal(self, signal: dict[str, Any]) -> None:
        """Execute a trade for a detected signal."""
        ticker = signal["ticker"]
        is_call = signal["is_call"]
        opt_type = "call" if is_call else "put"
        conviction = signal["conviction"]
        price = signal["price"]

        logger.info(
            "SIGNAL: %s %s | price=%.2f | conviction=%.1f | sigs=%d",
            ticker, opt_type.upper(), price, conviction,
            signal["signals_fired"],
        )

        if self.dry_run:
            self._log_event("signal_dry_run", signal)
            return

        # Find nearest ATM option via Polygon
        try:
            option = await self.polygon.get_nearest_atm_option(
                ticker, price, opt_type,
                min_dte=self.cfg.options.min_dte,
                max_dte=self.cfg.options.max_dte,
            )
            if option is None:
                logger.warning("No %s option found for %s", opt_type, ticker)
                return

            opt_symbol = option.symbol
            ask = option.ask or option.last_price
            if not ask or ask < self.cfg.options.min_premium:
                logger.warning(
                    "Option %s ask too low: %.2f", opt_symbol, ask or 0,
                )
                return

            # Check spread
            if option.bid and option.ask and option.bid > 0:
                spread_pct = (option.ask - option.bid) / option.ask
                if spread_pct > self.cfg.options.max_spread_pct:
                    logger.warning(
                        "Spread too wide for %s: %.1f%%",
                        opt_symbol, spread_pct * 100,
                    )
                    return

            # ORATS contract validation (when available)
            entry_delta: float | None = None
            entry_gamma: float | None = None
            entry_theta: float | None = None

            if self.orats and self.cfg.options.use_orats_delta:
                try:
                    orats_type = "C" if is_call else "P"
                    live_strikes = await self.orats.get_live_strikes(
                        ticker, dte_max=self.cfg.options.max_dte,
                    )
                    filtered = self.orats.filter_strikes_by_delta(
                        live_strikes,
                        option_type=orats_type,
                        target_delta=self.cfg.options.target_delta,
                        delta_tolerance=self.cfg.options.delta_tolerance,
                        min_oi=self.cfg.options.min_open_interest,
                        min_volume=self.cfg.options.min_daily_volume,
                        underlying_price=price,
                        max_dte=self.cfg.options.max_dte,
                    )
                    if not filtered:
                        logger.warning(
                            "ORATS: no %s contracts pass delta/OI filter for %s",
                            opt_type, ticker,
                        )
                        return

                    best = filtered[0]
                    entry_delta = abs(float(best.get("delta", 0)))
                    entry_gamma = float(best.get("gamma", 0)) or None
                    entry_theta = float(best.get("theta", 0)) or None
                    logger.info(
                        "ORATS validated: delta=%.3f gamma=%.4f theta=%.4f",
                        entry_delta or 0, entry_gamma or 0, entry_theta or 0,
                    )
                except Exception as exc:
                    logger.debug("ORATS validation skipped: %s", exc)
            elif self.orats:
                # Not filtering, but still try to capture Greeks
                try:
                    live_strikes = await self.orats.get_live_strikes(
                        ticker, dte_max=self.cfg.options.max_dte,
                    )
                    for row in live_strikes:
                        strike = float(row.get("strike", 0))
                        if abs(strike - price) / price < 0.03:
                            entry_delta = abs(float(row.get("delta", 0)))
                            entry_gamma = float(row.get("gamma", 0)) or None
                            entry_theta = float(row.get("theta", 0)) or None
                            break
                except Exception:
                    pass

            # Position sizing
            account = await self.alpaca.get_account()
            equity = float(account.get("equity", 0))
            if equity <= 0:
                logger.error("Invalid account equity: %.2f", equity)
                return
            max_spend = equity * self.cfg.position.risk_per_trade
            contracts = max(1, int(max_spend / (ask * 100)))
            contracts = min(contracts, self.cfg.position.max_contracts)

            # Place order
            conv_int = min(9, max(1, int(conviction)))
            order = await self.alpaca.buy_option(
                symbol=opt_symbol,
                qty=contracts,
                order_type="limit",
                limit_price=ask,
                model_name=MODEL_NAME,
                conviction=conv_int,
            )

            pos = TridentPosition(
                ticker=ticker,
                is_call=is_call,
                option_symbol=opt_symbol,
                entry_time=datetime.now(UTC),
                entry_underlying=price,
                entry_option_price=ask,
                contracts=contracts,
                conviction=conviction,
                signals_fired=signal["signals_fired"],
                peak_option_price=ask,
                order_id=order.order_id if order else "",
                contract_delta=entry_delta,
                contract_gamma=entry_gamma,
                contract_theta=entry_theta,
            )
            self.positions[ticker] = pos
            self.last_trade_bar[ticker] = signal["bar_idx"]
            self._save_state()

            # Email alert
            trade_record = {
                "model": MODEL_NAME,
                "ticker": ticker,
                "option_symbol": opt_symbol,
                "direction": opt_type,
                "entry_price": price,
                "option_price": ask,
                "contracts": contracts,
                "conviction": conviction,
            }
            await send_trade_entry_alert(trade_record)

            self._log_event("entry", {
                **signal, "option_symbol": opt_symbol,
                "contracts": contracts, "ask": ask,
            })
            logger.info(
                "ENTRY: %s %s %s x%d @ $%.2f | conv=%.1f",
                ticker, opt_type, opt_symbol, contracts, ask, conviction,
            )

        except Exception as exc:
            logger.error("Execution failed for %s: %s", ticker, exc)

    # ── Exit monitoring ───────────────────────────────────────

    async def check_exits(self) -> None:
        """Check exit conditions for all active positions."""
        if not self.positions:
            return
        if self.alpaca is None:
            return

        # Check EOD
        now = datetime.now(UTC)
        mins_since_open = _et_minutes_since_open(now)
        force_eod = mins_since_open > (
            390 - self.cfg.exit.eod_close_minutes_before
        )

        for ticker in list(self.positions.keys()):
            pos = self.positions[ticker]
            try:
                # Get current option price from Alpaca positions
                positions = await self.alpaca.get_positions()
                opt_pos = None
                for p in positions:
                    if p.ticker == pos.option_symbol:
                        opt_pos = p
                        break

                if opt_pos is None:
                    # Position might have been filled/closed externally
                    logger.warning(
                        "Position %s not found in Alpaca, removing",
                        pos.option_symbol,
                    )
                    del self.positions[ticker]
                    continue

                current_price = opt_pos.current_price
                entry_price = pos.entry_option_price
                pos.bars_held += 1

                # Update peak
                if current_price > pos.peak_option_price:
                    pos.peak_option_price = current_price

                # Determine exit reason
                exit_reason = None
                if force_eod:
                    exit_reason = "eod"
                elif entry_price > 0:
                    pnl_pct = (current_price - entry_price) / entry_price
                    if pnl_pct >= self.cfg.exit.tp_pct:
                        exit_reason = "tp"
                    elif pnl_pct <= self.cfg.exit.sl_pct:
                        exit_reason = "sl"
                    elif (
                        self.cfg.exit.use_trailing
                        and pos.peak_option_price > entry_price
                    ):
                        peak = pos.peak_option_price
                        retrace = (peak - current_price) / peak if peak > 0 else 0
                        trail_threshold = self.cfg.exit.trail_pct

                        # Gamma-aware tighter trailing
                        if (
                            self.cfg.exit.use_gamma_trailing
                            and pos.contract_gamma is not None
                            and pos.contract_gamma > self.cfg.exit.gamma_trail_threshold
                        ):
                            trail_threshold = self.cfg.exit.gamma_trail_tight_pct

                        if retrace >= trail_threshold:
                            exit_reason = "trail_gamma" if trail_threshold != self.cfg.exit.trail_pct else "trail"

                    # Theta-dynamic TP
                    if (
                        exit_reason is None
                        and self.cfg.exit.use_theta_dynamic_tp
                        and pos.contract_theta is not None
                        and pos.bars_held > 0
                    ):
                        theta_threshold = (
                            abs(pos.contract_theta)
                            * self.cfg.exit.theta_tp_multiplier
                            * pos.bars_held
                            / entry_price
                        )
                        if pnl_pct >= theta_threshold > 0:
                            exit_reason = "tp_theta"

                    if pos.bars_held >= self.cfg.exit.max_hold_bars:
                        exit_reason = "time"

                if exit_reason is None:
                    continue

                # Execute exit
                opt_type = "call" if pos.is_call else "put"
                await self.alpaca.sell_option(
                    symbol=pos.option_symbol,
                    qty=pos.contracts,
                    order_type="market",
                    model_name=MODEL_NAME,
                    reason=exit_reason,
                )

                pnl_pct = (
                    (current_price - entry_price) / entry_price * 100
                    if entry_price > 0 else 0
                )
                pnl_dollars = (
                    (current_price - entry_price) * 100 * pos.contracts
                )

                # Email alert
                exit_record = {
                    "model": MODEL_NAME,
                    "ticker": ticker,
                    "option_symbol": pos.option_symbol,
                    "direction": opt_type,
                    "entry_price": pos.entry_underlying,
                    "exit_price": current_price,
                    "pnl_pct": pnl_pct,
                    "pnl_dollars": pnl_dollars,
                    "reason": exit_reason,
                    "hold_bars": pos.bars_held,
                }
                await send_trade_exit_alert(exit_record)

                self._log_event("exit", {
                    "ticker": ticker,
                    "option_symbol": pos.option_symbol,
                    "direction": opt_type,
                    "exit_reason": exit_reason,
                    "entry_price": entry_price,
                    "exit_price": current_price,
                    "pnl_pct": pnl_pct,
                    "pnl_dollars": pnl_dollars,
                    "hold_bars": pos.bars_held,
                })

                logger.info(
                    "EXIT [%s]: %s %s | %.1f%% ($%.2f) | %d bars | %s",
                    exit_reason, ticker, opt_type,
                    pnl_pct, pnl_dollars, pos.bars_held,
                    pos.option_symbol,
                )

                del self.positions[ticker]
                self.trade_count += 1
                self._save_state()

            except Exception as exc:
                logger.error("Exit check failed for %s: %s", ticker, exc)

    # ── Logging ───────────────────────────────────────────────

    def _log_event(self, event: str, data: dict[str, Any]) -> None:
        """Append a JSON event to the daily log file."""
        record = {
            "ts": datetime.now(UTC).isoformat(),
            "event": event,
            **data,
        }
        with open(self.log_path, "a") as f:
            f.write(json.dumps(record, default=str) + "\n")

    # ── State persistence ────────────────────────────────────

    def _save_state(self) -> None:
        """Persist open positions to disk for crash recovery."""
        data = {
            ticker: {
                "ticker": pos.ticker,
                "is_call": pos.is_call,
                "option_symbol": pos.option_symbol,
                "entry_time": pos.entry_time.isoformat(),
                "entry_underlying": pos.entry_underlying,
                "entry_option_price": pos.entry_option_price,
                "contracts": pos.contracts,
                "conviction": pos.conviction,
                "signals_fired": pos.signals_fired,
                "peak_option_price": pos.peak_option_price,
                "bars_held": pos.bars_held,
                "order_id": pos.order_id,
                "contract_delta": pos.contract_delta,
                "contract_gamma": pos.contract_gamma,
                "contract_theta": pos.contract_theta,
            }
            for ticker, pos in self.positions.items()
        }
        try:
            STATE_PATH.write_text(json.dumps(data, indent=2))
        except Exception as exc:
            logger.warning("Failed to save state: %s", exc)

    def _load_state(self) -> None:
        """Load persisted positions from a previous run."""
        if not STATE_PATH.exists():
            return
        try:
            data = json.loads(STATE_PATH.read_text())
            for ticker, pos_data in data.items():
                self.positions[ticker] = TridentPosition(
                    ticker=pos_data["ticker"],
                    is_call=pos_data["is_call"],
                    option_symbol=pos_data["option_symbol"],
                    entry_time=datetime.fromisoformat(pos_data["entry_time"]),
                    entry_underlying=pos_data["entry_underlying"],
                    entry_option_price=pos_data["entry_option_price"],
                    contracts=pos_data["contracts"],
                    conviction=pos_data["conviction"],
                    signals_fired=pos_data["signals_fired"],
                    peak_option_price=pos_data["peak_option_price"],
                    bars_held=pos_data.get("bars_held", 0),
                    order_id=pos_data.get("order_id", ""),
                    contract_delta=pos_data.get("contract_delta"),
                    contract_gamma=pos_data.get("contract_gamma"),
                    contract_theta=pos_data.get("contract_theta"),
                )
            if self.positions:
                logger.info(
                    "Restored %d positions from state file: %s",
                    len(self.positions), list(self.positions.keys()),
                )
        except Exception as exc:
            logger.warning("Failed to load state: %s", exc)

    def _handle_shutdown(self, signum: int, _frame: Any) -> None:
        """Signal handler for graceful shutdown."""
        sig_name = signal.Signals(signum).name
        logger.info("Received %s — initiating graceful shutdown", sig_name)
        self._shutdown = True

    # ── Main loop ─────────────────────────────────────────────

    async def run(self) -> None:
        """Main scanner loop — runs until market close or shutdown signal."""
        signal.signal(signal.SIGINT, self._handle_shutdown)
        signal.signal(signal.SIGTERM, self._handle_shutdown)

        logger.info("=" * 60)
        logger.info("Trident Live Scanner starting")
        logger.info("Tickers: %s", TRIDENT_TICKERS)
        logger.info("Dry run: %s", self.dry_run)
        logger.info("Direction: %s", self.cfg.direction.value)
        if self.positions:
            logger.info("Restored positions: %s", list(self.positions.keys()))
        logger.info("=" * 60)

        # Start WebSocket feed
        if self.ws_feed:
            await self.ws_feed.start(TRIDENT_TICKERS)

        await self.load_daily_bars()

        scan_interval = 60  # seconds
        exit_interval = 15  # seconds
        consecutive_errors = 0

        while not self._shutdown:
            now = datetime.now(UTC)
            mins_since_open = _et_minutes_since_open(now)

            # Pre-market or post-market — sleep
            if mins_since_open < -5 or mins_since_open > 395:
                logger.info("Outside trading hours, sleeping 60s...")
                await asyncio.sleep(60)
                continue

            try:
                # Refresh bars and ORATS data (with retry)
                await _retry_async(lambda: self.refresh_bars())
                await _retry_async(lambda: self.refresh_orats())

                # Check exits first (higher priority)
                await self.check_exits()

                # Scan for new signals
                signals = await self.scan_signals()
                for sig in signals:
                    await self.execute_signal(sig)

                consecutive_errors = 0

            except Exception as exc:
                consecutive_errors += 1
                logger.error(
                    "Scan cycle error (%d consecutive): %s",
                    consecutive_errors, exc,
                )
                if consecutive_errors >= MAX_CONSECUTIVE_ERRORS:
                    logger.critical(
                        "Hit %d consecutive errors — halting scanner",
                        MAX_CONSECUTIVE_ERRORS,
                    )
                    break
                if consecutive_errors >= 5:
                    logger.warning(
                        "%d consecutive errors — check API connectivity",
                        consecutive_errors,
                    )

            # Status log every 5 minutes
            if mins_since_open % 5 == 0:
                orats_status = "ON" if self.orats else "OFF"
                ws_status = (
                    "ON" if self.ws_feed and self.ws_feed.connected else "OFF"
                )
                logger.info(
                    "Status: %d positions, %d trades today, %d min into session, ORATS=%s, WS=%s",
                    len(self.positions), self.trade_count, mins_since_open,
                    orats_status, ws_status,
                )

            # Sleep — shorter interval when holding positions
            interval = (
                exit_interval if self.positions else scan_interval
            )
            await asyncio.sleep(interval)

        # Graceful shutdown
        logger.info(
            "Shutting down — %d open positions, %d trades today",
            len(self.positions), self.trade_count,
        )
        self._save_state()
        if self.ws_feed:
            await self.ws_feed.stop()


# ── Entry point ───────────────────────────────────────────────────

async def scanner_main(dry_run: bool = False) -> None:
    """Entry point for the Trident live scanner."""
    # Load config — use best optimized config if available
    config_path = Path("data/trident_backtest_results")
    cfg = TridentConfig(name="trident_live")

    # Try to load champion config from optimization
    champion_files = sorted(
        config_path.glob("trident_opt_*.json"), reverse=True,
    )
    if champion_files:
        try:
            data = json.loads(champion_files[0].read_text())
            best = data.get("best_config", {})
            if best:
                cfg = TridentConfig(**best)
                logger.info(
                    "Loaded champion config: %s", cfg.name,
                )
        except Exception as exc:
            logger.warning("Failed to load champion config: %s", exc)

    scanner = TridentScanner(config=cfg, dry_run=dry_run)
    try:
        await scanner.run()
    finally:
        if scanner.orats:
            await scanner.orats.close()
