import json, math, textwrap, re
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, PathPatch, Wedge
from matplotlib.path import Path
from matplotlib import font_manager as fm

D="/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/"
for f in ["SourceSerifPro-Regular.ttf","SourceSerifPro-Semibold.ttf","SourceSerifPro-Bold.ttf","SourceSerifPro-Black.ttf"]:
    try: fm.fontManager.addfont(D+f)
    except Exception as e: print("font miss",f)
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
SERIF="Source Serif Pro"; SANS="DejaVu Sans"

NAVY="#0B2545"; RED="#C62828"; BLUE="#1F6FB5"; BG="#EEF1F6"; PANEL="#F8F9FC"
GREY="#D9DADC"; INK="#17202E"; MUTED="#5A6270"; HDRROW="#E6EAF2"; LINE="#D3D8E2"
HANDLE="@youngsirmuda"

MY=[(1911,693228,"P",""),(1921,855863,"P",""),(1931,1284888,"P",""),(1947,1884534,"P",""),
    (1957,2333756,"P",""),(1970,3555879,"M","†"),(2020,6892367,"M","")]
SG=[(1819,"~30","†"),(1824,"3,317",""),(1840,"17,704","†"),(1860,"50,043","†"),(1891,"121,900","†"),
    (1911,"219,577","†"),(1921,"315,151","†"),(1931,"418,640",""),(1947,"729,473","†"),
    (1957,"1,090,596",""),(1970,"1,580,906","†"),(2020,"3,006,769","")]

W,H=1080,2200
fig=plt.figure(figsize=(W/100,H/100),dpi=150); fig.patch.set_facecolor(BG)
ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(H,0); ax.axis("off")

def geom_patches(geom,box,color):
    polys=geom["coordinates"] if geom["type"]=="MultiPolygon" else [geom["coordinates"]]
    pts=[p for poly in polys for p in poly[0]]
    lons=[p[0] for p in pts]; lats=[p[1] for p in pts]
    k=math.cos(math.radians(sum(lats)/len(lats)))
    x0,x1,y0,y1=min(lons),max(lons),min(lats),max(lats)
    w=(x1-x0)*k; h=y1-y0
    bx0,by0,bx1,by1=box
    s=min((bx1-bx0)/w,(by1-by0)/h)
    ox=bx0+((bx1-bx0)-w*s)/2; oy=by0+((by1-by0)-h*s)/2
    out=[]
    for poly in polys:
        verts=[];codes=[]
        for ring in poly:
            for i,(lo,la) in enumerate(ring):
                verts.append((ox+(lo-x0)*k*s, oy+(y1-la)*s)); codes.append(Path.MOVETO if i==0 else Path.LINETO)
            codes[-1]=Path.CLOSEPOLY
        out.append(PathPatch(Path(verts,codes),facecolor=color,edgecolor=color,lw=0.4))
    return out

shapes=json.load(open("shapes.json"))
sg=json.load(open("sgp_gb.geojson"))["features"][0]["geometry"]

def T(x,y,s,size,color=INK,w="normal",ha="center",fam=SERIF,va="center",**k):
    ax.text(x,y,s,fontsize=size,color=color,fontweight=w,ha=ha,va=va,fontfamily=fam,**k)

def hdr(x0,x1,y0,y1,title,fs=27):
    ax.add_patch(Rectangle((x0,y0),x1-x0,y1-y0,color=NAVY))
    T((x0+x1)/2,(y0+y1)/2+1,title,fs,"white","bold")

import numpy as np, matplotlib.patheffects as pe
from matplotlib.patches import Circle
from matplotlib.colors import LinearSegmentedColormap
import pandas as pd
from shapely.geometry import shape, box as sbox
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
def draw_poly_list(pl,Tf,color,ec="none",lw=0,z=2,clip=None,alpha=1):
    for poly in pl:
        v=[];c=[]
        for ring in poly:
            for i,(x,y) in enumerate(ring):
                v.append(Tf(x,y));c.append(Path.MOVETO if i==0 else Path.LINETO)
            c[-1]=Path.CLOSEPOLY
        p=PathPatch(Path(v,c),facecolor=color,edgecolor=ec,lw=lw,zorder=z,alpha=alpha); ax.add_patch(p)
        if clip is not None: p.set_clip_path(clip)
