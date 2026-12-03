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
