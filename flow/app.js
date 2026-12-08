/* Census Flow Chart Maker: page logic. Static and client-side: no keys, no uploads, no server.
 * Tabs: Sydney preset | My data (CSV) | Australian city (live ABS Data API, CORS-enabled, keyless). */
(function () {
'use strict';
const $ = (id) => document.getElementById(id);
const FC = window.FlowChart;
const state = { mode: 'preset', preset: null, last: null, svgNoFonts: '', title: 'flow' };
const SLOTS = [
  { key: 'then', label: 'Then (optional)', tpl: 'census-flow-then.csv', hint: 'group, count, colour_as' },
  { key: 'now', label: 'Now (required)', tpl: 'census-flow-now.csv', hint: 'group, count, colour_as' },
  { key: 'parents', label: 'Parents\u2019 birthplace (optional)', tpl: 'census-flow-parents.csv', hint: 'group, both_local, one_overseas, both_overseas, not_stated' },
  { key: 'regions', label: 'Sub-regions (optional)', tpl: 'census-flow-regions.csv', hint: 'region, population, born_overseas, one column per now-group' }
];
const CITIES = {
  sydney: { name: 'Greater Sydney', gccsa: '1GSYD', state: '1', sa4: ['102', '115', '116', '117', '118', '119', '120', '121', '122', '123', '124', '125', '126', '127', '128'], word: 'Sydney' },
  melbourne: { name: 'Greater Melbourne', gccsa: '2GMEL', state: '2', sa4: ['206', '207', '208', '209', '210', '211', '212', '213', '214'], word: 'Melbourne' },
  brisbane: { name: 'Greater Brisbane', gccsa: '3GBRI', state: '3', sa4: ['301', '302', '303', '304', '305', '310', '311', '313', '314'], word: 'Brisbane' },
  adelaide: { name: 'Greater Adelaide', gccsa: '4GADE', state: '4', sa4: ['401', '402', '403', '404'], word: 'Adelaide' },
  perth: { name: 'Greater Perth', gccsa: '5GPER', state: '5', sa4: ['503', '504', '505', '506', '507'], word: 'Perth' }
};

// ---------- UI scaffolding ----------
SLOTS.forEach((s) => {
  const d = document.createElement('div');
  d.innerHTML = `<h3>${s.label}</h3><input type="file" accept=".csv,.tsv,.txt,text/csv" id="file_${s.key}" aria-label="Load ${s.key} CSV" /><textarea id="csv_${s.key}" spellcheck="false" placeholder="${s.hint}"></textarea>`;
  $('csvSlots').appendChild(d);
  d.querySelector('input').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) { $('csv_' + s.key).value = await f.text(); draw(); } });
});
function setMode(m) {
  state.mode = m;
  [['preset', 'tabPreset', 'panelPreset'], ['csv', 'tabCsv', 'panelCsv'], ['abs', 'tabAbs', 'panelAbs']].forEach(([k, t, p]) => { $(t).setAttribute('aria-selected', k === m); $(p).hidden = k !== m; });
  draw();
}
$('tabPreset').onclick = () => setMode('preset'); $('tabCsv').onclick = () => setMode('csv'); $('tabAbs').onclick = () => setMode('abs');
$('btnDraw').onclick = draw;
['f_title', 'f_subtitle', 'f_areaName', 'f_thenYear', 'f_nowYear', 'f_thenKind', 'f_nowKind', 'f_home', 'f_thenPersons', 'f_nowPersons', 'f_multi', 'f_credit', 'f_sources', 'f_quality', 'f_estimate', 'f_notes', 'f_takeaways'].forEach((id) => $(id).addEventListener('change', () => { if (state.mode === 'csv') draw(); }));
$('absCity').innerHTML = Object.keys(CITIES).map((k) => `<option value="${k}">${CITIES[k].name}</option>`).join('');