def lab(x,y,t,size=12,color=INK,weight="bold",ha="center",z=9,halo="white",fam=SANS,style="normal",ls=1.2):
    ax.text(x,y,t,fontsize=size,fontfamily=fam,fontweight=weight,color=color,ha=ha,va="center",zorder=z,fontstyle=style,linespacing=ls,
            path_effects=[pe.withStroke(linewidth=3.6,foreground=halo)] if halo else None)
def bar(x,y,km,s,label,z=8):
    L=km*s
    ax.plot([x,x+L],[y,y],color=INK,lw=3.5,solid_capstyle="butt",zorder=z)
    for xx in (x,x+L): ax.plot([xx,xx],[y-8,y+8],color=INK,lw=3.5,zorder=z)
    ax.text(x+L/2,y+22,label,fontsize=15,fontfamily=SANS,fontweight="bold",color=INK,ha="center",va="center",zorder=z)
SEA="#E3EEF8"; IDN_C="#B4B2AA"; DARKRED="#8E1010"; DARKBLUE="#0F3F73"
CM=LinearSegmentedColormap.from_list("cn",["#FFF4EF","#FBCDBD","#F59A80","#E8573F","#D40000"])
VMAX=75.0
col=lambda v: CM(min(max(v,0),VMAX)/VMAX)

dist=pd.read_pickle("dist2020.pkl").reset_index()
dist["cit"]=dist.bumi_malay+dist.bumi_other+dist.chinese+dist.indian+dist.other_citizen
dist["share"]=dist.chinese/dist.cit*100
D={r.district:(r.chinese,r.share) for r in dist.itertuples()}
ALIAS={"Kuala Lumpur":"W.P. Kuala Lumpur","Kulaijaya":"Kulai","Larut dan Matang":"Larut Dan Matang"}
SG_N,SG_RES=3006769,4044210; SG_SH=SG_N/SG_RES*100
PEN_N,PEN_CIT=6078982,24735288; PEN_SH=PEN_N/PEN_CIT*100
COMB_N=PEN_N+SG_N; COMB_SH=COMB_N/(PEN_CIT+SG_RES)*100
sv=pd.read_parquet("population_state.parquet"); sv=sv[(sv.date.astype(str).str.startswith("2020"))&(sv.sex=="both")&(sv.age=="overall")].pivot_table(index="state",columns="ethnicity",values="population",aggfunc="first")
sv["cit"]=sv.bumi_malay+sv.bumi_other+sv.chinese+sv.indian+sv.other_citizen
SAB_N=(sv.loc["Sabah","chinese"]+sv.loc["W.P. Labuan","chinese"])*1000; SAB_SH=(sv.loc["Sabah","chinese"]+sv.loc["W.P. Labuan","chinese"])/(sv.loc["Sabah","cit"]+sv.loc["W.P. Labuan","cit"])*100
SAR_N=sv.loc["Sarawak","chinese"]*1000; SAR_SH=sv.loc["Sarawak","chinese"]/sv.loc["Sarawak","cit"]*100
STATE_BLOCK={"Sabah":"sab","Labuan":"sab","Sarawak":"sar"}
BLOCK_SH={"pen":COMB_SH,"sab":SAB_SH,"sar":SAR_SH}
adm1=json.load(open("mys_adm1.geojson"))["features"]
adm2=json.load(open("mys_adm2.geojson"))["features"]
sgg=sg
def fmtk(k): return f"{k:,.0f}K" if k<1000 else f"{k/1000:.2f}M"

