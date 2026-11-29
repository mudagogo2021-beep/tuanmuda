# Companion to "Where the Chinese Population Lives" (chinese_pop/build_map_portrait_v3.py)
# Median monthly household income by district — Malaysia (DOSM HIES), Singapore (SingStat GHS 2025), Brunei (DEPS HES 2023/24)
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
OUT=os.path.join(HERE,"my_chinese_income_district_estimate_v3.png")

D_="/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/"
for f in ["SourceSerifPro-Regular.ttf","SourceSerifPro-Semibold.ttf","SourceSerifPro-Bold.ttf","SourceSerifPro-Black.ttf"]:
    try: fm.fontManager.addfont(D_+f)
    except Exception: print("font miss",f)
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
SERIF="Source Serif Pro"; SANS="DejaVu Sans"

NAVY="#0B2545"; BLUE="#1F6FB5"; BG="#EEF1F6"; INK="#17202E"; MUTED="#5A6270"; LINE="#D3D8E2"
DARK="#6B0F16"; HANDLE="@youngsirmuda"
SEA="#E3EEF8"; IDN_C="#B4B2AA"; NEUT="#DAD9D4"

# ------------------------------------------------------------------ data
hd=pd.read_parquet(f"{DATA}/hh_income_district.parquet"); hd=hd[hd.date.astype(str).str.startswith(YEAR)]
hs=pd.read_parquet(f"{DATA}/hh_income_state.parquet"); hs=hs[hs.date.astype(str).str.startswith(YEAR)]
hn=pd.read_parquet(f"{DATA}/hh_income.parquet"); hn=hn[hn.date.astype(str).str.startswith(YEAR)]
NAT=float(hn.income_median.iloc[0])
STM={r.state:float(r.income_median) for r in hs.itertuples()}
DIST={r.district:float(r.income_median) for r in hd.itertuples()}
DSTATE={r.district:r.state for r in hd.itertuples()}
# geoBoundaries ADM2 name -> DOSM name (or state-table key for single-district states / federal territories)
GEO2DATA={"Kulaijaya":"Kulai","Ledang":"Tangkak","Larut dan Matang":"Larut & Matang","Lubok Antu":"Lubok antu",
          "Nabawan / Persiangan":"Nabawan","Seberang Perai Selatan":"S.P. Selatan","Seberang Perai Tengah":"S.P.Tengah",
          "Seberang Perai Utara":"S.P.Utara","Hulu Terengganu":"Hulu"}
STATE_AS_DIST={"Kuala Lumpur":"W.P. Kuala Lumpur","Labuan":"W.P. Labuan","Perlis":"Perlis","Putrajaya":"W.P. Putrajaya"}
def inc(geo):
    # DOSM spellings differ between releases (2022 uses full names, 2024 abbreviations) -> try both
    for k in (GEO2DATA.get(geo,geo), geo):
        if k in DIST: return DIST[k]
    if geo in STATE_AS_DIST: return DIST.get(STATE_AS_DIST[geo], STM.get(STATE_AS_DIST[geo]))
    return None
STATE_NAME={"Penang":"Pulau Pinang","Malacca":"Melaka","Kuala Lumpur":"W.P. Kuala Lumpur","Putrajaya":"W.P. Putrajaya","Labuan":"W.P. Labuan"}
def st(n): return STM[STATE_NAME.get(n,n)]

bnm_sgd=json.load(open(f"{DATA}/bnm_sgd.json"))["data"]["rate"]; FX_SGD=bnm_sgd["middle_rate"]; FX_DATE=bnm_sgd["date"]
FX_BND=json.load(open(f"{DATA}/bnm_bnd.json"))["data"]["rate"]["middle_rate"]

# Singapore GHS 2025 (table C020145): median band among households with >=1 employed person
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
SG_KHIT_MARKET=12446  # KHIT 2025 press release (9 Feb 2026): median monthly household market income, all resident households

BRN={"Brunei-Muara":5491,"Tutong":4708,"Belait":3499,"Temburong":3380}; BRN_NAT=5089  # DEPS HES 2023/24 summary report

# ---------- MODEL: Chinese household income estimate per district (NOT a DOSM figure)
# est_d = district all-household median (HIES 2024) x [state Chinese median / state all-household median] (HIES 2024 state reports, Table 1.5)
ce=pd.read_csv(f"{DATA}/chinese_income_by_state_2024.csv",dtype=str,keep_default_na=False).set_index("state")
def _n(x):
    try: return float(x)
    except: return None
