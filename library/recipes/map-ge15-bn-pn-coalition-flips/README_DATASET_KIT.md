# Malaysia Dewan Rakyat (222 Seats) & GE15 BN+PN Flip Dataset Kit

Compiled by @youngsirmuda (Dec 21-22, 2026).

## Data Files
1. `dewan_rakyat_222_dec21_2026.csv` — All 222 Dewan Rakyat seats (218 sitting + 4 vacant) with state/FT, MP name, party, coalition, and Dec 21, 2026 faction bucket (`Anwar`, `Zahid`, `Awang`, `Muhyiddin`, `Hamzah`, `Sarawak`, `Vacant`).
2. `dewan_rakyat_222_ge15_bnpn_flip_analysis.csv` — All 222 seats with GE15 vote totals, winner/runner-up, combined BN+PN vote totals, 100% / 90% / 85% / 75% transfer flip flags, PAS+UMNO-only direct-clash flags (5 flips), and nuanced Bersatu wing classification (`bersatu_map.json`).
3. `bersatu_nuance/bersatu_map.json` & `bersatu_nuance/add_bersatu_nuance.py` — Classification of the 35 Bersatu-origin MPs into Pro-Anwar Direct (10), Muhyiddin CSA Buffer (6), and Hamzah Opposition (19), plus the script that merges them into the flip CSV.

## Build Scripts (Python 3 + Pillow + Matplotlib + GeoPandas/Shapely + ffmpeg)
- `build_mp_chart_reddit.py` -> 5-way PM fight portrait faction poster
- `build_seating_chart.py` -> 222-seat Dewan Rakyat chamber seating chart
- `build_state_map.py` -> 222-seat state-by-state bubble map
- `build_flip_map.py` -> Static GE15 28-flips seat map
- `build_flip_animation_v4.py` -> 36.5s 1080x1920 30fps animated 28-flips video (streams raw RGB frames directly into `ffmpeg` H.264 `yuv420p`; all 222 orbs carry party logos and the 28 flipping seats pop out and coin-flip to BN/PN or PAS+UMNO).

## Sources
- Election Commission of Malaysia (SPR) GE15 gazetted constituency results (Nov 19, 2022) & TindakMalaysia GE15 dataset
- Parliament of Malaysia Dewan Rakyat sitting MP roster & vacancies (as of Dec 21-22, 2026)
- Base map boundaries: geoBoundaries (CC BY 4.0) / Natural Earth (public domain)

## Reproducing
Install Python deps: `pip install pillow matplotlib numpy shapely geopandas` (plus `ffmpeg` on PATH).
Run any script from this folder, e.g.:
```bash
python3 build_state_map.py
python3 build_flip_map.py
python3 build_flip_animation_v4.py
```
Note: `build_flip_animation_v4.py` also uses the party logo PNGs in `icons_v4/` (included in this kit).
