"""Generate library pages, indexes, dashboard, and sitemap entries from items.json."""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

from chrome import LIBRARY, SITE, escape, footer, head, header, sanitize_public_text
from quality import compute, dir_size
from schema import validate_item

CAT_LABEL = {
    "videos": "Videos",
    "shorts": "Shorts",
    "books": "Books",
    "maps": "Maps",
    "posters": "Posters",
    "3d": "3D",
    "shop": "Shop",
    "apps": "Apps",
    "writeups": "Write-ups",
    "data": "Data",
}


def public_items(db):
    return [i for i in db.get("items") or [] if i.get("status") == "published" and i.get("visibility") == "public"]


def item_href(item):
    return f"items/{escape(item['id'])}.html"


def img_src(image: str) -> str:
    if not image:
        return ""
    if image.startswith("http"):
        return image
    if image.startswith("img/"):
        return f"{SITE}/{image}"
    if image.startswith("../"):
        return image
    return image


def card(item, thumb=True):
    href = item_href(item)
    img = img_src(item.get("image") or "")
    cls = "card short" if item.get("category") == "shorts" else "card"
    img_html = f'<img src="{escape(img)}" alt="" loading="lazy">' if img and thumb else ""
    date = item.get("date") or "unknown"
    date_s = date if date != "unknown" else "date unknown"
    summary = sanitize_public_text(item.get("summary") or item.get("description") or "")
    if not summary:
        summary = "No verified summary on file."
    return (
        f'<a class="{cls}" href="{href}">'
        f"{img_html}<div class=\"b\">"
        f"<div class=\"pill muted\">{escape(CAT_LABEL.get(item.get('category'), item.get('category')))}</div>"
        f"<h3>{escape(sanitize_public_text(item.get('title')))}</h3>"
        f"<p>{escape(summary[:180])}</p>"
        f"<div class=\"m\">{escape(date_s)}</div></div></a>"
    )


def landing(db, stats):
    items = public_items(db)
    cats = Counter(i.get("category") for i in items)
    order = ["maps", "posters", "apps", "books", "videos", "shorts", "3d", "shop", "writeups", "data"]
    total = len(items)
    blocks = []
    for cat in order:
        group = [i for i in items if i.get("category") == cat]
        if not group:
            continue
        # shorts: show a compact grid, first 24 + count
        shown = group if cat != "shorts" else group[:24]
        more = ""
        if cat == "shorts" and len(group) > 24:
            more = f'<p class="note">{len(group) - 24} more Shorts are in the <a href="llms.txt">full index</a> and in search on the <a href="dashboard.html">dashboard</a>.</p>'
        blocks.append(
            f'<section class="s" id="{cat}"><div class="c">'
            f'<div class="eb">{escape(CAT_LABEL.get(cat, cat))}</div>'
            f'<h2>{escape(CAT_LABEL.get(cat, cat))} <span class="note">({len(group)})</span></h2>'
            f'<div class="grid">{"".join(card(i) for i in shown)}</div>{more}'
            f"</div></section>"
        )
    unknown = sum(1 for i in items if not i.get("date") or i.get("date") == "unknown")
    html = head(
        "Tuan Muda Library — index of published work",
        "A searchable, sourced library of published books, maps, posters, videos and apps by Mudasir Khan (Tuan Muda, @youngsirmuda). The database behind this site is items.json.",
        LIBRARY + "/",
    )
    html += header("library")
    html += f"""
<section class="hero"><div class="c">
  <div class="eb">Tuan Muda Library · machine-readable index</div>
  <h1>Everything published, in one place.</h1>
  <p class="lead">This library is the index of <b>published</b> work by Mudasir Khan (Tuan Muda, @youngsirmuda).
  Every page is generated from a single database file, <a href="items.json">items.json</a>.
  Facts that were not verified are marked unknown. Estimates are labeled as estimates. Unpublished work is not listed here.</p>
  <div class="kpis">
    <div class="kpi"><b>{total}</b><span>published items</span></div>
    <div class="kpi"><b>{cats.get('maps',0) + cats.get('posters',0)}</b><span>maps &amp; posters</span></div>
    <div class="kpi"><b>{cats.get('shorts',0) + cats.get('videos',0)}</b><span>videos &amp; shorts</span></div>
    <div class="kpi"><b>{cats.get('books',0)}</b><span>books</span></div>
    <div class="kpi"><b>{unknown}</b><span>with publication date unknown</span></div>
  </div>
  <p class="note"><a href="dashboard.html">Open the database dashboard</a> · <a href="index.json">index.json</a> · <a href="llms.txt">llms.txt</a> · <a href="{SITE}/">Portfolio</a></p>
</div></section>
{''.join(blocks)}
"""
    html += footer()
    return html


