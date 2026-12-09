// PREVIEW (schemaVersion 2) generator rules, used only for /city?...&preview=1 until Muda approves them.
// Answers the r/indonesia critiques of the Jakarta chart, generically for every city:
//   1 plain-language key takeaways      2 citizens never merged with foreigners; foreigners split by country
//   3 per-figure official vs modelled    4 plausibility check on foreign income per head
//   5 unpublished cross-tabs flagged     6 city vs metro population note   7 true year of the latest population
import { buildPayload, finishCity } from "./city-schema.js";

const v2Rules = () => `

ADDITIONAL RULES (schema v2, these override anything above):
- Citizens vs foreigners. Never merge a citizen ethnic group with foreign nationals. Example: in Indonesia, Arab Indonesians (peranakan Arab, citizens/WNI) are a citizen ethnic group and foreign nationals (WNA) are separate groups. Set residency "citizen" or "foreign" on every group. Never name a group "Arab & Expats", "Others & Expats" or similar.
- Foreign residents are always broken down by country of citizenship, never one lumped "Expats" group: give the largest 2 to 4 nationalities as separate groups named "<Nationality> nationals" (for example "Japanese nationals", "South Korean nationals", "PRC Chinese nationals", "Indian nationals"), plus one "Other foreign nationals" remainder. Set residency "foreign" and originCountry. Use their real (often tiny) population shares, for example 0.04; never inflate a share to make a bar visible. List foreign groups after all citizen groups.
- Keep every citizen minority the census names separately (for example Arab Indonesians, Indian Indonesians) as its own group when it is at least 0.2% of the city or is widely associated with it; never fold it into the Other remainder.
- Split broad lumps into the real groups the census publishes. For example "Sumatran" must become Batak, Minangkabau, Malay, South Sumatran etc. when the census lists them; "Other <country> groups" is only the unpublished remainder. Use up to 9 citizen groups plus the foreign groups.
- Official vs modelled, per figure. For every group set pop1980Official, popOfficial, incomeOfficial, wealthOfficial and birthplaceOfficial. true ONLY when that exact number for that exact group is published in a named official table (census, statistics office, central bank). false when it is modelled, interpolated, scaled, or combined from separate tables. Income and wealth by ethnicity are almost never published, so they are normally false. Give each group a short sourceNote (max 90 chars) naming the table or saying how it was modelled.
- Cross-tabs. If the statistics office does not publish birthplace by ethnicity (or income by ethnicity) as a cross-tab, the split is modelled: set birthplaceOfficial false and add a methodNotes line saying which separate tables it was modelled from. methodNotes: 1 to 3 lines, each max 140 characters.
- Plausibility. Foreign professionals' income per head (income share / population share) must not fall below the city average unless an official source says so. If a foreign group is mostly low-wage migrant workers, say that in its sourceNote. Re-check every foreign group before answering.
- Population years. pop2024M must come with the year and source of that exact figure. If the figure comes from an official projection, popLaterYear is the projection's target year (the column/row year the figure refers to), NOT the year the projection report was published. Example: BPS "Proyeksi Penduduk Indonesia 2020-2035" gives DKI Jakarta 10,677,975 for 2025, so popLaterYear = 2025 and popLaterSource = "BPS Proyeksi Penduduk 2020-2035, 2025 projection".
- Foreigner count check. officialForeignerSharePct = the latest official share (%) of foreign nationals among residents of the city, with officialForeignerSource and officialForeignerYear. The foreign groups' population shares together must be consistent with it. If you have no official foreigner count, set officialForeignerSharePct to 0.
- Lumps. A group name must name ONE people. Never join groups with "&", "and", "/" or "+", and never use regional umbrella names (e.g. "Sumatran", "Eastern Indonesian", "Other Asian"). If a census names Bugis separately, use "Bugis"; whatever is left goes in one remainder named exactly "Other <country> citizens" (e.g. "Other Indonesian citizens").
- Population years. Today is ${TODAY_FN()}. pop2024M is the most recent official population figure or official projection published up to today (not necessarily 2024) for the city as defined by its administrative boundary; popLaterYear is the true reference year of that figure (for example 2025 for a BPS 2025 projection) and popLaterSource names it. pop1980Year and pop1980Source name the earlier census (for example 1980, "BPS SP1980").
- City vs metro. cityAreaName is the administrative city (e.g. "DKI Jakarta"); metroName is the wider metro area people often quote (e.g. "Jabodetabek"); metroPopM, metroYear and metroSource give its population and source. If the city has no larger metro, repeat the city figure.
- Sources. sources: 3 to 6 entries naming the actual census years and tables used (e.g. {label:"BPS Population Census 2010", table:"Population by ethnic group, DKI Jakarta", year:2010}).
- Key takeaways. keyTakeaways: 3 or 4 plain-language one-line bullets (each max 105 characters) a newcomer can read in 10 seconds. Each bullet = ONE concrete number (a percentage, a multiple like "3.8x" or an amount) + ONE plain claim naming the group(s), e.g. "Javanese are the largest group at 36%, Betawi second at 27%". No vague wording such as "concentrated among", "heavily", "significant", "various", "diverse", "dynamic", "high-net-worth"; do not repeat the place name twice in one bullet. Say "modelled" when a bullet uses a modelled figure.
- Indigenous peoples. A recognised Indigenous people is always its own named citizen group, never folded into an "Other …" remainder and never merged with other groups. Use the census name: Australia "Aboriginal and Torres Strait Islander Australians" (ABS Census Indigenous status, Greater Capital City area); New Zealand "Māori"; United States "Native American" (American Indian and Alaska Native); Canada "First Nations", "Inuit", "Métis"; Malaysia "Orang Asli" (Peninsular) and the Borneo Indigenous groups (Dayak, Kadazan-Dusun) when published separately. These census compound names are ONE people, not a lump. Keep the group even when it is small (for example 1-2%) and never hide it inside "Other <country> citizens"; if an "Other" remainder would contain the Indigenous people, split it out. When the figure comes from the named census Indigenous table, set popOfficial true (solid bar). Use up to 9 citizen groups plus the foreign groups.
- Earlier-census year. pop1980Year is the chart's baseline year 1980. If the nearest census is 1981 (for example ABS 1981), still set pop1980Year 1980 and name the census in pop1980Source (for example "ABS 1981 Census of Population and Housing").
- Takeaway numbers. Every number in keyTakeaways must equal the chart's own figures: a group's pop2024 / income / wealth share, the sum of named groups, the foreign-nationals total, a sub-region's share of city population or wealth, a pillar share, or a per-head ratio between them. Compute them from the groups you return; do not quote outside figures that the chart does not show.
- No national "ancestry" groups. A settler-nation name is not an ethnicity. Never use "Australian", "Australians", "Australian citizens", "Australian ancestry" (or likewise "American", "Canadian", "New Zealander", "Kiwi") as a group. White people are shown as White/European and broken down by European heritage: English, Irish, Scottish, Italian, Greek, German, Dutch, Maltese, Croatian etc. (the palette's White/European steel-slate family, shaded by heritage). People the census records as "Australian ancestry" are reallocated to their likely European heritage (mostly English/British, Irish, Scottish), using ancestry counts of the earlier generations where published, and the method is stated in methodNotes. Only if that cannot be split, use ONE citizen group named exactly "White Australian (European, heritage unstated)", hatched as modelled (popOfficial false). Non-white groups keep their heritage identity, including names like "Chinese Australians", "Indian Australians", "Lebanese Australians", "Vietnamese Australians". Indigenous peoples stay their own ochre group. Short labels (shortName) follow the same rule: never a bare "Australian".
- Other remainder cap. An "Other <country> citizens" remainder is only for small leftovers: at most 10% of residents, and never the largest group. Do not park a national ancestry (such as the old "Australian ancestry") in it. Split it into named European heritages (English, Irish, Scottish, Italian, Greek, German, Dutch, Maltese ...) or, if it cannot be split, one hatched citizen group named exactly "White Australian (European, heritage unstated)".
- Names. Do not add "(Citizen)" or "(Citizens)" to group names or short labels.
- callouts: at most 1 callout.`;

