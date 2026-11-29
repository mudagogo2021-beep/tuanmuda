"""Compute dashboard stats and evaluation scores from items.json. No invented figures."""
from __future__ import annotations

import json
import re
import time
from collections import Counter, defaultdict
from datetime import date, datetime
from pathlib import Path
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor, as_completed

from schema import validate_item, platform_of

TODAY = date(2026, 11, 29)
STALE_DAYS = 90
CHECK_TIMEOUT = 8


def _dt(s):
    if not s or s == "unknown":
        return None
    s = str(s).strip()
    for fmt in ("%Y-%m-%d", "%Y-%m", "%Y"):
        try:
            return datetime.strptime(s[: len("1999-01-01") if fmt == "%Y-%m-%d" else (7 if fmt == "%Y-%m" else 4)], fmt).date()
        except ValueError:
            continue
    return None


def days_since(s):
    d = _dt(s)
    return (TODAY - d).days if d else None


def links_of(item):
    urls = []
    for v in (item.get("links") or {}).values():
        if isinstance(v, str) and v.startswith("http"):
            urls.append(v)
        elif isinstance(v, list):
            urls.extend(x for x in v if isinstance(x, str) and x.startswith("http"))
    for s in item.get("sources") or []:
        u = s.get("url") if isinstance(s, dict) else None
        if u and u.startswith("http"):
            urls.append(u)
    for s in (item.get("recipe") or {}).get("data_sources") or []:
        u = s.get("url") if isinstance(s, dict) else None
        if u and u.startswith("http"):
            urls.append(u)
    # unique, keep order
    seen, out = set(), []
    for u in urls:
        if u not in seen:
            seen.add(u)
            out.append(u)
    return out


def has_summary(item):
    return bool((item.get("summary") or item.get("description") or "").strip())


def has_key_numbers(item):
    return bool(item.get("key_numbers"))


def has_sources(item):
    if item.get("sources"):
        return True
    rec = item.get("recipe") or {}
    return bool(rec.get("data_sources"))


def has_live_link(item):
    live = (item.get("links") or {}).get("live")
    return bool(live and live.startswith("http"))


def has_recipe_scripts(item):
    rec = item.get("recipe") or {}
    scripts = rec.get("scripts") or []
    return any(s.get("copied") if isinstance(s, dict) else s for s in scripts)


def has_recipe_pathway(item):
    rec = item.get("recipe") or {}
    if rec.get("completeness") in {"full", "partial"}:
        return True
    return bool(rec.get("steps") or rec.get("scripts") or rec.get("data_sources"))


def completeness_components(item):
    return {
        "summary": has_summary(item),
        "key_numbers": has_key_numbers(item),
        "sources": has_sources(item),
        "live_link": has_live_link(item),
        "recipe_scripts": has_recipe_scripts(item) or has_recipe_pathway(item),
    }


def item_completeness(item):
    c = completeness_components(item)
    return sum(1 for v in c.values() if v) / len(c)


def source_backed_key_numbers(item):
    nums = item.get("key_numbers") or []
    if not nums:
        return None
    def ok(n):
        note = (n.get("note") or "") if isinstance(n, dict) else ""
        return bool(note) and "unknown" not in note.lower()
    return all(ok(n) for n in nums)


def dir_size(path: Path) -> int:
    total = 0
    if not path.exists():
        return 0
    if path.is_file():
        return path.stat().st_size
    for p in path.rglob("*"):
        if p.is_file():
            try:
                total += p.stat().st_size
            except OSError:
                pass
    return total


