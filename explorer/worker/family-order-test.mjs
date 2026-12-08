// Offline tests (v2f): colour families (European steel-slate, Chinese crimson, Southeast Asian green, South Asian,
// Middle Eastern ochre), shade separation, and the v2 stack order (Indigenous first ... Other foreign nationals last).
import { readFileSync } from 'node:fs';
import { applyEthnicPalette, resolveEthnicEntry, finishCity, ETHNIC_PALETTE } from './src/city-schema.js';
import { finishCityV2 } from './src/city-schema-v2.js';
let ok = true; const c = (b, m) => { console.log((b ? 'PASS ' : 'FAIL ') + m); ok = ok && b; };

const lab = (hex) => {
  const h = String(hex).replace('#', '');
  const v = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  const x = (0.4124 * v[0] + 0.3576 * v[1] + 0.1805 * v[2]) / 0.95047, y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], z = (0.0193 * v[0] + 0.1192 * v[1] + 0.9505 * v[2]) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
};
const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const hsl = (hex) => {
  const h = String(hex).replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let H = 0;
  if (mx !== mn) { const d = mx - mn; H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; if (H < 0) H += 360; }
  return H;
};
const byId = Object.fromEntries(ETHNIC_PALETTE.groups.map((e) => [e.id, e]));
const famOf = (e) => e.family || e.id;

// ---- palette families ----
const expectFam = (name, fam) => { const e = resolveEthnicEntry({ name }); c(famOf(e) === fam, `"${name}" -> ${e.id} (family ${famOf(e)}), want family ${fam}`); };
['English heritage', 'Irish heritage', 'Scottish heritage', 'Italian heritage', 'Greek heritage', 'German', 'Dutch', 'Maltese', 'Maltese Australians',
  'White Australian (European, heritage unstated)', 'British nationals', 'UK nationals', 'New Zealand nationals'].forEach((n) => expectFam(n, 'european'));
['Chinese Australians', 'PRC Chinese nationals', 'Hong Kong', 'Hongkongers', 'Hong Kong nationals', 'Taiwanese', 'Hokkien', 'Cantonese', 'Hakka', 'Teochew',
  'Chinese Indonesians', 'Malaysian Chinese', 'Chinese Malaysians', 'Anhui', 'Henan', 'Sichuan', 'Zhejiang', 'Shandong'].forEach((n) => expectFam(n, 'chinese'));
['Vietnamese Australians', 'Filipino', 'Malay', 'Malays', 'Indonesian', 'Javanese', 'Betawi', 'Sundanese', 'Batak', 'Minangkabau', 'Thai', 'Cambodian', 'Burmese', 'Lao',
  'Balinese', 'Ambonese', 'Acehnese'].forEach((n) => expectFam(n, 'other_asian'));
['Indian Australians', 'Indian nationals', 'Sri Lankan', 'Sri Lankan Australians', 'Pakistani', 'Bangladeshi', 'Tamil', 'Nepali'].forEach((n) => {
  const e = resolveEthnicEntry({ name: n }); c(['indian', 'pakistani', 'sinhalese', 'nepali'].includes(famOf(e)), `"${n}" -> ${e.id} (family ${famOf(e)}), want a South Asian family`);
});
['Lebanese Australians', 'Arab', 'Syrian'].forEach((n) => expectFam(n, 'arab'));
c(resolveEthnicEntry({ name: 'Malay' }).color === '#047857', 'Malay keeps teal green #047857 (Malaysian map rule)');
c(byId.betawi.color === '#41AA52', 'Betawi moved from cyan to SEA leaf green #41AA52');
c(resolveEthnicEntry({ name: 'Pakistani' }).color === '#8E1B4A', 'Pakistani keeps wine #8E1B4A (deliberate choice)');

// hue bands: Chinese crimson 335-15 (wrap), SEA green 75-170
const hueIn = (h, a, b) => (a <= b ? h >= a && h <= b : h >= a || h <= b);
ETHNIC_PALETTE.groups.filter((e) => e.family === 'chinese').forEach((e) => c(hueIn(hsl(e.color), 335, 15), `Chinese family ${e.id} ${e.color} hue ${hsl(e.color).toFixed(0)} is crimson`));
ETHNIC_PALETTE.groups.filter((e) => e.family === 'other_asian' && !['y1980'].includes(e.id)).forEach((e) => c(hueIn(hsl(e.color), 75, 172), `SEA family ${e.id} ${e.color} hue ${hsl(e.color).toFixed(0)} is green`));

