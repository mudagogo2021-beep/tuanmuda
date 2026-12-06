"""Build or refresh library/items.json from known inventories. Never invent facts."""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlparse

from schema import (
    atlas_ds,
    empty_recipe,
    kofi_shop_id,
    make_id,
    new_item,
    platform_of,
    youtube_id,
)

TODAY = __import__("datetime").date.today().isoformat()
NOW = "2026-11-29T12:20:00-05:00"

# Paths on the shared computer (read-only sources)
WS = Path("/workspace")
PROJECTS = WS / "tuanmuda-library-private/source-cache/projects.json"
# fallback
if not PROJECTS.exists():
    PROJECTS = WS / "tuanmuda/projects.json"
MAP_INVENTORY = WS / "map_inventory_2026-11-08.md"
ATLAS = WS / "atlas-test-seo"
SHORTS_META = WS / "shorts/maps/maps_shorts_metadata.md"
RTE_DATA = WS / "tuanmuda/roadtripevery/DATA.md"
RTE_INDEX = WS / "tuanmuda/roadtripevery/data/index.json"

MAX_SCRIPT_BYTES = 400_000

POSTER_STYLE = [
    "Code-generated, 1080x1350.",
    "Flags for each country and state, placed consistently.",
    "Titles phrased as questions.",
    "Minimal footer plus the @youngsirmuda handle.",
    "Label estimates as estimates.",
]

# Extra published pages that may be missing from projects.json
EXTRA_PUBLISHED = [
    {
        "id": "writeup-biography",
        "title": "Biography — Mudasir Khan (Tuan Muda)",
        "category": "writeups",
        "type": "writeup",
        "url": "https://mudagogo2021-beep.github.io/tuanmuda/biography.html",
        "date": "2026-11",
        "summary": "Biography of Mudasir Khan (Tuan Muda): Malaysian-American author, columnist and data-map maker.",
        "description": "Mudasir Khan (Tuan Muda): Malaysian-American author, columnist and data-map maker. Books on trade, power and reform, sourced data maps, columns, merch and ventures.",
    },
    {
        "id": "app-cybercab",
        "title": "Cybercab branches — an independent concept by Mudasir Khan",
        "category": "apps",
        "type": "website",
        "url": "https://mudagogo2021-beep.github.io/tuanmuda/cybercab/",
        "date": "2026-11",
        "summary": "Independent proposal by Mudasir Khan for local ownership of a national Cybercab branch network. Proposed first markets: Hartford-area suburbs in Connecticut and suburban New Jersey.",
    },
    {
        "id": "writeup-cybercab-sources",
        "title": "Cybercab sources",
        "category": "writeups",
        "type": "writeup",
        "url": "https://mudagogo2021-beep.github.io/tuanmuda/cybercab/sources/",
        "date": "2026-11",
        "summary": "Source list for the independent Cybercab branch concept published on the Tuan Muda site.",
        "related": ["app-cybercab"],
    },
    {
        "id": "app-ww2-dead",
        "title": "World War II · The Dead",
        "category": "maps",
        "type": "interactive-map",
        "url": "https://mudagogo2021-beep.github.io/tuanmuda/ww2-dead/",
        "date": "2026-11",
        "summary": "Every death of World War II, one dot = 10 lives. A Muda's Atlas film by Mudasir Khan (Tuan Muda, @youngsirmuda).",
        "key_numbers": [
            {"label": "dot scale", "value": "1 dot = 10 lives", "note": "as stated on the live page title/description", "estimate": False},
        ],
    },
    {
        "id": "app-nusantara-wire",
        "title": "The Nusantara Wire",
        "category": "writeups",
        "type": "website",
        "url": "https://mudagogo2021-beep.github.io/nusantara-wire/",
        "date": "2026-10",
        "summary": "Daily Malay- and Chinese-language Malaysia/Singapore news digest published on GitHub Pages. Daily posting was paused on 2026-10-22 until Muda asked to resume.",
        "notes": ["Daily digest posting is paused as of 2026-10-22."],
    },
    {
        "id": "app-sea-timelapse",
        "title": "Southeast Asia growth timelapse (GitHub Pages)",
        "category": "3d",
        "type": "website",
        "url": "https://mudagogo2021-beep.github.io/sea-timelapse/",
        "date": "unknown",
        "summary": "Live GitHub Pages app listed on the domain sitemap. Exact on-page title and figures were not re-read from the live app during this ingest, so they are not copied here.",
        "notes": ["May be the Pages companion to the published 3D YouTube timelapse; relationship not confirmed in this ingest beyond both being published SEA growth work."],
    },
]

# Unlisted live apps — private index only, never the public site.
UNLISTED = [
    {
        "id": "app-bot-office",
        "title": "3D bot office (unlisted)",
        "category": "apps",
        "type": "website",
        "url": "https://mudagogo2021-beep.github.io/tuanmuda/bot-office/",
        "date": "2026-11",
        "summary": "Unlisted 3D bot office page. Kept off the public library and out of search (robots disallow).",
        "status": "unlisted",
        "visibility": "private",
    },
    {
        "id": "app-food-stamps-nyc",
        "title": "New York City food stamps explorer (unlisted)",
        "category": "apps",
        "type": "website",
        "url": "https://mudagogo2021-beep.github.io/tuanmuda/snap-nyc/",
        "date": "2026-11",
        "summary": "Unlisted explorer for Supplemental Nutrition Assistance Program (food stamps) locations in New York City. Kept off the public library and out of search (robots disallow).",
        "status": "unlisted",
        "visibility": "private",
    },
]