NEUT="#DAD9D4"; MINK=5.0   # Borneo districts with < 5.0K Chinese are drawn neutral grey on the main map
STATE_NAME={"Penang":"Pulau Pinang","Malacca":"Melaka","Kuala Lumpur":"W.P. Kuala Lumpur","Putrajaya":"W.P. Putrajaya","Labuan":"W.P. Labuan"}
def sshare(n):
    k=STATE_NAME.get(n,n); return sv.loc[k,"chinese"]/sv.loc[k,"cit"]*100
def sn(n):
    k=STATE_NAME.get(n,n); return sv.loc[k,"chinese"]
dstate={r.district:r.state for r in dist.itertuples()}
GEO2DATA={"Kuala Lumpur":"W.P. Kuala Lumpur","Kulaijaya":"Kulai","Larut dan Matang":"Larut Dan Matang","Nabawan / Persiangan":"Nabawan","Labuan":"W.P. Labuan"}
def dk(n): return GEO2DATA.get(n,n)
def fmtn(n): return f"{n/1000:.2f}M" if n>=1000 else (f"{n:,.0f}K" if n>=100 else f"{n:.1f}K")
def dlab(name):
    n,s=D[dk(name)] if dk(name) in D else (None,None); return f"{fmtn(n)} · {s:.1f}%"
ne=json.load(open("ne_10m_admin_0_countries.geojson"))["features"]
BRUNEI=[f["geometry"] for f in ne if f["properties"].get("ADMIN")=="Brunei"][0]
BR_N,BR_TOT=42132,440715; BR_SH=BR_N/BR_TOT*100


PY0=106; PY1=2164
ax.add_patch(Rectangle((0,0),W,92,color=NAVY))
T(W/2,34,"Where the Chinese Population Lives",30,"white","bold")
T(W/2,68,"Share of Chinese, 2020 census · one colour scale for every map (0% → 75% = full red) · Singapore & Brunei are separate countries",11.5,"#C9D3E3",fam=SANS)
ax.add_patch(Rectangle((10,PY0-4),W-20,PY1-PY0+4,facecolor="white",edgecolor=LINE,lw=1.2))
S=0.42; MX0=34; MAPTOP=PY0+150
allp=[]
for f in adm1:
    for poly in polys(f["geometry"]): allp+= [laea(*p) for p in poly[0]]
minx=min(p[0] for p in allp); maxy=max(p[1] for p in allp)
OX=MX0-minx*S; OY=MAPTOP+maxy*S
TM=lambda x,y:(OX+x*S, OY-y*S)
def P(lo,la): return TM(*laea(lo,la))
def proj_polys(g): return [[[laea(*p) for p in ring] for ring in poly] for poly in polys(g)]
BORNEO=("Sabah","Sarawak")
for f in adm1:
    n=f["properties"]["shapeName"]
    if n in BORNEO: draw_poly_list(proj_polys(f["geometry"]),TM,NEUT,ec="white",lw=0.5,z=2)
    else: draw_poly_list(proj_polys(f["geometry"]),TM,col(sshare(n)),ec="white",lw=0.7,z=2)
for f in adm2:
    n=f["properties"]["shapeName"]; k=dk(n)
    if k in D and dstate.get(k) in BORNEO:
        c,s=D[k]
        if c>=MINK: draw_poly_list(proj_polys(f["geometry"]),TM,col(s),ec="white",lw=0.5,z=3)
        else: draw_poly_list(proj_polys(f["geometry"]),TM,NEUT,ec="white",lw=0.4,z=3)
draw_poly_list(proj_polys(BRUNEI),TM,col(BR_SH),ec="#555",lw=1.0,z=4)
draw_poly_list(proj_polys(sgg),TM,col(SG_SH),ec=BLUE,lw=1.2,z=4)
sxp,syp=P(103.82,1.35)
ax.add_patch(Circle((sxp,syp),17,fill=False,ec=BLUE,lw=3,zorder=5))
lab(sxp-54,syp+4,"SINGAPORE",9.5,BLUE,fam=SANS)