const TODAY_FN = () => new Date().toISOString().slice(0, 10);
const STR = { type: "STRING" };
const NUM = { type: "NUMBER" };
const BOOL = { type: "BOOLEAN" };
const INT = { type: "INTEGER" };

export function buildPayloadV2(cityQuery, recheckIssues) {
  const payload = buildPayload(cityQuery);
  payload.systemInstruction.parts[0].text += v2Rules();
  if (recheckIssues && recheckIssues.length) {
    payload.contents[0].parts[0].text += `\n\nA previous attempt failed these checks; fix them and re-check every figure:\n- ${recheckIssues.join("\n- ")}`;
  }
  const root = payload.generationConfig.responseSchema;
  Object.assign(root.properties, {
    keyTakeaways: { type: "ARRAY", items: STR, description: "3-4 plain-language one-line bullets with real numbers" },
    methodNotes: { type: "ARRAY", items: STR },
    popLaterYear: INT, popLaterSource: STR, pop1980Year: INT, pop1980Source: STR,
    cityAreaName: STR, metroName: STR, metroPopM: NUM, metroYear: INT, metroSource: STR,
    officialForeignerSharePct: NUM, officialForeignerSource: STR, officialForeignerYear: INT,
    sources: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { label: STR, table: STR, year: INT }, required: ["label", "table", "year"] },
    },
  });
  root.required.push("keyTakeaways", "methodNotes", "popLaterYear", "popLaterSource", "pop1980Year", "pop1980Source",
    "cityAreaName", "metroName", "metroPopM", "metroYear", "metroSource", "officialForeignerSharePct", "officialForeignerSource", "sources");
  const g = root.properties.groups.items;
  Object.assign(g.properties, {
    residency: { type: "STRING", enum: ["citizen", "foreign"] },
    originCountry: STR,
    pop1980Official: BOOL, popOfficial: BOOL, incomeOfficial: BOOL, wealthOfficial: BOOL, birthplaceOfficial: BOOL,
    sourceNote: STR,
  });
  g.required.push("residency", "pop1980Official", "popOfficial", "incomeOfficial", "wealthOfficial", "birthplaceOfficial", "sourceNote");
  return payload;
}


