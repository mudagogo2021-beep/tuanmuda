# Tuan Muda Library

A database of Mudasir Khan’s (Tuan Muda, @youngsirmuda) **published** work, and the public pages generated from it.

Live URL (after Muda approves and merges): <https://mudagogo2021-beep.github.io/tuanmuda/library/>

Nothing in this folder should be merged or deployed until he has seen screenshots and said yes.

## Source of truth

`library/items.json` is the database. Every landing page, item page, `index.json`, `llms.txt`, the dashboard, `stats.json`, and the sitemap entries are generated from it.

Do not hand-edit the HTML. Change the database, then regenerate.

Public `items.json` contains only items with `status=published` and `visibility=public`. Unpublished and unlisted work lives in the private index on the shared computer (`/workspace/tuanmuda-library-private/`), not on this site.

## Item fields

Stable `id`, `added`, `updated`, `status`, `visibility`, `category`, `type`, `title`, `date` (or `unknown`), `summary`, `key_numbers`, `sources`, `links`, `platforms`, plus a `recipe` (how it was made): data sources, steps, copied build scripts, tools, settings, style rules, and music credits.

Never invent numbers or links. Missing facts are `unknown` or empty. Label estimates as estimates.

## Update the database

From the repo root:

```bash
# First load or full refresh from inventories on the shared computer
python3 library/tools/libctl.py ingest --check-links

# After editing items.json, rebuild pages and the dashboard
python3 library/tools/libctl.py regenerate

# Add one published item
python3 library/tools/libctl.py add --title "…" --category maps --url "https://…" --date 2026-11-29 --summary "…"

# Update one field
python3 library/tools/libctl.py update map-example --set summary="…" --set date=2026-11-29

python3 library/tools/libctl.py validate
python3 library/tools/libctl.py stats
python3 library/tools/libctl.py links
```

`ingest` is for rebuilding from known inventories. Day-to-day, use `add` / `update` so existing IDs stay stable.

## Dashboard

`library/dashboard.html` shows counts, freshness, completeness, recipe coverage, storage, link health, a search/filter table, and an evaluation section that defines each quality measure and the current score. All of it is computed from `items.json` into `stats.json`.

## Recipes

Small build scripts and source notes are copied into `library/recipes/<id>/`. Large raw datasets are not copied; the recipe should point at the exact source URL or dataset ID so the work can be remade.

## Bots

Bots should research from this library (and the private index, for unpublished work) rather than the open web. If something is missing, ask in Mudasir’s chat. See the draft rule in the private folder, which still needs Muda’s approval.

## Front page

The site's front page (`/index.html`) is a newspaper-style front page generated from `items.json` by `library/tools/build_frontpage.py`; it also rebuilds at the end of every `libctl.py regenerate/add/update`. Newest items lead; shorts, shop listings and write-ups never take the lead slot. Optional hand-written kicker/headline/dek per item, and a pinned lead, go in `library/frontpage.json` — facts there must come from the item's own record. The previous portfolio front page lives at `/classic/`.
