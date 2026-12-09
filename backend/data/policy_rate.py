"""Current policy rate right after an FOMC decision.

FRED's effective funds rate (DFF) reflects a decision only from the next
business day and is published a day later still, so for ~2 days after a hike
or cut the "current rate" every forecast is measured from was stale (after the
2026-12-09 hike the site still showed 3.89% and a "+25 by January" call that
was really the hike that had already happened).

This module finds a decision that is not yet in the DFF print and returns the
change in the target-range midpoint, so callers can use DFF + change as the
current rate. Sources, in order:
  1. The Fed's own press release for the latest meeting (available minutes
     after the decision).
  2. FRED DFEDTARU / DFEDTARL (target range; updates on the effective date).
Only clearly-parsed numbers are used; anything ambiguous returns None and the
plain DFF print stands.
"""
from __future__ import annotations

import html as _html
import logging
import re
from datetime import date, datetime, timedelta, timezone

import httpx

from backend.config import settings

logger = logging.getLogger("fed_watcher.policy_rate")

_UA = "Mozilla/5.0 (compatible; fed-watcher/1.0)"
_FRED = "https://api.stlouisfed.org/fred/series/observations"
_RELEASE = "https://www.federalreserve.gov/newsevents/pressreleases/monetary{d}a.htm"
_RANGE_RE = re.compile(
    r"target range for the federal funds rate\s+(?:by\s+[\w/\- ]+?\s+)?(?:to|at)\s+"
    r"(\d[\d/\-]*)\s+to\s+(\d[\d/\-]*)\s+percent",
    re.I,
)


def _frac(s: str) -> float:
    """'4-1/4' → 4.25, '3/4' → 0.75, '4' → 4.0"""
    s = s.strip()
    whole, _, frac = s.partition("-")
    if "/" in whole:            # bare fraction such as "1/4"
        whole, frac = "0", whole
    val = float(whole)
    if frac:
        n, d = frac.split("/")
        val += float(n) / float(d)
    return val


def parse_target_range(text: str) -> tuple[float, float] | None:
    """Target range (low, high) from FOMC statement text, or None."""
    plain = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", _html.unescape(text)))
    m = _RANGE_RE.search(plain)
    if not m:
        return None
    try:
        lo, hi = _frac(m.group(1)), _frac(m.group(2))
    except Exception:
        return None
    if abs((hi - lo) - 0.25) > 1e-6 or not (0.0 <= lo <= 20.0):
        return None
    return lo, hi


async def _fred_target() -> dict[str, tuple[float, float]]:
    """date → (low, high) for the last ~3 weeks of the target range."""
    out: dict[str, dict[str, float]] = {}
    async with httpx.AsyncClient(timeout=15) as client:
        for sid, k in (("DFEDTARL", "lo"), ("DFEDTARU", "hi")):
            r = await client.get(_FRED, params={
                "series_id": sid, "api_key": settings.FRED_API_KEY,
                "file_type": "json", "limit": 21, "sort_order": "desc",
            })
            r.raise_for_status()
            for o in r.json()["observations"]:
                if o["value"] != ".":
                    out.setdefault(o["date"], {})[k] = float(o["value"])
    return {d: (v["lo"], v["hi"]) for d, v in out.items() if "lo" in v and "hi" in v}


def _last_meeting(now_utc: datetime) -> date | None:
    """Most recent FOMC decision date whose statement can be out (19:00 UTC)."""
    from backend.fomc_calendar import all_meetings
    today = now_utc.date()
    past = [d for d, _ in all_meetings(today - timedelta(days=120), today)
            if d < today or now_utc.hour >= 19]
    return past[-1] if past else None


async def pending_decision(dff_date: str | None) -> dict | None:
    """Decision not yet reflected in the DFF print dated `dff_date`.
    Returns {decision_date, change_bps, range_low, range_high, source} or None."""
    if not dff_date:
        return None
    try:
        target = await _fred_target()
    except Exception as e:
        logger.warning("policy_rate: FRED target range unavailable: %s", e)
        return None
    if not target:
        return None
    dates = sorted(target)
    at_dff = [d for d in dates if d <= dff_date]
    if not at_dff:
        return None
    old = target[at_dff[-1]]
    new, new_date, source = target[dates[-1]], dates[-1], "FRED target range"

    # Fed press release — ahead of FRED on decision day.
    try:
        mtg = _last_meeting(datetime.now(timezone.utc))
        if mtg and mtg.isoformat() >= dff_date and dates[-1] <= mtg.isoformat():
            async with httpx.AsyncClient(timeout=20, follow_redirects=True,
                                         headers={"User-Agent": _UA}) as client:
                r = await client.get(_RELEASE.format(d=mtg.strftime("%Y%m%d")))
            if r.status_code == 200:
                rng = parse_target_range(r.text)
                if rng:
                    new, new_date, source = rng, mtg.isoformat(), "FOMC statement"
    except Exception as e:
        logger.warning("policy_rate: FOMC statement unavailable: %s", e)

    change = (new[0] + new[1]) / 2 - (old[0] + old[1]) / 2
    if abs(change) < 0.01 or abs(change) > 1.0:
        return None
    res = {
        "decision_date": new_date,
        "change_bps": round(change * 100),
        "range_low": new[0],
        "range_high": new[1],
        "source": source,
    }
    logger.info("policy_rate: pending decision %s", res)
    return res