CHS={k:_n(ce.loc[k,"chinese_median_2024"]) for k in ce.index}
NBS={k:_n(ce.loc[k,"non_bumiputera_median_2024"]) for k in ce.index}
NAT_CH=8886
PROXY={}
def ratio(state):
    if CHS.get(state): return CHS[state]/STM[state]
    if NBS.get(state): PROXY[state]=True; return NBS[state]/STM[state]   # Sabah/Sarawak: Non-Bumiputera ratio (proxy)
    return None
RATIO={k:ratio(k) for k in STM}
cz=pd.read_pickle(f"{CP}/dist2020.pkl").reset_index()
cz["cit"]=cz.bumi_malay+cz.bumi_other+cz.chinese+cz.indian+cz.other_citizen
CEN={r.district:(r.chinese,r.chinese/r.cit*100,r.state) for r in cz.itertuples()}
CEN_ALIAS={"Kuala Lumpur":"W.P. Kuala Lumpur","Putrajaya":"W.P. Putrajaya","Labuan":"W.P. Labuan","Kulaijaya":"Kulai","Larut dan Matang":"Larut Dan Matang","Nabawan / Persiangan":"Nabawan"}
MINK=5.0   # same rule as the Chinese population map: < 5K Chinese (citizens, Census 2020) -> grey
def cen(geo): return CEN.get(CEN_ALIAS.get(geo,geo))
def est(geo):
    c=cen(geo)
    if c is None or c[0]<MINK: return None
    v=inc(geo); r=RATIO.get(c[2])
    if v is None or r is None: return None
    return v*r
ESTROWS=[]
for g_ in json.load(open(f"{CP}/mys_adm2.geojson"))["features"]+[{"properties":{"shapeName":"Putrajaya"}}]:
    gn=g_["properties"]["shapeName"]; c=cen(gn)
    ESTROWS.append((gn,c[2] if c else "",c[0]*1000 if c else None,c[1] if c else None,inc(gn),RATIO.get(c[2]) if c else None,est(gn)))
with open(os.path.join(HERE,"chinese_income_district_estimate_2024.csv"),"w",newline="") as fh:
    w_=csv.writer(fh); w_.writerow(["district_geo","state","chinese_citizens_2020","chinese_share_pct","all_hh_median_2024","state_ratio","estimate_rm","proxy_ratio"])
    for r_ in sorted(ESTROWS,key=lambda r:-(r[6] or 0)):
        w_.writerow([r_[0],r_[1],int(r_[2]) if r_[2] else "",round(r_[3],1) if r_[3] else "",int(r_[4]) if r_[4] else "",round(r_[5],4) if r_[5] else "",round(r_[6]) if r_[6] else "too few / n/a",PROXY.get(r_[1],False)])

# ---------- v2: SINGAPORE model (NOT a SingStat figure)
# est_pa = planning-area median band midpoint (GHS 2025 C020145, employed hh, income from work)
#          x [Chinese median / all median] (GHS 2025 C020089, employed hh, income from work) x BNM SGD rate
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
SG_RATIO=SG_MED["Chinese"]/SG_MED["Total"]
SGCEN={}
for r_ in csv.DictReader(open(f"{CP}/sg/sg_csv.csv")):
    m_=re.match(r"^(.*?)\s*-\s*Total$",r_["Number"])
    if m_:
        ch=int(r_["Chinese_Total"]) if r_["Chinese_Total"].isdigit() else 0
        tt=int(r_["Total_Total"]) if r_["Total_Total"].isdigit() else 0
        SGCEN[m_.group(1).strip().upper()]=(ch,tt)
def sg_est(nm):
    c=SGCEN.get(nm,(0,0))
    if c[0]<MINK*1000: return None,"too few Chinese"
    b=SGB.get(nm)
    if b is None: return None,"no SingStat figure"
    lo,hi=b[0]
    if hi is None: return None,"open band"
    sgd=(lo+hi+1)/2*SG_RATIO
    return sgd*FX_SGD,sgd
SGEST={}
for nm in sorted(SGCEN):
    v,x=sg_est(nm); SGEST[nm]=(v,x)
