// ==========================================
    // STATE & CYTOSCAPE INSTANCE
    // ==========================================
    let cy = null;
    let rawGraph = { metadata: {}, nodes: [], edges: [] };

    const OFFSHORE_GROUPS = new Set([
      "ICIJ_LABUAN_ENTITY",
      "ICIJ_OFFICER",
      "ICIJ_INTERMEDIARY",
      "ICIJ_ENTITY"
    ]);

    const DEMO_DATA = {
      metadata: {
        generated_at_utc: "2026-12-02T12:00:00Z",
        min_risk_score: 20,
        max_icij_hops: 3
      },
      nodes: [
        {
          id: "ssm_co:101",
          label: "BINTANG HORIZON SDN BHD",
          group: "SSM_HIGH_RISK_COMPANY",
          attributes: {
            company_id: 101,
            reg_no_12: "202101044812",
            status: "EXISTING",
            nominee_risk_score: 78,
            risk_tier: "CRITICAL",
            risk_flags: [
              "SHARED_REG_ADDRESS (24 entities)",
              "SERIAL_DIRECTOR (max 16 boards)",
              "DIRECT_CIRCULAR_HOLDING (2 hops)",
              "EXPLICIT_NOMINEE_SHAREHOLDER (1)"
            ],
            co_located_companies: 24,
            active_director_count: 3,
            secretarial_firm: "MERIDIAN CORPORATE SECRETARIES SDN BHD",
            registered_address: "LEVEL 18, MENARA CENTRAL, JLN SULTAN ISMAIL, KL"
          }
        },
        {
          id: "ssm_co:102",
          label: "SENTOSA VENTURES HOLDINGS SDN BHD",
          group: "SSM_HIGH_RISK_COMPANY",
          attributes: {
            company_id: 102,
            reg_no_12: "201901019305",
            status: "EXISTING",
            nominee_risk_score: 52,
            risk_tier: "HIGH",
            risk_flags: [
              "SHARED_REG_ADDRESS (24 entities)",
              "EXTERNAL_CHARGE_GUARANTOR (2)"
            ],
            co_located_companies: 24,
            active_director_count: 2,
            secretarial_firm: "MERIDIAN CORPORATE SECRETARIES SDN BHD",
            registered_address: "LEVEL 18, MENARA CENTRAL, JLN SULTAN ISMAIL, KL"
          }
        },
        {
          id: "ssm_co:103",
          label: "KELANA LOGISTICS SDN BHD",
          group: "SSM_HIGH_RISK_COMPANY",
          attributes: {
            company_id: 103,
            reg_no_12: "202201008821",
            status: "EXISTING",
            nominee_risk_score: 30,
            risk_tier: "MEDIUM",
            risk_flags: ["SHARED_REG_ADDRESS (8 entities)"],
            co_located_companies: 8,
            active_director_count: 2,
            secretarial_firm: "APEX REGISTRY SERVICES",
            registered_address: "SUITE 9-02, PLAZA DAMANSARA, KL"
          }
        },
        {
          id: "ssm_dir:TAN_WEIKANG",
          label: "TAN WEI KANG",
          group: "SSM_DIRECTOR",
          attributes: { id_reference: "780412-14-XXXX", norm_name: "TAN WEI KANG" }
        },
        {
          id: "ssm_sh:PACIFIC_NOMINEES",
          label: "PACIFIC NOMINEES (TEMPATAN) SDN BHD",
          group: "SSM_SHAREHOLDER",
          attributes: { shareholder_type: "NOMINEE" }
        },
        {
          id: "icij:9001",
          label: "HORIZON PACIFIC (L) LTD",
          group: "ICIJ_LABUAN_ENTITY",
          attributes: {
            icij_node_id: 9001,
            node_type: "Entity",
            jurisdiction: "Labuan",
            countries: "Malaysia",
            source_id: "Pandora Papers",
            is_icij_seed: true
          }
        },
        {
          id: "icij:9002",
          label: "TAN WEI KANG (OFFSHORE)",
          group: "ICIJ_OFFICER",
          attributes: {
            icij_node_id: 9002,
            node_type: "Officer",
            countries: "Malaysia",
            source_id: "Pandora Papers",
            is_icij_seed: true
          }
        },
        {
          id: "icij:9003",
          label: "STRAITS FIDUCIARY TRUST (LABUAN) BHD",
          group: "ICIJ_INTERMEDIARY",
          attributes: {
            icij_node_id: 9003,
            node_type: "Intermediary",
            jurisdiction: "Labuan",
            countries: "Malaysia",
            source_id: "Pandora Papers",
            is_icij_seed: false
          }
        },
        {
          id: "icij:9004",
          label: "CRESTVIEW CAPITAL HOLDINGS LTD",
          group: "ICIJ_ENTITY",
          attributes: {
            icij_node_id: 9004,
            node_type: "Entity",
            jurisdiction: "British Virgin Islands",
            countries: "Singapore;Malaysia",
            source_id: "Pandora Papers",
            is_icij_seed: false
          }
        },
        {
          id: "icij:9005",
          label: "DATO AHMAD FARID (BENEFICIAL OWNER)",
          group: "ICIJ_OFFICER",
          attributes: {
            icij_node_id: 9005,
            node_type: "Officer",
            countries: "Malaysia",
            source_id: "Pandora Papers",
            is_icij_seed: false
          }
        }
      ],
      edges: [
        {
          id: "edge_sh:1",
          source: "ssm_co:102",
          target: "ssm_co:101",
          relation: "SHAREHOLDER_OF",
          attributes: { ownership_pct: 60.0, shareholder_type: "CORPORATE" }
        },
        {
          id: "edge_sh:2",
          source: "ssm_co:101",
          target: "ssm_co:102",
          relation: "SHAREHOLDER_OF",
          attributes: { ownership_pct: 25.0, shareholder_type: "CORPORATE" }
        },
        {
          id: "edge_sh:3",
          source: "ssm_sh:PACIFIC_NOMINEES",
          target: "ssm_co:101",
          relation: "SHAREHOLDER_OF",
          attributes: { ownership_pct: 40.0, shareholder_type: "NOMINEE" }
        },
        {
          id: "edge_dir:1",
          source: "ssm_dir:TAN_WEIKANG",
          target: "ssm_co:101",
          relation: "DIRECTOR_OF",
          attributes: { role_type: "Director", is_active: true, appointment_date: "2021-06-15" }
        },
        {
          id: "edge_dir:2",
          source: "ssm_dir:TAN_WEIKANG",
          target: "ssm_co:102",
          relation: "DIRECTOR_OF",
          attributes: { role_type: "Director", is_active: true, appointment_date: "2020-02-10" }
        },
        {
          id: "edge_dir:3",
          source: "ssm_dir:TAN_WEIKANG",
          target: "ssm_co:103",
          relation: "DIRECTOR_OF",
          attributes: { role_type: "Director", is_active: false, resignation_date: "2024-03-01" }
        },
        {
          id: "edge_xref:1",
          source: "ssm_co:101",
          target: "icij:9001",
          relation: "ICIJ_MATCH",
          attributes: { ssm_table: "ssm_companies", match_category: "FUZZY_NAME", similarity_score: 0.84 }
        },
        {
          id: "edge_xref:2",
          source: "ssm_dir:TAN_WEIKANG",
          target: "icij:9002",
          relation: "ICIJ_MATCH",
          attributes: { ssm_table: "ssm_directors", match_category: "EXACT_NAME", similarity_score: 1.0 }
        },
        {
          id: "edge_icij:1",
          source: "icij:9002",
          target: "icij:9001",
          relation: "OFFICER_OF",
          attributes: { link: "nominee director of", min_hop_from_ssm_seed: 1 }
        },
        {
          id: "edge_icij:2",
          source: "icij:9003",
          target: "icij:9001",
          relation: "INTERMEDIARY_OF",
          attributes: { link: "registered agent of", min_hop_from_ssm_seed: 1 }
        },
        {
          id: "edge_icij:3",
          source: "icij:9004",
          target: "icij:9001",
          relation: "OFFICER_OF",
          attributes: { link: "corporate shareholder of", min_hop_from_ssm_seed: 2 }
        },
        {
          id: "edge_icij:4",
          source: "icij:9005",
          target: "icij:9004",
          relation: "OFFICER_OF",
          attributes: { link: "beneficial owner of", min_hop_from_ssm_seed: 3 }
        }
      ]
    };

    // ==========================================
    // UTILITIES
    // ==========================================
    function escapeHtml(val) {
      return String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function showToast(msg) {
      const el = document.getElementById("statusToast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(el._timer);
      el._timer = setTimeout(() => el.classList.remove("show"), 3200);
    }

    function deriveRiskTier(score, existingTier) {
      if (existingTier) return String(existingTier).toUpperCase();
      const s = Number(score ?? 0);
      if (s >= 65) return "CRITICAL";
      if (s >= 40) return "HIGH";
      if (s >= 20) return "MEDIUM";
      return "LOW";
    }

    /**
     * Normalizes both export_nominee_graph.py formats:
     * 1) standard:  { metadata, nodes: [{id, label, group, attributes}], edges: [{id, source, target, relation, attributes}] }
     * 2) cytoscape: { metadata, elements: { nodes: [{data: {...}}], edges: [{data: {...}}] } }
     */
    function normalizeInputJson(parsed) {
      const metadata = parsed.metadata || {};
      let nodes = [];
      let edges = [];

      if (parsed.elements && Array.isArray(parsed.elements.nodes)) {
        nodes = parsed.elements.nodes.map((n) => {
          const d = { ...(n.data || {}) };
          const id = String(d.id);
          const label = d.label || id;
          const group = d.group || "SSM_HIGH_RISK_COMPANY";
          return { id, label, group, data: d };
        });
        edges = (parsed.elements.edges || []).map((e, idx) => {
          const d = { ...(e.data || {}) };
          return {
            id: String(d.id || `edge_${idx}`),
            source: String(d.source),
            target: String(d.target),
            relation: d.relation || d.rel_type || "RELATED",
            data: d
          };
        });
      } else if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
        nodes = parsed.nodes.map((n) => {
          const attrs = n.attributes || {};
          const flat = { id: String(n.id), label: n.label || String(n.id), group: n.group || "SSM_HIGH_RISK_COMPANY", ...attrs };
          return { id: flat.id, label: flat.label, group: flat.group, data: flat };
        });
        edges = parsed.edges.map((e, idx) => {
          const attrs = e.attributes || {};
          const flat = {
            id: String(e.id || `edge_${idx}`),
            source: String(e.source),
            target: String(e.target),
            relation: e.relation || "RELATED",
            ...attrs
          };
          return { id: flat.id, source: flat.source, target: flat.target, relation: flat.relation, data: flat };
        });
      } else {
        throw new Error("Unrecognized JSON structure. Expected nodes/edges or elements.nodes/elements.edges.");
      }

      // Enrich SSM high-risk nodes with consistent risk_tier & numeric score
      nodes.forEach((n) => {
        if (n.group === "SSM_HIGH_RISK_COMPANY") {
          const score = Number(n.data.nominee_risk_score ?? 0);
          n.data.nominee_risk_score = score;
          n.data.risk_tier = deriveRiskTier(score, n.data.risk_tier);
        }
      });

      return { metadata, nodes, edges };
    }

    // ==========================================
    // DYNAMIC RISK & HOP FILTERING ENGINE
    // ==========================================
    const ONSHORE_COMPANY_GROUPS = new Set(["SSM_HIGH_RISK_COMPANY", "BURSA_LISTED_COMPANY"]);

    function onshoreScore(n) {
      if (n.group === "SSM_HIGH_RISK_COMPANY") return Number(n.data.nominee_risk_score ?? 0);
      if (n.group === "BURSA_LISTED_COMPANY") return Number(n.data.offshore_link_score ?? n.data.link_score ?? 0);
      return 0;
    }

    function detectGraphMode() {
      const hasSSM = rawGraph.nodes.some((n) => n.group === "SSM_HIGH_RISK_COMPANY");
      const hasBursa = rawGraph.nodes.some((n) => n.group === "BURSA_LISTED_COMPANY");
      if (hasSSM) return "SSM";
      if (hasBursa) return "BURSA";
      return "ICIJ";
    }

    function computeFilteredElements() {
      const minRisk = Number(document.getElementById("riskScoreSlider").value);
      const maxHops = Number(document.getElementById("hopDistSlider").value);
      const offshoreOnly = document.getElementById("toggleOffshoreOnly").checked;
      const showFullMy = document.getElementById("toggleFullMyNetwork") && document.getElementById("toggleFullMyNetwork").checked;
      const enabledGroups = new Set(
        Array.from(document.querySelectorAll(".group-toggle:checked")).map((cb) => cb.dataset.group)
      );

      const nodeMap = new Map(rawGraph.nodes.map((n) => [n.id, n]));

      // 1. Select onshore companies (SSM high-risk and/or Bursa listed) meeting the score threshold
      const activeHighRiskIds = new Set();
      for (const n of rawGraph.nodes) {
        if (ONSHORE_COMPANY_GROUPS.has(n.group) && onshoreScore(n) >= minRisk) {
          activeHighRiskIds.add(n.id);
        }
      }

      // Build quick adjacency lists for onshore SSM edges and offshore edges
      const ssmEdges = [];
      const xrefEdges = [];
      const icijEdges = [];

      for (const e of rawGraph.edges) {
        if (e.relation === "ICIJ_MATCH") {
          xrefEdges.push(e);
        } else if (e.relation === "DIRECTOR_OF" || e.relation === "SHAREHOLDER_OF") {
          ssmEdges.push(e);
        } else {
          icijEdges.push(e);
        }
      }

      // 2. Collect onshore SSM entities connected to active high-risk companies
      //    (walk upstream corporate shareholders too so holding chains stay intact)
      const activeOnshoreIds = new Set(activeHighRiskIds);
      let expanded = true;
      while (expanded) {
        expanded = false;
        for (const e of ssmEdges) {
          const srcNode = nodeMap.get(e.source);
          const tgtNode = nodeMap.get(e.target);
          if (!srcNode || !tgtNode) continue;

          // If target is an active SSM company, pull in its director or shareholder
          if (activeOnshoreIds.has(e.target) && !activeOnshoreIds.has(e.source)) {
            if (srcNode.group !== "SSM_HIGH_RISK_COMPANY") {
              activeOnshoreIds.add(e.source);
              expanded = true;
            }
          }
          // If source is an active high-risk company holding shares in a corporate shareholder
          if (activeOnshoreIds.has(e.source) && !activeOnshoreIds.has(e.target)) {
            if (tgtNode.group === "SSM_CORPORATE_SHAREHOLDER") {
              activeOnshoreIds.add(e.target);
              expanded = true;
            }
          }
        }
      }

      // 3. Identify Hop-0 ICIJ seeds matched to active onshore nodes
      const icijHopDistance = new Map();
      const onshoreWithIcijLink = new Set();

      for (const e of xrefEdges) {
        if (activeOnshoreIds.has(e.source) && nodeMap.has(e.target)) {
          icijHopDistance.set(e.target, 0);
          onshoreWithIcijLink.add(e.source);
        }
      }

      // Optional filter: keep only high-risk SSM companies whose cluster touches an ICIJ link
      if (offshoreOnly) {
        const linkedHighRisk = new Set();
        for (const hrId of activeHighRiskIds) {
          if (onshoreWithIcijLink.has(hrId)) {
            linkedHighRisk.add(hrId);
          }
        }
        // Also include high-risk companies whose directors/shareholders have an ICIJ link
        for (const e of ssmEdges) {
          if (activeHighRiskIds.has(e.target) && onshoreWithIcijLink.has(e.source)) {
            linkedHighRisk.add(e.target);
          }
        }
        // Recompute onshore set strictly from linkedHighRisk
        activeOnshoreIds.clear();
        linkedHighRisk.forEach((id) => activeOnshoreIds.add(id));
        for (const e of ssmEdges) {
          if (linkedHighRisk.has(e.target)) {
            const srcNode = nodeMap.get(e.source);
            if (srcNode && srcNode.group !== "SSM_HIGH_RISK_COMPANY") {
              activeOnshoreIds.add(e.source);
            }
          }
        }
        icijHopDistance.clear();
        for (const e of xrefEdges) {
          if (activeOnshoreIds.has(e.source) && nodeMap.has(e.target)) {
            icijHopDistance.set(e.target, 0);
          }
        }
      }

      // 3b. ICIJ-only fallback (no SSM/Bursa seeds): use flagged ICIJ seeds.
      //     Optional "full Malaysia & Labuan ICIJ network" also seeds remaining is_icij_seed nodes.
      const hasOnshoreCompanies = rawGraph.nodes.some((n) => ONSHORE_COMPANY_GROUPS.has(n.group));
      if (!hasOnshoreCompanies || showFullMy) {
        for (const n of rawGraph.nodes) {
          if (!OFFSHORE_GROUPS.has(n.group)) continue;
          if (n.data && n.data.is_icij_seed === true && !icijHopDistance.has(n.id)) {
            icijHopDistance.set(n.id, 0);
          }
        }
      }

      // 4. BFS across ICIJ edges up to maxHops from Hop-0 seeds
      const icijAdj = new Map();
      for (const e of icijEdges) {
        if (!icijAdj.has(e.source)) icijAdj.set(e.source, []);
        if (!icijAdj.has(e.target)) icijAdj.set(e.target, []);
        icijAdj.get(e.source).push(e.target);
        icijAdj.get(e.target).push(e.source);
      }

      const queue = [];
      for (const [seedId] of icijHopDistance.entries()) {
        queue.push({ id: seedId, hop: 0 });
      }

      let head = 0;
      while (head < queue.length) {
        const { id, hop } = queue[head++];
        if (hop >= maxHops) continue;
        const neighbors = icijAdj.get(id) || [];
        for (const nb of neighbors) {
          if (!icijHopDistance.has(nb) && nodeMap.has(nb)) {
            icijHopDistance.set(nb, hop + 1);
            queue.push({ id: nb, hop: hop + 1 });
          }
        }
      }

      // 5. Assemble final visible node set applying layer checkboxes
      const visibleNodeIds = new Set();
      const cyNodes = [];

      for (const n of rawGraph.nodes) {
        if (!enabledGroups.has(n.group)) continue;

        const isOffshore = OFFSHORE_GROUPS.has(n.group);
        if (isOffshore) {
          if (!icijHopDistance.has(n.id)) continue;
          const hop = icijHopDistance.get(n.id);
          visibleNodeIds.add(n.id);
          cyNodes.push({
            data: {
              ...n.data,
              id: n.id,
              label: n.label,
              group: n.group,
              computed_hop: hop,
              is_seed_ring: hop === 0 ? "yes" : "no"
            }
          });
        } else {
          if (!activeOnshoreIds.has(n.id)) continue;
          visibleNodeIds.add(n.id);
          cyNodes.push({
            data: {
              ...n.data,
              id: n.id,
              label: n.label,
              group: n.group,
              computed_hop: -1
            }
          });
        }
      }

      // 6. Keep edges whose both endpoints are visible (and within hop limit)
      const cyEdges = [];
      for (const e of rawGraph.edges) {
        if (!visibleNodeIds.has(e.source) || !visibleNodeIds.has(e.target)) continue;

        let edgeLabel = e.relation;
        if (e.relation === "SHAREHOLDER_OF" && e.data.ownership_pct != null) {
          edgeLabel = `${Number(e.data.ownership_pct).toFixed(1)}%`;
        } else if (e.relation === "ICIJ_MATCH" && e.data.similarity_score != null) {
          edgeLabel = `MATCH (${Number(e.data.similarity_score).toFixed(2)})`;
        } else if (e.data.link) {
          edgeLabel = e.data.link;
        }

        cyEdges.push({
          data: {
            ...e.data,
            id: e.id,
            source: e.source,
            target: e.target,
            relation: e.relation,
            display_label: edgeLabel
          }
        });
      }

      return { cyNodes, cyEdges };
    }

    // ==========================================
    // CYTOSCAPE STYLESHEET & LAYOUT
    // ==========================================
    function getCytoscapeStyle() {
      return [
        {
          selector: "node",
          style: {
            "label": "data(label)",
            "color": "#e2e8f0",
            "font-size": "10px",
            "font-weight": "600",
            "text-valign": "bottom",
            "text-halign": "center",
            "text-margin-y": "6px",
            "text-max-width": "120px",
            "text-wrap": "wrap",
            "text-background-color": "#0b1120",
            "text-background-opacity": 0.72,
            "text-background-padding": "2px",
            "text-background-shape": "roundrectangle",
            "width": 30,
            "height": 30,
            "border-width": 2,
            "border-color": "#0f172a",
            "transition-property": "opacity, border-color, border-width",
            "transition-duration": "0.18s"
          }
        },
        /* SSM High-Risk Companies by Risk Tier */
        {
          selector: 'node[group = "SSM_HIGH_RISK_COMPANY"][risk_tier = "CRITICAL"]',
          style: {
            "background-color": "#ef4444",
            "border-color": "#fecaca",
            "border-width": 3,
            "shape": "hexagon",
            "width": 44,
            "height": 44
          }
        },
        {
          selector: 'node[group = "SSM_HIGH_RISK_COMPANY"][risk_tier = "HIGH"]',
          style: {
            "background-color": "#f97316",
            "border-color": "#fed7aa",
            "border-width": 2.5,
            "shape": "hexagon",
            "width": 38,
            "height": 38
          }
        },
        {
          selector: 'node[group = "SSM_HIGH_RISK_COMPANY"][risk_tier = "MEDIUM"]',
          style: {
            "background-color": "#eab308",
            "border-color": "#fef08a",
            "shape": "hexagon",
            "width": 34,
            "height": 34
          }
        },
        {
          selector: 'node[group = "SSM_HIGH_RISK_COMPANY"][risk_tier = "LOW"]',
          style: {
            "background-color": "#38bdf8",
            "border-color": "#bae6fd",
            "shape": "hexagon",
            "width": 32,
            "height": 32
          }
        },
        /* Bursa Malaysia listed companies (public; not an SSM risk tier) */
        {
          selector: 'node[group = "BURSA_LISTED_COMPANY"]',
          style: {
            "background-color": "#38bdf8",
            "border-color": "#e0f2fe",
            "border-width": 2.5,
            "shape": "round-octagon",
            "width": 40,
            "height": 40
          }
        },
        /* Supporting SSM Nodes */
        {
          selector: 'node[group = "SSM_CORPORATE_SHAREHOLDER"]',
          style: {
            "background-color": "#3b82f6",
            "shape": "round-rectangle",
            "width": 34,
            "height": 26
          }
        },
        {
          selector: 'node[group = "SSM_DIRECTOR"]',
          style: {
            "background-color": "#14b8a6",
            "shape": "ellipse",
            "width": 26,
            "height": 26
          }
        },
        {
          selector: 'node[group = "SSM_SHAREHOLDER"]',
          style: {
            "background-color": "#06b6d4",
            "shape": "diamond",
            "width": 28,
            "height": 28
          }
        },
        /* ICIJ Offshore Nodes */
        {
          selector: 'node[group = "ICIJ_LABUAN_ENTITY"]',
          style: {
            "background-color": "#a855f7",
            "shape": "pentagon",
            "width": 38,
            "height": 38
          }
        },
        {
          selector: 'node[group = "ICIJ_OFFICER"]',
          style: {
            "background-color": "#ec4899",
            "shape": "ellipse",
            "width": 28,
            "height": 28
          }
        },
        {
          selector: 'node[group = "ICIJ_INTERMEDIARY"]',
          style: {
            "background-color": "#6366f1",
            "shape": "barrel",
            "width": 34,
            "height": 30
          }
        },
        {
          selector: 'node[group = "ICIJ_ENTITY"]',
          style: {
            "background-color": "#8b5cf6",
            "shape": "round-rectangle",
            "width": 32,
            "height": 24
          }
        },
        /* Hop-0 Offshore Seed Halo */
        {
          selector: 'node[is_seed_ring = "yes"]',
          style: {
            "border-color": "#fbbf24",
            "border-width": 3.5
          }
        },
        /* Edges */
        {
          selector: "edge",
          style: {
            "width": 1.8,
            "line-color": "#64748b",
            "target-arrow-color": "#64748b",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            "label": "data(display_label)",
            "font-size": "8.5px",
            "color": "#cbd5e1",
            "text-rotation": "autorotate",
            "text-background-color": "#0b1120",
            "text-background-opacity": 0.8,
            "text-background-padding": "2px",
            "arrow-scale": 0.85
          }
        },
        {
          selector: 'edge[relation = "SHAREHOLDER_OF"]',
          style: {
            "line-color": "#3b82f6",
            "target-arrow-color": "#3b82f6",
            "width": 2.2
          }
        },
        {
          selector: 'edge[relation = "DIRECTOR_OF"]',
          style: {
            "line-color": "#14b8a6",
            "target-arrow-color": "#14b8a6"
          }
        },
        {
          selector: 'edge[relation = "DIRECTOR_OF"][is_active = "false"]',
          style: {
            "line-style": "dotted",
            "opacity": 0.65
          }
        },
        {
          selector: 'edge[relation = "ICIJ_MATCH"]',
          style: {
            "line-color": "#fbbf24",
            "target-arrow-color": "#fbbf24",
            "line-style": "dashed",
            "width": 2.6,
            "color": "#fde68a"
          }
        },
        {
          selector: 'edge[relation != "SHAREHOLDER_OF"][relation != "DIRECTOR_OF"][relation != "ICIJ_MATCH"]',
          style: {
            "line-color": "#c084fc",
            "target-arrow-color": "#c084fc"
          }
        },
        /* Selection & Highlight States */
        {
          selector: ".dimmed",
          style: {
            "opacity": 0.14
          }
        },
        {
          selector: ".search-hit",
          style: {
            "border-color": "#ffffff",
            "border-width": 4
          }
        },
        {
          selector: ":selected",
          style: {
            "border-color": "#ffffff",
            "border-width": 4,
            "line-color": "#ffffff",
            "target-arrow-color": "#ffffff"
          }
        }
      ];
    }

    function runLayout() {
      if (!cy || cy.nodes().length === 0) return;
      const name = document.getElementById("layoutSelect").value;
      const large = cy.nodes().length > 800;
      const opts = { name, animate: !large, animationDuration: large ? 0 : 450, padding: 40 };

      if (name === "cose") {
        opts.nodeRepulsion = large ? 8000 : 14000;
        opts.idealEdgeLength = large ? 80 : 120;
        opts.edgeElasticity = 80;
        opts.gravity = 0.25;
        if (large) opts.numIter = 600;
      } else if (name === "breadthfirst") {
        opts.directed = true;
        opts.spacingFactor = 1.35;
      } else if (name === "concentric") {
        opts.concentric = (node) => {
          const g = node.data("group");
          if (g === "SSM_HIGH_RISK_COMPANY") return 100 + Number(node.data("nominee_risk_score") || 0);
          if (g === "BURSA_LISTED_COMPANY") return 90 + Number(node.data("offshore_link_score") || node.data("link_score") || 0);
          if (g === "SSM_CORPORATE_SHAREHOLDER") return 70;
          if (g === "SSM_DIRECTOR" || g === "SSM_SHAREHOLDER") return 50;
          const hop = Number(node.data("computed_hop") ?? 3);
          return Math.max(5, 40 - hop * 10);
        };
        opts.levelWidth = () => 25;
      }

      cy.layout(opts).run();
    }

    function hideFocusBanner() {
      const bar = document.getElementById("focusBanner");
      if (bar) bar.hidden = true;
    }

    function renderGraph(shouldRelayout = true) {
      hideFocusBanner();
      const { cyNodes, cyEdges } = computeFilteredElements();

      if (!cy) {
        cy = cytoscape({
          container: document.getElementById("cy"),
          elements: { nodes: cyNodes, edges: cyEdges },
          style: getCytoscapeStyle(),
        });
        bindGraphEvents();
      } else {
        cy.elements().remove();
        cy.add([...cyNodes, ...cyEdges]);
      }

      // Update live KPI bar
      const ssmCount = cyNodes.filter((n) => n.data.group === "SSM_HIGH_RISK_COMPANY").length;
      const bursaCount = cyNodes.filter((n) => n.data.group === "BURSA_LISTED_COMPANY").length;
      const offshoreCount = cyNodes.filter((n) => OFFSHORE_GROUPS.has(n.data.group)).length;
      document.getElementById("statNodes").textContent = cyNodes.length;
      document.getElementById("statEdges").textContent = cyEdges.length;
      const onshoreLabel = document.getElementById("statOnshoreLabel");
      if (bursaCount && !ssmCount) onshoreLabel.textContent = "Bursa listed:";
      else if (ssmCount && !bursaCount) onshoreLabel.textContent = "High-Risk SSM:";
      else onshoreLabel.textContent = "Onshore:";
      document.getElementById("statHighRisk").textContent = ssmCount + bursaCount;
      document.getElementById("statOffshore").textContent = offshoreCount;

      applySearchHighlight();
      if (shouldRelayout) {
        runLayout();
        if (cy) cy.one("layoutstop", hideLoader);
        clearTimeout(window.__netLoaderTimer);
        window.__netLoaderTimer = setTimeout(hideLoader, 15000);
      } else {
        hideLoader();
      }
    }

    // ==========================================
    // INSPECTOR & INTERACTION EVENTS
    // ==========================================
    function bindGraphEvents() {
      cy.on("tap", "node", (evt) => {
        const node = evt.target;
        highlightNeighborhood(node);
        renderNodeInspector(node.data());
      });

      cy.on("tap", "edge", (evt) => {
        const edge = evt.target;
        cy.elements().removeClass("dimmed");
        renderEdgeInspector(edge.data());
      });

      cy.on("tap", (evt) => {
        if (evt.target === cy) {
          cy.elements().removeClass("dimmed");
          document.getElementById("inspectorContent").innerHTML =
            '<div class="inspector-empty">Selection cleared. Click any node or edge to inspect attributes.</div>';
        }
      });
    }

    function highlightNeighborhood(node) {
      cy.elements().addClass("dimmed");
      const hood = node.closedNeighborhood();
      hood.removeClass("dimmed");
    }

    function renderNodeInspector(d) {
      let badgeHtml = `<span class="badge badge-SSM">${escapeHtml(d.group)}</span>`;
      if (d.group === "SSM_HIGH_RISK_COMPANY") {
        const tier = escapeHtml(d.risk_tier || "LOW");
        badgeHtml = `<span class="badge badge-${tier}">${tier} · Score ${escapeHtml(d.nominee_risk_score)}</span>`;
      } else if (d.group === "BURSA_LISTED_COMPANY") {
        const score = d.offshore_link_score ?? d.link_score ?? 0;
        badgeHtml = `<span class="badge badge-BURSA">BURSA LISTED · ICIJ link score ${escapeHtml(score)}</span>`;
      } else if (OFFSHORE_GROUPS.has(d.group)) {
        const hopText = d.computed_hop === 0 ? "Hop 0 (Seed)" : `Hop ${d.computed_hop}`;
        badgeHtml = `<span class="badge badge-OFFSHORE">${escapeHtml(d.group)} · ${hopText}</span>`;
      }

      let flagsHtml = "";
      if (Array.isArray(d.risk_flags) && d.risk_flags.length > 0) {
        flagsHtml = `
          <div style="margin: 10px 0;">
            <div class="section-title" style="margin-bottom:4px;">Triggered Risk Flags</div>
            ${d.risk_flags.map((f) => `<span class="flag-chip">${escapeHtml(f)}</span>`).join("")}
          </div>`;
      }

      const skipKeys = new Set(["id", "label", "group", "risk_flags", "is_seed_ring"]);
      const rows = Object.entries(d)
        .filter(([k, v]) => !skipKeys.has(k) && v !== null && v !== undefined && v !== "")
        .map(([k, v]) => {
          const valStr = Array.isArray(v) ? v.join(", ") : String(v);
          return `<tr><td class="kv-key">${escapeHtml(k)}</td><td class="kv-val">${escapeHtml(valStr)}</td></tr>`;
        })
        .join("");

      document.getElementById("inspectorContent").innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:15px; font-weight:700; line-height:1.3;">${escapeHtml(d.label)}</div>
          <div>${badgeHtml}</div>
          ${flagsHtml}
          <table class="kv-table">${rows}</table>
        </div>
      `;
      if (window.EliteLoop) window.EliteLoop.decorate(d.id, document.getElementById("inspectorContent"));
    }

    function renderEdgeInspector(d) {
      const skipKeys = new Set(["id", "display_label"]);
      const rows = Object.entries(d)
        .filter(([k, v]) => !skipKeys.has(k) && v !== null && v !== undefined && v !== "")
        .map(([k, v]) => `<tr><td class="kv-key">${escapeHtml(k)}</td><td class="kv-val">${escapeHtml(v)}</td></tr>`)
        .join("");

      document.getElementById("inspectorContent").innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:14px; font-weight:700;">Edge: ${escapeHtml(d.relation)}</div>
          <span class="badge badge-SSM">${escapeHtml(d.display_label || d.relation)}</span>
          <table class="kv-table">${rows}</table>
        </div>
      `;
    }

    function applySearchHighlight() {
      if (!cy) return;
      const q = document.getElementById("searchInput").value.trim().toLowerCase();
      cy.elements().removeClass("search-hit dimmed");
      if (!q) return;

      const matches = cy.nodes().filter((n) => {
        const d = n.data();
        const hay = `${d.label || ""} ${d.reg_no_12 || ""} ${d.stock_code || ""} ${d.legal_name || ""} ${d.jurisdiction || ""} ${d.secretarial_firm || ""}`.toLowerCase();
        return hay.includes(q);
      });

      if (matches.length > 0) {
        cy.elements().addClass("dimmed");
        matches.closedNeighborhood().removeClass("dimmed");
        matches.addClass("search-hit");
        cy.animate({ fit: { eles: matches.closedNeighborhood(), padding: 60 }, duration: 350 });
      }
    }

    // ==========================================
    // FILE LOADING & EVENT WIRING
    // ==========================================
    function loadGraphObject(parsed, sourceName) {
      try {
        rawGraph = normalizeInputJson(parsed);
        const mode = detectGraphMode();
        const slider = document.getElementById("riskScoreSlider");
        const scoreLabel = document.getElementById("scoreSliderLabel");
        const banner = document.getElementById("sourceBanner");
        if (mode === "BURSA") {
          scoreLabel.textContent = "Min ICIJ link score";
          document.getElementById("statOnshoreLabel").textContent = "Bursa listed:";
          // Default to a snappy matched-cluster view
          if (rawGraph.metadata && typeof rawGraph.metadata.max_icij_hops === "number") {
            const hop = document.getElementById("hopDistSlider");
            const defaultHop = Math.min(1, Number(rawGraph.metadata.max_icij_hops) || 1);
            hop.value = defaultHop;
            document.getElementById("hopDistVal").textContent = defaultHop === 0 ? "0 (Seeds only)" : `${defaultHop} hop${defaultHop > 1 ? "s" : ""}`;
          }
          slider.value = 0;
          document.getElementById("riskScoreVal").textContent = "0";
        } else if (mode === "ICIJ") {
          scoreLabel.textContent = "Min SSM / link score (unused)";
          if (document.getElementById("toggleFullMyNetwork")) {
            document.getElementById("toggleFullMyNetwork").checked = true;
          }
        } else {
          scoreLabel.textContent = "Min SSM Risk Score";
        }
        if (rawGraph.metadata && typeof rawGraph.metadata.min_risk_score === "number" && mode === "SSM") {
          const metaMin = Math.max(0, Math.min(100, rawGraph.metadata.min_risk_score));
          slider.value = metaMin;
          document.getElementById("riskScoreVal").textContent = metaMin;
        }
        if (banner) {
          const meta = rawGraph.metadata || {};
          const cite = "ICIJ Offshore Leaks Database is licensed ODbL / CC BY-SA. Always cite the International Consortium of Investigative Journalists.";
          const disclaimer = meta.disclaimer || "Name matches are automated public-record leads to verify, not proof of wrongdoing, control, or nominee status.";
          const src = meta.bursa_source
            ? `Bursa roster: Wikidata P7288/P414 (${meta.bursa_source.company_count_in_roster || "?"} issuers; live bursamalaysia.com was Cloudflare-blocked).`
            : "";
          banner.hidden = false;
          banner.innerHTML = `<p><strong>Sources.</strong> ${escapeHtml(cite)} ${escapeHtml(src)} ${escapeHtml(disclaimer)}</p><button type="button" class="banner-x" id="sourceBannerClose">Hide</button>`;
          const closeBtn = document.getElementById("sourceBannerClose");
          if (closeBtn) closeBtn.addEventListener("click", () => { banner.hidden = true; });
        }
        renderGraph(true);
        if (window.DatabaseView) window.DatabaseView.setGraph(rawGraph);
        if (document.body.dataset.view === "database") hideLoader();
        showToast(`Loaded ${rawGraph.nodes.length} nodes & ${rawGraph.edges.length} edges from ${sourceName}`);
      } catch (err) {
        const loader = document.getElementById("loader");
        if (loader && !loader.hidden) failPublishedLoad(err.message);
        else alert("Failed to load JSON graph: " + err.message);
      }
    }

    function handleFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          loadGraphObject(parsed, file.name);
        } catch (err) {
          alert("Invalid JSON file: " + err.message);
        }
      };
      reader.readAsText(file);
    }

    document.getElementById("fileInput").addEventListener("change", (e) => handleFile(e.target.files[0]));
    document.getElementById("btnDemo").addEventListener("click", () => loadGraphObject(DEMO_DATA, "Demo Dataset"));
    document.getElementById("btnRelayout").addEventListener("click", runLayout);
    document.getElementById("btnFit").addEventListener("click", () => cy && cy.fit(undefined, 40));

    document.getElementById("btnExportPng").addEventListener("click", () => {
      if (!cy) return;
      const png = cy.png({ full: true, bg: "#0b1120", scale: 2 });
      const a = document.createElement("a");
      a.href = png;
      a.download = "ssm_nominee_icij_network.png";
      a.click();
    });

    document.getElementById("riskScoreSlider").addEventListener("input", (e) => {
      document.getElementById("riskScoreVal").textContent = e.target.value;
      renderGraph(false);
    });

    document.getElementById("hopDistSlider").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      document.getElementById("hopDistVal").textContent = v === 0 ? "0 (Seeds only)" : `${v} hop${v > 1 ? "s" : ""}`;
      renderGraph(false);
    });

    document.getElementById("toggleOffshoreOnly").addEventListener("change", () => renderGraph(true));
    const fullMy = document.getElementById("toggleFullMyNetwork");
    if (fullMy) fullMy.addEventListener("change", () => renderGraph(true));
    document.getElementById("layoutSelect").addEventListener("change", runLayout);
    document.getElementById("searchInput").addEventListener("input", applySearchHighlight);

    document.querySelectorAll(".group-toggle").forEach((cb) => {
      cb.addEventListener("change", () => renderGraph(false));
    });

    // Drag-and-drop JSON loading
    const dropZone = document.getElementById("dropZone");
    const dropOverlay = document.getElementById("dropOverlay");

    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropOverlay.classList.add("active");
    });
    dropZone.addEventListener("dragleave", () => dropOverlay.classList.remove("active"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropOverlay.classList.remove("active");
      if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]);
    });

    function hideLoader() {
      const el = document.getElementById("loader");
      if (el) el.hidden = true;
    }

    function showLoader(title, detail) {
      const el = document.getElementById("loader");
      if (!el) return;
      el.hidden = false;
      const actions = document.getElementById("loaderActions");
      if (actions) actions.hidden = true;
      const titleEl = document.getElementById("loaderTitle");
      const detailEl = document.getElementById("loaderDetail");
      if (titleEl) titleEl.textContent = title;
      if (detailEl && detail) detailEl.textContent = detail;
    }

    function setLoaderProgress(pct, detail) {
      const bar = document.getElementById("loaderBar");
      const label = document.getElementById("loaderPct");
      const det = document.getElementById("loaderDetail");
      const clamped = Math.max(0, Math.min(100, pct));
      if (bar) bar.style.width = clamped + "%";
      if (label) label.textContent = Math.round(clamped) + "%";
      if (detail && det) det.textContent = detail;
    }

    function failPublishedLoad(message) {
      const el = document.getElementById("loader");
      if (el) el.hidden = false;
      const titleEl = document.getElementById("loaderTitle");
      const detailEl = document.getElementById("loaderDetail");
      const actions = document.getElementById("loaderActions");
      if (titleEl) titleEl.textContent = "The published graph did not load";
      if (detailEl) detailEl.textContent = (message || "Unknown error") + " You can open the built-in demo, or load your own JSON file.";
      if (actions) actions.hidden = false;
    }

    function markPreset(name) {
      document.querySelectorAll("[data-preset]").forEach((btn) => {
        const on = btn.dataset.preset === name;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function syncSliderLabels() {
      const score = document.getElementById("riskScoreSlider").value;
      document.getElementById("riskScoreVal").textContent = score;
      const v = Number(document.getElementById("hopDistSlider").value);
      document.getElementById("hopDistVal").textContent = v === 0 ? "0 (Seeds only)" : `${v} hop${v > 1 ? "s" : ""}`;
    }

    function applyPreset(name) {
      markPreset(name);
      if (name === "demo") {
        showLoader("Loading the built-in demo", "A small fictional SSM + ICIJ sample, drawn only in your browser.");
        loadGraphObject(DEMO_DATA, "Demo Dataset");
        return;
      }
      const offshoreOnly = document.getElementById("toggleOffshoreOnly");
      const fullMy = document.getElementById("toggleFullMyNetwork");
      const slider = document.getElementById("riskScoreSlider");
      const hop = document.getElementById("hopDistSlider");
      const layout = document.getElementById("layoutSelect");
      if (fullMy) fullMy.checked = name === "full";
      if (offshoreOnly) offshoreOnly.checked = name === "matched";
      slider.value = name === "strong" ? "80" : "0";
      hop.value = name === "matched" ? "0" : "1";
      if (layout) layout.value = name === "full" ? "grid" : "cose";
      syncSliderLabels();
      if (name === "full") {
        showLoader(
          "Drawing the full Malaysia & Labuan network",
          "Every ICIJ node in the compiled file. The grid layout keeps this view responsive."
        );
      }
      renderGraph(true);
    }

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    const loaderDemo = document.getElementById("btnLoaderDemo");
    if (loaderDemo) {
      loaderDemo.addEventListener("click", () => {
        hideLoader();
        loadGraphObject(DEMO_DATA, "Demo Dataset");
        markPreset("demo");
      });
    }

    let matchesLoaded = false;
    function loadMatchTable() {
      if (matchesLoaded) return;
      const status = document.getElementById("matchStatus");
      const body = document.getElementById("matchRows");
      if (!body) return;
      fetch("bursa_icij_matches.json")
        .then((resp) => {
          if (!resp.ok) throw new Error("HTTP " + resp.status);
          return resp.json();
        })
        .then((data) => {
          body.innerHTML = (data.matches || []).map((m) => `<tr>
            <td>${escapeHtml(m.stock_code)}</td>
            <td>${escapeHtml(m.bursa_name)}</td>
            <td>${escapeHtml(m.icij_name)}</td>
            <td>${escapeHtml(m.icij_type)}</td>
            <td>${escapeHtml(m.icij_source_id)}</td>
            <td>${escapeHtml(String(m.match_category || "").replace(/_/g, " "))}</td>
            <td>${escapeHtml(m.similarity_score)}</td>
          </tr>`).join("");
          if (status) {
            status.textContent = `${data.exact_pairs} exact and ${data.fuzzy_pairs} fuzzy pairs, covering ${data.bursa_issuers_matched} listed issuers.`;
          }
          matchesLoaded = true;
        })
        .catch((err) => {
          if (status) status.textContent = "The match table could not be loaded (" + err.message + ").";
        });
    }

    const about = document.getElementById("aboutDialog");
    function openAbout() {
      if (!about || !about.showModal) return;
      about.showModal();
      loadMatchTable();
    }
    document.querySelectorAll(".js-about").forEach((btn) => btn.addEventListener("click", openAbout));
    const aboutClose = document.getElementById("btnAboutClose");
    if (aboutClose && about) aboutClose.addEventListener("click", () => about.close());
    if (about) {
      about.addEventListener("click", (e) => {
        if (e.target === about) about.close();
      });
    }

    function showGraphWorkspace() {
      const db = document.getElementById("databaseView");
      const ws = document.getElementById("graphWorkspace");
      if (db) db.hidden = true;
      if (ws) ws.hidden = false;
      document.body.dataset.view = "graph";
      const g = document.getElementById("viewGraph");
      const d = document.getElementById("viewDatabase");
      if (g) { g.classList.add("is-on"); g.setAttribute("aria-selected", "true"); }
      if (d) { d.classList.remove("is-on"); d.setAttribute("aria-selected", "false"); }
      const url = new URL(window.location.href);
      url.searchParams.delete("view");
      url.hash = "";
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }

    function renderFocusNeighborhood(nodeId) {
      const nodeMap = new Map(rawGraph.nodes.map((n) => [n.id, n]));
      const center = nodeMap.get(nodeId);
      if (!center) return;
      const keep = new Set([nodeId]);
      const edges = [];
      for (const e of rawGraph.edges) {
        if (e.source === nodeId || e.target === nodeId) {
          keep.add(e.source);
          keep.add(e.target);
          edges.push(e);
        }
      }
      const cyNodes = [];
      for (const id of keep) {
        const n = nodeMap.get(id);
        if (!n) continue;
        cyNodes.push({
          data: {
            ...n.data,
            id: n.id,
            label: n.label,
            group: n.group,
            computed_hop: id === nodeId ? 0 : 1,
            is_seed_ring: id === nodeId ? "yes" : "no"
          }
        });
      }
      const cyEdges = edges.map((e) => {
        let edgeLabel = e.relation;
        if (e.relation === "SHAREHOLDER_OF" && e.data.ownership_pct != null) edgeLabel = `${Number(e.data.ownership_pct).toFixed(1)}%`;
        else if (e.relation === "ICIJ_MATCH" && e.data.similarity_score != null) edgeLabel = `MATCH (${Number(e.data.similarity_score).toFixed(2)})`;
        else if (e.data.link) edgeLabel = e.data.link;
        return { data: { ...e.data, id: e.id, source: e.source, target: e.target, relation: e.relation, display_label: edgeLabel } };
      });
      if (!cy) {
        cy = cytoscape({ container: document.getElementById("cy"), elements: { nodes: cyNodes, edges: cyEdges }, style: getCytoscapeStyle() });
        bindGraphEvents();
      } else {
        cy.elements().remove();
        cy.add([...cyNodes, ...cyEdges]);
      }
      cy.resize();
      const large = cyNodes.length > 80;
      cy.layout({ name: large ? "grid" : "cose", animate: false, padding: 40, nodeRepulsion: 9000, idealEdgeLength: 90 }).run();
      const node = cy.getElementById(nodeId);
      if (node) {
        cy.elements().addClass("dimmed");
        node.closedNeighborhood().removeClass("dimmed");
        node.select();
      }
      document.getElementById("statNodes").textContent = cyNodes.length;
      document.getElementById("statEdges").textContent = cyEdges.length;
      const banner = document.getElementById("focusBanner");
      const text = document.getElementById("focusBannerText");
      if (text) text.textContent = `1-hop neighborhood of ${center.label}: ${cyNodes.length} nodes, ${cyEdges.length} edges.`;
      if (banner) banner.hidden = false;
      if (typeof renderNodeInspector === "function") renderNodeInspector(node ? node.data() : center.data);
      showToast(`Graph focused on ${center.label}`);
    }

    window.NetworkApp = {
      isReady() { return rawGraph.nodes.length > 0; },
      focusInGraph(nodeId) {
        showGraphWorkspace();
        requestAnimationFrame(() => renderFocusNeighborhood(nodeId));
      },
      resizeGraph() {
        if (!cy) return;
        cy.resize();
        cy.fit(undefined, 40);
      }
    };

    const clearFocusBtn = document.getElementById("btnClearFocus");
    if (clearFocusBtn) clearFocusBtn.addEventListener("click", () => renderGraph(true));

    function loadPublishedGraph() {
      if (!window.location.protocol.startsWith("http")) {
        failPublishedLoad("Open this page over HTTP so the published graph can be fetched.");
        return;
      }
      const title = document.getElementById("loaderTitle");
      if (title) title.textContent = "Loading the Bursa Malaysia × ICIJ network";
      setLoaderProgress(2, "Fetching nominee_icij_graph.json…");
      const xhr = new XMLHttpRequest();
      xhr.open("GET", "nominee_icij_graph.json");
      xhr.responseType = "json";
      xhr.onprogress = (e) => {
        if (e.lengthComputable) {
          const pct = 4 + (e.loaded / e.total) * 86;
          const mb = (e.loaded / 1048576).toFixed(1);
          const total = (e.total / 1048576).toFixed(1);
          setLoaderProgress(pct, `Fetching the compiled graph… ${mb} / ${total} MB`);
        }
      };
      xhr.onerror = () => failPublishedLoad("The network graph could not be fetched.");
      xhr.onload = () => {
        if (xhr.status < 200 || xhr.status >= 300) {
          failPublishedLoad("The network graph returned HTTP " + xhr.status + ".");
          return;
        }
        const parsed = xhr.response;
        if (!parsed || typeof parsed !== "object") {
          failPublishedLoad("The network graph was not valid JSON.");
          return;
        }
        setLoaderProgress(94, "Drawing the matched issuers and their offshore neighbours…");
        loadGraphObject(parsed, "nominee_icij_graph.json");
        const loader = document.getElementById("loader");
        if (loader && !loader.hidden && document.getElementById("loaderActions") && !document.getElementById("loaderActions").hidden) {
          return;
        }
        markPreset(detectGraphMode() === "BURSA" ? "onehop" : (detectGraphMode() === "ICIJ" ? "full" : "demo"));
      };
      xhr.send();
    }

    loadPublishedGraph();
