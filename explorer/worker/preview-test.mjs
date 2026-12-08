// Offline test (no key, no network): preview=1 must not read or write KV; non-preview still writes as before.
import w from './src/index.js';
import { readFileSync } from 'node:fs';
const v1 = JSON.parse(readFileSync(new URL('./preview-fixture.json', import.meta.url))).city;
const store = new Map(); const ops = [];
const KV = { get: async (k, t) => { ops.push('get ' + k); const v = store.get(k); return v == null ? null : (t === 'json' ? JSON.parse(v) : v); },
             put: async (k, v) => { ops.push('put ' + k); store.set(k, v); } };
const env = { CITIES: KV, GEMINI_API_KEY: 'test-not-a-key', MAX_AGE_DAYS: '365' };
let calls = 0;
const fake = (lumped) => {
  const c = JSON.parse(JSON.stringify(v1));
  c.groups.forEach((g) => Object.assign(g, { residency: 'citizen', pop1980Official: true, popOfficial: true, incomeOfficial: false, wealthOfficial: false, birthplaceOfficial: false, sourceNote: 'test' }));
  if (!lumped) {
    const a = c.groups.find((g) => g.id === 'arab_expat'); a.id = 'arab_indonesian'; a.name = 'Arab Indonesian'; a.shortName = 'Arab Indonesian';
    c.groups.push({ ...JSON.parse(JSON.stringify(a)), id: 'japanese_nat', name: 'Japanese nationals', shortName: 'Japanese nationals', residency: 'foreign', pop2024: 0.05, income: 0.2, pop1980: 0.02 });
    c.groups.push({ ...JSON.parse(JSON.stringify(a)), id: 'other_foreign', name: 'Other foreign nationals', shortName: 'Other foreign', residency: 'foreign', pop2024: 0.08, income: 0.3, pop1980: 0.05 });
  }
  Object.assign(c, { keyTakeaways: ['a 1%', 'b 2%', 'c 3%'], methodNotes: ['m'], popLaterYear: 2025, popLaterSource: 'BPS 2025 projection', pop1980Year: 1980, pop1980Source: 'SP1980',
    cityAreaName: 'DKI Jakarta', metroName: 'Jabodetabek', metroPopM: 34.5, metroYear: 2024, metroSource: 'BPS', sources: [{ label: 'BPS SP2010', table: 'ethnicity', year: 2010 }] });
  return c;
};
globalThis.fetch = async (url, init) => { calls++; const body = JSON.parse(init.body);
  const lumped = calls === 1 && body.systemInstruction.parts[0].text.includes('schema v2');
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(fake(lumped)) }] } }] }), { status: 200 }); };
const go = async (p) => { const r = await w.fetch(new Request('https://w' + p, { headers: { 'CF-Connecting-IP': '1.2.3.4' } }), env); return [r.status, await r.json()]; };
let ok = true; const check = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); ok = ok && c; };
let [s, a] = await go('/city?q=Jakarta&preview=1&refresh=1');
check(s === 200 && a.preview === true && a.version === null, 'preview returns 200 preview record');
check(ops.length === 0, 'preview made no KV get/put (ops: ' + ops.join(',') + ')');
check(calls === 2 && a.validation.rechecked, 'lumped first answer triggered one re-check');
check(a.city.schemaVersion === 2 && a.city.popYear === 2025 && /Jabodetabek/.test(a.city.popNote.text), 'v2 fields: popYear 2025 + metro note: ' + a.city.popNote.text);
check(a.city.groups.some((g) => g.pop2024 < 0.2), 'tiny foreign shares kept (no 0.2% floor)');
check(!a.city.sourceLine.includes('AI-modelled estimates, not published figures'), 'v2 source line names tables: ' + a.city.sourceLine);
const pre = ops.length; calls = 0;
[s, a] = await go('/city?q=Jakarta');
check(s === 200 && a.version === 1 && !a.preview && a.city.schemaVersion === undefined, 'non-preview generates v1 exactly as before');
check(ops.slice(pre).some((o) => o === 'put city:jakarta') && ops.slice(pre).some((o) => o === 'put index'), 'non-preview still writes city + index');
check(a.city.sourceLine.endsWith('AI-modelled estimates, not published figures.'), 'non-preview keeps v1 source note');
const n = calls; [s, a] = await go('/city?q=Jakarta');
check(a.cached === true && calls === n, 'non-preview cache hit unchanged');
process.exit(ok ? 0 : 1);
