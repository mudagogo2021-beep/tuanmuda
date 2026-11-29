# Population poster format (locked) — Hispanic USA v3

Canonical style: **Where do America's Hispanic and Latino people live?**  
Reference image: `north_america/style_ref_hispanic.png`  
Reference builder: `usa/build_hispanic_usa_map_v3.py`  
Shared helpers: `population_poster_template.py`

## Canvas
- **W = 1080** portrait; **H** grows with content (typically 2600–4000).
- Final **dpi = 200**; preview dpi = 100.
- Background `#EEF1F6`. White content panel with `#D3D8E2` edge.

## Palette (locked)
| Role | Hex |
|---|---|
| Title / footer / zoom headers | `#3A1407` (NAVY brown) |
| Badge / accent | `#C2410C` (ACC orange) |
| Big figures | `#7A1E05` (DARK) |
| Choropleth stops | `#FFF8EC → #FDD49E → #FC8D59 → #D7301F → #7F0000` |
| Sea | `#E3EEF8` · Neutral `#DAD9D4` · Callout edge `#E3C7B4` |
| Stat cards | fill `#FFF1E6` / edge `#F2B58A` |
| Caveats | fill `#FFF5D6` / edge `#E3B93A` |
| Handle | `@youngsirmuda` |

Fonts: **Source Serif Pro** (titles/figures), **DejaVu Sans** (UI/labels).

## Vertical stack
1. **Title bar** (92 px brown) — white Serif question; Sans subtitle with definition + colour scale end.
2. **Overview map** (sea panel, brown frame)
   - Choropleth (counties / CDs) on one linear scale to VMAX.
   - State/province outlines; optional state labels.
   - **Alaska / Hawaii** (and similar) **sub-insets** in a bottom band of the map frame.
   - **Callout boxes stacked on the RIGHT** (and optionally along the bottom): white card, 9 px colour strip, name + `count · share%`, leader line + dot to the unit. Malaysia/Hispanic `cbox` geometry (h=36).
3. **Big-number stat row** — 3–4 peach cards with huge DARK figure + two Sans lines.
4. **Legend + CAVEATS** — horizontal colour bar (left) beside gold caveats box (right).
5. **States/provinces table** — title; **three columns**: Top 12 by share · Top 12 by count · Lowest 12 by share. Each row: colour chip · name · count · share%.
6. **Counties/CDs table** — title; **two columns**: Top 14 by share · Top 14 by count.
7. **Cut-out zoom panels** — 2-column grid; brown header + orange numbered badge + Serif title + right-side stat; sea body; labelled units; scale bar (km).
8. **Footer** (30 px brown) — sources left; `@youngsirmuda` right.

## Projection
- Main: Albers equal-area (`albers`) for continental view.
- Zooms: Lambert azimuthal (`mk`) centred on the cut-out.
- AK/HI: separate Albers centres in sub-inset helpers.

## Do not
- Swap back to the older navy/red Malaysia palette for new North America posters.
- Drop the right-side callout stack, AK/HI insets, stat cards, tables, or caveats box.
- Invent a second colour scale on the same poster.
