// Prompt and sanitizer used for AI-generated cities.
// IMPORTANT: these must match the prompt and sanitizer inside explorer/index.html.
// When the explorer page is added to the repo, copy its Gemini prompt text and its
// sanitize/validate function here verbatim so cached cities and browser-key cities
// have the same shape. Until then this is a schema-compatible placeholder built from
// the fields the page reads (cityName, slug, headline, subtitle, currency, pop1980Label,
// pop2024M, incomeTotalB, wealthTotalT, regionLabel, regionSub, sourceLine,
// birthplaceMeta, subRegions, callouts, groups; pillar ids below).

export const PILLAR_IDS = ["equities", "realEstate", "pensions", "privateBiz", "otherNet"];

export function buildPrompt(city) {
  return `You are building a MODELLED dataset for a demographics and wealth Sankey chart of "${city}".
Return ONLY one JSON object with these keys:
cityName, slug, headline, subtitle, currency (symbol plus space), pop1980Label, pop2024M (number, millions),
incomeTotalB (number, billions, local currency), wealthTotalT (number, trillions, local currency),
regionLabel, regionSub, sourceLine, birthplaceMeta {local, domestic, foreign} (labels),
subRegions [{id, name, popShare}], callouts [string], groups [{id, name, color, popShare, incomeShare, wealthShare,
pillars {${PILLAR_IDS.join(", ")}} as shares of that group's wealth summing to 1, birthplace {local, domestic, foreign} shares}].
Shares are fractions 0-1. Name the public sources a researcher would use in sourceLine.
These numbers are modelled estimates, not published statistics.`;
}

const num = (v, lo, hi, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
const str = (v, max = 200) => String(v ?? "").replace(/[<>]/g, "").slice(0, max);

function normShares(arr, key) {
  const t = arr.reduce((s, g) => s + num(g[key], 0, 1), 0) || 1;
  arr.forEach((g) => (g[key] = num(g[key], 0, 1) / t));
}

export function sanitizeCity(raw) {
  if (!raw || typeof raw !== "object") throw new Error("not an object");
  const c = {
    cityName: str(raw.cityName, 80),
    slug: str(raw.slug || raw.cityName, 60).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    headline: str(raw.headline, 160),
    subtitle: str(raw.subtitle, 300),
    currency: str(raw.currency || "$", 6),
    pop1980Label: str(raw.pop1980Label, 60),
    pop2024M: num(raw.pop2024M, 0, 100),
    incomeTotalB: num(raw.incomeTotalB, 0, 1e6),
    wealthTotalT: num(raw.wealthTotalT, 0, 1e5),
    regionLabel: str(raw.regionLabel || "Area", 30),
    regionSub: str(raw.regionSub, 160),
    sourceLine: str(raw.sourceLine, 500) + " · AI-modelled estimates, not published figures.",
    birthplaceMeta: {
      local: str(raw.birthplaceMeta?.local || "Born locally", 40),
      domestic: str(raw.birthplaceMeta?.domestic || "Born elsewhere in country", 40),
      foreign: str(raw.birthplaceMeta?.foreign || "Born abroad", 40),
    },
    subRegions: (Array.isArray(raw.subRegions) ? raw.subRegions : []).slice(0, 8).map((r, k) => ({
      id: str(r.id || `r${k}`, 30), name: str(r.name, 50), popShare: num(r.popShare, 0, 1),
    })),
    callouts: (Array.isArray(raw.callouts) ? raw.callouts : []).slice(0, 6).map((s) => str(s, 240)),
    groups: (Array.isArray(raw.groups) ? raw.groups : []).slice(0, 10).map((g, k) => {
      const pillars = {};
      PILLAR_IDS.forEach((p) => (pillars[p] = num(g.pillars?.[p], 0, 1)));
      const pt = Object.values(pillars).reduce((a, b) => a + b, 0) || 1;
      PILLAR_IDS.forEach((p) => (pillars[p] /= pt));
      return {
        ...g,
        id: str(g.id || `g${k}`, 30), name: str(g.name, 50),
        color: /^#[0-9a-f]{6}$/i.test(g.color) ? g.color : "#888888",
        popShare: num(g.popShare, 0, 1), incomeShare: num(g.incomeShare, 0, 1), wealthShare: num(g.wealthShare, 0, 1),
        pillars,
      };
    }),
  };
  if (!c.cityName || c.groups.length < 2) throw new Error("incomplete city");
  ["popShare", "incomeShare", "wealthShare"].forEach((k) => normShares(c.groups, k));
  normShares(c.subRegions, "popShare");
  return c;
}