// ---------- settings <-> form ----------
function formSettings() {
  const v = (id) => $(id).value.trim();
  const ty = v('f_thenYear'), ny = v('f_nowYear'), tk = v('f_thenKind') || 'Then', nk = v('f_nowKind') || 'Now';
  const home = v('f_home');
  return {
    title: v('f_title') || 'Census flow', subtitle: v('f_subtitle'), areaName: v('f_areaName'), thenYear: ty, nowYear: ny,
    thenTitle: [ty, tk].filter(Boolean).join(' '), nowTitle: [ny, nk].filter(Boolean).join(' '),
    home: home, homeShort: home === 'Australia' ? 'Aus.' : 'local', thenPersons: v('f_thenPersons'), nowPersons: v('f_nowPersons'),
    multiResponse: $('f_multi').checked, credit: v('f_credit'), sources: v('f_sources'), dataQuality: $('f_quality').value, estimateNote: v('f_estimate'),
    notes: FC.parseNotesText($('f_notes').value), takeaways: $('f_takeaways').value.split(/\n+/).map((x) => x.trim()).filter(Boolean)
  };
}
function fillForm(o) {
  const set = (id, val) => { $(id).value = val === undefined || val === null ? '' : val; };
  set('f_title', o.title); set('f_subtitle', o.subtitle); set('f_areaName', o.areaName); set('f_thenYear', o.thenYear); set('f_nowYear', o.nowYear);
  set('f_thenKind', o.thenKind); set('f_nowKind', o.nowKind); set('f_home', o.home); set('f_thenPersons', o.thenPersons); set('f_nowPersons', o.nowPersons);
  $('f_multi').checked = !!o.multiResponse; set('f_credit', o.credit === undefined ? '@youngsirmuda' : o.credit); set('f_sources', o.sources);
  $('f_quality').value = o.dataQuality || 'official'; set('f_estimate', o.estimateNote); set('f_notes', o.notes); set('f_takeaways', o.takeaways);
}
function fillSlots(o) { SLOTS.forEach((s) => { $('csv_' + s.key).value = (o && o[s.key]) || ''; }); }

// ---------- draw ----------
function presetInput() {
  const p = state.preset; return { settings: Object.assign({}, p.settings), then: p.then, now: p.now, parents: p.parents, regions: p.regions.map((r) => ({ name: r.name, population: r.population, overseas: r.overseas, counts: r.counts, code: r.code })), keepOrder: true };
}
function csvInput() {
  const files = {}; SLOTS.forEach((s) => { const t = $('csv_' + s.key).value; if (t.trim()) files[s.key] = t; });
  const r = FC.fromCSVs(files, formSettings());
  return { input: r.input, errors: r.errors };
}
function msg(kind, text) { const d = document.createElement('div'); d.className = 'msg ' + kind; d.textContent = text; $('msgs').appendChild(d); }
async function draw() {
  if (!state.preset) return;
  $('msgs').innerHTML = '';
  let input, pre = [];
  if (state.mode === 'preset') input = presetInput();
  else { const r = csvInput(); input = r.input; pre = r.errors; if (!input.now) { pre.forEach((e) => msg('err', e)); if (!pre.length) msg('err', 'Load a Now CSV (group,count) to draw a chart.'); $('chart').innerHTML = '<p class="hint" style="padding:20px">Load a Now CSV, or open the Greater Sydney tab and use \u201cEdit a copy as my own data\u201d.</p>'; setDl(false); return; } }
  await fontsReady();
  const { ds, errors, warnings } = FC.prepare(input);
  const errs = pre.concat(errors);
  const res = FC.render(ds);
  state.last = res; state.ds = ds; state.title = (input.settings.areaName || input.settings.title || 'census-flow').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'census-flow';
  $('chart').innerHTML = res.svg;
  errs.forEach((e) => msg('err', e)); warnings.forEach((w) => msg('warn', w));
  if (!errs.length) msg('ok', 'Ready. Colours, order and sources follow the palette rules; both population columns are 100% height.');
  $('sizeNote').textContent = res.summary.W + ' \u00d7 ' + res.summary.H + ' px';
  setDl(!errs.length);
}
function setDl(on) { $('btnPng').disabled = !on; $('btnSvg').disabled = !on; }
let fontsP = null;
function fontsReady() {
  if (!fontsP) fontsP = Promise.all(['400 27px Inter', '500 27px Inter', '600 27px Inter', '700 27px Inter', '800 27px Inter', "700 76px 'Libre Baskerville'"].map((f) => document.fonts.load(f))).catch(() => {});
  return fontsP;
}

