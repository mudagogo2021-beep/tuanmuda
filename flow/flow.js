/* Census Flow Chart Maker: engine. Pure functions, no network, no keys.
 *   FlowChart.prepare(input) -> {ds, errors, warnings}   resolves palette colours, families, order, checks Muda's rules
 *   FlowChart.render(ds)     -> SVG string (3300 px wide for the full 4-column layout)
 *   FlowChart.parseCSV / fromCSVs / fontCSS / svgToPng
 * Port of build_sydney_abs_explorerflow_v2.py (same layout constants). One deliberate fix: each sub-region bar is scaled to
 * its own slot (the Python version scaled stacks by responses, so on a multi-response table they ran ~20-30% past the slot).
 */
(function (root) {
'use strict';
const P = root.TMPalette;
const FAMS_ORDER = ['Indigenous', 'European', 'Chinese', 'Southeast Asian', 'East Asian', 'South Asian', 'Middle Eastern', 'Pacific', 'African'];
const FAMRANK = (f) => { const i = FAMS_ORDER.indexOf(f); return i >= 0 ? i : (f === 'Other' ? 1002 : f === 'Unmatched' ? 1001 : 1000); };
const SEG = [
  { id: 'both_local', label: 'both parents born in {home}', short: 'both {homeShort}', op: 1.0 },
  { id: 'one_overseas', label: 'one parent born overseas', short: 'one overseas', op: 0.72 },
  { id: 'both_overseas', label: 'both parents born overseas', short: 'both overseas', op: 0.46 },
  { id: 'not_stated', label: 'parents\u2019 birthplace not stated', short: 'not stated', op: 0.22 }
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const pct = (n, d, p) => (100 * n / d).toFixed(p === undefined ? 1 : p) + '%';
const fold = (s) => (P ? P.fold(s) : String(s).toLowerCase().trim());

// ---------- family + indigenous rules ----------
const INDIGENOUS_RE = /\b(aboriginal|torres strait|indigenous|first nations|native americans?|american indians?|alaska natives?|orang asli|orang asal|dayak|kadazan|inuit|m[eé]tis|s[aá]mi|native hawaiians?)\b/i;
const INDIGENOUS_IDS = ['aboriginal_australian', 'orang_asli', 'indigenous_american', 'dayak_kadazan', 'inuit', 'first_nations', 'other_bumiputera'];
const FAMILY_OF = { european: 'European', white: 'European', chinese: 'Chinese', other_asian: 'Southeast Asian', malay: 'Southeast Asian', indian: 'South Asian', pakistani: 'South Asian', sinhalese: 'South Asian', nepali: 'South Asian', arab: 'Middle Eastern', kurdish: 'Middle Eastern', black: 'African', others: 'Other' };
const EAST_ASIAN_IDS = ['japanese', 'korean', 'mongolian'];
const PACIFIC_IDS = ['pacific_islander', 'samoan', 'papuan_melanesian'];
function displayFamily(entry, label) {
  if (!entry) return 'Other';
  if (entry.unmatched) return 'Unmatched';
  if (INDIGENOUS_IDS.indexOf(entry.id) >= 0 || (INDIGENOUS_RE.test(label || '') && PACIFIC_IDS.indexOf(entry.id) < 0 && entry.family !== 'european')) return 'Indigenous';
  if (EAST_ASIAN_IDS.indexOf(entry.id) >= 0) return 'East Asian';
  if (PACIFIC_IDS.indexOf(entry.id) >= 0) return 'Pacific';
  if (entry.id === 'malay' || entry.family === 'other_asian') return 'Southeast Asian';
  if (entry.id === 'not_stated') return 'Other';
  const f = entry.family || entry.id;
  if (FAMILY_OF[f]) return FAMILY_OF[f];
  return f.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
const SETTLER_RE = /^(australians?|americans?|canadians?|new zealanders?|kiwis?)( \(answer; heritage not stated\))?$/i;
const SETTLER_ID = { australian: 'australian', american: 'american' };
const LUMP_RE = /\b(expats?|expatriates?|foreigners?|non[- ]?citizens?|migrants?|immigrants?|foreign[- ]born|overseas[- ]born|born overseas|foreign nationals?|non[- ]?residents?)\b/i;
const COUNTRY = { 'uk': 'English', 'united kingdom': 'English', 'england': 'English', 'ireland': 'Irish', 'scotland': 'Scottish', 'wales': 'Welsh', 'germany': 'German', 'france': 'French', 'italy': 'Italian', 'greece': 'Greek', 'spain': 'Spanish', 'portugal': 'Portuguese', 'netherlands': 'Dutch', 'poland': 'Polish', 'russia': 'Russian', 'ukraine': 'Ukrainian', 'hungary': 'Hungarian', 'croatia': 'Croatian', 'serbia': 'Serbian', 'malta': 'Maltese', 'lebanon': 'Lebanese', 'egypt': 'Egyptian', 'turkey': 'Turkish', 'iran': 'Iranian', 'iraq': 'Iraqi', 'syria': 'Syrian', 'china': 'Chinese', 'hong kong': 'Chinese', 'taiwan': 'Taiwanese', 'india': 'Indian', 'sri lanka': 'Sri Lankan', 'pakistan': 'Pakistani', 'bangladesh': 'Bangladeshi', 'nepal': 'Nepali', 'vietnam': 'Vietnamese', 'philippines': 'Filipino', 'thailand': 'Thai', 'indonesia': 'Indonesian', 'malaysia': 'Malaysian', 'korea': 'Korean', 'south korea': 'Korean', 'japan': 'Japanese', 'mexico': 'Mexican', 'brazil': 'Brazilian', 'colombia': 'Colombian', 'cuba': 'Cuban', 'nigeria': 'Nigerian', 'ghana': 'Ghanaian', 'somalia': 'Somali', 'ethiopia': 'Ethiopian', 'kenya': 'Kenyan', 'south africa': 'South African', 'samoa': 'Samoan', 'new zealand': 'New Zealander', 'fiji': 'Pacific Islander' };
function cleanForColour(label) {
  let s = String(label).replace(/\(.*?\)/g, ' ').replace(/[-\s]*born\b/i, ' ').replace(/^\s*born in\s+/i, ' ').replace(/\s+/g, ' ').trim();
  const k = s.toLowerCase();
  return COUNTRY[k] || s || label;
}
function entryForGroup(g, kind) {
  // 1. explicit palette id (the Sydney preset; or `colour_as` holding an id)
  let id = g.paletteId || '';
  if (!id && g.colourAs) { const e0 = P.entry(String(g.colourAs).trim().toLowerCase().replace(/[\s-]+/g, '_')); if (e0) id = e0.id; }
  if (id && P.entry(id)) return { entry: P.entry(id), how: g.paletteId ? 'preset' : 'colour_as' };
  const name = g.label;
  // 2. national "ancestry" is never an ethnic group
  if (SETTLER_RE.test(name.trim())) {
    const already = /\(answer; heritage not stated\)$/i.test(name.trim());
    const nat = name.trim().replace(/ \(answer; heritage not stated\)$/i, '').replace(/s$/i, '');
    const sid = SETTLER_ID[nat.toLowerCase()];
    const e = (sid && P.entry(sid)) || P.entry('european');
    return { entry: e, how: 'national', already: already, renameTo: ({ australian: 'Australian', american: 'American', canadian: 'Canadian', 'new zealander': 'New Zealander', kiwi: 'New Zealander' }[nat.toLowerCase()] || nat) + ' (answer; heritage not stated)'};
  }
  const probe = g.colourAs ? { name: String(g.colourAs) } : { name: cleanForColour(name) };
  let e = P.resolve(probe);
  if (e && e.unmatched && /^\s*other\b/i.test(name)) e = P.entry('others');
  if (e && e.unmatched && /not (stated|itemised|specified)|unknown|unspecified|at sea/i.test(name)) e = P.entry('not_stated');
  return { entry: e, how: e && e.unmatched ? 'hash' : 'resolved' };
}

// ---------- prepare ----------
function prepare(input) {
  const S = Object.assign({ credit: '@youngsirmuda', dataQuality: 'official', multiResponse: false, home: '', homeShort: 'local', keepOrder: false }, input.settings || {});
  const errors = [], warnings = [];
  const ds = { S: S, then: null, now: null, parents: null, regions: null, hasThen: !!(input.then && input.then.length), keepOrder: !!input.keepOrder };
  const renamed = [];
  const lumped = [];
  const unmatched = [];
  function build(arr, kind) {
    const out = arr.filter((g) => Number(g.count) > 0).map((g, i) => {
      const o = Object.assign({}, g, { count: Number(g.count), orig: g.label, idx: i });
      const r = entryForGroup(o, kind);
      const e = r.entry;
      o.entry = e; o.color = e.color; o.paletteId = e.id; o.how = r.how;
      if (r.renameTo) { o.label = r.renameTo; if (!r.already) renamed.push(o.orig + ' \u2192 ' + o.label); else ds.nationalKept = true; }
      o.family = displayFamily(e, o.label);
      if (e.id === 'not_stated' || e.id === 'others') { o.family = 'Other'; }
      if (r.how === 'hash') unmatched.push(o.orig);
      const isOtherResidual = /^\s*other\b/i.test(o.label);
      if (!isOtherResidual && (e.id === 'foreigner' || (LUMP_RE.test(o.label) && (r.how === 'hash' || e.id === 'foreigner' || o.family === 'Other')))) lumped.push(o.orig);
      return o;
    });
    // order: Indigenous first, families by the v2 order, inside a family biggest first with "Other ..." last
    let list = out;
    if (!ds.keepOrder) list = list.slice().sort((a, b) => {
      const rank = (g) => (/\bnot stated$/i.test(g.label.trim()) ? 2 : /^\s*other\b/i.test(g.label) ? 1 : 0);
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      return b.count - a.count || a.idx - b.idx;
    });
    list = list.map((g, i) => Object.assign(g, { _o: i })).sort((a, b) => (FAMRANK(a.family) - FAMRANK(b.family)) || (a._o - b._o));
    return list;
  }
  if (ds.hasThen) ds.then = build(input.then, 'then');
  ds.now = build(input.now || [], 'now');
  if (!ds.now.length) errors.push('The "now" breakdown is empty. Load a CSV with group,count columns (counts above 0).');
  if (unmatched.length) warnings.push('No palette match for: ' + unmatched.join(', ') + '. Each got a fixed family-hash colour. Add a colour_as value (a palette name or id) to place it in the right family.');
  if (lumped.length) errors.push('Foreigners / expats / migrants must be split by country of origin, never lumped: ' + lumped.join(', ') + '. Replace with one row per origin (an explicitly labelled "Other \u2026" row is allowed).');
  if (renamed.length) warnings.push('National answers are not ethnic groups, so they are shown as the Census answer: ' + renamed.join('; ') + '.');
  ds.renamed = renamed;
  // totals
  const sum = (a) => a.reduce((s, g) => s + g.count, 0);
  ds.nowSum = sum(ds.now); ds.nowPersons = Number(S.nowPersons) > 0 ? Number(S.nowPersons) : ds.nowSum;
  if (ds.hasThen) { ds.thenSum = sum(ds.then); ds.thenPersons = Number(S.thenPersons) > 0 ? Number(S.thenPersons) : ds.thenSum; }
  // parents
  const byLabel = (list) => { const m = {}; list.forEach((g) => { m[fold(g.orig)] = g; m[fold(g.label)] = g; }); return m; };
  const nowBy = byLabel(ds.now);
  if (input.parents && Object.keys(input.parents).length) {
    ds.parents = {};
    Object.keys(input.parents).forEach((k) => { const g = nowBy[fold(k)]; if (g) ds.parents[g.orig] = input.parents[k].map(Number); else warnings.push('Parents\u2019 birthplace row "' + k + '" does not match any "now" group and is ignored.'); });
    ds.now.forEach((g) => {
      const v = ds.parents[g.orig];
      if (!v) { ds.parents[g.orig] = [0, 0, 0, g.count]; warnings.push('No parents\u2019 birthplace row for "' + g.label + '": counted as "not stated".'); return; }
      const t = v.reduce((s, x) => s + x, 0);
      if (Math.abs(t - g.count) > Math.max(2, g.count * 0.01)) warnings.push('Parents\u2019 birthplace for "' + g.label + '" adds to ' + fmt(t) + ' but its count is ' + fmt(g.count) + '; bars use the parents\u2019 numbers rescaled to the count.');
      const k = t > 0 ? g.count / t : 0; ds.parents[g.orig] = v.map((x) => x * k);
    });
  }
  // regions
  if (input.regions && input.regions.length) {
    ds.regions = input.regions.map((r) => {
      const v = {}; let miss = 0;
      ds.now.forEach((g) => { const raw = r.counts[g.orig] !== undefined ? r.counts[g.orig] : r.counts[g.label]; if (raw === undefined) miss++; v[g.orig] = Number(raw) || 0; });
      return { name: r.name, pop: Number(r.population) > 0 ? Number(r.population) : null, overseas: Number(r.overseas) > 0 ? Number(r.overseas) : null, v: v, miss: miss, code: r.code || r.name };
    });
    const colsFound = ds.regions[0] ? ds.now.length - ds.regions[0].miss : 0;
    if (!colsFound) { warnings.push('No sub-region column matched a "now" group name, so the sub-region column is hidden.'); ds.regions = null; }
    else {
      if (ds.regions[0].miss) warnings.push('Sub-region table has no column for ' + ds.regions[0].miss + ' "now" group(s); those count as 0 there.');
      ds.regions.forEach((r) => { r.sum = Object.keys(r.v).reduce((s, k) => s + r.v[k], 0); if (!r.pop) r.pop = r.sum; r.popGiven = !!(input.regions.find((x) => x.name === r.name) || {}).population; });
      if (!ds.keepOrder) {
        if (ds.regions.every((r) => r.overseas && r.popGiven)) ds.regions.sort((a, b) => b.overseas / b.pop - a.overseas / a.pop);
        else ds.regions.sort((a, b) => b.pop - a.pop);
      }
      ds.regions = ds.regions.filter((r) => r.sum > 0);
    }
  }
  // rules the page must keep true
  if (ds.now.length && ds.now.some((g) => g.family === 'Indigenous') && ds.now[0].family !== 'Indigenous') errors.push('Internal check failed: Indigenous is not the top bar.');
  if (!String(S.sources || '').trim()) errors.push('Sources are required: they are printed on every chart. Fill in the Sources box.');
  if (S.dataQuality === 'estimates' && !String(S.estimateNote || '').trim()) errors.push('You marked some figures as estimates: say which and how, in the Estimate note box. It is printed on the chart.');
  const greyShare = ds.now.filter((g) => g.family === 'Other').reduce((s, g) => s + g.count, 0) / (ds.nowSum || 1);
  if (greyShare > 0.2) warnings.push('"Other" groups make up ' + (100 * greyShare).toFixed(0) + '% of the now column. Splitting them out shows more of the picture.');
  ds.errors = errors; ds.warnings = warnings;
  return { ds: ds, errors: errors, warnings: warnings };
}

// ---------- text helpers ----------
let _ctx = null;
function measure(s, size, w) {
  if (!_ctx) _ctx = (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(10, 10) : document.createElement('canvas')).getContext('2d');
  _ctx.font = w + ' ' + size + 'px Inter, "IBM Plex Sans", sans-serif';
  return _ctx.measureText(s).width;
}
function wrapText(text, width, indent) {
  indent = indent || '';
  const words = String(text).trim().split(/\s+/);
  const chunks = [];
  words.forEach((w, i) => {
    if (i) chunks.push(' ');
    w.split(/(?<=\w[^\W\d]-)(?=\w*[^\W\d])/).forEach((p) => chunks.push(p));
  });
  const lines = []; chunks.reverse();
  while (chunks.length) {
    const cur = []; let curLen = 0;
    const ind = lines.length ? '' : indent, wd = width - ind.length;
    if (chunks[chunks.length - 1] === ' ' && lines.length) chunks.pop();
    while (chunks.length) { const l = chunks[chunks.length - 1].length; if (curLen + l <= wd) { cur.push(chunks.pop()); curLen += l; } else break; }
    if (chunks.length && chunks[chunks.length - 1].length > wd && !cur.length) { const c = chunks.pop(); cur.push(c.slice(0, wd)); chunks.push(c.slice(wd)); }
    while (cur.length && cur[cur.length - 1] === ' ') cur.pop();
    if (cur.length) lines.push(ind + cur.join(''));
  }
  return lines;
}
function spread(des, lo, hi, step) {
  const ys = [];
  des.forEach((d) => ys.push(ys.length ? Math.max(d, ys[ys.length - 1] + step) : Math.max(d, lo)));
  for (let i = ys.length - 1; i >= 0; i--) { const lim = i === ys.length - 1 ? hi : ys[i + 1] - step; ys[i] = Math.min(ys[i], lim); }
  return ys;
}
function layout(vals, top, bottom, pad, minslot) {
  let lo = 0, hi = 1;
  for (let it = 0; it < 60; it++) {
    const k = (lo + hi) / 2;
    const tot = vals.reduce((s, v) => s + Math.max(v * k, minslot - pad), 0) + pad * (vals.length - 1);
    if (tot < bottom - top) lo = k; else hi = k;
  }
  const k = lo; let y = top; const pos = [];
  vals.forEach((v) => { const h = v * k, slot = Math.max(h, minslot - pad); pos.push([y + (slot - h) / 2, h]); y += slot + pad; });
  return { k: k, pos: pos };
}

// ---------- takeaways ----------
function autoTakeaways(ds) {
  const S = ds.S, out = [], area = S.areaName || 'This area';
  const top = ds.now.filter((g) => g.family !== 'Other' && g.family !== 'Indigenous').slice().sort((a, b) => b.count - a.count).slice(0, 6);
  if (ds.hasThen && ds.thenPersons > 0 && ds.nowPersons > 0) {
    const a = ds.thenPersons, b = ds.nowPersons, ch = 100 * (b - a) / a;
    out.push(area + ' has ' + (b >= a ? 'grown' : 'changed') + ' from ' + (a / 1e6 >= 1 ? (a / 1e6).toFixed(2) + 'M' : fmt(a)) + ' people in ' + S.thenYear + ' to ' + (b / 1e6 >= 1 ? (b / 1e6).toFixed(2) + 'M' : fmt(b)) + ' in ' + S.nowYear + ' (' + (ch >= 0 ? 'up ' : 'down ') + Math.abs(ch).toFixed(0) + '%).');
  }
  if (top.length) out.push('Residents report ancestries from across the world: ' + top.map((g) => g.label.split(' (')[0] + ' ' + pct(g.count, ds.nowPersons)).join(', ') + ' (% of people' + (S.multiResponse ? '; up to two answers each' : '') + ').');
  const ind = ds.now.find((g) => g.family === 'Indigenous');
  if (ind) {
    const th = ds.hasThen && ds.then.find((g) => g.family === 'Indigenous');
    out.push(ind.label.replace(/ \(.*\)/, '') + ' people are ' + pct(ind.count, ds.nowPersons) + ' of residents in ' + S.nowYear + (th ? ', compared with ' + pct(th.count, ds.thenPersons) + ' in ' + S.thenYear : '') + '.');
  }
  if (ds.parents) {
    const t = [0, 0, 0, 0]; ds.now.forEach((g) => ds.parents[g.orig].forEach((v, i) => { t[i] += v; }));
    const T = t.reduce((s, v) => s + v, 0) || 1;
    out.push(pct(t[2], T) + ' of residents have both parents born overseas, ' + pct(t[1], T) + ' have one, and ' + pct(t[0], T) + ' have both parents born in ' + (S.home || 'the local area') + '.');
  }
  if (ds.regions && ds.regions.length > 2 && ds.regions.every((r) => r.overseas && r.popGiven)) {
    const hi = ds.regions[0], lo = ds.regions[ds.regions.length - 1];
    out.push('Sub-regions differ: ' + hi.name + ' has the highest share of residents born overseas (' + pct(hi.overseas, hi.pop, 0) + ') and ' + lo.name + ' the lowest (' + pct(lo.overseas, lo.pop, 0) + ').');
  } else if (ds.regions && ds.regions.length > 2) {
    const big = ds.regions.slice().sort((a, b) => b.pop - a.pop)[0];
    out.push(ds.regions.length + ' sub-regions are shown; ' + big.name + ' is the most populous (' + pct(big.pop, ds.regions.reduce((s, r) => s + r.pop, 0)) + ').');
  }
  return out.slice(0, 6);
}
function autoNotes(ds) {
  const S = ds.S, n = [];
  n.push(['How to read it:', 'population columns are full height and show shares of that year\u2019s population (100% to 100%); absolute totals are in the column headers.' +
    (ds.hasThen ? ' The dashed bands compare colour families then and now; they are not literal flows.' : '') +
    (S.multiResponse ? ' The ' + S.nowYear + ' breakdown is multi-response: people could give more than one answer, so labelled shares are % of people and add to more than 100%; bar heights show responses.' : '') +
    (ds.parents ? ' Birthplace shading shows where each group\u2019s parents were born.' : '') +
    ' Colours are fixed by the Tuan Muda palette and group ethnic families together (the file you load cannot change them).']);
  if ((ds.renamed && ds.renamed.length) || ds.nationalKept) n.push(['National answers:', 'a national label such as \u201cAustralian\u201d is shown as the answer exactly as given (heritage not stated); it is not treated as an ethnic group and nothing is reassigned.']);
  if (ds.hasThen && ds.then.length) n.push([(S.thenYear || 'Then') + ' column:', S.thenCaveat || ('the ' + S.thenYear + ' bars and the ' + S.nowYear + ' bars may use different categories or areas, so they are linked by colour family only.')]);
  if (S.dataQuality === 'estimates') n.push(['Estimates:', String(S.estimateNote || '').trim()]);
  (S.notes || []).forEach((x) => n.push(x));
  return n;
}
function parseNotesText(txt) {
  return String(txt || '').split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^([^:]{1,32}:)\s+(.*)$/); return m ? [m[1], m[2]] : ['Note:', l]; });
}

// ---------- render ----------
function render(ds) {
  const S = ds.S;
  const NW = 58, C3W = 74;
  const hasThen = ds.hasThen, hasPar = !!ds.parents, hasReg = !!ds.regions;
  let C1 = 0, C2, C3 = 0, C4 = 0;
  if (hasThen) { C1 = 700; C2 = 1500; } else C2 = 1100;
  let endX = C2 + NW;
  if (hasPar) { C3 = C2 + 560; endX = C3 + C3W; }
  if (hasReg) { C4 = hasPar ? C3 + C3W + 406 : C2 + NW + 800; endX = C4 + NW; }
  const W = hasReg ? Math.max(2900, C4 + 760) : Math.max(2900, endX + 500);
  const F = "Inter, 'IBM Plex Sans', sans-serif", SERIF = "'Libre Baskerville', Georgia, serif";
  const DARK = '#0F172A', MUTE = '#64748B', SLATE = '#334155';
  const out = [];
  const T = (x, y, s, size, w, fill, anchor, fam, extra) => out.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${fam || F}" font-size="${size}" font-weight="${w || 400}" fill="${fill || DARK}" text-anchor="${anchor || 'start'}" ${extra || ''}>${s}</text>`);
  const fit = (s, size, w, maxW) => { let z = size; while (z > 20 && measure(s, z, w) > maxW) z -= 1; return z; };
  const pill = (cx, cy, s, size, col) => {
    const wd = measure(s, size, 700) + 24, h = size + 12;
    out.push(`<rect x="${(cx - wd / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${wd.toFixed(1)}" height="${h}" rx="${(h / 2).toFixed(1)}" fill="#FFFFFF" fill-opacity="0.96" stroke="#CBD5E1" stroke-width="1.5"/>`);
    T(cx, cy + size * 0.35, esc(s), size, 700, col, 'middle');
  };
  const ribbon = (x0, y0, h0, x1, y1, h1, col, op) => { const cx = (x0 + x1) / 2; out.push(`<path d="M${x0},${y0.toFixed(2)} C${cx},${y0.toFixed(2)} ${cx},${y1.toFixed(2)} ${x1},${y1.toFixed(2)} L${x1},${(y1 + h1).toFixed(2)} C${cx},${(y1 + h1).toFixed(2)} ${cx},${(y0 + h0).toFixed(2)} ${x0},${(y0 + h0).toFixed(2)} Z" fill="${col}" fill-opacity="${op}"/>`); };
  const dark = (c) => ['#95B1C6', '#8AA3B5', '#A3A9B3', '#7E96A6'].indexOf(c.toUpperCase()) >= 0 ? '#4B6276' : c;
  const famCol = {};
  [].concat(ds.then || [], ds.now).forEach((g) => { if (!famCol[g.family]) famCol[g.family] = g.color; });
  const pal = (id, d) => (P.entry(id) ? P.entry(id).color : d);
  Object.assign(famCol, { Indigenous: pal('aboriginal_australian', famCol.Indigenous), European: pal('english_british', famCol.European), Chinese: pal('chinese', famCol.Chinese), 'South Asian': pal('indian', famCol['South Asian']), 'Southeast Asian': pal('filipino', famCol['Southeast Asian']), 'East Asian': pal('korean', famCol['East Asian']), 'Middle Eastern': pal('levantine', famCol['Middle Eastern']), Pacific: pal('pacific_islander', famCol.Pacific), African: pal('southern_central_african', famCol.African), Other: '#6B7280' });
  Object.keys(famCol).forEach((k) => { if (!famCol[k]) delete famCol[k]; });
  const otherCol = (g) => (g.family === 'Other' ? '#4B5563' : dark(g.color));

  // ---- header ----
  const title = S.title || 'Census flow';
  T(100, 108, esc(title), fit(title, 76, 700, W - 200) , 700, DARK, 'start', SERIF);
  // measure for serif uses sans metrics; keep title short enough (input is limited), so fit() is only a safety net
  const sub = S.subtitle || '';
  T(100, 163, esc(sub), fit(sub, 31, 400, W - 200), 400, '#475569');
  out.push(`<line x1="100" y1="195" x2="${W - 100}" y2="195" stroke="#E2E8F0" stroke-width="2"/>`);
  const areaLine = S.areaLine || ((S.areaName || '') + ' ' + (ds.nowPersons / 1e6 >= 1 ? (ds.nowPersons / 1e6).toFixed(2) + 'M' : fmt(ds.nowPersons)));
  T(100, 250, `${esc(areaLine)} <tspan font-weight="400" fill="#475569">${esc(S.areaNote || '')}</tspan>`, 34, 700, DARK);
  T(100, 305, 'KEY TAKEAWAYS', 23, 700, MUTE, 'start', F, 'letter-spacing="2"');
  let bul = (S.takeaways && S.takeaways.length) ? S.takeaways : autoTakeaways(ds);
  bul = bul.slice(0, 6);
  let rowY = 355, lastRowTop = 355, lastRowLines = 2;
  for (let r = 0; r * 2 < bul.length; r++) {
    let maxL = 1;
    [0, 1].forEach((c) => {
      const b = bul[r * 2 + c]; if (!b) return;
      const x = 100 + c * 1140;
      const lines = wrapText(b, 62);
      lines.forEach((ln, j) => { if (j === 0) T(x, rowY, '\u25CF', 18, 400, DARK, 'start', F, 'dy="-2"'); T(x + 36, rowY + j * 36, esc(ln), 27, 400, DARK); });
      maxL = Math.max(maxL, lines.length);
    });
    lastRowTop = rowY; lastRowLines = maxL;
    rowY += Math.max(100, (maxL - 1) * 36 + 28);
  }
  // legend (top right)
  const LX0 = W - 810, LH = hasPar ? 236 : 150;
  out.push(`<rect x="${LX0}" y="290" width="710" height="${LH}" rx="14" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="2"/>`);
  T(LX0 + 28, 332, 'LEGEND', 22, 700, MUTE, 'start', F, 'letter-spacing="2"');
  out.push(`<rect x="${LX0 + 28}" y="352" width="30" height="22" fill="${SLATE}"/>`);
  const l1 = S.legend1 || (S.dataQuality === 'estimates' ? 'Includes estimates (see notes)' : 'Solid = official counts as supplied');
  const l2 = S.legend2 || (S.dataQuality === 'estimates' ? 'Sources and estimate note below' : 'Sources below; nothing modelled by this tool');
  T(LX0 + 72, 371, esc(l1), 23, 600, SLATE); T(LX0 + 72, 402, esc(l2), 21, 400, MUTE);
  if (hasPar) {
    T(LX0 + 28, 446, 'Parents\u2019 birthplace shading (darker to lighter):', 21, 600, SLATE);
    const labs = ['both parents born in ' + (S.home || 'the local area'), 'one parent overseas', 'both parents overseas', 'not stated'];
    SEG.forEach((s, n) => { const x = LX0 + 28 + (n % 2) * 340, y = 468 + Math.floor(n / 2) * 32; out.push(`<rect x="${x}" y="${y - 18}" width="22" height="22" fill="${SLATE}" fill-opacity="${s.op}"/>`); T(x + 30, y, esc(labs[n]), 20, 500, MUTE); });
  }

  // ---- columns ----
  const HY = Math.max(690, lastRowTop + (lastRowLines - 1) * 36 + 63);
  const hdr = [];
  if (hasThen) hdr.push([C1 + NW / 2, S.thenTitle || (S.thenYear + ' Then'), S.thenSub || (fmt(ds.thenPersons) + ' people'), S.thenNote || '100% of population \u00b7 dashed = then vs now, not a flow']);
  hdr.push([C2 + NW / 2, S.nowTitle || (S.nowYear + ' Now'), S.nowSub || (fmt(ds.nowPersons) + ' people'), S.nowNote || ('100% of ' + (S.multiResponse ? 'responses \u00b7 labels show % of people' : 'population'))]);
  if (hasPar) hdr.push([C3 + C3W / 2, S.parentsTitle || 'Parents\u2019 Birthplace', S.parentsSub || 'each group split', S.parentsNote || ('both / one / neither parent born in ' + (S.home || 'the local area'))]);
  if (hasReg) hdr.push([C4 + NW / 2, S.regionTitle || 'Sub-Region', S.regionSub || (ds.regions.length + ' areas'), S.regionNote || 'stacked by group']);
  hdr.forEach(([cx, t1, t2, t3]) => { T(cx, HY, esc(t1), 36, 800, DARK, 'middle'); T(cx, HY + 34, esc(t2), 26, 500, MUTE, 'middle'); T(cx, HY + 64, esc(t3), 22, 400, MUTE, 'middle', F, 'font-style="italic"'); });
  const top = HY + 120, bot = top + 1500, PAD = 6, MINS = 36;
  const L2 = layout(ds.now.map((g) => g.count), top, bot, PAD, MINS);
  const Lpos = ds.now.map((g, i) => L2.pos[i]);
  const slot = (p) => { const sl = Math.max(p[1], MINS - PAD); return [p[0] - (sl - p[1]) / 2, p[0] - (sl - p[1]) / 2 + sl]; };
  let Epos = null;
  if (hasThen) {
    const L1 = layout(ds.then.map((g) => g.count), top, bot, PAD, MINS); Epos = L1.pos;
    const dashed = (x0, y0, y1, x1, z0, z1, col, op) => {
      const cx = (x0 + x1) / 2;
      out.push(`<path d="M${x0},${y0.toFixed(1)} C${cx},${y0.toFixed(1)} ${cx},${z0.toFixed(1)} ${x1},${z0.toFixed(1)} L${x1},${z1.toFixed(1)} C${cx},${z1.toFixed(1)} ${cx},${y1.toFixed(1)} ${x0},${y1.toFixed(1)} Z" fill="${col}" fill-opacity="${op}"/>`);
      [[y0, z0], [y1, z1]].forEach(([a, b]) => out.push(`<path d="M${x0},${a.toFixed(1)} C${cx},${a.toFixed(1)} ${cx},${b.toFixed(1)} ${x1},${b.toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.4" stroke-dasharray="9 7" stroke-opacity="0.85"/>`));
    };
    const famsAll = []; [].concat(ds.then, ds.now).forEach((g) => { if (famsAll.indexOf(g.family) < 0) famsAll.push(g.family); });
    famsAll.sort((a, b) => FAMRANK(a) - FAMRANK(b));
    famsAll.forEach((fam) => {
      const ey = ds.then.map((g, i) => [g, i]).filter(([g]) => g.family === fam).map(([g, i]) => slot(Epos[i]));
      const ay = ds.now.map((g, i) => [g, i]).filter(([g]) => g.family === fam).map(([g, i]) => slot(Lpos[i]));
      if (!ey.length || !ay.length) return;
      dashed(C1 + NW, Math.min(...ey.map((v) => v[0])), Math.max(...ey.map((v) => v[1])), C2, Math.min(...ay.map((v) => v[0])), Math.max(...ay.map((v) => v[1])), famCol[fam] || '#6B7280', fam !== 'Other' ? 0.09 : 0.06);
    });
    ds.then.forEach((g, i) => { const [y0, h] = Epos[i]; out.push(`<rect x="${C1}" y="${y0.toFixed(2)}" width="${NW}" height="${Math.max(h, 1.6).toFixed(2)}" fill="${g.color}"/>`); });
  }
  // sub-region layout
  let RL = null, regSlot = null;
  if (hasReg) { RL = layout(ds.regions.map((r) => r.pop), top, bot, PAD, 0); }   // same 6 px gap as the population columns
  // ribbons: now -> parents
  const segPos = {};
  if (hasPar) {
    ds.now.forEach((g, i) => {
      const [y0] = Lpos[i]; let cur = y0;
      SEG.forEach((s, si) => {
        const v = ds.parents[g.orig][si], hh = v * L2.k;
        if (v > 0) { ribbon(C2 + NW, cur, hh, C3, cur, hh, g.color, g.family !== 'Other' ? 0.16 + 0.26 * s.op : 0.14 + 0.14 * s.op); segPos[g.orig + '|' + s.id] = [cur, hh]; }
        cur += hh;
      });
    });
  }
  // ribbons: (parents|now) -> region, stacked by group inside each region slot
  const stack = [];
  if (hasReg) {
    const subCur = ds.regions.map((r, i) => RL.pos[i][0]);
    const totBy = {}; ds.now.forEach((g) => { totBy[g.orig] = ds.regions.reduce((s, r) => s + r.v[g.orig], 0) || 1; });
    const sx = hasPar ? C3 + C3W : C2 + NW;
    ds.now.forEach((g, gi) => {
      const [y0, h] = Lpos[gi]; let cur = y0;
      ds.regions.forEach((r, i) => {
        const v = r.v[g.orig]; if (v <= 0) return;
        const hl = h * v / totBy[g.orig], hr = RL.pos[i][1] * v / (r.sum || 1);
        ribbon(sx, cur, hl, C4, subCur[i], hr, g.color, g.family === 'Other' ? 0.28 : 0.40);
        stack.push([g.color, subCur[i], hr]); subCur[i] += hr; cur += hl;
      });
    });
  }
  // bars
  ds.now.forEach((g, i) => {
    const [y0, h] = Lpos[i]; out.push(`<rect x="${C2}" y="${y0.toFixed(2)}" width="${NW}" height="${Math.max(h, 1.6).toFixed(2)}" fill="${g.color}"/>`);
    if (hasPar) SEG.forEach((s) => { const p = segPos[g.orig + '|' + s.id]; if (p) out.push(`<rect x="${C3}" y="${p[0].toFixed(2)}" width="${C3W}" height="${Math.max(p[1], 0.8).toFixed(2)}" fill="${g.color}" fill-opacity="${s.op}"/>`); });
  });
  stack.forEach(([col, ry, hr]) => out.push(`<rect x="${C4}" y="${ry.toFixed(2)}" width="${NW}" height="${Math.max(hr, 0.8).toFixed(2)}" fill="${col}"/>`));
  // segment pills
  if (hasPar) ds.now.forEach((g) => SEG.forEach((s) => {
    const p = segPos[g.orig + '|' + s.id]; if (!p || p[1] < 30) return;
    const share = 100 * ds.parents[g.orig][SEG.indexOf(s)] / g.count;
    const shortTxt = s.short.replace('{homeShort}', S.homeShort || 'local');
    pill(C3 + C3W / 2, p[0] + p[1] / 2, p[1] < 44 ? share.toFixed(0) + '%' : share.toFixed(0) + '% ' + shortTxt, 23, otherCol(g));
  }));
  // label pills
  const labelPills = (list, pos, xBar, denom) => {
    const des = list.map((g, i) => pos[i][0] + pos[i][1] / 2);
    const ys = spread(des, top, bot + 8, 40), x1 = xBar - 44;
    // space available to the left of this column's pills (between the 1981 bar / family brackets and this column)
    const avail = (xBar === C2 && hasThen) ? (C2 - 44) - (C1 + NW + 40) : 1e9;
    list.forEach((g, i) => {
      const yl = ys[i], d = des[i], p = 100 * g.count / denom, col = otherCol(g);
      const ptxt = p.toFixed(1) + '%';
      let l1 = g.label, l2 = '';
      const oneLine = measure(g.label, 27, 700) + 12 + measure(ptxt, 27, 800) + 30;
      if (oneLine > avail) {   // too long: break the bracketed note onto a second line
        const m = g.label.match(/^(.*?)\s*(\([^()]*\))$/);
        if (m) { l1 = m[1]; l2 = m[2]; }
      }
      const wd = Math.max(measure(l1, 27, 700), measure(l2, 25, 600)) + 12 + measure(ptxt, 27, 800) + 30;
      out.push(`<path d="M${x1.toFixed(1)},${yl.toFixed(1)} L${xBar - 18},${yl.toFixed(1)} L${xBar - 6},${d.toFixed(1)} L${xBar},${d.toFixed(1)}" fill="none" stroke="#94A3B8" stroke-width="1.6"/>`);
      const two = !!l2, top_ = two ? yl - 30 : yl - 18, hgt = two ? 60 : 36;
      out.push(`<rect x="${(x1 - wd).toFixed(1)}" y="${top_.toFixed(1)}" width="${wd.toFixed(1)}" height="${hgt}" rx="${two ? 22 : 18}" fill="#FFFFFF" fill-opacity="0.97" stroke="#CBD5E1" stroke-width="1.5"/>`);
      if (!two) out.push(`<text x="${(x1 - wd + 15).toFixed(1)}" y="${(yl + 9.5).toFixed(1)}" font-family="${F}" font-size="27"><tspan font-weight="700" fill="${DARK}">${esc(g.label)}</tspan><tspan font-weight="800" fill="${col}" dx="12">${ptxt}</tspan></text>`);
      else {
        out.push(`<text x="${(x1 - wd + 15).toFixed(1)}" y="${(yl - 3).toFixed(1)}" font-family="${F}" font-size="27"><tspan font-weight="700" fill="${DARK}">${esc(l1)}</tspan><tspan font-weight="800" fill="${col}" dx="12">${ptxt}</tspan></text>`);
        out.push(`<text x="${(x1 - wd + 15).toFixed(1)}" y="${(yl + 23).toFixed(1)}" font-family="${F}" font-size="25" font-weight="600" fill="#334155">${esc(l2)}</text>`);
      }
    });
  };
  labelPills(ds.now, Lpos, C2, ds.nowPersons);
  if (hasThen) {
    labelPills(ds.then, Epos, C1, ds.thenPersons);
    // family brackets
    const items = [];
    FAMS_ORDER.concat(Array.from(new Set(ds.then.map((g) => g.family))).filter((f) => FAMS_ORDER.indexOf(f) < 0)).forEach((fam) => {
      if (fam === 'Other' || !ds.then.some((g) => g.family === fam)) return;
      const ey = ds.then.map((g, i) => [g, i]).filter(([g]) => g.family === fam).map(([g, i]) => slot(Epos[i]));
      items.push([fam, Math.min(...ey.map((v) => v[0])) + 2, Math.max(...ey.map((v) => v[1])) - 2]);
    });
    const labs = spread(items.map((x) => (x[1] + x[2]) / 2), 0, 1e9, 28), BX = C1 + NW + 16;
    items.forEach(([fam, y0, y1], i) => {
      const ly = labs[i], c = famCol[fam] || '#6B7280';
      out.push(`<rect x="${BX}" y="${y0.toFixed(1)}" width="8" height="${(y1 - y0).toFixed(1)}" rx="4" fill="${c}"/>`);
      const ym = (y0 + y1) / 2;
      if (Math.abs(ly - ym) > 6 && fam !== 'Indigenous') out.push(`<path d="M${BX + 8},${ym.toFixed(1)} L${BX + 20},${ly.toFixed(1)}" stroke="${c}" stroke-width="2" fill="none"/>`);
      if (fam !== 'Indigenous') T(BX + 24, ly + 8, esc(fam.toUpperCase()), 21, 800, dark(c), 'start', F, 'letter-spacing="1.5"');
    });
  }
  // sub-region labels: each block is centred on its own bar. Bars stay true to scale; only the text moves or shrinks.
  // Blocks are packed top to bottom with the smallest possible shift from the bar centres (isotonic regression on
  // desired position minus cumulative minimum spacing), so a label only moves when its neighbours leave no room.
  if (hasReg) {
    const bars = ds.regions.map((r, i) => [RL.pos[i][0], RL.pos[i][0] + RL.pos[i][1]]);
    const cys = bars.map((b) => (b[0] + b[1]) / 2);
    const SA_POP = ds.regions.reduce((s, r) => s + r.pop, 0);
    const items = ds.regions.map((r) => {
      const top2 = ds.now.filter((g) => g.family !== 'Other').slice().sort((a, b) => r.v[b.orig] - r.v[a.orig]).slice(0, 2);
      const t2 = top2.map((g) => `<tspan fill="${g.color}" font-weight="800">\u25A0</tspan> ${esc(g.label.split(' (')[0])} ${pct(r.v[g.orig], (r.popGiven ? r.pop : r.sum) || 1, 0)}`).join('   ');
      const l3 = (r.popGiven ? fmt(r.pop) + ' people' : '') + (r.overseas && r.popGiven ? ' \u00b7 born overseas ' + pct(r.overseas, r.pop, 0) : '');
      return { r: r, t2: t2, l3: l3 };
    });
    // text extents from the browser (fonts loaded): ink top/bottom of each line relative to its baseline, per unit scale
    const meas = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    meas.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px');
    document.body.appendChild(meas);
    const ink = (txt, size, w) => {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('font-family', F); t.setAttribute('font-size', size); t.setAttribute('font-weight', w); t.setAttribute('x', 0); t.setAttribute('y', 0);
      t.textContent = txt; meas.appendChild(t);
      let bb; try { bb = t.getBBox(); } catch (e) { bb = { y: -size * 0.8, height: size }; }
      meas.removeChild(t);
      return [bb.y, bb.y + bb.height];
    };
    // line layout at scale 1 (baseline offsets from the block centre reference ly, same as the v2 chart): title ly-14, mix ly+18, people ly+46
    const BASE = { title: -14, mix: 18, people: 46 };
    const blockOf = (it, s) => {
      const lines = [['title', it.r.name, 31, 800], ['mix', 'x', 24, 600]];
      if (it.l3) lines.push(['people', 'people', 23, 500]);
      let t = 1e9, b = -1e9;
      lines.forEach(([k, txt, size, w]) => { const e = ink(txt, size * s, w); t = Math.min(t, BASE[k] * s + e[0]); b = Math.max(b, BASE[k] * s + e[1]); });
      return { top: t, bot: b };   // relative to ly
    };
    // per-block scale: every block starts at 1; while a label has to move off its bar centre by more than 3 px,
    // shrink the blocks involved (never below 0.55), so small regions get smaller text and big ones keep full size.
    const GAPL = 6, n = items.length;
    const scales = items.map(() => 1);
    let res = null;
    for (let iter = 0; iter < 40; iter++) {
      const bl = items.map((it, i) => blockOf(it, scales[i]));
      const c = bl.map((b) => (b.top + b.bot) / 2);
      const h = bl.map((b) => b.bot - b.top);
      const des = cys.map((cy, i) => cy - c[i]);
      const sep = []; for (let i = 0; i < n - 1; i++) sep.push((h[i] + h[i + 1]) / 2 + c[i] - c[i + 1] + GAPL);
      const cum = [0]; for (let i = 0; i < n - 1; i++) cum.push(cum[i] + sep[i]);
      const y = des.map((d, i) => d - cum[i]);
      const blocks = [];
      y.forEach((v) => {
        blocks.push({ sum: v, cnt: 1, val: v });
        while (blocks.length > 1 && blocks[blocks.length - 2].val > blocks[blocks.length - 1].val) {
          const b2 = blocks.pop(), b1 = blocks.pop();
          const cnt = b1.cnt + b2.cnt; blocks.push({ sum: b1.sum + b2.sum, cnt: cnt, val: (b1.sum + b2.sum) / cnt });
        }
      });
      const z = []; blocks.forEach((b) => { for (let k = 0; k < b.cnt; k++) z.push(b.val); });
      let ly = z.map((v, i) => v + cum[i]);
      const shiftTop = (top - 4) - Math.min(...ly.map((v, i) => v + bl[i].top));
      if (shiftTop > 0) ly = ly.map((v) => v + shiftTop);
      const shiftBot = Math.max(...ly.map((v, i) => v + bl[i].bot)) - (bot + 4);
      if (shiftBot > 0) ly = ly.map((v) => v - shiftBot);
      const disp = ly.map((v, i) => Math.abs(v - des[i]));
      res = { ly: ly, bl: bl, disp: disp };
      if (Math.max(...disp) <= 3) break;
      let changed = false;
      for (let i = 0; i < n; i++) {
        if (disp[i] > 3 && scales[i] > 0.55) { scales[i] = Math.max(0.55, scales[i] - 0.05); changed = true; }
        // a neighbour that is squeezed against a moved label also yields a little
        if (i > 0 && disp[i] > 3 && disp[i - 1] > 3 && scales[i - 1] > 0.55) { scales[i - 1] = Math.max(0.55, scales[i - 1] - 0.025); changed = true; }
      }
      if (!changed) break;
    }
    const best = res;
    document.body.removeChild(meas);
    items.forEach((it, i) => {
      const ly = best.ly[i], cy = cys[i], s = scales[i];
      const inkC = ly + (best.bl[i].top + best.bl[i].bot) / 2;
      const moved = Math.abs(inkC - cy) > 3;
      const x0 = C4 + NW + 4, x1 = C4 + NW + 26;
      if (moved) out.push(`<path d="M${x0},${cy.toFixed(1)} L${(x0 + 11).toFixed(1)},${cy.toFixed(1)} L${(x1 - 8).toFixed(1)},${inkC.toFixed(1)} L${x1},${inkC.toFixed(1)}" stroke="#94A3B8" stroke-width="1.6" fill="none"/>`);
      else out.push(`<path d="M${x0},${cy.toFixed(1)} L${x1},${cy.toFixed(1)}" stroke="#94A3B8" stroke-width="1.6" fill="none"/>`);
      const X = C4 + NW + 36;
      T(X, ly + BASE.title * s, esc(it.r.name) + ` <tspan fill="${SLATE}" font-size="${(27 * s).toFixed(1)}">${pct(it.r.pop, SA_POP)}</tspan>`, +(31 * s).toFixed(1), 800, DARK);
      T(X, ly + BASE.mix * s, it.t2, +(24 * s).toFixed(1), 600, '#334155');
      if (it.l3) T(X, ly + BASE.people * s, esc(it.l3), +(23 * s).toFixed(1), 500, MUTE);
    });
    ds.regionLabelScales = scales;
  }
  // ---- footer ----
  const FY = bot + 70;
  out.push(`<line x1="100" y1="${FY}" x2="${W - 100}" y2="${FY}" stroke="#CBD5E1" stroke-width="2"/>`);
  const notes = (S.notesFull ? S.notes : autoNotes(ds)).slice();
  notes.push(['Sources:', String(S.sources || 'SOURCES NOT PROVIDED')]);
  const wrapW = Math.floor(205 * (W - 200) / 3100);
  let yy = FY + 54;
  notes.forEach(([bold, txt]) => {
    wrapText(txt, wrapW, ' '.repeat(bold.length + 2)).forEach((ln, li) => {
      if (li === 0) T(100, yy, `<tspan font-weight="700" fill="${DARK}">${esc(bold)}</tspan> ${esc(ln.trim())}`, 24, 400, '#334155');
      else T(100, yy, esc(ln), 24, 400, '#334155');
      yy += 35;
    });
    yy += 8;
  });
  T(W - 100, yy + 22, esc(S.credit || ''), 42, 800, DARK, 'end');
  const H = Math.round(yy + 70);
  const summary = { W: W, H: H, now: ds.now.map((g) => ({ label: g.label, count: g.count, color: g.color, family: g.family, share: 100 * g.count / ds.nowPersons })), then: (ds.then || []).map((g) => ({ label: g.label, count: g.count, color: g.color, family: g.family, share: 100 * g.count / ds.thenPersons })), regions: (ds.regions || []).map((r) => r.name) };
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#FFFFFF"/>` + out.join('\n') + '</svg>', summary: summary };
}

// ---------- CSV ----------
function parseCSV(text) {
  text = String(text).replace(/^\uFEFF/, '');
  const delim = (text.split('\n')[0].match(/\t/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? '\t' : ((text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',');
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === delim) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim() !== ''));
}
const num = (s) => { const v = parseFloat(String(s).replace(/[,\s]/g, '').replace(/^\$/, '')); return isFinite(v) ? v : NaN; };
function table(text, name, errors) {
  const rows = parseCSV(text); if (rows.length < 2) { errors.push(name + ': needs a header row and at least one data row.'); return null; }
  const head = rows[0].map((h) => fold(h).replace(/ /g, '_'));
  return { head: head, raw: rows[0].map((h) => String(h).trim()), rows: rows.slice(1) };
}
function fromCSVs(files, settings) {
  const errors = [], input = { settings: Object.assign({}, settings), then: null, now: null, parents: null, regions: null };
  const groups = (t, name) => {
    const gi = t.head.findIndex((h) => ['group', 'name', 'label', 'ancestry', 'birthplace'].indexOf(h) >= 0), ci = t.head.findIndex((h) => ['count', 'persons', 'people', 'responses', 'value', 'population'].indexOf(h) >= 0), ki = t.head.indexOf('colour_as') >= 0 ? t.head.indexOf('colour_as') : t.head.indexOf('color_as');
    if (gi < 0 || ci < 0) { errors.push(name + ': columns "group" and "count" are required (found: ' + t.raw.join(', ') + ').'); return null; }
    const out = [];
    t.rows.forEach((r, n) => {
      const label = String(r[gi] || '').trim(); if (!label) return;
      const c = num(r[ci]); if (!(c >= 0)) { errors.push(name + ' row ' + (n + 2) + ': "' + (r[ci] || '') + '" is not a number.'); return; }
      out.push({ label: label, count: c, colourAs: ki >= 0 ? String(r[ki] || '').trim() : '' });
    });
    return out;
  };
  if (files.then) { const t = table(files.then, 'Then CSV', errors); if (t) input.then = groups(t, 'Then CSV'); }
  if (files.now) { const t = table(files.now, 'Now CSV', errors); if (t) input.now = groups(t, 'Now CSV'); } else errors.push('Now CSV: required.');
  if (files.parents) {
    const t = table(files.parents, 'Parents CSV', errors);
    if (t) {
      const idx = (names) => t.head.findIndex((h) => names.indexOf(h) >= 0), gi = idx(['group', 'name', 'label']);
      const ix = [idx(['both_local', 'both_born_locally', 'both_parents_local']), idx(['one_overseas', 'one_parent_overseas']), idx(['both_overseas', 'both_parents_overseas']), idx(['not_stated', 'unknown'])];
      if (gi < 0 || ix.slice(0, 3).some((i) => i < 0)) errors.push('Parents CSV: columns group, both_local, one_overseas, both_overseas (and optional not_stated) are required.');
      else { input.parents = {}; t.rows.forEach((r) => { const k = String(r[gi] || '').trim(); if (k) input.parents[k] = ix.map((i) => (i >= 0 ? (num(r[i]) || 0) : 0)); }); }
    }
  }
  if (files.regions) {
    const t = table(files.regions, 'Regions CSV', errors);
    if (t) {
      const ri = t.head.findIndex((h) => ['region', 'sub_region', 'subregion', 'area', 'name'].indexOf(h) >= 0), pi = t.head.indexOf('population'), oi = ['born_overseas', 'overseas'].map((n) => t.head.indexOf(n)).find((i) => i >= 0);
      if (ri < 0) errors.push('Regions CSV: a "region" column is required.');
      else {
        const meta = [ri, pi, oi === undefined ? -1 : oi];
        input.regions = t.rows.map((r) => { const counts = {}; t.raw.forEach((h, j) => { if (meta.indexOf(j) < 0 && String(r[j] || '').trim() !== '') counts[h] = num(r[j]) || 0; }); return { name: String(r[ri]).trim(), population: pi >= 0 ? num(r[pi]) : 0, overseas: oi >= 0 ? num(r[oi]) : 0, counts: counts }; }).filter((r) => r.name);
      }
    }
  }
  return { input: input, errors: errors };
}

// ---------- export ----------
function b64(buf) { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
let _fontCss = null;
async function fontCSS(base) {
  if (_fontCss) return _fontCss;
  const get = async (f) => b64(await (await fetch(base + f)).arrayBuffer());
  const [inter, serif] = await Promise.all([get('fonts/inter-var-latin.woff2'), get('fonts/libre-baskerville-700.woff2')]);
  _fontCss = `@font-face{font-family:Inter;font-weight:400 800;font-style:normal;src:url(data:font/woff2;base64,${inter}) format('woff2')}@font-face{font-family:'Libre Baskerville';font-weight:700;font-style:normal;src:url(data:font/woff2;base64,${serif}) format('woff2')}`;
  return _fontCss;
}
function withFonts(svg, css) { return svg.replace('<rect width=', `<defs><style>${css}</style></defs><rect width=`); }
function svgToPng(svg, w, h, scale) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); c.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encode failed'))), 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not rasterise the SVG')); };
    img.src = url;
  });
}
root.FlowChart = { prepare: prepare, render: render, parseCSV: parseCSV, fromCSVs: fromCSVs, parseNotesText: parseNotesText, autoTakeaways: autoTakeaways, fontCSS: fontCSS, withFonts: withFonts, svgToPng: svgToPng, wrapText: wrapText, SEG: SEG, FAMS_ORDER: FAMS_ORDER };
})(typeof window !== 'undefined' ? window : globalThis);
