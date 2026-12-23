#!/usr/bin/env python3
"""Merge Tuan Muda's Dec 21 (night) patch into network/elite_loop.json, resolving ID mismatches.
Usage: merge_dec21_patch.py <elite_loop.json in/out>"""
import json, sys, copy
from collections import Counter
P = "muda_patch_dec21_night.json"
path = sys.argv[1]
d = json.load(open(path, encoding="utf-8"))
patch = json.load(open(P, encoding="utf-8"))
DIAG = d["meta"]["diagrams"]
ALIAS = {"anwar_ibrahim": "anwar", "amirudin_shari": "amirudin", "mbi_selangor": "mbi"}  # patch ID -> existing canonical ID
N = {n["id"]: n for n in d["nodes"]}
log = []

def add_maps(n, maps):
    for m in maps:
        if m not in n["maps"]:
            n["maps"].append(m)
    n["diagrams"] = [DIAG[m] for m in n["maps"] if m in DIAG]

for pn in patch["new_nodes"]:
    cid = ALIAS.get(pn["id"], pn["id"])
    if cid in N:
        add_maps(N[cid], pn["maps"])
        log.append(f"node {pn['id']} -> existing {cid}: maps now {N[cid]['maps']} (label/type kept)")
    else:
        n = copy.deepcopy(pn); n["diagrams"] = [DIAG[m] for m in n["maps"] if m in DIAG]; n["origin"] = "dec21_patch"
        d["nodes"].append(n); N[n["id"]] = n
        log.append(f"node {pn['id']} added")

# Referenced but neither existing nor in new_nodes: Saifuddin Nasution
if "saifuddin_nasution" not in N:
    maps = []
    for e in patch["new_edges"]:
        if "saifuddin_nasution" in (e["source"], e["target"]):
            maps += [m for m in e["maps"] if m not in maps]
    n = {"id": "saifuddin_nasution", "label": "Saifuddin Nasution Ismail", "type": "elite",
         "typeLabel": "Executive / political figure", "tier": 0, "color": "#94a3b8", "shape": "ellipse",
         "maps": maps, "diagrams": [DIAG[m] for m in maps if m in DIAG], "bursa": [], "icij": [],
         "origin": "dec21_patch",
         "note": "Added 21 Dec 2026 so the patch's FELCRA/MARA links have a node; the patch referenced this ID but did not define it."}
    d["nodes"].append(n); N[n["id"]] = n
    log.append(f"node saifuddin_nasution added (missing from patch) maps {maps}")

KIND = {"e251": ("politics", "Political office"), "e252": ("politics", "Political office"),
        "e253": ("politics", "Political office"), "e254": ("politics", "Political office"),
        "e255": ("politics", "Political office"), "e256": ("board", "Board / chair role"),
        "e257": ("politics", "Political office"), "e258": ("politics", "Political office"),
        "e259": ("politics", "Political office")}
EXTRA_SRC = {
 "e252": [{"label": "The Rakyat Post, 21 Dec 2026: Anwar takes over Home Ministry (reshuffle list: Johan Mahmood Merican – Finance Minister)", "url": "https://www.therakyatpost.com/news/2026/12/21/anwar-takes-over-home-ministry-as-khaled-nordin-tapped-to-replace-zahid-as-dpm"}],
 "e253": [{"label": "The Rakyat Post, 21 Dec 2026: Anwar takes over Home Ministry (reshuffle list: Saifuddin Nasution – Rural and Regional Development Minister)", "url": "https://www.therakyatpost.com/news/2026/12/21/anwar-takes-over-home-ministry-as-khaled-nordin-tapped-to-replace-zahid-as-dpm"}],
 "e256": [{"label": "The Rakyat Post, 21 Dec 2026: Asyraf Wajdi resigns as MARA chairman after BN quits Madani government", "url": "https://www.therakyatpost.com/news/2026/12/21/asyraf-wajdi-resigns-as-mara-chairman-after-bn-quits-madani-government"}],
 "e257": [{"label": "The Rakyat Post, 21 Dec 2026: Anwar takes over Home Ministry (reshuffle list: Saifuddin Nasution – Rural and Regional Development Minister)", "url": "https://www.therakyatpost.com/news/2026/12/21/anwar-takes-over-home-ministry-as-khaled-nordin-tapped-to-replace-zahid-as-dpm"}],
}
NOTE = {
 "e252": "The cited Lianhe Zaobao article (as fetched 21 Dec 2026) does not mention the Finance handover; the reshuffle list is confirmed by The Rakyat Post (21 Dec 2026).",
 "e253": "The cited Lianhe Zaobao article (as fetched 21 Dec 2026) does not mention Saifuddin's move to Rural and Regional Development; the reshuffle list is confirmed by The Rakyat Post (21 Dec 2026). FELCRA oversight follows from the portfolio.",
 "e256": "The cited Rakyat Post article reports BN's withdrawal; Asyraf Wajdi's MARA resignation is reported in the linked Rakyat Post article of the same day.",
 "e257": "The cited Lianhe Zaobao article (as fetched 21 Dec 2026) does not mention Saifuddin's move; the reshuffle list is confirmed by The Rakyat Post (21 Dec 2026). MARA's place under the ministry is inferred from the portfolio.",
 "e259": "Edge drawn from GPS; the claim also covers GRS and UPKO (The Edge, 21 Dec 2026, for UPKO).",
}
existing_e = {e["id"] for e in d["edges"]}
for pe in patch["new_edges"]:
    assert pe["id"] not in existing_e, pe["id"]
    e = copy.deepcopy(pe)
    for k in ("source", "target"):
        if e[k] in ALIAS:
            log.append(f"edge {e['id']} {k} {e[k]} -> {ALIAS[e[k]]}")
            e[k] = ALIAS[e[k]]
    e["kind"], e["kindLabel"] = KIND[e["id"]]
    e["start"], e["end"] = "", ""
    e["sources"] = e["sources"] + EXTRA_SRC.get(e["id"], [])
    e["accessed"] = "2026-12-21"
    e["origin"] = "dec21_patch"
    e["note"] = NOTE.get(e["id"], "")
    d["edges"].append(e)
    # endpoints must carry the edge's maps, or the diagram filter hides them
    for k in ("source", "target"):
        add_maps(N[e[k]], e["maps"])

# recompute node source counts only for touched nodes
touched = set()
for e in d["edges"]:
    if e.get("origin") == "dec21_patch":
        touched |= {e["source"], e["target"]}
touched |= {"saifuddin_nasution"}
for nid in touched:
    es = [e for e in d["edges"] if nid in (e["source"], e["target"])]
    n = N[nid]
    n["n_sourced"] = sum(e["status"] == "sourced" for e in es)
    u = len(es) - n["n_sourced"]
    if u or "n_unverified" in n:
        n["n_unverified"] = u

# meta counts
c = d["meta"]["counts"]
c["nodes"] = len(d["nodes"]); c["edges"] = len(d["edges"])
c["edges_sourced"] = sum(e["status"] == "sourced" for e in d["edges"])
c["edges_unverified"] = c["edges"] - c["edges_sourced"]
c["by_type"] = dict(Counter(n["type"] for n in d["nodes"]))
c["edges_by_map"] = dict(Counter(m for e in d["edges"] for m in e["maps"]))
c["people"] = sum(1 for n in d["nodes"] if n["type"] in ("elite", "fundmgr", "royal", "judge"))
c["edges_dec21_patch_added"] = sum(1 for e in d["edges"] if e.get("origin") == "dec21_patch")
d["meta"]["updated"] = "2026-12-21"
json.dump(d, open(path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("\n".join(log))