const FOREIGN_WORDS = /\b(expats?|foreign(ers?)?|non[- ]citizens?|nationals?|wna|international)\b/i;
const COMBINED = /\s(&|and|\/|\+)\s/i;
const REGION_LUMP = /\b(sumatran|eastern indonesian|western indonesian|other asian|other european|other african|asian groups?|regional groups?)\b/i;
const REMAINDER = /^other\b/i;

// Recognised Indigenous peoples: census compound names ("Aboriginal and Torres Strait Islander") are one people, not a lump.
const INDIGENOUS_RE = /\b(aboriginal|torres strait|indigenous australians?|first nations|native americans?|american indians?|alaska natives?|m[aā]ori|orang asli|orang asal|dayak|kadazan|inuit|m[eé]tis|s[aá]mi|native hawaiians?)\b/i;
const stripIndigenousNames = (name) => String(name || "")
  .replace(/\benglish\s*(?:and|&|\/)\s*british\b/ig, "english")
  .replace(/\bbritish\s*(?:and|&|\/)\s*english\b/ig, "english")
  .replace(/\baboriginal\s*(?:and|&|\/)\s*torres strait islanders?\b/ig, "aboriginal")
  .replace(/\bamerican indians?\s*(?:and|&|\/)\s*alaska natives?\b/ig, "native american")
  .replace(/\bnative hawaiians?\s*(?:and|&|\/)\s*(?:other )?pacific islanders?\b/ig, "native hawaiian");
const isIndigenousGroup = (g) => INDIGENOUS_RE.test(`${g && g.name || ""} ${g && g.shortName || ""}`);
// Countries with a census-recognised Indigenous population, detected from the query and the record's place/source text.
const INDIGENOUS_COUNTRIES = [
  { country: "Australia", where: /\b(australia|sydney|melbourne|brisbane|perth|adelaide|canberra|hobart|darwin|gold coast|newcastle|wollongong|abs)\b/i, group: "Aboriginal and Torres Strait Islander Australians", has: /\b(aboriginal|torres strait|indigenous australians?|first nations australian)\b/i },
  { country: "New Zealand", where: /\b(new zealand|auckland|wellington|christchurch|hamilton nz|dunedin|stats nz)\b/i, group: "Māori", has: /\bm[aā]ori\b/i },
  { country: "United States", where: /\b(united states|u\.?s\.?a\.?|new york|los angeles|chicago|houston|phoenix|philadelphia|san antonio|san diego|dallas|san jose|austin|jacksonville|san francisco|seattle|denver|boston|atlanta|miami|manhattan|brooklyn|census bureau|acs)\b/i, group: "Native American (American Indian and Alaska Native)", has: /\b(native americans?|american indians?|alaska natives?|indigenous americans?)\b/i },
  { country: "Canada", where: /\b(canada|toronto|vancouver|montr[eé]al|calgary|ottawa|edmonton|winnipeg|statcan|statistics canada)\b/i, group: "Indigenous peoples (First Nations, Inuit, Métis)", has: /\b(first nations?|inuit|m[eé]tis|indigenous|aboriginal)\b/i },
  { country: "Malaysia", where: /\b(malaysia|kuala lumpur|penang|george town|ipoh|johor|kuching|kota kinabalu|dosm)\b/i, group: "Orang Asli / Borneo Indigenous (Dayak, Kadazan-Dusun)", has: /\b(orang asli|orang asal|dayak|kadazan|dusun|iban|bumiputera sabah|bumiputera sarawak)\b/i },
];
// TM-ADD: settler-national identity is not an ethnicity (Muda: "Australian? Should be white/european").
// A bare "Australian", "Australian citizens", "Australian ancestry", "American", "Canadian", "New Zealander", "Kiwi"
// (also as shortName) triggers one re-ask. Indigenous names, "Other ..." remainders, "White/European ..." names and
// heritage-qualified names ("Chinese Australians", "English Australians") are allowed.
const SETTLER_NATIONAL = new Set(["australian", "australians", "american", "americans", "canadian", "canadians",
  "new zealander", "new zealanders", "kiwi", "kiwis", "new zealand"]);
