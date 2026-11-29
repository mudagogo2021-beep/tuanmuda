# Companion to v1–v3 (all kept).
# v4: Peninsular headline is a household-weighted average of the 13 implied
# state Malay medians (no published Peninsular Bumi/Malay median in HIES 2024).
# State boxes match the Chinese v3 style (STATE RMx,xxx + 1–2 district lines).
# Subtitle shortened so it no longer clips. East MY grey rule unchanged from v3.
import json, math, re, os, csv
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, PathPatch, Circle
from matplotlib.path import Path
from matplotlib import font_manager as fm
from matplotlib.colors import LinearSegmentedColormap
import matplotlib.patheffects as pe
import numpy as np, pandas as pd
from shapely.geometry import shape, box as sbox
from shapely.ops import unary_union

HERE=os.path.dirname(os.path.abspath(__file__)); DATA=os.path.join(HERE,"data"); CP="/workspace/chinese_pop"
YEAR=os.environ.get("HIES_YEAR","2024")
OUT=os.path.join(HERE,"my_malay_income_district_estimate_v4.png")

D_="/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/"
for f in ["SourceSerifPro-Regular.ttf","SourceSerifPro-Semibold.ttf","SourceSerifPro-Bold.ttf","SourceSerifPro-Black.ttf"]:
    try: fm.fontManager.addfont(D_+f)
    except Exception: print("font miss",f)
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
SERIF="Source Serif Pro"; SANS="DejaVu Sans"

NAVY="#0B2545"; BLUE="#1F6FB5"; BG="#EEF1F6"; INK="#17202E"; MUTED="#5A6270"; LINE="#D3D8E2"
DARK="#0B3D1E"; HANDLE="@youngsirmuda"
SEA="#E3EEF8"; IDN_C="#B4B2AA"; NEUT="#DAD9D4"
HATCH_EC="#9A9A9A"

# ------------------------------------------------------------------ data
hd=pd.read_parquet(f"{DATA}/hh_income_district.parquet"); hd=hd[hd.date.astype(str).str.startswith(YEAR)]
hs=pd.read_parquet(f"{DATA}/hh_income_state.parquet"); hs=hs[hs.date.astype(str).str.startswith(YEAR)]
hn=pd.read_parquet(f"{DATA}/hh_income.parquet"); hn=hn[hn.date.astype(str).str.startswith(YEAR)]
NAT=float(hn.income_median.iloc[0])
NAT_BUMI=6559  # DOSM HIES 2024 Table 6.2: Bumiputera median, Malaysia (NOT a Malay figure)
STM={r.state:float(r.income_median) for r in hs.itertuples()}
DIST={r.district:float(r.income_median) for r in hd.itertuples()}
DSTATE={r.district:r.state for r in hd.itertuples()}
GEO2DATA={"Kulaijaya":"Kulai","Ledang":"Tangkak","Larut dan Matang":"Larut & Matang","Nabawan / Persiangan":"Nabawan","Seberang Perai Selatan":"S.P. Selatan","Seberang Perai Tengah":"S.P.Tengah",
          "Seberang Perai Utara":"S.P.Utara","Hulu Terengganu":"Hulu","Lubok Antu":"Lubok antu"}
STATE_AS_DIST={"Kuala Lumpur":"W.P. Kuala Lumpur","Labuan":"W.P. Labuan","Perlis":"Perlis","Putrajaya":"W.P. Putrajaya"}
def inc(geo):
    for k in (GEO2DATA.get(geo,geo), geo):
        if k in DIST: return DIST[k]
    low={k.lower():v for k,v in DIST.items()}
    for k in (GEO2DATA.get(geo,geo), geo):
        if k.lower() in low: return low[k.lower()]
    if geo in STATE_AS_DIST: return DIST.get(STATE_AS_DIST[geo], STM.get(STATE_AS_DIST[geo]))
    return None
STATE_NAME={"Penang":"Pulau Pinang","Malacca":"Melaka","Kuala Lumpur":"W.P. Kuala Lumpur","Putrajaya":"W.P. Putrajaya","Labuan":"W.P. Labuan"}
def st(n): return STM[STATE_NAME.get(n,n)]

bnm_sgd=json.load(open(f"{DATA}/bnm_sgd.json"))["data"]["rate"]; FX_SGD=bnm_sgd["middle_rate"]; FX_DATE=bnm_sgd["date"]
FX_BND=json.load(open(f"{DATA}/bnm_bnd.json"))["data"]["rate"]["middle_rate"]

sgrows=json.load(open(f"{DATA}/sg_C020145.json"))["Data"]["row"]
def band_bounds(k):
    nums=[int(x.replace(",","")) for x in re.findall(r"[\d,]+",k)]
    if k.startswith("Below"): return (0,nums[0]-1)
    if "Over" in k: return (nums[0],None)
    return (nums[0],nums[1])
SGB={}
for r in sgrows:
    c={x["key"]:x["value"] for x in r["columns"]}
    bands=[(k,int(v) if v.strip().isdigit() else 0) for k,v in c.items() if k not in ("Total","No Employed Person")]
    tot=sum(v for _,v in bands); acc=0
    for k,v in bands:
        acc+=v
        if acc>=tot/2: SGB[r["rowText"].strip().upper()]=(band_bounds(k),tot); break
SG_ALL=SGB.pop("TOTAL"); SG_OTHERS=SGB.pop("OTHERS",None)
def sgmid_rm(b): lo,hi=b; return (lo+hi+1)/2*FX_SGD
def kfmt(v): return f"{v/1000:.1f}K"
def sgband_txt(b): lo,hi=b; return f"S${lo/1000:g}–{(hi+1)/1000:g}K"
def sgband_rm(b): lo,hi=b; return f"≈RM{lo*FX_SGD/1000:.0f}–{(hi+1)*FX_SGD/1000:.0f}K"
SG_KHIT_MARKET=12446

BRN={"Brunei-Muara":5491,"Tutong":4708,"Belait":3499,"Temburong":3380}; BRN_NAT=5089

