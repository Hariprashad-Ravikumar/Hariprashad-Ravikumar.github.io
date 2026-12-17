#!/usr/bin/env python3
"""Fetch citation stats from Hari's public Google Scholar profile into data/scholar.json.

Runs daily from .github/workflows/scholar.yml. Google Scholar has no API and
sometimes blocks cloud servers. On any problem (blocked, CAPTCHA, changed page,
numbers that look wrong) this script exits 0 and leaves the last good file
untouched, so the site keeps showing the last good snapshot.
Standard library only, one profile request per run.
"""
import html
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone

USER = "o6cDFRwAAAAJ"
URLS = [
    f"https://scholar.google.com/citations?user={USER}&hl=en&cstart=0&pagesize=100",
    f"https://scholar.google.com/citations?hl=en&user={USER}",
]
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "scholar.json")


def skip(reason: str) -> None:
    print(f"::warning::Scholar update skipped, keeping the last good data: {reason}")
    sys.exit(0)


def text(fragment: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", fragment)).strip()


def to_int(s: str) -> int:
    s = s.replace(",", "").strip()
    return int(s) if s.isdigit() else 0


def fetch(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/131.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml",
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def main() -> None:
    page, errors = "", []
    for i, url in enumerate(URLS):
        if i:
            time.sleep(20)  # one gentle retry, never a burst
        try:
            page = fetch(url)
            break
        except Exception as e:  # noqa: BLE001 - any network failure means "keep old data"
            errors.append(str(e))
    if not page:
        skip(f"request failed ({'; '.join(errors)})")

    if "gsc_rsb_st" not in page or "gsc_a_t" not in page:
        skip("profile page not returned (likely blocked or a CAPTCHA)")

    # Summary table: rows Citations / h-index / i10-index, columns All / Since YYYY.
    table = re.search(r'<table id="gsc_rsb_st".*?</table>', page, re.S)
    cells = re.findall(r'<td class="gsc_rsb_std">(.*?)</td>', table.group(0) if table else "", re.S)
    if len(cells) < 6:
        skip("summary table not found")
    nums = [to_int(text(c)) for c in cells[:6]]
    since = re.search(r"Since (\d{4})", table.group(0))

    papers = []
    for row in re.findall(r'<tr class="gsc_a_tr">(.*?)</tr>', page, re.S):
        title = re.search(r'class="gsc_a_at"[^>]*>(.*?)</a>', row, re.S)
        cites = re.search(r'class="gsc_a_ac[^"]*"[^>]*>(.*?)</a>', row, re.S)
        year = re.search(r'class="gsc_a_h gsc_a_hc[^"]*"[^>]*>(.*?)</span>', row, re.S)
        if not title:
            continue
        papers.append({
            "title": text(title.group(1)),
            "citations": to_int(text(cites.group(1))) if cites else 0,
            "year": to_int(text(year.group(1))) if year else None,
        })
    if not papers:
        skip("no papers parsed")

    data = {
        "profileUrl": f"https://scholar.google.com/citations?user={USER}&hl=en",
        "citations": nums[0],
        "citationsSince": nums[1],
        "hIndex": nums[2],
        "hIndexSince": nums[3],
        "i10Index": nums[4],
        "i10IndexSince": nums[5],
        "sinceYear": int(since.group(1)) if since else None,
        "papers": papers,
    }

    old = None
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
        # Citation totals only grow; a big drop means a bad parse, not real data.
        if old.get("citations", 0) > 0 and data["citations"] < old["citations"] * 0.8:
            skip(f"citations fell from {old['citations']} to {data['citations']}")
        same = {k: v for k, v in old.items() if k != "updated"} == data
        if same:
            print("No change in Scholar numbers.")
            return

    data["updated"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"Updated: {data['citations']} citations, h-index {data['hIndex']}, {len(papers)} papers.")


if __name__ == "__main__":
    main()
