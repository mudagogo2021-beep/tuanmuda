# Share of Malaysian household income by ethnic group

A district-level formula for each group’s share of total *citizen* household gross income in 2024. GDP is not published by ethnicity. After calibration, Bumiputera, Chinese, Indian and Others match official HIES 2024 national household counts and mean incomes exactly. The new result is the Malay / other-Bumiputera split inside the official Bumiputera total.

## Plain language

For every district, multiply that group’s households by that group’s estimated mean monthly income. Add up the districts, then multiply by 12 for an annual total.

1. **Households.** Start from DOSM’s 2025 district *citizen* population by ethnicity (the first year the six new 2024 districts — Membakut, Gedong, Lingga, Pantu, Sebuyau, Siburan — are published separately). Convert people to households with official 2024 average household sizes: Bumiputera 3.9 (used for both Malay and other Bumiputera), Chinese 3.0, Indian 3.4, Others 3.6. Then repeatedly scale (iterative proportional fitting) until two things are true at once: each state’s households match HIES 2024 Table 1.2, and the four official ethnic totals match Table 1.1. Malay and other Bumiputera are scaled together so they add to the official 5,499,800 Bumiputera households.

2. **Mean income.** Take the district all-household mean (OpenDOSM HIES 2024; Perlis, Kuala Lumpur, Labuan and Putrajaya use the state mean). Multiply by a *state* ratio: that group’s state mean ÷ the state all-household mean.
   - Chinese and Indian means come from each state’s Table 1.5. Sabah and Sarawak publish only a non-Bumiputera mean, which is used for both. Kelantan, Terengganu and Labuan do not publish an Indian mean; the national Indian mean is used in the ratio.
   - Malay, on the Peninsula, KL and Putrajaya, uses the same decomposition as the Malay map, applied to *means*: \(\widehat{Y}^{\text{Malay}}_{s}=[Y^{\text{Bumi}}_{s}-(1-m_{s})Y^{\text{Other}}_{s}]/m_{s}\). \(m_{s}\) is the 2025 Malay share of Bumiputera citizens in that state. \(Y^{\text{Other}}_{s}\) is the state’s rural all-household mean (KL and Putrajaya: the national rural Bumiputera mean, RM5,620). In Sabah, Sarawak and Labuan the decomposition is unstable, so the Malay ratio is the Bumiputera ratio.
   - Other Bumiputera use the rural all-household mean on the Peninsula and the Bumiputera mean in East Malaysia. Others (the residual official group) use the national Others mean in the ratio.

3. **Calibration and share.** Monthly income is \(\sum_d H_{g,d}\,Y_{g,d}\). Scale Malay and other-Bumiputera incomes by one common factor so they add to official Bumiputera income (5,499,800 × RM8,220). Scale Chinese, Indian and Others to their official income. Annual income = monthly × 12. Share = group annual ÷ national annual (8,212,700 × RM9,155 × 12 = RM902.25 billion).

The map figures RM8,886 (Chinese) and RM7,170 (modelled Peninsular Malay) are *medians*. Shares have to use means, because means can be added up and medians cannot.

## Formula

Households, before raking:

\[
H^{\mathrm{raw}}_{g,d}=\frac{P_{g,d}}{s_{g}}
\]

where \(P_{g,d}\) is citizen population and \(s_{g}\) is average household size. Raking (IPF) produces \(H_{g,d}\) such that

\[
\sum_{d\in s}H_{g,d}=H_{s},\qquad
\sum_{d}H_{\text{Chinese},d}=H^{\ast}_{\text{Chinese}}
\]

and likewise for Indians and Others, and

\[
\sum_{d}\bigl(H_{\text{Malay},d}+H_{\text{other Bumi},d}\bigr)=H^{\ast}_{\text{Bumiputera}}.
\]

District group mean:

\[
Y_{g,d}=Y_{d}\cdot\frac{\bar Y_{g,s(d)}}{\bar Y_{s(d)}}
\]

with \(\bar Y_{\text{Malay},s}\) the implied mean above on the Peninsula. Uncalibrated income \(I^{\mathrm{raw}}_{g}=\sum_{d}H_{g,d}Y_{g,d}\) is then scaled:

\[
I_{g}=\lambda_{g}\,I^{\mathrm{raw}}_{g},\qquad
\lambda_{\text{Malay}}=\lambda_{\text{other Bumi}}=\frac{H^{\ast}_{\text{Bumi}}\,\bar Y^{\ast}_{\text{Bumi}}}{I^{\mathrm{raw}}_{\text{Malay}}+I^{\mathrm{raw}}_{\text{other Bumi}}}
\]

and \(\lambda_{g}=H^{\ast}_{g}\bar Y^{\ast}_{g}/I^{\mathrm{raw}}_{g}\) for Chinese, Indian and Others. Then

