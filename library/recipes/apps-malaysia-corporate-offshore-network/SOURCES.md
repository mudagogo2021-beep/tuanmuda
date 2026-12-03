# Nominee graph data sources

Fetched and compiled 2 December 2026, America/New_York.

This page is a public-interest research tool by Tuan Muda (@youngsirmuda). It is not an official Bursa Malaysia or SSM product.

## Compiled files published with this tool

- `nominee_icij_graph.json` — combined Bursa Malaysia (matched issuers) + ICIJ Malaysia/Labuan network. 7,623 nodes and 33,520 edges.
- `bursa_icij_matches.json` — reviewed name-match pairs (exact / fuzzy): 52 exact and 2 high-confidence fuzzy pairs, covering 33 listed issuers.

The graph draws those 33 matched issuers inside the wider ICIJ Malaysia and Labuan network. It does not draw every one of the 823 roster issuers.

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
- Zip: https://offshoreleaks-data.icij.org/offshoreleaks/csv/full-oldb.LATEST.zip
- Export generated: 26 November 2026
- Downloaded: 2 December 2026, 9:21 PM ET
- License: Open Database License (ODbL); contents CC BY-SA. Cite the International Consortium of Investigative Journalists (ICIJ).

## Name matching

Normalized exact names and high-similarity fuzzy names (ratio ≥ 0.88) with token and length guards. Obvious false positives (personal names, generic phrases, short acronyms with no Malaysia link) were dropped after manual review. A remaining name match is a public-record lead to verify, **not** proof of wrongdoing, identity, control, or nominee status.

`offshore_link_score` / `link_score` is a transparent ICIJ-connection indicator (exact matches, fuzzy matches, neighbour count). It is **not** an SSM nominee-risk score.

## SSM (not included)

SSM profiles remain paid (e-Info / MYDATA-SSM / Companies Data). Private SSM company filings are not in the published graph. The viewer can load a local SSM or ICIJ JSON file in the browser. That file is not uploaded.
