# Nominee graph data sources

Fetched and compiled 2 December 2026, America/New_York. The Malaysia search expansion was compiled 3 December 2026.

This page is a public-interest research tool by Tuan Muda (@youngsirmuda). It is not an official Bursa Malaysia or SSM product.

## Compiled files published with this tool

- `nominee_icij_graph.json` — Bursa Malaysia matched issuers plus the expanded ICIJ Malaysia network. **13,234 nodes and 23,773 unique edges.** Minified file, about 11.78 MB.
- `bursa_icij_matches.json` — reviewed name-match pairs: 52 exact and 2 high-confidence fuzzy pairs, covering 33 listed issuers. The 3 December expansion added no new pairs.

Breakdown of the published graph: 33 Bursa listed issuers, 6,542 other ICIJ entities, 423 Labuan entities, 5,578 officers, 658 intermediaries.

The graph draws those 33 matched issuers inside the wider ICIJ Malaysia and Labuan network. It does not draw every one of the 823 roster issuers.

The 2 December file listed 33,520 edge records (7,623 nodes). Mixed edge-id formats had duplicated edges; the unique count in that file was 16,485. This edition collapses those duplicates and then adds the Malaysia-search expansion: **+5,611 nodes and +7,319 unique edges.**

## Bursa Malaysia listed companies (public)

Live official sources were tried first and blocked:

- https://www.bursamalaysia.com/trade/trading_resources/listing_directory/main_market
- https://www.bursamalaysia.com/api/v1/listed_companies/companies
- Result: HTTP 403 Cloudflare challenge at about 9:29 PM ET on 2 December 2026.

Roster actually used (structured public identifiers, not a scraped live directory):

