#!/usr/bin/env python3
"""Render explorer/cities/img/<slug>.png from a saved city. Used by add_city (optional)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server, threading, functools, os

REPO = Path(__file__).resolve().parents[2]
slug = sys.argv[1] if len(sys.argv) > 1 else None
if not slug:
    sys.exit('Usage: python3 explorer/tools/render_city_png.py <slug>')

os.makedirs('/tmp/srv', exist_ok=True)
link = Path('/tmp/srv/tuanmuda')
if not link.exists():
    os.symlink(REPO, link)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/srv'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/tuanmuda/explorer/?city={slug}'
out = REPO / 'explorer' / 'cities' / 'img' / f'{slug}.png'
out.parent.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg = b.new_page(viewport={'width': 1600, 'height': 1100})
    pg.goto(url, wait_until='networkidle')
    pg.wait_for_timeout(1500)
    pg.locator('.chart-card').screenshot(path=str(out), type='png')
print('wrote', out)