# ---- panel legend / scale bar (bottom area of map zone) ----
bar(MX0+720,MAPTOP+352,300,S,"300 km",z=8)
ax.text(MX0+720,MAPTOP+388,"same scale for whole map",fontsize=10,fontfamily=SANS,color=MUTED,ha="left",va="center")

# ---- peninsula state callouts (east column) ----
def dd(n): return f"{fmtn(D[n][0])} · {D[n][1]:.1f}%"
def stl(n): return f"{fmtn(sn(n))} · {sshare(n):.1f}%"
CALL=[("Perlis",6.45,100.2,["PERLIS  "+stl("Perlis")]),
 ("Kedah",6.0,100.7,["KEDAH  "+stl("Kedah"),"Kota Setar "+dd("Kota Setar"),"Kuala Muda "+dd("Kuala Muda")]),
 ("Kelantan",5.35,102.0,["KELANTAN  "+stl("Kelantan"),"Kota Bharu "+dd("Kota Bharu")]),
 ("Terengganu",4.9,103.0,["TERENGGANU  "+stl("Terengganu"),"Kuala Terengganu "+dd("Kuala Terengganu")]),
 ("Pahang",3.7,102.6,["PAHANG  "+stl("Pahang"),"Kuantan "+dd("Kuantan")]),
 ("Negeri Sembilan",2.75,102.2,["NEGERI SEMBILAN  "+stl("Negeri Sembilan"),"Seremban "+dd("Seremban")]),
 ("Malacca",2.3,102.25,["MELAKA  "+stl("Malacca"),"Melaka Tengah "+dd("Melaka Tengah")]),
 ("Johor",2.0,103.1,["JOHOR  "+stl("Johor"),"Johor Bahru "+dd("Johor Bahru")])]
CX0=MX0+228; CW=228; ycur=MAPTOP-6
for (nm,la,lo,lines) in CALL:
    h=10+15*len(lines)
    sh=sshare(nm)
    ax.add_patch(Rectangle((CX0,ycur),CW,h,facecolor="white",edgecolor=LINE,lw=1,zorder=6))
    ax.add_patch(Rectangle((CX0,ycur),8,h,facecolor=col(sh),zorder=7))
    for i,t in enumerate(lines):
        ax.text(CX0+16,ycur+13+15*i,t,fontsize=10.5 if i==0 else 10,fontfamily=SANS,fontweight="bold" if i==0 else "normal",color=INK if i==0 else "#3E4552",va="center",zorder=8)
    ax2=P(lo,la)
    ax.plot([ax2[0],CX0],[ax2[1],ycur+h/2],color="#555",lw=0.9,zorder=5)
    ax.add_patch(Circle(ax2,3,color="#333",zorder=6))
    ycur+=h+7
CALL_BOTTOM=ycur

# ---- Borneo callouts on the map (label, dot lon/lat, label lon/lat) ----
def bl(txt,dot,labpos,size=10,ha="center",color=INK):
    dx,dy=P(*dot); lx,ly=P(*labpos)
    ax.plot([dx,lx],[dy,ly],color="#555",lw=0.8,zorder=6); ax.add_patch(Circle((dx,dy),2.6,color="#333",zorder=7))
    lab(lx,ly,txt,size,color,fam=SANS,ls=1.1,z=9)
