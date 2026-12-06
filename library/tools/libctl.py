#!/usr/bin/env python3
"""Tuan Muda Library controller.

Single source of truth: library/items.json (public published items).
The full database, including unpublished work, is written to
/workspace/tuanmuda-library-private/items.json and is not deployed.

Commands:
  ingest        Build items.json from inventories (first load or refresh).
  regenerate    Rebuild pages, indexes, dashboard, sitemap, and stats.
  add           Add or upsert one item (JSON file or flags).
  update        Update fields on an existing item, then regenerate.
  validate      Check schema.
  stats         Print evaluation scores.
  links         Recheck live links and regenerate stats/dashboard.

Examples:
  python3 library/tools/libctl.py ingest --check-links
  python3 library/tools/libctl.py add --file /tmp/item.json
  python3 library/tools/libctl.py update short-xxxxx --set summary="..." --set date=2026-11-01
  python3 library/tools/libctl.py regenerate
"""
from __future__ import annotations

import argparse
import csv
import json
import sys
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from ingest import TODAY, write_split, ingest  # noqa: E402
from quality import check_links, compute  # noqa: E402
from render import public_items, render_all  # noqa: E402
from schema import make_id, new_item, validate_item  # noqa: E402

REPO = HERE.parents[1]  # tuanmuda repo root
LIB = REPO / "library"
PUBLIC_DB = LIB / "items.json"
PRIVATE_DIR = Path("/workspace/tuanmuda-library-private")
PRIVATE_DB = PRIVATE_DIR / "items.json"
TODAY_S = date.today().isoformat()

# Paths that must never appear on a cleanup list
NEVER_CLEAN = (
    "/workspace/research/faa-ground-stop-2026-11-13/",
    "/home/box/nyc-build-backup/",
    "/workspace/tuanmuda-library-private/",
    "/workspace/tuanmuda-library-wip/",
    "/lena",
    "shortlist_lena",
    "/workspace/lena-",
    "/workspace/voice_clone/lena",
)