def check_url(url: str) -> dict:
    import urllib.request
    import urllib.error
    result = {"url": url, "status": None, "ok": None, "error": None}
    req = urllib.request.Request(
        url,
        method="HEAD",
        headers={"User-Agent": "TuanMudaLibraryLinkCheck/1.0 (library quality audit; +https://mudagogo2021-beep.github.io/tuanmuda/library/)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=CHECK_TIMEOUT) as resp:
            result["status"] = getattr(resp, "status", 200) or 200
            result["ok"] = 200 <= result["status"] < 400
            return result
    except urllib.error.HTTPError as e:
        # Some hosts reject HEAD; retry GET
        if e.code in {403, 405, 400, 501}:
            return _check_get(url)
        result["status"] = e.code
        result["ok"] = False
        result["error"] = f"HTTP {e.code}"
        return result
    except Exception:
        return _check_get(url)


def _check_get(url: str) -> dict:
    import urllib.request
    import urllib.error
    result = {"url": url, "status": None, "ok": None, "error": None}
    req = urllib.request.Request(
        url,
        method="GET",
        headers={"User-Agent": "TuanMudaLibraryLinkCheck/1.0 (library quality audit; +https://mudagogo2021-beep.github.io/tuanmuda/library/)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=CHECK_TIMEOUT) as resp:
            result["status"] = getattr(resp, "status", 200) or 200
            result["ok"] = 200 <= result["status"] < 400
            return result
    except urllib.error.HTTPError as e:
        result["status"] = e.code
        result["ok"] = False
        result["error"] = f"HTTP {e.code}"
        return result
    except Exception as e:
        result["ok"] = None  # unknown, not broken
        result["error"] = type(e).__name__
        return result


def check_links(urls, limit=80, workers=8):
    """Check a bounded set of unique live/item links. Timeouts are 'unknown', not broken."""
    uniq = []
    seen = set()
    for u in urls:
        if u not in seen:
            seen.add(u)
            uniq.append(u)
    uniq = uniq[:limit]
    results = []
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(check_url, u): u for u in uniq}
        for fut in as_completed(futs):
            try:
                results.append(fut.result())
            except Exception as e:
                results.append({"url": futs[fut], "status": None, "ok": None, "error": type(e).__name__})
    return results


def compute(db: dict, repo_root: Path, private_db: dict | None = None, link_results=None) -> dict:
    items = [i for i in db.get("items") or [] if i.get("status") == "published" and i.get("visibility") == "public"]
    all_items = (private_db or db).get("items") or db.get("items") or []
    unpublished = [i for i in all_items if i.get("status") == "unpublished"]
    unlisted = [i for i in all_items if i.get("status") == "unlisted"]

    cats = Counter(i.get("category") or "unknown" for i in items)
    types = Counter(i.get("type") or "unknown" for i in items)
    plats = Counter()
    for i in items:
        ps = i.get("platforms") or []
        if not ps:
            plats["unknown"] += 1
        for p in ps:
            plats[p] += 1

    added_months = Counter((i.get("added") or "unknown")[:7] for i in items)
    pub_months = Counter((i.get("date") or "unknown")[:7] if i.get("date") != "unknown" else "unknown" for i in items)

    freshness = []
    stale = []
    unknown_date = 0
    for i in items:
        dsu = days_since(i.get("updated"))
        freshness.append({"id": i["id"], "title": i["title"], "days_since_update": dsu, "date": i.get("date")})
        if dsu is not None and dsu > STALE_DAYS:
            stale.append(i["id"])
        if not i.get("date") or i.get("date") == "unknown":
            unknown_date += 1

    comp_flags = {k: 0 for k in ("summary", "key_numbers", "sources", "live_link", "recipe_scripts")}
    scores = []
    for i in items:
        c = completeness_components(i)
        for k, v in c.items():
            if v:
                comp_flags[k] += 1
        scores.append(item_completeness(i))
    n = len(items) or 1
    completeness_share = {k: round(v / n, 4) for k, v in comp_flags.items()}
    completeness_avg = round(sum(scores) / n, 4)

    backed = [source_backed_key_numbers(i) for i in items]
    with_nums = [b for b in backed if b is not None]
    source_backed_rate = round(sum(1 for b in with_nums if b) / len(with_nums), 4) if with_nums else None
    source_coverage = round(sum(1 for i in items if has_sources(i)) / n, 4)

    rec_levels = Counter((i.get("recipe") or {}).get("completeness") or "unknown" for i in items)
    reproducibility = round(rec_levels.get("full", 0) / n, 4)
    reproducibility_partial = round((rec_levels.get("full", 0) + rec_levels.get("partial", 0)) / n, 4)

    # duplicates: same live URL
    url_ids = defaultdict(list)
    for i in items:
        live = (i.get("links") or {}).get("live") or ""
        if live:
            url_ids[live.split("?")[0]].append(i["id"])
    dup_groups = {u: ids for u, ids in url_ids.items() if len(ids) > 1}
    extra = sum(len(ids) - 1 for ids in dup_groups.values())
    unique_rate = round(1 - (extra / n), 4) if items else 1.0

    schema_errors = {i["id"]: validate_item(i) for i in items}
    invalid = {k: v for k, v in schema_errors.items() if v}
    schema_validity = round(1 - (len(invalid) / n), 4) if items else 1.0

    # coverage vs inventory
    pub_all = [i for i in all_items if i.get("status") == "published" and i.get("visibility") == "public"]
    coverage = round(len(items) / len(pub_all), 4) if pub_all else None
    # If public db is a subset, coverage of this file is 1. Also report private-hold counts.

    lib_dir = repo_root / "library"
    storage = {
        "library_bytes": dir_size(lib_dir),
        "recipes_bytes": dir_size(lib_dir / "recipes"),
        "items_json_bytes": (lib_dir / "items.json").stat().st_size if (lib_dir / "items.json").exists() else 0,
    }

    # link health
    live_urls = []
    for i in items:
        u = (i.get("links") or {}).get("live")
        if u:
            live_urls.append(u)
    if link_results is None:
        link_results = []
        link_health = {
            "checked": 0,
            "ok": 0,
            "broken": 0,
            "unknown": 0,
            "unchecked": len(set(live_urls)),
            "broken_urls": [],
            "note": "Link check not run in this stats object.",
            "rate": None,
        }
    else:
        ok = sum(1 for r in link_results if r.get("ok") is True)
        broken = [r for r in link_results if r.get("ok") is False]
        unknown = [r for r in link_results if r.get("ok") is None]
        checked_known = ok + len(broken)
        link_health = {
            "checked": len(link_results),
            "ok": ok,
            "broken": len(broken),
            "unknown": len(unknown),
            "unchecked": max(0, len(set(live_urls)) - len(link_results)),
            "broken_urls": [{"url": r["url"], "status": r.get("status"), "error": r.get("error")} for r in broken[:50]],
            "rate": round(ok / checked_known, 4) if checked_known else None,
            "note": "HEAD then GET. Timeouts and network errors count as unknown, not broken. Hosts may block automated checks.",
        }

    # Evaluation scores 0-100 with disclosed formulas
    def pct(x):
        return None if x is None else round(100 * x, 1)

    evaluation = {
        "generated": "2026-11-29T12:20:00-05:00",
        "timezone": "America/New_York",
        "measures": [
            {
                "id": "completeness",
                "name": "Completeness",
                "score": pct(completeness_avg),
                "how": "For each public item, award 1/5 for each of: non-empty summary or description; at least one key number; at least one source; an http(s) live link; a recipe pathway (steps, scripts, or data sources, or completeness full/partial). Score is the mean across items.",
                "detail": completeness_share,
            },
            {
                "id": "source_backed",
                "name": "Accuracy / source-backed rate",
                "score": pct(source_backed_rate),
                "how": "Among public items that list key numbers, the share whose every key number has a non-empty note that does not contain the word unknown. Items with no key numbers are excluded from this denominator (they still lower completeness). This is not a live fact-check of the figures.",
                "detail": {
                    "items_with_key_numbers": len(with_nums),
                    "items_without_key_numbers": len(items) - len(with_nums),
                    "source_coverage_any_source": source_coverage,
                },
            },
            {
                "id": "freshness",
                "name": "Freshness",
                "score": pct(1 - (len(stale) / n)) if items else None,
                "how": f"Share of public items whose library record `updated` date is within {STALE_DAYS} days of 2026-11-29 (America/New_York). Record freshness is not the same as original publication date. The share of items with publication date unknown is reported separately and does not change this score.",
                "detail": {
                    "stale_items": len(stale),
                    "stale_days_threshold": STALE_DAYS,
                    "publication_date_unknown": unknown_date,
                    "publication_date_unknown_share": round(unknown_date / n, 4),
                },
            },
            {
                "id": "coverage",
                "name": "Coverage vs inventory",
                "score": pct(coverage),
                "how": "Public library items divided by all published+public rows in the full private database (projects.json, live site pages, Atlas datasets/posters). Unpublished and unlisted work is excluded from this score and counted separately.",
                "detail": {
                    "public_items": len(items),
                    "unpublished_in_private_index": len(unpublished),
                    "unlisted_in_private_index": len(unlisted),
                    "full_database_items": len(all_items),
                },
            },
            {
                "id": "reproducibility",
                "name": "Reproducibility",
                "score": pct(reproducibility),
                "how": "Share of public items whose recipe.completeness is exactly `full` (data sources, steps, and copied scripts). A secondary rate counts `full` plus `partial`.",
                "detail": {
                    "full": rec_levels.get("full", 0),
                    "partial": rec_levels.get("partial", 0),
                    "unknown": rec_levels.get("unknown", 0),
                    "full_or_partial_rate": reproducibility_partial,
                    "scripts_copied_count": sum(1 for i in items if has_recipe_scripts(i)),
                },
            },
            {
                "id": "link_health",
                "name": "Link health",
                "score": pct(link_health["rate"]),
                "how": "Among live URLs that were checked and returned a definite result, the share with HTTP 2xx or 3xx. Timeouts and blocked requests are unknown, not broken, and are excluded from the denominator. Not every URL is checked in every build (cap applied).",
                "detail": {k: v for k, v in link_health.items() if k != "broken_urls"},
            },
            {
                "id": "duplicates",
                "name": "Duplicates (uniqueness)",
                "score": pct(unique_rate),
                "how": "1 minus (extra items that share a live URL, ignoring query strings) / public items. Related shop/short/map entries with different URLs are not counted as duplicates.",
                "detail": {"duplicate_groups": len(dup_groups), "extra_copies": extra},
            },
            {
                "id": "schema",
                "name": "Schema validity",
                "score": pct(schema_validity),
                "how": "Share of public items that pass required fields (id, status, visibility, category, title, added, updated) and allowed enums for category, status, visibility, and recipe.completeness.",
                "detail": {"invalid_count": len(invalid), "sample_errors": {k: v for k, v in list(invalid.items())[:8]}},
            },
        ],
    }

    numeric = [m["score"] for m in evaluation["measures"] if isinstance(m["score"], (int, float))]
    evaluation["composite"] = {
        "score": round(sum(numeric) / len(numeric), 1) if numeric else None,
        "how": "Unweighted mean of the measures that have a numeric score in this build. Measures with a null score (for example, no links checked) are omitted from the mean. This composite is a dashboard convenience, not a claim that the library is complete.",
        "included": [m["id"] for m in evaluation["measures"] if isinstance(m["score"], (int, float))],
        "omitted": [m["id"] for m in evaluation["measures"] if not isinstance(m["score"], (int, float))],
    }

    return {
        "generated": "2026-11-29T12:20:00-05:00",
        "timezone": "America/New_York",
        "totals": {
            "public_items": len(items),
            "unpublished_private": len(unpublished),
            "unlisted_private": len(unlisted),
            "full_database": len(all_items),
        },
        "by_category": dict(cats),
        "by_type": dict(types),
        "by_platform": dict(plats),
        "added_by_month": dict(added_months),
        "published_by_month": dict(pub_months),
        "freshness": {
            "stale_days_threshold": STALE_DAYS,
            "stale_count": len(stale),
            "stale_ids": stale[:50],
            "publication_date_unknown": unknown_date,
        },
        "completeness": {
            "average": completeness_avg,
            "components": completeness_share,
        },
        "source_coverage": source_coverage,
        "source_backed_rate": source_backed_rate,
        "recipe": {
            "levels": dict(rec_levels),
            "reproducibility_full": reproducibility,
            "reproducibility_full_or_partial": reproducibility_partial,
        },
        "storage": storage,
        "link_health": link_health,
        "duplicates": {"groups": {u: ids for u, ids in list(dup_groups.items())[:20]}, "extra": extra},
        "schema_validity": schema_validity,
        "evaluation": evaluation,
        "item_rows": [
            {
                "id": i["id"],
                "title": i["title"],
                "category": i.get("category"),
                "type": i.get("type"),
                "date": i.get("date"),
                "updated": i.get("updated"),
                "platforms": i.get("platforms") or [],
                "completeness": round(item_completeness(i), 3),
                "recipe": (i.get("recipe") or {}).get("completeness"),
                "has_sources": has_sources(i),
                "has_live": has_live_link(i),
                "live": (i.get("links") or {}).get("live") or "",
            }
            for i in items
        ],
    }