\[
\text{Annual}_{g}=12\,I_{g},\qquad
\text{Share}_{g}=\frac{I_{g}}{H^{\ast}_{\text{MY}}\bar Y^{\ast}_{\text{MY}}}.
\]

## Results, 2024

| Group | Households | Share of households | Mean monthly income | Annual income | Share of citizen household income |
|---|---:|---:|---:|---:|---:|
| Malay (estimate) | 4,586,800 | 55.8% | RM8,637 | RM475.4 billion | **52.7%** |
| Other Bumiputera (estimate) | 913,000 | 11.1% | RM6,125 | RM67.1 billion | **7.4%** |
| Chinese (official) | 2,036,900 | 24.8% | RM11,494 | RM280.9 billion | **31.1%** |
| Indians (official) | 652,300 | 7.9% | RM9,841 | RM77.0 billion | **8.5%** |
| Others (official) | 23,700 | 0.3% | RM6,310 | RM1.8 billion | **0.2%** |
| Bumiputera (official) | 5,499,800 | 67.0% | RM8,220 | RM542.5 billion | **60.1%** |
| Malaysia (citizens) | 8,212,700 | 100% | RM9,155 | RM902.2 billion | 100% |

Chinese, Indian, Others and Bumiputera *totals* are official. Only the Malay / other-Bumiputera split is an estimate.

## How this differs from the earlier 52% / 31%

The earlier 52.0% Malay figure was a *state-level* estimate (state implied means × households allocated by state population shares). This version uses district means and district household counts, then the same official calibration.

- **Chinese is unchanged at 31.1%.** That is the official HIES total (households × mean). The district model is used only to *check* it: before the income rake, the bottom-up Chinese share was 32.3% (rake factor 0.963). After calibration it is exactly 31.1%.
- **Malay moves from 52.0% to 52.7%** (mean RM8,637 rather than RM8,558; 4.59 million households rather than 4.57 million). Most of the change is that Malay households are not spread evenly inside each state, so weighting by district means picks up a slightly higher average.

## Sensitivity

| Assumption | Malay share |
|---|---:|
| Preferred: 2025 district population, means decomposition, then Bumi income rake | 52.7% |
| Before the income rake (households already raked) | 51.4% |
| Same formula, Census 2020 population for the 160 older districts | 52.4% |
| Malay mean set equal to the Bumiputera mean in every state (no decomposition) | 52.4% |
| Earlier state-level estimate | 52.0% |

A reasonable range for the Malay share is about **52–53%**. The official Chinese share is **31.1%**.

## Remaining uncertainty

- DOSM does not publish Malay-only household counts or Malay-only mean income. The split inside Bumiputera is modelled.
- Household size is not published for Malay vs other Bumiputera, so both use 3.9. Census/estimate *population* shares stand in for unpublished household-head shares, then raking aligns the totals.
- The rural all-household mean is only a proxy for other Bumiputera on the Peninsula. In East Malaysia a Malay mean cannot be identified from the Bumiputera average (Malays are 10–33% of Bumiputera there). Those states are 211,000 of the 4.59 million estimated Malay households in the earlier state-level work; they do not move the national share much.
- Population geography is 2025 so that the six new districts can be split; income is 2024. Ethnic shares are used only to *distribute* households, which are then raked to 2024 HIES controls.
- HIES “Others” (23,700 households) is much smaller than other-citizen population would imply. The rake brings that group down to the official count.
- Income statistics cover the 8.2 million *citizen* households, not the 8.7 million households in the country.
- For scale only, RM902.2 billion is 46.7% of 2024 GDP at current prices (RM1,932.3 billion). That is not an ethnic share of GDP. Malay household income is about RM475 billion (24.6% of GDP) and Chinese about RM281 billion (14.5% of GDP) on that same loose comparison.


## Singapore, and Malaysia + Singapore combined

Singapore is included with official SingStat figures, not a district model. There is no Bumiputera split: Singapore Malay maps to Malay, Chinese to Chinese, Indian to Indian, and Others to Others.

**Measure.** Mean monthly *household market income* among all resident households, by ethnic group of the household reference person, from SingStat *General Household Survey 2025* (2025 data are preliminary). Market income is income from employment (including employer CPF) plus non-employment sources (investments, rental, regular CPF and insurance payouts, etc.), *before* government transfers and taxes. Household counts are all resident households (the household reference person is a Singapore citizen or permanent resident): 1,487,100 in total.

This is the closest published *mean* to Malaysia’s HIES gross household income, and it covers all resident households, not only those with a worker. It is still not the same concept.

**Conversion.** \(I_{g}^{\mathrm{RM}} = 12 \times H_{g}^{\mathrm{SG}} \times \bar{Y}_{g}^{\mathrm{SGD}} \times 3.1888\), where 3.1888 is Bank Negara Malaysia’s middle rate for S$1 in RM on 20 November 2026, the same rate as the maps.

