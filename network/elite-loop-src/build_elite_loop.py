#!/usr/bin/env python3
"""Build network/elite_loop.json for the Elite Loop view.

Inputs
  diagrams_raw.json  nodes and edges exactly as drawn in Tuan Muda's three diagrams
                     (extracted from the original submission index.html).
  evidence.json      per-edge public sources found on 15 Dec 2026 (index = edge position
                     in diagrams_raw.json). An edge without an entry stays "unverified".
  ../nominee_icij_graph.json     the Bursa x ICIJ graph, used to verify match ids.
  bursa_roster_subset.json  the rows of the Wikidata P7288/P414 Bursa roster (823 issuers) used for Bursa matches

Rules
  * No claim is invented: only edges with an evidence entry are "sourced".
  * Wording is neutral. The diagrams' own wording is kept in rel_diagram.
  * Name matching to ICIJ/Bursa is by organisation name only. People are never auto-linked.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
NET = os.path.dirname(HERE)
raw = json.load(open(os.path.join(HERE, "diagrams_raw.json")))
ev = {int(k): v for k, v in json.load(open(os.path.join(HERE, "evidence.json"))).items()}
graph = json.load(open(os.path.join(NET, "nominee_icij_graph.json")))
G = {n["id"]: n for n in graph["nodes"]}
ROSTER = json.load(open(os.path.join(HERE, "bursa_roster_subset.json")))  # subset of the Wikidata P7288/P414 roster used for the Bursa matches

TYPE_META = {
  "ministry": ("Ministry / guarantor", 1, "#ef4444", "diamond"),
  "glic":     ("GLIC / sovereign fund", 2, "#f59e0b", "hexagon"),
  "bank":     ("Bank / finance house", 3, "#10b981", "round-rectangle"),
  "glc":      ("Flagship GLC", 4, "#3b82f6", "ellipse"),
  "firm":     ("Connected private firm", 5, "#a855f7", "round-triangle"),
  "elite":    ("Executive / political figure", 0, "#94a3b8", "ellipse"),
  "judge":    ("Judge / legal figure", 6, "#38bdf8", "octagon"),
  "offshore": ("Offshore / nominee (none loaded)", 6, "#ec4899", "star"),
}
RENAME = {"azizan": "Azizan Zainul Abidin (1935–2004)", "kamaluddin": "Kamaluddin Abdullah",
          "nazlan": "Mohd Nazlan (judge)", "mof": "Finance Ministry (MOF Inc.)"}
DIAGRAM = {"map1": "Diagram 1 · expanded rotation", "map2": "Diagram 2 · capital & guarantee flows", "map3": "Diagram 3 · judiciary–GLC boards"}
NEUTRAL_UNVERIFIED = {
  6: "GLIC shareholding", 11: "Associated", 15: "Contract / restructuring link", 16: "Leadership-network association",
  22: "Corporate / equity link", 24: "Investment-banking link", 25: "Corporate link", 26: "Business / political association",
  27: "Associated", 28: "Corporate link", 30: "Corporate-finance link", 33: "GLC-ecosystem link", 34: "Institutional exposure",
  35: "GLIC board interlock", 37: "Board / restructuring role", 38: "Subsidiary oversight", 39: "GLIC–bank board interlock", 44: "Leadership role",
}
# ICIJ / Bursa matches. kind: exact | alias | related. Organisation names only.
ICIJ = {
 "khazanah": [("icij:51243", "exact", "Same organisation name (ICIJ officer record)")],
 "epf": [("icij:79541", "exact", "Same organisation name"), ("icij:80060348", "alias", "'Employees Provident Fund Board' — the fund's governing board")],
 "tabung_haji": [("icij:187547", "exact", "Same name (ICIJ entity record)"), ("icij:296172", "exact", "Same name (ICIJ intermediary record)"), ("icij:80092180", "alias", "'Lembaga Tabung Haji' — the fund's legal name")],
 "maybank": [("bursa:1155", "exact", "Malayan Banking Berhad — Bursa listed issuer, already in the graph"), ("icij:184701", "exact", "Same name (ICIJ entity record)"), ("icij:293667", "exact", "Same name (ICIJ intermediary record)")],
 "scomi": [("icij:81457", "exact", "'SCOMI GROUP BHD' (ICIJ officer record)"), ("icij:186793", "alias", "Spelled 'Scomi Group Behard' in the ICIJ data"), ("icij:295519", "alias", "Spelled 'Scomi Group Behard' in the ICIJ data")],
 "petronas": [("icij:80112173", "related", "'PETRONAS International Corporation Limited' — a group company by name, not the parent")],
 "sapura": [("icij:20167027", "related", "'SapuraKencana Energy Malaysia Inc.' — a group company by name"), ("icij:20122673", "related", "'SapuraKencana Energy Peninsula Malaysia Inc.' — a group company by name")],
 "sime_darby": [("icij:82001216", "related", "'Sime Darby Far East Limited' — a group company by name"), ("icij:82002640", "related", "'Sime Darby Hong Kong Group Company Limited' — a group company by name")],
 "pnb": [("icij:97128", "related", "'PNB Equity Resource Corporation Sdn. Berhad' — a group company by name")],
}
BURSA = {  # node -> list of (stock_code, kind, note)
 "tnb": [("5347", "exact", "")], "tm": [("4863", "exact", "")], "axiata": [("6888", "exact", "")], "sime_darby": [("4197", "exact", "")],
 "mahb": [("5014", "exact", "")], "cimb": [("1023", "exact", "")], "maybank": [("1155", "exact", "")], "ecm_libra": [("2143", "exact", "")],
 "jiankun": [("8923", "exact", "")],
 "sapura": [("5218", "alias", "Listed as Vantris Energy Berhad (formerly Sapura Energy Berhad; SapuraKencana Petroleum before 2017)")],
 "airasia": [("5099", "related", "Capital A Berhad (formerly AirAsia Group) — AirAsia's listed parent; the group's names changed 2022–2025, so reviewed by hand"), ("5238", "related", "AirAsia X Berhad / AirAsia Group Berhad")],
 "petronas": [("5183", "related", "PETRONAS Chemicals Group — listed subsidiary, not the parent"), ("5681", "related", "PETRONAS Dagangan — listed subsidiary"), ("6033", "related", "PETRONAS Gas — listed subsidiary")],
 "uem": [("5148", "related", "UEM Sunrise — listed company in the UEM group"), ("1368", "related", "UEM Edgenta — listed company in the UEM group")],
}
nodes, nmap = [], {}
for n in raw["nodes"]:
    lab, tier, color, shape = TYPE_META[n["type"]]
    node = {"id": n["id"], "label": RENAME.get(n["id"], n["label"]), "type": n["type"], "typeLabel": lab, "tier": tier,
            "color": color, "shape": shape, "maps": n["maps"], "diagrams": [DIAGRAM[m] for m in n["maps"]],
            "bursa": [], "icij": []}
    for code, kind, note in BURSA.get(n["id"], []):
        r = ROSTER.get(code, {})
        node["bursa"].append({"code": code, "kind": kind, "name": r.get("legal_name", ""), "note": note,
                              "url": r.get("official_profile_url", "https://www.bursamalaysia.com/trade/trading_resources/listing_directory/company-profile?stock_code=" + code)})
    for iid, kind, note in ICIJ.get(n["id"], []):
        g = G[iid]  # KeyError here means a bad id: stop the build
        node["icij"].append({"id": iid, "kind": kind, "note": note, "label": g["label"], "group": g["group"]})
    nodes.append(node); nmap[n["id"]] = node
edges, sourced = [], 0
for i, e in enumerate(raw["edges"]):
    ok = i in ev
    sourced += ok
    edges.append({"id": "e%d" % i, "source": e["source"], "target": e["target"], "directed": bool(e.get("directed")),
        "maps": e["maps"], "rel_diagram": e["rel"],
        "rel": ev[i]["rel"] if ok else NEUTRAL_UNVERIFIED[i],
        "status": "sourced" if ok else "unverified",
        "sources": ev[i]["src"] if ok else [], "note": ev[i].get("note", "") if ok else
          "Drawn in Tuan Muda's diagrams. No public source was found for this link in the 15 Dec 2026 check, so it is shown dashed and unverified."})
sys.path.insert(0, HERE)
import v2_merge  # round 3: public-record roles (15 Dec 2026)
V2 = v2_merge.merge(nodes, nmap, edges, TYPE_META, DIAGRAM)
import v3_merge  # round 4: Tuan Muda's master (maps 4-6), re-checked 15 Dec 2026
V3 = v3_merge.merge(nodes, nmap, edges, TYPE_META, DIAGRAM, G)
import v4_merge  # round 5 / v4: Tuan Muda's maps 9-10 file (parties, royal houses, state funds), re-checked 15 Dec 2026
V4 = v4_merge.merge(nodes, nmap, edges, TYPE_META, DIAGRAM, G)
sourced = sum(1 for e in edges if e['status'] == 'sourced')
for e in edges:  # node-level counts
    for k in ("source", "target"):
        nm = nmap[e[k]]; nm["n_" + e["status"]] = nm.get("n_" + e["status"], 0) + 1
counts = {"nodes": len(nodes), "edges": len(edges), "edges_sourced": sourced, "edges_unverified": len(edges) - sourced,
  "nodes_with_icij_link": sum(1 for n in nodes if n["icij"]), "nodes_with_exact_icij": sum(1 for n in nodes if any(m["kind"] in ("exact", "alias") for m in n["icij"]) and any(m["kind"] == "exact" for m in n["icij"])),
  "nodes_with_related_icij_only": sum(1 for n in nodes if n["icij"] and not any(m["kind"] == "exact" for m in n["icij"])),
  "nodes_on_bursa_roster_exact": sum(1 for n in nodes if any(b["kind"] in ("exact", "alias") for b in n["bursa"])),
  "nodes_on_bursa_roster_related": sum(1 for n in nodes if n["bursa"] and not any(b["kind"] in ("exact", "alias") for b in n["bursa"])),
  "icij_records_linked": sum(len(n["icij"]) for n in nodes),
  "edges_round1": sum(1 for e in edges if e["id"].startswith("e") and not e.get("origin")), "edges_round3": sum(1 for e in edges if e["id"].startswith("r")),
  "people": sum(1 for n in nodes if n["type"] in v2_merge.PERSON_TYPES), "people_politics_and_boards": sum(1 for n in nodes if n.get("bridge")),
  "by_type": {t: sum(1 for n in nodes if n["type"] == t) for t in TYPE_META if any(n["type"] == t for n in nodes)},
  "edges_by_kind": {k: sum(1 for e in edges if e.get("kind") == k) for k in v2_merge.KIND_LABEL},
  "edges_round4_master": sum(1 for e in edges if e.get("origin") == "master"), "edges_round4_added": sum(1 for e in edges if e.get("origin") == "round4"),
  "master_sourced_claims_review": V3, "master_9_10_claims_review": {k: v for k, v in V4.items() if k != "merged_log"}, "edges_v4_master": sum(1 for e in edges if e.get("origin") == "master2"), "edges_v4_added": sum(1 for e in edges if e.get("origin") == "v4"), "edges_leads": sum(1 for e in edges if e.get("lead")),
  "edges_by_map": {m: sum(1 for e in edges if m in e["maps"]) for m in DIAGRAM}}
out = {"meta": {"title": "Malaysia Corporate State & Elite Network", "built": "2026-12-15", "author": "Tuan Muda (@youngsirmuda)",
   "diagrams": DIAGRAM,
   "method": "Round 1 entities and links come from three network diagrams by Tuan Muda; on 15 Dec 2026 each was checked against public sources (official sites, company and Bursa filings, news reports). Links with at least one public source are 'sourced'; the rest stay drawn but are marked 'unverified'. Organisations were matched to the Bursa roster and the ICIJ Offshore Leaks graph by name only. People are not matched. Round 4 merges Tuan Muda's unified master (maps 4-6: the Dec 2026 PN reshuffle, tycoons, and the OFAC shadow-fleet cluster): every link it labelled sourced was re-opened and confirmed, corrected, downgraded to unverified or dropped, as logged in elite-loop-src/v3_master_review.json; proximity and name-match links are flagged as leads only. Round 3 (also 15 Dec 2026) adds chairs, CEOs, MPs, senators, ministers, Election Commission chairs, royals and state-fund heads from public records only: each round-3 link was kept only after its source page was opened and the person, institution and role were read together; round-3 links have no unverified entries.",
   "disclaimer": "Connections show documented public roles and relationships, not wrongdoing, control or improper influence. A person holding a board seat or a post is normal. Many roles listed here have ended; dates are given where a source states them. An ICIJ or Bursa name match is a research lead, not evidence that two records are the same entity.",
   "counts": counts},
  "nodes": nodes, "edges": edges}
json.dump(out, open(os.path.join(NET, "elite_loop.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps(counts, indent=1))
