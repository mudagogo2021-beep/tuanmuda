"""Round 3 (15 Dec 2026): merge public-record roles from v2_roles.json into the Elite Loop data.

Every fact in v2_roles.json was found by a web search on 15 Dec 2026 and kept only after the
source page was opened and the person, the institution and the role were seen together in
its text. Dates are given only where the source states them. Nothing here is from the diagrams.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

NEW_TYPES = {
  "parliament": ("Parliament · Dewan Rakyat", 0, "#ec4899", "round-rectangle"),
  "senate":     ("Senate · Dewan Negara", 0, "#f97316", "round-rectangle"),
  "gov":        ("Cabinet / state government", 0, "#84cc16", "rectangle"),
  "ec":         ("Election Commission (SPR)", 0, "#22d3ee", "vee"),
  "statefund":  ("State fund / state GLIC", 2, "#b45309", "hexagon"),
  "fundmgr":    ("Fund manager / fund CEO", 0, "#f0abfc", "ellipse"),
  "royal":      ("Royal", 0, "#eab308", "star"),
}
RETYPE = {"sarawak_swf": "statefund"}  # round-1 node that is a state fund
POLITICS_TYPES = {"parliament", "senate", "gov", "ec"}
BOARD_TYPES = {"glic", "statefund", "bank", "glc", "firm"}
PERSON_TYPES = {"elite", "fundmgr", "royal", "judge"}
KIND_LABEL = {"board": "Board / chair role", "exec": "Executive role", "politics": "Political office", "ec": "Election Commission role",
              "civil": "Civil-service role", "family": "Family relationship", "stake": "Reported business stake", "appoint": "Appointing authority"}

def merge(nodes, nmap, edges, TYPE_META, DIAGRAM):
    TYPE_META.update(NEW_TYPES)
    DIAGRAM["v2"] = "Round 3 · public-record roles (15 Dec 2026)"
    src = json.load(open(os.path.join(HERE, "v2_roles.json")))
    for nid, t in RETYPE.items():
        n = nmap[nid]; lab, tier, color, shape = TYPE_META[t]
        n.update(type=t, typeLabel=lab, tier=tier, color=color, shape=shape)
    for n in src["nodes"]:
        if n["id"] in nmap:
            raise SystemExit("duplicate node id " + n["id"])
        lab, tier, color, shape = TYPE_META[n["type"]]
        node = {"id": n["id"], "label": n["label"], "type": n["type"], "typeLabel": lab, "tier": tier, "color": color, "shape": shape,
                "maps": ["v2"], "diagrams": [DIAGRAM["v2"]], "bursa": [], "icij": []}
        nodes.append(node); nmap[n["id"]] = node
    seen = set()
    for i, f in enumerate(src["facts"]):
        key = (f["p"], f["i"], f["role"])
        if key in seen: continue
        seen.add(key)
        if not f["src"]: raise SystemExit("fact without source: %r" % (key,))
        for k in ("p", "i"):
            if f[k] not in nmap: raise SystemExit("unknown node " + f[k])
            if "v2" not in nmap[f[k]]["maps"]:
                nmap[f[k]]["maps"].append("v2"); nmap[f[k]]["diagrams"].append(DIAGRAM["v2"])
        dates = ""
        if f["start"] or f["end"]:
            dates = " (" + (f["start"] or "?") + " to " + (f["end"] or "date not stated") + ")"
        edges.append({"id": "r%d" % i, "source": f["p"], "target": f["i"], "directed": f["kind"] not in ("family",),
            "maps": ["v2"], "rel_diagram": "", "rel": f["role"], "kind": f["kind"], "kindLabel": KIND_LABEL[f["kind"]],
            "start": f["start"], "end": f["end"], "status": "sourced", "sources": f["src"], "accessed": src["accessed"],
            "note": "Public record found and read on " + src["accessed"] + ". Dates appear only where the source states them" + (dates and "; stated dates" + dates) + "."})
    # politics x boards flags for people, from sourced links only
    for n in nodes:
        if n["type"] not in PERSON_TYPES: continue
        pol, brd = [], []
        for e in edges:
            if e["status"] != "sourced" or n["id"] not in (e["source"], e["target"]): continue
            other = nmap[e["target"] if e["source"] == n["id"] else e["source"]]
            kind = e.get("kind")
            if kind in ("politics", "ec") or other["type"] in POLITICS_TYPES or other["id"] == "fm2" or (kind is None and other["type"] == "ministry" and "inister" in e["rel"]):
                pol.append(other["label"])
            elif other["type"] in BOARD_TYPES and kind not in ("family", "appoint"):
                brd.append(other["label"])
        n["politics"] = sorted(set(pol)); n["boards"] = sorted(set(brd))
        n["bridge"] = bool(pol and brd)
    return src
