"""Shared HTML chrome for the Tuan Muda Library (matches the portfolio site)."""

SITE = "https://mudagogo2021-beep.github.io/tuanmuda"
LIBRARY = SITE + "/library"
FONT = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&family=Playfair+Display:wght@800&display=swap" rel="stylesheet">'
)

CSS = """
:root{--bg:#070b18;--card:#111833;--line:#222b4d;--tx:#e9ecf7;--mu:#9aa3c4;--au:#e8c35a;--ac:#6ea8ff;--ok:#7be0a4;--warn:#f2b58a;--bad:#f07474}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.6 Inter,system-ui,sans-serif}
a{color:var(--ac)}a:hover{color:var(--au)}
.c{max-width:1160px;margin:auto;padding:0 24px}
header{position:sticky;top:0;z-index:9;background:#070b18cc;backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
header .c{display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
.logo{font:800 1.2rem 'Playfair Display',serif;text-decoration:none;color:var(--tx)}.logo b{color:var(--au)}
nav a{color:var(--mu);text-decoration:none;margin-left:18px;font-size:.92rem}nav a:hover,nav a[aria-current="page"]{color:var(--tx)}
.eb{color:var(--au);letter-spacing:.18em;font-size:.78rem;font-weight:700;text-transform:uppercase}
h1{font:800 clamp(2rem,5vw,3.4rem)/1.08 'Playfair Display',serif;margin:14px 0 16px}
h2{font:800 1.6rem 'Playfair Display',serif;margin:0 0 10px}
h3{font-size:1.02rem;margin:0 0 8px}
.lead{color:var(--mu);font-size:1.08rem;max-width:720px}
.hero{padding:56px 0 36px;background:radial-gradient(900px 500px at 80% 0,#1d2b66 0,transparent 60%)}
section.s{padding:36px 0 56px;border-top:1px solid var(--line)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;display:flex;flex-direction:column}
a.card:hover{transform:translateY(-3px);border-color:var(--au)}
.card img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#0c1128}
.card.short img{aspect-ratio:9/16}
.card .b{padding:14px 16px}.card p{color:var(--mu);font-size:.86rem;margin:0}
.card .m{color:var(--au);font-size:.8rem;margin-top:8px;font-weight:600}
.pill{display:inline-block;font-size:.7rem;padding:3px 9px;border-radius:99px;background:#2a7a4a33;color:var(--ok);font-weight:700;margin-right:6px}
.pill.warn{background:#5a3a1a66;color:var(--warn)}.pill.bad{background:#5a1a1a66;color:var(--bad)}.pill.muted{background:#ffffff14;color:var(--mu)}
.kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px;margin:28px 0}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.kpi b{display:block;font:800 1.8rem 'Playfair Display',serif;color:var(--au)}.kpi span{color:var(--mu);font-size:.85rem}
.bar{height:10px;background:#ffffff14;border-radius:99px;overflow:hidden}.bar>i{display:block;height:100%;background:var(--au)}
table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--mu);font-weight:600;font-size:.78rem;letter-spacing:.04em;text-transform:uppercase}
input[type=search],select{background:#0c1128;border:1px solid var(--line);color:var(--tx);border-radius:10px;padding:8px 12px;font:inherit}
.filters{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 18px}
.note{color:var(--mu);font-size:.88rem}
.unknown{color:var(--warn)}
footer{padding:40px 0;color:var(--mu);border-top:1px solid var(--line);font-size:.9rem}
footer .c{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
.prose ul{margin:8px 0 0 18px}.prose li{margin:4px 0}
.meta{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin:20px 0}
.meta div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.meta dt{color:var(--mu);font-size:.75rem;text-transform:uppercase;letter-spacing:.06em}.meta dd{margin:4px 0 0}
.chart{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
.charts{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.hrow{display:flex;align-items:center;gap:10px;margin:6px 0;font-size:.88rem}
.hrow span.l{flex:0 0 140px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hrow .bar{flex:1}
.hrow span.n{flex:0 0 48px;text-align:right;color:var(--au);font-weight:700}
@media(max-width:820px){header .c{flex-wrap:wrap;height:auto;min-height:64px;padding:10px 24px}nav{display:flex;flex-wrap:wrap;gap:4px 0}nav a{margin-left:0;margin-right:14px;font-size:.82rem}.hero{padding:36px 0}.charts{grid-template-columns:1fr}.kpis{grid-template-columns:repeat(2,1fr)}}
"""

def escape(s):
    return (str(s or "")
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;"))


def sanitize_public_text(s):
    """Apply public-text rules. Never invent; only rewrite the banned short name."""
    if not s:
        return s
    # Spell out once per string, then use "food stamps".
    import re
    first = True
    def repl(_m):
        nonlocal first
        if first:
            first = False
            return "Supplemental Nutrition Assistance Program (food stamps)"
        return "food stamps"
    return re.sub(r"\bSNAP\b", repl, s)


def head(title, description, canonical, extra="", author="Mudasir Khan"):
    title = sanitize_public_text(title)
    description = sanitize_public_text(description)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title>
<meta name="description" content="{escape(description)}">
<meta name="author" content="{escape(author)}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='3' fill='%23070b18'/%3E%3Ccircle cx='8' cy='8' r='3' fill='%23e8c35a'/%3E%3C/svg%3E">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{escape(canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tuan Muda">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(description)}">
<meta property="og:url" content="{escape(canonical)}">
<meta property="og:image" content="{SITE}/img/og-image-v2.jpg">
<meta name="twitter:card" content="summary_large_image">
{FONT}
<style>{CSS}</style>
{extra}</head><body>
"""


def header(active="library"):
    def a(href, label, key):
        cur = ' aria-current="page"' if active == key else ""
        return f'<a href="{href}"{cur}>{label}</a>'
    return (
        '<header><div class="c">'
        f'<a class="logo" href="{SITE}/">Tuan <b>Muda</b></a><nav>'
        f'{a(SITE + "/", "Portfolio", "home")}'
        f'{a(SITE + "/library/", "Library", "library")}'
        f'{a(SITE + "/library/dashboard.html", "Dashboard", "dashboard")}'
        f'{a(SITE + "/network/", "Network", "network")}'
        f'{a(SITE + "/biography.html", "About", "about")}'
        "</nav></div></header>\n"
    )


def footer():
    return (
        '<footer><div class="c"><div>Tuan Muda Library · @youngsirmuda'
        f'<br><span class="note">Pages are generated from <a href="{LIBRARY}/items.json">items.json</a>. '
        "Unknown facts are marked unknown. Estimates are labeled as estimates.</span></div>"
        f'<div><a href="{LIBRARY}/llms.txt">llms.txt</a> · '
        f'<a href="{LIBRARY}/index.json">index.json</a> · '
        f'<a href="{LIBRARY}/stats.json">stats.json</a></div></div></footer></body></html>'
    )
