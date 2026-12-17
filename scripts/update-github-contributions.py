#!/usr/bin/env python3
"""Fetch Hari's GitHub contribution calendar for every year into data/github-contributions.json.

Runs daily from .github/workflows/github-contributions.yml using GitHub's official
GraphQL API and the workflow's own GITHUB_TOKEN (never printed). On any problem
it exits 0 and keeps the last good file, so the site never shows an error.
Private contributions only count if "Include private contributions" is on in
the GitHub profile settings. Standard library only.
"""
import json
import os
import sys
import urllib.request
from datetime import datetime, timezone

LOGIN = "Hariprashad-Ravikumar"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "github-contributions.json")
LEVELS = {"NONE": 0, "FIRST_QUARTILE": 1, "SECOND_QUARTILE": 2, "THIRD_QUARTILE": 3, "FOURTH_QUARTILE": 4}


def skip(reason: str) -> None:
    print(f"::warning::GitHub contributions update skipped, keeping the last good data: {reason}")
    sys.exit(0)


def gql(token: str, query: str, variables: dict) -> dict:
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps({"query": query, "variables": variables}).encode(),
        headers={"Authorization": f"bearer {token}", "Content-Type": "application/json", "User-Agent": LOGIN},
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        res = json.loads(r.read().decode("utf-8"))
    if res.get("errors"):
        raise RuntimeError("; ".join(e.get("message", "") for e in res["errors"]))
    return res["data"]


YEARS_Q = """query($login: String!) { user(login: $login) { contributionsCollection { contributionYears } } }"""
YEAR_Q = """query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}"""


def main() -> None:
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        skip("no GITHUB_TOKEN")
    try:
        years = gql(token, YEARS_Q, {"login": LOGIN})["user"]["contributionsCollection"]["contributionYears"]
        out_years = []
        now = datetime.now(timezone.utc)
        for y in sorted(years, reverse=True):
            end = f"{y}-12-31T23:59:59Z" if y < now.year else now.strftime("%Y-%m-%dT%H:%M:%SZ")
            cal = gql(token, YEAR_Q, {"login": LOGIN, "from": f"{y}-01-01T00:00:00Z", "to": end})
            cal = cal["user"]["contributionsCollection"]["contributionCalendar"]
            days = [d for w in cal["weeks"] for d in w["contributionDays"]]
            days = [d for d in days if d["date"].startswith(str(y))]
            if not days:
                continue
            out_years.append({
                "year": y,
                "total": cal["totalContributions"],
                "start": days[0]["date"],
                "counts": [d["contributionCount"] for d in days],
                "levels": [LEVELS.get(d["contributionLevel"], 0) for d in days],
            })
    except Exception as e:  # noqa: BLE001 - any failure means "keep the old data"
        skip(str(e).replace(token, "***"))

    if not out_years:
        skip("no contribution years returned")

    data = {
        "login": LOGIN,
        "profileUrl": f"https://github.com/{LOGIN}",
        "updated": now.strftime("%Y-%m-%d"),
        "years": out_years,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    print(f"Updated: {len(out_years)} years, {sum(y['total'] for y in out_years)} contributions.")


if __name__ == "__main__":
    main()