with open(os.path.join(HERE,"chinese_income_singapore_estimate_2025_v2.csv"),"w",newline="") as fh:
    w_=csv.writer(fh); w_.writerow(["planning_area","chinese_residents_2020","chinese_share_pct","median_band_sgd_GHS2025","band_mid_sgd","sg_ratio","estimate_sgd","estimate_rm","note"])
    for nm,(v,x) in sorted(SGEST.items(),key=lambda kv:-(kv[1][0] or 0)):
        c=SGCEN[nm]; b=SGB.get(nm)
        w_.writerow([nm.title(),c[0],round(c[0]/c[1]*100,1) if c[1] else "",f"{b[0][0]}-{b[0][1]}" if b else "",(b[0][0]+b[0][1]+1)/2 if b and b[0][1] else "",round(SG_RATIO,4),round(x) if v else "",round(v) if v else "",""if v else x])
SG_CH_RM=SG_MED["Chinese"]*FX_SGD
print("SG ratio",SG_RATIO,SG_MED)

# colour scale: one linear scale for every panel
CM=LinearSegmentedColormap.from_list("inc",["#FDECEC","#F5C4C0","#E57A72","#C8102E","#8B0E22","#3A0610"])
VMIN,VMAX=3000.0,15000.0
def col(v):
    if v is None or (isinstance(v,float) and math.isnan(v)): return NEUT
    return CM((min(max(v,VMIN),VMAX)-VMIN)/(VMAX-VMIN))
def rm(v): return f"RM{v:,.0f}"
def rat(v): return f"{v/NAT:.2f}×"
def dlab(geo):
    v=est(geo); c=cen(geo)
    if v is None: return "too few Chinese" if c and c[0]<MINK else "n/a"
    return f"≈{rm(round(v,-1))} · {c[1]:.0f}% Ch."

# export tidy table
with open(os.path.join(HERE,f"district_income_{YEAR}.csv"),"w",newline="") as fh:
    w=csv.writer(fh); w.writerow(["country","state","district","median_monthly_hh_income_local","currency","rm_equiv","ratio_to_MY_national","source"])
    for r in hd.sort_values("income_median",ascending=False).itertuples():
        w.writerow(["Malaysia",r.state,r.district,int(r.income_median),"RM",int(r.income_median),round(r.income_median/NAT,3),f"DOSM HIES {YEAR} hh_income_district"])
    for s in ["Perlis","W.P. Kuala Lumpur","W.P. Labuan","W.P. Putrajaya"]:
        w.writerow(["Malaysia",s,s+" (state table)",int(STM[s]),"RM",int(STM[s]),round(STM[s]/NAT,3),f"DOSM HIES {YEAR} hh_income_state"])
    for k,v in BRN.items(): w.writerow(["Brunei","",k,v,"BND",round(v*FX_BND),round(v*FX_BND/NAT,3),"DEPS HES 2023/24 summary report"])
    for k,(b,t) in sorted(SGB.items()): w.writerow(["Singapore","",k.title(),sgband_txt(b),"SGD band (employed hh, income from work)",round(sgmid_rm(b)),round(sgmid_rm(b)/NAT,3),"SingStat GHS 2025 table C020145 (median band derived from distribution)"])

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
SG_MID=sgmid_rm(SG_ALL[0])

# ------------------------------------------------------------------ title
PY0=106; PY1=2222
ax.add_patch(Rectangle((0,0),W,92,color=NAVY))
T(W/2,34,"Where do Chinese Malaysians earn the most?",30,"white","bold")
T(W/2,68,"MODELLED ESTIMATE, NOT A DOSM FIGURE · Chinese household median by district · RM3K → RM15K+ · grey = < 5K Chinese",10.8,"#FFD27A","bold",fam=SANS)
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
MISSING=[]
for f in adm2:
    n=f["properties"]["shapeName"]; v=est(n)
    draw_poly_list(proj_polys(f["geometry"]),TM,col(v),ec="white",lw=0.35,z=3)