**Concept differences (these shares are not strictly comparable with Malaysia).**

- Singapore is 2025 market income before transfers and taxes; Malaysia is 2024 gross income *including* current transfers received.
- Singapore covers *resident* households (citizen or PR head); Malaysia covers *citizen* households only.
- Ethnic group is the household reference person (Singapore) or the head of household (Malaysia).
- “Others” is not the same residual in the two countries. Singapore has no other-Bumiputera category.

The maps used interpolated *median employment income* among employed households (Malay ≈ S$8,506, Chinese ≈ S$12,506, from table C020089). This share table uses official *mean market income for all resident households*, which can be added up.

### Singapore only (GHS 2025)

| Group | Households | Share of households | Mean monthly | Mean in RM | Annual (RM) | Share of Singapore household income |
|---|---:|---:|---:|---:|---:|---:|
| Chinese | 1,143,200 | 76.9% | S$16,731 | RM53,352 | RM731.9 billion | **79.6%** |
| Malay | 168,900 | 11.4% | S$10,026 | RM31,971 | RM64.8 billion | **7.0%** |
| Indian | 131,700 | 8.9% | S$16,714 | RM53,298 | RM84.2 billion | **9.2%** |
| Others | 43,200 | 2.9% | S$23,297 | RM74,289 | RM38.5 billion | **4.2%** |
| Singapore | 1,487,100 | 100% | S$16,159 | RM51,528 | RM919.5 billion | 100% |

Means and household counts are official. The Others mean is from the Key Indicators table (it is not shown in Table 6.1). Group totals sum to the published Singapore total within 0.01% (published figures are rounded). Medians, for reference only: Chinese S$12,969, Malay S$8,581, Indian S$13,382, all S$12,446.

### Malaysia + Singapore combined

The combined denominator is official Malaysia household income (8,212,700 × RM9,155 × 12 = RM902.25 billion) plus official Singapore market income converted at the same FX rate (1,487,100 × S$16,159 × 12 × 3.1888 = RM919.52 billion), a total of **RM1,821.8 billion**. Singapore is 15.3% of the combined households and, once converted into ringgit, 50.5% of the combined income, because its mean (RM51,528) is much higher than Malaysia’s (RM9,155). Combined means are a household-weighted mix of the two different income concepts.

| Group | Households | Share of households | Mean monthly (blended RM) | Annual (RM) | Combined share | Malaysia-only share |
|---|---:|---:|---:|---:|---:|---:|
| Malay | 4,755,700 | 49.0% | RM9,466 | RM540.2 billion | **29.7%** | 52.7% |
| Other Bumiputera | 913,000 | 9.4% | RM6,125 | RM67.1 billion | **3.7%** | 7.4% |
| Chinese | 3,180,100 | 32.8% | RM26,541 | RM1,012.9 billion | **55.6%** | 31.1% |
| Indian | 784,000 | 8.1% | RM17,141 | RM161.3 billion | **8.9%** | 8.5% |
| Others | 66,900 | 0.7% | RM50,207 | RM40.3 billion | **2.2%** | 0.2% |
| Malaysia + Singapore | 9,699,800 | 100% | RM15,651 | RM1,821.8 billion | 100% | — |

The jump in the Chinese share, from 31.1% in Malaysia to 55.6% combined, is almost entirely Singapore: Chinese households are 76.9% of Singapore households and 79.6% of Singapore household income, and Singapore’s converted income is about as large as Malaysia’s entire citizen household income.

## Sources

- DOSM, *Household Income Survey Report 2024*, Tables 1.1 and 6.1 (households), 1.2 (households by state), 2.10 and 6.3 (means), 6.2 (household size). Highlights: https://www.dosm.gov.my/uploads/release-content/file_20260312101343.pdf
- OpenDOSM `hh_income_district` and `hh_income_state`, 2024 means: https://storage.dosm.gov.my/hies/hh_income_district.parquet
- HIES 2024 state reports, Table 1.5, for Bumiputera, Chinese, Indian (or non-Bumiputera) and rural means.
- DOSM district population by ethnicity, 2025 (and 2020 for the sensitivity), same series as `/workspace/chinese_pop/population_district.parquet` and `dist2020.pkl`.
- SingStat, *General Household Survey 2025* (June 2026; 2025 income data preliminary), Key Indicators of the Resident Households (pp. viii–ix) for household counts and average/median market income by ethnic group, including Others; Table 6.1 (p. 45) for average and median market income (Total, Chinese, Malays, Indians). Publication page: https://www.singstat.gov.sg/publications/cop/ghs2025
- SingStat Table Builder C020089, “Resident Households by Monthly Household Employment Income and Ethnic Group of Household Reference Person” (same household counts; employment-income *bands*, used on the maps for medians, not for these shares): https://tablebuilder.singstat.gov.sg/table/CT/C020089
- Bank Negara Malaysia middle rate, 20 November 2026: S$1 = RM3.1888 (same rate as the maps; `data/bnm_sgd.json`).