- **Primary:** Wikidata property [P7288 (Bursa Malaysia stock code)](https://www.wikidata.org/wiki/Property:P7288) and [P414](https://www.wikidata.org/wiki/Property:P414) listed on [Bursa Malaysia (Q43335)](https://www.wikidata.org/wiki/Q43335). **823 issuers with a stock code.**
- **Aliases only:** [Wikipedia: List of companies listed on the Malaysia Exchange](https://en.wikipedia.org/wiki/List_of_companies_listed_on_the_Malaysia_Exchange) (page states Main Market as of 10 April 2017; retrieved 2 December 2026). Wikipedia-only issuers were **not** added as current listings.

Directors and substantial shareholders were **not** included. No free official bulk dump of Bursa board/shareholder lists was available.

Limitations: Wikidata may omit newly listed issuers and may still carry codes for renamed or historical listings. This is not a complete official live directory.

## ICIJ (included)

Official ICIJ Offshore Leaks Database bulk CSV export:

- Page: https://offshoreleaks.icij.org/pages/database
- Search mirrored by this expansion: https://offshoreleaks.icij.org/search?q=malaysia&c=&j=&d=
- Zip: https://offshoreleaks-data.icij.org/offshoreleaks/csv/full-oldb.LATEST.zip
- Export generated: 26 November 2026
- Downloaded: 2 December 2026, 9:21 PM ET
- License: Open Database License (ODbL); contents CC BY-SA. Cite the International Consortium of Investigative Journalists (ICIJ).

## Name matching

Normalized exact names and high-similarity fuzzy names (ratio ≥ 0.88) with token and length guards. Obvious false positives (personal names, generic phrases, short acronyms with no Malaysia link) were dropped after manual review. A remaining name match is a public-record lead to verify, **not** proof of wrongdoing, identity, control, or nominee status.

`offshore_link_score` / `link_score` is a transparent ICIJ-connection indicator (exact matches, fuzzy matches, neighbour count). It is **not** an SSM nominee-risk score.

A rematch of the 823 issuers against the full export, with the same rules, found no new exact or fuzzy pairs.

## SSM (not included)

SSM profiles remain paid (e-Info / MYDATA-SSM / Companies Data). Private SSM company filings are not in the published graph. The viewer can load a local SSM or ICIJ JSON file in the browser. That file is not uploaded.

## Malaysia search expansion (3 December 2026)

The earlier compile only kept entities and intermediaries with Malaysia or Labuan in country or jurisdiction fields, Malaysia officers directly linked to those entities, and their one-hop non-address neighbours. A full case-insensitive `"malaysia"` scan of the 26 November 2026 CSV, including `MYS` and `MY` country codes, also hits names, addresses, original names, former names, and Malaysia officers linked only to non-Malaysia entities. That is the same query as the official ICIJ search linked above.

What was added (non-address nodes, plus one-hop neighbours, and companies registered at a Malaysian address):

- New search-hit seeds: 3,160 (46 entities with Malaysia in a name or other field, and 3,114 Malaysia officers not previously linked into the core). Intermediaries from that search were already in the graph.
- 3,337 Malaysian address nodes were used to pull in 66 additional connected companies. The address nodes themselves are omitted. There is no address layer.
- 458 entities whose only `"malaysia"` hit was the Hong Kong office building “Malaysia Building” (for example 50 Gloucester Road, Kowloon) were **not** added as Malaysia-country seeds.

The viewer opens on one hop from the 33 matched issuers: 184 nodes and 186 unique edges. The full-network control stays off until it is chosen, because a force layout of 13,234 nodes is heavy.

Scripts used to compile the file, and not stored in this repository: `compile_bursa_icij_graph.py`, `compile_icij_malaysia_labuan.py`, `compile_expand_malaysia_search.py`.

## Elite Loop view (published 15 December 2026)

Status: published on 15 December 2026 after Tuan Muda approved it (built on branch `network-elite-loop-2026-12-15`).

Round 1 of the Elite Loop tab (`network/#elite`) draws 46 entities and 55 links from three network diagrams by Tuan Muda: Diagram 1 (expanded rotation), Diagram 2 (capital and guarantee flows) and Diagram 3 (judiciary and GLC boards). The diagrams as submitted are kept in `elite-loop-src/diagrams_raw.json` and `elite-loop-src/original_submission_index.html`.

### Sourcing

- On 15 December 2026 each link was checked against public sources: official company, fund and ministry pages, Bursa filings and press releases, and news reports. The sources are listed per link in `elite-loop-src/evidence.json` and shown in the inspector.
- **37 links have at least one public source** (solid lines).
- **18 links are drawn from the diagrams and are unverified** (dashed amber lines, labelled "From Tuan Muda's diagrams · unverified"). They are leads to check, not findings.
- Loaded wording from the diagrams was rewritten in neutral terms. The diagram's own wording is kept in `rel_diagram`. Where a source differed from the diagram, the page follows the source and says so (for example, Abdul Rahman Ahmad was CIMB Group CEO, not chairman).
- Some sourced links rest on secondary sources such as Wikipedia, and are labelled as secondary in the link text where that applies.
- Connections show documented public roles, not wrongdoing. Many of the roles shown have ended; dates are given where a source states them.

### Matches to the Bursa roster and the ICIJ graph

Organisations were matched by name only. People are not matched, because a name alone cannot show that two records are the same person.

- 9 entities link to 18 ICIJ-graph records.
  - 5 are exact or reviewed-alias name matches: Khazanah, EPF, Tabung Haji, Maybank (also the Bursa node `bursa:1155`) and Scomi.
  - 4 are related group-company names only: PETRONAS, Sapura, Sime Darby and PNB.
- Bursa roster: 10 entities match exactly or by alias (Sapura Energy is now listed as Vantris Energy Berhad). 3 more match related group companies only.
- A match is a research lead, not proof that the records describe the same entity.

### Round 3: public-record roles (15 December 2026)

Round 3 adds the people who sit between politics and Malaysia's state money. It covers chairs and CEOs of GLICs, GLCs, banks and state funds; MPs, senators, ministers, Menteri Besar and Chief Ministers; Election Commission chairs; royals on company boards; fund heads; and sourced family ties. All of it comes from public records.

- **89 new entities and 92 new links.** All 92 are sourced; round 3 adds no unverified links. Together with round 1 the view has 135 entities and 147 links: 129 sourced and 18 unverified, all of the unverified ones from the round-1 diagrams.
- New entity types, each with its own colour and filter: Parliament (Dewan Rakyat), Senate (Dewan Negara), Cabinet and state governments, Election Commission (SPR), state funds (PKNS, MBI Selangor, KDEB Waste Management, JCorp, Qhazanah Sabah, and the Sarawak fund moved from round 1), fund managers and fund CEOs, and royals.
- **Method.** Each fact was searched for on the web. The source page was then opened, and the fact was kept only when the person, the institution and the role appeared together in its text (within about 250 characters). Each kept snippet was then read by hand. Dates are given only where the source states them. The facts and their sources are in `elite-loop-src/v2_roles.json`; `elite-loop-src/v2_merge.py` merges them into the build.
- **People in politics and on boards.** A person is highlighted (red ring, plus the "In politics and on boards" list) when they have a sourced political or Election Commission role *and* a sourced GLIC, GLC, state-fund, bank or company role. Past and present roles both count. 12 people meet this test.
- Some sources are secondary: Wikipedia profiles, and aggregators such as i3investor and Equilar. Each link names its source, so these can be swapped for primary filings before anything is printed.
- Some facts were left out because the source did not show the claimed role:
  - Tengku Zafrul's CIMB Group CEO role.
  - A PDC board seat for Chow Kon Yeow.
  - A Sarawak fund role for Abang Johari.
  - Bank Islam's current Group CEO (the sources conflict).
  - Any claim of royal lineage for people who are not royals.
- People are still never matched to ICIJ records.

### Round 4: Tuan Muda's unified master, re-checked (15 December 2026)

Tuan Muda supplied a unified master file (86 entities and 107 links) that adds three diagrams: map 4, the Perikatan Nasional leadership reshuffle of 11–12 Dec 2026; map 5, tycoons, contractors, banks and ICIJ entities; and map 6, the Malacca–Johor shadow fleet, Malaysian front companies, OFAC designations and Chinese teapot refineries. The file is kept as `elite-loop-src/master_2026-12-15.json`.

- The master labelled 49 of its new links "sourced". Each cited page was opened again; where it failed, a search was run. **21 were confirmed as written, 18 corrected, 7 downgraded to unverified, and 3 dropped.** Every verdict and its reason is in `elite-loop-src/v3_master_review.json`, merged by `elite-loop-src/v3_merge.py`.
- **Dropped:**
  - "Daim Zainuddin, Khazanah chairman": contradicted by the sources.
  - A by-name link from the ICIJ *person* record "QUEK - Leng Chan" (node 80115124) to a company: held back, and the master's reuse of that id for GuoLine was removed.
  - A link from Malaysia STS cargoes to PETRONAS that the cited OFAC release does not support.
- **Corrected:** examples include wrong roles (Tune Money "CEO" changed to main investor), a misdated SDN listing (Pioneer Tankers: Nov 2025, not Nov 2026), and OFAC co-designations that had been presented as transactions.
- **Labels:** the master's "Johor EOPL / Tompok Utara" zone was relabelled to what OFAC actually says.
- **ICIJ:** the by-name person matches for Daim Zainuddin and Quek Leng Chan were removed. Shahril Ridza (icij:12184753) and Nazir Razak (icij:68499) stay held back.
- **New types:** Tier 7 (`offshore`: ICIJ entities, vessels, sanctioned operators and teapot buyers; pink star) and `sanctions` (the OFAC node).
- **Leads:** proximity or same-address links stay unverified and are drawn as grey dashed "lead only" lines. ICIJ name matches and "same OFAC action" links are dotted gold.
- **Bursa codes from the master:** six were checked against Wikidata P7288. Opcom's code (0035) was not found there and is left off.
- **Totals now:** 173 entities and 206 links, of which 178 are sourced and 28 unverified. 17 people hold sourced roles in both politics and on boards.

### Round 5 (v4): Tuan Muda's maps 9–10 file, re-checked (15 December 2026)

Tuan Muda supplied a file with 69 new entities and 75 new links for two more diagrams: map 9, political parties, coalitions and ministers; and map 10, royal houses, state funds, Sabah and Sarawak. It is kept as `elite-loop-src/master_9-10_2026-12-15.json`. It was merged into the existing data, not used to replace it.

- All 75 links were labelled "sourced" in the file. Each cited page was opened; where it failed or did not support the claim, a search was run. **31 were confirmed as written, 34 corrected, 6 downgraded to unverified, and 4 dropped.** Every verdict and its reason is in `elite-loop-src/v4_master_review.json`, merged by `elite-loop-src/v4_merge.py`.
- **Dropped:** links from the Sultans of Selangor, Terengganu and Pahang to MBI Selangor, Terengganu Inc and Yayasan Pahang, and from the Sultan of Perak to MB Inc Perak. Nothing read ties those rulers to those funds, and PKNP in Pahang is chaired by the Menteri Besar.
- **Corrected examples:** GPS's Sarawak result is 77 of 82 seats, not 76; Berjaya's REDtone stake is 36.649% (13 Nov 2025 filing), not 40.79%; Rafizi took over Parti Bersama Malaysia, he did not found it; Amira Aisya is MUDA president, not acting president.
- **Duplicates:** the file's Perikatan Nasional, TMJ and MBI Selangor nodes were mapped to the existing `pn`, `tunku_ismail` and `mbi` nodes. No edge ids collided with earlier rounds. Two file links repeated existing links and were merged into them, with their sources added.
- **Added:** UMNO, PKR, DAP and Barisan Nasional party nodes (the file's links pointed at them but it did not define them), an SMJ Energy node, and three sourced links found while checking (Sultan Ibrahim's U Mobile stake, Tunku Aminah chairing REDtone and Berjaya Corporation).
- **Types and filters:** new `party` type (political party / coalition, #f43f5e, diamond). The existing royal nodes were restyled as `royal` (Malay Royal House, #eab308, diamond). State funds keep their existing `statefund` type (#b45309, hexagon); PDT Johor, Terengganu Inc, PETROS, MBI Kedah, PKINK and Yayasan Sabah were moved into it. One-click chips were added for royal houses, political parties and state funds. Map 9 and map 10 were added to the maps filter. Tier 7 (`offshore`, #ec4899, star) is unchanged.
- **Totals now:** 238 entities and 278 links, of which 244 are sourced and 34 unverified. 19 people hold sourced roles in both politics and on boards.

### 21 December 2026 cabinet-reshuffle patch

On 21 December 2026 the Elite Loop was updated for the cabinet reshuffle. Existing node IDs were kept (`anwar`, `amirudin`, `mbi`). Johan Mahmood Merican, Amirudin Shari, Asyraf Wajdi Dusuki and MARA were already in the graph; their map membership was extended. One node was added because the patch cited it without defining it: Saifuddin Nasution Ismail. Nine sourced links were added (`e251`–`e259`): the Finance handover to Johan Mahmood Merican, Saifuddin Nasution’s move to Rural and Regional Development and FELCRA/MARA oversight, Amirudin Shari’s Cabinet appointment, Asyraf Wajdi’s MARA resignation, UMNO’s rejection of ministerial posts, and GPS/GRS/UPKO backing after BN’s pullout. Where a cited article did not itself name the portfolio move, a second public report is listed and the gap is stated in the link note. Royal (`royal`) and party (`party`) types, colours and shapes were left unchanged. The disclaimer is unchanged: connections show documented public roles, not wrongdoing.

- **Totals now:** 239 entities and 287 links, of which 253 are sourced and 34 unverified. 20 people hold sourced roles in both politics and on boards.

### Files

- `elite_loop.json` — the Elite Loop data with source status per link.
- `elite.js` — the view.
- `elite-loop-src/build_elite_loop.py` — builds `elite_loop.json` from the diagrams and the evidence file, then merges round 3.
- `elite-loop-src/v2_roles.json` — round-3 entities and public-record facts, each with its source.
- `elite-loop-src/v2_merge.py` — merges round 3 and sets the politics-and-boards flags.
- `elite-loop-src/master_2026-12-15.json` — Tuan Muda's unified master as received.
- `elite-loop-src/v3_master_review.json` — the verdict, the source read and the reason for every master link.
- `elite-loop-src/v3_merge.py` — merges round 4.
- `elite-loop-src/master_9-10_2026-12-15.json` — Tuan Muda's maps 9–10 file as received.
- `elite-loop-src/v4_master_review.json` — the verdict, the source read and the reason for every maps 9–10 link.
- `elite-loop-src/v4_merge.py` — merges round 5.
- `elite-loop-src/muda_patch_dec21_night.json` — the 21 December 2026 cabinet-reshuffle patch as received.
- `elite-loop-src/merge_dec21_patch.py` — merges that patch, resolving ID aliases onto existing nodes.