// ---------- downloads ----------
function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
$('btnSvg').onclick = async () => {
  if (!state.last) return; const css = await FC.fontCSS('');
  save(new Blob([FC.withFonts(state.last.svg, css)], { type: 'image/svg+xml' }), state.title + '-flow.svg');
};
$('btnPng').onclick = async () => {
  if (!state.last) return; $('btnPng').disabled = true;
  try { const css = await FC.fontCSS(''); const b = await FC.svgToPng(FC.withFonts(state.last.svg, css), state.last.summary.W, state.last.summary.H, parseFloat($('pngScale').value)); save(b, state.title + '-flow.png'); }
  catch (e) { msg('err', 'PNG export failed: ' + e.message + '. The SVG download still works.'); }
  $('btnPng').disabled = false;
};

// ---------- preset -> editable copy ----------
$('btnCopyToCsv').onclick = async () => {
  const p = state.preset, S = p.settings;
  const texts = {}; await Promise.all(SLOTS.map(async (s) => { texts[s.key] = await (await fetch('templates/' + s.tpl)).text(); }));
  fillSlots(texts);
  fillForm({ title: S.title, subtitle: S.subtitle, areaName: S.areaName, thenYear: S.thenYear, nowYear: S.nowYear, thenKind: 'Country of birth', nowKind: 'Ancestry', home: S.home,
    thenPersons: S.thenPersons, nowPersons: S.nowPersons, multiResponse: S.multiResponse, credit: S.credit, sources: S.sources, dataQuality: S.dataQuality,
    notes: S.notes.map((n) => n[0] + ' ' + n[1]).join('\n'), takeaways: '' });
  setMode('csv');
};

