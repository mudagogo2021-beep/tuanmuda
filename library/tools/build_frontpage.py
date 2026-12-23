#!/usr/bin/env python3
"""Build the Tuan Muda front page (index.html) as a newspaper-style front page.

Source of truth: library/items.json (only published, public items).
Optional overrides: library/frontpage.json (kicker / headline / dek per item id,
and an optional pinned lead). Every fact on the page comes from the library;
nothing is invented here. New library items become stories automatically.

Run:  python3 library/tools/build_frontpage.py
(It also runs at the end of `libctl.py regenerate`.)
"""
from __future__ import annotations

import html
import json
import re
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

REPO = Path(__file__).resolve().parents[2]
SITE = "https://mudagogo2021-beep.github.io/tuanmuda"
BASE = "/tuanmuda/"

SECTIONS = [
    # (anchor, label, predicate)
    ("maps", "Maps", lambda i: i["category"] in ("maps", "posters") and i.get("type") != "app"),
    ("data", "Data & Tools", lambda i: i["category"] in ("apps", "maps") and i.get("type") in ("app", "website")),
    ("books", "Books", lambda i: i["category"] == "books"),
    ("videos", "Videos", lambda i: i["category"] in ("videos", "3d") and i.get("type") != "youtube-short"),
    ("shorts", "Shorts", lambda i: i["category"] == "shorts" or i.get("type") == "youtube-short"),
    ("games", "Games", lambda i: i.get("type") == "game"),
    ("writing", "Writing", lambda i: i["category"] == "writeups"),
    ("shop", "Shop", lambda i: i["category"] == "shop"),
]
KICKER = {"maps": "Maps", "posters": "Posters", "apps": "Apps", "books": "Books", "videos": "Video",
          "3d": "3D & Blender", "shorts": "Shorts", "writeups": "Writing", "shop": "Shop"}
NOT_LEAD = {"shorts", "shop", "writeups"}

e = lambda s: html.escape(str(s or ""), quote=True)


def sort_key(i):
    d = str(i.get("date") or "")
    d = d if re.match(r"^\d{4}", d) else "0000"
    d = (d + "-00-00")[:10] if len(d) == 4 else (d + "-00")[:10] if len(d) == 7 else d[:10]
    return (d, str(i.get("updated") or i.get("added") or ""))


def clean_title(t):
    t = re.sub(r"\s#\w+", "", t or "")
    t = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200d]+", "", t)
    return re.sub(r"\s{2,}", " ", t).strip(" |·-")


def short(s, n=230):
    s = re.sub(r"\s+", " ", s or "").strip()
    if len(s) <= n:
        return s
    cut = s[:n]
    p = max(cut.rfind(". "), cut.rfind("; "))
    return (cut[: p + 1] if p > 80 else cut.rsplit(" ", 1)[0] + "…")


def nice_date(d):
    d = str(d or "")
    for fmt, out in (("%Y-%m-%d", "%-d %b %Y"), ("%Y-%m", "%b %Y"), ("%Y", "%Y")):
        try:
            return datetime.strptime(d, fmt).strftime(out)
        except ValueError:
            pass
    return ""


def link(i):
    lk = i.get("links") or {}
    u = lk.get("live") or next(iter(lk.values()), "")
    if u.startswith(SITE + "/"):
        u = BASE + u[len(SITE) + 1:]
    return u or f"{BASE}library/items/{i['id']}.html"


def img(i):
    u = i.get("image") or ""
    if u and not u.startswith("http"):
        u = BASE + u.lstrip("/")
    return u


def story(i, ov):
    o = ov.get(i["id"], {})
    return {
        "id": i["id"],
        "kicker": o.get("kicker") or KICKER.get(i["category"], i["category"].title()),
        "headline": o.get("headline") or clean_title(i["title"]),
        "dek": o.get("dek") or short(i.get("summary") or i.get("description") or ""),
        "date": nice_date(i.get("date")),
        "url": link(i),
        "img": img(i),
        "record": f"{BASE}library/items/{i['id']}.html",
        "short": i.get("type") == "youtube-short" or i["category"] == "shorts",
        "ext": not link(i).startswith(BASE),
    }


def a_attrs(s):
    return f'href="{e(s["url"])}"' + (' rel="noopener"' if s["ext"] else "")


def figure(s, cls=""):
    if s["img"]:
        return f'<a class="fig {cls}" {a_attrs(s)}><img src="{e(s["img"])}" alt="" loading="lazy" decoding="async"></a>'
    return f'<a class="fig ph {cls}" {a_attrs(s)}><span>{e(s["kicker"].split("·")[0].strip())}</span></a>'


