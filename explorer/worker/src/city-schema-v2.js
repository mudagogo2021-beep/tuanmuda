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
    if (!isRemainder && (COMBINED.test(name) || REGION_LUMP.test(name)))
      issues.push(`"${name}" is a combined/regional lump; split it into named census groups, or put the leftover in one remainder named "Other <country> citizens"`);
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
  const totPop = (parsed.groups || []).reduce((s, g) => s + (Number(g.pop2024) || 0), 0) || 100;
  const foreign = (parsed.groups || []).filter((g) => g.residency === "foreign");
  const officialF = Number(parsed.officialForeignerSharePct) || 0;
  const fShare = foreign.reduce((s, g) => s + (Number(g.pop2024) || 0), 0) / totPop * 100;
  const foreignHigh = foreign.length > 0 && officialF > 0 && fShare > officialF * 2;

  (parsed.groups || []).forEach((g) => {
    const isForeign = g.residency === "foreign";
    // Foreign country splits are modelled unless the group names a specific published table and year.
    const foreignCited = isForeign && g.popOfficial && namedTable(`${g.sourceNote || ""} ${g.foreignTable || ""}`);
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
  const yr = resolvePopLaterYear(parsed);
  city.popYear = yr.year;
  const srcs = (parsed.sources || []).slice(0, 6).map((s) => `${s.label}${s.table ? ` (${s.table})` : ""}`).join("; ");
  city.sourceLine = `Sources: ${srcs || "see notes"}.`.slice(0, 440);
  city.legendLine = "Solid = official census/statistics; hatched = AI-modelled estimate.";
  city.keyTakeaways = (parsed.keyTakeaways || []).slice(0, 4).map((t) => String(t).slice(0, 120));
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
  city.validation = { issues: issuesLeft, passed: issuesLeft.length === 0 };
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