for f in adm1: draw_poly_list(proj_polys(f["geometry"]),TM,"none",ec="#7A7F88",lw=0.6,z=4)
for f in brn: draw_poly_list(proj_polys(f["geometry"]),TM,NEUT,ec="#9A9A9A",lw=0.6,z=4,hatch="////")
draw_poly_list(proj_polys(BRUNEI),TM,"none",ec="#333",lw=1.0,z=4)
draw_poly_list(proj_polys(sgg),TM,col(SG_CH_RM),ec="#888",lw=1.0,z=4)
print("geo districts with no figure:",MISSING)
sxp,syp=P(103.82,1.35)
ax.add_patch(Circle((sxp,syp),17,fill=False,ec="#888",lw=2,zorder=5))
lab(sxp-60,syp+4,f"SINGAPORE\n≈RM{SG_CH_RM/1000:.0f}K*",9,"#333",fam=SANS)
bar(MX0+720,MAPTOP+352,300,S,"300 km",z=8)
ax.text(MX0+720,MAPTOP+388,"same scale for whole map",fontsize=10,fontfamily=SANS,color=MUTED,ha="left",va="center")

def dd(n):
    v=est(n); return f"≈{rm(round(v,-1))} est." if v else "too few Chinese"
def stl(n):
    k=STATE_NAME.get(n,n); v=CHS.get(k)
    return f"{rm(v)}" if v else f"Non-Bumi {rm(NBS[k])} (proxy)"
CALL=[("Perlis",6.45,100.2,["PERLIS  "+stl("Perlis")]),
 ("Kedah",6.0,100.7,["KEDAH  "+stl("Kedah"),"Kota Setar "+dd("Kota Setar"),"Kuala Muda "+dd("Kuala Muda")]),
 ("Kelantan",5.35,102.0,["KELANTAN  "+stl("Kelantan"),"Kota Bharu "+dd("Kota Bharu")]),
 ("Terengganu",4.9,103.0,["TERENGGANU  "+stl("Terengganu"),"Kuala Terengganu "+dd("Kuala Terengganu")]),
 ("Pahang",3.7,102.6,["PAHANG  "+stl("Pahang"),"Kuantan "+dd("Kuantan")]),
 ("Negeri Sembilan",2.75,102.2,["NEGERI SEMBILAN  "+stl("Negeri Sembilan"),"Seremban "+dd("Seremban")]),
 ("Malacca",2.3,102.25,["MELAKA  "+stl("Malacca"),"Melaka Tengah "+dd("Melaka Tengah")]),
 ("Johor",2.0,103.1,["JOHOR  "+stl("Johor"),"Johor Bahru "+dd("Johor Bahru")])]
CX0=MX0+228; CW=236; ycur=MAPTOP-6
for (nm,la,lo,lines) in CALL:
    h=10+15*len(lines)
    ax.add_patch(Rectangle((CX0,ycur),CW,h,facecolor="white",edgecolor=LINE,lw=1,zorder=6))
    ax.add_patch(Rectangle((CX0,ycur),8,h,facecolor=col(CHS.get(STATE_NAME.get(nm,nm))),zorder=7))
    for i,t in enumerate(lines):
        ax.text(CX0+16,ycur+13+15*i,t,fontsize=10.2 if i==0 else 9.8,fontfamily=SANS,fontweight="bold" if i==0 else "normal",color=INK if i==0 else "#3E4552",va="center",zorder=8)
    a2=P(lo,la)
    ax.plot([a2[0],CX0],[a2[1],ycur+h/2],color="#555",lw=0.9,zorder=5)
    ax.add_patch(Circle(a2,3,color="#333",zorder=6))
    ycur+=h+7

def bl(txt,dot,labpos,size=10,ha="center",color=INK):
    dx,dy=P(*dot); lx,ly=P(*labpos)
    ax.plot([dx,lx],[dy,ly],color="#555",lw=0.8,zorder=6); ax.add_patch(Circle((dx,dy),2.6,color="#333",zorder=7))
    lab(lx,ly,txt,size,color,fam=SANS,ls=1.1,z=9)
bl(f"Kuching\n{dlab('Kuching')}",(110.30,1.43),(111.0,0.25))
bl(f"Sarikei\n{dlab('Sarikei')}",(111.42,2.08),(110.25,2.78))
bl(f"Sibu\n{dlab('Sibu')}",(111.87,2.30),(111.25,3.60))
bl(f"Bintulu\n{dlab('Bintulu')}",(113.26,3.31),(111.6,4.2))
bl(f"Miri\n{dlab('Miri')}",(114.0,4.40),(111.6,5.3))
bl("BRUNEI: n/a",(114.75,4.75),(113.9,5.78),size=9,color="#555")
bl(f"Kota Kinabalu\n{dlab('Kota Kinabalu')}",(116.19,6.0),(114.7,7.05))
bl(f"Penampang\n{dlab('Penampang')}",(116.2,5.86),(113.3,6.5),size=9.5)
bl(f"Sandakan\n{dlab('Sandakan')}",(117.9,5.8),(120.25,6.75))
bl(f"Lahad Datu\n{dlab('Lahad Datu')}",(118.4,5.0),(120.25,5.35))
bl(f"Tawau\n{dlab('Tawau')}",(117.98,4.43),(120.25,4.2))
bl("Interior Sabah (grey)\n< 5K Chinese residents",(117.0,6.5),(117.0,3.75),size=9,color="#4A4A4A")
bl(f"Kapit {dlab('Kapit')}\nBelaga: too few Chinese",(113.4,2.3),(114.4,1.25),size=9,color="#4A4A4A")

