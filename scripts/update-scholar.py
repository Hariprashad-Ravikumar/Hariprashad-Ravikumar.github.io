#!/usr/bin/env python3
"""Fetch Hari's Google Scholar numbers through SerpApi into data/scholar.json.

Runs once a day from .github/workflows/scholar.yml (SerpApi's free plan allows
250 searches a month; one run uses one). The key comes only from the
SERPAPI_KEY environment variable and is never printed.

On any problem (no key, quota used up, network error, odd numbers) the script
exits 0 and leaves the last good file untouched, so the site keeps showing the
last good snapshot and never an error. Standard library only.
"""
import json
import os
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


def main() -> None:
    key = os.environ.get("SERPAPI_KEY", "").strip()
    if not key:
        skip("the SERPAPI_KEY secret isn't set yet")

    query = urllib.parse.urlencode({
        "engine": "google_scholar_author",
        "author_id": AUTHOR_ID,
        "hl": "en",
        "num": 100,
        "api_key": key,
    })
    try:
        with urllib.request.urlopen(f"https://serpapi.com/search.json?{query}", timeout=60) as r:
            res = json.loads(r.read().decode("utf-8"))
    except Exception as e:  # noqa: BLE001 - any failure means "keep the old data"
        skip(f"request failed ({str(e).replace(key, '***')})")

    if not isinstance(res, dict) or res.get("error"):
        skip(f"SerpApi error ({str(res.get('error') if isinstance(res, dict) else 'bad response').replace(key, '***')})")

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

    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
        # Citation totals only grow; a big drop means a bad response, not real data.
        if old.get("citations", 0) > 0 and citations < old["citations"] * 0.8:
            skip(f"citations fell from {old['citations']} to {citations}")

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
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"Updated: {citations} citations, h-index {h_index}, {len(papers)} papers.")


if __name__ == "__main__":
    main()