- GDP: OpenDOSM annual nominal GDP, https://storage.dosm.gov.my/gdp/gdp_gni_annual_nominal.csv (2024 = RM1,932,291 million).

## Files

- `build_ethnic_income_share_bottomup_v1.py` — this calculation
- `ethnic_income_share_bottomup_2024.csv` — national table
- `ethnic_income_share_bottomup_district_2024.csv` — 166 districts
- `ethnic_income_share_state_ratios_2024.csv` — state means and ratios
- `ethnic_income_share_bottomup_rake_diagnostics_2024.csv` — pre- and post-income-rake shares
- `ethnic_income_share_mysg_2024_2025.csv` — Singapore-only, Malaysia-only and combined tables

---

## Chinese household income by B40, M40, T20 and finer tiers (T20/T10/T5/T1, M40, B20/B10/B5/B1), 2024

Data research for Muda’s question: segment Chinese household income in Malaysia into B40, M40 and T20, then map where Chinese households sit in T20/T10/T5/T1 and in M40 plus B20/B10/B5/B1. No graphic in this step, and nothing is posted.

Two different uses of “B40/M40/T20” appear in DOSM and must not be mixed up:

1. **National (or state) scale** — a household is B40 if its income is below the *Malaysia* (or *that state’s*) 40th percentile. This is the policy-relevant question: “how many Chinese households are in Malaysia’s B40?” and, for the maps, “how many are in *this region’s* T20?”
2. **Own-group scale** — DOSM also publishes the bottom 40 / middle 40 / top 20 *of Chinese households themselves*, using Chinese-only cut-offs (Technical Notes Table 4). Those slices are 40/40/20 of Chinese households *by definition*. Table 4.1’s Chinese D1–D4 / D5–D8 / D9–D10 medians and means are official, but they are not “Chinese households inside the national B40.”

A further naming clash: DOSM’s older “T1/T2” labels mean deciles D9 and D10 (the two halves of T20). In this work **T1 means the top 1%**, T5 the top 5%, T10 the top 10%, T20 the top 20%, and likewise B1/B5/B10/B20 for the bottom tail. These nested tiers overlap (T1 ⊂ T5 ⊂ T10 ⊂ T20). M40 is the exclusive middle 40% (P40 to P80).

**Region-adjusted thresholds are the main scale for the maps.** National-scale counts are kept in the same district file as `nat_` columns so both can be compared. Singapore uses its own national distribution, never Malaysia’s cut-offs.

### Official national thresholds (citizen households, monthly gross income, HIES 2024)

| Tier | Cut-off | Source | Status |
|---|---|---|---|
| B1 (bottom 1%) | < RM1,556 | OpenDOSM `hies_malaysia_percentile`, 2024, P1 maximum | official |
| B5 (bottom 5%) | < RM2,298 | OpenDOSM P5 max; equals Table 4.11 D1 “median” | official |
| B10 (bottom 10%) | < RM2,889 | OpenDOSM P10 max | official |
| B20 (bottom 20%) | < RM3,815 | OpenDOSM P20 max | official |
| B40 (bottom 40%) | < RM5,860 | Technical Notes Table 3. Bernama/DOSM briefings also say “up to RM5,859”. OpenDOSM P40 max is RM5,858 | official |
| M40 | RM5,860 – RM12,679 | Technical Notes Table 3 | official |
| T20 (top 20%) | ≥ RM12,680 | Technical Notes Table 3. 1,642,300 households (Table 4.2) | official |
| T10 (top 10%) | ≥ RM16,517 | OpenDOSM P91 min (P90 max = RM16,516) | official |
| T5 (top 5%) | ≥ RM21,425 | OpenDOSM P95 max; equals Table 4.11 D10 “median” | official |
| T1 (top 1%) | ≥ RM40,195 | OpenDOSM P100 min (P99 max = RM40,194) | official |

B40, M40 and T20 each have **3,285,200 / 3,285,200 / 1,642,300** citizen households (Table 4.2). Official all-household means and medians inside the national groups (Table 4.1, Malaysia column, which uses the national cut-offs): D1–D4 median RM3,815 mean RM3,814; D5–D8 median RM8,599 mean RM8,744; D9–D10 median RM16,517 mean RM20,662. Income *shares* (press slides / findings): B40 16.7%, M40 38.2%, T20 45.1% in 2024.