def _list(pairs, empty="unknown"):
    if not pairs:
        return f'<p class="unknown">{empty}</p>'
    lis = []
    for p in pairs:
        if isinstance(p, dict):
            name = sanitize_public_text(p.get("name") or p.get("label") or p.get("title") or "source")
            url = p.get("url") or ""
            extra = p.get("detail") or p.get("note") or p.get("file") or ""
            if url:
                lis.append(f"<li><a href=\"{escape(url)}\" rel=\"noopener\">{escape(name)}</a>{(' — ' + escape(str(extra))) if extra else ''}</li>")
            else:
                lis.append(f"<li>{escape(name)}{(' — ' + escape(str(extra))) if extra else ''} <span class=\"unknown\">(URL unknown)</span></li>")
        else:
            lis.append(f"<li>{escape(sanitize_public_text(str(p)))}</li>")
    return "<ul>" + "".join(lis) + "</ul>"


def item_page(item):
    title = sanitize_public_text(item.get("title") or "Untitled")
    summary = sanitize_public_text(item.get("summary") or item.get("description") or "")
    desc = summary or "A published work in the Tuan Muda Library."
    canonical = f"{LIBRARY}/items/{item['id']}.html"
    live = (item.get("links") or {}).get("live") or ""
    date = item.get("date") or "unknown"
    rec = item.get("recipe") or {}
    # This public research page introduces its maker only as Tuan Muda.
    author = "Tuan Muda" if item.get("id") == "apps-malaysia-corporate-offshore-network" else "Mudasir Khan"
    html = head(f"{title} — Tuan Muda Library", desc[:300], canonical, author=author)
    html += header("library")
    img = img_src(item.get("image") or "")
    img_html = f'<p><img src="{escape(img)}" alt="" style="max-width:100%;border-radius:16px;border:1px solid var(--line)"></p>' if img else ""
    live_html = f'<a href="{escape(live)}" rel="noopener">Open live link</a>' if live else '<span class="unknown">live link unknown</span>'
    numbers = item.get("key_numbers") or []
    if numbers:
        num_html = "<ul>" + "".join(
            "<li><b>{}</b>: {} {}{}</li>".format(
                escape(str(n.get("label"))),
                escape(str(n.get("value"))),
                '<span class="pill warn">estimate</span>' if n.get("estimate") else "",
                (" — " + escape(sanitize_public_text(n.get("note") or ""))) if n.get("note") else "",
            )
            for n in numbers
        ) + "</ul>"
    else:
        num_html = '<p class="unknown">No sourced key numbers on file.</p>'

    trans = item.get("transcript")
    trans_html = f"<pre style=\"white-space:pre-wrap\">{escape(sanitize_public_text(trans))}</pre>" if trans else '<p class="unknown">Transcript unknown — none on file.</p>'
    poster = item.get("poster_text")
    poster_html = f"<pre style=\"white-space:pre-wrap\">{escape(sanitize_public_text(poster))}</pre>" if poster else '<p class="unknown">No poster-as-text transcription on file.</p>'
    full = item.get("full_text")
    full_html = f"<div class=\"prose\"><pre style=\"white-space:pre-wrap\">{escape(sanitize_public_text(full))}</pre></div>" if full else ""

    links = "".join(
        f'<li><b>{escape(k)}</b>: <a href="{escape(v)}" rel="noopener">{escape(v)}</a></li>'
        for k, v in (item.get("links") or {}).items() if v
    ) or '<li class="unknown">No links on file.</li>'

    scripts = rec.get("scripts") or []
    if scripts:
        sh = "<ul>" + "".join(
            "<li>{}{}</li>".format(
                escape(s.get("path") if isinstance(s, dict) else str(s)),
                " (copied into the library)" if isinstance(s, dict) and s.get("copied") else "",
            )
            for s in scripts
        ) + "</ul>"
    else:
        sh = '<p class="unknown">No build scripts copied for this item.</p>'

    related = item.get("related_ids") or []
    rel_html = ""
    if related:
        rel_html = "<p>Related: " + " · ".join(f'<a href="{escape(r)}.html">{escape(r)}</a>' for r in related) + "</p>"

    notes = item.get("notes") or []
    notes_html = _list(notes, "No extra notes.") if notes else '<p class="note">No extra notes.</p>'
    if notes and all(isinstance(n, str) for n in notes):
        notes_html = "<ul>" + "".join(f"<li>{escape(sanitize_public_text(n))}</li>" for n in notes) + "</ul>"

    html += f"""
<section class="hero"><div class="c">
  <p><a href="../">← Library</a></p>
  <div class="eb">{escape(CAT_LABEL.get(item.get('category'), item.get('category')))} · {escape(item.get('type') or '')}</div>
  <h1>{escape(title)}</h1>
  <p class="lead">{escape(summary) if summary else '<span class="unknown">No verified summary on file.</span>'}</p>
  {img_html}
  <div class="meta">
    <div><dt>Published</dt><dd>{"<span class='unknown'>unknown</span>" if date=="unknown" else escape(date)}</dd></div>
    <div><dt>Record added</dt><dd>{escape(item.get('added') or 'unknown')}</dd></div>
    <div><dt>Record updated</dt><dd>{escape(item.get('updated') or 'unknown')}</dd></div>
    <div><dt>Status</dt><dd>{escape(item.get('status'))} / {escape(item.get('visibility'))}</dd></div>
    <div><dt>Live link</dt><dd>{live_html}</dd></div>
    <div><dt>Recipe</dt><dd>{escape(rec.get('completeness') or 'unknown')}</dd></div>
    <div><dt>ID</dt><dd><code>{escape(item.get('id'))}</code></dd></div>
  </div>
  {rel_html}
</div></section>
<section class="s"><div class="c prose">
  <h2>Key numbers</h2>{num_html}
  {full_html}
  <h2>Sources</h2>{_list(item.get('sources') or [], "No sources on file.")}
  <h2>Links</h2><ul>{links}</ul>
  <h2>Video description / transcript</h2>
  <h3>Description</h3>
  {"<pre style='white-space:pre-wrap'>"+escape(sanitize_public_text(item.get('description') or ''))+"</pre>" if item.get("description") else '<p class="unknown">Description unknown — none on file beyond the title or summary.</p>'}
  <h3>Transcript</h3>{trans_html}
  <h2>Poster figures as text</h2>{poster_html}
  <h2>How it was made</h2>
  <p class="note">Recipe completeness: <b>{escape(rec.get('completeness') or 'unknown')}</b>. Missing pieces are marked unknown so a later bot can fill them in rather than guess.</p>
  <h3>Data sources</h3>{_list(rec.get('data_sources') or [], "No recipe data sources on file.")}
  <h3>Steps</h3>{_list(rec.get('steps') or [], "Steps unknown.")}
  <h3>Build scripts</h3>{sh}
  <h3>Tools &amp; settings</h3>
  <p>Tools: {escape(", ".join(rec.get("tools") or []) or "unknown")}</p>
  <pre style="white-space:pre-wrap">{escape(json.dumps(rec.get("settings") or {}, indent=2))}</pre>
  <h3>Style rules</h3>{_list(rec.get("style_rules") or [], "No style rules recorded.")}
  <h3>Music / audio credits</h3>
  <p>{escape(sanitize_public_text(rec.get("music_credits") or "unknown"))}</p>
  <h2>Notes</h2>{notes_html}
</div></section>
"""
    html += footer()
    return html