const SETTLER_FILLER = /^(citizens?|ancestry|ancestries|peoples?|people|residents?|born|nationals?|national|of|the|origin)$/;
function bareSettlerNational(label) {
  let t = String(label || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (INDIGENOUS_RE.test(t)) return null;
  if (/^other\b/.test(t)) return null;
  if (/\b(white|european)\b/.test(t)) return null;
  t = t.replace(/\bnew zealand(ers?)?\b/g, "new zealander");
  const words = t.split(" ").filter((w) => !SETTLER_FILLER.test(w));
  if (!words.length) return null;
  // rejoin "new zealander" tokens
  const joined = words.join(" ");
  if (SETTLER_NATIONAL.has(joined)) return joined;
  return words.every((w) => SETTLER_NATIONAL.has(w)) ? joined : null;
}

const placeBlob = (parsed) => [parsed.query, parsed.cityName, parsed.cityAreaName, parsed.metroName, parsed.headline, parsed.subtitle, parsed.sourceLine,
  ...(Array.isArray(parsed.sources) ? parsed.sources.map((x) => `${x && x.label || ""} ${x && x.table || ""}`) : [])].filter(Boolean).join(" ");

// ---- takeaway numbers vs the record's own numbers (simple rule) ----
// Keep a takeaway only if EVERY number in it appears in the record: within +/-0.5 points of a share, share sum,
// sub-region share, pillar share, birthplace share or per-head ratio, or equal to a rounded population/currency value.
const TOL = 0.5;
const sumBy = (arr, f) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0);
export function recordNumbers(parsed) {
  const groups = Array.isArray(parsed.groups) ? parsed.groups : [];
  const regions = Array.isArray(parsed.subRegions) ? parsed.subRegions : [];
  const shares = [], totals = [];
  const fields = { pop: "pop2024", inc: "income", wl: "wealth", p80: "pop1980" };
  const tot = {};
  Object.entries(fields).forEach(([k, f]) => { tot[k] = sumBy(groups, (g) => g[f]) || 100; });
  const sh = (g, k) => (Number(g[fields[k]]) || 0) / tot[k] * 100;
  groups.forEach((g) => {
    Object.keys(fields).forEach((k) => shares.push(sh(g, k)));
    Object.values(g.pillars || {}).forEach((v) => shares.push(Number(v)));
    // per-head ratios (income or wealth share over population share)
    if (sh(g, "pop") > 0) { shares.push(sh(g, "inc") / sh(g, "pop")); shares.push(sh(g, "wl") / sh(g, "pop")); }
  });
  // the foreign-nationals total
  const foreign = groups.filter((g) => g.residency === "foreign");
  ["pop", "inc", "wl"].forEach((k) => shares.push(sumBy(foreign, (g) => sh(g, k))));
  if (Number(parsed.officialForeignerSharePct) > 0) shares.push(Number(parsed.officialForeignerSharePct));
  regions.forEach((r) => ["pop", "inc", "wl"].forEach((k) => {
    const field = fields[k];
    shares.push(sumBy(groups, (g) => (Number(g[field]) || 0) * (Number(g.subRegions && g.subRegions[r.id]) || 0) / 100) / tot[k] * 100);
  }));
  // population (millions) and currency totals, as written or rounded
  const popM = Number(parsed.pop2024M) || 0;
  const p80 = parseFloat(String(parsed.pop1980Label || "").replace(/[^\d.]/g, "")) || 0;
  const metro = Number(parsed.metroPopM) || 0;
  [popM, p80, metro].forEach((v) => { if (v > 0) totals.push(v); });
  [Number(parsed.incomeTotalB) || 0, Number(parsed.wealthTotalT) || 0].forEach((v) => { if (v > 0) { totals.push(v); totals.push(v * 1000); } });
  return { shares: shares.filter(Number.isFinite), totals: totals.filter(Number.isFinite) };
}

export function takeawayNumbers(text) {
  const t = String(text || "");
  return [...t.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(%|percent|x\b|-fold\b|m\b|million\b|bn?\b|billion\b|tn?\b|trillion\b)?/gi)]
    .map((m) => ({ raw: m[0].trim(), v: Number(m[1].replace(/,/g, "")), unit: (m[2] || "").toLowerCase() }))
    .filter((n) => Number.isFinite(n.v))
    .filter((n) => !(Number.isInteger(n.v) && n.v >= 1800 && n.v <= 2100 && !n.unit)); // skip years
}

const near = (v, list, tol) => list.some((x) => Math.abs(x - v) <= tol + 1e-9);
// does a written value equal a record total, allowing rounding ("5.6 million" for 5.58)?
const matchesTotal = (n, totals) => totals.some((x) => {
  if (Math.abs(x - n.v) <= 0.05 + 1e-9) return true;
  const dp = (String(n.raw.match(/\d[\d,]*(?:\.\d+)?/)[0]).split(".")[1] || "").length;
  return Math.abs(Number(x.toFixed(dp)) - n.v) < 1e-9;
});

// Returns [{ takeaway, bad: [numbers] }] for takeaways with numbers not found in the record.
export function takeawayMismatches(parsed) {
  const nums = recordNumbers(parsed);
  const out = [];
  (Array.isArray(parsed.keyTakeaways) ? parsed.keyTakeaways : []).forEach((t) => {
    const bad = takeawayNumbers(t).filter((n) => {
      const isMoney = /^(b|bn|billion|t|tn|trillion)$/.test(n.unit);
      const isPop = /^(m|million)$/.test(n.unit);
      if (isMoney || isPop) return !(matchesTotal(n, nums.totals) || near(n.v, nums.shares, TOL));
      return !(near(n.v, nums.shares, TOL) || matchesTotal(n, nums.totals));
    }).map((n) => n.raw);
    if (bad.length) out.push({ takeaway: String(t), bad });
  });
  return out;
}

