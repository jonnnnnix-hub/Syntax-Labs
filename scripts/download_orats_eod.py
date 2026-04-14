#!/usr/bin/env python3
"""Download and cache ORATS EOD strikes + IV rank for Trident backtesting.

Caches to: data/flat_files_s3/{TICKER}/orats_eod/{TICKER}_orats_eod_{DATE}.json

Each cached file contains:
  - ticker, trade_date
  - iv_rank, iv_percentile, current_iv, hv_20, hv_60
  - atm_iv, slope, put_call_vol_ratio (from cores)
  - strikes: list of per-strike rows with Greeks, OI, volume

Usage:
    .venv/bin/python scripts/download_orats_eod.py
    .venv/bin/python scripts/download_orats_eod.py --from-date 2024-01-02 --to-date 2024-12-31
    .venv/bin/python scripts/download_orats_eod.py --check-only
"""

from __future__ import annotations

import argparse
import asyncio
import json
import logging
import sys
import time
from datetime import date, datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

from flowedge.scanner.providers.orats_client import OratsClient  # noqa: E402

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("orats.downloader")

TICKERS = ["SPY", "QQQ", "IWM"]
CACHE_BASE = Path("data/flat_files_s3")
MAX_DTE = 5  # only cache strikes with DTE <= 5


def _cache_path(ticker: str, trade_date: str) -> Path:
    return (
        CACHE_BASE / ticker / "orats_eod"
        / f"{ticker}_orats_eod_{trade_date}.json"
    )


def _trading_days(from_date: date, to_date: date) -> list[date]:
    """Generate weekdays between from_date and to_date inclusive."""
    days: list[date] = []
    d = from_date
    while d <= to_date:
        if d.weekday() < 5:  # Mon-Fri
            days.append(d)
        d += timedelta(days=1)
    return days


async def download_day(
    client: OratsClient,
    ticker: str,
    trade_date: str,
) -> bool:
    """Download and cache one ticker-day of ORATS data.

    Returns True if data was saved, False if skipped or failed.
    """
    path = _cache_path(ticker, trade_date)
    if path.exists():
        return False  # already cached

    try:
        # Fetch IV rank and cores in parallel
        iv_task = client.get_iv_rank(ticker, trade_date=trade_date)
        cores_task = client.get_cores(ticker, trade_date=trade_date)
        strikes_task = client.get_strikes(
            ticker, trade_date=trade_date, dte_max=MAX_DTE,
        )

        iv_data, cores_data, strikes_data = await asyncio.gather(
            iv_task, cores_task, strikes_task,
        )

        if not iv_data and not strikes_data:
            logger.debug("No ORATS data for %s on %s", ticker, trade_date)
            return False

        record = {
            "ticker": ticker,
            "trade_date": trade_date,
            # IV rank
            "iv_rank": iv_data.get("iv_rank"),
            "iv_percentile": iv_data.get("iv_percentile"),
            "current_iv": iv_data.get("current_iv"),
            "hv_20": iv_data.get("hv_20"),
            "hv_60": iv_data.get("hv_60"),
            # Cores
            "atm_iv": float(cores_data.get("atmIvM1", 0)) if cores_data else None,
            "slope": float(cores_data.get("slope", 0)) if cores_data else None,
            "put_call_vol_ratio": (
                int(cores_data.get("pVolu", 0))
                / max(int(cores_data.get("cVolu", 1)), 1)
                if cores_data else None
            ),
            "call_volume": int(cores_data.get("cVolu", 0)) if cores_data else None,
            "put_volume": int(cores_data.get("pVolu", 0)) if cores_data else None,
            "call_oi": int(cores_data.get("cOi", 0)) if cores_data else None,
            "put_oi": int(cores_data.get("pOi", 0)) if cores_data else None,
            "hv_20_orats": float(cores_data.get("orHv20d", 0)) if cores_data else None,
            "iv_pctile_1y": float(cores_data.get("ivPctile1y", 0)) if cores_data else None,
            # Strikes (filtered to DTE <= 5)
            "strikes": strikes_data,
            "strikes_count": len(strikes_data),
        }

        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(record, indent=2, default=str))
        return True

    except Exception as exc:
        logger.error("Failed %s %s: %s", ticker, trade_date, exc)
        return False


async def run_download(
    from_date: date,
    to_date: date,
    check_only: bool = False,
) -> None:
    days = _trading_days(from_date, to_date)
    total = len(days) * len(TICKERS)

    if check_only:
        cached = 0
        missing = 0
        for ticker in TICKERS:
            for d in days:
                path = _cache_path(ticker, d.isoformat())
                if path.exists():
                    cached += 1
                else:
                    missing += 1
        logger.info(
            "ORATS EOD cache: %d cached, %d missing out of %d total",
            cached, missing, total,
        )
        return

    logger.info(
        "Downloading ORATS EOD data: %d dates x %d tickers = %d requests",
        len(days), len(TICKERS), total,
    )

    async with OratsClient() as client:
        downloaded = 0
        skipped = 0

        for i, d in enumerate(days):
            for ticker in TICKERS:
                trade_date = d.isoformat()
                saved = await download_day(client, ticker, trade_date)
                if saved:
                    downloaded += 1
                    logger.info(
                        "[%d/%d] %s %s — saved (%d strikes)",
                        i * len(TICKERS) + TICKERS.index(ticker) + 1,
                        total, ticker, trade_date,
                        len(json.loads(
                            _cache_path(ticker, trade_date).read_text(),
                        ).get("strikes", [])),
                    )
                else:
                    skipped += 1

                # Rate limit: 0.5s between requests
                await asyncio.sleep(0.5)

            # Longer pause between days
            await asyncio.sleep(1.0)

    logger.info(
        "Done: %d downloaded, %d skipped (already cached or no data)",
        downloaded, skipped,
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Download ORATS EOD strikes + IV for Trident backtesting",
    )
    parser.add_argument(
        "--from-date",
        default="2023-01-03",
        help="Start date (YYYY-MM-DD, default 2023-01-03)",
    )
    parser.add_argument(
        "--to-date",
        default=date.today().isoformat(),
        help="End date (YYYY-MM-DD, default today)",
    )
    parser.add_argument(
        "--check-only",
        action="store_true",
        help="Only check what data exists in cache",
    )
    args = parser.parse_args()

    from_d = date.fromisoformat(args.from_date)
    to_d = date.fromisoformat(args.to_date)

    asyncio.run(run_download(from_d, to_d, check_only=args.check_only))


if __name__ == "__main__":
    main()