# ---------- MODEL (NOT a DOSM figure)
# DOSM HIES 2024 publishes Bumiputera, not Malay. Decomposition on the Peninsula:
#   Bumi ≈ m·Malay + (1−m)·OtherBumi   =>   Malay = [Bumi − (1−m)·Other] / m
# m = Malay share of Bumiputera citizens in that state (Census 2020), not a flat 90%.
# OtherBumi proxy = that state's rural all-household median (HIES 2024 T1.5).
#   KL & Putrajaya have no rural row: use rural Bumiputera, Malaysia RM4,567
#   (Bumiputera Statistics 2026, Chart A, from HIES 2024).
# This applies a linear mix to medians (an approximation; means would be fitter).
# Context: 12th Malaysia Plan reported Orang Asli absolute poverty at 33.6% in 2019,
# well above the rural rate, so the rural-median proxy likely overstates OtherBumi
# income and slightly understates the Malay figure, except in KL/Putrajaya where
# non-Malay Bumiputera are often not Orang Asli.
# Sabah, Sarawak, Labuan: use the published Bumiputera median (all, incl. Malay).
# Brunei: all-household median; no ethnic income split is published.
ce=pd.read_csv(f"{DATA}/chinese_income_by_state_2024.csv",dtype=str,keep_default_na=False).set_index("state")
def _n(x):
    try: return float(x)
    except: return None
BUM={k:_n(ce.loc[k,"bumiputera_median_2024"]) for k in ce.index}
BUMI_STATES={"Sabah","Sarawak","W.P. Labuan"}
# HIES 2024 state reports, Table 1.5, rural all-household median (2024)
RURAL={
    "Johor":6307,"Kedah":4001,"Kelantan":3662,"Melaka":5563,"Negeri Sembilan":4218,
    "Pahang":4490,"Pulau Pinang":6460,"Perak":4046,"Perlis":4700,"Selangor":7927,
    "Terengganu":6116,"W.P. Labuan":7573,"Sabah":3889,"Sarawak":4089,
}
RURAL_BUMI_MY=4567  # Bumiputera, rural, Malaysia, HIES 2024 (Bumiputera Statistics 2026 Chart A)
# DEPS Brunei Darussalam Key Indicators 2024: population by race, 2024
BN_MALAY_PCT=73.6   # 335,500 / 455,500
BN_CHINESE_PCT=9.6  # 43,800 / 455,500  — confirms Chinese well under 20%
# Census 2021 (DEPS, via UNdata): Malay 67.4%, Chinese 9.6%, Indigenous 1.6%, Other 21.4%
cz=pd.read_pickle(f"{CP}/dist2020.pkl").reset_index()
cz["cit"]=cz.bumi_malay+cz.bumi_other+cz.chinese+cz.indian+cz.other_citizen
cz["bumi"]=cz.bumi_malay+cz.bumi_other
CEN={r.district:(r.bumi_malay, r.bumi_malay/r.cit*100 if r.cit else None, r.state,
                 r.bumi_malay/r.bumi*100 if r.bumi else None, r.bumi) for r in cz.itertuples()}
_st=cz.groupby("state")[["bumi_malay","bumi"]].sum()
MY_OF_BUMI={i: float(_st.loc[i,"bumi_malay"]/_st.loc[i,"bumi"]*100) for i in _st.index}
PEN_STATES=[s for s in _st.index if s not in BUMI_STATES]
PEN_MY_OF_BUMI=float(_st.loc[PEN_STATES,"bumi_malay"].sum()/_st.loc[PEN_STATES,"bumi"].sum()*100)
CEN_ALIAS={"Kuala Lumpur":"W.P. Kuala Lumpur","Putrajaya":"W.P. Putrajaya","Labuan":"W.P. Labuan",
           "Kulaijaya":"Kulai","Larut dan Matang":"Larut Dan Matang","Nabawan / Persiangan":"Nabawan",
           "Ledang":"Tangkak"}
MINK=5.0
# Implied Malay median by Peninsular state
MALAY_EST={}; OTHER_USED={}; OTHER_SRC={}
for st_ in PEN_STATES:
    m=MY_OF_BUMI[st_]/100.0
    if st_ in RURAL:
        other=RURAL[st_]; src=f"state rural median, HIES 2024 T1.5"
    else:
        other=RURAL_BUMI_MY; src=f"rural Bumiputera, Malaysia RM{RURAL_BUMI_MY:,} (HIES 2024)"
    OTHER_USED[st_]=other; OTHER_SRC[st_]=src
    MALAY_EST[st_]=(BUM[st_]-(1-m)*other)/m
# No published Peninsular Bumiputera or Malay median in HIES 2024 (Tables 6.1–6.4
# are national ethnic figures; state T1.5 is by state; Bumiputera Statistics 2026
# has no Semenanjung Bumi median). Headline = household-weighted average of the
# 13 implied state Malay medians. Weights = HIES 2024 Table 6.1 household counts
# × Census 2020 Malay share of citizens in that state (estimate of Malay hh).
HH2024={
    "Johor":1038.0,"Kedah":552.1,"Kelantan":366.8,"Melaka":274.7,"Negeri Sembilan":322.8,
    "Pahang":396.5,"Pulau Pinang":491.8,"Perak":660.8,"Perlis":80.1,"Selangor":1857.5,
    "Terengganu":294.8,"Sabah":634.5,"Sarawak":612.3,"W.P. Kuala Lumpur":574.5,
    "W.P. Labuan":22.7,"W.P. Putrajaya":32.9,
}
_cit=cz.groupby("state")[["bumi_malay","cit"]].sum()
MALAY_CIT_SHARE={i: float(_cit.loc[i,"bumi_malay"]/_cit.loc[i,"cit"]) for i in _cit.index}
_wsum=_vsum=0.0
PEN_WEIGHTS={}
for st_ in PEN_STATES:
    w=HH2024[st_]*1000*MALAY_CIT_SHARE[st_]
    PEN_WEIGHTS[st_]=w
    _wsum+=w; _vsum+=w*MALAY_EST[st_]
PEN_MALAY=_vsum/_wsum
print("Peninsular household-weighted Malay median", round(PEN_MALAY), "weights", {k:round(v) for k,v in PEN_WEIGHTS.items()})

with open(os.path.join(HERE,"malay_income_state_decomposition_2024_v4.csv"),"w",newline="") as fh:
    w_=csv.writer(fh)
    w_.writerow(["state","malay_share_of_bumiputera_pct","bumi_median_2024","other_bumi_proxy","other_proxy_source",
                 "implied_malay_median","malay_minus_bumi","all_hh_median_2024","malay_to_all_ratio","kind"])
    for st_ in list(PEN_STATES)+sorted(BUMI_STATES):
        if st_ in BUMI_STATES:
            w_.writerow([st_,round(MY_OF_BUMI[st_],1),int(BUM[st_]),"","",
                         "","",int(STM[st_]),round(BUM[st_]/STM[st_],4),"Bumiputera (all, incl. Malay)"])
        else:
            w_.writerow([st_,round(MY_OF_BUMI[st_],1),int(BUM[st_]),int(OTHER_USED[st_]),OTHER_SRC[st_],
                         round(MALAY_EST[st_]),round(MALAY_EST[st_]-BUM[st_]),int(STM[st_]),
                         round(MALAY_EST[st_]/STM[st_],4),"implied Malay"])