def bar_rows(counter: dict, total: int) -> str:
    if not counter:
        return '<p class="unknown">none</p>'
    rows = []
    mx = max(counter.values()) or 1
    for k, v in sorted(counter.items(), key=lambda kv: (-kv[1], kv[0])):
        pct = 100 * v / (total or 1)
        rows.append(
            f'<div class="hrow"><span class="l" title="{escape(str(k))}">{escape(str(k))}</span>'
            f'<div class="bar"><i style="width:{100*v/mx:.1f}%"></i></div>'
            f'<span class="n">{v}</span></div>'
        )
    return "".join(rows)


def dashboard(stats: dict):
    ev = stats.get("evaluation") or {}
    measures = ev.get("measures") or []
    totals = stats.get("totals") or {}
    comp = ev.get("composite") or {}
    link = stats.get("link_health") or {}
    storage = stats.get("storage") or {}
    completeness = stats.get("completeness") or {}
    recipe = stats.get("recipe") or {}
    ev_rows = []
    for m in measures:
        score = m.get("score")
        score_s = "unknown" if score is None else f"{score} / 100"
        ev_rows.append(
            "<tr><td><b>{}</b></td><td>{}</td><td class='note'>{}</td></tr>".format(
                escape(m.get("name")), escape(score_s), escape(m.get("how"))
            )
        )
    ev_table = "".join(ev_rows)
    cat_bars = bar_rows(stats.get("by_category") or {}, totals.get("public_items") or 1)
    type_bars = bar_rows(stats.get("by_type") or {}, totals.get("public_items") or 1)
    plat_bars = bar_rows(stats.get("by_platform") or {}, totals.get("public_items") or 1)
    month_bars = bar_rows(stats.get("published_by_month") or {}, totals.get("public_items") or 1)
    comp_pct = {k: int(round(v * 100)) for k, v in (completeness.get("components") or {}).items()}
    comp_bars = bar_rows(comp_pct, 100)
    rec_bars = bar_rows(recipe.get("levels") or {}, totals.get("public_items") or 1)
    rows_json = json.dumps(stats.get("item_rows") or [])
    included = ", ".join(comp.get("included") or [])
    omitted = ", ".join(comp.get("omitted") or []) or "none"
    composite_score = comp.get("score") if comp.get("score") is not None else "—"
    stale_count = (stats.get("freshness") or {}).get("stale_count", 0)
    link_rate = link.get("rate") if link.get("rate") is not None else "unknown"
    html = head(
        "Tuan Muda Library dashboard — database quality",
        "Live quality dashboard for the Tuan Muda Library database: completeness, freshness, coverage, reproducibility, link health and schema validity, all computed from items.json.",
        LIBRARY + "/dashboard.html",
    )
    html += header("dashboard")
    html += f"""
<section class="hero"><div class="c">
  <div class="eb">Database dashboard · generated from items.json</div>
  <h1>Library health</h1>
  <p class="lead">Stats and scores below are computed from the source-of-truth file <a href="items.json">items.json</a>
  whenever the library is regenerated. They are not hand-typed. A null or “unknown” score means the measure could not be computed honestly from what is on file.</p>
  <div class="kpis">
    <div class="kpi"><b>{totals.get('public_items', 0)}</b><span>published public items</span></div>
    <div class="kpi"><b>{totals.get('unpublished_private', 0)}</b><span>unpublished (private index)</span></div>
    <div class="kpi"><b>{totals.get('unlisted_private', 0)}</b><span>unlisted apps (private)</span></div>
    <div class="kpi"><b>{composite_score}</b><span>composite score</span></div>
    <div class="kpi"><b>{stale_count}</b><span>stale records (&gt;90 days)</span></div>
    <div class="kpi"><b>{link.get('broken', 0)}</b><span>broken live links (checked)</span></div>
  </div>
  <p class="note">Composite: {escape(comp.get('how') or '')} Included: {escape(included)}. Omitted: {escape(omitted)}.</p>
</div></section>
<section class="s"><div class="c">
  <h2>Counts</h2>
  <div class="charts">
    <div class="chart"><h3>By category</h3>{cat_bars}</div>
    <div class="chart"><h3>By type</h3>{type_bars}</div>
    <div class="chart"><h3>By platform</h3>{plat_bars}</div>
    <div class="chart"><h3>Publication date (YYYY-MM)</h3>{month_bars}</div>
  </div>
  <p class="note">Record added dates are mostly the ingest date. Publication date “unknown” is a coverage gap, not a stale record.</p>
</div></section>
<section class="s"><div class="c">
  <h2>Completeness &amp; recipes</h2>
  <div class="charts">
    <div class="chart"><h3>Share of items with each field</h3>{comp_bars}
      <p class="note">Bars show percent of public items (0–100). Average completeness: {completeness.get('average')}</p>
    </div>
    <div class="chart"><h3>Recipe completeness</h3>{rec_bars}
      <p class="note">Full reproducibility rate: {recipe.get('reproducibility_full')}. Full or partial: {recipe.get('reproducibility_full_or_partial')}.</p>
    </div>
  </div>
  <h2>Storage</h2>
  <p>Library folder: {storage.get('library_bytes', 0):,} bytes. Recipes: {storage.get('recipes_bytes', 0):,} bytes. items.json: {storage.get('items_json_bytes', 0):,} bytes.</p>
  <h2>Link health</h2>
  <p>Checked {link.get('checked', 0)} · OK {link.get('ok', 0)} · broken {link.get('broken', 0)} · unknown {link.get('unknown', 0)} · unchecked {link.get('unchecked', 0)}.
  Rate (OK / definite results): {link_rate}.</p>
  <p class="note">{escape(link.get('note') or '')}</p>
</div></section>
<section class="s" id="evaluation"><div class="c">
  <h2>How this library is evaluated</h2>
  <p class="lead">These are the measures used to judge whether the database is complete, accurate enough to research from, fresh, and reproducible. Each score is computed from items.json. None of the scores are typed by hand.</p>
  <table>
    <thead><tr><th>Measure</th><th>Score</th><th>How it is computed</th></tr></thead>
    <tbody>{ev_table}</tbody>
  </table>
</div></section>
<section class="s" id="items"><div class="c">
  <h2>Search &amp; filter items</h2>
  <div class="filters">
    <input type="search" id="q" placeholder="Search title, id, platform…" style="min-width:240px">
    <select id="cat"><option value="">All categories</option></select>
    <select id="rec"><option value="">All recipe levels</option><option>full</option><option>partial</option><option>unknown</option></select>
  </div>
  <p class="note" id="count"></p>
  <div style="overflow:auto"><table>
    <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Completeness</th><th>Recipe</th><th>Sources</th><th>Live</th></tr></thead>
    <tbody id="rows"></tbody>
  </table></div>
</div></section>
<script>
const ROWS = {rows_json};
const cat = document.getElementById('cat');
const cats = [...new Set(ROWS.map(r => r.category))].sort();
for (const c of cats) {{ const o=document.createElement('option'); o.value=c; o.textContent=c; cat.appendChild(o); }}
function render() {{
  const q = (document.getElementById('q').value || '').toLowerCase();
  const c = cat.value;
  const rec = document.getElementById('rec').value;
  const out = ROWS.filter(r => {{
    if (c && r.category !== c) return false;
    if (rec && r.recipe !== rec) return false;
    if (!q) return true;
    const hay = [r.title, r.id, r.type, (r.platforms||[]).join(' '), r.live].join(' ').toLowerCase();
    return hay.includes(q);
  }});
  document.getElementById('count').textContent = out.length + ' of ' + ROWS.length + ' public items';
  document.getElementById('rows').innerHTML = out.map(r => `<tr>
    <td><a href="items/${{r.id}}.html">${{escapeHtml(r.title)}}</a></td>
    <td>${{escapeHtml(r.category||'')}}</td>
    <td>${{escapeHtml(r.date||'unknown')}}</td>
    <td>${{r.completeness}}</td>
    <td>${{escapeHtml(r.recipe||'unknown')}}</td>
    <td>${{r.has_sources ? 'yes' : 'no'}}</td>
    <td>${{r.live ? `<a href="${{r.live}}" rel="noopener">link</a>` : 'unknown'}}</td>
  </tr>`).join('');
}}
function escapeHtml(s){{return String(s||'').replace(/[&<>"']/g, m => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[m]));}}
document.getElementById('q').addEventListener('input', render);
cat.addEventListener('change', render);
document.getElementById('rec').addEventListener('change', render);
render();
</script>
"""
    html += footer()
    return html


