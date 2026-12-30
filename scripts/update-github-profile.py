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
  - github-repos.json: star, fork and contributor counts for the repos in COUNTED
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

REPOS_OUT = os.path.join(os.path.dirname(OUT), "github-repos.json")
# Repos whose stars, forks and contributors the site shows (components/content/RepoStats.tsx).
COUNTED = ("Open-OverLeaf",)
# AI coding tools that commit from an ordinary account, so GitHub doesn't mark
# them as bots. Kept in step with RepoStats.tsx.
NOT_PEOPLE = {"claude", "copilot", "cursoragent"}

# Repos left off the homepage: the site itself, the profile README, and
# anything about an employer or a job search.
SKIP_NAMES = {LOGIN.lower(), f"{LOGIN.lower()}.github.io"}
SKIP_TEXT = re.compile(r"western\s*digital|\bwdc?\b|ultrastar|hamr|job|scout|recruit|hiring", re.I)

QUERY = """query($login: String!, $prs: String!) {
  user(login: $login) {
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false,
                 orderBy: {field: PUSHED_AT, direction: DESC}) {
      nodes {
        name description url pushedAt isArchived isPrivate stargazerCount forkCount
        primaryLanguage { name color }
        languages(first: 30, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } }
      }
    }
  }
  activity: user(login: $login) {
    contributionsCollection {
      startedAt endedAt
      totalCommitContributions totalPullRequestContributions
      totalIssueContributions totalPullRequestReviewContributions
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


def own_work(repo: dict) -> bool:
    """Public and not tied to the day job. Archived repos still count."""
    if repo.get("isPrivate"):
        return False
    return not SKIP_TEXT.search(f"{repo['name'].replace('-', ' ').replace('_', ' ')} {repo.get('description') or ''}")


def keep(repo: dict) -> bool:
    """Repos for the recent list and repo count: own work, not archived, not the profile or site repo."""
    if repo.get("isArchived") or repo["name"].lower() in SKIP_NAMES:
        return False
    return own_work(repo)


def lang_name(name: str) -> str:
    # GitHub still labels older notebooks "Mathematica"; it is the same language.
    return "Wolfram Language" if name == "Mathematica" else name


# A language under this share of one repo's code is left out for that repo:
# usually a bundled script, man page or build file, not code written there.
MIN_REPO_SHARE = 0.02


def language_share(repos: list[dict]) -> dict:
    """Share of code by language, with every repository counting equally.

    Raw byte totals are swamped by notebooks that store their outputs, so each
    repo's languages are turned into fractions of that repo, and the fractions
    are averaged over all repos. Bytes are kept for reference. GitHub's
    Linguist already leaves out vendored, generated and documentation files.
    """
    langs: dict[str, dict] = {}
    counted = 0
    for r in repos:
        edges = (r.get("languages") or {}).get("edges") or []
        total = sum(int(e["size"]) for e in edges)
        if not total:
            continue
        kept = [e for e in edges if int(e["size"]) / total >= MIN_REPO_SHARE]
        kept_total = sum(int(e["size"]) for e in kept)
        counted += 1
        for e in kept:
            name = lang_name(e["node"]["name"])
            entry = langs.setdefault(name, {"name": name, "color": e["node"].get("color"), "bytes": 0, "repos": 0, "weight": 0.0})
            entry["bytes"] += int(e["size"])
            entry["repos"] += 1
            entry["weight"] += int(e["size"]) / kept_total
    ordered = sorted(langs.values(), key=lambda x: (-x["weight"], x["name"]))
    for l in ordered:
        l["percent"] = round(100 * l.pop("weight") / counted, 1) if counted else 0
    return {
        "method": "repo-weighted",
        "totalBytes": sum(l["bytes"] for l in ordered),
        "repos": counted,
        "languages": ordered,
    }


def contributors(token: str, repo: str) -> int | None:
    """People with a commit in the repo, bots left out. None if GitHub doesn't answer."""
    req = urllib.request.Request(
        f"https://api.github.com/repos/{LOGIN}/{repo}/contributors?per_page=100",
        headers={"Authorization": f"bearer {token}", "Accept": "application/vnd.github+json", "User-Agent": LOGIN},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            people = json.loads(r.read().decode("utf-8"))
        return sum(1 for c in people if c.get("type") == "User" and c["login"].lower() not in NOT_PEOPLE) or None
    except Exception:  # noqa: BLE001 - keep the last good count
        return None


def save_counts(token: str, nodes: list[dict]) -> None:
    """Star, fork and contributor counts, written only when one changed."""
    found = {r["name"]: {"stars": r["stargazerCount"], "forks": r["forkCount"]} for r in nodes if r["name"] in COUNTED}
    try:
        with open(REPOS_OUT, encoding="utf-8") as f:
            old = json.load(f)["repos"]
    except Exception:  # noqa: BLE001
        old = {}
    for name, counts in found.items():
        people = contributors(token, name) or old.get(name, {}).get("contributors")
        if people:
            counts["contributors"] = people
    repos = {**old, **found}
    if repos == old:
        return
    with open(REPOS_OUT, "w", encoding="utf-8") as f:
        json.dump({"updated": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "repos": repos}, f, indent=1)
        f.write("\n")


def main() -> None:
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        skip("no GITHUB_TOKEN")
    try:
        prs_q = f"author:{LOGIN} is:pr is:merged is:public -user:{LOGIN}"
        data = gql(token, QUERY, {"login": LOGIN, "prs": prs_q})
        nodes = data["user"]["repositories"]["nodes"]
        save_counts(token, nodes)
        repos = [r for r in nodes if keep(r)]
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
            name = lang_name(lang["name"])
            entry = counts.setdefault(name, {"name": name, "color": lang.get("color"), "count": 0})
            entry["count"] += 1
        languages = sorted(counts.values(), key=lambda x: (-x["count"], x["name"]))
        share = language_share([r for r in nodes if own_work(r)])
        if not share["totalBytes"]:
            skip("no language data returned")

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

        cc = data["activity"]["contributionsCollection"]
        # GitHub's "Activity overview": the past year's public contributions by kind.
        activity = {
            "from": cc["startedAt"][:10],
            "to": cc["endedAt"][:10],
            "commits": cc["totalCommitContributions"],
            "pullRequests": cc["totalPullRequestContributions"],
            "issues": cc["totalIssueContributions"],
            "reviews": cc["totalPullRequestReviewContributions"],
        }

        out = {
            "login": LOGIN,
            "profileUrl": f"https://github.com/{LOGIN}",
            "updated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "publicRepos": len(repos),
            "recent": recent,
            "languages": languages,
            "languageShare": share,
            "activity": activity,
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
    print(f"Wrote {len(recent)} recent repos, {len(share['languages'])} languages by size, {len(merged)} merged PRs.")


if __name__ == "__main__":
    main()
