# Malaysia Corporate & Offshore Network — recipe

A public research tool by **Tuan Muda** (@youngsirmuda). The live page is `network/` on the Tuan Muda site.

This note records how the published files were made. It does not include the Python compilers. Those files are not in this repository.

## Outputs in the repo

- `network/index.html` — viewer page, Tuan Muda navy (`#070b18`) and gold (`#e8c35a`), Playfair Display and Inter
- `network/app.js` — search, filters, presets, inspector, and client-side JSON load
- `network/vendor/cytoscape.min.js` — Cytoscape.js 3.35.0
- `network/nominee_icij_graph.json` — minified compiled graph, 13,234 nodes and 23,773 unique edges (about 11.78 MB)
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
7. On 3 December 2026, `compile_expand_malaysia_search.py` (not in this repository) expanded the file to the official ICIJ search for malaysia: https://offshoreleaks.icij.org/search?q=malaysia&c=&j=&d= . The earlier unique graph was 7,623 nodes and 16,485 unique edges (the 2 December file listed 33,520 edge records because mixed edge ids had duplicated edges). After the expansion and after collapsing those duplicates: 13,234 nodes and 23,773 unique edges. That is 33 Bursa issuers, 6,542 other ICIJ entities, 423 Labuan entities, 5,578 officers, and 658 intermediaries. 458 entities whose only hit was the Hong Kong office building “Malaysia Building” were excluded. Address nodes are omitted. A rematch added no exact or fuzzy pairs.
8. The viewer opens on one hop from the 33 matched issuers: 184 nodes and 186 unique edges. The full-network toggle stays off until chosen, because a force layout of 13,234 nodes is heavy.

## Disclaimer

A name match is a public-record research lead. It is not proof of control, nominee ownership, or wrongdoing. `offshore_link_score` counts ICIJ matches and neighbours. It is not an SSM nominee-risk score.

## Hosting

Static files on GitHub Pages at `/tuanmuda/network/`.

## Elite Loop view (published 15 December 2026)

Published on 15 December 2026 after Tuan Muda approved it (built on branch `network-elite-loop-2026-12-15`).

1. Take the entities and links exactly as drawn in Tuan Muda's three network diagrams, supplied as one Cytoscape.js page. Extract `NETWORK_DATA` into `network/elite-loop-src/diagrams_raw.json`: 46 entities and 55 links. Keep the submitted page as `network/elite-loop-src/original_submission_index.html`.
2. Check every link against public sources (official company, fund and ministry pages, Bursa filings and press releases, news reports). Record them per link in `network/elite-loop-src/evidence.json`. 37 links have at least one public source. 18 have none and are shown dashed and labelled "From Tuan Muda's diagrams, unverified".
3. Rewrite loaded diagram wording in neutral terms, and describe roles with dates where a source gives them. Keep the diagram wording in `rel_diagram`. Where a source differs from the diagram, follow the source and note it.
4. Match organisations, never people, by name to the Bursa roster (subset in `network/elite-loop-src/bursa_roster_subset.json`) and to the ICIJ graph. Label each match exact, reviewed alias, or related (group company). 9 entities link to 18 ICIJ records; 5 are exact or alias.
5. Run `python3 network/elite-loop-src/build_elite_loop.py` to write `network/elite_loop.json`.
6. Add the Elite Loop tab to `network/index.html` with `network/elite.js`, in the page's existing style: tier filters, diagram filter, sourced-only toggle, shortest-path tracer, inspector with sources, PNG and JSON export, tier-column default layout, and jump buttons between the Elite Loop inspector, the graph inspector and the database record drawer.
7. Serve over HTTP and check in a browser. No console errors. The existing graph and database still work.
8. Round 3 (15 December 2026): list the people to check, covering GLIC, GLC, bank and state-fund chairs and CEOs; MPs, senators, ministers, MBs and CMs; Election Commission chairs; royals on boards; and family ties. For each fact, run a web search, open the result pages, and keep the fact only if the person, the institution and the role appear within about 250 characters of each other. Read every kept snippet by hand. Record the fact, with its dates only where the source states them, in `network/elite-loop-src/v2_roles.json`. Result: 92 facts, 89 new entities.
9. `network/elite-loop-src/v2_merge.py` (called by the build) adds the new types: parliament, senate, gov, ec, statefund, fundmgr and royal. It moves the Sarawak fund into the state-fund type, adds the round-3 links as sourced, and flags people who have both a sourced political or EC role and a sourced board or executive role (12 people).
10. In `elite.js` and `index.html`, add:
    - filters and colours for the new types;
    - a sub-column default layout that wraps long columns, with politicians in their own column;
    - the "In politics and on boards" highlight and list;
    - pink, cyan and dotted violet lines for political, EC and family links;
    - role dates in the inspector.
11. Write the article files outside the repo: `article-sources.csv` (person, role, institution, start, end, source URL, accessed date) and `findings.md`. Then take screenshots.
12. Round 4 (15 December 2026): save Tuan Muda's unified master as `network/elite-loop-src/master_2026-12-15.json`. For every link the master calls sourced, open the cited page and look for both parties in the same passage; if the page fails, search for a replacement. Record each verdict (confirmed, corrected, downgraded or dropped), the source read and the reason in `v3_master_review.json`. Map master ids onto existing ones (for example `tengku_zafrul` to `zafrul`), strip by-name ICIJ person matches, check the master's Bursa codes against Wikidata, and add Perikatan Nasional and OFAC nodes. `v3_merge.py` then adds the Tier 7 `offshore` type and the `sanctions` type, map 4–6 filters, and lead flags, and recomputes the politics-and-boards flags. Write the single-file export, `tuanmuda_elite_network_v3.json`, outside the repo.
13. Round 5 / v4 (15 December 2026): save Tuan Muda's maps 9–10 file as `network/elite-loop-src/master_9-10_2026-12-15.json`. Open every cited page for the links it calls sourced and record each verdict in `v4_master_review.json`. Map duplicate ids onto existing ones (`coalition_pn` to `pn`, `tmj` to `tunku_ismail`, `mbi_selangor` to `mbi`), add the missing party nodes, and drop new nodes left with no link. `v4_merge.py` (called by the build after `v3_merge.py`) adds the `party` type, restyles `royal` as gold diamonds, moves the state funds into `statefund`, adds map 9 and map 10, and recomputes the politics-and-boards flags. In `elite.js`, `TIER_META` lists royal, party, statefund and Tier 7 offshore, and `index.html` gets the Royal houses, Political parties and State funds chips. Write the single-file export, `tuanmuda_elite_network_v4.json`, outside the repo.
