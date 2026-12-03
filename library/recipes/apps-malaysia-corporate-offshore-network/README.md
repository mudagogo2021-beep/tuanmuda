# Malaysia Corporate & Offshore Network — recipe

A public research tool by **Tuan Muda** (@youngsirmuda). The live page is `network/` on the Tuan Muda site.

This note records how the published files were made. It does not include the Python compilers. Those files are not in this repository.

## Outputs in the repo

- `network/index.html` — viewer page, Tuan Muda navy (`#070b18`) and gold (`#e8c35a`), Playfair Display and Inter
- `network/app.js` — search, filters, presets, inspector, and client-side JSON load
- `network/vendor/cytoscape.min.js` — Cytoscape.js 3.35.0
- `network/nominee_icij_graph.json` — minified compiled graph, 7,623 nodes and 33,520 edges
- `network/bursa_icij_matches.json` — 52 exact and 2 fuzzy reviewed pairs, 33 listed issuers
- `network/SOURCES.md` — provenance (copied beside this file)

A visitor can drop or upload another SSM or ICIJ graph JSON. The browser parses it. The file is not uploaded.

## Data

1. ICIJ Offshore Leaks Database bulk CSV, export generated 26 November 2026. License: Open Database License (ODbL); contents CC BY-SA. Cite the International Consortium of Investigative Journalists. Page: https://offshoreleaks.icij.org/pages/database
2. `compile_icij_malaysia_labuan.py` built the Malaysia and Labuan ICIJ network. The script is not in this repository.
3. Live Bursa Malaysia listing pages and the listed-companies API returned HTTP 403 (Cloudflare) at about 9:29 PM ET on 2 December 2026. They were not scraped.
4. The roster is Wikidata P7288 and P414 for companies listed on Bursa Malaysia (Q43335): 823 issuers with a stock code. The 2017 Wikipedia list was used for aliases only.
5. `compile_bursa_icij_graph.py` cross-matched normalized names. Exact matches and fuzzy matches at similarity 0.88 or higher were kept, with token and length guards, then reviewed. The script is not in this repository.
6. The published graph draws the 33 matched issuers inside that ICIJ neighbourhood. It does not draw the other 790 roster issuers. Directors and substantial shareholders are not included. Private SSM filings are not included.

## Disclaimer

A name match is a public-record research lead. It is not proof of control, nominee ownership, or wrongdoing. `offshore_link_score` counts ICIJ matches and neighbours. It is not an SSM nominee-risk score.

## Hosting

Static files on GitHub Pages at `/tuanmuda/network/`.