// Deterministic takeaways built only from the record's own numbers (no model prose).
// Subject-verb agreement: "X citizens hold", "Chinese holds".
const pluralName = (n) => /\b(citizens|nationals|peoples|islanders|australians|americans)\b/i.test(String(n)) || /(ese|ish|ch|sh|s)$/i.test(String(n).trim());
const verb = (n, plural, singular) => (pluralName(n) ? plural : singular);
export function deterministicTakeaways(parsed) {
  const groups = Array.isArray(parsed.groups) ? parsed.groups : [];
  if (!groups.length) return [];
  const totPop = sumBy(groups, (g) => g.pop2024) || 100, totWl = sumBy(groups, (g) => g.wealth) || 100, totInc = sumBy(groups, (g) => g.income) || 100;
  const pct = (v) => `${Number(v.toFixed(1))}%`;
  const isRem = (g) => REMAINDER.test(String(g.name || "").trim());
  const citizens = groups.filter((g) => g.residency !== "foreign");
  const byPopAll = (citizens.length >= 2 ? citizens : groups).slice().sort((a, b) => (b.pop2024 || 0) - (a.pop2024 || 0));
  // An "Other ..." remainder never leads the takeaways: rank named groups first.
  const namedFirst = byPopAll.filter((g) => !isRem(g));
  const byPop = namedFirst.length >= 2 ? namedFirst : byPopAll;
  const out = [];
  const a = byPop[0], b = byPop[1];
  if (a && b) out.push(`Largest citizen groups: ${a.name} ${pct(a.pop2024 / totPop * 100)}, ${b.name} ${pct(b.pop2024 / totPop * 100)}.`);
  else if (a) out.push(`${a.name} ${verb(a.name, "are", "is")} the largest group at ${pct(a.pop2024 / totPop * 100)}.`);
  const ind = groups.find((g) => isIndigenousGroup(g) && !isRem(g));
  if (ind) out.push(`${ind.name} ${verb(ind.name, "are", "is")} ${pct(ind.pop2024 / totPop * 100)} of residents.`);
  const byWealth = groups.slice().sort((x, y) => (y.wealth || 0) - (x.wealth || 0));
  const namedW = byWealth.filter((g) => !(isRem(g) && g.residency !== "foreign"));
  const topW = namedW[0] || byWealth[0];
  if (topW) out.push(`${topW.name} ${verb(topW.name, "hold", "holds")} the top net-wealth share, ${pct(topW.wealth / totWl * 100)} (${pct(topW.pop2024 / totPop * 100)} of residents).`);
  const foreign = groups.filter((g) => g.residency === "foreign");
  if (foreign.length) {
    const fp = sumBy(foreign, (g) => g.pop2024) / totPop * 100, fi = sumBy(foreign, (g) => g.income) / totInc * 100;
    out.push(`Foreign nationals are ${pct(fp)} of residents and ${pct(fi)} of income.`);
  }
  return out.slice(0, 4);
}

const VAGUE = /\b(concentrated among|heavily|significant(ly)?|various|diverse|dynamic(s)?|high[- ]net[- ]worth|notable|substantial|interesting|key trend|growing trend)\b/i;

const years = (t) => (String(t || "").match(/\b(19|20)\d{2}\b/g) || []).map(Number);

// Deterministic later-population year: the model returns the year + source of the figure it used; if the cited
// source is a projection, the label uses the projection's target year.
export function resolvePopLaterYear(parsed) {
  const src = String(parsed.popLaterSource || "");
  const model = Number(parsed.popLaterYear) || 0;
  let year = model, rule = "model year";
  if (/project|proyeksi|projec|prognos/i.test(src)) {
    const ys = years(src);
    const range = src.match(/\b((?:19|20)\d{2})\s*[-\u2013\u2014]\s*((?:19|20)\d{2})\b/);
    let target = 0;
    if (range) {
      const [a, b] = [Number(range[1]), Number(range[2])];
      // target year written outside the range, e.g. "Proyeksi Penduduk 2020-2035, 2025 projection"
      target = ys.find((y) => y !== a && y !== b && y > a && y <= b) || 0;
    } else if (ys.length) {
      // a single year next to "projection" is the target year
      target = ys[ys.length - 1];
    }
    if (target && target !== model) { year = target; rule = `source is a projection for ${target}`; }
    else if (target) rule = "source is a projection, year matches";
  }
  // Published figures whose year is known: the BPS 2020-2035 projection gives DKI Jakarta 10,677,975 for 2025.
  const pop = Number(parsed.pop2024M);
  const isJakarta = /jakarta/i.test(`${parsed.cityName || ""} ${parsed.cityAreaName || ""}`);
  if (isJakarta && Math.abs(pop - 10.678) < 0.006 && year !== 2025) { year = 2025; rule = "10.68M is the BPS 2025 projection"; }
  return { year: year || 2024, modelYear: model, rule };
}

// A foreign country split counts as official only if its note names a specific published table AND a year:
// the word "table"/"tabel", or a table code (ABS "G09", "G 09", US "B05006", BPS "SP2020 Tabel ...").
// A generic agency or product mention ("ABS 2021 Non-citizen Resident Count") is not enough.
const specificPublishedTable = (t) => {
  const s = String(t || "");
  if (!years(s).length) return false;
  return /\b(table|tabel)\b/i.test(s) || /\b(?:[A-Z]{1,2}\s?\d{2,5}[A-Z]?|SP\d{4})\b/.test(s);
};
const namedTable = (t) => {
  const s = String(t || "");
  return years(s).length > 0 && /\b(table|tabel|census|sensus|sp\d{4}|register|registry|permit|itas|kitas|immigration|imigrasi|statistics|statistik|bps|acs|ons|destatis|survey|survei|count)\b/i.test(s);
};

