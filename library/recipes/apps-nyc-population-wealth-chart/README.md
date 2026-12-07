# Recipe: NYC Population vs. Estimated Wealth chart

Public page: https://mudagogo2021-beep.github.io/tuanmuda/nyc-chart/
Source in this repo: `nyc-chart/index.html` (single-file HTML + JavaScript + SVG), `nyc-chart/preview.png` (3080x1920 PNG).

## Build
- Muda's single-file chart, `nyc_population_wealth.html`, was published unchanged as `nyc-chart/index.html` in commit 3cac4f0 (6 Dec 2026, 5:16 PM ET). The PNG `nyc_chart.png` was published as `nyc-chart/preview.png`. Both published files are byte-identical to the sources in `/workspace/nyc-chart/`.
- No build step: open the HTML file. It draws an alluvial/Sankey-style chart in SVG with controls for orientation (landscape/portrait), birthplace labels, pillar labels, borough mix, reset focus, Copy/Save SVG and a full-resolution PNG export (3000x1680).
- Muda chose to publish the chart as-is, without the corrections suggested in the 6 Dec 2026 fact-check (`/workspace/nyc-chart/factcheck.md`, local only).

## Data shown (as labelled on the chart)
- Columns: 1980 population, 2024 population, birthplace (each thread split: Born in NY / Out of State / PR / Foreign born), income, net wealth, pillars (equities, real estate, pensions, private business, other net), and borough (5 NYC boroughs).
- Groups: Non-Jewish White, White Jewish, Non-White Jewish, Hispanic, Black, Chinese, Indian, Other Asian, Other.
- Chart headline (verbatim): "Non-Jewish White (21%) & Jewish (12%, split by race) hold ~70% of NYC wealth".

## Sources named in the chart footer (verbatim)
"Sources: ACS 2024 1-year NYC counties (B03002, C02015, B06004, B19025); Fed DFA 2025 Q2; 1980 NY Census; UJA-Federation of NY & Pew (cross-race Jewish residuals). Solid = published; hatched = estimated."

The wealth column is hatched, i.e. labelled estimated on the chart itself.