Official national *decile-band* upper bounds (DOSM’s B1–B4, M1–M4, and DOSM-T1 = D9), from OpenDOSM 2024 percentile maxima: B1 RM2,889; B2 RM3,815; B3 RM4,841; B4 RM5,858; M1 RM7,017; M2 RM8,599; M3 RM10,284; M4 RM12,681; DOSM-T1 (D9) RM16,516; DOSM-T2 above that. These are documented in `tier_thresholds_national_state_sg_2024.csv`. They are not the same as Muda’s T1 (top 1%).

Urban / rural national cut-offs (Technical Notes Table 3): urban B40 < RM6,780, T20 ≥ RM13,630; rural B40 < RM3,880, T20 ≥ RM7,680.

### Official state B40 / T20 thresholds (Technical Notes Table 5) — region scale

These are the primary region-adjusted cut-offs. Table 4.3 and 4.12 use *each state’s own* decile thresholds (explicit note on those tables).

| State | B40 (D1–D4) | M40 (D5–D8) | T20 (D9–D10) | Official P5 (Table 4.12 D1) | Official P95 (Table 4.12 D10) = state T5 | State median | State mean |
|---|---:|---|---:|---:|---:|---:|---:|
| Malaysia | < 5,860 | 5,860–12,679 | ≥ 12,680 | 2,298 | 21,425 | 7,017 | 9,155 |
| Johor | < 6,570 | 6,570–13,559 | ≥ 13,560 | 2,833 | 21,191 | 7,712 | 9,484 |
| Kedah | < 3,940 | 3,940–7,819 | ≥ 7,820 | 1,733 | 12,996 | 4,895 | 5,793 |
| Kelantan | < 3,520 | 3,520–6,999 | ≥ 7,000 | 1,629 | 13,045 | 4,083 | 5,265 |
| Melaka | < 5,920 | 5,920–11,559 | ≥ 11,560 | 3,043 | 19,266 | 6,891 | 8,686 |
| Negeri Sembilan | < 4,690 | 4,690–9,979 | ≥ 9,980 | 2,189 | 17,248 | 5,591 | 7,305 |
| Pahang | < 4,330 | 4,330–8,089 | ≥ 8,090 | 2,369 | 14,232 | 4,975 | 6,066 |
| Pulau Pinang | < 6,370 | 6,370–12,679 | ≥ 12,680 | 2,440 | 20,759 | 7,386 | 9,152 |
| Perak | < 3,970 | 3,970–8,219 | ≥ 8,220 | 2,065 | 15,395 | 4,687 | 6,173 |
| Perlis | < 4,280 | 4,280–8,009 | ≥ 8,010 | 1,886 | 14,452 | 4,950 | 5,996 |
| Selangor | < 9,570 | 9,570–16,039 | ≥ 16,040 | 4,567 | 28,901 | 10,726 | 13,296 |
| Terengganu | < 5,880 | 5,880–9,789 | ≥ 9,790 | 2,971 | 16,960 | 6,627 | 7,627 |
| Sabah | < 4,120 | 4,120–9,159 | ≥ 9,160 | 1,764 | 16,115 | 4,890 | 6,498 |
| Sarawak | < 4,670 | 4,670–9,709 | ≥ 9,710 | 2,008 | 16,442 | 5,504 | 6,947 |
| W.P. Kuala Lumpur | < 9,630 | 9,630–17,029 | ≥ 17,030 | 3,950 | 31,816 | 10,802 | 13,985 |
| W.P. Labuan | < 6,320 | 6,320–11,629 | ≥ 11,630 | 2,504 | 17,923 | 7,383 | 8,555 |
| W.P. Putrajaya | < 9,620 | 9,620–19,029 | ≥ 19,030 | 4,752 | 30,018 | 10,769 | 13,846 |

Table 4.12’s decile “medians” match OpenDOSM percentile *maxima* nationally (D1 = P5, D2 = P15, …, D10 = P95), so the state D1 and D10 figures are treated as official state P5 (B5 cut-off) and P95 (T5 cut-off).

**Finer state cut-offs that DOSM does not publish** (P1, P10, P20, P90, P99) are estimated and labelled as such in `tier_thresholds_national_state_sg_2024.csv`:

- P10: log-linear interpolation of official state P5 and P15 (Table 4.12).
- P20: log-linear interpolation of official state P15 and P25.
- P90: log-linear interpolation of official state P85 and P95.
- P99 (state T1): official state P95 × the national official P99/P95 ratio (40,195 / 21,425). Plain log-linear extrapolation of P85–P95 would understate the top tail badly (nationally it would give ≈ RM25,300 against the official RM40,195).
- P1 (state B1): official state P5 × the national official P1/P5 ratio (1,556 / 2,298).

### Official own-group Chinese B40 / M40 / T20 (not the national lines)

Technical Notes Table 4, gross income, 2024:

| Group | Own B40 | Own M40 | Own T20 |
|---|---|---|---|
| Bumiputera | < 5,480 | 5,480–11,249 | ≥ 11,250 |
| Chinese | < 7,200 | 7,200–15,649 | ≥ 15,650 |
| Indian | < 6,610 | 6,610–13,299 | ≥ 13,300 |
| Others | < 4,150 | 4,150–8,799 | ≥ 8,800 |

Table 4.1 (official means and medians of *that group’s own* D1–D4 / D5–D8 / D9–D10):

| Group | All median | All mean | Own B40 median / mean | Own M40 median / mean | Own T20 median / mean |
|---|---:|---:|---:|---:|---:|
| Chinese | 8,886 | 11,494 | 4,395 / 4,431 | 10,544 / 10,885 | 21,365 / 26,845 |
| Bumiputera | 6,559 | 8,220 | 3,651 / 3,631 | 7,833 / 8,005 | 14,598 / 17,829 |
| Indian | 7,934 | 9,841 | 4,255 / 4,215 | 9,293 / 9,539 | 17,289 / 21,702 |
| Malaysia | 7,017 | 9,155 | 3,815 / 3,814 | 8,599 / 8,744 | 16,517 / 20,662 |

Household shares on this scale are 40 / 40 / 20 of each group by construction. File: `chinese_own_group_b40_m40_t20_official_2024.csv`.

### Gap: DOSM does not publish ethnicity × *national* B40/M40/T20

There is no HIES 2024 table of the percentage of Chinese (or Bumiputera, or Indian) households that fall into Malaysia’s national B40, M40 or T20, nor of Chinese mean/median *inside* the national groups, nor of the Chinese share of each national tier’s households. OpenDOSM has no ethnic × household-group dataset. Table 4.2 is by *state*, not ethnicity. Table 6.4 and 6.5 are own-group means and income shares (1970–2024), not national-scale headcounts.

The figures below for “share of Chinese households in the national B40/M40/T20” are therefore **estimates**, built from official Table 2.13 (percentage of households and income share by RM1,000 income class × ethnicity).

### National-scale estimate (preferred Malaysia-wide headline)

**Method.** Table 2.13 gives, for each ethnic group, the share of households (and of income) in classes such as RM5,000–5,999 and RM12,000–12,999. A nationally calibrated split of the two boundary classes is used so that the all-household column of Table 2.13 hits the official 40 / 40 / 20 and the official P20 / P10 / P5 / P1 exactly. The same split fractions are then applied to each ethnic group. Above RM15,000 (an open class: 22.0% of Chinese households and 49.3% of Chinese income), a Pareto tail is fitted to that official household share and the implied mean in the class (Chinese mean in the 15,000+ class = RM11,494 × 0.493 / 0.220 = RM25,756; α = 2.395). Medians inside the national tiers are **n/a** (class data give means, not medians).

Households: Chinese 2,036,900; Bumiputera 5,499,800; Indian 652,300; Malaysia 8,212,700 (Tables 1.1 and 2.13).

**Share of each group’s households in the *national* tiers (estimate):**

| Group | B40 | M40 | T20 | T10 | T5 | T1 | B20 | B10 | B5 | B1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Chinese | **30.6%** | **38.4%** | **30.9%** | 17.5% | 9.4% | 2.1% | 15.6% | 8.0% | 3.9% | 0.8% |
| Bumiputera | 43.9% | 40.4% | 15.8% | 7.2% | 3.5% | 0.6% | 21.9% | 10.8% | 5.5% | 1.1% |
| Indian | 34.1% | 42.8% | 23.1% | 11.1% | 5.8% | 1.2% | 16.5% | 8.3% | 3.7% | 0.6% |

**Chinese household counts and Chinese share of each national tier (estimate):**

| Tier | Chinese households | % of Chinese households | % of all households in that national tier | Estimated mean monthly income of those Chinese households |
|---|---:|---:|---:|---:|
| B40 | 624,000 | 30.6% | 19.0% of Malaysia’s B40 | RM3,800 |
| M40 | 783,000 | 38.4% | 23.8% of Malaysia’s M40 | RM8,964 |
| T20 | 630,000 | 30.9% | 38.4% of Malaysia’s T20 | RM22,357 |
| T10 | 356,000 | 17.5% | 43.3% of Malaysia’s T10 | n/a (open tail) |
| T5 | 191,000 | 9.4% | 46.5% of Malaysia’s T5 | n/a |
| T1 | 42,000 | 2.1% | 51.5% of Malaysia’s T1 | n/a |
| B20 | 317,000 | 15.6% | 19.3% of Malaysia’s B20 | n/a |
| B10 | 163,000 | 8.0% | 19.9% of Malaysia’s B10 | n/a |
| B5 | 80,000 | 3.9% | 19.5% of Malaysia’s B5 | n/a |
| B1 | 16,000 | 0.8% | 19.0% of Malaysia’s B1 | n/a |