def ratio(state):
    if state in BUMI_STATES: return BUM[state]/STM[state]
    if state in MALAY_EST: return MALAY_EST[state]/STM[state]
    return None
RATIO={k:ratio(k) for k in STM}
KIND={k:("bumi" if k in BUMI_STATES else "malay") for k in STM}
def cen(geo): return CEN.get(CEN_ALIAS.get(geo,geo))
def pop_count(geo):
    """Malay citizen count in thousands (Census 2020, dist2020.pkl bumi_malay).
    Same field and units as the 'where Malays live' map. Used everywhere,
    including Sabah, Sarawak and Labuan."""
    c=cen(geo)
    if c is None: return None
    return c[0]
def why_na(geo):
    c=cen(geo)
    if c is None: return "n/a"
    if pop_count(geo)<MINK: return "too few"
    if RATIO.get(c[2]) is None or inc(geo) is None: return "n/a"
    return None
def est(geo):
    c=cen(geo)
    if c is None or pop_count(geo)<MINK: return None
    v=inc(geo); r=RATIO.get(c[2])
    if v is None or r is None: return None
    return v*r
ESTROWS=[]
for g_ in json.load(open(f"{CP}/mys_adm2.geojson"))["features"]+[{"properties":{"shapeName":"Putrajaya"}}]:
    gn=g_["properties"]["shapeName"]; c=cen(gn)
    ESTROWS.append((gn,c[2] if c else "",c[0]*1000 if c else None,c[1] if c else None,
                    c[3] if c else None,c[4]*1000 if c else None,inc(gn),RATIO.get(c[2]) if c else None,
                    est(gn),why_na(gn),KIND.get(c[2]) if c else ""))
with open(os.path.join(HERE,"malay_income_district_estimate_2024_v4.csv"),"w",newline="") as fh:
    w_=csv.writer(fh); w_.writerow(["district_geo","state","malay_citizens_2020","malay_share_pct",
                                    "malay_of_bumiputera_pct","bumiputera_citizens_2020","all_hh_median_2024",
                                    "state_ratio","estimate_rm","note","kind"])
    for r_ in sorted(ESTROWS,key=lambda r:-(r[8] or 0)):
        if r_[8]:
            note="estimate (implied Malay ratio)" if r_[10]=="malay" else "estimate (Bumiputera ratio)"
        else:
            note=r_[9] or "n/a"
        w_.writerow([r_[0],r_[1],int(r_[2]) if r_[2] else "",round(r_[3],1) if r_[3] else "",
                     round(r_[4],1) if r_[4] else "",int(r_[5]) if r_[5] else "",
                     int(r_[6]) if r_[6] else "",round(r_[7],4) if r_[7] else "",
                     round(r_[8]) if r_[8] else "",note,r_[10]])
print("Malay estimates:", {k:round(v) for k,v in MALAY_EST.items()})

# ---------- SINGAPORE model (NOT a SingStat figure)
# est_pa = planning-area median band midpoint (GHS 2025 C020145, employed hh, income from work)
#          × [Malay median / all median] (GHS 2025 C020089, employed hh, income from work) × BNM SGD rate
sg89=json.load(open(f"{DATA}/sg_C020089.json"))["Data"]["row"]
def sg_med(colname):
    bands=[]
    for r in sg89:
        t=r["rowText"].strip()
        if t in ("Total","No Employed Person"): continue
        v=int({c["key"]:c["value"] for c in r["columns"]}[colname])
        n=[int(x.replace(",","")) for x in re.findall(r"[\d,]+",t)]
        lo,hi=(0,1000) if t.startswith("Below") else ((n[0],None) if "Over" in t else (n[0],n[1]+1))
        bands.append((lo,hi,v))
    tot=sum(b[2] for b in bands); acc=0
    for lo,hi,v in bands:
        if acc+v>=tot/2: return lo+(tot/2-acc)/v*(hi-lo)
        acc+=v
SG_MED={k:sg_med(k) for k in ("Total","Chinese","Malays","Indians")}
SG_RATIO=SG_MED["Malays"]/SG_MED["Total"]
SGCEN={}
for r_ in csv.DictReader(open(f"{CP}/sg/sg_csv.csv")):
    m_=re.match(r"^(.*?)\s*-\s*Total$",r_["Number"])
    if m_:
        my=int(r_["Malays_Total"]) if r_["Malays_Total"].isdigit() else 0
        tt=int(r_["Total_Total"]) if r_["Total_Total"].isdigit() else 0
        SGCEN[m_.group(1).strip().upper()]=(my,tt)
def sg_est(nm):
    c=SGCEN.get(nm,(0,0))
    if c[0]<MINK*1000: return None,"too few Malay"
    b=SGB.get(nm)
    if b is None: return None,"no SingStat figure"
    lo,hi=b[0]
    if hi is None: return None,"open band"
    sgd=(lo+hi+1)/2*SG_RATIO
    return sgd*FX_SGD,sgd
SGEST={}
for nm in sorted(SGCEN):
    v,x=sg_est(nm); SGEST[nm]=(v,x)
with open(os.path.join(HERE,"malay_income_singapore_estimate_2025_v4.csv"),"w",newline="") as fh:
    w_=csv.writer(fh); w_.writerow(["planning_area","malay_residents_2020","malay_share_pct","median_band_sgd_GHS2025","band_mid_sgd","sg_ratio","estimate_sgd","estimate_rm","note"])
    for nm,(v,x) in sorted(SGEST.items(),key=lambda kv:-(kv[1][0] or 0)):
        c=SGCEN[nm]; b=SGB.get(nm)
        w_.writerow([nm.title(),c[0],round(c[0]/c[1]*100,1) if c[1] else "",f"{b[0][0]}-{b[0][1]}" if b else "",(b[0][0]+b[0][1]+1)/2 if b and b[0][1] else "",round(SG_RATIO,4),round(x) if v else "",round(v) if v else "",""if v else x])
SG_MY_RM=SG_MED["Malays"]*FX_SGD
print("SG ratio",SG_RATIO,SG_MED)
print("Peninsular Malay share of Bumiputera",round(PEN_MY_OF_BUMI,1))
print("state Malay share of Bumiputera",{k:round(v,1) for k,v in MY_OF_BUMI.items()})

