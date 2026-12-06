#!/usr/bin/env python3
"""Re-embed explorer/ethnic-palette.json into index.html and worker/src/city-schema.js.
ethnic-palette.json is the source of truth; the two embedded copies must match it.
Usage: python3 explorer/tools/sync_palette.py [--check]"""
import json, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
body = json.dumps(json.loads((root / 'ethnic-palette.json').read_text()), indent=2, ensure_ascii=False)
rc = 0
for rel, head in (('index.html', '      const ETHNIC_PALETTE = '), ('worker/src/city-schema.js', '      export const ETHNIC_PALETTE = ')):
    p = root / rel
    txt = p.read_text()
    i = txt.index(head) + len(head)
    end = txt.index('\n};\n', i) + 1          # index of the root "}" that closes the embedded object
    new = txt[:i] + body + txt[end + 1:]
    if '--check' in sys.argv:
        if new != txt:
            print('OUT OF SYNC:', rel); rc = 1
    else:
        p.write_text(new); print('synced', rel)
sys.exit(rc)