// Checks on the raw model output. Returns plain-language issues (empty = passed).
export function checkV2(parsed) {
  const issues = [];
  const groups = Array.isArray(parsed.groups) ? parsed.groups : [];
  const totPop = groups.reduce((s, g) => s + (Number(g.pop2024) || 0), 0) || 100;
  const totInc = groups.reduce((s, g) => s + (Number(g.income) || 0), 0) || 100;
  const foreign = groups.filter((g) => g.residency === "foreign");
  groups.forEach((g) => {
    const name = String(g.name || "");
    const both = `${name} ${g.shortName || ""}`;
    const isRemainder = REMAINDER.test(name.trim());
    if (g.residency !== "foreign" && FOREIGN_WORDS.test(both) && !/^other foreign nationals$/i.test(name.trim()))
      issues.push(`"${name}" mixes foreigners into a citizen group; split citizens and foreign nationals`);
    // Recognised Indigenous census names ("Aboriginal and Torres Strait Islander Australians") are one people: never a lump.
    const lumpName = stripIndigenousNames(name);
    if (!isRemainder && !isIndigenousGroup(g) && (COMBINED.test(lumpName) || REGION_LUMP.test(lumpName)))
      issues.push(`"${name}" is a combined/regional lump; split it into named census groups, or put the leftover in one remainder named "Other <country> citizens"`);
  });
  // Bare settler-national identity ("Australian ancestry", "Australian citizens") is not an ethnic group.
  groups.forEach((g) => {
    if (g.residency === "foreign") return; // foreign groups are split by country of citizenship ("New Zealand nationals")
    for (const [field, label] of [["name", g.name], ["shortName", g.shortName]]) {
      const hit = bareSettlerNational(label);
      if (hit && !(field === "shortName" && bareSettlerNational(g.name)))
        issues.push(`"${label}"${field === "shortName" ? ` (short label of "${g.name}")` : ""} is a bare settler-national identity, not an ethnicity; show White people as White/European by heritage (English, Irish, Scottish, Italian, Greek, German ...) and reallocate it to their likely European heritage, or use one hatched "White Australian (European, heritage unstated)" group if it cannot be split`);
    }
  });
  // The fallback "White Australian (European, heritage unstated)" is a modelled split: it must be hatched.
  groups.forEach((g) => {
    if (/heritage unstated/i.test(String(g.name || "")) && g.popOfficial)
      issues.push(`"${g.name}" is a modelled reallocation of a national ancestry, so popOfficial must be false (hatched)`);
  });
  // TM-ADD: cap "Other ..." citizen remainder buckets. Over 10% of residents, or the largest group, means the model
  // parked a real people (often the old "Australian ancestry") in Other: one re-ask to split it.
  {
    const cit = groups.filter((g) => g.residency !== "foreign");
    const largest = groups.slice().sort((x, y) => (Number(y.pop2024) || 0) - (Number(x.pop2024) || 0))[0];
    cit.forEach((g) => {
      if (!REMAINDER.test(String(g.name || "").trim()) || /foreign/i.test(g.name || "")) return;
      const share = (Number(g.pop2024) || 0) / totPop * 100;
      if (share > 10 || g === largest)
        issues.push(`"${g.name}" is ${share.toFixed(1)}% of residents${g === largest ? " and the largest group" : ""}; an "Other" remainder must stay small (max 10%) and never be the largest group. Split it into named European heritages (English, Irish, Scottish, Italian, Greek, German, Dutch, Maltese ...) or, if it cannot be split, one hatched "White Australian (European, heritage unstated)" bar, not "Other"`);
    });
  }
  // Indigenous peoples must be their own group in countries whose census recognises them.
  const blob = placeBlob(parsed);
  INDIGENOUS_COUNTRIES.forEach((c) => {
    if (!c.where.test(blob)) return;
    const own = groups.some((g) => c.has.test(`${g.name || ""} ${g.shortName || ""}`) && !REMAINDER.test(String(g.name || "").trim()));
    const folded = groups.filter((g) => REMAINDER.test(String(g.name || "").trim()) && c.has.test(`${g.name || ""} ${g.sourceNote || ""}`));
    if (!own) issues.push(`${c.country} has a census-recognised Indigenous population but no Indigenous group${folded.length ? ` (folded into "${folded[0].name}")` : ""}; add "${c.group}" as its own named citizen group, split out of any "Other" remainder`);
    else if (folded.length) issues.push(`"${folded[0].name}" mentions the Indigenous people; keep "${c.group}" only as its own group and remove it from the remainder`);
  });
  if (foreign.length === 1) issues.push(`foreign residents are one lumped group ("${foreign[0].name}"); split by country of citizenship`);
  foreign.forEach((g) => {
    const popS = (Number(g.pop2024) || 0) / totPop, incS = (Number(g.income) || 0) / totInc;
    const lowWage = /low[- ]wage|migrant worker|domestic worker|labou?r/i.test(g.sourceNote || "");
    if (popS > 0 && incS / popS < 1 && !g.incomeOfficial && !lowWage)
      issues.push(`"${g.name}" income per head is below the city average (income ${(incS * 100).toFixed(2)}% vs population ${(popS * 100).toFixed(2)}%) with no official source; foreign professionals normally earn above average`);
  });
  // total foreigner share vs the latest official foreigner count the model cites
  const fShare = foreign.reduce((s, g) => s + (Number(g.pop2024) || 0), 0) / totPop * 100;
  const official = Number(parsed.officialForeignerSharePct) || 0;
  if (foreign.length && official > 0 && fShare > official * 2)
    issues.push(`foreign nationals total ${fShare.toFixed(2)}% of residents, far above the official foreigner share ${official}% (${parsed.officialForeignerSource || "cited"}); use the official count`);
  // takeaways: each bullet = a concrete number + a plain claim
  const tks = Array.isArray(parsed.keyTakeaways) ? parsed.keyTakeaways : [];
  if (tks.length < 3) issues.push("keyTakeaways needs 3-4 bullets");
  tks.forEach((t) => {
    const txt = String(t || "");
    if (!/\d/.test(txt)) issues.push(`takeaway has no concrete number: "${txt}"`);
    const v = txt.match(VAGUE);
    if (v) issues.push(`takeaway uses vague wording "${v[0]}": "${txt}"`);
    const place = String(parsed.cityAreaName || parsed.cityName || "").replace(/^DKI\s+/i, "").trim();
    if (place && (txt.match(new RegExp(place.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length > 1)
      issues.push(`takeaway repeats "${place}" and reads unclear: "${txt}"`);
  });
  if (!(Number(parsed.metroPopM) > 0)) issues.push("metroPopM missing");
  if (!(Number(parsed.popLaterYear) >= 1990)) issues.push("popLaterYear missing");
  return issues;
}

const fmtM = (v, dp = 2) => `${Number(v).toFixed(dp)}M`;

// Post-processing for v2: maps the per-figure official flags onto the existing hatch flags, keeps tiny shares,
// builds the source line from the named tables, then runs the normal shared post-processing + sanitizer.
export function finishCityV2(parsed, issuesLeft = []) {
  parsed.schemaVersion = 2;
  // TM-ADD: drop a trailing "(Citizen)" / "(Citizens)" suffix from displayed names and labels.
  const dropCitizen = (t) => String(t || "").replace(/\s*\(\s*citizens?\s*\)\s*$/i, "").trim();
  (parsed.groups || []).forEach((g) => {
    ["name", "shortName", "miniName"].forEach((k) => { if (g[k]) g[k] = dropCitizen(g[k]); });
  });
  const totPop = (parsed.groups || []).reduce((s, g) => s + (Number(g.pop2024) || 0), 0) || 100;
  const foreign = (parsed.groups || []).filter((g) => g.residency === "foreign");
  const officialF = Number(parsed.officialForeignerSharePct) || 0;
  const fShare = foreign.reduce((s, g) => s + (Number(g.pop2024) || 0), 0) / totPop * 100;
  const foreignHigh = foreign.length > 0 && officialF > 0 && fShare > officialF * 2;

  (parsed.groups || []).forEach((g) => {
    const isForeign = g.residency === "foreign";
    // Foreign country splits are modelled unless the group names a specific published table and year.
    const foreignCited = isForeign && g.popOfficial && specificPublishedTable(`${g.sourceNote || ""} ${g.foreignTable || ""}`);
    if (isForeign && !foreignCited) { g.popOfficial = false; g.pop1980Official = false; }
    if (isForeign && foreignHigh) g.popOfficial = false;
    g.popHatched = !g.popOfficial;
    g.pop1980Hatched = !g.pop1980Official;
    g.incomeHatched = !g.incomeOfficial;
    g.wealthHatched = !g.wealthOfficial;
    g.birthplaceHatched = !g.birthplaceOfficial;
  });
  const lumpLeft = issuesLeft.filter((m) => /combined\/regional lump/.test(m)).map((m) => (m.match(/^"(.+?)"/) || [])[1]);
  const hasRemainder = (parsed.groups || []).some((g) => /^other\b/i.test(String(g.name || "").trim()) && g.residency !== "foreign" && !lumpLeft.includes(g.name));
  const adj = /indonesia/i.test(`${parsed.cityName} ${parsed.cityAreaName}`) ? "Indonesian " : "";
  (parsed.groups || []).forEach((g) => {
    if (!lumpLeft.includes(g.name)) return;
    // A leftover lump with no named people in it ("Sumatran & Eastern groups") becomes the plain remainder;
    // a lump that names a people ("Bugis & Eastern Indonesian") stays as generated and is flagged on the chart.
    const named = String(g.name).split(/\s(?:&|and|\/|\+)\s/i).some((part) => !REGION_LUMP.test(part) && !/^other\b|groups?$/i.test(part.trim()));
    if (!named && !hasRemainder) {
      g.name = `Other ${adj}citizens`; g.shortName = g.name; g.miniName = "Other citizens";
    } else {
      g.lumpFlag = `Combined group "${g.name}" was not split into named census groups: treat as a remainder`;
    }
  });
  const city = finishCity(parsed);
  city.schemaVersion = 2;
  // v2: the title names the city (e.g. Melbourne's "Wealth Accumulation in the World's Most Liveable City").
  {
    const cn = String(city.cityName || "").replace(/^DKI\s+/i, "").replace(/^Greater\s+/i, "").replace(/\s+(?:GCCSA|\(.*\))$/i, "").trim();
    const head = String(city.headline || "");
    if (cn && head && !new RegExp("\\b" + cn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(head)) {
      city.headline = `${cn}: ${head}`;
    }
  }
  const yr = resolvePopLaterYear(parsed);
  city.popYear = yr.year;
  const srcs = (parsed.sources || []).slice(0, 6).map((s) => `${s.label}${s.table ? ` (${s.table})` : ""}`).join("; ");
  city.sourceLine = `Sources: ${srcs || "see notes"}.`.slice(0, 440);
  city.legendLine = "Solid = official census/statistics; hatched = AI-modelled estimate.";
  // Takeaways are built deterministically from the finished record's own numbers, so every figure in them is on the chart.
  // The model's own bullets are kept for reference only.
  city.modelKeyTakeaways = (parsed.keyTakeaways || []).slice(0, 4).map((t) => String(t).slice(0, 120));
  // The takeaway grid gives each bullet about 690px (about 95 characters at 13px): shorten the fallback group's long name.
  const shortTk = (t) => String(t).replace(/White Australian \(European, heritage unstated\)/g, "White Australian (heritage unstated)");
  city.keyTakeaways = deterministicTakeaways(city).slice(0, 4).map((t) => shortTk(t).slice(0, 120));
  city.methodNotes = (parsed.methodNotes || []).slice(0, 3).map((t) => String(t).slice(0, 160));
  // A modelled birthplace split always says so (the statistics office rarely publishes birthplace x ethnicity).
  if (city.groups.some((g) => g.birthplaceHatched) && !city.methodNotes.some((t) => /birth/i.test(t))) {
    city.methodNotes.unshift("Birthplace by ethnicity is not published as one cross-tab: the split is modelled from separate birthplace and ethnicity tables (hatched).");
    city.methodNotes = city.methodNotes.slice(0, 3);
  }
  const citySrc = String(parsed.popLaterSource || "");
  city.popNote = {
    cityAreaName: parsed.cityAreaName || city.cityName, cityPopM: city.pop2024M, cityYear: city.popYear, citySource: citySrc,
    popLaterYearRule: yr.rule, modelPopLaterYear: yr.modelYear,
    pop1980Year: parsed.pop1980Year || 1980, pop1980Source: parsed.pop1980Source || "",
    metroName: parsed.metroName || "", metroPopM: Number(parsed.metroPopM) || null, metroYear: parsed.metroYear || null, metroSource: parsed.metroSource || "",
    officialForeignerSharePct: officialF || null, officialForeignerSource: parsed.officialForeignerSource || "", foreignSharePct: Number(fShare.toFixed(2)),
  };
  let cityLabel = citySrc || String(yr.year);
  if (citySrc && !years(citySrc).includes(yr.year)) {
    // relabel a projection source with its target year instead of appending a second year
    cityLabel = /project|proyeksi/i.test(citySrc) && years(citySrc).length === 1
      ? citySrc.replace(/\b(19|20)\d{2}\b/, String(yr.year)) : `${citySrc}, ${yr.year}`;
  }
  city.popNote.text = `${city.popNote.cityAreaName} ${fmtM(city.pop2024M)} (city, ${cityLabel})` +
    (city.popNote.metroPopM && city.popNote.metroName && Math.abs(city.popNote.metroPopM - city.pop2024M) > 0.05
      ? ` · ${city.popNote.metroName} metro ≈ ${fmtM(city.popNote.metroPopM, 1)} (${city.popNote.metroSource || city.popNote.metroYear})` : "");
  city.sources = parsed.sources || [];
  // TM-ADD: validation flags come from the final check on the finished record (after the lump whitelist and name
  // clean-ups), so stale flags from before those steps are not shown.
  (city.groups || []).forEach((g) => { delete g.lumpFlag; });
  const finalIssues = checkV2(city);
  const lumpFinal = finalIssues.filter((m) => /combined\/regional lump/.test(m)).map((m) => (m.match(/^"(.+?)"/) || [])[1]);
  (city.groups || []).forEach((g) => {
    if (lumpFinal.includes(g.name)) g.lumpFlag = `Combined group "${g.name}" was not split into named census groups: treat as a remainder`;
  });
  if (issuesLeft !== finalIssues && JSON.stringify(issuesLeft) !== JSON.stringify(finalIssues)) city.preFinishIssues = issuesLeft;
  issuesLeft = finalIssues;
  city.validation = { issues: issuesLeft, passed: issuesLeft.length === 0, takeawaysSource: "deterministic from record",
    modelTakeawayMismatches: takeawayMismatches({ ...city, keyTakeaways: city.modelKeyTakeaways }) };
  // Flag (never silently fix) foreign income that still fails the check.
  issuesLeft.forEach((msg) => {
    const m = msg.match(/^"(.+?)" income per head/);
    const g = m && city.groups.find((x) => x.name === m[1]);
    if (g) g.plausibilityFlag = "Income per head below city average: unverified, treat with caution";
  });
  if (foreignHigh) {
    city.foreignShareFlag = `Foreign nationals shown at ${fShare.toFixed(2)}% vs official ${officialF}% (${parsed.officialForeignerSource || "official count"}): estimate, hatched`;
  }
  return city;
}
