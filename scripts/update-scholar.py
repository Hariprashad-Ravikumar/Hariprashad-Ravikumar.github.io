#!/usr/bin/env python3
"""Fetch Hari's Google Scholar numbers through SerpApi into data/scholar.json.

Runs once a day from .github/workflows/scholar.yml (SerpApi's free plan allows
250 searches a month; a run uses one, plus one per paper whose
citation count changed, to read the years of its citing works). The key comes only from the
SERPAPI_KEY environment variable and is never printed.

On any problem (no key, quota used up, network error, odd numbers) the script
exits 0 and leaves the last good file untouched, so the site keeps showing the
last good snapshot and never an error. Standard library only.
"""
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone

AUTHOR_ID = "o6cDFRwAAAAJ"
PROFILE_URL = f"https://scholar.google.com/citations?user={AUTHOR_ID}&hl=en"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "scholar.json")


def skip(reason: str) -> None:
    print(f"::warning::Scholar update skipped, keeping the last good data: {reason}")
    sys.exit(0)


def pick(table: list, name: str) -> tuple:
    """Return (all, since, since_year) for one row of SerpApi's cited_by.table."""
    for row in table:
        if name in row:
            vals = row[name]
            since_key = next((k for k in vals if k.startswith("since_")), None)
            year = int(since_key.split("_")[1]) if since_key and since_key.split("_")[1].isdigit() else None
            return int(vals.get("all", 0) or 0), int(vals.get(since_key, 0) or 0) if since_key else 0, year
    return 0, 0, None


def serpapi(params: dict, key: str) -> dict:
    """One SerpApi search. Raises on any failure; the key never reaches a message."""
    query = urllib.parse.urlencode({**params, "api_key": key})
    try:
        with urllib.request.urlopen(f"https://serpapi.com/search.json?{query}", timeout=60) as r:
            res = json.loads(r.read().decode("utf-8"))
    except Exception as e:  # noqa: BLE001
        raise RuntimeError(str(e).replace(key, "***")) from None
    if not isinstance(res, dict) or res.get("error"):
        raise RuntimeError(str(res.get("error") if isinstance(res, dict) else "bad response").replace(key, "***"))
    return res


YEAR = re.compile(r"\b(19[5-9][0-9]|20[0-9][0-9])\b")


def citing_years(cites_id: str, expected: int, key: str) -> dict | None:
    """Years of the works that cite one paper, as {"2026": 1, ...}.

    Uses Scholar's "Cited by" list for that paper (20 results a search, so a
    paper with n citations costs ceil(n/20) searches). Returns None on any
    failure so the caller keeps the last good counts.
    """
    years: dict = {}
    seen = 0
    for start in range(0, min(expected, 200), 20):
        try:
            res = serpapi({"engine": "google_scholar", "cites": cites_id, "hl": "en", "num": 20, "start": start}, key)
        except RuntimeError as e:
            print(f"::warning::Couldn't read the citing works, keeping the last good counts: {e}")
            return None
        results = res.get("organic_results") or []
        for item in results:
            summary = ((item.get("publication_info") or {}).get("summary")) or ""
            found = YEAR.findall(summary)
            if found:
                y = found[-1]
                years[y] = years.get(y, 0) + 1
            seen += 1
        if len(results) < 20:
            break
    return years if seen else None


def main() -> None:
    key = os.environ.get("SERPAPI_KEY", "").strip()
    if not key:
        skip("the SERPAPI_KEY secret isn't set yet")

    try:
        res = serpapi({"engine": "google_scholar_author", "author_id": AUTHOR_ID, "hl": "en", "num": 100}, key)
    except RuntimeError as e:
        skip(f"request failed ({e})")

    table = (res.get("cited_by") or {}).get("table") or []
    citations, citations_since, since_year = pick(table, "citations")
    h_index, h_since, _ = pick(table, "h_index")
    i10, i10_since, _ = pick(table, "i10_index")

    # Scholar's "Cited by" bar chart: citations received in each year.
    by_year = []
    for point in (res.get("cited_by") or {}).get("graph") or []:
        try:
            year, count = int(point.get("year")), int(point.get("citations") or 0)
        except (TypeError, ValueError):
            continue
        if 1990 <= year <= 2100 and count >= 0:
            by_year.append({"year": year, "citations": count})
    by_year.sort(key=lambda p: p["year"])

    papers = []
    for a in res.get("articles") or []:
        if not a.get("title"):
            continue
        year = str(a.get("year") or "")
        papers.append({
            "title": a["title"].strip(),
            "publication": (a.get("publication") or "").strip(),
            "citations": int(((a.get("cited_by") or {}).get("value")) or 0),
            "year": int(year) if year.isdigit() else None,
        })
    if not papers:
        skip("no papers in the response")

    old = {}
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
        # Citation totals only grow; a big drop means a bad response, not real data.
        if old.get("citations", 0) > 0 and citations < old["citations"] * 0.8:
            skip(f"citations fell from {old['citations']} to {citations}")

    # Scholar leaves its "Cited by" year chart out for profiles with very few
    # citations, so then count the years of the citing works ourselves. Each
    # paper's list is only fetched again when its citation count changes, so
    # most days this costs no extra searches.
    cache = old.get("citingYears") or {}
    new_cache = {}
    if not by_year:
        totals: dict = {}
        for a in res.get("articles") or []:
            cited = a.get("cited_by") or {}
            cid, n = str(cited.get("cites_id") or ""), int(cited.get("value") or 0)
            if not cid or n <= 0:
                continue
            entry = cache.get(cid)
            if not entry or entry.get("count") != n:
                years = citing_years(cid, n, key)
                entry = {"count": n, "years": years} if years is not None else entry
            if entry:
                new_cache[cid] = entry
                for y, c in entry["years"].items():
                    totals[int(y)] = totals.get(int(y), 0) + int(c)
        by_year = [{"year": y, "citations": c} for y, c in sorted(totals.items())]
        if not by_year and old.get("citationsByYear"):
            by_year = old["citationsByYear"]

    data = {
        "source": "Google Scholar",
        "profileUrl": PROFILE_URL,
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "citations": citations,
        "citationsSince": citations_since,
        "sinceYear": since_year,
        "hIndex": h_index,
        "hIndexSince": h_since,
        "i10Index": i10,
        "i10IndexSince": i10_since,
        "citationsByYear": by_year,
        "papers": papers,
    }
    if new_cache:
        data["citingYears"] = new_cache
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"Updated: {citations} citations, h-index {h_index}, {len(papers)} papers.")


if __name__ == "__main__":
    main()
