/* Searchable database over the graph already loaded by app.js. No second fetch. */
(function () {
  const GROUP_LABEL = {
    BURSA_LISTED_COMPANY: "Bursa listed",
    ICIJ_LABUAN_ENTITY: "Labuan entity",
    ICIJ_ENTITY: "ICIJ entity",
    ICIJ_OFFICER: "Officer",
    ICIJ_INTERMEDIARY: "Intermediary",
    SSM_HIGH_RISK_COMPANY: "SSM company",
    SSM_CORPORATE_SHAREHOLDER: "Corporate shareholder",
    SSM_DIRECTOR: "SSM director",
    SSM_SHAREHOLDER: "Shareholder"
  };
  const TYPE_PILLS = [
    ["all", "All"],
    ["BURSA_LISTED_COMPANY", "Bursa listed"],
    ["ICIJ_LABUAN_ENTITY", "Labuan entities"],
    ["ICIJ_ENTITY", "Other ICIJ entities"],
    ["ICIJ_OFFICER", "Officers"],
    ["ICIJ_INTERMEDIARY", "Intermediaries"]
  ];

  const state = {
    records: [],
    byId: new Map(),
    neighbors: new Map(),
    query: "",
    group: "all",
    source: "all",
    jurisdiction: "all",
    country: "all",
    bursaOnly: false,
    sortKey: "name",
    sortDir: 1,
    page: 0,
    pageSize: 50,
    filtered: [],
    openId: null,
    shownLinks: 40
  };

  function text(v) {
    if (v == null || v === "") return "";
    if (Array.isArray(v)) return v.map(text).filter(Boolean).join(" ");
    if (typeof v === "object") return "";
    return String(v);
  }

  function sourceFamily(sourceId, dataSource, group) {
    const s = sourceId || "";
    const d = dataSource || "";
    if (group === "BURSA_LISTED_COMPANY" || /wikidata|bursa/i.test(d)) return "Wikidata/Bursa";
    if (s.includes("Panama")) return "Panama Papers";
    if (s.includes("Pandora")) return "Pandora Papers";
    if (s.includes("Paradise")) return "Paradise Papers";
    if (s.includes("Bahamas")) return "Bahamas Leaks";
    if (s.includes("Offshore Leaks")) return "Offshore Leaks";
    return s || "Other";
  }

  function countriesOf(raw) {
    return text(raw).split(/[;|]/).map((s) => s.trim()).filter(Boolean);
  }

  function build(graph) {
    const nodes = graph.nodes || [];
    const edges = graph.edges || [];
    const degree = new Map();
    const linked = new Set();
    const neighbors = new Map();
    for (const e of edges) {
      degree.set(e.source, (degree.get(e.source) || 0) + 1);
      degree.set(e.target, (degree.get(e.target) || 0) + 1);
      if (e.relation === "ICIJ_MATCH") {
        linked.add(e.source);
        linked.add(e.target);
      }
      const link = (e.data && (e.data.link || e.data.rel_type)) || e.relation;
      if (!neighbors.has(e.source)) neighbors.set(e.source, []);
      if (!neighbors.has(e.target)) neighbors.set(e.target, []);
      neighbors.get(e.source).push({ other: e.target, relation: e.relation, link });
      neighbors.get(e.target).push({ other: e.source, relation: e.relation, link });
    }
    const records = nodes.map((n) => {
      const a = n.data || n.attributes || {};
      const name = n.label || a.legal_name || n.id;
      const jurisdiction = text(a.jurisdiction);
      const countryList = countriesOf(a.countries);
      const sourceDetail = text(a.source_id || a.data_source);
      const family = sourceFamily(a.source_id, a.data_source, n.group);
      const score = Number(a.offshore_link_score ?? a.link_score ?? 0) || 0;
      const bits = [
        name, n.id, a.stock_code, a.legal_name, a.original_name, a.former_name,
        jurisdiction, a.jurisdiction_code, a.countries, a.country_codes, sourceDetail,
        a.address, a.note, a.icij_node_id, a.service_provider, a.company_type, a.ibcRUC,
        a.malaysia_search_fields, a.status
      ];
      if (/malayan banking/i.test(name)) bits.push("maybank");
      const hay = bits.map(text).join(" ").toLowerCase();
      return {
        id: n.id,
        name,
        group: n.group,
        typeLabel: GROUP_LABEL[n.group] || n.group || "Record",
        jurisdiction,
        countryList,
        country: countryList.join("; "),
        place: [jurisdiction, countryList[0]].filter(Boolean).join(" · ") || "—",
        sourceFamily: family,
        sourceDetail,
        degree: degree.get(n.id) || 0,
        linkScore: score,
        bursaLinked: n.group === "BURSA_LISTED_COMPANY" || linked.has(n.id) || a.bursa_name_match === true,
        hay,
        attrs: a
      };
    });
    state.records = records;
    state.byId = new Map(records.map((r) => [r.id, r]));
    state.neighbors = neighbors;
    state.page = 0;
    state.openId = null;
    fillSelects();
    renderTypePills();
    applyFilters();
    closeDrawer();
  }

  function fillSelects() {
    const sources = new Map();
    const juris = new Map();
    const countries = new Map();
    for (const r of state.records) {
      sources.set(r.sourceFamily, (sources.get(r.sourceFamily) || 0) + 1);
      if (r.jurisdiction) juris.set(r.jurisdiction, (juris.get(r.jurisdiction) || 0) + 1);
      for (const c of r.countryList) countries.set(c, (countries.get(c) || 0) + 1);
    }
    fillOne("dbSource", "All sources", sources);
    fillOne("dbJurisdiction", "All jurisdictions", juris);
    fillOne("dbCountry", "All countries", countries);
    state.source = "all";
    state.jurisdiction = "all";
    state.country = "all";
  }

  function fillOne(id, allLabel, counts) {
    const el = document.getElementById(id);
    if (!el) return;
    const rows = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    el.innerHTML = `<option value="all">${escapeHtml(allLabel)}</option>` +
      rows.map(([name, n]) => `<option value="${escapeHtml(name)}">${escapeHtml(name)} (${n.toLocaleString()})</option>`).join("");
  }

  function renderTypePills() {
    const host = document.getElementById("dbTypes");
    if (!host) return;
    const counts = { all: state.records.length };
    for (const r of state.records) counts[r.group] = (counts[r.group] || 0) + 1;
    host.innerHTML = TYPE_PILLS.filter(([key]) => key === "all" || counts[key]).map(([key, label]) => {
      const on = state.group === key ? " is-on" : "";
      const n = counts[key] || 0;
      return `<button type="button" class="chip${on}" data-group="${key}" aria-pressed="${on ? "true" : "false"}">${escapeHtml(label)} (${n.toLocaleString()})</button>`;
    }).join("");
  }

  function applyFilters() {
    const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const out = [];
    for (const r of state.records) {
      if (state.group !== "all" && r.group !== state.group) continue;
      if (state.source !== "all" && r.sourceFamily !== state.source) continue;
      if (state.jurisdiction !== "all" && r.jurisdiction !== state.jurisdiction) continue;
      if (state.country !== "all" && !r.countryList.includes(state.country)) continue;
      if (state.bursaOnly && !r.bursaLinked) continue;
      let ok = true;
      for (const t of tokens) {
        if (!r.hay.includes(t)) { ok = false; break; }
      }
      if (ok) out.push(r);
    }
    const dir = state.sortDir;
    const key = state.sortKey;
    out.sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === "number" && typeof bv === "number") {
        if (av !== bv) return (av - bv) * dir;
      } else {
        const as = String(av || "").toLowerCase();
        const bs = String(bv || "").toLowerCase();
        if (as < bs) return -dir;
        if (as > bs) return dir;
      }
      return a.name.localeCompare(b.name);
    });
    state.filtered = out;
    const pages = Math.max(1, Math.ceil(out.length / state.pageSize));
    if (state.page > pages - 1) state.page = 0;
    renderPage();
    markSortHeaders();
  }

  function markSortHeaders() {
    document.querySelectorAll("table.db th[data-sort]").forEach((th) => {
      if (th.dataset.sort === state.sortKey) th.setAttribute("aria-sort", state.sortDir === 1 ? "ascending" : "descending");
      else th.removeAttribute("aria-sort");
    });
  }

  function renderPage() {
    const body = document.getElementById("dbRows");
    const count = document.getElementById("dbCount");
    const pageLabel = document.getElementById("dbPageLabel");
    if (!body) return;
    const total = state.filtered.length;
    const start = total === 0 ? 0 : state.page * state.pageSize;
    const slice = state.filtered.slice(start, start + state.pageSize);
    const end = start + slice.length;
    if (count) {
      count.textContent = total
        ? `Showing ${start + 1}–${end} of ${total.toLocaleString()} records`
        : (state.records.length ? "No records match these filters." : "Loading the published graph…");
    }
    const pages = Math.max(1, Math.ceil(total / state.pageSize));
    if (pageLabel) pageLabel.textContent = total ? `Page ${state.page + 1} of ${pages}` : "";
    body.innerHTML = slice.map((r) => `<tr data-id="${escapeHtml(r.id)}" class="${r.id === state.openId ? "is-open" : ""}">
      <td>${escapeHtml(r.name)}</td>
      <td>${escapeHtml(r.typeLabel)}</td>
      <td>${escapeHtml(r.place)}</td>
      <td class="num">${r.degree.toLocaleString()}</td>
      <td class="num">${r.linkScore ? r.linkScore.toLocaleString() : "—"}</td>
      <td>${escapeHtml(r.sourceFamily)}</td>
    </tr>`).join("");
    const prev = document.getElementById("dbPrev");
    const next = document.getElementById("dbNext");
    if (prev) prev.disabled = state.page <= 0;
    if (next) next.disabled = end >= total;
  }

  function openRecord(id) {
    const r = state.byId.get(id);
    const drawer = document.getElementById("recordDrawer");
    if (!r || !drawer) return;
    state.openId = id;
    state.shownLinks = 40;
    document.body.classList.add("drawer-open");
    document.getElementById("recordKicker").textContent = r.typeLabel;
    document.getElementById("recordTitle").textContent = r.name;
    paintRecord(r);
    drawer.hidden = false;
    renderPage();
  }

  function paintRecord(r) {
    const rows = Object.entries(r.attrs).filter(([k, v]) => !["id", "label", "group"].includes(k) && v != null && v !== "" && !(Array.isArray(v) && !v.length))
      .map(([k, v]) => `<tr><td class="kv-key">${escapeHtml(k)}</td><td class="kv-val">${escapeHtml(text(v) || JSON.stringify(v))}</td></tr>`)
      .join("");
    const groups = new Map();
    for (const link of state.neighbors.get(r.id) || []) {
      if (!groups.has(link.relation)) groups.set(link.relation, []);
      groups.get(link.relation).push(link);
    }
    let relHtml = "";
    if (!groups.size) relHtml = `<p class="note">No direct connections in this file.</p>`;
    for (const [relation, links] of groups) {
      const shown = links.slice(0, state.shownLinks);
      const more = links.length - shown.length;
      relHtml += `<div class="rel-group"><div class="section-title">${escapeHtml(relation)} (${links.length.toLocaleString()})</div>` +
        shown.map((link) => {
          const other = state.byId.get(link.other);
          const name = other ? other.name : link.other;
          const type = other ? other.typeLabel : "";
          return `<button type="button" class="rel-link" data-open="${escapeHtml(link.other)}">${escapeHtml(name)}<small>${escapeHtml(type)}${link.link ? " · " + escapeHtml(link.link) : ""}</small></button>`;
        }).join("") +
        (more > 0 ? `<button type="button" class="btn record-more" style="margin-top:8px">Show ${Math.min(more, 40).toLocaleString()} more</button>` : "") +
        `</div>`;
    }
    document.getElementById("recordBody").innerHTML = `
      <p><button type="button" class="btn btn-primary" id="btnViewInGraph">View in graph</button></p>
      <p class="note">${r.degree.toLocaleString()} direct connections. ${r.bursaLinked ? "This record is a Bursa name-match or a listed issuer." : ""} A name match is a research lead, not proof of control or wrongdoing.</p>
      <div class="section-title">Attributes</div>
      <table class="kv-table"><tr><td class="kv-key">id</td><td>${escapeHtml(r.id)}</td></tr>${rows}</table>
      <div class="section-title" style="margin-top:14px">Connections</div>
      ${relHtml}`;
    if (window.EliteLoop) window.EliteLoop.decorate(r.id, document.getElementById("recordBody"));
    document.getElementById("btnViewInGraph").addEventListener("click", () => {
      if (window.NetworkApp) window.NetworkApp.focusInGraph(r.id);
    });
    document.querySelectorAll(".record-more").forEach((btn) => {
      btn.addEventListener("click", () => { state.shownLinks += 40; paintRecord(r); });
    });
    document.getElementById("recordBody").querySelectorAll("[data-open]").forEach((btn) => {
      btn.addEventListener("click", () => openRecord(btn.getAttribute("data-open")));
    });
  }

  function closeDrawer() {
    const drawer = document.getElementById("recordDrawer");
    if (drawer) drawer.hidden = true;
    state.openId = null;
    document.body.classList.remove("drawer-open");
  }

  function csvCell(v) {
    const s = text(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function exportCsv() {
    const headers = ["id", "name", "type", "stock_code", "jurisdiction", "country", "source_dataset", "source_detail", "icij_node_id", "connections", "link_score", "former_name", "original_name", "address", "note"];
    const lines = [headers.join(",")];
    for (const r of state.filtered) {
      const a = r.attrs;
      lines.push([
        r.id, r.name, r.typeLabel, a.stock_code, r.jurisdiction, r.country, r.sourceFamily,
        r.sourceDetail, a.icij_node_id, r.degree, r.linkScore, a.former_name, a.original_name, a.address, a.note
      ].map(csvCell).join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "malaysia-offshore-network.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function wantsDatabase() {
    const url = new URL(window.location.href);
    return window.location.hash === "#database" || url.searchParams.get("view") === "database";
  }

  function setView(view) {
    document.body.dataset.view = view;
    const db = document.getElementById("databaseView");
    if (db) db.hidden = view !== "database";
    const g = document.getElementById("viewGraph");
    const d = document.getElementById("viewDatabase");
    if (g) { g.classList.toggle("is-on", view === "graph"); g.setAttribute("aria-selected", view === "graph" ? "true" : "false"); }
    if (d) { d.classList.toggle("is-on", view === "database"); d.setAttribute("aria-selected", view === "database" ? "true" : "false"); }
    const url = new URL(window.location.href);
    url.searchParams.delete("view");
    url.hash = view === "database" ? "database" : "";
    history.replaceState(null, "", url.pathname + url.search + url.hash);
    if (view === "graph" && window.NetworkApp) window.NetworkApp.resizeGraph();
  }

  let searchTimer = 0;
  function wire() {
    document.getElementById("viewGraph").addEventListener("click", () => setView("graph"));
    document.getElementById("viewDatabase").addEventListener("click", () => setView("database"));
    window.addEventListener("hashchange", () => {
      if (wantsDatabase()) setView("database");
    });
    const search = document.getElementById("dbSearch");
    search.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.query = search.value;
        state.page = 0;
        applyFilters();
      }, 120);
    });
    document.getElementById("dbTypes").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-group]");
      if (!btn) return;
      state.group = btn.dataset.group;
      state.page = 0;
      renderTypePills();
      applyFilters();
    });
    document.getElementById("dbSource").addEventListener("change", (e) => { state.source = e.target.value; state.page = 0; applyFilters(); });
    document.getElementById("dbJurisdiction").addEventListener("change", (e) => { state.jurisdiction = e.target.value; state.page = 0; applyFilters(); });
    document.getElementById("dbCountry").addEventListener("change", (e) => { state.country = e.target.value; state.page = 0; applyFilters(); });
    document.getElementById("dbBursaOnly").addEventListener("change", (e) => { state.bursaOnly = e.target.checked; state.page = 0; applyFilters(); });
    document.getElementById("dbPageSize").addEventListener("change", (e) => { state.pageSize = Number(e.target.value) || 50; state.page = 0; applyFilters(); });
    document.getElementById("btnExportCsv").addEventListener("click", exportCsv);
    document.querySelector("table.db thead").addEventListener("click", (e) => {
      const th = e.target.closest("th[data-sort]");
      if (!th) return;
      if (state.sortKey === th.dataset.sort) state.sortDir *= -1;
      else { state.sortKey = th.dataset.sort; state.sortDir = th.dataset.sort === "name" || th.dataset.sort === "typeLabel" || th.dataset.sort === "place" || th.dataset.sort === "sourceFamily" ? 1 : -1; }
      state.page = 0;
      applyFilters();
    });
    document.getElementById("dbRows").addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-id]");
      if (tr) openRecord(tr.dataset.id);
    });
    document.getElementById("dbPrev").addEventListener("click", () => { if (state.page > 0) { state.page -= 1; renderPage(); } });
    document.getElementById("dbNext").addEventListener("click", () => {
      if ((state.page + 1) * state.pageSize < state.filtered.length) { state.page += 1; renderPage(); }
    });
    document.getElementById("recordClose").addEventListener("click", () => { closeDrawer(); renderPage(); });
    if (wantsDatabase()) setView("database");
  }

  window.DatabaseView = {
    setGraph(graph) { build(graph); },
    isReady() { return state.byId.size > 0; },
    showRecord(id) { setView("database"); openRecord(id); }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