# ------------------------------------------------------------------ header cards
cy,ch=PY0+14,118
def bcard(x0,x1,color,l1,l2,l3,fs2=24):
    ax.add_patch(Rectangle((x0,cy),x1-x0,ch,facecolor="white",edgecolor=LINE,lw=1.2)); ax.add_patch(Rectangle((x0,cy),10,ch,color=color))
    ax.text(x0+24,cy+20,l1,fontsize=15,fontfamily=SERIF,fontweight="bold",color=INK,va="center")
    ax.text(x0+24,cy+52,l2,fontsize=fs2,fontfamily=SERIF,fontweight="bold",color=DARK,va="center")
    for i,t in enumerate(l3): ax.text(x0+24,cy+82+i*20,t,fontsize=11.0,fontfamily=SANS,color="#3E4552",va="center")
bcard(20,560,col(NAT_CH),"PENINSULAR · Chinese households",f"Malaysia: {rm(NAT_CH)} (DOSM)",
      ["district ≈ all-household median × state Chinese ÷ all",
       "boxes = DOSM state Chinese median · grey < 5K Chinese"],fs2=22)
bcard(572,810,col(NBS['Sabah']),"SABAH (incl. Labuan)",f"ratio {RATIO['Sabah']:.2f}×",[f"Non-Bumi {rm(NBS['Sabah'])}",f"÷ all {rm(STM['Sabah'])} (proxy)"],fs2=19)
bcard(822,1060,col(NBS['Sarawak']),"SARAWAK",f"ratio {RATIO['Sarawak']:.2f}×",[f"Non-Bumi {rm(NBS['Sarawak'])}",f"÷ all {rm(STM['Sarawak'])} (proxy)"],fs2=19)

def badge(n,x,y,r=11,z=13):
    ax.add_patch(Circle((x,y),r,facecolor=NAVY,edgecolor="white",lw=1.6,zorder=z))
    ax.text(x,y+0.5,str(n),fontsize=11,fontfamily=SANS,fontweight="bold",color="white",ha="center",va="center",zorder=z+1)
def pin(n,lon,lat,dx,dy):
    x,y=P(lon,lat); mx,my=x+dx,y+dy
    ax.plot([x,mx],[y,my],color=NAVY,lw=1.8,zorder=11); ax.add_patch(Circle((x,y),3.4,color=NAVY,zorder=12)); badge(n,mx,my)
pin(1,100.3,5.4,-30,-4); pin(2,101.08,4.6,-32,2); pin(3,101.7,3.12,-34,10); pin(4,103.82,1.35,6,38)
pin(5,110.30,1.43,-30,-6); pin(6,114.0,4.40,-8,-28); pin(7,116.19,6.0,22,-22)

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
            draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(f2["geometry"])],Ti,col(est(f2["properties"]["shapeName"])),ec="white",lw=0.9,z=5,clip=clip)
    for f1 in adm1:
        if f1["properties"]["shapeName"]=="Putrajaya" and shape(f1["geometry"]).intersects(bb):
            draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(f1["geometry"])],Ti,col(est("Putrajaya")),ec="white",lw=0.9,z=6,clip=clip)
    if brunei:
        for fb in brn:
            if shape(fb["geometry"]).intersects(bb):
                draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(fb["geometry"])],Ti,NEUT,ec="#9A9A9A",lw=1.0,z=6,clip=clip,hatch="////")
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
panel(1,XL,RA,PW,PH,"Penang Island & George Town",f"STATE {stl('Penang')}",100.43,5.38,
  [(100.06,5.50,f"Timur Laut\n(George Town)\n{dlab('Timur Laut')}",10.5),(100.06,5.26,f"Barat Daya\n{dlab('Barat Daya')}",10),
   (100.72,5.58,f"Seberang Perai Utara\n{dlab('Seberang Perai Utara')}",10),(100.72,5.38,f"Seberang Perai Tengah\n{dlab('Seberang Perai Tengah')}",10),(100.72,5.19,f"Seberang Perai Selatan\n{dlab('Seberang Perai Selatan')}",10)],
  dots=[(100.30,5.43,100.14,5.49),(100.22,5.28,100.07,5.26),(100.50,5.52,100.54,5.57),(100.48,5.38,100.53,5.38),(100.48,5.19,100.53,5.19)])
