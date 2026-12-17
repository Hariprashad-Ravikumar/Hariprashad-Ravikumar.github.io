#!/usr/bin/env python3
"""Fetch a small, public summary of Hari's GitHub into data/github-profile.json.

Runs daily from .github/workflows/github-contributions.yml with GitHub's official
GraphQL API and the workflow's own GITHUB_TOKEN (never printed). Public,
non-fork repositories only. On any problem it exits 0 and keeps the last good
file, so the homepage never shows an error. Standard library only.

What it records:
  - recent: the most recently pushed public repos that have a description
  - languages: primary language per public repo, counted, for a small bar
  - publicRepos: how many public, non-fork repos there are
  - mergedPRs: pull requests merged into other people's projects (the
    homepage only shows these once there are at least two)
"""
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone

LOGIN = "Hariprashad-Ravikumar"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "github-profile.json")

# Repos left off the homepage: the site itself, the profile README, and
# anything about an employer or a job search.
SKIP_NAMES = {LOGIN.lower(), f"{LOGIN.lower()}.github.io"}
SKIP_TEXT = re.compile(r"western\s*digital|\bwdc?\b|ultrastar|hamr|job|scout|recruit|hiring", re.I)

QUERY = """query($login: String!, $prs: String!) {
  user(login: $login) {
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false,
                 orderBy: {field: PUSHED_AT, direction: DESC}) {
      nodes {
        name description url pushedAt isArchived isPrivate
        primaryLanguage { name color }
      }
    }
  }
  search(query: $prs, type: ISSUE, first: 10) {
    issueCount
    nodes { ... on PullRequest { title url mergedAt repository { nameWithOwner isPrivate } } }
  }
}"""


def skip(reason: str) -> None:
    print(f"::warning::GitHub profile update skipped, keeping the last good data: {reason}")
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


def keep(repo: dict) -> bool:
    if repo.get("isPrivate") or repo.get("isArchived"):
        return False
    if repo["name"].lower() in SKIP_NAMES:
        return False
    return not SKIP_TEXT.search(f"{repo['name'].replace('-', ' ').replace('_', ' ')} {repo.get('description') or ''}")


def main() -> None:
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        skip("no GITHUB_TOKEN")
    try:
        prs_q = f"author:{LOGIN} is:pr is:merged is:public -user:{LOGIN}"
        data = gql(token, QUERY, {"login": LOGIN, "prs": prs_q})
        repos = [r for r in data["user"]["repositories"]["nodes"] if keep(r)]
        if not repos:
            skip("no public repos returned")

        recent = []
        for r in repos:
            desc = (r.get("description") or "").strip()
            if len(desc) < 20:
                continue
            lang = r.get("primaryLanguage") or {}
            recent.append({
                "name": r["name"],
                "description": desc,
                "url": r["url"],
                "language": lang.get("name"),
                "color": lang.get("color"),
                "pushed": r["pushedAt"][:10],
            })
            if len(recent) == 3:
                break

        counts: dict[str, dict] = {}
        for r in repos:
            lang = r.get("primaryLanguage")
            if not lang:
                continue
            # GitHub still labels older notebooks "Mathematica"; it is the same language.
            name = "Wolfram Language" if lang["name"] == "Mathematica" else lang["name"]
            entry = counts.setdefault(name, {"name": name, "color": lang.get("color"), "count": 0})
            entry["count"] += 1
        languages = sorted(counts.values(), key=lambda x: (-x["count"], x["name"]))

        merged = [
            {
                "title": n["title"],
                "repo": n["repository"]["nameWithOwner"],
                "url": n["url"],
                "merged": (n.get("mergedAt") or "")[:10],
            }
            for n in data["search"]["nodes"]
            if n and not n["repository"].get("isPrivate") and not SKIP_TEXT.search(n["title"] + " " + n["repository"]["nameWithOwner"])
        ]

        out = {
            "login": LOGIN,
            "profileUrl": f"https://github.com/{LOGIN}",
            "updated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "publicRepos": len(repos),
            "recent": recent,
            "languages": languages,
            "mergedPRs": merged,
        }
    except Exception as e:  # noqa: BLE001 - any failure keeps the last good file
        skip(str(e)[:200])

    try:
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
        if {k: v for k, v in old.items() if k != "updated"} == {k: v for k, v in out.items() if k != "updated"}:
            print("No change.")
            return
    except Exception:  # noqa: BLE001
        pass
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
        f.write("\n")
    print(f"Wrote {len(recent)} recent repos, {len(languages)} languages, {len(merged)} merged PRs.")


if __name__ == "__main__":
    main()