bl(f"Kuching\n{dlab('Kuching')}",(110.30,1.43),(111.0,0.25))
bl(f"Sarikei\n{dlab('Sarikei')}",(111.42,2.08),(110.35,2.95))
bl(f"Sibu\n{dlab('Sibu')}",(111.87,2.30),(111.25,3.55))
bl(f"Bintulu\n{dlab('Bintulu')}",(113.26,3.31),(111.6,4.2))
bl(f"Miri\n{dlab('Miri')}",(114.0,4.40),(111.6,5.3))
lab(*P(114.9,5.5),f"BRUNEI (separate country)\n{BR_N/1000:.1f}K · {BR_SH:.1f}% (2021 census)",9.5,"#333",fam=SANS,ls=1.1,z=9)
bl(f"Kota Kinabalu\n{dlab('Kota Kinabalu')}",(116.19,6.0),(114.7,7.05))
bl(f"Penampang\n{dlab('Penampang')}",(116.2,5.86),(113.3,6.5),size=9.5)
bl(f"Sandakan\n{dlab('Sandakan')}",(117.9,5.8),(120.25,6.75))
bl(f"Lahad Datu\n{dlab('Lahad Datu')}",(118.4,5.0),(120.25,5.35))
bl(f"Tawau\n{dlab('Tawau')}",(117.98,4.43),(120.25,4.2))
bl(f"Interior districts (grey)\nKinabatangan 0.3K · 0.7%\nTongod 0.2K · 0.8%",(117.4,5.2),(117.0,3.75),size=9,color="#4A4A4A")
bl(f"Interior (grey): Kapit {dlab('Kapit')}\nBelaga {dlab('Belaga')}",(113.4,2.3),(114.4,1.25),size=9,color="#4A4A4A")


# ---- block summary cards ----
cy,ch=PY0+14,118
def bcard(x0,x1,color,l1,l2,l3):
    ax.add_patch(Rectangle((x0,cy),x1-x0,ch,facecolor="white",edgecolor=LINE,lw=1.2)); ax.add_patch(Rectangle((x0,cy),10,ch,color=color))
    ax.text(x0+24,cy+20,l1,fontsize=15,fontfamily=SERIF,fontweight="bold",color=INK,va="center")
    ax.text(x0+24,cy+52,l2,fontsize=24,fontfamily=SERIF,fontweight="bold",color=DARKRED,va="center")
    for i,t in enumerate(l3): ax.text(x0+24,cy+82+i*20,t,fontsize=11.5,fontfamily=SANS,color="#3E4552",va="center")
bcard(20,560,col(COMB_SH),"PENINSULAR (incl. Singapore)",f"≈ {COMB_N/1e6:.2f}M Chinese · {COMB_SH:.1f}%",
      [f"= Peninsular Malaysia {PEN_N/1e6:.2f}M ({PEN_SH:.1f}% of citizens, DOSM)",f"+ Singapore {SG_N/1e6:.2f}M ({SG_SH:.1f}% of residents, SingStat)"])
bcard(572,810,col(SAB_SH),"SABAH (incl. Labuan)",f"≈ {SAB_N/1000:,.0f}K · {SAB_SH:.1f}%",["of citizens (DOSM)","only pockets ≥ 5K shaded"])
bcard(822,1060,col(SAR_SH),"SARAWAK",f"≈ {SAR_N/1000:,.0f}K · {SAR_SH:.1f}%",["of citizens (DOSM)","only pockets ≥ 5K shaded"])

# ---- numbered pins on the main map ----
def badge(n,x,y,r=11,z=13):
    ax.add_patch(Circle((x,y),r,facecolor=NAVY,edgecolor="white",lw=1.6,zorder=z))
    ax.text(x,y+0.5,str(n),fontsize=11,fontfamily=SANS,fontweight="bold",color="white",ha="center",va="center",zorder=z+1)
def pin(n,lon,lat,dx,dy):
    x,y=P(lon,lat); mx,my=x+dx,y+dy
    ax.plot([x,mx],[y,my],color=NAVY,lw=1.8,zorder=11); ax.add_patch(Circle((x,y),3.4,color=NAVY,zorder=12)); badge(n,mx,my)
PINS=[]
pin(1,100.3,5.4,-30,-4)
pin(2,101.08,4.6,-32,2)
pin(3,101.7,3.12,-34,10)
pin(4,103.82,1.35,6,38)
pin(5,110.30,1.43,-30,-6)
pin(6,114.0,4.40,-8,-28)
pin(7,116.19,6.0,22,-22)


