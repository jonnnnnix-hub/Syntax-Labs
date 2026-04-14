"""Standalone async ORATS API client for Trident.

Lightweight — no dependency on flowedge_claude_starter base classes.
Returns raw dicts; callers extract what they need.

Endpoints used:
  datav2/ivrank          — IV rank, percentile, current IV, HV
  datav2/cores           — ATM IV, slope (skew), put/call vol ratio
  datav2/strikes         — EOD per-strike data with full Greeks
  datav2/summaries       — IV across tenors (10d–1y)
  datav2/live/strikes    — real-time intraday strikes
  datav2/live/summaries  — real-time intraday IV summaries
"""

from __future__ import annotations

import logging
import os
from typing import Any

import httpx

logger = logging.getLogger("orats.client")

DEFAULT_BASE_URL = "https://api.orats.io"
DEFAULT_TIMEOUT = 15.0


class OratsClient:
    """Async ORATS API client.

    Usage::

        async with OratsClient() as orats:
            iv = await orats.get_iv_rank("SPY")
            strikes = await orats.get_strikes("SPY", dte_max=2)
    """

    def __init__(
        self,
        api_key: str | None = None,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = DEFAULT_TIMEOUT,
    ) -> None:
        self._token = api_key or os.getenv("ORATS_API_KEY", "")
        if not self._token:
            logger.warning("ORATS_API_KEY not set — all calls will fail")
        self._base_url = base_url.rstrip("/")
        self._client = httpx.AsyncClient(
            timeout=timeout, follow_redirects=True,
        )

    async def __aenter__(self) -> OratsClient:
        return self

    async def __aexit__(self, *exc: object) -> None:
        await self.close()

    async def close(self) -> None:
        await self._client.aclose()

    # ── Internal ──────────────────────────────────────────────

    async def _get(
        self, endpoint: str, **extra_params: str,
    ) -> list[dict[str, Any]]:
        """GET an ORATS endpoint and return the ``data`` array."""
        url = f"{self._base_url}/{endpoint.lstrip('/')}"
        params = {"token": self._token, **extra_params}
        resp = await self._client.get(url, params=params)
        resp.raise_for_status()
        body = resp.json()
        results = body.get("data", [])
        return results if isinstance(results, list) else []

    # ── IV Rank ───────────────────────────────────────────────

    async def get_iv_rank(
        self, ticker: str, trade_date: str | None = None,
    ) -> dict[str, Any]:
        """Fetch IV rank, percentile, current IV, HV.

        Returns dict with keys: iv_rank, iv_percentile, current_iv,
        hv_20, hv_60, iv_52w_high, iv_52w_low.
        """
        params: dict[str, str] = {"ticker": ticker}
        if trade_date:
            params["tradeDate"] = trade_date

        rows = await self._get("datav2/ivrank", **params)
        if not rows:
            return {}

        row = rows[0]
        current_iv = float(row.get("iv", row.get("ivMean", 0)))
        hv_20 = row.get("hv20", row.get("orHv20d"))
        iv_rank_1y = float(row.get("ivRank1y", row.get("ivRank", 0)))
        iv_pct_1y = float(row.get("ivPct1y", row.get("ivPct", 0)))

        return {
            "iv_rank": iv_rank_1y * 100 if iv_rank_1y <= 1.0 else iv_rank_1y,
            "iv_percentile": iv_pct_1y * 100 if iv_pct_1y <= 1.0 else iv_pct_1y,
            "current_iv": current_iv,
            "hv_20": float(hv_20) if hv_20 is not None else None,
            "hv_60": float(row["hv60"]) if row.get("hv60") is not None else None,
            "iv_52w_high": float(row.get("ivHigh1y", 0)),
            "iv_52w_low": float(row.get("ivLow1y", 0)),
        }

    # ── Cores ─────────────────────────────────────────────────

    async def get_cores(
        self, ticker: str, trade_date: str | None = None,
    ) -> dict[str, Any]:
        """Fetch core metrics — ATM IV, slope (skew), put/call vol ratio.

        Returns the full row dict from ORATS cores endpoint.
        Key fields: pxCls, atmIvM1, slopeM1, putCallVolRatio,
        smoothAtmIv, exErnIv, bestOptIv.
        """
        params: dict[str, str] = {"ticker": ticker}
        if trade_date:
            params["tradeDate"] = trade_date

        rows = await self._get("datav2/cores", **params)
        return rows[0] if rows else {}

    # ── Strikes (EOD) ─────────────────────────────────────────

    async def get_strikes(
        self,
        ticker: str,
        trade_date: str | None = None,
        dte_max: int | None = None,
    ) -> list[dict[str, Any]]:
        """Fetch EOD per-strike data with full Greeks.

        Each row contains: strike, expirDate, dte, stockPrice,
        callVolume, callOpenInterest, callBidPrice, callAskPrice,
        callBidIv, callMidIv, callAskIv,
        putVolume, putOpenInterest, putBidPrice, putAskPrice,
        putBidIv, putMidIv, putAskIv,
        delta, gamma, theta, vega, smvVol.

        Args:
            ticker: Underlying symbol.
            trade_date: ISO date string (None = latest).
            dte_max: Filter to strikes with DTE <= this value.

        Returns:
            List of strike row dicts.
        """
        params: dict[str, str] = {"ticker": ticker}
        if trade_date:
            params["tradeDate"] = trade_date

        rows = await self._get("datav2/strikes", **params)

        if dte_max is not None:
            rows = [r for r in rows if int(r.get("dte", 999)) <= dte_max]

        return rows

    # ── Live Strikes (intraday) ───────────────────────────────

    async def get_live_strikes(
        self, ticker: str, dte_max: int | None = None,
    ) -> list[dict[str, Any]]:
        """Fetch real-time intraday option strikes with Greeks.

        Same schema as EOD strikes but updated live.
        """
        rows = await self._get("datav2/live/strikes", ticker=ticker)

        if dte_max is not None:
            rows = [r for r in rows if int(r.get("dte", 999)) <= dte_max]

        return rows

    # ── Summaries ─────────────────────────────────────────────

    async def get_summaries(
        self, ticker: str, trade_date: str | None = None,
    ) -> dict[str, Any]:
        """Fetch IV summary across tenors (10d, 20d, 30d, 60d, 90d, 6m, 1y).

        Returns the first row dict from the summaries endpoint.
        """
        params: dict[str, str] = {"ticker": ticker}
        if trade_date:
            params["tradeDate"] = trade_date

        rows = await self._get("datav2/summaries", **params)
        return rows[0] if rows else {}

    # ── Live Summaries (intraday) ─────────────────────────────

    async def get_live_summary(self, ticker: str) -> dict[str, Any]:
        """Fetch real-time intraday IV summary."""
        rows = await self._get("datav2/live/summaries", ticker=ticker)
        return rows[0] if rows else {}

    # ── Convenience: find best strike by delta ────────────────

    def filter_strikes_by_delta(
        self,
        strikes: list[dict[str, Any]],
        option_type: str,
        target_delta: float = 0.35,
        delta_tolerance: float = 0.10,
        min_oi: int = 0,
        min_volume: int = 0,
        underlying_price: float = 0.0,
        max_dte: int = 5,
    ) -> list[dict[str, Any]]:
        """Filter and rank strikes by delta proximity.

        Args:
            strikes: Raw ORATS strike rows.
            option_type: "C" for calls, "P" for puts.
            target_delta: Target |delta| (e.g. 0.35).
            delta_tolerance: Accept |delta| within target +/- this.
            min_oi: Minimum open interest.
            min_volume: Minimum daily volume.
            underlying_price: Current underlying price (for sanity check).
            max_dte: Maximum DTE filter.

        Returns:
            Filtered strikes sorted by delta proximity (closest first).
        """
        side = "call" if option_type == "C" else "put"
        candidates: list[tuple[float, dict[str, Any]]] = []

        for row in strikes:
            dte = int(row.get("dte", 999))
            if dte > max_dte:
                continue

            delta_raw = row.get("delta")
            if delta_raw is None:
                continue
            delta = abs(float(delta_raw))

            if abs(delta - target_delta) > delta_tolerance:
                continue

            oi = int(row.get(f"{side}OpenInterest", row.get(f"{side}OpenInt", 0)))
            vol = int(row.get(f"{side}Volume", 0))
            if oi < min_oi or vol < min_volume:
                continue

            # Sanity: skip if strike is way off
            strike = float(row.get("strike", 0))
            if underlying_price > 0 and abs(strike - underlying_price) / underlying_price > 0.10:
                continue

            delta_distance = abs(delta - target_delta)
            candidates.append((delta_distance, row))

        candidates.sort(key=lambda x: x[0])
        return [row for _, row in candidates]
