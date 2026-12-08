#!/usr/bin/env python3
"""Converts the Sydney ABS flow chart (build_sydney_abs_explorerflow_v2.py + raw/ ABS downloads) into
flow/data/sydney.json (the built-in preset) and the CSV templates in flow/templates/.
Run once when the Sydney data changes:  python3 flow/tools/build_preset.py /path/to/abs-folder
The abs folder is the one made by fetch_abs.sh (raw/*.csv, raw/abs_50yrs.html). Needs pandas + Pillow + playwright
(the reference script also renders its own PNG, written inside the abs folder)."""
import sys, os, json, csv, re
ABS = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '/tmp/v2x/abs')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PALFILE = os.path.join(OUT, 'ethnic-palette.json')
src = open(os.path.join(ABS, 'build_sydney_abs_explorerflow_v2.py')).read()

class Tag(str):                       # a hex colour that remembers which palette id it came from
    pid = None
pal_json = json.load(open(PALFILE))
class Pal(dict):
    def __getitem__(self, k):
        t = Tag(dict.__getitem__(self, k)); t.pid = k; return t
src = src.replace("PAL = {g['id']: g['color'] for g in json.load(open('/workspace/tuanmuda-shanghai/explorer/ethnic-palette.json'))['groups']}",
                  "PAL = PALX")
ns = {'__file__': os.path.join(ABS, 'build_sydney_abs_explorerflow_v2.py'), 'PALX': Pal({g['id']: g['color'] for g in pal_json['groups']})}
exec(compile(src, 'v2', 'exec'), ns)

HEXID = {'#A3A9B3': 'not_stated', '#7A5440': 'samoan'}
def pid(c):
    return getattr(c, 'pid', None) or HEXID[c]
# hex literals in the v2 script that are palette colours, mapped back to their ids
for h, i in {'#7E96A6': 'south_slavic', '#456589': 'austrian_swiss', '#5A7388': 'slavic', '#8AA3B5': 'baltic'}.items(): HEXID[h] = i
FAMKEY = lambda f: f
A, EARLY, SEG, flow, REG, resp = ns['A'], ns['EARLY'], ns['SEG'], ns['flow'], ns['REG'], ns['resp']
now = [dict(code=a[0], label=a[1], count=int(resp.loc[a[0], '_T']), family=a[3], paletteId=pid(a[2])) for a in A]
then = [dict(code=e[0], label=e[1], count=int(e[4]), family=e[3], paletteId=pid(e[2])) for e in EARLY]
# Muda's rule: a national "ancestry" is never an ethnic group. Same label in every mode (preset, CSV, live ABS).
RELABEL = {'New Zealander': 'New Zealander (answer; heritage not stated)'}
for lst in (now, then):
    for g in lst:
        g['label'] = RELABEL.get(g['label'], g['label'])
parents = {RELABEL.get(a[1], a[1]): [flow[(a[0], s[0])] for s in SEG] for a in A}
# parents = [both parents born locally, one parent born overseas (either), both overseas, not stated] -- SEG order is 4, 1P, 1, _N
regions = [dict(name=r['name'], code=r['code'], population=r['pop'], overseas=r['os'], counts={RELABEL.get(a[1], a[1]): r['v'][a[0]] for a in A}) for r in REG]
ERP_1981, ERP_NOW, ERP_Y, POP, TOTR = ns['ERP_1981'], ns['ERP_NOW'], ns['ERP_Y'], ns['POP'], ns['TOTR']
E81_TOTAL = ns['E81_TOTAL']
notes = [[b, t] for b, t in ns['notes']]
preset = {
  'id': 'sydney', 'name': 'Greater Sydney \u00b7 ABS Census 1981 \u2192 2021', 'version': 2, 'keepOrder': True,
  'settings': {
    'title': 'Demographic Flow of Greater Sydney',
    'subtitle': 'Flow visualization of official ABS Census counts: where Sydney\u2019s people were born in 1981, which ancestries they report in 2021, where their parents were born, and where they live',
    'areaName': 'Greater Sydney',
    'areaLine': f'Greater Sydney {POP/1e6:.2f}M',
    'areaNote': f'(Census 2021, ABS GCCSA 1GSYD, includes the Central Coast) \u00b7 ERP {ERP_Y} {ERP_NOW/1e6:.2f}M',
    'thenYear': '1981', 'nowYear': '2021',
    'thenTitle': '1981 Country of birth', 'nowTitle': '2021 Ancestry',
    'thenSub': f'{ERP_1981/1e6:.2f}M ERP \u00b7 {E81_TOTAL/1e6:.2f}M Census count',
    'thenNote': '100% of population \u00b7 dashed = then vs now, not a flow',
    'nowSub': f'{POP/1e6:.2f}M Census \u00b7 {ERP_NOW/1e6:.2f}M ERP {ERP_Y}',
    'nowNote': '100% of responses \u00b7 labels show % of people',
    'parentsTitle': 'Parents\u2019 Birthplace', 'parentsSub': 'each ancestry split', 'parentsNote': 'both / one / neither parent born in Australia',
    'regionTitle': 'Sub-Region', 'regionSub': '15 ABS SA4 areas', 'regionNote': 'stacked by ancestry',
    'home': 'Australia', 'homeShort': 'Aus.',
    'nowPersons': int(ns['PERS']), 'thenPersons': E81_TOTAL,
    'multiResponse': True, 'dataQuality': 'official', 'notesFull': True,
    'legend1': 'Solid = official ABS counts or estimates', 'legend2': 'Nothing is modelled; no estimates',
    'takeaways': ns['bul'],
    'notes': notes,
    'sources': [t for b, t in ns['notes'] if b == 'Sources:'][0],
    'credit': '@youngsirmuda',
  },
  'then': then, 'now': now, 'parents': parents, 'regions': regions,
}
# the notes list carries 'Sources:' too; the tool shows sources separately, so drop it from notes
preset['settings']['notes'] = [n for n in notes if n[0] != 'Sources:']
json.dump(preset, open(os.path.join(OUT, 'data', 'sydney.json'), 'w'), ensure_ascii=False, indent=1)

# ---- CSV templates (the Sydney data itself, so the format is real) ----
def w(name, header, rows):
    with open(os.path.join(OUT, 'templates', name), 'w', newline='', encoding='utf-8') as f:
        c = csv.writer(f); c.writerow(header); c.writerows(rows)
PID2ALIAS = {}
def colour_as(it):
    # a name the palette resolver understands; blank when the group's own label already resolves
    return it.get('colourAs', '')
w('census-flow-then.csv', ['group', 'count', 'colour_as'], [[t['label'], t['count'], t['paletteId']] for t in then])
w('census-flow-now.csv', ['group', 'count', 'colour_as'], [[n['label'], n['count'], n['paletteId']] for n in now])
w('census-flow-parents.csv', ['group', 'both_local', 'one_overseas', 'both_overseas', 'not_stated'], [[k] + v for k, v in parents.items()])
w('census-flow-regions.csv', ['region', 'population', 'born_overseas'] + [n['label'] for n in now], [[r['name'], r['population'], r['overseas']] + [r['counts'][n['label']] for n in now] for r in regions])
print('wrote preset', len(then), len(now), len(regions))