IDNf=json.load(open("idn_adm0.geojson"))["features"][0]["geometry"]
def panel(n,x0,y0,w,h,title,state_line,clon,clat,wkm,barkm,labels,dots=(),brunei=False,note=None,sgpoly=False,tag=None,extra=None):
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
        nm=f2["properties"]["shapeName"]; k=dk(nm)
        if k not in D: continue
        if shape(f2["geometry"]).intersects(bb):
            draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(f2["geometry"])],Ti,col(D[k][1]),ec="white",lw=0.9,z=5,clip=clip)
    for f1 in adm1:
        if f1["properties"]["shapeName"]=="Putrajaya" and shape(f1["geometry"]).intersects(bb):
            draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(f1["geometry"])],Ti,col(D["W.P. Putrajaya"][1]),ec="white",lw=0.9,z=6,clip=clip)
    if brunei and shape(BRUNEI).intersects(bb):
        draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(BRUNEI)],Ti,col(BR_SH),ec="#444",lw=1.3,z=6,clip=clip)
    if sgpoly:
        draw_poly_list([[[f(*p) for p in ring] for ring in poly] for poly in polys(sgg)],Ti,col(SG_SH),ec=BLUE,lw=1.6,z=7,clip=clip)
    if extra: extra(PP,Ti,f,clip,x0,my,w,mh)
    ax.add_patch(Rectangle((x0,y0),w,th,color=NAVY,zorder=8))
    badge(n,x0+17,y0+th/2,r=11,z=9); 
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

ZS=4.0   # px per km, identical in every zoom-in (10 km = 40 px)
RA=PY0+556+100+12+22; PH=352; PW=510; XL,XR=20,550
panel(1,XL,RA,PW,PH,"Penang Island & George Town",f"STATE {stl('Penang')}",100.43,5.38,73,10,
  [(100.0,5.50,f"Timur Laut\n(George Town)\n{dlab('Timur Laut')}",10.5),(100.0,5.26,f"Barat Daya\n{dlab('Barat Daya')}",10),
   (100.72,5.58,f"Seberang Perai Utara\n{dlab('Seberang Perai Utara')}",10),(100.72,5.38,f"Seberang Perai Tengah\n{dlab('Seberang Perai Tengah')}",10),(100.72,5.19,f"Seberang Perai Selatan\n{dlab('Seberang Perai Selatan')}",10)],
  dots=[(100.30,5.43,100.14,5.49),(100.22,5.28,100.07,5.26),(100.50,5.52,100.54,5.57),(100.48,5.38,100.53,5.38),(100.48,5.19,100.53,5.19)])
panel(2,XR,RA,PW,PH,"Ipoh · Kinta district (Perak)",f"STATE {stl('Perak')}",101.15,4.45,94,10,
  [(101.17,4.53,f"Kinta (Ipoh)\n{dlab('Kinta')}",12),(101.17,4.33,f"Kampar\n{dlab('Kampar')}",10),(100.98,4.64,f"Kuala Kangsar\n{dlab('Kuala Kangsar')}",10),(101.40,4.19,f"Batang Padang\n{dlab('Batang Padang')}",9.5)])
RB=RA+PH+12

import csv,re
from shapely.ops import unary_union
SGA=json.load(open("sg/sg_geojson.geojson"))["features"]
SGD={}
for r_ in csv.DictReader(open("sg/sg_csv.csv")):
    m_=re.match(r"^(.*?)\s*-\s*Total$",r_["Number"])
    if m_ and r_["Chinese_Total"].isdigit() and r_["Total_Total"].isdigit(): SGD[m_.group(1).strip().upper()]=(int(r_["Chinese_Total"]),int(r_["Total_Total"]))