# Known recipe attachments for published works (paths that exist will be copied).
# Only recommended/published versions, from the 8 Nov 2026 map inventory and later published income maps.
RECIPE_BY_YOUTUBE = {
    "iHbr85_xO-U": {
        "scripts": [
            WS / "chinese_pop/build_map_portrait_v3.py",
            WS / "chinese_pop/population_poster_template.py",
            WS / "chinese_pop/FORMAT.md",
        ],
        "sources_files": [WS / "chinese_pop/sources_and_corrections.md"],
        "outputs": [WS / "chinese_pop/chinese_map_portrait_v3.png"],
        "steps": [
            "Build the portrait poster with build_map_portrait_v3.py and the shared population poster template.",
            "Use DOSM citizens 2020, Singapore residents, and Brunei 2021 as documented in sources_and_corrections.md; denominators are not identical.",
        ],
        "tools": ["Python", "population_poster_template.py"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "notes": ["Inventory notes the actual title is not a question. Preview may be v1 while v3 is the recommended poster."],
    },
    "sgIgdcNPTq4": {
        "scripts": [
            WS / "chinese_pop/build_malay_map_portrait_v1.py",
            WS / "chinese_pop/population_poster_template.py",
            WS / "chinese_pop/FORMAT.md",
        ],
        "outputs": [WS / "chinese_pop/malay_map_portrait_v1.png"],
        "steps": [
            "Build the portrait poster with build_malay_map_portrait_v1.py.",
            "DOSM Bumiputera Malay excludes other Bumiputera; Singapore resident and Brunei census definitions differ.",
        ],
        "tools": ["Python", "population_poster_template.py"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
    },
    "l0j4fnWyxTc": {
        "scripts": [
            WS / "chinese_pop/indonesia/build_chinese_indonesia_map_v4.py",
            WS / "chinese_pop/population_poster_template.py",
            WS / "chinese_pop/FORMAT.md",
        ],
        "sources_files": [WS / "chinese_pop/indonesia/sources.md"],
        "outputs": [WS / "chinese_pop/indonesia/chinese_indonesia_map_v4.png"],
        "steps": [
            "Build with build_chinese_indonesia_map_v4.py.",
            "BPS 2010 provinces plus selected published districts only, not a complete district census. North Kalimantan included in East Kalimantan. See sources.md.",
        ],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "notes": ["v4 is the latest delivered file; a separate approval for v4 was not evidenced in the 8 Nov 2026 inventory. The Short itself is published."],
    },
    "L6OuqBJDqOU": {
        "scripts": [
            WS / "chinese_pop/usa/build_hispanic_usa_map_v3.py",
            WS / "chinese_pop/population_poster_template.py",
            WS / "chinese_pop/FORMAT.md",
        ],
        "outputs": [WS / "chinese_pop/usa/hispanic_usa_map_v3.png"],
        "steps": ["Build with build_hispanic_usa_map_v3.py. 2020 Census PL94-171; Hispanic any race."],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "kofi": "9cdab47a5c",
    },
    "FWgvasPhQvg": {
        "scripts": [
            WS / "chinese_pop/usa/build_black_usa_map_v2.py",
            WS / "chinese_pop/population_poster_template.py",
            WS / "chinese_pop/FORMAT.md",
        ],
        "outputs": [WS / "chinese_pop/usa/black_usa_map_v2.png"],
        "steps": ["Build with build_black_usa_map_v2.py. 2020 Census PL94-171; keep the exact race definition in the builder."],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "kofi": "9b51e19cb2",
    },
    "5yHmLh6rhGA": {
        "scripts": [
            WS / "chinese_pop/usa/build_amish_usa_map_v2.py",
            WS / "chinese_pop/population_poster_template.py",
            WS / "chinese_pop/FORMAT.md",
        ],
        "outputs": [WS / "chinese_pop/usa/amish_usa_map_v2_hires.png"],
        "steps": [
            "Build with build_amish_usa_map_v2.py (hires output).",
            "Young Center 2026 state totals/settlements, not exhaustive county counts. Atlas county colours instead use 2020 US Religion Census adherents.",
        ],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "kofi": "0c19792f44",
    },
    "TWebHiTOZ1k": {
        "scripts": [
            WS / "chinese_pop/usa/build_private_school_vouchers_usa_map_v3.py",
            WS / "chinese_pop/population_poster_template.py",
            WS / "chinese_pop/FORMAT.md",
        ],
        "sources_files": [WS / "chinese_pop/usa/v2src/private_school_vouchers_sources_v3.md"],
        "outputs": [WS / "chinese_pop/usa/private_school_vouchers_usa_map_v3.png"],
        "steps": [
            "Build the published v3 poster only (do not silently replace with v4).",
            "2026–27 award/program rules; average tuition vs award is not a promised payment. See private_school_vouchers_sources_v3.md.",
        ],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "kofi": "cf83cd2133",
        "notes": ["v4 is a later finished revision with unknown approval and must stay unpublished."],
    },
    "OkonISYk33w": {
        "scripts": [],
        "steps": ["Published Short about where South Africa's Indians live. Local builder path was not confirmed in this ingest."],
        "style_rules": POSTER_STYLE,
        "level": "unknown",
    },
}

RECIPE_BY_TITLE_SUBSTR = [
    ("Where do Chinese Malaysian households earn the most", {
        "scripts": [
            WS / "maps/my-district-income-2026-11-22/build_chinese_income_district_estimate_v3.py",
            WS / "maps/my-district-income-2026-11-22/METHOD.md",
            WS / "maps/my-district-income-2026-11-22/FORMULA.md",
        ],
        "steps": [
            "Build from the 2026-11-22 Malaysian district income project. METHOD.md and FORMULA.md document the estimate method.",
            "Figures in this family are estimates where the source notes say so; keep that label on the poster and in the library.",
        ],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "notes": ["Exact script version used for the published Reddit file was not independently re-verified in this ingest; v3 is the latest matching builder found for the Chinese district income estimate."],
    }),
    ("Where do Malay households earn the most", {
        "scripts": [
            WS / "maps/my-district-income-2026-11-22/build_malay_income_district_estimate_v4.py",
            WS / "maps/my-district-income-2026-11-22/METHOD.md",
            WS / "maps/my-district-income-2026-11-22/FORMULA.md",
        ],
        "steps": [
            "Build from the 2026-11-22 Malaysian district income project. METHOD.md and FORMULA.md document the estimate method.",
            "Label estimates as estimates.",
        ],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
        "notes": ["Latest matching builder found is build_malay_income_district_estimate_v4.py; published-file version was not independently re-verified in this ingest."],
    }),
    ("What's T20 for a Chinese household in each state", {
        "scripts": [
            WS / "maps/my-district-income-2026-11-22/build_chinese_t20_infographic_v4.py",
            WS / "maps/my-district-income-2026-11-22/METHOD.md",
            WS / "maps/my-district-income-2026-11-22/FORMULA.md",
        ],
        "steps": ["Build the Chinese T20-by-state infographic (v4 builder found in the 2026-11-22 project)."],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
    }),
    ("What's B40 for a Malay household in each state", {
        "scripts": [
            WS / "maps/my-district-income-2026-11-22/build_malay_b40_infographic_v2.py",
            WS / "maps/my-district-income-2026-11-22/METHOD.md",
            WS / "maps/my-district-income-2026-11-22/FORMULA.md",
        ],
        "steps": ["Build the Malay B40-by-state infographic (v2 builder found in the 2026-11-22 project)."],
        "tools": ["Python"],
        "style_rules": POSTER_STYLE,
        "level": "partial",
    }),
]

WHALE_SCRIPTS = [
    WS / "maps/whales_all/render_v9.py",
]


def load_json(path: Path, default=None):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def read_text(path: Path) -> str:
    if not path.exists():
        return ""
    return path.read_text(encoding="utf-8", errors="replace")


def parse_map_inventory(md: str) -> list[dict]:
    items = []
    blocks = re.split(r"\n(?=### )", md)
    for block in blocks:
        m = re.match(r"### (.+)", block)
        if not m:
            continue
        title = m.group(1).strip()
        def field(label):
            mm = re.search(rf"^- {re.escape(label)}:\s*(.+)$", block, re.M)
            return mm.group(1).strip() if mm else ""
        status = field("Status")
        src = field("Source output").strip("`")
        preview = field("Existing preview").strip("`")
        url = field("Public/product URL")
        caveats = field("Caveats/evidence")
        url = "" if url.lower() in {"unknown", "n/a", ""} else url
        items.append({
            "title": title,
            "status_text": status,
            "source_output": src,
            "preview": preview,
            "url": url,
            "caveats": caveats,
            "published": bool(url),
        })
    return items


def parse_shorts_meta(md: str) -> list[dict]:
    """Parse the Atlas map-Shorts metadata file into numbered entries."""
    entries = []
    parts = re.split(r"\n(?=## \d+ )", md)
    for part in parts:
        m = re.match(r"## (\d+)\s*·\s*(\S+)", part)
        if not m:
            continue
        num = int(m.group(1))
        fname = m.group(2)
        tm = re.search(r"\*\*Title[^*]*\*\*:\s*(.+)", part)
        dm = re.search(r"\*\*Description:\*\*\s*\n(.*?)(?:\n\*\*Hashtags|\nHook on screen:|\n## |\Z)", part, re.S)
        hook = re.search(r"Hook on screen:\s*(.+)", part)
        data_line = ""
        if dm:
            text = dm.group(1).strip()
            ds = re.search(r"Data:\s*(.+)", text)
            data_line = ds.group(1).strip() if ds else ""
        else:
            text = ""
        # publication bucket from the standing Map Shorts status
        if 1 <= num <= 10:
            bucket = "published-family"  # 01-10 public, but this ingest does not invent the YouTube URL
            vis_status = "published"
            visibility = "public"
            note = "Standing inventory: map Shorts 01-10 are public. The exact YouTube URL for this file was not confirmed in this ingest unless a title match is found in projects.json."
        elif 11 <= num <= 20:
            bucket = "private-draft"
            vis_status = "unpublished"
            visibility = "private"
            note = "Standing inventory: map Shorts 11-20 are private drafts on the Tuan Muda YouTube account and are not listed in the public library."
        else:
            bucket = "not-uploaded"
            vis_status = "unpublished"
            visibility = "private"
            note = "Standing inventory: map Shorts 21-42 were not uploaded. A related older Short on the same subject may already be public; that is a different file."
        entries.append({
            "num": num,
            "file": fname,
            "title": tm.group(1).strip() if tm else fname,
            "description": text,
            "hook": hook.group(1).strip() if hook else "",
            "data_line": data_line,
            "bucket": bucket,
            "status": vis_status,
            "visibility": visibility,
            "note": note,
            "path": str(WS / "shorts/maps" / fname.replace(".mp4", ".mp4")),
        })
    return entries


def parse_sources_md(md: str) -> dict[str, dict]:
    """Map atlas dataset id -> {sources:[], notes:str, title} from sources.md headings that contain (`id`)."""
    out = {}
    parts = re.split(r"\n(?=## )", md)
    for part in parts:
        heads = re.findall(r"^#{2,3} (.+)$", part, re.M)
        ids = re.findall(r"`([A-Za-z0-9_]+)`", " ".join(heads))
        if not ids:
            continue
        sources = []
        for line in part.splitlines():
            if line.startswith("- ") and "http" in line:
                label = line[2:].strip()
                um = re.search(r"(https?://\S+)", label)
                url = um.group(1).rstrip(").,;") if um else ""
                sources.append({"name": label, "url": url})
        note_lines = [ln[2:].strip() for ln in part.splitlines() if ln.startswith("- Note:") or ln.startswith("- note:")]
        rec = {"sources": sources, "notes": " ".join(note_lines), "heading": heads[0] if heads else ""}
        for i in ids:
            out[i] = rec
    return out


def image_src(image: str) -> str:
    if not image:
        return ""
    if image.startswith("http"):
        return image
    if image.startswith("img/"):
        return "../" + image
    return image


def collect_platforms(item: dict) -> list[str]:
    plats = list(item.get("platforms") or [])
    for u in (item.get("links") or {}).values():
        if isinstance(u, str):
            p = platform_of(u)
            if p and p not in plats:
                plats.append(p)
    return plats


def recipe_from_spec(spec: dict, dest_recipes: Path, item_id: str) -> tuple[dict, list[str]]:
    """Copy small scripts into library/recipes/{id}/ and return recipe + copied dest paths."""
    rec = empty_recipe(spec.get("level", "partial"))
    rec["steps"] = list(spec.get("steps") or [])
    rec["tools"] = list(spec.get("tools") or [])
    rec["style_rules"] = list(spec.get("style_rules") or [])
    rec["settings"] = dict(spec.get("settings") or {})
    if spec.get("music_credits"):
        rec["music_credits"] = spec["music_credits"]
    copied = []
    dest = dest_recipes / item_id
    for src in spec.get("scripts") or []:
        src = Path(src)
        if not src.exists() or not src.is_file():
            rec["steps"].append(f"Referenced file not found on disk (not copied): {src}")
            continue
        size = src.stat().st_size
        if size > MAX_SCRIPT_BYTES:
            rec["steps"].append(f"Script {src.name} is {size} bytes (over the {MAX_SCRIPT_BYTES} copy limit) and was not copied; path left as a reference.")
            rec["scripts"].append({"path": str(src), "copied": False, "reason": "too large"})
            continue
        dest.mkdir(parents=True, exist_ok=True)
        target = dest / src.name
        shutil.copy2(src, target)
        rel = f"library/recipes/{item_id}/{src.name}"
        rec["scripts"].append({"path": rel, "source": str(src), "copied": True, "bytes": size})
        copied.append(str(src))
    for src in spec.get("sources_files") or []:
        src = Path(src)
        if src.exists() and src.stat().st_size <= MAX_SCRIPT_BYTES:
            dest.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dest / src.name)
            rec["data_sources"].append({
                "name": src.name,
                "url": "",
                "file": f"library/recipes/{item_id}/{src.name}",
            })
            # also parse URLs out of the markdown if present
            text = read_text(src)
            for u in re.findall(r"https?://[^\s)\]>]+", text)[:12]:
                rec["data_sources"].append({"name": "listed in " + src.name, "url": u.rstrip(".,);")})
    return rec, copied


def merge_recipe(dst: dict, src: dict):
    if not src:
        return
    if src.get("completeness") == "full" or (
        src.get("completeness") == "partial" and dst.get("completeness") == "unknown"
    ):
        dst["completeness"] = src["completeness"]
    for k in ("steps", "tools", "style_rules"):
        for x in src.get(k) or []:
            if x not in dst[k]:
                dst[k].append(x)
    for x in src.get("scripts") or []:
        dst["scripts"].append(x)
    for x in src.get("data_sources") or []:
        if x not in dst["data_sources"]:
            dst["data_sources"].append(x)
    if src.get("music_credits") and dst.get("music_credits") in (None, "", "unknown"):
        dst["music_credits"] = src["music_credits"]
    settings = src.get("settings") or {}
    dst["settings"].update(settings)


def apply_spec_to_item(item, spec, recipes_dir):
    rec, _ = recipe_from_spec(spec, recipes_dir, item["id"])
    merge_recipe(item["recipe"], rec)
    for p in spec.get("outputs") or []:
        p = Path(p)
        item["local_files"].append({
            "path": str(p),
            "exists": p.exists(),
            "size": p.stat().st_size if p.exists() else 0,
            "role": "source_output",
        })
    for n in spec.get("notes") or []:
        if n not in item["notes"]:
            item["notes"].append(n)
    # source caveats as a source note, not a fabricated number
    if spec.get("kofi"):
        item["links"].setdefault("kofi", f"https://ko-fi.com/s/{spec['kofi']}")


def infer_type(category, url, title):
    if category == "shorts" or (url and "/shorts/" in url):
        return "youtube-short"
    if category == "videos":
        return "youtube-video"
    if category == "books":
        return "book"
    if category == "shop":
        return "shop-listing"
    if category == "3d":
        return "youtube-video" if "youtu" in (url or "") else "3d"
    if category == "maps":
        if url and "atlas-test" in url and "#ds=" not in url and "roadtripevery" not in url:
            return "app"
        if url and "roadtripevery" in url:
            return "app"
        if url and "reddit.com" in url:
            return "static-poster"
        if url and "atlas-test" in url:
            return "interactive-map"
        return "map"
    if "threads.com" in (url or ""):
        return "social-profile"
    return category


def ingest(repo_root: Path, recipes_dir: Path) -> dict:
    items: list[dict] = []
    by_id: dict[str, dict] = {}
    inventory_notes = []

    def add(item: dict, replace=False):
        item["added"] = item.get("added") or TODAY
        item["updated"] = item.get("updated") or TODAY
        item["platforms"] = collect_platforms(item)
        # empty date -> unknown
        if not item.get("date"):
            item["date"] = "unknown"
        if not item.get("transcript"):
            item["transcript"] = None
        i = item["id"]
        if i in by_id and not replace:
            # merge links / notes, keep existing
            old = by_id[i]
            old["links"].update({k: v for k, v in item["links"].items() if v and not old["links"].get(k)})
            for n in item.get("notes") or []:
                if n not in old["notes"]:
                    old["notes"].append(n)
            if item.get("summary") and not old.get("summary"):
                old["summary"] = item["summary"]
            merge_recipe(old["recipe"], item.get("recipe") or {})
            return old
        if i in by_id and replace:
            items.remove(by_id[i])
        by_id[i] = item
        items.append(item)
        return item

    projects = load_json(PROJECTS, [])
    inventory_notes.append(f"Ingested {len(projects)} rows from projects.json (working cache dated from the shared computer on {TODAY}).")

    for raw in projects:
        title = raw.get("title") or "untitled"
        category = raw.get("category") or "maps"
        url = (raw.get("url") or "").strip()
        # Merch with no URL: finished branding, not a verified public product page
        if not url:
            item = new_item(
                title=title,
                category=category if category in {"shop", "maps", "books", "videos", "shorts", "3d"} else "shop",
                type="shop-listing" if category == "shop" else category,
                status="unpublished",
                visibility="private",
                date=raw.get("date") or "unknown",
                summary=raw.get("description") or "",
                description=raw.get("description") or "",
                image=raw.get("image") or "",
                notes=["No verified public URL in projects.json. Kept in the private index only."],
                added=TODAY,
                updated=TODAY,
            )
            add(item)
            continue
        item = new_item(
            title=title,
            category=category if category in {"videos", "shorts", "books", "maps", "3d", "shop"} else "maps",
            type=infer_type(category, url, title),
            status="published",
            visibility="public",
            url=url,
            date=raw.get("date") or "unknown",
            summary=raw.get("description") or "",
            description=raw.get("description") or "",
            image=raw.get("image") or "",
            added=TODAY,
            updated=TODAY,
        )
        if raw.get("meta"):
            item["notes"].append(f"Portfolio meta: {raw['meta']}")
            # Book / shop prices listed on the portfolio — not re-checked at ingest
            item["key_numbers"].append({
                "label": "listed price / meta",
                "value": raw["meta"],
                "note": "Copied from projects.json meta; not re-checked against the live store during this ingest.",
                "estimate": False,
            })
        if raw.get("featured"):
            item["notes"].append("Featured on the Tuan Muda portfolio.")
        # recipe stubs
        yt = youtube_id(url)
        if yt and yt in RECIPE_BY_YOUTUBE:
            apply_spec_to_item(item, RECIPE_BY_YOUTUBE[yt], recipes_dir)
        for needle, spec in RECIPE_BY_TITLE_SUBSTR:
            if needle.lower() in title.lower():
                apply_spec_to_item(item, spec, recipes_dir)
        add(item)

    # Road Trip Every app enrichment
    rte = by_id.get("maps-road-trip-every-map-maker") or next(
        (i for i in items if "roadtripevery" in (i.get("links") or {}).get("live", "")), None
    )
    if rte is not None:
        rte["id"] = "app-road-trip-every"
        by_id["app-road-trip-every"] = rte
        data_md = read_text(RTE_DATA)
        idx = load_json(RTE_INDEX, [])
        for row in idx:
            rte["key_numbers"].append({
                "label": f"{row.get('title')} locations in the in-app dataset",
                "value": row.get("count"),
                "note": f"From roadtripevery/data/index.json id={row.get('id')}. Counts are of points in that file, not independently recounted during this ingest.",
                "estimate": False,
            })
        rte["recipe"]["data_sources"].append({
            "name": "Road Trip Every DATA.md (licences and sources)",
            "url": "https://mudagogo2021-beep.github.io/tuanmuda/roadtripevery/DATA.md",
            "file": "roadtripevery/DATA.md",
        })
        for u in re.findall(r"https?://[^\s)\]>]+", data_md):
            rte["recipe"]["data_sources"].append({"name": "listed in DATA.md", "url": u.rstrip(".,);")})
        rte["recipe"]["steps"] = [
            "The live app is the source: /tuanmuda/roadtripevery/ in this repo (HTML/JS + data/*.json).",
            "Chains listed in data/index.json; poster download is watermarked. Data licences are in DATA.md.",
            "Optional tips go to Ko-fi; there is no checkout on the page.",
        ]
        rte["recipe"]["tools"] = ["MapLibre GL", "static JSON", "GitHub Pages"]
        rte["recipe"]["completeness"] = "partial"
        rte["recipe"]["music_credits"] = "not applicable (interactive app)"
        rte["summary"] = rte["summary"] or "In-browser tool: pick a chain or paste a list, get an estimated road-trip route, and download a watermarked poster."
        rte["type"] = "app"

    # Extra published pages
    for extra in EXTRA_PUBLISHED:
        item = new_item(
            id=extra["id"],
            title=extra["title"],
            category=extra["category"],
            type=extra["type"],
            url=extra["url"],
            date=extra.get("date") or "unknown",
            summary=extra.get("summary") or "",
            description=extra.get("description") or extra.get("summary") or "",
            key_numbers=extra.get("key_numbers") or [],
            notes=extra.get("notes") or [],
            related_ids=extra.get("related") or [],
            status="published",
            visibility="public",
            added=TODAY,
            updated=TODAY,
        )
        if extra["id"] == "app-cybercab":
            item["recipe"]["steps"] = [
                "The published site lives at tuanmuda/cybercab/ in this repo (static export).",
                "Sources page: /tuanmuda/cybercab/sources/.",
            ]
            item["recipe"]["completeness"] = "partial"
            item["recipe"]["tools"] = ["GitHub Pages", "static site"]
            item["recipe"]["music_credits"] = "unknown"
        if extra["id"] == "app-ww2-dead":
            item["recipe"]["steps"] = [
                "The published app lives at tuanmuda/ww2-dead/ in this repo (HTML/JS + data/timeline.json).",
            ]
            item["recipe"]["completeness"] = "partial"
            item["recipe"]["tools"] = ["GitHub Pages"]
            item["recipe"]["data_sources"].append({
                "name": "timeline data in the published app",
                "url": "https://mudagogo2021-beep.github.io/tuanmuda/ww2-dead/",
                "file": "ww2-dead/data/timeline.json",
            })
        add(item)

    # Atlas datasets + posters that are live on Muda's Atlas
    datasets_doc = load_json(ATLAS / "data/datasets.json", {})
    posters_doc = load_json(ATLAS / "data/posters.json", {})
    sources_doc = parse_sources_md(read_text(ATLAS / "sources.md"))

    # Link existing portfolio maps that already point at a dataset
    for item in items:
        live = (item.get("links") or {}).get("live") or ""
        dsid = atlas_ds(live)
        if dsid:
            item["links"]["atlas"] = live if "atlas-test" in live else f"https://mudagogo2021-beep.github.io/atlas-test/#ds={dsid}"
            for d in datasets_doc.get("datasets") or []:
                if d.get("id") == dsid:
                    if d.get("blurb") and not item.get("summary"):
                        item["summary"] = d["blurb"]
                    elif d.get("blurb") and d["blurb"] not in (item.get("notes") or []):
                        item["notes"].append("Atlas blurb: " + d["blurb"])
                    for s in d.get("sources") or []:
                        if isinstance(s, str):
                            item["sources"].append({"name": s, "url": ""})
                        elif isinstance(s, dict):
                            item["sources"].append({
                                "name": s.get("label") or s.get("name") or "source",
                                "url": s.get("url") or "",
                            })
                    if d.get("notes"):
                        note = d["notes"] if isinstance(d["notes"], str) else json.dumps(d["notes"])
                        item["notes"].append("Atlas dataset notes: " + note)
            if dsid in sources_doc:
                for s in sources_doc[dsid]["sources"]:
                    if s not in item["sources"] and s not in item["recipe"]["data_sources"]:
                        item["recipe"]["data_sources"].append(s)
                        item["sources"].append({"name": s["name"], "url": s.get("url") or ""})
                if sources_doc[dsid]["notes"]:
                    item["notes"].append("Atlas sources.md note: " + sources_doc[dsid]["notes"])
            if item["recipe"]["completeness"] == "unknown" and (item["sources"] or item["recipe"]["data_sources"]):
                item["recipe"]["completeness"] = "partial"
                item["recipe"]["steps"].append(f"Interactive dataset `{dsid}` is served by Muda's Atlas (atlas-test). Rebuild from the Atlas repo data file and sources.md.")
                item["recipe"]["tools"].append("Muda's Atlas (atlas-test)")

    existing_ds = set()
    for item in items:
        live = (item.get("links") or {}).get("live") or ""
        dsid = atlas_ds(live)
        if dsid:
            existing_ds.add(dsid)

    for d in datasets_doc.get("datasets") or []:
        dsid = d.get("id")
        if not dsid or dsid in existing_ds:
            continue
        # Already have a dedicated portfolio item? skip if id exists
        iid = f"map-{dsid}"
        if iid in by_id:
            continue
        url = f"https://mudagogo2021-beep.github.io/atlas-test/#ds={dsid}"
        srcs = []
        for s in d.get("sources") or []:
            if isinstance(s, str):
                srcs.append({"name": s, "url": ""})
            elif isinstance(s, dict):
                srcs.append({"name": s.get("label") or s.get("name") or "source", "url": s.get("url") or ""})
        if dsid in sources_doc:
            srcs.extend({"name": x["name"], "url": x.get("url") or ""} for x in sources_doc[dsid]["sources"])
        notes = []
        if d.get("notes"):
            notes.append("Atlas dataset notes: " + (d["notes"] if isinstance(d["notes"], str) else json.dumps(d["notes"])))
        if dsid in sources_doc and sources_doc[dsid]["notes"]:
            notes.append("Atlas sources.md note: " + sources_doc[dsid]["notes"])
        rec = empty_recipe("partial")
        rec["data_sources"] = [s for s in srcs]
        rec["steps"] = [
            f"Live Atlas dataset id `{dsid}` (data file: {d.get('file') or 'unknown'}).",
            "Rebuild from the Atlas repo (mudagogo2021-beep/atlas-test) and sources listed in sources.md.",
        ]
        rec["tools"] = ["Muda's Atlas", "GitHub Pages"]
        rec["music_credits"] = "not applicable (interactive map)"
        item = new_item(
            id=iid,
            title=d.get("title") or dsid,
            category="maps",
            type="interactive-map",
            url=url,
            date="unknown",
            summary=d.get("blurb") or "",
            description=d.get("blurb") or "",
            sources=srcs,
            notes=notes,
            recipe=rec,
            status="published",
            visibility="public",
            added=TODAY,
            updated=TODAY,
        )
        item["links"]["atlas"] = url
        add(item)

    for p in posters_doc.get("posters") or []:
        pid = p.get("id") or slugify_safe(p.get("title"))
        iid = f"poster-{pid}"
        url = f"https://mudagogo2021-beep.github.io/atlas-test/?poster={pid}"
        # Whale is known live; use atlas posters catalog. Do not invent a second URL.
        srcs = []
        for s in p.get("sources") or []:
            if isinstance(s, dict):
                srcs.append({"name": s.get("label") or s.get("name") or "source", "url": s.get("url") or ""})
            elif isinstance(s, str):
                srcs.append({"name": s, "url": ""})
        key_numbers = []
        if pid == "whales_v9":
            # Sourced from the published Atlas poster catalog (posters.json), downloaded 8 Nov 2026
            if p.get("subtitle"):
                key_numbers.append({
                    "label": "OBIS occurrence records plotted",
                    "value": "1,407,365",
                    "note": "From the published Atlas poster catalog (posters.json) subtitle and standing audit: 1,407,365 raw OBIS records. These are records, not individual animals or population estimates.",
                    "estimate": False,
                })
            for g in p.get("groups") or []:
                key_numbers.append({
                    "label": f"{g.get('name')} records",
                    "value": g.get("records"),
                    "note": f"From Atlas posters.json group list. API URL: {g.get('url') or 'unknown'}",
                    "estimate": False,
                })
        rec = empty_recipe("partial" if pid == "whales_v9" else "partial")
        rec["data_sources"] = list(srcs)
        rec["steps"] = [
            f"Published as an Atlas poster (`{pid}`), not necessarily an interactive layer.",
            "Rebuild from the Atlas posters catalog and the listed data sources.",
        ]
        rec["tools"] = ["Muda's Atlas", "Python"]
        rec["style_rules"] = list(POSTER_STYLE)
        rec["music_credits"] = "not applicable (static poster)"
        if pid == "whales_v9":
            apply_spec_to_item  # noqa: keep function in scope
            rec2, _ = recipe_from_spec({
                "scripts": WHALE_SCRIPTS,
                "steps": rec["steps"] + [
                    "Use maps/whales_all/render_v9.py. Plot every record; no sampling, gridding, smoothing or coordinate jitter.",
                    "Equal Earth projection; Natural Earth basemap; PhyloPic silhouettes (CC0).",
                ],
                "tools": ["Python", "OBIS API"],
                "style_rules": POSTER_STYLE,
                "level": "partial",
            }, recipes_dir, iid)
            merge_recipe(rec, rec2)
        caveats = p.get("caveats") or []
        notes = [c for c in caveats]
        if p.get("badge"):
            notes.append("Atlas badge: " + p["badge"])
        if p.get("downloaded"):
            notes.append("Catalog downloaded / dated: " + p["downloaded"])
        if p.get("credit"):
            notes.append("Credit: " + p["credit"])
        item = new_item(
            id=iid,
            title=p.get("title") or pid,
            category="posters",
            type="static-poster",
            url=url,
            date="2026-11-08" if pid == "whales_v9" else "unknown",
            summary=p.get("blurb") or p.get("subtitle") or "",
            description=p.get("blurb") or p.get("subtitle") or "",
            sources=srcs,
            key_numbers=key_numbers,
            notes=notes,
            recipe=rec,
            poster_text=_poster_text(p),
            status="published",
            visibility="public",
            added=TODAY,
            updated=TODAY,
        )
        item["links"]["atlas"] = url
        add(item)

    # Unlisted apps — private only
    for extra in UNLISTED:
        item = new_item(
            id=extra["id"],
            title=extra["title"],
            category=extra["category"],
            type=extra["type"],
            url=extra["url"],
            date=extra.get("date") or "unknown",
            summary=extra.get("summary") or "",
            status=extra["status"],
            visibility=extra["visibility"],
            notes=["Unlisted live app. Excluded from the public library, sitemap and index."],
            added=TODAY,
            updated=TODAY,
        )
        add(item)

    # Map inventory unpublished (and enrich published)
    if MAP_INVENTORY.exists():
        inv = parse_map_inventory(read_text(MAP_INVENTORY))
        inventory_notes.append(f"Parsed {len(inv)} map-inventory entries from {MAP_INVENTORY.name}.")
        for row in inv:
            if row["published"]:
                # enrich matching library item by URL or title
                yt = youtube_id(row["url"])
                kid = kofi_shop_id(row["url"])
                matched = None
                for it in items:
                    live = (it.get("links") or {}).get("live") or ""
                    if row["url"] and (row["url"] in live or live.startswith(row["url"])):
                        matched = it
                        break
                    if yt and youtube_id(live) == yt:
                        matched = it
                        break
                    if kid and kofi_shop_id(live) == kid:
                        matched = it
                        break
                if matched:
                    if row["caveats"]:
                        matched["notes"].append("Map inventory caveats: " + row["caveats"])
                    if row["source_output"]:
                        p = Path(row["source_output"])
                        matched["local_files"].append({
                            "path": row["source_output"],
                            "exists": p.exists(),
                            "size": p.stat().st_size if p.exists() else 0,
                            "role": "source_output",
                        })
                continue
            # unpublished finished poster
            iid = "unpublished-" + re.sub(r"[^a-z0-9]+", "-", row["title"].lower()).strip("-")[:70]
            rec = empty_recipe("partial" if row["source_output"] else "unknown")
            rec["steps"] = [
                "Finished local poster listed in the 8 Nov 2026 map inventory, with no verified public URL.",
                f"Inventory status: {row['status_text'] or 'unknown'}",
            ]
            rec["style_rules"] = list(POSTER_STYLE)
            item = new_item(
                id=iid,
                title=row["title"],
                category="posters",
                type="static-poster",
                status="unpublished",
                visibility="private",
                date="unknown",
                summary="Finished local work; not on the public site. " + (row["caveats"] or "Publication/approval unknown."),
                notes=[
                    f"Map inventory status: {row['status_text']}",
                    row["caveats"] and ("Caveats: " + row["caveats"]) or "",
                    "Excluded from the public library because there is no verified public URL, or approval is unknown.",
                ],
                recipe=rec,
                added=TODAY,
                updated=TODAY,
            )
            item["notes"] = [n for n in item["notes"] if n]
            if row["source_output"]:
                p = Path(row["source_output"])
                item["local_files"].append({
                    "path": row["source_output"],
                    "exists": p.exists(),
                    "size": p.stat().st_size if p.exists() else 0,
                    "role": "source_output",
                })
            add(item)

    # Map Shorts 01-42
    if SHORTS_META.exists():
        shorts = parse_shorts_meta(read_text(SHORTS_META))
        inventory_notes.append(f"Parsed {len(shorts)} Atlas map-Shorts from maps_shorts_metadata.md.")
        shared_music = "Narration: synthetic voice (edge-tts en-US-ChristopherNeural, same as the Stonehenge film). Music: generated in code (Mortgaged Nation score generator). From maps_shorts_metadata.md; applies to this Shorts series only."
        for s in shorts:
            # If 01-10, try to attach description to an existing published short by loose title — only if unique exact/close match
            matched = _match_published_short(items, s["title"]) if s["status"] == "published" else None
            if matched:
                if s["description"] and not matched.get("description"):
                    matched["description"] = s["description"]
                if s["description"] and not matched.get("summary"):
                    # use first paragraph only, as given
                    matched["summary"] = s["description"].split("\n\n")[0][:400]
                if matched["recipe"]["music_credits"] in (None, "", "unknown"):
                    matched["recipe"]["music_credits"] = shared_music
                matched["notes"].append(s["note"])
                matched["notes"].append(f"Local series file: shorts/maps/{s['file']} (map Short {s['num']:02d}).")
                if s["data_line"]:
                    matched["recipe"]["data_sources"].append({"name": "Short description data line", "url": "", "detail": s["data_line"]})
                p = Path(s["path"])
                matched["local_files"].append({
                    "path": s["path"],
                    "exists": p.exists(),
                    "size": p.stat().st_size if p.exists() else 0,
                    "role": "short_master",
                })
                continue
            iid = f"mapshort-{s['num']:02d}-{re.sub(r'[^a-z0-9]+','-',s['file'].replace('.mp4','')).strip('-')[:40]}"
            rec = empty_recipe("partial")
            rec["music_credits"] = shared_music
            rec["steps"] = [
                "Atlas map Shorts series: 1080x1920, H.264/AAC, about -14 LUFS.",
                "Narration = edge-tts en-US-ChristopherNeural; music generated in code (Mortgaged Nation score generator).",
                s["note"],
            ]
            rec["tools"] = ["edge-tts", "H.264/AAC", "Mortgaged Nation score generator"]
            rec["settings"] = {"frame": "1080x1920", "loudness": "~-14 LUFS"}
            rec["style_rules"] = ["Vertical Short, hook on screen, end card with Atlas link when used."]
            if s["data_line"]:
                rec["data_sources"].append({"name": "Short description data line", "url": "", "detail": s["data_line"]})
            item = new_item(
                id=iid,
                title=s["title"],
                category="shorts",
                type="youtube-short",
                status=s["status"] if s["status"] != "published" else "unpublished",
                visibility="private" if s["visibility"] == "private" or not matched else "public",
                date="unknown",
                summary=(s["description"].split("\n\n")[0][:400] if s["description"] else ""),
                description=s["description"] or "",
                poster_text=s["hook"] and ("Hook on screen: " + s["hook"]) or None,
                notes=[s["note"], f"Series file: shorts/maps/{s['file']}"],
                recipe=rec,
                added=TODAY,
                updated=TODAY,
            )
            # 01-10 without a confirmed YouTube URL cannot go on the public site
            if 1 <= s["num"] <= 10:
                item["status"] = "unpublished"
                item["visibility"] = "private"
                item["notes"].append("Public family (01-10) but the exact live YouTube URL was not confirmed in this ingest, so the item is held in the private index only.")
            p = Path(s["path"])
            item["local_files"].append({
                "path": s["path"],
                "exists": p.exists(),
                "size": p.stat().st_size if p.exists() else 0,
                "role": "short_master",
            })
            add(item)

    # Cross-link shop listings to related map/short when Ko-fi ids match notes
    _crosslink(items)

    db = {
        "version": 1,
        "title": "Tuan Muda Library",
        "updated": NOW,
        "timezone": "America/New_York",
        "notes": inventory_notes + [
            "Never invent numbers or links. Empty or missing facts are '' or 'unknown'.",
            "Public pages are generated only for items with status=published and visibility=public.",
            "Personal and private chat pages, drafts, and personal details are excluded.",
            "No photographs of Mudasir Khan are included.",
        ],
        "items": items,
    }
    return db


def slugify_safe(text):
    return re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")[:60] or "item"


def _poster_text(p: dict) -> str:
    parts = [p.get("title") or "", p.get("subtitle") or "", p.get("blurb") or ""]
    if p.get("caveats"):
        parts.append("Caveats: " + " | ".join(p["caveats"]))
    if p.get("groups"):
        parts.append("Groups: " + "; ".join(
            f"{g.get('name')} {g.get('records')} records" for g in p["groups"]
        ))
    if p.get("credit"):
        parts.append("Credit: " + p["credit"])
    return "\n".join(x for x in parts if x)


def _match_published_short(items, title: str):
    """Return a published short only on a conservative title match."""
    def norm(s):
        s = re.sub(r"[#\|].*$", "", s.lower())
        s = re.sub(r"[^a-z0-9]+", " ", s)
        return " ".join(s.split())
    nt = norm(title)
    if len(nt) < 12:
        return None
    hits = []
    for it in items:
        if it.get("visibility") != "public" or it.get("status") != "published":
            continue
        if it.get("category") not in {"shorts", "maps", "videos", "3d"}:
            continue
        ni = norm(it.get("title") or "")
        if not ni:
            continue
        if nt == ni or nt in ni or ni in nt:
            hits.append(it)
    return hits[0] if len(hits) == 1 else None


def _crosslink(items):
    by_id = {i["id"]: i for i in items}
    # kofi shops to shorts/maps with the same kofi link
    kofi_map = {}
    for it in items:
        for u in (it.get("links") or {}).values():
            kid = kofi_shop_id(u or "")
            if kid:
                kofi_map.setdefault(kid, []).append(it["id"])
    for kid, ids in kofi_map.items():
        for i in ids:
            others = [x for x in ids if x != i]
            for o in others:
                if o not in by_id[i]["related_ids"]:
                    by_id[i]["related_ids"].append(o)


def write_split(db: dict, public_path: Path, private_path: Path):
    public_items = [i for i in db["items"] if i.get("status") == "published" and i.get("visibility") == "public"]
    private_items = [i for i in db["items"] if not (i.get("status") == "published" and i.get("visibility") == "public")]
    public = dict(db)
    public["items"] = public_items
    public["item_count"] = len(public_items)
    public["scope"] = "public-published-only"
    private = dict(db)
    private["items"] = db["items"]  # full database for bots on the shared computer
    private["item_count"] = len(db["items"])
    private["public_count"] = len(public_items)
    private["private_count"] = len(private_items)
    private["scope"] = "full-including-unpublished-and-unlisted"
    public_path.parent.mkdir(parents=True, exist_ok=True)
    private_path.parent.mkdir(parents=True, exist_ok=True)
    public_path.write_text(json.dumps(public, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    private_path.write_text(json.dumps(private, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return public, private