# colour scale
CM=LinearSegmentedColormap.from_list("inc",["#E8F6EC","#B7E0C2","#5CB574","#1B7F3B","#0F5A28","#0B3D1E"])
VMIN,VMAX=3000.0,15000.0
def col(v):
    if v is None or (isinstance(v,float) and math.isnan(v)): return NEUT
    return CM((min(max(v,VMIN),VMAX)-VMIN)/(VMAX-VMIN))
def rm(v): return f"RM{v:,.0f}"
def rat(v): return f"{v/NAT:.2f}×"
def dlab(geo, compact=False):
    v=est(geo); w=why_na(geo); c=cen(geo)
    if v is None:
        if w=="too few":
            return "too few Malay"
        return "n/a"
    if c and c[2] in BUMI_STATES:
        if compact:
            return f"≈{rm(round(v,-1))} · {c[3]:.0f}% My."
        return f"≈{rm(round(v,-1))} Bumi · {c[3]:.0f}% My."
    return f"≈{rm(round(v,-1))} · {c[1]:.0f}% My."

# ------------------------------------------------------------------ canvas
W,H=1080,2258
fig=plt.figure(figsize=(W/100,H/100),dpi=150); fig.patch.set_facecolor(BG)
ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(H,0); ax.axis("off")
def T(x,y,s,size,color=INK,w="normal",ha="center",fam=SERIF,va="center",**k):
    ax.text(x,y,s,fontsize=size,color=color,fontweight=w,ha=ha,va=va,fontfamily=fam,**k)
R_E=6371.0088
def mk(lonc,latc):
    lo0,la0=math.radians(lonc),math.radians(latc)
    def f(lo,la):
        lo,la=math.radians(lo),math.radians(la)
        k=math.sqrt(2/(1+math.sin(la0)*math.sin(la)+math.cos(la0)*math.cos(la)*math.cos(lo-lo0)))
        return R_E*k*math.cos(la)*math.sin(lo-lo0), R_E*k*(math.cos(la0)*math.sin(la)-math.sin(la0)*math.cos(la)*math.cos(lo-lo0))
    return f
laea=mk(109.5,3.5)
def polys(g): return g["coordinates"] if g["type"]=="MultiPolygon" else [g["coordinates"]]
def draw_poly_list(pl,Tf,color,ec="none",lw=0,z=2,clip=None,alpha=1,hatch=None):
    for poly in pl:
        v=[];c=[]
        for ring in poly:
            for i,(x,y) in enumerate(ring):
                v.append(Tf(x,y));c.append(Path.MOVETO if i==0 else Path.LINETO)
            c[-1]=Path.CLOSEPOLY
        p=PathPatch(Path(v,c),facecolor=color,edgecolor=ec,lw=lw,zorder=z,alpha=alpha,hatch=hatch); ax.add_patch(p)
        if clip is not None: p.set_clip_path(clip)
def lab(x,y,t,size=12,color=INK,weight="bold",ha="center",z=9,halo="white",fam=SANS,style="normal",ls=1.2):
    ax.text(x,y,t,fontsize=size,fontfamily=fam,fontweight=weight,color=color,ha=ha,va="center",zorder=z,fontstyle=style,linespacing=ls,
            path_effects=[pe.withStroke(linewidth=4.0,foreground=halo)] if halo else None)
def bar(x,y,km,s,label,z=8):
    L=km*s
    ax.plot([x,x+L],[y,y],color=INK,lw=3.5,solid_capstyle="butt",zorder=z)
    for xx in (x,x+L): ax.plot([xx,xx],[y-8,y+8],color=INK,lw=3.5,zorder=z)
    ax.text(x+L/2,y+22,label,fontsize=15,fontfamily=SANS,fontweight="bold",color=INK,ha="center",va="center",zorder=z)

adm1=json.load(open(f"{CP}/mys_adm1.geojson"))["features"]
adm2=json.load(open(f"{CP}/mys_adm2.geojson"))["features"]
sgg=json.load(open(f"{CP}/sgp_gb.geojson"))["features"][0]["geometry"]
brn=json.load(open(f"{DATA}/brn_adm1.geojson"))["features"]
BRUNEI=unary_union([shape(f["geometry"]) for f in brn]).__geo_interface__
SGA=json.load(open(f"{DATA}/sg_planning_areas_mp2019.geojson"))["features"]
IDNf=json.load(open(f"{CP}/idn_adm0.geojson"))["features"][0]["geometry"]

def fill_district(n):
    """Return (facecolor, hatch) for a Malaysia district.
    Fine diagonal hatch marks Bumiputera (all) in Sabah, Sarawak and Labuan,
    and only where the district has at least 5,000 Malay citizens."""
    v=est(n); w=why_na(n); c=cen(n)
    if v is not None:
        ht="////" if (c and c[2] in BUMI_STATES) else None
        return col(v), ht
    if w=="too few": return NEUT, None
    return NEUT, "////"

# ------------------------------------------------------------------ title
PY0=106; PY1=2222
ax.add_patch(Rectangle((0,0),W,92,color=NAVY))
T(W/2,34,"Where do Malay households earn the most?",30,"white","bold")
T(W/2,68,"MODELLED ESTIMATE  ·  Peninsula: Malay  ·  East MY: Bumi (5K+ Malays)  ·  grey <5K  ·  RM3K–15K+",10.2,"#FFD27A","bold",fam=SANS)
ax.add_patch(Rectangle((10,PY0-4),W-20,PY1-PY0+4,facecolor="white",edgecolor=LINE,lw=1.2))

# ------------------------------------------------------------------ main map
S=0.42; MX0=34; MAPTOP=PY0+150
allp=[]
for f in adm1:
    for poly in polys(f["geometry"]): allp+= [laea(*p) for p in poly[0]]
minx=min(p[0] for p in allp); maxy=max(p[1] for p in allp)
OX=MX0-minx*S; OY=MAPTOP+maxy*S
TM=lambda x,y:(OX+x*S, OY-y*S)
def P(lo,la): return TM(*laea(lo,la))
def proj_polys(g): return [[[laea(*p) for p in ring] for ring in poly] for poly in polys(g)]
for f in adm1: draw_poly_list(proj_polys(f["geometry"]),TM,NEUT,ec="white",lw=0.5,z=2)
for f in adm2:
    n=f["properties"]["shapeName"]; fc,ht=fill_district(n)
    draw_poly_list(proj_polys(f["geometry"]),TM,fc,ec="white",lw=0.35,z=3,hatch=ht)
# Putrajaya is ADM1 only
fc,ht=fill_district("Putrajaya")
for f in adm1:
    if f["properties"]["shapeName"]=="Putrajaya":
        draw_poly_list(proj_polys(f["geometry"]),TM,fc,ec="white",lw=0.35,z=3,hatch=ht)
