"""Library item schema helpers and stable IDs."""
from __future__ import annotations

import re
from urllib.parse import urlparse, parse_qs, unquote

CATEGORIES = {
    "videos", "shorts", "books", "maps", "posters", "3d", "shop",
    "apps", "writeups", "data",
}
STATUSES = {"published", "unpublished", "unlisted", "excluded"}
VISIBILITY = {"public", "private"}
RECIPE_LEVELS = {"full", "partial", "unknown"}
REQUIRED = ("id", "status", "visibility", "category", "title", "added", "updated")


def youtube_id(url: str) -> str | None:
    if not url:
        return None
    u = url.strip()
    m = re.search(r"(?:youtu\.be/|youtube\.com/(?:shorts/|watch\?v=|embed/|live/))([A-Za-z0-9_-]{11})", u)
    if m:
        return m.group(1)
    q = parse_qs(urlparse(u).query)
    v = q.get("v", [None])[0]
    if v and re.fullmatch(r"[A-Za-z0-9_-]{11}", v):
        return v
    return None


def amazon_asin(url: str) -> str | None:
    if not url:
        return None
    m = re.search(r"/dp/([A-Z0-9]{10})", url)
    return m.group(1) if m else None


def kofi_shop_id(url: str) -> str | None:
    if not url:
        return None
    m = re.search(r"ko-fi.com/s/([a-zA-Z0-9]+)", url)
    return m.group(1) if m else None


def atlas_ds(url: str) -> str | None:
    if not url or "atlas-test" not in url:
        return None
    frag = urlparse(url).fragment or ""
    qs = parse_qs(frag)
    if "ds" in qs and qs["ds"]:
        return qs["ds"][0]
    m = re.search(r"[?#]ds=([A-Za-z0-9_]+)", url)
    return m.group(1) if m else None


def slugify(text: str, n: int = 60) -> str:
    s = (text or "").lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return (s or "item")[:n].strip("-")


def platform_of(url: str) -> str | None:
    if not url:
        return None
    host = urlparse(url).netloc.lower().replace("www.", "")
    mapping = {
        "youtube.com": "youtube",
        "youtu.be": "youtube",
        "amazon.com": "amazon",
        "ko-fi.com": "ko-fi",
        "reddit.com": "reddit",
        "threads.com": "threads",
        "threads.net": "threads",
        "mudagogo2021-beep.github.io": "github-pages",
        "tiktok.com": "tiktok",
    }
    for k, v in mapping.items():
        if host == k or host.endswith("." + k):
            return v
    return host or None


def make_id(category: str, title: str, url: str = "") -> str:
    yt = youtube_id(url or "")
    if yt:
        prefix = "short" if (category == "shorts" or "/shorts/" in (url or "")) else "video"
        # 3D uploads that happen to be shorts keep the given category prefix
        if category == "3d":
            prefix = "video3d"
        return f"{prefix}-{yt}"
    asin = amazon_asin(url or "")
    if asin:
        return f"book-{asin.lower()}"
    kid = kofi_shop_id(url or "")
    if kid:
        return f"shop-{kid.lower()}"
    ds = atlas_ds(url or "")
    if ds:
        return f"map-{ds}"
    return f"{category}-{slugify(title)}"


def empty_recipe(level: str = "unknown") -> dict:
    return {
        "completeness": level if level in RECIPE_LEVELS else "unknown",
        "data_sources": [],
        "steps": [],
        "scripts": [],
        "tools": [],
        "settings": {},
        "style_rules": [],
        "music_credits": "unknown",
    }


def new_item(**kwargs) -> dict:
    item = {
        "id": kwargs.get("id") or make_id(
            kwargs.get("category", "maps"),
            kwargs.get("title", "untitled"),
            kwargs.get("url") or (kwargs.get("links") or {}).get("live", ""),
        ),
        "status": kwargs.get("status", "published"),
        "visibility": kwargs.get("visibility", "public"),
        "category": kwargs.get("category", "maps"),
        "type": kwargs.get("type") or kwargs.get("category", "maps"),
        "title": kwargs.get("title") or "untitled",
        "date": kwargs.get("date") or "unknown",
        "added": kwargs.get("added"),
        "updated": kwargs.get("updated"),
        "summary": kwargs.get("summary") or "",
        "full_text": kwargs.get("full_text"),
        "key_numbers": kwargs.get("key_numbers") or [],
        "sources": kwargs.get("sources") or [],
        "links": kwargs.get("links") or {},
        "platforms": kwargs.get("platforms") or [],
        "image": kwargs.get("image") or "",
        "transcript": kwargs.get("transcript"),
        "description": kwargs.get("description") or "",
        "poster_text": kwargs.get("poster_text"),
        "related_ids": kwargs.get("related_ids") or [],
        "recipe": kwargs.get("recipe") or empty_recipe(),
        "local_files": kwargs.get("local_files") or [],
        "notes": kwargs.get("notes") or [],
    }
    live = item["links"].get("live") or kwargs.get("url") or ""
    if live and "live" not in item["links"]:
        item["links"]["live"] = live
    if live:
        plat = platform_of(live)
        if plat and plat not in item["platforms"]:
            item["platforms"].insert(0, plat)
    return item


def validate_item(item: dict) -> list[str]:
    errors = []
    for k in REQUIRED:
        if not item.get(k):
            errors.append(f"missing {k}")
    if item.get("category") not in CATEGORIES:
        errors.append(f"invalid category {item.get('category')}")
    if item.get("status") not in STATUSES:
        errors.append(f"invalid status {item.get('status')}")
    if item.get("visibility") not in VISIBILITY:
        errors.append(f"invalid visibility {item.get('visibility')}")
    rec = item.get("recipe") or {}
    if rec.get("completeness") not in RECIPE_LEVELS:
        errors.append("invalid recipe.completeness")
    return errors
