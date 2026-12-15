"""Round 5 / v4 (15 Dec 2026): merge Tuan Muda's maps 9-10 file (parties, politicians, royal houses, state funds).

The file labelled all 75 of its edges 'sourced'. Each was re-checked by opening the cited page, and by web search where the page failed or
did not support the claim. Verdicts, corrections and reasons are in v4_master_review.json (logged in master-review-log.csv):
  confirmed  -> sourced, with the source that was read
  corrected  -> sourced, wording/date/target changed to what the source says
  downgraded -> unverified ("From Tuan Muda's diagrams, unverified")
  dropped    -> left out (contradicted or unsupported)
Existing v3 ids and evidence are kept; duplicates are merged and their sources added to the v3 edge.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
import v2_merge

V4_TYPES = {
  "party": ("Political party / coalition", 1, "#f43f5e", "diamond"),
  "royal": ("Malay Royal House", 0, "#eab308", "diamond"),
}
DIAGRAMS = {"map9": "Diagram 9 · parties, coalitions & ministers (Dec 2026)",
            "map10": "Diagram 10 · royal houses, state funds, Sabah & Sarawak"}
TRACKED = ("map4", "map9", "map10")

def set_type(n, t, TYPE_META):
    lab, tier, color, shape = TYPE_META[t]
    n.update({"type": t, "typeLabel": lab, "tier": tier, "color": color, "shape": shape})

def merge(nodes, nmap, edges, TYPE_META, DIAGRAM, G):
    TYPE_META.update(V4_TYPES)
    DIAGRAM.update(DIAGRAMS)
    v2_merge.POLITICS_TYPES.add("party")
    M = json.load(open(os.path.join(HERE, "master_9-10_2026-12-15.json")))
    R = json.load(open(os.path.join(HERE, "v4_master_review.json")))
    fix = R["nodeFix"]; idmap = fix["idmap"]
    mid = lambda i: idmap.get(i, i)
    for n in nodes:  # existing royal nodes take the new royal style
        if n["type"] == "royal": set_type(n, "royal", TYPE_META)
    new_ids = set()
    for n in M["new_nodes"]:
        i = mid(n["id"])
        if i in nmap:
            continue  # existing v3 node wins; its fields are never overwritten
        node = {"id": i, "label": n["label"], "type": n["type"], "maps": list(n["maps"]), "diagrams": [], "bursa": [], "icij": [], "origin": "master2"}
        set_type(node, n["type"], TYPE_META)
        nodes.append(node); nmap[i] = node; new_ids.add(i)
    for a in fix["add"]:
        node = {"id": a["id"], "label": a["label"], "type": a["type"], "maps": list(a["maps"]), "diagrams": [], "bursa": [], "icij": [], "origin": "v4", "note": a["note"]}
        set_type(node, a["type"], TYPE_META)
        nodes.append(node); nmap[a["id"]] = node; new_ids.add(a["id"])
    for i, t in fix["retype"].items():
        set_type(nmap[i], t, TYPE_META)
    for i, lab in fix["relabel"].items():
        if i in nmap: nmap[i]["label"] = lab
    for i, note in fix["notes"].items():
        if i in nmap: nmap[i]["note"] = note
    for i, b in fix["bursaAdd"].items():
        nmap[i]["bursa"] = [{"code": b["code"], "kind": "exact", "name": b["name"], "note": "Stock code checked against Wikidata P7288 (" + b["q"] + ") on 15 Dec 2026",
                             "url": "https://www.bursamalaysia.com/trade/trading_resources/listing_directory/company-profile?stock_code=" + b["code"]}]
    verd = {x["id"]: x for x in R["verdicts"]}
    UNV = "From Tuan Muda's diagrams, unverified."
    tally = {"confirmed": 0, "corrected": 0, "downgraded": 0, "dropped": 0, "merged_into_v3_edge": 0}
    existing = {}
    for e in edges:
        if e.get("kind") and e["status"] == "sourced": existing.setdefault((frozenset((e["source"], e["target"])), e["kind"]), e)
    merged_log = []
    for e in M["edges"]:
        eid = e["id"]; x = verd[eid]
        tally[x["verdict"]] += 1
        if x["verdict"] == "dropped": continue
        s, t = mid(e["source"]), mid(e["target"])
        base = {"id": eid, "directed": bool(e.get("directed", True)), "maps": e["maps"], "rel_diagram": e["rel"], "origin": "master2"}
        if x["verdict"] == "downgraded":
            edges.append(dict(base, source=s, target=t, rel=e["rel"], kind="", status="unverified", sources=[], review="downgraded",
                              note=UNV + " The file labelled this 'sourced', but the check on 15 Dec 2026 did not confirm it: " + x["log"]))
            continue
        s = mid(x.get("source", s)); t = mid(x.get("target", t))
        new = dict(base, source=s, target=t, rel=x["rel"], kind=x.get("kind", ""), kindLabel=v2_merge.KIND_LABEL.get(x.get("kind", ""), ""),
                   start=x.get("start", ""), end=x.get("end", ""), lead="", status="sourced", sources=x["src"], accessed=R["accessed"], review=x["verdict"],
                   note=("Claim confirmed on " if x["verdict"] == "confirmed" else "Claim corrected on ") + R["accessed"] + ". " + x["log"])
        key = (frozenset((s, t)), new["kind"])
        if new["kind"] and key in existing:
            old = existing[key]; have = {z["url"] for z in old["sources"]}
            old["sources"] = old["sources"] + [z for z in x["src"] if z["url"] not in have]
            old["note"] = (old.get("note", "") + " Maps 9-10 file edge " + eid + " (" + x["verdict"] + ") says the same; its sources were added on 15 Dec 2026.").strip()
            if "map9" not in old["maps"] and "map9" in e["maps"]: old["maps"] = old["maps"] + ["map9"]
            tally["merged_into_v3_edge"] += 1; merged_log.append({"id": eid, "into": old["id"]})
            continue
        edges.append(new)
    for x in R["extra"]:
        edges.append({"id": x["id"], "source": x["source"], "target": x["target"], "directed": True, "maps": x["maps"], "rel_diagram": "", "rel": x["rel"],
                      "kind": x["kind"], "kindLabel": v2_merge.KIND_LABEL.get(x["kind"], ""), "start": x.get("start", ""), "end": x.get("end", ""), "lead": "",
                      "status": "sourced", "sources": x["src"], "accessed": R["accessed"], "origin": "v4", "review": "added",
                      "note": "Added on " + R["accessed"] + " while checking the maps 9-10 file; the sources were read."})
    for e in edges:
        for k in ("source", "target"):
            if e[k] not in nmap: raise SystemExit("unknown node " + e[k] + " in " + e["id"])
    # drop new nodes that no kept link touches
    used = set()
    for e in edges: used.add(e["source"]); used.add(e["target"])
    orphans = [i for i in new_ids if i not in used]
    for i in orphans:
        nodes.remove(nmap[i]); del nmap[i]
    tally["orphan_nodes_dropped"] = len(orphans); tally["orphan_node_ids"] = sorted(orphans)
    # map tags for maps 4/9/10 come from the links that were kept
    kept = {}
    for e in edges:
        if e.get("origin") not in ("master2", "v4"): continue
        for m in e["maps"]:
            if m in TRACKED:
                kept.setdefault(e["source"], set()).add(m); kept.setdefault(e["target"], set()).add(m)
    for n in nodes:
        k = kept.get(n["id"], set())
        if n.get("origin") in ("master2", "v4"):
            n["maps"] = [m for m in n["maps"] if m not in TRACKED] + sorted(k)
        else:
            for m in sorted(k):
                if m not in n["maps"]: n["maps"].append(m)
        n["diagrams"] = [DIAGRAM[m] for m in n["maps"]]
    v2_merge.PERSON_TYPES.add("elite")
    for n in nodes:  # recompute politics x boards flags
        if n["type"] not in v2_merge.PERSON_TYPES: continue
        pol, brd = [], []
        for e in edges:
            if e["status"] != "sourced" or n["id"] not in (e["source"], e["target"]): continue
            other = nmap[e["target"] if e["source"] == n["id"] else e["source"]]
            kind = e.get("kind")
            if kind in ("politics", "ec") or other["type"] in v2_merge.POLITICS_TYPES or other["id"] == "fm2" or (not kind and other["type"] == "ministry" and "inister" in e["rel"]):
                pol.append(other["label"])
            elif other["type"] in v2_merge.BOARD_TYPES and kind not in ("family", "appoint", "namematch", "codesignation"):
                brd.append(other["label"])
        n["politics"] = sorted(set(pol)); n["boards"] = sorted(set(brd)); n["bridge"] = bool(pol and brd)
    tally["merged_log"] = merged_log
    return tally