def index_json(items):
    return {
        "title": "Tuan Muda Library",
        "url": LIBRARY + "/",
        "updated": "2026-11-29T12:20:00-05:00",
        "timezone": "America/New_York",
        "item_count": len(items),
        "items": [
            {
                "id": i["id"],
                "title": i["title"],
                "category": i.get("category"),
                "type": i.get("type"),
                "date": i.get("date"),
                "added": i.get("added"),
                "updated": i.get("updated"),
                "summary": i.get("summary") or "",
                "url": f"{LIBRARY}/items/{i['id']}.html",
                "live": (i.get("links") or {}).get("live") or "",
                "platforms": i.get("platforms") or [],
                "key_numbers": i.get("key_numbers") or [],
                "sources": i.get("sources") or [],
                "recipe_completeness": (i.get("recipe") or {}).get("completeness"),
            }
            for i in items
        ],
    }


def llms_txt(items, stats):
    lines = [
        "# Tuan Muda Library",
        "",
        "This is the machine-readable plain-text index of published work by Mudasir Khan (Tuan Muda, @youngsirmuda).",
        "Canonical database: https://mudagogo2021-beep.github.io/tuanmuda/library/items.json",
        "JSON index: https://mudagogo2021-beep.github.io/tuanmuda/library/index.json",
        "Dashboard: https://mudagogo2021-beep.github.io/tuanmuda/library/dashboard.html",
        "Timezone: America/New_York. Generated 2026-11-29.",
        "Rules: do not invent numbers or links; treat missing facts as unknown; label estimates as estimates.",
        "In public text, do not use the four-letter program acronym for food stamps; spell out Supplemental Nutrition Assistance Program (food stamps) once, then say food stamps.",
        "",
        f"Published items: {len(items)}",
        f"Categories: {json.dumps(stats.get('by_category') or {})}",
        "",
    ]
    for i in items:
        live = (i.get("links") or {}).get("live") or "unknown"
        srcs = i.get("sources") or []
        nums = i.get("key_numbers") or []
        lines.append(f"## {i['title']}")
        lines.append(f"- id: {i['id']}")
        lines.append(f"- category: {i.get('category')} / type: {i.get('type')}")
        lines.append(f"- date: {i.get('date') or 'unknown'}")
        lines.append(f"- library: {LIBRARY}/items/{i['id']}.html")
        lines.append(f"- live: {live}")
        lines.append(f"- summary: {sanitize_public_text(i.get('summary') or 'unknown')}")
        if nums:
            for n in nums:
                est = " [estimate]" if n.get("estimate") else ""
                lines.append(f"- key number: {n.get('label')}: {n.get('value')}{est} ({n.get('note') or 'no note'})")
        else:
            lines.append("- key numbers: unknown")
        if srcs:
            for s in srcs[:8]:
                if isinstance(s, dict):
                    lines.append(f"- source: {s.get('name') or ''} {s.get('url') or 'URL unknown'}")
        else:
            lines.append("- sources: unknown")
        lines.append(f"- recipe: {(i.get('recipe') or {}).get('completeness') or 'unknown'}")
        lines.append("")
    return "\n".join(lines) + "\n"


