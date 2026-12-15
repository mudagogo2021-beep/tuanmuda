"""Round 4 (15 Dec 2026): merge Tuan Muda's unified master (maps 4-6) into the Elite Loop data.

The master was produced outside this project and labelled most of its new links 'sourced'.
Every one of those labels was re-checked by opening the cited page (and searching when it failed).
Verdicts, corrections and the reasons are in v3_master_review.json. Nothing is taken on trust:
  confirmed  -> sourced, with the source that was read (sometimes a replacement source)
  corrected  -> sourced, with the wording/date/target changed to what the source says
  downgraded -> unverified ("From Tuan Muda's diagrams, unverified")
  dropped    -> left out (contradicted, or a by-name ICIJ person link)
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
import v2_merge

V3_TYPES = {
  "offshore":  ("Tier 7 · Offshore, shadow fleet & sanctioned", 7, "#ec4899", "star"),
  "sanctions": ("Sanctions authority (OFAC)", 7, "#f8fafc", "tag"),
}
DIAGRAMS = {"map4": "Diagram 4 · opposition & dynasty realignment (Dec 2026)",
            "map5": "Diagram 5 · tycoons, contractors & offshore SPVs",
            "map6": "Diagram 6 · Malacca & Johor shadow fleet / OFAC"}
WIKIDATA_BURSA = {"1619": "Q1155372", "5264": "Q6741177", "5819": "Q4383943", "3395": "Q4891936", "8877": "Q139387654", "1589": "Q139387791"}
KIND_EXTRA = {"sanction": "OFAC designation / OFAC statement", "codesignation": "Named in the same OFAC action", "namematch": "ICIJ name match (lead)", "lead": "Lead only"}

def merge(nodes, nmap, edges, TYPE_META, DIAGRAM, G):
    TYPE_META.update(V3_TYPES)
    DIAGRAM.update(DIAGRAMS)
    v2_merge.KIND_LABEL.update(KIND_EXTRA)
    M = json.load(open(os.path.join(HERE, "master_2026-12-15.json")))
    R = json.load(open(os.path.join(HERE, "v3_master_review.json")))
    fix = R["nodeFix"]; idmap = fix["idmap"]; drop = set(fix["drop"])
    mid = lambda i: idmap.get(i, i)
    for n in M["nodes"]:
        i = mid(n["id"])
        if n["id"] in drop and i == n["id"]: continue
        if i in nmap:
            for m in n["maps"]:
                if m in DIAGRAM and m not in nmap[i]["maps"]:
                    nmap[i]["maps"].append(m); nmap[i]["diagrams"].append(DIAGRAM[m])
            continue
        t = n["type"]; lab, tier, color, shape = TYPE_META[t]
        node = {"id": i, "label": fix["relabel"].get(i, n["label"]), "type": t, "typeLabel": lab, "tier": tier, "color": color, "shape": shape,
                "maps": list(n["maps"]), "diagrams": [DIAGRAM[m] for m in n["maps"]], "bursa": [], "icij": [], "origin": "master"}
        if i in fix["notes"]: node["note"] = fix["notes"][i]
        for b in n.get("bursa", []):
            q = WIKIDATA_BURSA.get(b["code"])
            if q:
                node["bursa"].append({"code": b["code"], "kind": "exact", "name": b.get("name", ""), "note": "Stock code checked against Wikidata P7288 (" + q + ") on 15 Dec 2026",
                                      "url": "https://www.bursamalaysia.com/trade/trading_resources/listing_directory/company-profile?stock_code=" + b["code"]})
        if i not in fix["stripIcij"]:
            for m in n.get("icij", []):
                if m["id"] in G:
                    g = G[m["id"]]
                    node["icij"].append({"id": m["id"], "kind": m["kind"], "note": "Organisation name match from the master file; checked to exist in the ICIJ graph", "label": g["label"], "group": g["group"]})
        nodes.append(node); nmap[i] = node
    for a in fix["add"]:
        lab, tier, color, shape = TYPE_META[a["type"]]
        node = {"id": a["id"], "label": a["label"], "type": a["type"], "typeLabel": lab, "tier": tier, "color": color, "shape": shape,
                "maps": a["maps"], "diagrams": [DIAGRAM[m] for m in a["maps"]], "bursa": [], "icij": [], "origin": "round4"}
        nodes.append(node); nmap[a["id"]] = node
    verd = {x["id"]: x for x in R["verdicts"]}
    ME = {e["id"]: e for e in M["edges"]}
    tally = {"confirmed": 0, "corrected": 0, "downgraded": 0, "dropped": 0}
    UNV = "From Tuan Muda's diagrams, unverified."
    for eid, e in ME.items():
        if int(eid[1:]) < 55: continue
        s, t = mid(e["source"]), mid(e["target"])
        x = verd.get(eid)
        base = {"id": eid, "directed": bool(e.get("directed", True)), "maps": e["maps"], "rel_diagram": e["rel"], "origin": "master"}
        if x is None:  # the master itself marked it unverified
            lead = "proximity" if ("co-location" in e["rel"] or "proximity" in e["rel"]) else ""
            rel = ("Lead only, not a documented relationship: " if lead else "") + e["rel"]
            edges.append(dict(base, source=s, target=t, rel=rel, kind="lead" if lead else "", lead=lead, status="unverified", sources=[],
                              review="master-unverified", note=UNV + (" Same building or nearby address only; this does not show any business relationship." if lead else "")))
            continue
        tally[x["verdict"]] += 1
        if x["verdict"] == "dropped": continue
        if x["verdict"] == "downgraded":
            edges.append(dict(base, source=s, target=t, rel=e["rel"], kind="", status="unverified", sources=[], review="downgraded",
                              note=UNV + " The master labelled this 'sourced', but the check on 15 Dec 2026 did not confirm it: " + x["log"]))
            continue
        s = mid(x.get("source", s)); t = mid(x.get("target", t))
        edges.append(dict(base, source=s, target=t, rel=x["rel"], kind=x.get("kind", ""), kindLabel=v2_merge.KIND_LABEL.get(x.get("kind", ""), ""),
                          start=x.get("start", ""), end=x.get("end", ""), lead=x.get("lead", ""), status="sourced", sources=x["src"], accessed=R["accessed"],
                          review=x["verdict"], note=("Master claim confirmed on " if x["verdict"] == "confirmed" else "Master claim corrected on ") + R["accessed"] + ". " + x["log"]))
    for x in R["extra"]:
        edges.append({"id": x["id"], "source": x["source"], "target": x["target"], "directed": True, "maps": x["maps"], "rel_diagram": "", "rel": x["rel"],
                      "kind": x["kind"], "kindLabel": v2_merge.KIND_LABEL.get(x["kind"], ""), "start": x.get("start", ""), "end": x.get("end", ""), "lead": "",
                      "status": "sourced", "sources": x["src"], "accessed": R["accessed"], "origin": "round4", "review": "added",
                      "note": "Added on " + R["accessed"] + " while checking the master; the source was read."})
    for n in nodes:  # keep a map 4-6 tag on an older node only if a kept link puts it there
        if n.get("origin") in ("master", "round4"): continue
        for m in ("map4", "map5", "map6"):
            if m in n["maps"] and not any(m in e["maps"] and n["id"] in (e["source"], e["target"]) for e in edges):
                n["maps"].remove(m); n["diagrams"].remove(DIAGRAM[m])
    for e in edges:
        for k in ("source", "target"):
            if e[k] not in nmap: raise SystemExit("unknown node " + e[k] + " in " + e["id"])
    v2_merge.PERSON_TYPES.add("elite")
    v2_merge.BOARD_TYPES.add("offshore")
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
    return tally