def sg_extra(PP,Ti,f,clip,x0,my,w,mh):
    cand=[]
    for ft in SGA:
        nm=ft["properties"]["PLN_AREA_N"]; g=ft["geometry"]; d=SGD.get(nm)
        c=col(d[0]/d[1]*100) if d else NEUT
        draw_poly_list([[[f(p[0],p[1]) for p in ring] for ring in poly] for poly in polys(g)],Ti,c,ec="white",lw=0.5,z=7,clip=clip)
        if d:
            sh_=shape(g); big=max(getattr(sh_,"geoms",[sh_]),key=lambda q:q.area); rp_=big.representative_point()
            cand.append((d[0],nm,d[0]/d[1]*100,rp_.x,rp_.y))
    reg={}
    for ft in SGA: reg.setdefault(ft["properties"]["REGION_N"],[]).append(shape(ft["geometry"]))
    for rn,gl in reg.items():
        u=unary_union(gl)
        for pg in getattr(u,"geoms",[u]):
            pts=[Ti(*f(lo,la)) for lo,la in pg.exterior.coords]
            ln,=ax.plot([p[0] for p in pts],[p[1] for p in pts],color="#2A2A2A",lw=1.0,zorder=8); ln.set_clip_path(clip)
    cand.sort(reverse=True); top=cand[:16]
    A=[(PP(c[3],c[4]),c) for c in top]; A.sort(key=lambda t:t[0][0])
    for grp,side in ((A[:8],-1),(A[8:],1)):
        grp=sorted(grp,key=lambda t:t[0][1]); ys=np.linspace(my+70,my+mh-62,len(grp))
        cx=x0+52 if side<0 else x0+w-52; ex=x0+97 if side<0 else x0+w-97
        for k_,((px,py),c) in enumerate(grp):
            yy=ys[k_]
            ax.plot([ex,px],[yy,py],color="#333",lw=0.6,alpha=0.8,zorder=9); ax.add_patch(Circle((px,py),1.9,color="#222",zorder=10))
            lab(cx,yy,f"{c[1].title()}\n{fmtn(c[0]/1000)} · {c[2]:.1f}%",8,INK,fam=SANS,ls=1.05,z=11)
RM=RB+400+12
panel(3,XL,RB,PW,400,"Kuala Lumpur · Petaling Jaya · Damansara",f"SELANGOR {stl('Selangor')}  ·  KL {stl('Kuala Lumpur')}",101.60,3.13,94,10,
  [(101.66,3.19,f"Kuala Lumpur\n{dlab('Kuala Lumpur')}",10.5),(101.56,3.04,f"Petaling district\n(PJ · Subang · Damansara)\n{dlab('Petaling')}",9.5),
   (101.29,3.17,f"Klang\n{dlab('Klang')}",10),(101.64,3.30,f"Gombak\n{dlab('Gombak')}",10),(101.93,3.08,f"Ulu Langat\n{dlab('Ulu Langat')}",10),
   (101.90,2.97,f"PUTRAJAYA\n{dlab('W.P. Putrajaya')}",9.5)],
  dots=[(101.69,2.935,101.84,2.965)],note="DOSM: district level only (no PJ split)")
panel(4,XR,RB,PW,400,"Singapore (separate country)",f"JOHOR STATE {stl('Johor')}",103.82,1.33,127,10,
  [(103.66,1.035,f"SINGAPORE\n{SG_N/1e6:.2f}M · {SG_SH:.1f}%\nof residents",9),(103.88,1.60,f"Johor Bahru dist.\n{dlab('Johor Bahru')}",9),
   (104.04,1.03,"Batam, Riau Is.\n(Indonesia, neutral)",8)],note="thick = 5 regions · grey = no Chinese count",extra=sg_extra)
panel(6,XL,RM,736,580,"Miri & Brunei","SARAWAK "+f"{fmtn(sn('Sarawak'))} · {sshare('Sarawak'):.1f}%",114.61,4.465,184,10,
  [(114.00,4.32,f"Miri\n{dlab('Miri')}",10.5),(114.45,3.98,f"Marudi\n{dlab('Marudi')}",9),(115.17,4.28,f"Limbang\n{dlab('Limbang')}",9),
   (114.50,4.62,f"BRUNEI (separate country)\n{BR_N/1000:.1f}K · {BR_SH:.1f}%",9),(115.07,5.03,"Bandar Seri Begawan",8)],
  dots=[(114.94,4.89,115.0,4.99)],brunei=True,note="Brunei: 2021 census · Miri's inland part continues south of frame")