Chinese households are 24.8% of citizen households, 19.0% of the national B40, and 38.4% of the national T20. File: `chinese_b40_m40_t20_2024.csv`.

A simple lognormal fitted only to the official Chinese mean RM11,494 and median RM8,886 (σ = 0.717) gives a national B40 share of about 28% and a T20 share of about 31%, close to the Table 2.13 figures; Table 2.13 is preferred because it uses the published income-class distribution.

### Region-adjusted (state-scale) — main map scale

Each Chinese household is classed against **its own state’s** distribution, not Malaysia’s. A Chinese household in Kelantan earning RM8,000 is in Kelantan’s T20 (≥ RM7,000) but in Malaysia’s M40. A Chinese household in Petaling earning RM14,000 is in Selangor’s M40 (Selangor T20 starts at RM16,040) but in Malaysia’s T20.

District Chinese household counts and means come from the raked bottom-up file already documented above (`ethnic_income_share_bottomup_district_2024.csv`; 166 districts, Chinese households sum to the official 2,036,900, means rake to RM11,494). The *within-district* distribution is a lognormal whose variance is the official national Chinese log-variance (from mean and median) minus the between-district variance of those raked means: σ_within = 0.612. National-scale (`nat_`) and state-scale (`st_`) counts are both in `chinese_income_tier_district_2024.csv`. The `st_` columns are the ones to map.

District national-scale counts will **not** add exactly to the Table 2.13 headline (the mixture is close: T20 31.8% vs 30.9%; B40 is a little lighter, 27.6% vs 30.6%, because a lognormal is thinner on the left than Table 2.13). The Table 2.13 column remains the preferred Malaysia-wide estimate. The district file is for geography.

**Sum of region-adjusted Chinese households across all states (district-model estimate):**

| Tier | Chinese households | % of Chinese households | How to read it |
|---|---:|---:|---|
| State B40 | 641,000 | 31.4% | Below *their own state’s* official B40 line |
| State M40 | 792,000 | 38.9% | Between that state’s official B40 and T20 lines |
| State T20 | 604,000 | 29.7% | At or above their own state’s official T20 line |
| State T10 | 294,000 | 14.4% | Estimated state P90 (interpolated) |
| State T5 | 165,000 | 8.1% | Official state P95 (Table 4.12 D10) |
| State T1 | 17,000 | 0.8% | Estimated state P99 (P95 × national tail ratio) |
| State B20 | 313,000 | 15.3% | Estimated state P20 |
| State B10 | 148,000 | 7.3% | Estimated state P10 |
| State B5 | 87,000 | 4.3% | Official state P5 (Table 4.12 D1) |
| State B1 | 21,000 | 1.0% | Estimated state P1 |

Chinese households are a little over-represented in their own state’s T20 (29.7% against a 20% baseline) because, in most states, the official Chinese mean sits above the all-household mean. The opposite happens in Pahang (Chinese median RM4,606 vs state median RM4,975): only 19.4% of Pahang Chinese households are in Pahang’s T20. Selangor, where the T20 line is RM16,040, still has 37.4% of its Chinese households above that line (Chinese mean RM16,233). Sabah’s 43% state-T20 figure uses the official *non-Bumiputera* mean/median as a proxy — Chinese-only income is not published for Sabah or Sarawak, and that cell should be labelled as a proxy. State roll-up: `chinese_income_tier_state_2024.csv`.

### Singapore (own national distribution, GHS 2025 preliminary)

Singapore is never classed on Malaysia’s ringgit cut-offs. The income concept is also different: monthly *household market income* among resident households, before transfers and taxes, 2025 preliminary (see the Singapore section above). FX for ringgit display only: BNM middle rate S$1 = RM3.1888 on 20 November 2026.

Official all-household market-income percentiles, SingStat Table Builder **C030012**, 2025 preliminary:

| | B10 (P10) | B20 (P20) | B40 (P40) | Median (P50) | T20 (P80) | T10 (P90) |
|---|---:|---:|---:|---:|---:|---:|
| S$ a month | 1,928 | 4,329 | 9,662 | 12,446 | 24,673 | 33,616 |

SingStat does **not** publish P1, P5, P95 or P99, and does **not** publish percentiles by ethnic group. T5, T1, B5 and B1 cut-offs are therefore estimated by log-linear extrapolation of the official decile points, and Chinese shares are estimated by taking the official all-household percentile curve and scaling it by the Chinese median (S$12,969) ÷ the all-household median (S$12,446). Official Chinese mean S$16,731 (Table 6.1 / Key Indicators). Planning-area *market-income* percentiles are n/a (the existing planning-area file uses employment-income bands, a different concept).

**Estimated share of Singapore Chinese resident households in Singapore’s own tiers:**

