# Where do Malaysians earn the most? — method (v1, 22 Nov 2026)

Companion to "Where the Chinese Population Lives" (`/workspace/chinese_pop/build_map_portrait_v3.py`): the layout, projection, 3 header cards, main map, 7 zoom panels (same 4 px/km scale) and footer are reused. Measure swapped, red ramp replaced by a paper → deep-green ramp.

## Files
- `my_district_income_2024_v1.png` (2160×4400, the main poster) + `_preview.png`
- `my_district_income_2022_v1.png`: same poster built from HIES 2022 (`HIES_YEAR=2022 python3 build_income_map_v1.py`)
- `build_income_map_v1.py`: the script; `district_income_2024.csv`: every figure used
- `data/`: raw downloads (DOSM parquet, SingStat JSON, DEPS PDF, BNM FX JSON, Brunei ADM1 boundaries, SG planning areas)

## Malaysia
- DOSM Household Income Survey (HIES), OpenDOSM `hh_income_district` (https://storage.dosm.gov.my/hies/hh_income_district.parquet), `income_median`, monthly gross household income, RM. Main poster uses **2024** (latest release, 162 districts); 2022 variant also rendered.
- State/national medians: `hh_income_state`, `hh_income` (national 2024 = RM7,017; 2022 = RM6,338).
- Perlis, KL, Putrajaya and Labuan aren't in the 2024 district table, so their state-table medians are used (each is a single area).
- No Peninsular-only median is published (you can't get one by combining district medians), so the Peninsular card shows the national median.
- DOSM districts that geoBoundaries doesn't draw separately (Gedong, Lingga, Pantu, Sebuyau, Siburan, Membakut, all created recently) are in the CSV but appear inside the older parent district polygon, which shows the parent's figure.
- The ratio is district median ÷ Malaysia national median for the same year.

## Singapore
- SingStat General Household Survey 2025, table C020145 "Resident Households by Planning Area of Residence and Monthly Household Employment Income" (tablebuilder.singstat.gov.sg/table/CT/C020145). This is income **from work**, incl. employer CPF.
- SingStat publishes only the distribution by S$ band, not exact planning-area medians. The median **band** is located from the published counts for households with ≥1 employed person. It's shown as a band (e.g. S$12–13K) and coloured at the band midpoint × FX rate.
- Planning areas SingStat groups as "Others", or that have no households, are grey (n/a).
- Header context: KHIT 2025 median household market income was S$12,446 (all resident households, 9 Feb 2026 release). This isn't on the map.
- **Not strictly comparable** with DOSM. The concept (work income only, employed households) and the year differ.

## Brunei
- DEPS Household Expenditure Survey 2023/24 Summary Findings Report (deps.gov.bn, Aug 2026): median monthly household income by district: Brunei-Muara BND5,491, Tutong 4,708, Belait 3,499, Temburong 3,380; national 5,089. This is all-source income, closer to the DOSM concept, but from a different survey and year.

## Currency
- Bank Negara Malaysia API middle rate, 1700 session, 20 Nov 2026: S$1 = RM3.1888; BND1 = RM3.1891.

## Colour scale
- One linear scale for every panel: RM2,000 → RM12,000+ (values above are clamped to the darkest shade). All Singapore areas, plus Brunei-Muara and Tutong, exceed RM12K. Grey = n/a.

## Base map
- geoBoundaries MYS ADM1/ADM2 (CC BY 3.0 IGO); geoBoundaries BRN ADM1 (public domain); URA Master Plan 2019 planning areas (data.gov.sg, Singapore Open Data Licence); geoBoundaries SGP outline; Indonesia from geoBoundaries / Natural Earth (public domain).

## v2 (22 Nov 2026): Chinese-majority outlines (`build_income_map_v2.py` → `my_district_income_2024_v2.png`, 2160×4788)
- Outlines use the Chinese share of **citizens** by district from DOSM Census 2020 (`/workspace/chinese_pop/dist2020.pkl`). This is the same calculation as the Chinese population map, which counts citizens, not all residents.
- Only one district is above 50%: Timur Laut (George Town), 64.5%, shown with a solid red #c8102e outline. Because only one qualifies, a thinner dashed red outline marks districts at 40–50%: Kampar 49.3%, Sibu 48.8% and W.P. Kuala Lumpur 41.6%.
- Comparison figure = median of district medians (HIES 2024). It is NOT a Chinese household income; DOSM publishes no Chinese income by district.
  - Outlined (4): RM6,741.
  - The other 162 published areas (159 DOSM districts plus Perlis, Putrajaya and Labuan from the state table): RM4,600.5.
  - Above 50% only: RM7,745.
- Singapore isn't outlined. It's about 74% Chinese, and 41 of 42 populated planning areas are above 50% (SingStat Census 2020); the exception is Changi at 44.3%.
- KL zoom-in and Brunei zoom-in labels moved onto leader lines; Sepang added to the KL zoom-in. Canvas is 44 px taller for the legend rows and 150 px taller for the note box.

## Chinese-only maps (22 Nov 2026)

### A. `my_chinese_income_by_state_v1.png` (state level, DOSM figures) — `build_chinese_state_v1.py`
- Source: DOSM Household Income Survey 2024 **state reports** (published Oct 2025), Table 1.5 "Median ... by strata, ethnic group of head of household and administrative district". Each state's Chinese median comes from its own report; URLs are in `data/chinese_income_state_2024.csv` and the PDFs are in `data/states/`. OpenDOSM has no dataset of ethnicity by state.
- Ethnic group = ethnicity of the **head of household**; Malaysian citizens only.
- National medians, from the Malaysia report Table 6.2 and the infographic: all RM7,017; Chinese RM8,886; Indian RM7,934; Bumiputera RM6,559. (The report's narrative text says RM8,933 / RM7,964 / RM6,555, which doesn't match its own tables; the tables are used.)
- Sabah and Sarawak: their reports split only Bumiputera / non-Bumiputera, so Chinese is **n/a**. The non-Bumiputera median (Sabah RM6,862, Sarawak RM6,513) is shown as context only, in grey with hatching.
- Putrajaya (RM18,430; mean RM15,289) and Labuan (RM6,761) rest on very small Chinese samples (~0.7K and ~9.8K Chinese residents, Census 2020).
- Colour scale: RM4,000 → RM13,000+ (linear). The bar chart compares each state's Chinese median with its all-household median (tick).
- Chinese-share outlines dropped: they don't fit naturally at state level. Zoom-ins kept only for Penang, Klang Valley/KL/Putrajaya and Labuan.

### B. `my_chinese_income_district_estimate_v1.png` — MODELLED ESTIMATE, NOT A DOSM FIGURE — `build_chinese_district_estimate_v1.py`
- Formula, for district d in state s:
  `est_Chinese_median(d) = all_household_median(d, HIES 2024) × [ Chinese_median(s) / all_household_median(s) ]` (HIES 2024 state reports)
- Sabah & Sarawak: no Chinese figure, so the non-Bumiputera ratio is used as a **proxy** (Sabah 6,862/4,890 = 1.40; Sarawak 6,513/5,504 = 1.18). These districts are hatched.
- KL, Labuan and Putrajaya are single units, so the estimate equals the published Chinese median.
- Shown only where the district has **≥ 5,000 Chinese residents** (DOSM Census 2020, `/workspace/chinese_pop/dist2020.pkl`). This is the same table and threshold as the "Where the Chinese Population Lives" map, applied nationwide here. Other districts are grey.
- Assumption: within a state, the Chinese ÷ all ratio is the same in every district. That's unverifiable, and probably wrong in places (e.g. rural vs urban districts). Treat it as an illustration, not data.
- Singapore & Brunei: not estimated.
- Same layout, scale bars and 7 zoom-ins as the Chinese population map; same colour scale as map A (RM4K → RM13K+).
- Full table: `chinese_income_district_estimate_2024.csv` (81 districts estimated, 18 of them on the Sabah/Sarawak proxy).

---

## Chinese-only maps (2024)

### A. `my_chinese_income_by_state_v1.png`: published figures only
- **Measure:** median gross monthly income of citizen households whose head is ethnic Chinese, from DOSM HIES 2024.
- **Sources:**
  - State figures: each state report, Table 1.5 (median by ethnicity of head of household).
  - National figures: Malaysia report *Household Income Survey Report 2024*, Table 6.2 (Chinese RM8,886, Bumiputera RM6,559, Indian RM7,934, all RM7,017; PDF pages 193–194).
  - Report URLs are in `data/chinese_income_by_state_2024.csv` (dosm.gov.my/uploads/release-content/file_<id>.pdf).
- **Sabah and Sarawak:** the reports give only "Non-Bumiputera" there, with no separate Chinese row. They show as **n/a** (hatched), and the Non-Bumiputera figure appears only as context.
- **Ratio** = state Chinese median ÷ state all-household median (OpenDOSM `hh_income_state`, 2024).
- **Small samples:** Putrajaya, Labuan, Kelantan, Perlis and Terengganu have few Chinese households, so their medians are noisy. Putrajaya fell from 22,076 in 2022 to 18,430 in 2024.
- OpenDOSM publishes no ethnic income dataset, so the PDFs are the only source.

### B. `my_chinese_income_district_estimate_v1.png`: MODELLED ESTIMATE, NOT A DOSM FIGURE
- **Formula:**

  `est(district) = district all-household median 2024 (OpenDOSM hh_income_district) × [state Chinese median 2024 ÷ state all-household median 2024]`

- **Sabah, Sarawak and Labuan:**
  - Sabah and Sarawak use the Non-Bumiputera ÷ all ratio as a proxy: Sabah 6,862 / 4,890 = 1.40×; Sarawak 6,513 / 5,504 = 1.18×.
  - Labuan uses its own Chinese ratio.
- **Grey rule:** a district is grey when it has fewer than 5,000 Chinese citizens in DOSM Census 2020, the same rule as the "Where the Chinese Population Lives" map. Singapore and Brunei are not modelled. 80 of 160 districts are estimated.
- **Labels** show the estimate and the Chinese share of citizens (Census 2020). The state boxes show DOSM's published state Chinese median.
- **Assumption:** the Chinese-to-all gap is the same in every district of a state. In reality it varies; in Malay-majority rural districts the true Chinese figure may differ a lot. Treat these numbers as indicative only. Estimates also carry the small-sample noise of their state ratio (e.g. Kemaman uses Terengganu's 1.36×).
- **Output:** `chinese_income_district_estimate_2024.csv`.
- **Base map:** geoBoundaries (CC BY 3.0 IGO / PD).

### C. `my_chinese_income_district_estimate_v2.png`: v1 plus Singapore and Brunei (v1 kept)
Malaysia is unchanged from v1. This is still a **modelled estimate**, not a DOSM, SingStat or DEPS figure.

**Singapore (planning areas)**
- **Formula:** `est(PA) = PA median band midpoint (S$) × SG_RATIO × BNM SGD→RM rate`
- **PA median band:** from SingStat GHS 2025 table C020145, "Resident Households by Planning Area of Residence and Monthly Household Employment Income". The median band is found among households with at least one employed person. The midpoint is taken as (lo + hi + 1) / 2.
- **SG_RATIO = 1.0387:** Chinese ÷ all-households median household employment income. The source is SingStat GHS 2025 table C020089, "Resident Households by Monthly Household Employment Income and Ethnic Group of Household Reference Person" (tablebuilder.singstat.gov.sg/table/CT/C020089).
  - SingStat publishes the band distribution only, not a median. Among employed households I interpolated the median linearly within the median band: all ≈ S$12,040, Chinese ≈ S$12,506, Malay ≈ S$8,506, Indian ≈ S$12,981.
  - Cross-check: GHS 2025 Table 6.1 gives market income (all households, published medians) of Chinese S$12,969 vs all S$12,446, a ratio of 1.042. That is consistent with 1.039.
- **Income concept:** income **from work**, including employer CPF, for employed households. It is not directly comparable with DOSM's gross household income (which includes non-work income), and every Singapore value is above RM15K, so it shows in the darkest shade.
- **Currency:** S$1 = RM3.1888, the BNM middle rate for 2026-11-20 (`data/bnm_sgd.json`).
- **Grey rule:** a PA is grey when it has fewer than 5,000 Chinese residents (SingStat Census 2020, data.gov.sg d_e7ae90176a68945837ad67892b898466; `chinese_pop/sg/sg_csv.csv`). Tengah, a new town with no residents in 2020, is grey for this reason. Newton, River Valley and Rochor have at least 5K Chinese, but SingStat lumps them into "Others" in C020145, so they are grey as "no SingStat figure".
- **Result:** 28 PAs modelled.
- SingStat publishes no Chinese income by planning area, so the model was needed.
- The national Singapore figure on the main map (≈RM40K) is the interpolated Chinese median itself (S$12.5K × rate).
- **Output:** `chinese_income_singapore_estimate_2025_v2.csv`.

**Brunei**
- **n/a (hatched).** The DEPS HES 2023/24 Summary Findings Report (`data/brunei_hes2324.pdf`) gives income only by district, urban/rural and quintile. There is no breakdown by race. No other DEPS publication with a Chinese/Malay household-income split for 2023/24 turned up.
- No ratio was invented. Map label: "DEPS publishes no Chinese income split".

**Base maps:** URA Master Plan 2019 planning areas (data.gov.sg, Singapore Open Data Licence) and geoBoundaries BRN ADM1.

### D. `my_chinese_income_district_estimate_v3.png` (22 Nov 2026): same data as v2, Chinese red ramp
- Recolour only. Layout, figures, labels, notes, credits and `@youngsirmuda` footer are unchanged from v2.
- Colour scale is now a sequential red ramp (very light pink `#FDECEC` → house Chinese red `#C8102E` → deep dark red `#3A0610`), RM3K → RM15K+, matching Muda's Chinese house colour. Grey (`#DAD9D4`) still marks districts / planning areas with fewer than 5,000 Chinese residents; Brunei stays hatched grey (n/a).
- Header-card numbers use deep red typography instead of the old teal. Script: `build_chinese_income_district_estimate_v3.py`.
- State-level companion recoloured the same way: `my_chinese_income_by_state_v2.png` from `build_chinese_income_state_v2.py` (data unchanged from v1).

### E. `my_malay_income_district_estimate_v1.png` (23 Nov 2026): Malay version of the Chinese district-estimate poster

Layout, projection, boxed state stats, seven zoom panels, `@youngsirmuda` footer and base-map credits match `build_chinese_income_district_estimate_v3.py`. Colour is a sequential green ramp (very light green `#E8F6EC` → `#1B7F3B` → deep `#0B3D1E`), RM3K → RM15K+, Muda's Malay house colour. Script: `build_malay_income_district_estimate_v1.py`. Preview: `my_malay_income_district_estimate_v1_preview.png`.

**Malay vs Bumiputera (critical)**

DOSM does not publish a Malay household-income median. HIES 2024 national Table 6.2 and every 2024 state report Table 1.5 give only Bumiputera / Chinese / Indian (and Non-Bumiputera in Sabah and Sarawak). The Bumiputera Statistics 2026 compilation (DOSM, November 2026, `data/bumiputera_statistics_2026.pdf`) uses the same combined Bumiputera category in its income chapter (Tables 6.3 and 6.11). There is no Melayu row.

A national Bumiputera median **is** published: **RM6,559** (HIES 2024 Table 6.2), versus all-household **RM7,017**. That RM6,559 figure is **not a Malay median**. Census 2020 (citizens): Malays are 81.9% of Bumiputera nationally, but only 10.2% in Sabah, 32.6% in Sarawak and 32.5% in Labuan. On the Peninsula plus KL and Putrajaya, Malays are 97.4% of Bumiputera (lowest state: Pahang 92.5%).

**Malaysia formula (Peninsula, KL, Putrajaya only)**

`est(district) = district all-household median 2024 (OpenDOSM hh_income_district) × [state Bumiputera median 2024 ÷ state all-household median 2024]`

State Bumiputera medians are from the HIES 2024 state reports, Table 1.5 (already transcribed in `data/chinese_income_by_state_2024.csv`). This is a labelled Bumiputera-ratio proxy, not a DOSM Malay figure. The map states that clearly in the header card, the method box and the legend.

**Sabah, Sarawak and Labuan: n/a (hatched).** The Bumiputera ratio is not used, because non-Malay Bumiputera dominate those populations. Districts there with at least 5,000 Malay citizens (for example Kuching, 224,000) are still hatched n/a. Districts with fewer than 5,000 Malay citizens are grey.

**Grey rule:** fewer than 5,000 Malay citizens in Census 2020, the same threshold as the Chinese and Malay population maps (`chinese_pop/dist2020.pkl`, `bumi_malay`). On the Peninsula the only such district is Kecil Lojing (Kelantan, 2,000). Ledang on the geoBoundaries layer is matched to Tangkak in the census.

**Result:** 91 of 160 districts are modelled; 39 are grey (too few Malay); 30 are hatched n/a (enough Malays, but no Malay income split).

**Singapore (planning areas)**

Same model as the Chinese poster, with the Malay ratio:

`est(PA) = PA median band midpoint (S$) × SG_RATIO × BNM SGD→RM rate`

SG_RATIO = **0.7065**: interpolated Malay ÷ all-household employment-income median among employed households, from SingStat GHS 2025 table C020089. Malay ≈ S$8,506, all ≈ S$12,040. Income from work, including employer CPF; not strictly comparable with DOSM. Grey when a planning area has fewer than 5,000 Malay residents (SingStat Census 2020). **21** planning areas are modelled. The Singapore national callout (≈RM27K) is the interpolated Malay median itself (S$8,506 × RM3.1888). Output: `malay_income_singapore_estimate_2025_v1.csv`.

**Brunei**

n/a (hatched). DEPS HES 2023/24 Summary Findings Report gives income by district, urban/rural and quintile only. No ethnic or Malay split. No other DEPS 2023/24 publication with a Malay income figure was found.

**Outputs:** `malay_income_district_estimate_2024.csv`, `malay_income_singapore_estimate_2025_v1.csv`.

**Base maps:** geoBoundaries MYS ADM1/ADM2 (CC BY 3.0 IGO); geoBoundaries BRN ADM1 (public domain); URA Master Plan 2019 planning areas (data.gov.sg, Singapore Open Data Licence); Natural Earth / geoBoundaries Indonesia (public domain).

---

## F. Malay household income, district estimate, v2 (23 Nov 2026)

v1 is kept (`my_malay_income_district_estimate_v1.png` and `build_malay_income_district_estimate_v1.py`). This section describes v2 only.

**Outputs:** `my_malay_income_district_estimate_v2.png` (2160×4516), `_preview.png` (1080×2258), `build_malay_income_district_estimate_v2.py`, `malay_income_district_estimate_2024_v2.csv`, `malay_income_singapore_estimate_2025_v2.csv`, `malay_income_state_decomposition_2024.csv`.

DOSM still publishes no Malay income row. v2 no longer uses a labelled Bumi proxy on the Peninsula, and no longer leaves Sabah, Sarawak and Labuan as n/a.

**Peninsula, KL, Putrajaya — implied Malay**

State Malay median is decomposed from the published Bumiputera median:

`Malay = [Bumi − (1 − m) × Other] / m`

`m` = Malay share of Bumiputera *citizens* in that state, Census 2020 (`chinese_pop/dist2020.pkl`). This is not a flat 90%, and not a household-head share (HIES does not publish Malay vs other-Bumiputera household counts). A linear mix of *medians* is an approximation; means would mix more correctly.

`Other` (non-Malay Bumiputera on the Peninsula, mostly Orang Asli) = that state's rural all-household median, HIES 2024 state report Table 1.5. No official Orang Asli / JAKOA household-income median for 2020–2024 was found (DOSM Special Report on the Demographics of Orang Asli, Oct 2025, has population, households and amenities, not income). The 12th Malaysia Plan reported Orang Asli absolute poverty at 33.6% in 2019, well above the rural rate, so the rural proxy may overstate Other income and slightly understate Malay income. Kuala Lumpur and Putrajaya have no rural row: they use the national rural Bumiputera median of RM4,567 (HIES 2024 / Bumiputera Statistics 2026 Chart A). In those two cities, many non-Malay Bumiputera are East Malaysian urban Bumiputera rather than Orang Asli, so the rural proxy may overstate the Malay upward adjustment.

District estimate:

`est(district) = district all-household median 2024 × (implied state Malay median ÷ state all-household median 2024)`

Grey if the district has fewer than 5,000 Malay citizens (Census 2020). Only Kecil Lojing (Kelantan, 2,000) falls under that threshold. Ledang is matched to Tangkak; Lubok Antu (geoBoundaries) is matched to "Lubok antu" in the HIES district file.

Implied Malay state medians (Other proxy and Malay − Bumi in parentheses):

| State | m (Malay % of Bumi) | Bumi median | Other proxy | Implied Malay | Malay − Bumi | Malay / all |
|---|---:|---:|---:|---:|---:|---:|
| Perlis | 99.2% | 5,006 | 4,700 (state rural) | 5,008 | +2 | 1.012 |
| Kedah | 99.5% | 4,913 | 4,001 (state rural) | 4,917 | +4 | 1.005 |
| Kelantan | 98.5% | 4,085 | 3,662 (state rural) | 4,091 | +6 | 1.002 |
| Terengganu | 99.5% | 6,565 | 6,116 (state rural) | 6,567 | +2 | 0.991 |
| Pulau Pinang | 98.9% | 6,630 | 6,460 (state rural) | 6,632 | +2 | 0.898 |
| Perak | 94.8% | 4,893 | 4,046 (state rural) | 4,939 | +46 | 1.054 |
| Pahang | 92.5% | 5,052 | 4,490 (state rural) | 5,098 | +46 | 1.025 |
| Selangor | 97.7% | 10,399 | 7,927 (state rural) | 10,457 | +58 | 0.975 |
| W.P. Kuala Lumpur | 97.4% | 9,786 | 4,567 (rural Bumi, MY) | 9,923 | +137 | 0.919 |
| W.P. Putrajaya | 97.8% | 10,717 | 4,567 (rural Bumi, MY) | 10,856 | +139 | 1.008 |
| Negeri Sembilan | 96.8% | 5,704 | 4,218 (state rural) | 5,754 | +50 | 1.029 |
| Melaka | 98.4% | 6,796 | 5,563 (state rural) | 6,816 | +20 | 0.989 |
| Johor | 97.3% | 6,937 | 6,307 (state rural) | 6,955 | +18 | 0.902 |

Peninsular Malays are 97.4% of Bumiputera overall (Census 2020 citizens).

**Sabah, Sarawak, Labuan — published Bumiputera (all, incl. Malay)**

No Malay decomposition. District estimate = district all-household median × (state Bumiputera median ÷ state all-household median). Ratios: Sabah 4,609/4,890 = 0.943; Sarawak 5,203/5,504 = 0.945; Labuan 7,383/7,383 = 1.000. Grey if fewer than 5,000 Bumiputera citizens: no district qualifies. Malays are 10.2% of Bumiputera in Sabah, 32.6% in Sarawak, 32.5% in Labuan. Drawn in the same green ramp with a fine white diagonal hatch, and labelled "Bumiputera (all, incl. Malay)".

**Singapore**

Unchanged from v1: planning-area band midpoint × 0.7065 (Malay ÷ all employment-income median among employed households, SingStat GHS 2025 C020089) × BNM S$ mid-rate. Malay ≈ S$8,506, all ≈ S$12,040. 21 of 55 planning areas modelled. National callout ≈ RM27K.

**Brunei**

No ethnic income split in DEPS HES 2023/24, and no sourced Chinese–Malay income gap, so no gap was invented. The map shows all-household district medians (HES 2023/24): Brunei-Muara BND5,491 (≈RM17,510), Tutong 4,708 (≈RM15,014), Belait 3,499 (≈RM11,159), Temburong 3,380 (≈RM10,779); national 5,089 (≈RM16,230). Labelled "all households". Ethnic mix: DEPS *Brunei Darussalam Key Indicators 2024* (2024 estimates) Malay 335,500 (73.6%), Chinese 43,800 (9.6%), Others 76,200 (16.7%), total 455,500. Census 2021 (DEPS / UNdata): Malay 297,016 (67.4%), Chinese 42,132 (9.6%), Indigenous 7,168 (1.6%), Other 94,399 (21.4%), total 440,715. The Chinese share is 9.6% in both sources (not an assumed "<20%"). The map cites the 2024 DEPS shares (Malays 74%, Chinese 9.6%). Districts are drawn with a dotted hatch over the green fill.

**FX:** BNM middle rate 20 Nov 2026, S$1 = RM3.1888, BND1 = RM3.1891.

**Coverage:** 159 of 160 Malaysian districts modelled (91 implied Malay, 68 Bumiputera); 1 grey (Kecil Lojing, too few Malay).

**Highest / lowest implied Malay districts:** Ulu Langat RM11,118, Putrajaya RM10,856, Sepang RM10,852; Kuala Krai RM3,000, Jeli RM3,014, Baling RM3,382. Among East Malaysian Bumiputera districts: Bintulu RM7,862 highest, Bukit Mabong RM2,447 lowest.

**Base maps:** unchanged from v1 (geoBoundaries MYS ADM1/ADM2, CC BY 3.0 IGO; geoBoundaries BRN ADM1; URA MP2019; Natural Earth / geoBoundaries Indonesia).

---

## G. Malay household income, district estimate, v3 (23 Nov 2026)

v1 and v2 are kept. v3 changes only the East Malaysian grey rule and tightens the method box.

**Outputs:** `my_malay_income_district_estimate_v3.png` (2160×4516), `_preview.png` (1080×2258), `build_malay_income_district_estimate_v3.py`, `malay_income_district_estimate_2024_v3.csv`, `malay_income_singapore_estimate_2025_v3.csv`, `malay_income_state_decomposition_2024_v3.csv`.

**Grey rule (everywhere):** a district is grey if it has fewer than 5,000 Malay citizens in Census 2020. This is the same threshold as the Chinese income / Chinese population maps. The counts come from `/workspace/chinese_pop/dist2020.pkl`, field `bumi_malay` (citizens, thousands to one decimal), the same file used by `build_malay_map_portrait_v1.py` (the “where Malays live” map). On the Peninsula the only grey district remains Kecil Lojing (2,000).

**Sabah, Sarawak, Labuan:** still use the published Bumiputera-ratio estimate (district all-household median × state Bumi ÷ state all), with the diagonal hatch and “Bumiputera (all, incl. Malay)” labels, but *only* in districts with 5,000 or more Malay citizens. v2 had coloured all 68 East Malaysian districts (grey was based on the Bumiputera count, and none were under 5,000 Bumi). v3 colours **30** and greys **38** (16 in Sabah, 22 in Sarawak). Labuan (23,600 Malays) stays coloured. Closest to the cut: Kuala Penyu 5,100 (coloured), Bau 4,600 (grey). Callouts no longer show an income on a grey district (Bau and Marudi in the zoom panels now read “too few Malay”).

Coloured East Malaysian districts and estimates (RM / month):

Sabah — Putatan 6,186; Penampang 5,740; Kota Kinabalu 5,557; Lahad Datu 5,208; Sandakan 5,009; Papar 4,880; Tawau 4,573; Sipitang 4,341; Tuaran 4,031; Kuala Penyu 3,518; Ranau 3,271.

Sarawak — Bintulu 7,862; Samarahan 6,414; Kuching 6,372; Miri 6,239; Sibu 5,423; Subis 5,229; Sarikei 4,419; Asajaya 4,204; Serian 3,859; Betong 3,851; Limbang 3,838; Sri Aman 3,750; Lawas 3,714; Lundu 3,704; Saratok 3,231; Kabong 3,221; Simunjan 3,181; Pusa 3,097.

W.P. Labuan — Labuan 7,383.

The Peninsula decomposition, Singapore ratio, Brunei all-household treatment, colours, title and sources are unchanged from v2. The method-box overflow on the BNM FX line was fixed by reflowing that box to 12 shorter lines.

---

## H. Malay household income, district estimate, v4 (23 Nov 2026)

v1–v3 are kept. v4 changes the Peninsular headline, the west-coast state boxes, the Sabah/Sarawak cards, and the title subtitle. The district model, East Malaysian grey rule and colours are unchanged from v3.

**Outputs:** `my_malay_income_district_estimate_v4.png` (2160×4516), `_preview.png` (1080×2258), `build_malay_income_district_estimate_v4.py`, `malay_income_district_estimate_2024_v4.csv`, `malay_income_singapore_estimate_2025_v4.csv`, `malay_income_state_decomposition_2024_v4.csv`.

**Peninsular headline.** No published Peninsular Bumiputera or Malay household-income median was found in HIES 2024 Tables 6.1–6.4 (ethnic figures are national only; state rows in 6.2 are all-household), in the state reports’ Table 1.5, or in *Bumiputera Statistics 2026*. The card therefore shows a **household-weighted average of the 13 implied state Malay medians** (Peninsula + KL + Putrajaya), **RM7,173**, displayed as ≈ **RM7,170**.

Weights = HIES 2024 Table 6.1 household counts × Census 2020 Malay share of citizens in that state (an estimate of Malay-headed households; HIES does not publish Malay or even Bumiputera household counts by state). Largest weights: Selangor 24.8%, Johor 13.7%, Kedah 9.9%. For comparison, a Census-Malay-citizen-weighted average would be RM7,028; an all-household-weighted average (which would overweight Chinese-heavy states) would be RM7,422. The card also notes “Top: Selangor ≈ RM10,460.”

**State boxes** follow the Chinese v3 style: `STATE  RMx,xxx` on the first line (no “Malay ≈”), then one or two `District ≈RMx,xxx est.` lines — the state capital and, if different, the highest-income district (or the second-highest if the capital is already the top). Perlis is a single-district state, so it has only the header. Long names are abbreviated (K. Terengganu, C. Highlands, Kulai) so nothing overflows the box. Bumi share figures stay in the method box only.

**Sabah / Sarawak cards** now list top coloured districts instead of the Malay-share percentage: Labuan ≈ RM7,380 and Putatan ≈ RM6,190 (Sabah, incl. Labuan); Bintulu ≈ RM7,860 and Kuching ≈ RM6,370 (Sarawak), plus “Shown where 5K+ Malays live.”

**Subtitle** shortened to “MODELLED ESTIMATE · Peninsula: Malay · East MY: Bumi (5K+ Malays) · grey <5K · RM3K–15K+” so it sits inside the title bar with margins.