for f in adm1: draw_poly_list(proj_polys(f["geometry"]),TM,"none",ec="#7A7F88",lw=0.6,z=4)
for f in brn:
    nm=f["properties"]["shapeName"]; vv=BRN.get(nm)
    fc=col(vv*FX_BND) if vv else NEUT
    draw_poly_list(proj_polys(f["geometry"]),TM,fc,ec="#ffffff",lw=0.6,z=4,hatch="....")
draw_poly_list(proj_polys(BRUNEI),TM,"none",ec="#333",lw=1.0,z=4)
draw_poly_list(proj_polys(sgg),TM,col(SG_MY_RM),ec="#888",lw=1.0,z=4)
sxp,syp=P(103.82,1.35)
ax.add_patch(Circle((sxp,syp),17,fill=False,ec="#888",lw=2,zorder=5))
lab(sxp-60,syp+4,f"SINGAPORE\n≈RM{SG_MY_RM/1000:.0f}K*",9,"#333",fam=SANS)
bar(MX0+720,MAPTOP+352,300,S,"300 km",z=8)
ax.text(MX0+720,MAPTOP+388,"same scale for whole map",fontsize=10,fontfamily=SANS,color=MUTED,ha="left",va="center")

def dd(n):
    v=est(n)
    if v: return f"≈{rm(round(v,-1))} est."
    return "too few" if why_na(n)=="too few" else "n/a"
def stl(n, short=False):
    """State figure only, Chinese-v3 style: 'RM4,920' or 'Bumi RM4,609'."""
    k=STATE_NAME.get(n,n)
    if k in BUMI_STATES:
        return f"Bumi {rm(BUM[k])}"
    return f"{rm(round(MALAY_EST[k],-1))}"
def dd(n, label=None):
    v=est(n)
    name=label if label is not None else n
    if v is None:
        return f"{name} too few Malay"
    return f"{name} ≈{rm(round(v,-1))} est."
# Chinese v3 style: STATE  RMx,xxx, then capital and (if different) top district.
# Perlis is a single-district state. Long names abbreviated so they fit the box.
CALL=[("Perlis",6.45,100.2,["PERLIS  "+stl("Perlis")]),
 ("Kedah",6.0,100.7,["KEDAH  "+stl("Kedah"), dd("Kota Setar"), dd("Kubang Pasu")]),
 ("Kelantan",5.35,102.0,["KELANTAN  "+stl("Kelantan"), dd("Kota Bharu"), dd("Pasir Puteh")]),
 ("Terengganu",4.9,103.0,["TERENGGANU  "+stl("Terengganu"), dd("Kuala Terengganu","K. Terengganu"), dd("Kemaman")]),
 ("Pahang",3.7,102.6,["PAHANG  "+stl("Pahang"), dd("Kuantan"), dd("Cameron Highlands","C. Highlands")]),
 ("Negeri Sembilan",2.75,102.2,["N. SEMBILAN  "+stl("Negeri Sembilan"), dd("Seremban"), dd("Port Dickson")]),
 ("Malacca",2.3,102.25,["MELAKA  "+stl("Malacca"), dd("Melaka Tengah"), dd("Jasin")]),
 ("Johor",2.0,103.1,["JOHOR  "+stl("Johor"), dd("Johor Bahru"), dd("Kulaijaya","Kulai")])]
CX0=MX0+214; CW=266; ycur=MAPTOP-8
for (nm,la,lo,lines) in CALL:
    h=8+13.5*len(lines)
    ax.add_patch(Rectangle((CX0,ycur),CW,h,facecolor="white",edgecolor=LINE,lw=1,zorder=6))
    ax.add_patch(Rectangle((CX0,ycur),8,h,facecolor=col(MALAY_EST.get(STATE_NAME.get(nm,nm))),zorder=7))
    for i,t in enumerate(lines):
        ax.text(CX0+14,ycur+11+13.5*i,t,fontsize=10.0 if i==0 else 8.9,fontfamily=SANS,fontweight="bold" if i==0 else "normal",color=INK if i==0 else "#3E4552",va="center",zorder=8)
    a2=P(lo,la)
    ax.plot([a2[0],CX0],[a2[1],ycur+h/2],color="#555",lw=0.9,zorder=5)
    ax.add_patch(Circle(a2,3,color="#333",zorder=6))
    ycur+=h+5

def bl(txt,dot,labpos,size=10,ha="center",color=INK):
    dx,dy=P(*dot); lx,ly=P(*labpos)
    ax.plot([dx,lx],[dy,ly],color="#555",lw=0.8,zorder=6); ax.add_patch(Circle((dx,dy),2.6,color="#333",zorder=7))
    lab(lx,ly,txt,size,color,fam=SANS,ls=1.1,z=9)
# East Malaysia: Bumiputera (all, incl. Malay), hatched so it is not read as Malay.
# City estimates for Kuching/Sibu/Miri live in the zoom panels so they do not
# collide with the Peninsula state boxes.
bl("SARAWAK: Bumiputera (all)\nMalays = 33% of Bumi",(111.5,2.5),(112.85,0.48),size=9,color="#3E4552")
bl(f"BRUNEI: all households\nMalays {BN_MALAY_PCT:.0f}% of pop. (DEPS 2024)\nChinese {BN_CHINESE_PCT:.1f}% · no income split",(114.75,4.75),(113.55,6.05),size=8.5,color="#3E4552")
bl("SABAH & LABUAN: Bumiputera (all)\nMalays = 10% of Sabah Bumi,\n32% of Labuan Bumi",(116.19,6.0),(114.45,7.22),size=9,color="#3E4552")
bl(f"Kota Kinabalu\n{dlab('Kota Kinabalu')}",(116.19,6.0),(120.05,6.55),size=9)
bl(f"Tawau\n{dlab('Tawau')}",(117.98,4.43),(120.05,4.25),size=9)

# ------------------------------------------------------------------ header cards
cy,ch=PY0+14,118
def bcard(x0,x1,color,l1,l2,l3,fs2=24):
    ax.add_patch(Rectangle((x0,cy),x1-x0,ch,facecolor="white",edgecolor=LINE,lw=1.2)); ax.add_patch(Rectangle((x0,cy),10,ch,color=color))
    ax.text(x0+24,cy+18,l1,fontsize=13.5,fontfamily=SERIF,fontweight="bold",color=INK,va="center")
    ax.text(x0+24,cy+48,l2,fontsize=fs2,fontfamily=SERIF,fontweight="bold",color=DARK,va="center")
    for i,t in enumerate(l3): ax.text(x0+24,cy+76+i*16,t,fontsize=10.0,fontfamily=SANS,color="#3E4552",va="center")