def meta(s):
    bits = [b for b in (s["date"], "By Tuan Muda") if b]
    return f'<div class="meta">{" · ".join(e(b) for b in bits)} · <a href="{e(s["record"])}">Library record</a></div>'


def card(s, img_on=True, dek=True):
    f = figure(s, "short" if s["short"] else "") if img_on else ""
    d = f'<p class="dek">{e(s["dek"])}</p>' if dek and s["dek"] else ""
    return (f'<article class="st">{f}<div class="kick">{e(s["kicker"])}</div>'
            f'<h3><a {a_attrs(s)}>{e(s["headline"])}</a></h3>{d}{meta(s)}</article>')


def build():
    db = json.loads((REPO / "library/items.json").read_text(encoding="utf-8"))
    ovp = REPO / "library/frontpage.json"
    fp = json.loads(ovp.read_text(encoding="utf-8")) if ovp.exists() else {}
    ov = fp.get("stories", {})
    items = [i for i in db["items"] if i.get("status") == "published" and i.get("visibility") == "public"]
    items.sort(key=sort_key, reverse=True)
    wip_items = [
        i for i in db["items"]
        if i.get("status") == "unpublished"
        and any("WIP" in str(n) or "in progress" in str(n).lower() for n in (i.get("notes") or []))
    ]
    wip_items.sort(key=sort_key, reverse=True)
    byid = {i["id"]: i for i in items}

    lead_i = byid.get(fp.get("lead") or "") or next(i for i in items if i["category"] not in NOT_LEAD)
    used = {lead_i["id"]}
    lead = story(lead_i, ov)
    notable = [i for i in items if i["id"] not in used and i["category"] not in NOT_LEAD]
    second = [story(i, ov) for i in notable[:4]]
    used |= {s["id"] for s in second}
    briefs = [story(i, ov) for i in notable[4:10]]
    used |= {s["id"] for s in briefs}

    now = datetime.now(ZoneInfo("America/New_York"))
    edition = fp.get("edition_date") or now.strftime("%A, %-d %B %Y")
    counts = {}
    for i in items:
        counts[i["category"]] = counts.get(i["category"], 0) + 1

    sec_html = []
    nav = []
    for anchor, label, pred in SECTIONS:
        group = [story(i, ov) for i in items if pred(i) and i["id"] not in used] or [story(i, ov) for i in items if pred(i)]
        if not group:
            continue
        nav.append(f'<a href="#{anchor}">{e(label)}</a>')
        n = 12 if anchor == "shorts" else 8
        cls = "strip shorts" if anchor == "shorts" else "strip"
        cards = "".join(card(s, img_on=anchor != "writing", dek=anchor not in ("shorts",)) for s in group[:n])
        more = f'<a class="more" href="{BASE}library/">All {len(group)} in the Library →</a>' if len(group) > n else ""
        sec_html.append(f'<section class="sec" id="{anchor}"><h2><span>{e(label)}</span></h2><div class="{cls}">{cards}</div>{more}</section>')

    if wip_items:
        wip_cards = []
        for i in wip_items:
            s = story(i, ov)
            s["kicker"] = "WIP · in progress"
            s["url"] = f"{BASE}classic/"
            s["ext"] = False
            s["record"] = f"{BASE}classic/"
            html = card(s, img_on=True, dek=True).replace(">Library record<", ">Portfolio<")
            wip_cards.append(html)
        sec_html.append(
            '<section class="sec" id="wip"><h2><span>Work in progress</span></h2>'
            f'<div class="strip">{"".join(wip_cards)}</div></section>'
        )
        nav.append('<a href="#wip">Work in progress</a>')

    lead_fig = figure(lead, "lead")
    second_html = "".join(card(s, img_on=k < 2) for k, s in enumerate(second))
    briefs_html = "".join(card(s, img_on=False) for s in briefs)

    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": "Tuan Muda", "url": SITE + "/",
          "author": {"@type": "Person", "name": "Tuan Muda", "alternateName": ["Tuan Muda", "@youngsirmuda"]}}

    page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tuan Muda — The front page of Tuan Muda's maps, data, books and videos</title>
