#!/usr/bin/env bash
# Downloads every ABS table used by build_sydney_abs.py (no other data source is used).
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p raw
B='https://data.api.abs.gov.au/rest/data/ABS'
REG='1GSYD+102+115+116+117+118+119+120+121+122+123+124+125+126+127+128'   # Greater Sydney GCCSA + its 15 SA4s
curl -sf -m 120 -o raw/G01.csv "$B,C21_G01_SA2,1.0.0/3..$REG..1?format=csvfilewithlabels"        # G01 selected person characteristics (persons)
curl -sf -m 120 -o raw/G02.csv "$B,C21_G02_SA2,1.0.0/.1GSYD.GCCSA.1?format=csvfilewithlabels"   # G02 medians
curl -sf -m 120 -o raw/G08.csv "$B,C21_G08_SA2,1.0.0/..1GSYD.GCCSA.1?format=csvfilewithlabels"  # G08 ancestry x parents' birthplace
curl -sf -m 120 -o raw/G09.csv "$B,C21_G09_SA2,1.0.0/3.._T.$REG..1?format=csvfilewithlabels"    # G09 country of birth (persons, all ages)
curl -sf -m 120 -o raw/ERP_GCCSA.csv "$B,ABS_ANNUAL_ERP_ASGS2021,1.2.0/ERP.GCCSA.1GSYD.A?format=csvfilewithlabels&startPeriod=2021"
curl -sfL -m 120 -A 'Mozilla/5.0' -o raw/abs_50yrs.html https://www.abs.gov.au/articles/50-years-capital-city-population-change
curl -sf -m 120 -o raw/G08_SA4.csv "$B,C21_G08_SA2,1.0.0/._T.$REG..1?format=csvfilewithlabels"  # G08 ancestry total by SA4 + GCCSA (SA4 rows published by ABS in the SA2+ dataflow)
echo done