| | B40 | M40 | T20 | T10 | T5* | T1* | B20 | B10 | B5* | B1* |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| % of SG Chinese hh | 38.8% | 39.5% | 21.7% | 11.3% | 6.3% | 2.3% | 19.5% | 9.5% | 4.5% | 1.0% |
| Households | 444,000 | 451,000 | 248,000 | 130,000 | 72,000 | 27,000 | 223,000 | 109,000 | 51,000 | 11,000 |

\*T5, T1, B5 and B1 use estimated cut-offs. File: `chinese_income_tier_singapore_2025.csv`. Malay and Indian rows are in the same file, same method.

### Gaps (n/a, not invented)

- Official ethnicity × *national* B40/M40/T20 household counts, means or medians: not published in HIES 2024 or OpenDOSM.
- Official state P1, P10, P20, P90, P99 cut-offs: not published (P5, P40, P50, P80, P95 are official).
- Official Chinese-only mean and median in Sabah and Sarawak: not published (non-Bumiputera used as a labelled proxy).
- Median income of Chinese households *inside* the national B40/M40/T20: n/a.
- Singapore percentiles by ethnic group: not published.
- Singapore official P1, P5, P95, P99: not published.
- Singapore planning-area market-income tier counts: n/a.
- HIES 2022 was not used as a fallback; 2024 has the thresholds, Table 2.13, Table 4.1 and Table 4.12.

### Sources (this section)

- DOSM, *Laporan Survei Pendapatan Isi Rumah / Household Income Survey Report 2024* (PDF, 246 pages): https://storage.dosm.gov.my/hies/household_income_2024.pdf
  - Tables 1.1 and 2.13 (households by ethnicity; income class × ethnicity) — report pp. 63, 76 (PDF pp. 81, 94).
  - Tables 2.9 and 2.10 (median and mean by ethnicity) — report p. 74.
  - Table 2.11 (median and mean by state) — report p. 75.
  - Table 4.1 (mean and median of household groups by ethnicity; own-group thresholds) — report p. 143 (PDF p. 161).
  - Table 4.2 (household counts in national D1–D4 / D5–D8 / D9–D10) — report p. 144.
  - Table 4.3 (mean and median of household groups by state, state-specific thresholds) — report p. 145.
  - Tables 4.11–4.13 (decile medians and means by ethnicity and by state) — report pp. 153–155. Table 4.12 D1 and D10 are the official state P5 and P95.
  - Tables 6.4 and 6.5 (historical own-group means and T20 income shares by ethnicity, 1970–2024) — report pp. 178–179. Chinese own-group T20 income share in 2024: 46.7%.
  - Technical Notes §13, Tables 3–5 (gross income thresholds by strata, ethnicity and state) — report pp. 206–207 (PDF pp. 224–225). English versions of the same tables are on report pp. 222–223.
- DOSM release page: https://www.dosm.gov.my/portal-main/release-content/household-income-survey-report--malaysia--states-2024 (8 October 2025).
- OpenDOSM household income by percentile, 2024: https://open.dosm.gov.my/data-catalogue/hies_malaysia_percentile and https://storage.dosm.gov.my/hies/hies_malaysia_percentile.csv (saved as `data/hies_malaysia_percentile.csv`).
- HIES 2024 state reports, Table 1.5, for Chinese (or non-Bumiputera) mean and median by state — URLs already listed in `data/chinese_income_by_state_2024.csv`.
- SingStat Table Builder C030012, “Monthly Household Market Income Among Resident Households at Selected Percentiles, 2015–2025”, last updated 9 February 2026; 2025 figures preliminary: https://tablebuilder.singstat.gov.sg/api/table/tabledata/C030012 (saved as `data/sg_C030012.json`).
- SingStat, *General Household Survey 2025*, Table 6.1 and Key Indicators of the Resident Households, for Chinese/Malay/Indian/total mean and median market income and household counts: https://www.singstat.gov.sg/publications/cop/ghs2025
- Bank Negara Malaysia middle rate, 20 November 2026: S$1 = RM3.1888 (`data/bnm_sgd.json`).

### Files (this section)

- `build_chinese_b40_m40_t20_2024.py` — calculations
- `chinese_b40_m40_t20_2024.csv` — national-scale ethnic headline (Table 2.13 estimates)
- `chinese_own_group_b40_m40_t20_official_2024.csv` — official Table 4.1 own-group means and medians
- `tier_thresholds_national_state_sg_2024.csv` — every cut-off used, with official vs estimated status
- `chinese_income_tier_district_2024.csv` — 166 districts, `nat_` and `st_` counts; **`st_` is the main map scale**
- `chinese_income_tier_state_2024.csv` — state roll-up of the district model
- `chinese_income_tier_singapore_2025.csv` — Singapore, own national distribution
- `data/hies_malaysia_percentile.csv` — official OpenDOSM 2024 percentiles
- `data/sg_C030012.json` — official SingStat 2025 market-income percentiles