# A representative Peninsular headline: Selangor implied Malay (largest Malay population)
_PEN_HI=max(MALAY_EST, key=MALAY_EST.get)
bcard(20,560,col(PEN_MALAY),"PENINSULAR · estimated Malay",f"Peninsular Malaysia ≈ {rm(round(PEN_MALAY,-1))}",
      ["Household-weighted avg of 13 state Malay estimates.",
       "Weights: HIES 2024 households × Census 2020 Malay share.",
       f"No published Peninsular Malay figure. Top: Selangor ≈ {rm(round(MALAY_EST['Selangor'],-1))}."],fs2=16)
bcard(572,810,col(BUM["Sabah"]),"SABAH (incl. Labuan)",f"Bumi {rm(BUM['Sabah'])}",
      [dd("Labuan"),
       dd("Putatan"),
       "Shown where 5K+ Malays live."],fs2=18)
bcard(822,1060,col(BUM["Sarawak"]),"SARAWAK",f"Bumi {rm(BUM['Sarawak'])}",
      [dd("Bintulu"),
       dd("Kuching"),
       "Shown where 5K+ Malays live."],fs2=18)

def badge(n,x,y,r=11,z=13):
    ax.add_patch(Circle((x,y),r,facecolor=NAVY,edgecolor="white",lw=1.6,zorder=z))
    ax.text(x,y+0.5,str(n),fontsize=11,fontfamily=SANS,fontweight="bold",color="white",ha="center",va="center",zorder=z+1)
def pin(n,lon,lat,dx,dy):
    x,y=P(lon,lat); mx,my=x+dx,y+dy
    ax.plot([x,mx],[y,my],color=NAVY,lw=1.8,zorder=11); ax.add_patch(Circle((x,y),3.4,color=NAVY,zorder=12)); badge(n,mx,my)
pin(1,100.3,5.4,-30,-4); pin(2,101.08,4.6,-32,2); pin(3,101.7,3.12,-34,10); pin(4,103.82,1.35,6,38)
pin(5,110.30,1.43,22,14); pin(6,114.0,4.40,-8,-28); pin(7,116.19,6.0,22,-22)