<meta name="description" content="Front page of Tuan Muda (@youngsirmuda): the latest maps, data tools, books and videos, narrated as a current-affairs front page from the Tuan Muda Library.">
<meta name="author" content="Tuan Muda"><meta name="robots" content="index, follow">
<link rel="canonical" href="{SITE}/">
<link rel="icon" href="{BASE}favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tuan Muda">
<meta property="og:title" content="{e(lead['headline'])} — Tuan Muda">
<meta property="og:description" content="{e(lead['dek'])}">
<meta property="og:url" content="{SITE}/"><meta property="og:image" content="{SITE}/img/og-image-v2.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE}/img/og-image-v2.jpg">
<link rel="alternate" type="application/json" href="{BASE}library/index.json">
<script type="application/ld+json">{json.dumps(ld)}</script>
<style>
:root{{--paper:#fbfaf6;--ink:#141414;--mu:#5b5b5b;--rule:#d9d5cb;--red:#b3261e;--serif:Georgia,"Times New Roman",Times,serif;--sans:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}}
*{{box-sizing:border-box}}html{{-webkit-text-size-adjust:100%}}body{{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 var(--serif)}}
a{{color:inherit;text-decoration:none}}a:hover{{text-decoration:underline}}
.w{{max-width:1200px;margin:auto;padding:0 20px}}
.top{{font:12px/1.4 var(--sans);color:var(--mu);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 0 6px;border-bottom:1px solid var(--rule)}}
.top a{{margin-left:14px}}
.mast{{text-align:center;padding:18px 0 10px}}
.mast h1{{font:900 clamp(2.6rem,9vw,5.6rem)/0.95 var(--serif);letter-spacing:-.02em;margin:0}}
.mast p{{font:italic 15px/1.4 var(--serif);color:var(--mu);margin:8px 0 0}}
.ed{{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font:600 12px/1 var(--sans);text-transform:uppercase;letter-spacing:.08em;border-top:3px double var(--ink);border-bottom:1px solid var(--ink);padding:9px 0;margin-top:12px}}
nav.sx{{display:flex;gap:4px 18px;flex-wrap:wrap;justify-content:center;font:600 13px/1 var(--sans);padding:11px 0;border-bottom:1px solid var(--rule)}}
nav.sx a{{padding:4px 0}}
.front{{display:grid;grid-template-columns:2.1fr 1fr;gap:28px;padding:22px 0;border-bottom:3px solid var(--ink)}}
.lead h2{{font:800 clamp(1.9rem,4.2vw,3.1rem)/1.06 var(--serif);margin:10px 0 12px;letter-spacing:-.01em}}
.lead .dek{{font-size:1.18rem;color:#2b2b2b}}
.kick{{font:700 11.5px/1.2 var(--sans);text-transform:uppercase;letter-spacing:.1em;color:var(--red);margin:10px 0 4px}}
.fig{{display:block;background:#ece8de;border:1px solid var(--rule);overflow:hidden}}
.fig img{{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}}
.fig.short img{{aspect-ratio:9/16}}
.fig.ph{{aspect-ratio:16/9;display:grid;place-items:center;background:repeating-linear-gradient(135deg,#efebe2 0 14px,#e7e2d6 14px 28px)}}
.fig.ph span{{font:900 clamp(1.4rem,4vw,2.6rem) var(--serif);color:#8a8173;text-transform:uppercase;letter-spacing:.06em}}
.fig.lead.ph{{aspect-ratio:16/8}}
.side{{border-left:1px solid var(--rule);padding-left:24px}}
.side .st{{padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid var(--rule)}}.side .st:last-child{{border:0}}
.st h3{{font:700 1.18rem/1.2 var(--serif);margin:2px 0 6px}}
.dek{{margin:0 0 6px;color:#333}}
.meta{{font:12px/1.4 var(--sans);color:var(--mu)}}.meta a{{text-decoration:underline}}
.briefs{{display:grid;grid-template-columns:repeat(3,1fr);gap:0 28px;padding:18px 0;border-bottom:3px solid var(--ink)}}
.briefs .st{{border-top:1px solid var(--rule);padding:10px 0 14px}}
.briefs h4,.sec h2{{font:700 13px/1 var(--sans);text-transform:uppercase;letter-spacing:.12em;margin:0 0 6px}}
.briefs h4{{grid-column:1/-1;margin:0 0 10px}}
.sec{{padding:22px 0 8px;border-bottom:1px solid var(--ink)}}
.sec h2{{border-top:4px solid var(--ink);padding-top:8px;margin-bottom:14px}}
.strip{{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}}
.strip.shorts{{grid-template-columns:repeat(6,1fr)}}.strip.shorts h3{{font-size:.95rem}}
.strip .st h3{{font-size:1.05rem}}.strip .dek{{font-size:.93rem}}
.more{{display:inline-block;font:600 13px var(--sans);margin:12px 0 10px;color:var(--red)}}
.about{{display:grid;grid-template-columns:2fr 1fr;gap:28px;padding:22px 0;font-size:.98rem}}
.about h2{{font:700 13px/1 var(--sans);text-transform:uppercase;letter-spacing:.12em;border-top:4px solid var(--ink);padding-top:8px}}
.about ul{{list-style:none;padding:0;margin:0;font:14px/1.9 var(--sans)}}
footer{{border-top:3px double var(--ink);padding:16px 0 30px;font:13px/1.6 var(--sans);color:var(--mu);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}}
footer a{{margin-right:14px}}
@media(max-width:900px){{.front{{grid-template-columns:1fr}}.side{{border:0;padding:0}}.strip{{grid-template-columns:repeat(2,1fr)}}.strip.shorts{{grid-template-columns:repeat(3,1fr)}}.briefs{{grid-template-columns:1fr 1fr}}.about{{grid-template-columns:1fr}}}}
@media(max-width:560px){{body{{font-size:16px}}.strip{{grid-template-columns:1fr}}.strip.shorts{{grid-template-columns:repeat(2,1fr)}}.briefs{{grid-template-columns:1fr}}.top .links{{display:none}}nav.sx{{justify-content:flex-start;overflow-x:auto;flex-wrap:nowrap;white-space:nowrap}}}}
</style></head><body><div class="w">
<div class="top"><span>Malaysia · United States · Southeast Asia</span><span class="links"><a href="{BASE}library/">Library</a><a href="{BASE}biography.html">About</a><a href="https://ko-fi.com/youngsirmuda" rel="noopener">Support</a></span></div>
<header class="mast"><h1>Tuan Muda</h1><p>Maps, money and power: the work of Tuan Muda (@youngsirmuda), narrated from the Tuan Muda Library</p>
<div class="ed"><span>{e(edition)}</span><span>{len(items)} works on record</span><span>Front page edition</span></div></header>
<nav class="sx" aria-label="Sections">{''.join(nav)}<a href="{BASE}games/guess-whats-missing/">Map game</a><a href="{BASE}globe/">Globe</a><a href="{BASE}network/">Network</a><a href="https://mudagogo2021-beep.github.io/atlas-test/" rel="noopener">Atlas</a><a href="{BASE}library/">Library</a><a href="{BASE}classic/">Classic site</a></nav>
<main>
<section class="front"><article class="lead">{lead_fig}<div class="kick">{e(lead['kicker'])}</div><h2><a {a_attrs(lead)}>{e(lead['headline'])}</a></h2><p class="dek">{e(lead['dek'])}</p>{meta(lead)}</article>
<aside class="side">{second_html}</aside></section>
<section class="briefs"><h4>In brief</h4>{briefs_html}</section>
{''.join(sec_html)}
<section class="about"><div><h2>About this paper</h2><p>This front page is assembled automatically from the Tuan Muda Library, the record of work Tuan Muda has published: maps, data tools, books, videos and games. Each story links to the work itself and to its library record, which lists sources and how it was made. Figures labelled modelled or estimated are estimates, not official statistics.</p></div>
<div><h2>Elsewhere</h2><ul><li><a href="https://www.youtube.com/@Youngsirmuda" rel="noopener">YouTube @Youngsirmuda</a></li><li><a href="https://www.youtube.com/@RoadTripEvery" rel="noopener">YouTube @RoadTripEvery</a></li><li><a href="https://www.amazon.com/stores/Tuan-Muda/author/B0HJT7F5G6" rel="noopener">Books on Amazon</a></li><li><a href="https://www.threads.com/@youngsirmuda" rel="noopener">Threads</a></li><li><a href="https://ko-fi.com/youngsirmuda" rel="noopener">Ko-fi</a></li></ul></div></section>
</main>
<footer><span>© Tuan Muda · <a href="https://www.threads.com/@youngsirmuda" rel="noopener">@youngsirmuda</a></span><span><a href="{BASE}library/">Library</a><a href="{BASE}library/dashboard.html">Dashboard</a><a href="{BASE}classic/">Classic site</a><a href="{BASE}biography.html">Bio</a></span></footer>
</div></body></html>
"""
    (REPO / "index.html").write_text(page, encoding="utf-8")
    return lead["id"], len(items)


if __name__ == "__main__":
    lid, n = build()
    print(f"front page built: lead={lid}, items={n}")