panel(5,768,RM,292,284,"Kuching & Samarahan","SARAWAK "+f"{fmtn(sn('Sarawak'))} · {sshare('Sarawak'):.1f}%",110.42,1.37,88,10,
  [(110.30,1.50,f"Kuching\n{dlab('Kuching')}",11),(110.24,1.28,f"Bau\n{dlab('Bau')}",9),(110.55,1.40,f"Samarahan\n{dlab('Samarahan')}",8.5),(110.56,1.18,f"Serian\n{dlab('Serian')}",9.5)])
panel(7,768,RM+296,292,284,"Kota Kinabalu & Penampang","SABAH "+f"{fmtn(sn('Sabah'))} · {sshare('Sabah'):.1f}%",116.15,5.99,88,10,
  [(116.14,6.07,f"Kota Kinabalu\n{dlab('Kota Kinabalu')}",10),(116.22,5.82,f"Penampang\n{dlab('Penampang')}",9.5),(116.33,6.17,f"Tuaran\n{dlab('Tuaran')}",9),(115.97,5.80,f"Papar\n{dlab('Papar')}",9)])
CH_=0; RC=RM+580

# ---- legend + note ----
LY=PY0+556
gx0,gx1,gy=40,500,LY+34
grad=np.linspace(0,1,256).reshape(1,-1)
ax.imshow(grad,cmap=CM,extent=(gx0,gx1,gy+22,gy),aspect="auto",zorder=3); ax.set_xlim(0,W); ax.set_ylim(H,0)
ax.add_patch(Rectangle((gx0,gy),gx1-gx0,22,fill=False,ec=LINE,lw=1,zorder=4))
for v in (0,25,50,75):
    xx=gx0+(gx1-gx0)*v/VMAX
    ax.plot([xx,xx],[gy+22,gy+30],color=INK,lw=1.2); T(xx,gy+44,f"{v}%" if v<75 else "75%+",13,INK,"normal",fam=SANS)
T(gx0,gy-16,"Chinese share (linear: 0% → 75% = full red)",13,INK,"bold",ha="left",fam=SANS)
ax.add_patch(Rectangle((gx0,gy+62),22,16,facecolor=NEUT,edgecolor=LINE,lw=1)); ax.text(gx0+30,gy+70,"neutral grey = Sabah/Sarawak district with < 5K Chinese",fontsize=10.5,fontfamily=SANS,color=INK,va="center")
T(gx0,gy+90,"Zoom-ins ①–⑦ all share one scale: every bar = 10 km (≈ 9× the main map)",10.5,INK,"bold",ha="left",fam=SANS)
nb_x,nb_w=XR,PW
ax.add_patch(Rectangle((nb_x,LY),nb_w,100,facecolor="#FFF5D6",edgecolor="#E3B93A",lw=1.6))
for i,t in enumerate(["Singapore (74.3% of residents) and Brunei (9.6%)","are separate countries (SingStat / DEPS data),","shown on the same scale. Singapore is grouped","with Peninsular by geography only."]):
    T(nb_x+14,LY+20+i*22,t,12,INK,"normal",ha="left",fam=SANS)

# footer
ax.add_patch(Rectangle((0,2170),W,30,color=NAVY))
T(16,2185,"Sources: DOSM Census 2020 · SingStat Census 2020 · DEPS Brunei Census 2021",9.5,"#C9D3E3",ha="left",fam=SANS)
T(W-16,2185,HANDLE,13,"white","bold",ha="right",fam=SANS)
print("LY",LY,"RA",RA,"RC end",RC+CH_)
fig.savefig("chinese_map_portrait_v3.png",dpi=200,facecolor=BG)