# ------------------------------------------------------------------ zoom panels
def panel(n,x0,y0,w,h,title,state_line,clon,clat,labels,dots=(),brunei=False,note=None,extra=None):
    th=30; mh=h-th; my=y0+th; wkm=w/ZS; barkm=10
    ax.add_patch(Rectangle((x0,my),w,mh,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
    clip=Rectangle((x0,my),w,mh,transform=ax.transData)
    f=mk(clon,clat); zs=ZS; hkm=mh/zs
    Ti=lambda X,Y:(x0+w/2+X*zs, my+mh/2-Y*zs)
    PP=lambda lo,la: Ti(*f(lo,la))
    dlat=hkm/111.2/2; dlon=wkm/(111.3*math.cos(math.radians(clat)))/2
    bb=sbox(clon-dlon-.02,clat-dlat-.02,clon+dlon+.02,clat+dlat+.02)
    for poly in polys(IDNf):
        if shape({"type":"Polygon","coordinates":poly}).intersects(bb): draw_poly_list([[[f(*p) for p in ring] for ring in poly]],Ti,IDN_C,ec="#8E8C84",lw=0.5,z=3,clip=clip)
    for f2 in adm2:
        if shape(f2["geometry"]).intersects(bb):
            fc,ht=fill_district(f2["properties"]["shapeName"])
            draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(f2["geometry"])],Ti,fc,ec="white",lw=0.9,z=5,clip=clip,hatch=ht)
    for f1 in adm1:
        if f1["properties"]["shapeName"]=="Putrajaya" and shape(f1["geometry"]).intersects(bb):
            fc,ht=fill_district("Putrajaya")
            draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(f1["geometry"])],Ti,fc,ec="white",lw=0.9,z=6,clip=clip,hatch=ht)
    if brunei:
        for fb in brn:
            if shape(fb["geometry"]).intersects(bb):
                nm=fb["properties"]["shapeName"]; vv=BRN.get(nm)
                fc=col(vv*FX_BND) if vv else NEUT
                draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(fb["geometry"])],Ti,fc,ec="#ffffff",lw=1.0,z=6,clip=clip,hatch="....")
        draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(BRUNEI)],Ti,"none",ec="#222",lw=1.6,z=6,clip=clip)
    if extra: extra(PP,Ti,f,clip,x0,my,w,mh)
    ax.add_patch(Rectangle((x0,y0),w,th,color=NAVY,zorder=8))
    badge(n,x0+17,y0+th/2,r=11,z=9)
    ax.text(x0+36,y0+th/2,title,fontsize=min(14,14*(w-50)/(len(title)*11)),fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
    ax.text(x0+10,y0+th+30,state_line,fontsize=9.5,fontfamily=SANS,fontweight="bold",color=INK,va="center",ha="left",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
    for (lo,la,text,size) in labels:
        x,y=PP(lo,la); lab(x,y,text,size,INK,fam=SANS,ls=1.1,z=9)
    for (lo,la,tlo,tla) in dots:
        x,y=PP(lo,la); tx,ty=PP(tlo,tla); ax.plot([x,tx],[y,ty],color="#333",lw=1,zorder=8); ax.add_patch(Circle((x,y),2.6,color="#333",zorder=9))
    bx,by=x0+16,y0+h-18; L=barkm*zs
    ax.plot([bx,bx+L],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
    for xx in (bx,bx+L): ax.plot([xx,xx],[by-7,by+7],color=INK,lw=3.5,zorder=12)
    ax.text(bx+L+10,by,f"{barkm} km",fontsize=11,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
    ax.text(x0+10,y0+th+14,"ZOOM-IN · all panels same scale",fontsize=9.5,fontfamily=SANS,fontweight="bold",color=MUTED,ha="left",va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
    if note: ax.text(x0+w-8,y0+h-18,note,fontsize=8.5,fontfamily=SANS,color="#3E4552",ha="right",va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])

ZS=4.0
RA=PY0+556+100+12+22+58; PH=352; PW=510; XL,XR=20,550
panel(1,XL,RA,PW,PH,"Penang Island & George Town",f"STATE {stl('Penang', True)}",100.43,5.38,
  [(100.06,5.50,f"Timur Laut\n(George Town)\n{dlab('Timur Laut')}",10.5),(100.06,5.26,f"Barat Daya\n{dlab('Barat Daya')}",10),
   (100.72,5.58,f"Seberang Perai Utara\n{dlab('Seberang Perai Utara')}",10),(100.72,5.38,f"Seberang Perai Tengah\n{dlab('Seberang Perai Tengah')}",10),(100.72,5.19,f"Seberang Perai Selatan\n{dlab('Seberang Perai Selatan')}",10)],
  dots=[(100.30,5.43,100.14,5.49),(100.22,5.28,100.07,5.26),(100.50,5.52,100.54,5.57),(100.48,5.38,100.53,5.38),(100.48,5.19,100.53,5.19)])
panel(2,XR,RA,PW,PH,"Ipoh · Kinta district (Perak)",f"STATE {stl('Perak', True)}",101.15,4.45,
  [(101.17,4.53,f"Kinta (Ipoh)\n{dlab('Kinta')}",12),(101.17,4.33,f"Kampar\n{dlab('Kampar')}",10),(100.98,4.64,f"Kuala Kangsar\n{dlab('Kuala Kangsar')}",10),(101.40,4.19,f"Batang Padang\n{dlab('Batang Padang')}",9.5)])
RB=RA+PH+12

SGRP={}
def sg_extra(PP,Ti,f,clip,x0,my,w,mh):
    for ft in SGA:
        nm=ft["properties"]["PLN_AREA_N"]; v=SGEST.get(nm,(None,))[0]
        draw_poly_list([[[f(p[0],p[1]) for p in ring] for ring in poly] for poly in polys(ft["geometry"])],Ti,col(v),ec="white",lw=0.5,z=7,clip=clip)
        sh_=shape(ft["geometry"]); big=max(getattr(sh_,"geoms",[sh_]),key=lambda q:q.area); SGRP[nm]=big.representative_point()
    for nm,(lo,la) in SGLAB.items():
        rp=SGRP[nm]; x,y=PP(rp.x,rp.y); tx,ty=PP(lo,la)
        ax.plot([x,tx],[y,ty],color="#333",lw=1,zorder=8); ax.add_patch(Circle((x,y),2.6,color="#333",zorder=9))
def sgl(nm):
    v=SGEST[nm][0]; c=SGCEN[nm]
    return f"{nm.title()}\n≈RM{v/1000:.0f}K · {c[0]/c[1]*100:.0f}% My."
SGV=sorted([(v[0],k) for k,v in SGEST.items() if v[0]])
SG_HI=[k for _,k in SGV[::-1][:2]]; SG_LO=[k for _,k in SGV[:2]]
_lat={ft["properties"]["PLN_AREA_N"]:shape(ft["geometry"]).representative_point().y for ft in SGA}
SG_HI=sorted(SG_HI,key=lambda k:-_lat[k]); SG_LO=sorted(SG_LO,key=lambda k:-_lat[k])
SGLAB={SG_HI[0]:(103.50,1.40),SG_HI[1]:(103.50,1.25),SG_LO[0]:(104.13,1.47),SG_LO[1]:(104.13,1.22)}

RM_=RB+400+12
panel(3,XL,RB,PW,400,"Kuala Lumpur · Petaling Jaya · Damansara",f"SELANGOR {stl('Selangor')}  ·  KL {stl('Kuala Lumpur')}",101.60,3.13,
  [(101.95,3.36,f"Kuala Lumpur\n{dlab('Kuala Lumpur')}",10),(101.30,2.95,f"Petaling (PJ · Subang · Damansara)\n{dlab('Petaling')}",9),
   (101.20,3.21,f"Klang\n{dlab('Klang')}",9.5),(101.48,3.41,f"Gombak\n{dlab('Gombak')}",9),(102.04,3.10,f"Ulu Langat\n{dlab('Ulu Langat')}",9.5),
   (101.98,2.88,f"Putrajaya\n{dlab('Putrajaya')}",9),(101.48,2.80,f"Sepang\n{dlab('Sepang')}",9)],
  dots=[(101.69,3.15,101.86,3.33),(101.57,3.10,101.40,2.98),(101.62,3.30,101.50,3.39),(101.69,2.935,101.90,2.895),(101.70,2.76,101.56,2.79)],note="DOSM: district level only (no PJ split)")
panel(4,XR,RB,PW,400,"Singapore · planning areas (income from work)",f"JOHOR {stl('Johor')} · SG Malay ≈S${SG_MED['Malays']/1000:.1f}K ≈RM{SG_MY_RM/1000:.0f}K",103.82,1.33,
  [(103.88,1.60,f"Johor Bahru dist.\n{dlab('Johor Bahru')}",9),(104.04,1.03,"Batam, Riau Is.\n(Indonesia, not modelled)",8)]+
  [(lo,la,sgl(nm),8.5) for nm,(lo,la) in SGLAB.items()],note=f"SG: ×{SG_RATIO:.2f} Malay ratio · grey = < 5K Malay / no figure",extra=sg_extra)
panel(6,XL,RM_,736,580,"Miri & Brunei","SARAWAK "+stl('Sarawak'),114.61,4.465,
  [(114.00,4.32,f"Miri\n{dlab('Miri', True)}",10.5),(114.45,3.98,f"Marudi\n{dlab('Marudi', True)}",9),(115.17,4.28,f"Limbang\n{dlab('Limbang', True)}",9),
   (114.62,4.62,f"BRUNEI: all households\nMalays {BN_MALAY_PCT:.0f}% of pop.\nMuara ≈RM{BRN['Brunei-Muara']*FX_BND/1000:.0f}K",9.5)],
  brunei=True,note="Hatch: Bumi (5K+ Malay). Grey: <5K Malay. Dotted: Brunei all hh.")
panel(5,768,RM_,292,284,"Kuching & Samarahan","SARAWAK "+stl('Sarawak'),110.42,1.37,
  [(110.30,1.50,f"Kuching\n{dlab('Kuching', True)}",11),(110.28,1.28,f"Bau\n{dlab('Bau', True)}",9),(110.55,1.40,f"Samarahan\n{dlab('Samarahan', True)}",8.5),(110.56,1.18,f"Serian\n{dlab('Serian', True)}",9.5)],
  note="Grey: <5K Malay")
panel(7,768,RM_+296,292,284,"Kota Kinabalu & Penampang","SABAH "+stl('Sabah'),116.15,5.99,
  [(116.10,6.05,f"Kota Kinabalu\n{dlab('Kota Kinabalu', True)}",9),(116.22,5.82,f"Penampang\n{dlab('Penampang', True)}",9),(116.40,6.15,f"Tuaran\n≈{rm(round(est('Tuaran'),-1))}",8.5),(116.03,5.91,f"Papar\n{dlab('Papar', True)}",9)],
  note="Grey: <5K Malay")

# ------------------------------------------------------------------ legend + note
LY=PY0+556
gx0,gx1,gy=40,500,LY+34
grad=np.linspace(0,1,256).reshape(1,-1)
ax.imshow(grad,cmap=CM,extent=(gx0,gx1,gy+22,gy),aspect="auto",zorder=3); ax.set_xlim(0,W); ax.set_ylim(H,0)
ax.add_patch(Rectangle((gx0,gy),gx1-gx0,22,fill=False,ec=LINE,lw=1,zorder=4))
for v in (3000,6000,9000,12000,15000):
    xx=gx0+(gx1-gx0)*(v-VMIN)/(VMAX-VMIN)
    ax.plot([xx,xx],[gy+22,gy+30],color=INK,lw=1.2); T(xx,gy+44,f"RM{v//1000}K" if v<15000 else "RM15K+",12,INK,"normal",fam=SANS)
# Mark all-household and Bumiputera national medians — neither is a Malay figure
xn=gx0+(gx1-gx0)*(NAT_BUMI-VMIN)/(VMAX-VMIN)
ax.plot([xn,xn],[gy-4,gy+26],color="#1B7F3B",lw=2,zorder=5)
xo=gx0+(gx1-gx0)*(NAT-VMIN)/(VMAX-VMIN)
ax.plot([xo,xo],[gy-4,gy+26],color="#7A7F88",lw=1.2,zorder=5)
T(gx0,gy-28,"Estimated household median / month",11.5,INK,"bold",ha="left",fam=SANS)
T(gx0,gy-14,f"Marks: Bumiputera {rm(NAT_BUMI)} (not a Malay figure)  ·  all households {rm(int(NAT))}",8.0,MUTED,"normal",ha="left",fam=SANS)
ax.add_patch(Rectangle((gx0,gy+62),22,16,facecolor=NEUT,edgecolor=LINE,lw=1))
ax.text(gx0+28,gy+70,"grey = fewer than 5,000 Malay citizens (Census 2020), everywhere",fontsize=8.8,fontfamily=SANS,color=INK,va="center")
ax.add_patch(Rectangle((gx0,gy+84),22,16,facecolor="#5CB574",edgecolor="white",lw=1,hatch="////"))
ax.text(gx0+28,gy+92,"diagonal hatch = Bumiputera, not Malay (East MY, 5K+ Malays only)",fontsize=8.8,fontfamily=SANS,color=INK,va="center")
ax.add_patch(Rectangle((gx0,gy+104),22,16,facecolor="#1B7F3B",edgecolor="white",lw=1,hatch="...."))
ax.text(gx0+28,gy+112,"dotted = Brunei all households (Malays 74% of population)",fontsize=8.8,fontfamily=SANS,color=INK,va="center")
T(gx0,gy+128,"Zoom-ins ①–⑦: one scale, bar = 10 km (≈ 9× main map)",10.0,INK,"bold",ha="left",fam=SANS)
nb_x,nb_w=XR,PW
ax.add_patch(Rectangle((nb_x,LY-6),nb_w,190,facecolor="#FFF5D6",edgecolor="#E3B93A",lw=1.6))
for i,t in enumerate([
        "Peninsula, KL, Putrajaya: Malay = [Bumi − (1−m)×Other] / m.",
        "m = Malay share of Bumiputera citizens, by state (Census 2020),",
        "not a flat 90%. Other = state rural median (HIES 2024).",
        "KL & Putrajaya: rural Bumiputera, Malaysia RM4,567 (no rural row).",
        "Linear mix of medians is an approximation. 12MP: Orang Asli",
        "poverty was 33.6% in 2019, so the rural proxy may overstate Other.",
        "Then: district all-household median × (state Malay ÷ state all).",
        "East MY: published Bumi only where 5,000+ Malays live;",
        f"grey if fewer (Census 2020). Malays {MY_OF_BUMI['Sabah']:.1f}/{MY_OF_BUMI['Sarawak']:.1f}/{MY_OF_BUMI['W.P. Labuan']:.1f}% of Bumi.",
        f"*Singapore: PA band midpoint × {SG_RATIO:.2f} (Malay÷all, GHS 2025).",
        f"Brunei: all-hh median (Malays {BN_MALAY_PCT:.0f}%, Chinese {BN_CHINESE_PCT:.1f}%, DEPS 2024).",
        f"No ethnic split. BNM {FX_DATE}: S$1=RM{FX_SGD:.4f}, BND1=RM{FX_BND:.4f}.",
]):
    T(nb_x+12,LY+4+i*15.2,t,9.0,INK,"normal",ha="left",fam=SANS)

ax.add_patch(Rectangle((0,2214),W,44,color=NAVY))
T(16,2229,"MODELLED ESTIMATE, NOT A DOSM FIGURE · DOSM HIES 2024 (district + state T1.5) · Census 2020 · 12MP (Orang Asli poverty 2019) · Bumiputera Statistics 2026",7.2,"#FFD27A",ha="left",fam=SANS)
T(16,2245,"SingStat GHS 2025 · BNM FX · DEPS HES 2023/24 & Key Indicators 2024 · Maps: geoBoundaries CC BY 3.0 IGO, URA MP2019, Natural Earth",7.2,"#FFD27A",ha="left",fam=SANS)
T(W-16,2237,HANDLE,13,"white","bold",ha="right",fam=SANS)
print("RM_ end",RM_+580)
print("modelled districts",sum(1 for r in ESTROWS if r[8]), "too few",sum(1 for r in ESTROWS if r[9]=="too few"), "n/a",sum(1 for r in ESTROWS if r[9]=="n/a"),
      "malay",sum(1 for r in ESTROWS if r[8] and r[10]=="malay"), "bumi",sum(1 for r in ESTROWS if r[8] and r[10]=="bumi"))
east=[r for r in ESTROWS if r[1] in BUMI_STATES]
print("East MY districts",len(east),
      "coloured",sum(1 for r in east if r[8]),
      "grey <5k Malay",sum(1 for r in east if r[9]=="too few"),
      "n/a",sum(1 for r in east if r[9]=="n/a"))
for r in sorted([r for r in east if r[8]], key=lambda r:(r[1],-(r[8] or 0))):
    print(f"  COLOURED {r[1]:12} {r[0]:20} Malay {int(r[2]):6d}  est RM{r[8]:,.0f}")
fig.savefig(OUT,dpi=200,facecolor=BG)
fig.savefig(OUT.replace(".png","_preview.png"),dpi=100,facecolor=BG)
print("saved",OUT)
print("preview",OUT.replace(".png","_preview.png"))