panel(2,XR,RA,PW,PH,"Ipoh · Kinta district (Perak)",f"STATE {stl('Perak')}",101.15,4.45,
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
    return f"{nm.title()}\n≈RM{v/1000:.0f}K · {c[0]/c[1]*100:.0f}% Ch."
SGV=sorted([(v[0],k) for k,v in SGEST.items() if v[0]])
SG_HI=[k for _,k in SGV[::-1][:2]]; SG_LO=[k for _,k in SGV[:2]]
_lat={ft["properties"]["PLN_AREA_N"]:shape(ft["geometry"]).representative_point().y for ft in SGA}
SG_HI=sorted(SG_HI,key=lambda k:-_lat[k]); SG_LO=sorted(SG_LO,key=lambda k:-_lat[k])
SGLAB={SG_HI[0]:(103.50,1.40),SG_HI[1]:(103.50,1.25),SG_LO[0]:(104.13,1.47),SG_LO[1]:(104.13,1.22)}

RM_=RB+400+12
panel(3,XL,RB,PW,400,"Kuala Lumpur · Petaling Jaya · Damansara",f"SELANGOR {stl('Selangor')}  ·  KL {stl('Kuala Lumpur')}",101.60,3.13,
  [(101.95,3.36,f"Kuala Lumpur\n{dlab('Kuala Lumpur')}",10),(101.30,2.95,f"Petaling (PJ · Subang · Damansara)\n{dlab('Petaling')}",9),
   (101.20,3.21,f"Klang\n{dlab('Klang')}",9.5),(101.55,3.43,f"Gombak\n{dlab('Gombak')}",9.5),(102.04,3.10,f"Ulu Langat\n{dlab('Ulu Langat')}",9.5),
   (101.98,2.88,f"Putrajaya\n{dlab('Putrajaya')}",9),(101.48,2.80,f"Sepang\n{dlab('Sepang')}",9)],
  dots=[(101.69,3.15,101.86,3.33),(101.57,3.10,101.40,2.98),(101.62,3.30,101.57,3.40),(101.69,2.935,101.90,2.895),(101.70,2.76,101.56,2.79)],note="DOSM: district level only (no PJ split)")
panel(4,XR,RB,PW,400,"Singapore · planning areas (income from work)",f"JOHOR {stl('Johor')} · SG Chinese ≈S${SG_MED['Chinese']/1000:.1f}K ≈RM{SG_CH_RM/1000:.0f}K",103.82,1.33,
  [(103.88,1.60,f"Johor Bahru dist.\n{dlab('Johor Bahru')}",9),(104.04,1.03,"Batam, Riau Is.\n(Indonesia, not modelled)",8)]+
  [(lo,la,sgl(nm),8.5) for nm,(lo,la) in SGLAB.items()],note="SG: ×1.04 Chinese ratio · grey = < 5K Chinese / no figure",extra=sg_extra)
panel(6,XL,RM_,736,580,"Miri & Brunei","SARAWAK "+stl('Sarawak'),114.61,4.465,
  [(114.00,4.32,f"Miri\n{dlab('Miri')}",10.5),(114.45,3.98,f"Marudi\n{dlab('Marudi')}",9),(115.17,4.28,f"Limbang\n{dlab('Limbang')}",9),   (114.62,4.62,"BRUNEI: n/a\nDEPS publishes no\nChinese income split",10)],
  brunei=True,note="Miri's inland part continues south of frame")
panel(5,768,RM_,292,284,"Kuching & Samarahan","SARAWAK "+stl('Sarawak'),110.42,1.37,
  [(110.30,1.50,f"Kuching\n{dlab('Kuching')}",11),(110.28,1.28,f"Bau\n{dlab('Bau')}",9),(110.55,1.40,f"Samarahan\n{dlab('Samarahan')}",8.5),(110.56,1.18,f"Serian\n{dlab('Serian')}",9.5)])
panel(7,768,RM_+296,292,284,"Kota Kinabalu & Penampang","SABAH "+stl('Sabah'),116.15,5.99,
  [(116.14,6.07,f"Kota Kinabalu\n{dlab('Kota Kinabalu')}",10),(116.22,5.82,f"Penampang\n{dlab('Penampang')}",9.5),(116.33,6.17,f"Tuaran\n{dlab('Tuaran')}",9),(116.03,5.91,f"Papar\n≈{rm(round(est('Papar'),-1))}",9)])

# ------------------------------------------------------------------ legend + note
LY=PY0+556
gx0,gx1,gy=40,500,LY+34
grad=np.linspace(0,1,256).reshape(1,-1)
ax.imshow(grad,cmap=CM,extent=(gx0,gx1,gy+22,gy),aspect="auto",zorder=3); ax.set_xlim(0,W); ax.set_ylim(H,0)
ax.add_patch(Rectangle((gx0,gy),gx1-gx0,22,fill=False,ec=LINE,lw=1,zorder=4))
for v in (3000,6000,9000,12000,15000):
    xx=gx0+(gx1-gx0)*(v-VMIN)/(VMAX-VMIN)
    ax.plot([xx,xx],[gy+22,gy+30],color=INK,lw=1.2); T(xx,gy+44,f"RM{v//1000}K" if v<15000 else "RM15K+",12,INK,"normal",fam=SANS)
xn=gx0+(gx1-gx0)*(NAT_CH-VMIN)/(VMAX-VMIN)
ax.plot([xn,xn],[gy-4,gy+26],color="#C8102E",lw=2,zorder=5); T(xn+4,gy-9,f"Chinese, Malaysia {rm(NAT_CH)}",9.5,"#C8102E","bold",ha="left",fam=SANS)
T(gx0,gy-28,"Estimated Chinese household median / month",12.5,INK,"bold",ha="left",fam=SANS)
ax.add_patch(Rectangle((gx0,gy+62),22,16,facecolor=NEUT,edgecolor=LINE,lw=1)); ax.text(gx0+30,gy+70,"grey = < 5K Chinese (Census 2020) · hatched = n/a",fontsize=10.5,fontfamily=SANS,color=INK,va="center")
T(gx0,gy+90,"Zoom-ins ①–⑦: one scale, bar = 10 km (≈ 9× main map)",10.5,INK,"bold",ha="left",fam=SANS)
nb_x,nb_w=XR,PW
ax.add_patch(Rectangle((nb_x,LY),nb_w,158,facecolor="#FFF5D6",edgecolor="#E3B93A",lw=1.6))
for i,t in enumerate(["Formula: district all-household median (HIES 2024)",
                      "× state Chinese median ÷ state all median (HIES 2024).",
                      "Assumes the Chinese gap is the same in every district",
                      "of a state. Sabah/Sarawak: Non-Bumiputera ratio.",
                      f"*Singapore: planning-area median band midpoint × {SG_RATIO:.2f}",
                      "(Chinese ÷ all, GHS 2025) · income from work, employed",
                      f"households · S$1 = RM{FX_SGD:.4f} (BNM {FX_DATE}).",
                      "Brunei: n/a, DEPS publishes no Chinese income split."]):
    T(nb_x+12,LY+14+i*18.2,t,10.2,INK,"normal",ha="left",fam=SANS)

ax.add_patch(Rectangle((0,2214),W,44,color=NAVY))
T(16,2229,"MODELLED ESTIMATE, NOT A DOSM FIGURE · Inputs: DOSM HIES 2024 (district + state reports T1.5), Census 2020",7.6,"#FFD27A",ha="left",fam=SANS)
T(16,2245,"SingStat GHS 2025 (C020089, C020145) & SG Census 2020 · BNM FX · DEPS HES 2023/24 · Maps: geoBoundaries, URA MP2019",7.6,"#FFD27A",ha="left",fam=SANS)
T(W-16,2237,HANDLE,13,"white","bold",ha="right",fam=SANS)
print("RM_ end",RM_+580)
fig.savefig(OUT,dpi=200,facecolor=BG)
fig.savefig(OUT.replace(".png","_preview.png"),dpi=100,facecolor=BG)
print("saved",OUT)