// ---- saved records: order + shade separation ----
const load = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url))).city;
const recs = {
  Sydney: load('../../../city-posts/sydney/sydney_v2e_preview.json'),
  Melbourne: load('../../../city-posts/melbourne/melbourne_v2e_preview.json'),
  Jakarta: load('../../../city-posts/jakarta/v2/preview_jakarta.json'),
};
const IND = /\b(aboriginal|torres strait|indigenous|first nations)\b/i;
const isOther = (g) => /^other\b/i.test(g.name);
const famGroup = (g) => {
  const e = byId[g.paletteId]; const f = e ? famOf(e) : g.paletteId;
  if (['japanese', 'korean', 'mongolian'].includes(g.paletteId)) return 'east_asian';
  return { european: 'european', white: 'european', chinese: 'chinese', other_asian: 'southeast_asian', indian: 'south_asian', pakistani: 'south_asian', sinhalese: 'south_asian', nepali: 'south_asian', arab: 'middle_eastern' }[f] || f;
};
const summary = {};
for (const [city, rec] of Object.entries(recs)) {
  const before = {}; rec.groups.forEach((g) => { before[g.id] = ['pop1980', 'pop2024', 'income', 'wealth'].map((k) => g[k]).join(','); });
  const out = finishCity(JSON.parse(JSON.stringify(rec)));
  const gs = out.groups;
  c(gs.every((g) => before[g.id] === ['pop1980', 'pop2024', 'income', 'wealth'].map((k) => g[k]).join(',')), `${city}: reorder keeps every group's rounded values`);
  const ind = gs.filter((g) => IND.test(g.name) && !isOther(g));
  if (ind.length) c(gs.indexOf(ind[0]) === 0, `${city}: Indigenous is on top (${gs[0].name})`);
  const last = gs[gs.length - 1];
  c(isOther(last) && last.residency === 'foreign', `${city}: last group is Other foreign nationals (${last.name})`);
  const otherCit = gs.filter((g) => isOther(g) && g.residency !== 'foreign');
  otherCit.forEach((o) => {
    const i = gs.indexOf(o);
    c(gs.slice(i + 1).every((g) => isOther(g)), `${city}: citizen Other remainder "${o.name}" sits after all named families`);
  });
  // families adjacent
  const seq = gs.filter((g) => !(IND.test(g.name) && !isOther(g)) && !isOther(g)).map(famGroup);
  const seen = new Set(); let adj = true;
  seq.forEach((f, i) => { if (i && f !== seq[i - 1] && seen.has(f)) adj = false; seen.add(f); });
  c(adj, `${city}: colour families are adjacent: ${seq.join(' > ')}`);
  // within family: citizens before foreign, sizes descending within each
  const fams = [...new Set(seq)];
  fams.forEach((f) => {
    const mem = gs.filter((g) => !(IND.test(g.name) && !isOther(g)) && !isOther(g) && famGroup(g) === f);
    const flags = mem.map((g) => g.residency === 'foreign');
    c(!flags.some((x, i) => i && !x && flags[i - 1]), `${city}/${f}: foreign nationals straight after that family's citizen groups`);
    [false, true].forEach((fr) => { const part = mem.filter((g) => (g.residency === 'foreign') === fr); c(part.every((g, i) => !i || part[i - 1].pop2024 >= g.pop2024), `${city}/${f}: ${fr ? 'foreign' : 'citizen'} groups ordered by size`); });
  });
  const sizes = fams.map((f) => gs.filter((g) => !(IND.test(g.name) && !isOther(g)) && !isOther(g) && famGroup(g) === f).reduce((s, g) => s + g.pop2024, 0));
  c(sizes.every((s, i) => !i || sizes[i - 1] >= s - 1e-9), `${city}: families ordered largest first (${fams.map((f, i) => `${f} ${sizes[i].toFixed(1)}`).join(', ')})`);
  // shade separation within a colour family on this chart
  const named = gs.filter((g) => !isOther(g));
  for (let i = 0; i < named.length; i++) for (let j = i + 1; j < named.length; j++) {
    const a = named[i], b = named[j];
    if (a.paletteId === b.paletteId) continue; // same heritage entry (e.g. English heritage vs British nationals): told apart by the foreign-national hatch
    if (famGroup(a) === famGroup(b) && ['european', 'chinese', 'southeast_asian'].includes(famGroup(a))) {
      const d = dE(a.color, b.color);
      c(d >= 8, `${city}: ${famGroup(a)} shades ${a.name} ${a.color} vs ${b.name} ${b.color} dE ${d.toFixed(1)} >= 8`);
    }
  }
  // South Asian vs Chinese crimson on the same chart
  const sa = named.filter((g) => famGroup(g) === 'south_asian'), cn = named.filter((g) => famGroup(g) === 'chinese');
  sa.forEach((a) => cn.forEach((b) => c(dE(a.color, b.color) >= 10, `${city}: South Asian ${a.name} ${a.color} vs Chinese ${b.name} ${b.color} dE ${dE(a.color, b.color).toFixed(1)} >= 10`)));
  // Indigenous vs Middle Eastern ochre
  const me = named.filter((g) => famGroup(g) === 'middle_eastern');
  ind.forEach((a) => me.forEach((b) => c(dE(a.color, b.color) >= 15, `${city}: Indigenous ${a.color} vs ${b.name} ${b.color} dE ${dE(a.color, b.color).toFixed(1)} >= 15`)));
  summary[city] = gs.map((g) => `${g.shortName || g.name} [${IND.test(g.name) && !isOther(g) ? 'indigenous' : isOther(g) ? 'other' : famGroup(g)}${g.residency === 'foreign' ? ', foreign' : ''}] ${g.color}`);
}
// foreign nationals: own shade within the family when a citizen group of the same heritage is on the same chart
{
  const syd = finishCity(JSON.parse(JSON.stringify(recs.Sydney)));
  const brit = syd.groups.find((g) => /british nationals/i.test(g.name));
  const eng = syd.groups.find((g) => /english/i.test(g.name));
  c(brit && eng && brit.paletteId === eng.paletteId && dE(brit.color, eng.color) >= 8, `Sydney: British nationals ${brit && brit.color} distinct from English heritage ${eng && eng.color} (dE ${brit && eng ? dE(brit.color, eng.color).toFixed(1) : '-'})`);
  const euOthers = syd.groups.filter((g) => g !== brit && !isOther(g) && famGroup(g) === 'european');
  c(euOthers.every((g) => dE(brit.color, g.color) >= 8), `Sydney: British nationals shade >= dE 8 from the other European shades (${euOthers.map((g) => `${g.shortName} ${dE(brit.color, g.color).toFixed(1)}`).join(', ')})`);
  for (const [city, rec] of Object.entries(recs)) {
    const out = finishCity(JSON.parse(JSON.stringify(rec)));
    const ic = out.groups.find((g) => /^indian australians/i.test(g.name));
    const inf = out.groups.find((g) => /^indian nationals/i.test(g.name));
    if (ic && inf) c(dE(ic.color, inf.color) >= 8, `${city}: Indian nationals ${inf.color} distinct from Indian Australians ${ic.color} (dE ${dE(ic.color, inf.color).toFixed(1)})`);
  }
  const v1 = JSON.parse(JSON.stringify(load('../../../city-posts/sydney/sydney_v1_raw.json')));
  const v1o = finishCity(JSON.parse(JSON.stringify(v1)));
  c(!v1o.groups.some((g) => g.foreignShade), 'v1 record: no foreign-national shade override');
}
// v1 records keep their order
const v1 = JSON.parse(JSON.stringify(load('../../../city-posts/sydney/sydney_v1_raw.json')));
c(!(Number(v1.schemaVersion) >= 2), 'Sydney v1 raw record is not schema v2');
const v1out = finishCity(v1);
c(v1out.groups.map((g) => g.id).join() === v1.groups.map((g) => g.id).join(), 'v1 record (no schemaVersion 2) keeps the original group order');
Object.entries(summary).forEach(([k, v]) => { console.log(`-- ${k}`); v.forEach((x) => console.log('   ' + x)); });
console.log(ok ? 'ALL PASS' : 'SOME FAILED');
process.exitCode = ok ? 0 : 1;