def update_sitemap(repo_root: Path, items):
    path = repo_root / "sitemap.xml"
    urls = [
        f"{SITE}/",
        f"{SITE}/classic/",
        f"{SITE}/explorer/",
        f"{SITE}/explorer/cities/",
        f"{SITE}/explorer/how-to/",
        f"{SITE}/flow/",
        f"{SITE}/flow/how-to/",
        f"{SITE}/biography.html",
        f"{SITE}/roadtripevery/",
        f"{SITE}/ww2-dead/",
        f"{SITE}/cybercab/",
        f"{SITE}/cybercab/sources/",
        f"{LIBRARY}/",
        f"{LIBRARY}/dashboard.html",
        f"{SITE}/network/",
        f"{SITE}/globe/",
        f"{LIBRARY}/llms.txt",
    ]
    urls.extend(f"{LIBRARY}/items/{i['id']}.html" for i in items)
    body = '<?xml version="1.0" encoding="UTF-8"?>\n'
    body += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    for u in urls:
        body += f"  <url><loc>{u}</loc></url>\n"
    body += "</urlset>\n"
    path.write_text(body, encoding="utf-8")


def patch_index_nav(repo_root: Path):
    path = repo_root / "index.html"
    html = path.read_text(encoding="utf-8")
    if "/library/" in html:
        return
    html = html.replace(
        '<nav><a href="#about">About</a>',
        '<nav><a href="library/">Library</a><a href="library/dashboard.html">Dashboard</a><a href="#about">About</a>',
        1,
    )
    path.write_text(html, encoding="utf-8")


def render_all(repo_root: Path, db: dict, stats: dict):
    lib = repo_root / "library"
    items_dir = lib / "items"
    items_dir.mkdir(parents=True, exist_ok=True)
    # clear old generated item pages
    for p in items_dir.glob("*.html"):
        p.unlink()
    items = public_items(db)
    (lib / "index.html").write_text(landing(db, stats), encoding="utf-8")
    (lib / "dashboard.html").write_text(dashboard(stats), encoding="utf-8")
    (lib / "index.json").write_text(json.dumps(index_json(items), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (lib / "llms.txt").write_text(llms_txt(items, stats), encoding="utf-8")
    (lib / "stats.json").write_text(json.dumps(stats, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for item in items:
        (items_dir / f"{item['id']}.html").write_text(item_page(item), encoding="utf-8")
    update_sitemap(repo_root, items)
    patch_index_nav(repo_root)
    try:  # newspaper front page, generated from the same items.json
        from build_frontpage import build as build_frontpage
        build_frontpage()
    except Exception as exc:  # never block the library build on the front page
        print(f"front page not rebuilt: {exc}")
    return len(items)
