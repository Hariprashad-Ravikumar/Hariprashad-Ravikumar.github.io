#!/usr/bin/env python3
"""Save Hari's GitHub achievement badges into data/github-achievements.json.

GitHub has no API for achievements, so this reads the public profile pages and
downloads each official badge image into public/images/github-achievements/
(so the site never hotlinks GitHub). Runs daily from the contributions
workflow. On any problem it exits 0 and keeps the last good data and images.
Standard library only.
"""
import html
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone

LOGIN = "Hariprashad-Ravikumar"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "data", "github-achievements.json")
IMG_DIR = os.path.join(ROOT, "public", "images", "github-achievements")
PAGES = [f"https://github.com/{LOGIN}?tab=achievements", f"https://github.com/{LOGIN}"]
ASSET_HOST = "https://github.githubassets.com/"
UA = {"User-Agent": "Mozilla/5.0 (portfolio achievements updater)", "Accept-Language": "en"}


def skip(reason: str) -> None:
    print(f"::warning::GitHub achievements update skipped, keeping the last good data: {reason}")
    sys.exit(0)


def get(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


IMG_RE = re.compile(r"<img\b[^>]*>", re.I)
ATTR_RE = re.compile(r'([a-zA-Z_:-]+)\s*=\s*"([^"]*)"')
TIER_RE = re.compile(r"achievement-tier-label[^>]*>\s*(x\d+)\s*<", re.I)


def parse(page: str) -> list[dict]:
    found: dict[str, dict] = {}
    imgs = list(IMG_RE.finditer(page))
    for i, m in enumerate(imgs):
        attrs = {k.lower(): html.unescape(v) for k, v in ATTR_RE.findall(m.group(0))}
        alt = attrs.get("alt", "")
        if not alt.startswith("Achievement: "):
            continue
        name = alt[len("Achievement: "):].strip()
        src = attrs.get("src", "")
        if not name or not src.startswith(ASSET_HOST) or not src.lower().endswith(".png"):
            continue
        # The tier label ("x2", "x3"…) sits right after the badge image.
        end = imgs[i + 1].start() if i + 1 < len(imgs) else len(page)
        tier = TIER_RE.search(page, m.end(), min(end, m.end() + 1500))
        prev = found.get(name)
        item = {"name": name, "tier": tier.group(1) if tier else None, "src": src}
        if not prev or (item["tier"] and not prev["tier"]):
            found[name] = item
    return list(found.values())


def main() -> None:
    badges: list[dict] = []
    for url in PAGES:
        try:
            page = get(url).decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001
            print(f"Could not read {url}: {e}")
            continue
        badges = parse(page)
        print(f"{url}: {len(page)} bytes, {page.count('Achievement: ')} achievement markers, {len(badges)} badges parsed")
        if badges:
            break
    if not badges:
        skip("no achievement badges found on the profile pages")

    os.makedirs(IMG_DIR, exist_ok=True)
    out = []
    for b in badges:
        slug = re.sub(r"[^a-z0-9]+", "-", b["name"].lower()).strip("-")
        path = os.path.join(IMG_DIR, f"{slug}.png")
        try:
            data = get(b["src"])
            if not data.startswith(b"\x89PNG") or len(data) > 1_000_000:
                raise ValueError("not a PNG badge")
            with open(path, "wb") as f:
                f.write(data)
        except Exception as e:  # noqa: BLE001
            if not os.path.exists(path):
                skip(f"badge image for {b['name']} failed: {e}")
        out.append({"name": b["name"], "slug": slug, "tier": b["tier"], "image": f"/images/github-achievements/{slug}.png"})
        print(f"  {b['name']} {b['tier'] or ''}")

    data = {
        "profileUrl": f"https://github.com/{LOGIN}?tab=achievements",
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "achievements": out,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