def load_db(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def save_public(db: dict):
    PUBLIC_DB.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC_DB.write_text(json.dumps(db, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def upsert_public(item: dict):
    db = load_db(PUBLIC_DB) if PUBLIC_DB.exists() else {"version": 1, "items": []}
    items = db.setdefault("items", [])
    by = {i["id"]: n for n, i in enumerate(items)}
    item["updated"] = TODAY_S
    item.setdefault("added", TODAY_S)
    if item["id"] in by:
        items[by[item["id"]]] = item
    else:
        items.append(item)
    db["updated"] = __import__("datetime").datetime.now().astimezone().isoformat(timespec="seconds")
    save_public(db)
    return db


def do_ingest(check_links_flag: bool, link_limit: int):
    PRIVATE_DIR.mkdir(parents=True, exist_ok=True)
    recipes = LIB / "recipes"
    recipes.mkdir(parents=True, exist_ok=True)
    full = ingest(REPO, recipes)
    public, private = write_split(full, PUBLIC_DB, PRIVATE_DB)
    write_private_index(private)
    stats = build_stats(public, private, check_links_flag, link_limit)
    n = render_all(REPO, public, stats)
    write_cleanup(private)
    print(f"Ingest complete. Public items: {n}. Full database: {len(full['items'])}.")
    print(f"Public DB: {PUBLIC_DB}")
    print(f"Private DB: {PRIVATE_DB}")
    return public, private, stats


def build_stats(public, private, check=False, link_limit=60):
    results = None
    if check:
        urls = []
        for i in public_items(public):
            u = (i.get("links") or {}).get("live")
            if u:
                urls.append(u)
        # Prefer first-party Pages links, then a sample of the rest
        pages = [u for u in urls if "github.io" in u]
        rest = [u for u in urls if "github.io" not in u]
        to_check = pages + rest
        print(f"Checking {min(len(to_check), link_limit)} live links…")
        results = check_links(to_check, limit=link_limit)
        ok = sum(1 for r in results if r.get("ok") is True)
        bad = sum(1 for r in results if r.get("ok") is False)
        unk = sum(1 for r in results if r.get("ok") is None)
        print(f"Link check: ok={ok} broken={bad} unknown={unk}")
    stats = compute(public, REPO, private_db=private, link_results=results)
    (LIB / "stats.json").write_text(json.dumps(stats, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (PRIVATE_DIR / "stats.json").write_text(json.dumps(stats, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return stats


def do_regenerate(check=False, link_limit=60):
    public = load_db(PUBLIC_DB)
    private = load_db(PRIVATE_DB) if PRIVATE_DB.exists() else public
    stats = build_stats(public, private, check, link_limit)
    n = render_all(REPO, public, stats)
    write_cleanup(private)
    write_private_index(private)
    print(f"Regenerated {n} public item pages.")
    return stats


def write_private_index(private: dict):
    PRIVATE_DIR.mkdir(parents=True, exist_ok=True)
    rows = [
        i for i in private.get("items") or []
        if not (i.get("status") == "published" and i.get("visibility") == "public")
    ]
    lines = [
        "# Tuan Muda Library — private index",
        "",
        "This file is **not published**. It lists finished or unlisted work that must stay off the public site.",
        f"Generated 2026-11-29 (America/New_York). Count: {len(rows)}.",
        "",
        "Do not put these on mudagogo2021-beep.github.io until Muda approves a public URL.",
        "Personal and private chat pages are excluded from this index as well as the public library.",
        "",
    ]
    by = {}
    for i in rows:
        by.setdefault(i.get("status") or "unknown", []).append(i)
    for status, group in by.items():
        lines.append(f"## {status} ({len(group)})")
        lines.append("")
        for i in group:
            live = (i.get("links") or {}).get("live") or "no live URL"
            reason = (i.get("notes") or ["reason unknown"])[0]
            lines.append(f"- `{i['id']}` — {i.get('title')} — {live}")
            lines.append(f"  - why: {reason}")
            if i.get("local_files"):
                paths = ", ".join(f["path"] for f in i["local_files"][:4])
                lines.append(f"  - local: {paths}")
            lines.append("")
    (PRIVATE_DIR / "unpublished.md").write_text("\n".join(lines), encoding="utf-8")
    # also a compact json list
    (PRIVATE_DIR / "unpublished.json").write_text(
        json.dumps({"count": len(rows), "items": rows}, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )


def _never(path: str) -> bool:
    p = path.replace("\\", "/")
    for n in NEVER_CLEAN:
        if n in p:
            return True
    return False


def write_cleanup(private: dict):
    """List local files tied to library items. Do not delete anything."""
    rows = []
    for item in private.get("items") or []:
        rec = item.get("recipe") or {}
        scripts = rec.get("scripts") or []
        copied = any(isinstance(s, dict) and s.get("copied") for s in scripts)
        pathway = rec.get("completeness") in {"full", "partial"} and bool(rec.get("steps"))
        recipe_saved = "yes" if (copied and pathway and rec.get("completeness") == "full") else (
            "partial" if (copied or pathway) else "no"
        )
        for f in item.get("local_files") or []:
            path = f.get("path") or ""
            if not path or _never(path):
                continue
            exists = bool(f.get("exists"))
            size = int(f.get("size") or 0)
            role = f.get("role") or ""
            # Library does not store large masters; capture is a summary + recipe
            capture = "summary_only"
            if role in {"source_output", "short_master"}:
                capture = "summary_only"
            # Safe to delete only when the recipe AND scripts are fully saved
            safe = "yes" if recipe_saved == "yes" else "no"
            note = (
                "Recipe completeness is full and scripts were copied; still do not delete until Muda approves this list."
                if safe == "yes"
                else "Not safe to delete: recipe and scripts are not fully saved in the library, or completeness is only partial/unknown. Library holds a summary and path, not the master file."
            )
            if not exists:
                note = "Path recorded in inventory but file was not found on disk during ingest. " + note
            rows.append({
                "path": path,
                "size_bytes": size,
                "size_human": _human(size),
                "library_item_id": item["id"],
                "role": role,
                "capture_level": capture,
                "recipe_and_scripts_saved": recipe_saved,
                "safe_to_delete": safe,
                "exists": "yes" if exists else "no",
                "notes": note,
            })
        # also list copied script sources (the originals on the shared computer)
        for s in scripts:
            if not isinstance(s, dict):
                continue
            src = s.get("source")
            if not src or _never(src):
                continue
            if any(r["path"] == src for r in rows):
                continue
            size = s.get("bytes") or 0
            p = Path(src)
            if p.exists():
                size = p.stat().st_size
            rows.append({
                "path": src,
                "size_bytes": size,
                "size_human": _human(size),
                "library_item_id": item["id"],
                "role": "build_script_source",
                "capture_level": "full_file" if s.get("copied") else "summary_only",
                "recipe_and_scripts_saved": recipe_saved,
                "safe_to_delete": "yes" if recipe_saved == "yes" and s.get("copied") else "no",
                "exists": "yes" if p.exists() else "no",
                "notes": "A copy of this script was written into library/recipes/." if s.get("copied") else "Script referenced but not fully saved.",
            })

    dest = PRIVATE_DIR / "cleanup_candidates.csv"
    fields = ["path", "size_bytes", "size_human", "library_item_id", "role", "capture_level",
              "recipe_and_scripts_saved", "safe_to_delete", "exists", "notes"]
    with dest.open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        for r in rows:
            w.writerow(r)
    total = sum(r["size_bytes"] for r in rows)
    safe_total = sum(r["size_bytes"] for r in rows if r["safe_to_delete"] == "yes")
    summary = {
        "rows": len(rows),
        "total_bytes": total,
        "total_human": _human(total),
        "safe_to_delete_rows": sum(1 for r in rows if r["safe_to_delete"] == "yes"),
        "safe_to_delete_bytes": safe_total,
        "safe_to_delete_human": _human(safe_total),
        "note": "Nothing was deleted. FAA ground-stop research and nyc-build-backup are excluded from this list.",
    }
    (PRIVATE_DIR / "cleanup_candidates_summary.json").write_text(
        json.dumps(summary, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Cleanup candidates: {len(rows)} files, {_human(total)} total, {_human(safe_total)} marked safe-to-delete (pending approval).")
    return summary


def _human(n: int) -> str:
    n = int(n or 0)
    for unit, div in (("GB", 1024**3), ("MB", 1024**2), ("KB", 1024)):
        if n >= div:
            return f"{n/div:.1f} {unit}"
    return f"{n} B"


def main(argv=None):
    p = argparse.ArgumentParser(description="Tuan Muda Library database controller")
    sub = p.add_subparsers(dest="cmd", required=True)

    ing = sub.add_parser("ingest", help="Build the database from inventories")
    ing.add_argument("--check-links", action="store_true")
    ing.add_argument("--link-limit", type=int, default=60)

    reg = sub.add_parser("regenerate", help="Rebuild pages and stats from items.json")
    reg.add_argument("--check-links", action="store_true")
    reg.add_argument("--link-limit", type=int, default=60)

    addp = sub.add_parser("add", help="Add or upsert one item")
    addp.add_argument("--file", help="Path to a JSON object or {item:…}")
    addp.add_argument("--title")
    addp.add_argument("--category")
    addp.add_argument("--url", default="")
    addp.add_argument("--date", default="unknown")
    addp.add_argument("--summary", default="")
    addp.add_argument("--status", default="published")
    addp.add_argument("--visibility", default="public")
    addp.add_argument("--no-regenerate", action="store_true")

    up = sub.add_parser("update", help="Update fields on an item")
    up.add_argument("id")
    up.add_argument("--set", action="append", default=[], help="field=value (repeatable). Use recipe.completeness=partial etc.")
    up.add_argument("--no-regenerate", action="store_true")

    sub.add_parser("validate")
    sub.add_parser("stats")
    lk = sub.add_parser("links")
    lk.add_argument("--link-limit", type=int, default=60)

    args = p.parse_args(argv)

    if args.cmd == "ingest":
        do_ingest(args.check_links, args.link_limit)
        return 0
    if args.cmd == "regenerate":
        do_regenerate(args.check_links, args.link_limit)
        return 0
    if args.cmd == "add":
        if args.file:
            raw = json.loads(Path(args.file).read_text(encoding="utf-8"))
            item = raw.get("item", raw)
            item.setdefault("added", TODAY_S)
            item.setdefault("updated", TODAY_S)
            if not item.get("id"):
                item["id"] = make_id(item.get("category", "maps"), item.get("title", "untitled"), item.get("url") or (item.get("links") or {}).get("live", ""))
        else:
            if not args.title or not args.category:
                p.error("add requires --file or --title and --category")
            item = new_item(
                title=args.title,
                category=args.category,
                url=args.url,
                date=args.date,
                summary=args.summary,
                status=args.status,
                visibility=args.visibility if args.status == "published" else "private",
                added=TODAY_S,
                updated=TODAY_S,
            )
        errs = validate_item(item)
        if errs:
            print("Schema errors:", errs)
            return 2
        upsert_public(item)
        print("Upserted", item["id"])
        if not args.no_regenerate:
            do_regenerate(False)
        return 0
    if args.cmd == "update":
        db = load_db(PUBLIC_DB)
        found = None
        for it in db["items"]:
            if it["id"] == args.id:
                found = it
                break
        if not found:
            print("Not found:", args.id)
            return 1
        for pair in args.set:
            if "=" not in pair:
                print("Bad --set", pair)
                return 2
            k, v = pair.split("=", 1)
            cur = found
            parts = k.split(".")
            for part in parts[:-1]:
                cur = cur.setdefault(part, {})
            # JSON value if it looks like it
            val = v
            if v in {"true", "false"}:
                val = v == "true"
            elif v.isdigit():
                val = int(v)
            elif v.startswith("{") or v.startswith("["):
                val = json.loads(v)
            cur[parts[-1]] = val
        found["updated"] = TODAY_S
        save_public(db)
        print("Updated", args.id)
        if not args.no_regenerate:
            do_regenerate(False)
        return 0
    if args.cmd == "validate":
        db = load_db(PUBLIC_DB)
        bad = 0
        for it in db["items"]:
            errs = validate_item(it)
            if errs:
                bad += 1
                print(it.get("id"), errs)
        print(f"{len(db['items'])} items, {bad} with errors.")
        return 1 if bad else 0
    if args.cmd == "stats":
        stats = json.loads((LIB / "stats.json").read_text()) if (LIB / "stats.json").exists() else do_regenerate(False)
        ev = stats.get("evaluation") or {}
        print("Public items:", (stats.get("totals") or {}).get("public_items"))
        print("Composite:", (ev.get("composite") or {}).get("score"))
        for m in ev.get("measures") or []:
            print(f"  {m['name']}: {m.get('score')}")
        return 0
    if args.cmd == "links":
        do_regenerate(True, args.link_limit)
        return 0
    return 2


if __name__ == "__main__":
    sys.exit(main())