// ---------- live ABS ----------
const ABS = 'https://data.api.abs.gov.au/rest/data/ABS,';
async function absCsv(path, label) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 90000);
  try {
    const r = await fetch(ABS + path + (path.includes('?') ? '&' : '?') + 'format=csvfilewithlabels', { signal: ctl.signal });
    if (!r.ok) throw new Error(label + ': the ABS API answered ' + r.status);
    return FC.parseCSV(await r.text());
  } catch (e) { throw new Error(e.name === 'AbortError' ? label + ': the ABS API took too long' : (e.message.startsWith(label) ? e.message : label + ': ' + e.message + ' (the browser could not reach data.api.abs.gov.au)')); }
  finally { clearTimeout(t); }
}
const objs = (rows) => { const h = rows[0]; return rows.slice(1).map((r) => { const o = {}; h.forEach((k, i) => { o[k] = r[i]; }); return o; }); };
const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
async function fetchCity(key) {
  const c = CITIES[key], codes = c.sa4.join('+');
  const [g08, g08s, g01] = await Promise.all([
    absCsv(`C21_G08_SA2,1.0.0/..${c.gccsa}.GCCSA.${c.state}`, 'Ancestry table (G08)'),
    absCsv(`C21_G08_SA2,1.0.0/._T.${codes}..${c.state}`, 'Ancestry by sub-region (G08 SA4)'),
    absCsv(`C21_G01_SA2,1.0.0/3..${c.gccsa}+${codes}..${c.state}`, 'Population table (G01)')
  ]);
  const A = objs(g08), AS = objs(g08s), G1 = objs(g01);
  const names = {}, resp = {};
  A.forEach((o) => { if (o.ANCP !== '_T') names[o.ANCP] = o['Ancestry multi response']; (resp[o.ANCP] = resp[o.ANCP] || {})[o.BPPP] = Number(o.OBS_VALUE); });
  const persons = resp._T && resp._T._T; if (!persons) throw new Error('The ABS reply had no total for ' + c.name + '.');
  const lab = (code) => (code === '_O' ? 'Other ancestries (not itemised by ABS)' : code === '_N' ? 'Ancestry not stated' : names[code]);
  const codesA = Object.keys(names).filter((k) => resp[k] && resp[k]._T > 0);
  const nowCsv = ['group,count', ...codesA.map((k) => q(lab(k)) + ',' + resp[k]._T)].join('\n');
  const parCsv = ['group,both_local,one_overseas,both_overseas,not_stated', ...codesA.map((k) => { const r = resp[k]; return [q(lab(k)), r['4'] || 0, (r['2'] || 0) + (r['3'] || 0), r['1'] || 0, r._N || 0].join(','); })].join('\n');
  const byReg = {}, regName = {};
  AS.forEach((o) => { if (o.ANCP === '_T') return; regName[o.REGION] = o.Region; (byReg[o.REGION] = byReg[o.REGION] || {})[o.ANCP] = Number(o.OBS_VALUE); });
  const gv = {}; G1.forEach((o) => { if (o.PCHAR === 'P_1' || o.PCHAR === 'B_O') (gv[o.REGION] = gv[o.REGION] || {})[o.PCHAR] = Number(o.OBS_VALUE); });
  const strip = (n) => n.replace(new RegExp('^' + c.word + ' - '), '');
  const heads = ['region', 'population', 'born_overseas', ...codesA.map((k) => q(lab(k)))];
  const regRows = c.sa4.filter((r) => byReg[r] && gv[r]).map((r) => [q(strip(regName[r])), gv[r].P_1, gv[r].B_O, ...codesA.map((k) => byReg[r][k] || 0)].join(','));
  if (!regRows.length) throw new Error('No sub-region rows came back for ' + c.name + '.');
  const today = new Date().toISOString().slice(0, 10);
  return {
    csv: { then: '', now: nowCsv, parents: parCsv, regions: [heads.join(','), ...regRows].join('\n') },
    form: {
      title: 'Demographic Flow of ' + c.name, subtitle: 'Flow visualization of official ABS Census 2021 counts: which ancestries residents report, where their parents were born, and where they live',
      areaName: c.name, thenYear: '', nowYear: '2021', thenKind: '', nowKind: 'Ancestry', home: 'Australia', nowPersons: persons, multiResponse: true, credit: '@youngsirmuda', dataQuality: 'official',
      sources: `ABS, Census of Population and Housing 2021, General Community Profile tables G08 (Ancestry by country of birth of parents) and G01 (Selected person characteristics), ${c.name} GCCSA ${c.gccsa} and its SA4 areas, via the ABS Data API (C21_G08_SA2, C21_G01_SA2), data.api.abs.gov.au, fetched ${today}.`,
      notes: 'Then column: not shown. The ABS Data API has no earlier-year ancestry table; add your own Then CSV to compare.\nSub-regions: built from the SA4 rows of the same G08 table (the sum of SA4s can differ from the total by a few people because ABS randomly adjusts small cells) and sorted by share of residents born overseas. "Other ancestries" are those the ABS does not itemise in G08.',
      takeaways: ''
    }
  };
}
$('btnAbs').onclick = async () => {
  const key = $('absCity').value; $('btnAbs').disabled = true; $('absStatus').textContent = 'Fetching ' + CITIES[key].name + ' from the ABS\u2026';
  try {
    const r = await fetchCity(key);
    fillSlots(r.csv); fillForm(r.form);
    $('absStatus').textContent = 'Loaded ' + CITIES[key].name + ' (Census 2021) from the ABS Data API. Opened in My data so you can edit it.';
    setMode('csv');
  } catch (e) { $('absStatus').textContent = e.message + ' You can still load your own CSVs in My data.'; }
  $('btnAbs').disabled = false;
};

// ---------- init ----------
(async function init() {
  if (location.protocol === 'file:') { $('chart').innerHTML = '<p class="hint" style="padding:20px">Open this page from a web server (for example <code>python3 -m http.server</code>); browsers block local files from loading its data.</p>'; return; }
  try {
    const [pal, extra, preset] = await Promise.all(['ethnic-palette.json', 'palette-extra.json', 'data/sydney.json'].map((u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); })));
    TMPalette.init(pal, extra); state.preset = preset;
    $('palList').innerHTML = TMPalette.groups().map((g) => `<div><i style="background:${g.color}"></i><span>${g.label || g.id} <small style="color:#6b7280">${g.id}</small></span></div>`).join('');
    await draw();
  } catch (e) { $('chart').innerHTML = '<p class="hint" style="padding:20px;color:#b91c1c">Could not load the chart data: ' + e.message + '</p>'; }
})();
})();
