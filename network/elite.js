/* Elite Loop view — Malaysia corporate-state network (Tuan Muda). Data: elite_loop.json. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TYPE_ORDER = ["parliament", "senate", "gov", "party", "ec", "ministry", "glic", "statefund", "bank", "glc", "firm", "elite", "fundmgr", "royal", "judge", "offshore", "sanctions"];
  const TIER_TITLE = { ministry: "Tier 1 · Ministry & guarantors", glic: "Tier 2 · GLICs & sovereign funds", bank: "Tier 3 · Banks & finance houses", glc: "Tier 4 · Flagship GLCs", firm: "Tier 5 · Connected private firms", elite: "Executives & political figures", judge: "Tier 6 · Judges & legal figures", parliament: "Parliament · Dewan Rakyat", senate: "Senate · Dewan Negara", gov: "Cabinet & state governments", ec: "Election Commission (SPR)", statefund: "State sovereign funds & state GLICs", fundmgr: "Fund managers / fund CEOs", royal: "Malay Royal Houses", party: "Political parties & coalitions", offshore: "Tier 7 · Offshore, shadow fleet & sanctioned", sanctions: "US Treasury OFAC (sanctions)" };
  // Legend sync (v4): the types that have their own one-click filter, with the colour and shape used on the map.
  const TIER_META = { royal: { label: "Malay Royal House", color: "#eab308", shape: "diamond" }, party: { label: "Political party / coalition", color: "#f43f5e", shape: "diamond" }, statefund: { label: "State sovereign fund / state GLIC", color: "#b45309", shape: "hexagon" }, offshore: { label: "Offshore, shadow fleet & sanctioned (Tier 7)", color: "#ec4899", shape: "star" } };
  const CLIP = { diamond: "polygon(50% 0,100% 50%,50% 100%,0 50%)", star: "polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)", hexagon: "polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)" };
  const PERSON = { elite: 1, fundmgr: 1, royal: 1, judge: 1 };
  const KIND_TEXT = { exact: "exact name match", alias: "reviewed alias", related: "related name (group company), not the same entity" };
  let data = null, cy = null, ready = false, wantActive = false;
  const state = { types: new Set(TYPE_ORDER), diagram: "all", showUnverified: true, layout: "columns", query: "", bridge: false, linkedOnly: false };
  const byId = {}, edgeById = {}, icijToElite = {};

  function toast(msg) { const t = $("eliteToast"); if (!t) return; t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }

  function load() {
    return fetch("elite_loop.json").then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then((d) => {
      data = d;
      d.nodes.forEach((n) => { byId[n.id] = n; n.icij.forEach((m) => { (icijToElite[m.id] = icijToElite[m.id] || []).push({ node: n.id, kind: m.kind }); }); });
      d.edges.forEach((e) => { edgeById[e.id] = e; });
      build();
      ready = true;
      if (wantActive) activate(true);
    }).catch((err) => { const c = $("eliteInspector"); if (c) c.innerHTML = '<p class="note">The Elite Loop data could not be loaded (' + esc(err.message) + ').</p>'; });
  }

  function degree(id) { return data.edges.filter((e) => e.source === id || e.target === id).length; }

  function styleSheet() {
    return [
      { selector: "node", style: { "background-color": "data(color)", shape: "data(shape)", label: "data(label)", color: "#e9ecf7", "font-size": 10, "font-family": "Inter, system-ui, sans-serif", "text-wrap": "wrap", "text-max-width": 96, "text-valign": "bottom", "text-margin-y": 4, width: "data(size)", height: "data(size)", "border-width": 1.5, "border-color": "#0b1020", "text-outline-width": 2, "text-outline-color": "#070b18", "min-zoomed-font-size": 6 } },
      { selector: "node[?xref]", style: { "border-width": 3.5, "border-color": "#fbbf24" } },
      { selector: "node[?xrefRelated]", style: { "border-width": 2.5, "border-color": "#fbbf24", "border-style": "dashed" } },
      { selector: "edge", style: { width: 1.8, "line-color": "#6ea8ff", "curve-style": "bezier", opacity: 0.8, "target-arrow-shape": "none", "arrow-scale": 0.9 } },
      { selector: "edge[?directed]", style: { "target-arrow-shape": "triangle", "target-arrow-color": "#6ea8ff" } },
      { selector: 'edge[status = "unverified"]', style: { "line-style": "dashed", "line-dash-pattern": [6, 4], "line-color": "#f2b58a", "target-arrow-color": "#f2b58a", opacity: 0.85 } },
      { selector: "node[?bridge]", style: { "border-width": 4, "border-color": "#f43f5e", "font-weight": 700 } },
      { selector: 'edge[kind = "politics"]', style: { "line-color": "#f472b6", "target-arrow-color": "#f472b6" } },
      { selector: 'edge[kind = "ec"]', style: { "line-color": "#22d3ee", "target-arrow-color": "#22d3ee" } },
      { selector: 'edge[kind = "family"]', style: { "line-style": "dotted", "line-color": "#c084fc", width: 2.2 } },
      { selector: 'edge[kind = "stake"]', style: { "line-color": "#eab308", "target-arrow-color": "#eab308" } },
      { selector: 'edge[kind = "sanction"]', style: { "line-color": "#f87171", "target-arrow-color": "#f87171" } },
      { selector: 'edge[kind = "codesignation"], edge[kind = "namematch"]', style: { "line-style": "dotted", "line-color": "#fbbf24", "target-arrow-color": "#fbbf24", width: 2.2 } },
      { selector: 'edge[?lead][status = "unverified"]', style: { "line-style": "dashed", "line-dash-pattern": [2, 6], "line-color": "#94a3b8", "target-arrow-color": "#94a3b8" } },
      { selector: ".dim", style: { opacity: 0.12 } },
      { selector: "node.hl", style: { "border-width": 4, "border-color": "#e8c35a", "z-index": 20 } },
      { selector: "edge.hl", style: { width: 4, opacity: 1, "line-color": "#e8c35a", "target-arrow-color": "#e8c35a", "z-index": 20 } },
      { selector: "edge.path", style: { width: 4.5, opacity: 1, "line-color": "#34d399", "target-arrow-color": "#34d399", "z-index": 30 } },
      { selector: 'edge.path[status = "unverified"]', style: { "line-color": "#fbbf24", "target-arrow-color": "#fbbf24" } },
      { selector: "node.path", style: { "border-width": 4, "border-color": "#34d399", "z-index": 30 } },
      { selector: "node:selected", style: { "border-width": 4.5, "border-color": "#ffffff" } },
      { selector: "edge:selected", style: { width: 4.5, "line-color": "#ffffff", "target-arrow-color": "#ffffff" } },
      { selector: ".found", style: { "border-width": 4, "border-color": "#ffffff" } }
    ];
  }

  function build() {
    const maxDeg = Math.max(...data.nodes.map((n) => degree(n.id)));
    const els = [];
    data.nodes.forEach((n) => {
      const d = degree(n.id);
      els.push({ data: { id: n.id, label: n.label, color: n.color, shape: n.shape, type: n.type, size: 22 + Math.round((d / maxDeg) * 24), bridge: !!n.bridge, xref: n.icij.some((m) => m.kind !== "related"), xrefRelated: n.icij.length > 0 && !n.icij.some((m) => m.kind !== "related"), maps: n.maps } });
    });
    data.edges.forEach((e) => els.push({ data: { id: e.id, source: e.source, target: e.target, directed: e.directed, status: e.status, maps: e.maps, rel: e.rel, kind: e.kind || "", lead: !!e.lead } }));
    cy = cytoscape({ container: $("eliteCy"), elements: els, style: styleSheet(), minZoom: 0.15, maxZoom: 3, layout: { name: "preset" } });
    cy.on("tap", "node", (e) => selectNode(e.target.id()));
    cy.on("tap", "edge", (e) => selectEdge(e.target.id()));
    cy.on("tap", (e) => { if (e.target === cy) clearSelection(); });
    buildSidebar();
    applyFilters(true);
    showIntro();
  }

  function buildSidebar() {
    const counts = {}; data.nodes.forEach((n) => { counts[n.type] = (counts[n.type] || 0) + 1; });
    $("eliteLayers").innerHTML = TYPE_ORDER.filter((t) => counts[t]).map((t) => {
      const n = data.nodes.find((x) => x.type === t);
      return '<label class="toggle-item"><span class="toggle-left"><input type="checkbox" class="elite-type" data-type="' + t + '" checked><span class="swatch" style="background:' + ((TIER_META[t] || n).color) + ';width:13px;height:13px;' + (CLIP[(TIER_META[t] || n).shape] ? 'border-radius:0;clip-path:' + CLIP[(TIER_META[t] || n).shape] + ';' : '') + '"></span>' + esc(TIER_TITLE[t]) + '</span><span class="slider-val">' + (counts[t] || 0) + "</span></label>";
    }).join("");
    $("eliteLayers").addEventListener("change", (e) => {
      const el = e.target.closest(".elite-type"); if (!el) return;
      state.linkedOnly = false;
      if (el.checked) state.types.add(el.dataset.type); else state.types.delete(el.dataset.type);
      applyFilters(true);
    });
    const opts = data.nodes.slice().sort((a, b) => a.label.localeCompare(b.label)).map((n) => '<option value="' + n.id + '">' + esc(n.label) + "</option>").join("");
    $("elitePathFrom").innerHTML = opts; $("elitePathTo").innerHTML = opts;
    $("elitePathFrom").value = "dewan_negara"; $("elitePathTo").value = "tnb";
    $("eliteDiagram").innerHTML = '<option value="all">All diagrams</option>' + Object.entries(data.meta.diagrams).map(([k, v]) => '<option value="' + k + '">' + esc(v) + "</option>").join("");
    const c = data.meta.counts;
    $("eliteKpis").innerHTML = '<div class="kpi"><b>' + c.edges_sourced + '</b><span>links with a public source</span></div><div class="kpi"><b>' + c.edges_unverified + '</b><span>links from the diagrams, unverified</span></div><div class="kpi"><b>' + c.nodes_with_icij_link + '</b><span>entities matched to the ICIJ graph</span></div><div class="kpi"><b>' + (c.nodes_on_bursa_roster_exact) + '</b><span>entities on the Bursa roster</span></div><div class="kpi"><b>' + (c.people || 0) + '</b><span>people mapped</span></div><div class="kpi"><b>' + (c.people_politics_and_boards || 0) + '</b><span>people in politics <em>and</em> on boards</span></div>';
    const br = data.nodes.filter((n) => n.bridge).sort((a, b) => b.boards.length + b.politics.length - a.boards.length - a.politics.length || a.label.localeCompare(b.label));
    const bl = $("eliteBridgeList");
    if (bl) bl.innerHTML = br.map((n) => '<button type="button" class="rel-link elite-node" data-node="' + n.id + '">' + esc(n.label) + "<small>" + esc(n.politics.join(", ")) + " ↔ " + esc(n.boards.join(", ")) + "</small></button>").join("");
    const bt = $("eliteBridge"); if (bt) bt.addEventListener("change", (e) => { state.bridge = e.target.checked; applyBridge(); });
    $("eliteSearch").addEventListener("input", (e) => { state.query = e.target.value.trim().toLowerCase(); applySearch(); });
    $("eliteSearch").addEventListener("keydown", (e) => { if (e.key === "Enter") { const hit = cy.nodes(".found:visible").first(); if (hit && hit.length) selectNode(hit.id()); } });
    $("eliteDiagram").addEventListener("change", (e) => { state.diagram = e.target.value; applyFilters(true); });
    $("eliteShowUnverified").addEventListener("change", (e) => { state.showUnverified = e.target.checked; applyFilters(true); });
    $("eliteLayout").addEventListener("change", (e) => { state.layout = e.target.value; runLayout(); });
    $("eliteTiersLow").addEventListener("click", () => setTypes(["ministry", "glic", "bank"]));
    $("eliteTiersAll").addEventListener("click", () => { $("eliteDiagram").value = "all"; state.diagram = "all"; setTypes(TYPE_ORDER); });
    const chip = (id, types, diagram) => { const b = $(id); if (b) b.addEventListener("click", () => { $("eliteDiagram").value = diagram || "all"; state.diagram = diagram || "all"; setTypes(types, true); }); };
    chip("eliteRoyals", ["royal", "firm", "glc", "statefund"]);
    chip("eliteParties", ["party", "elite", "gov"], "map9");
    chip("eliteStateFunds", ["statefund", "gov", "elite", "royal", "glic"]);
    const t7 = $("eliteTier7"); if (t7) t7.addEventListener("click", () => setTypes(["offshore", "sanctions", "firm", "glc"]));
    $("elitePathGo").addEventListener("click", () => tracePath($("elitePathFrom").value, $("elitePathTo").value, $("elitePathSourced").checked));
    $("elitePathClear").addEventListener("click", () => { clearPath(); });
    $("eliteFit").addEventListener("click", () => cy.fit(cy.elements(":visible"), 40));
    $("eliteRelayout").addEventListener("click", runLayout);
    $("eliteExportPng").addEventListener("click", () => { const a = document.createElement("a"); a.href = cy.png({ full: true, bg: "#070b18", scale: 2 }); a.download = "malaysia-elite-network.png"; a.click(); });
    $("eliteExportJson").addEventListener("click", () => { const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "elite_loop.json"; a.click(); URL.revokeObjectURL(a.href); });
    $("eliteAboutBtn").addEventListener("click", () => { const d = $("eliteAbout"); if (d && d.showModal) d.showModal(); });
    $("eliteAboutClose").addEventListener("click", () => $("eliteAbout").close());
    $("eliteMethod").textContent = data.meta.method; (() => { const t = data.meta.disclaimer; const k = t.indexOf(". ") + 1; $("eliteDisclaimerText").innerHTML = "<strong>" + esc(t.slice(0, k)) + "</strong>" + esc(t.slice(k)); })();
  }

  function setTypes(list, linkedOnly) {
    state.types = new Set(list); state.linkedOnly = !!linkedOnly;
    document.querySelectorAll(".elite-type").forEach((el) => { el.checked = state.types.has(el.dataset.type); });
    applyFilters(true);
  }

  function applyFilters(relayout) {
    cy.batch(() => {
      cy.nodes().forEach((n) => {
        const t = n.data("type"); const diagOk = state.diagram === "all" || n.data("maps").indexOf(state.diagram) >= 0;
        n.style("display", state.types.has(t) && diagOk ? "element" : "none");
      });
      cy.edges().forEach((e) => {
        const diagOk = state.diagram === "all" || e.data("maps").indexOf(state.diagram) >= 0;
        const stOk = state.showUnverified || e.data("status") === "sourced";
        e.style("display", diagOk && stOk && e.source().visible() && e.target().visible() ? "element" : "none");
      });
    });
    if (state.linkedOnly) cy.nodes().forEach((n) => { if (n.visible() && n.connectedEdges(":visible").length === 0) n.style("display", "none"); });
    if (state.diagram !== "all") cy.nodes().forEach((n) => { if (n.visible() && n.connectedEdges(":visible").length === 0 && n.data("maps").indexOf(state.diagram) < 0) n.style("display", "none"); });
    updateStats();
    if (relayout) runLayout();
    applySearch();
  }

  function applyBridge() {
    if (!cy) return;
    cy.elements().removeClass("dim hl");
    if (!state.bridge) return;
    const b = cy.nodes("[?bridge]:visible");
    cy.elements().addClass("dim");
    const keep = b.union(b.connectedEdges(":visible")).union(b.connectedEdges(":visible").connectedNodes());
    keep.removeClass("dim"); b.addClass("hl");
  }

  function updateStats() {
    const ev = cy.edges(":visible");
    $("eliteStatNodes").textContent = cy.nodes(":visible").length;
    $("eliteStatEdges").textContent = ev.length;
    $("eliteStatSourced").textContent = ev.filter('[status = "sourced"]').length;
    $("eliteStatUnverified").textContent = ev.filter('[status = "unverified"]').length;
  }

  function runLayout() {
    if (!cy) return;
    const vis = cy.elements(":visible");
    if (state.layout === "columns") {
      // Tier columns, left to right: judges | ministry | GLICs | banks | GLCs | firms | executives.
      const COL = { parliament: 0, senate: 0, gov: 0, party: 0, ec: 0, ministry: 0, glic: 2, statefund: 2, bank: 3, glc: 3, firm: 4, elite: 5, fundmgr: 5, judge: 5, royal: 1, offshore: 6, sanctions: 7 };
      const colOf = (n) => { const t = n.data("type"); if (PERSON[t] && t !== "royal") { const d = byId[n.id()]; if (d && d.politics && d.politics.length) return 1; } return COL[t] == null ? 3 : COL[t]; };
      const nodes = vis.nodes(), edges = vis.edges();
      const col = {}, nbrs = {}, cols = {};
      nodes.forEach((n) => { col[n.id()] = colOf(n); nbrs[n.id()] = []; });
      edges.forEach((e) => { const s = e.source().id(), t = e.target().id(); if (nbrs[s] && nbrs[t]) { nbrs[s].push(t); nbrs[t].push(s); } });
      nodes.forEach((n) => { (cols[col[n.id()]] = cols[col[n.id()]] || []).push(n); });
      const keys = Object.keys(cols).map(Number).sort((a, b) => a - b);
      const pos = {};
      keys.forEach((k) => cols[k].sort((a, b) => a.data("label").localeCompare(b.data("label"))).forEach((n, i) => { pos[n.id()] = i; }));
      const bary = (id, side) => {
        const ns = nbrs[id].filter((m) => pos[m] != null && (side === "left" ? col[m] < col[id] : col[m] > col[id]));
        return ns.length ? ns.reduce((s, m) => s + pos[m], 0) / ns.length : pos[id];
      };
      for (let it = 0; it < 10; it++) {
        const order = it % 2 === 0 ? keys : keys.slice().reverse();
        const side = it % 2 === 0 ? "left" : "right";
        order.forEach((k) => { const arr = cols[k]; const b = {}; arr.forEach((n) => { b[n.id()] = bary(n.id(), side); }); arr.sort((a, b) => b[a.id()] - b[b.id()]); arr.forEach((n, i) => { pos[n.id()] = i; }); });
      }
      // Long columns wrap into side-by-side sub-columns so the map stays wide rather than very tall.
      const MAXC = 24, GAPY = 58, SUBX = 150, COLX = 90;
      let x = 0; const placed = [];
      keys.forEach((k) => { const arr = cols[k]; const sub = Math.ceil(arr.length / MAXC); placed.push({ arr, sub, x }); x += sub * SUBX + COLX; });
      const maxLen = Math.max(1, ...placed.map((p) => Math.ceil(p.arr.length / p.sub)));
      placed.forEach((p) => { const per = Math.ceil(p.arr.length / p.sub); const off = (maxLen - per) * GAPY / 2;
        p.arr.forEach((n, i) => { const sc = i % p.sub, row = Math.floor(i / p.sub); n.position({ x: p.x + sc * SUBX, y: off + row * GAPY + (p.sub > 1 ? sc * GAPY / p.sub : 0) }); }); });
      cy.layout({ name: "preset", fit: true, padding: 34 }).run();
    } else if (state.layout === "rows") {
      const rows = {}; TYPE_ORDER.forEach((t) => { rows[t] = []; });
      vis.nodes().forEach((n) => rows[n.data("type")].push(n));
      const order = TYPE_ORDER.filter((t) => rows[t].length);
      const W = Math.max(1100, $("eliteCy").clientWidth || 1100);
      const rowH = Math.max(120, Math.min(170, (($("eliteCy").clientHeight || 700) - 60) / Math.max(1, order.length)));
      order.forEach((t, ri) => {
        const arr = rows[t].sort((a, b) => a.data("label").localeCompare(b.data("label")));
        const gap = Math.min(150, (W - 80) / Math.max(1, arr.length));
        arr.forEach((n, i) => n.position({ x: 60 + (i + 0.5) * gap + (W - 80 - gap * arr.length) / 2, y: 50 + ri * rowH + (i % 2) * 26 }));
      });
      cy.layout({ name: "preset", fit: true, padding: 30 }).run();
    } else if (state.layout === "concentric") {
      vis.layout({ name: "concentric", animate: false, padding: 30, minNodeSpacing: 24, concentric: (n) => 8 - ({ parliament: 1, senate: 1, gov: 1, party: 1, ec: 1, ministry: 1, glic: 2, statefund: 2, bank: 3, glc: 4, firm: 5, royal: 6, elite: 6, fundmgr: 6, judge: 7, offshore: 7, sanctions: 7 }[n.data("type")] || 7), levelWidth: () => 1 }).run();
    } else {
      vis.layout({ name: "cose", animate: false, padding: 30, nodeRepulsion: () => 26000, idealEdgeLength: () => 120, edgeElasticity: () => 80, gravity: 1, componentSpacing: 50, numIter: 2000, randomize: false }).run();
    }
  }

  function applySearch() {
    cy.nodes().removeClass("found");
    if (!state.query) return;
    cy.nodes().filter((n) => n.visible() && (n.data("label").toLowerCase().indexOf(state.query) >= 0)).addClass("found");
  }

  function clearHighlight() { cy.elements().removeClass("dim hl"); }
  function clearSelection() { cy.elements().unselect(); clearHighlight(); showIntro(); }
  function clearPath() { cy.elements().removeClass("path dim"); $("elitePathOut").innerHTML = ""; }

  function badge(status) { return status === "sourced" ? '<span class="ebadge ok">Sourced</span>' : '<span class="ebadge warn">From Tuan Muda\u2019s diagrams \u00b7 unverified</span>'; }
  function srcList(e) { return e.sources.length ? '<ul class="esrc">' + e.sources.map((s) => '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + "</a></li>").join("") + "</ul>" : ""; }

  function dateText(e) { if (e.start && e.end) return e.start + " to " + e.end; if (e.start) return "from " + e.start; if (e.end) return "until " + e.end; return ""; }

  function showIntro() {
    const c = data.meta.counts;
    $("eliteInspector").innerHTML = '<div class="inspector-empty">Click a person or institution to see the roles documented for it, and a link to see its public source. <strong>Solid lines</strong> have at least one public source. <strong>Dashed amber lines</strong> come from Tuan Muda\u2019s diagrams and are unverified.<br><br>' + c.nodes + " entities, " + c.edges + " links: " + c.edges_sourced + " sourced, " + c.edges_unverified + " unverified (all unverified links come from the round-1 diagrams; the " + (c.edges_round3 || 0) + " round-3 public-record links are all sourced). Round 5 (v4) adds Tuan Muda’s maps 9–10 (parties, royal houses, state funds, Sabah and Sarawak) and round 4 added maps 4–6; for both, each of its links was re-checked, and those that could not be confirmed are shown as unverified. On 21 December 2026 the cabinet-reshuffle patch added nine sourced links. Grey dashed lines are proximity leads only. <strong>Red rings</strong> mark the " + (c.people_politics_and_boards || 0) + " people documented both in politics (Parliament, Senate, Cabinet, state government or Election Commission) and on a GLIC, GLC, state-fund or company board. Pink lines are political offices, cyan lines Election Commission roles, dotted violet lines family ties. Gold rings mark entities whose name matches a record in the Bursa roster or the ICIJ graph.</div>";
  }

  function selectNode(id) {
    const n = byId[id]; if (!n) return; const node = cy.getElementById(id);
    cy.elements().unselect(); node.select(); clearHighlight();
    cy.elements().addClass("dim"); node.closedNeighborhood().removeClass("dim").addClass("hl");
    const edges = data.edges.filter((e) => e.source === id || e.target === id);
    const roles = edges.map((e) => {
      const other = byId[e.source === id ? e.target : e.source]; const dir = e.source === id ? "\u2192" : "\u2190";
      const dt = dateText(e) ? " · " + dateText(e) : "";
      return '<button type="button" class="rel-link elite-edge" data-edge="' + e.id + '">' + esc(dir + " " + other.label) + "<small>" + esc(e.rel + dt) + "</small><small>" + (e.status === "sourced" ? '<span class="ebadge ok">Sourced</span>' : '<span class="ebadge warn">Unverified</span>') + "</small></button>";
    }).join("");
    const bursa = n.bursa.map((b) => '<div class="xr"><span class="ebadge ' + (b.kind === "related" ? "mute" : "ok") + '">Bursa roster \u00b7 ' + esc(b.kind) + '</span> <a href="' + esc(b.url) + '" target="_blank" rel="noopener noreferrer">' + esc(b.name || ("Stock code " + b.code)) + " (" + esc(b.code) + ")</a>" + (b.note ? "<small>" + esc(b.note) + "</small>" : "") + "</div>").join("");
    const icij = n.icij.map((m) => '<div class="xr"><span class="ebadge ' + (m.kind === "related" ? "mute" : "gold") + '">ICIJ graph \u00b7 ' + esc(KIND_TEXT[m.kind]) + "</span><div>" + esc(m.label) + " <small>" + esc(m.group.replace(/_/g, " ").toLowerCase()) + "</small></div><small>" + esc(m.note) + '</small><div class="xr-btns"><button type="button" class="btn elite-jump" data-act="graph" data-id="' + esc(m.id) + '">Open in graph</button><button type="button" class="btn elite-jump" data-act="db" data-id="' + esc(m.id) + '">Open in database</button></div></div>').join("");
    $("eliteInspector").innerHTML = '<div style="display:flex;flex-direction:column;gap:8px"><div style="font-size:15px;font-weight:700;line-height:1.3">' + esc(n.label) + '</div><div><span class="ebadge" style="background:' + n.color + '33;border-color:' + n.color + ';color:#fff">' + esc(n.typeLabel) + "</span> " + (n.tier ? '<span class="ebadge mute">Tier ' + n.tier + "</span>" : "") + "</div>" +
      '<p class="note">Appears in: ' + esc(n.diagrams.join("; ")) + ".</p>" + (n.note ? '<p class="note"><strong>Note.</strong> ' + esc(n.note) + "</p>" : "") +
      (n.bridge ? '<div class="unv" style="border-color:#f43f5e"><strong>In politics and on boards.</strong> Political: ' + esc(n.politics.join(", ")) + ". Boards / executive: " + esc(n.boards.join(", ")) + ".</div>" : (n.politics && n.politics.length ? '<p class="note">Political / EC roles: ' + esc(n.politics.join(", ")) + ".</p>" : "")) +
      '<div class="section-title" style="margin-bottom:0">Documented links (' + edges.length + ")</div>" + roles +
      (bursa || icij ? '<div class="section-title" style="margin:8px 0 0">Matches in the other data</div><p class="note">Matched by organisation name only. A match is a research lead, not proof the records describe the same entity.</p>' + bursa + icij : (PERSON[n.type] ? '<p class="note">People are not matched to the ICIJ or Bursa data on this page, because a name alone cannot show two records are the same person.</p>' : "")) + "</div>";
  }

  function selectEdge(id) {
    const e = edgeById[id]; if (!e) return; const edge = cy.getElementById(id);
    cy.elements().unselect(); edge.select(); clearHighlight();
    cy.elements().addClass("dim"); edge.removeClass("dim").addClass("hl"); edge.connectedNodes().removeClass("dim").addClass("hl");
    const s = byId[e.source], t = byId[e.target];
    $("eliteInspector").innerHTML = '<div style="display:flex;flex-direction:column;gap:8px"><div class="section-title" style="margin:0">Link</div><div style="font-size:14px;font-weight:700;line-height:1.35">' + esc(s.label) + (e.directed ? " \u2192 " : " \u2014 ") + esc(t.label) + "</div><div>" + badge(e.status) + (e.lead ? ' <span class="ebadge mute">Lead only · ' + esc(e.lead) + "</span>" : "") + (e.review && e.review !== "added" && e.review !== "master-unverified" ? ' <span class="ebadge ' + (e.review === "downgraded" ? "warn" : "mute") + '">Master claim ' + esc(e.review) + "</span>" : "") + "</div>" +
      '<p style="margin:0">' + esc(e.rel) + "</p>" + (e.kindLabel ? '<p class="note" style="margin:0">' + esc(e.kindLabel) + ((e.start || e.end) ? " · dates stated in source: " + esc(dateText(e)) : " · no dates stated in source") + "</p>" : "") +
      (e.status === "sourced" ? '<div class="section-title" style="margin:6px 0 0">Public sources</div>' + srcList(e) : '<div class="unv">No public source for this link was found in the 15 Dec 2026 check. It is drawn exactly as in Tuan Muda\u2019s diagrams and should be read as a lead, not a finding.</div>') +
      (e.note && (e.status === "sourced" || e.review) ? '<p class="note"><strong>Note.</strong> ' + esc(e.note) + "</p>" : "") +
      (e.rel_diagram ? '<p class="note">Diagram wording: “' + esc(e.rel_diagram) + "”. Shown in: " + esc(e.maps.map((m) => data.meta.diagrams[m]).join("; ")) + ".</p>" : '<p class="note">Round 3 public-record link, source read on ' + esc(e.accessed || "15 Dec 2026") + ". Not drawn in the original diagrams.</p>") +
      '<div class="btn-row"><button type="button" class="btn elite-node" data-node="' + e.source + '">' + esc(s.label) + '</button><button type="button" class="btn elite-node" data-node="' + e.target + '">' + esc(t.label) + "</button></div></div>";
  }

  function tracePath(from, to, sourcedOnly) {
    clearHighlight(); clearPath(); cy.elements().unselect();
    const out = $("elitePathOut");
    if (!from || !to || from === to) { out.innerHTML = '<p class="note">Pick two different entities.</p>'; return; }
    const pool = cy.nodes(":visible").union(cy.edges(":visible").filter((e) => !sourcedOnly || e.data("status") === "sourced"));
    const res = pool.aStar({ root: cy.getElementById(from), goal: cy.getElementById(to), directed: false });
    if (!res.found) {
      let hint = "";
      if (sourcedOnly) { const any = cy.nodes(":visible").union(cy.edges(":visible")).aStar({ root: cy.getElementById(from), goal: cy.getElementById(to), directed: false }); if (any.found) { const un = any.path.edges().filter('[status = "unverified"]').length; hint = " The shortest path using every link has " + any.path.edges().length + " steps, of which " + un + (un === 1 ? " is" : " are") + " unverified. Untick \u201csourced links only\u201d to see it."; } }
      out.innerHTML = '<p class="note">No path between these two' + (sourcedOnly ? " using sourced links only." : " in the current view.") + hint + "</p>"; return;
    }
    cy.elements().addClass("dim"); res.path.removeClass("dim").addClass("path");
    const steps = []; const nodes = res.path.nodes(); const edges = res.path.edges();
    for (let i = 0; i < edges.length; i++) {
      const e = edgeById[edges[i].id()]; const a = byId[nodes[i].id()], b = byId[nodes[i + 1].id()];
      steps.push('<li><b>' + esc(a.label) + "</b> \u2192 <b>" + esc(b.label) + '</b><br><small>' + esc(e.rel) + '</small> ' + (e.status === "sourced" ? '<span class="ebadge ok">Sourced</span>' : '<span class="ebadge warn">Unverified</span>') + "</li>");
    }
    const unv = edges.filter('[status = "unverified"]').length;
    out.innerHTML = '<p class="note"><strong>' + edges.length + " steps</strong> from " + esc(byId[from].label) + " to " + esc(byId[to].label) + ". " + (unv ? unv + " of the " + edges.length + " links on this path " + (unv === 1 ? "is" : "are") + " unverified." : "Every link on this path has a public source.") + " A path shows documented connections only; it says nothing about intent or wrongdoing.</p><ol class=\"esteps\">" + steps.join("") + "</ol>";
    cy.fit(res.path, 70);
    selectNone();
    function selectNone() { $("eliteInspector").innerHTML = '<div class="inspector-empty">Path highlighted in green (amber where a link is unverified). Click any node or link on it for its sources.</div>'; }
  }

  const TITLE = { elite: "Malaysia Corporate State &amp; Elite Network", graph: "Malaysia Corporate &amp; Offshore Network", database: "Malaysia Corporate &amp; Offshore Network" };
  function syncHeading() { const h = $("toolTitle"); if (h) h.innerHTML = TITLE[document.body.dataset.view] || TITLE.graph; }

  function activate(fromHash) {
    wantActive = true;
    if (!ready) return;
    document.body.dataset.view = "elite";
    const db = $("databaseView"); if (db) db.hidden = true;
    const dr = $("recordDrawer"); if (dr) dr.hidden = true;
    document.body.classList.remove("drawer-open");
    $("eliteView").hidden = false;
    ["viewGraph", "viewDatabase"].forEach((i) => { const b = $(i); if (b) { b.classList.remove("is-on"); b.setAttribute("aria-selected", "false"); } });
    const me = $("viewElite"); me.classList.add("is-on"); me.setAttribute("aria-selected", "true");
    const url = new URL(window.location.href); url.searchParams.delete("view"); if (!/^#elite/.test(url.hash)) url.hash = "elite";
    history.replaceState(null, "", url.pathname + url.search + url.hash);
    requestAnimationFrame(() => { cy.resize(); runLayout(); });
  }

  function deactivate() {
    // The graph canvas may have been laid out while hidden behind this view; refit it when it comes back.
    if (document.body.dataset.view !== "database" && !$("eliteView").hidden && window.NetworkApp) requestAnimationFrame(() => window.NetworkApp.resizeGraph());
    $("eliteView").hidden = true; const me = $("viewElite"); me.classList.remove("is-on"); me.setAttribute("aria-selected", "false"); wantActive = false; }

  function whenGraphReady(cb) {
    const ok = () => window.NetworkApp && window.NetworkApp.isReady && window.NetworkApp.isReady() && window.DatabaseView && window.DatabaseView.isReady && window.DatabaseView.isReady();
    if (ok()) return cb();
    toast("The 12 MB ICIJ graph is still loading. Opening it as soon as it is ready\u2026");
    let tries = 0; const t = setInterval(() => { if (ok()) { clearInterval(t); cb(); } else if (++tries > 240) { clearInterval(t); toast("The ICIJ graph did not finish loading."); } }, 500);
  }

  function wire() {
    $("viewElite").addEventListener("click", () => activate());
    new MutationObserver(() => { if (document.body.dataset.view !== "elite") deactivate(); syncHeading(); }).observe(document.body, { attributes: true, attributeFilter: ["data-view"] });
    window.addEventListener("hashchange", () => { if (/^#elite/.test(window.location.hash)) activate(); });
    $("eliteInspector").addEventListener("click", (e) => {
      const ed = e.target.closest(".elite-edge"); if (ed) return selectEdge(ed.dataset.edge);
      const nd = e.target.closest(".elite-node"); if (nd) return selectNode(nd.dataset.node);
      const j = e.target.closest(".elite-jump"); if (j) { const id = j.dataset.id, act = j.dataset.act; whenGraphReady(() => { if (act === "graph") window.NetworkApp.focusInGraph(id); else window.DatabaseView.showRecord(id); }); }
    });
    window.addEventListener("resize", () => { if (cy && !$("eliteView").hidden) cy.resize(); });
    if (/^#elite/.test(window.location.hash)) wantActive = true;
    load();
    syncHeading();
  }

  window.EliteLoop = {
    show(id) { wantActive = true; if (ready) { activate(); setTimeout(() => selectNode(id), 60); } },
    decorate(recordId, host) {
      if (!ready || !host) return;
      const hits = icijToElite[recordId]; if (!hits || !hits.length) return;
      const div = document.createElement("div"); div.className = "elite-xref";
      div.innerHTML = '<div class="section-title">Also in the Elite Loop view</div>' + hits.map((h) => '<button type="button" class="rel-link" data-elite="' + esc(h.node) + '">' + esc(byId[h.node].label) + "<small>" + esc(KIND_TEXT[h.kind]) + " \u00b7 organisation name only</small></button>").join("");
      host.appendChild(div);
      div.querySelectorAll("[data-elite]").forEach((b) => b.addEventListener("click", () => window.EliteLoop.show(b.dataset.elite)));
    },
    api: { selectNode: (id) => { activate(); selectNode(id); }, selectEdge: (id) => { activate(); selectEdge(id); }, tracePath: (a, b, s) => { activate(); $("elitePathFrom").value = a; $("elitePathTo").value = b; $("elitePathSourced").checked = !!s; tracePath(a, b, !!s); }, setTypes: (l) => setTypes(l), isReady: () => ready, edges: () => data && data.edges, nodes: () => data && data.nodes, setLayout: (l) => { state.layout = l; $("eliteLayout").value = l; runLayout(); }, fit: () => cy.fit(cy.elements(":visible"), 30) }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();
})();
