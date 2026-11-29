import json, math, pickle, csv
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from matplotlib.patches import Rectangle, PathPatch, Circle
from matplotlib.path import Path
from matplotlib.colors import LinearSegmentedColormap
from matplotlib import font_manager as fm
from shapely.geometry import shape, box as sbox
from shapely.strtree import STRtree
matplotlib.rcParams["hatch.linewidth"]=0.9

D="/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/"
for f in ["SourceSerifPro-Regular.ttf","SourceSerifPro-Semibold.ttf","SourceSerifPro-Bold.ttf","SourceSerifPro-Black.ttf"]:
    try: fm.fontManager.addfont(D+f)
    except Exception: pass
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
SERIF="Source Serif Pro"; SANS="DejaVu Sans"
NAVY="#0B2545"; RED="#C62828"; BLUE="#1F6FB5"; BG="#EEF1F6"
INK="#17202E"; MUTED="#5A6270"; LINE="#D3D8E2"; SEA="#E3EEF8"; NEUT="#DAD9D4"; DARKRED="#8E1010"
HANDLE="@youngsirmuda"
VMAX=37.0
CM=LinearSegmentedColormap.from_list("cn",["#FFF4EF","#FBCDBD","#F59A80","#E8573F","#D40000"])
col=lambda v: CM(min(max(v,0),VMAX)/VMAX)

PMAP={"Aceh (NAD)":"Aceh","Sumatera Utara":"North Sumatra","Sumatera Barat":"West Sumatra","Riau":"Riau","Kepulauan Riau":"Riau Islands",
"Jambi":"Jambi","Sumatera Selatan":"South Sumatra","Bengkulu":"Bengkulu","Lampung":"Lampung","Bangka Belitung":"Bangka-Belitung Islands",
"DKI Jakarta":"Jakarta Special Capital Region","Jawa Barat":"West Java","Jawa Tengah":"Central Java","DI Yogyakarta":"Special Region of Yogyakarta",
"Jawa Timur":"East Java","Banten":"Banten","Kalimantan Barat":"West Kalimantan","Kalimantan Tengah":"Central Kalimantan",
"Kalimantan Selatan":"South Kalimantan","Kalimantan Timur":"East Kalimantan","Sulawesi Utara":"North Sulawesi","Sulawesi Tengah":"Central Sulawesi",
"Sulawesi Selatan":"South Sulawesi","Sulawesi Tenggara":"Southeast Sulawesi","Gorontalo":"Gorontalo","Sulawesi Barat":"West Sulawesi","Bali":"Bali",
"NTB":"West Nusa Tenggara","NTT":"East Nusa Tenggara","Maluku":"Maluku","Maluku Utara":"North Maluku","Papua Barat":"West Papua","Papua":"Papua"}
EN2={"Aceh (NAD)":"Aceh","Sumatera Utara":"North Sumatra","Sumatera Barat":"West Sumatra","Kepulauan Riau":"Riau Islands","Sumatera Selatan":"South Sumatra",
"Bangka Belitung":"Bangka-Belitung","DKI Jakarta":"DKI Jakarta","Jawa Barat":"West Java","Jawa Tengah":"Central Java","DI Yogyakarta":"Yogyakarta","Jawa Timur":"East Java",
"Kalimantan Barat":"West Kalimantan","Kalimantan Tengah":"Central Kalimantan","Kalimantan Selatan":"South Kalimantan","Kalimantan Timur":"East Kalimantan*",
"Sulawesi Utara":"North Sulawesi","Sulawesi Tengah":"Central Sulawesi","Sulawesi Selatan":"South Sulawesi","Sulawesi Tenggara":"Southeast Sulawesi","Sulawesi Barat":"West Sulawesi",
"NTB":"West Nusa Tenggara","NTT":"East Nusa Tenggara","Maluku Utara":"North Maluku","Papua Barat":"West Papua"}
prov=[(r["province"],int(r["chinese_2010"]),float(r["share_pct_2010"])) for r in csv.DictReader(open("province_2010.csv"))]
P2={PMAP[n]:(n,c,s) for n,c,s in prov}
a1=pickle.load(open("idn_adm1_s.pkl","rb")); a2=pickle.load(open("idn_adm2_s.pkl","rb"))
a1n=[x[0] for x in a1]; a1g=[x[2] for x in a1]
def pshare(en):
    if en=="North Kalimantan": en="East Kalimantan"
    return P2[en][2]
assert all(n in P2 or n=="North Kalimantan" for n in a1n), [n for n in a1n if n not in P2]
assert set(P2)<=set(a1n)
DMAP={"Jakarta Barat":"Kota Jakarta Barat","Medan":"Kota Medan","Jakarta Utara":"Kota Jakarta Utara","Surabaya":"Kota Surabaya","Kota Pontianak":"Kota Pontianak",
"Kota Tangerang":"Kota Tangerang","Kota Bandung":"Kota Bandung","Jakarta Pusat":"Kota Jakarta Pusat","Kota Singkawang":"Kota Singkawang","Kota Batam":"Kota Batam",
"Kota Tanjung Pinang":"Kota Tanjung Pinang","Kota Pangkal Pinang":"Kota Pangkal Pinang","Kab Pontianak":"Mempawah","Kab Karimun":"Karimun","Kab Bangka":"Bangka","Kab Bangka Tengah":"Bangka Tengah"}
a2names=[x[0] for x in a2]
DIST={}; unmatched=[]
for r in csv.DictReader(open("district_2010_published.csv")):
    g=DMAP.get(r["district"])
    if g is None or g not in a2names: unmatched.append(r["district"]); continue
    DIST[g]=(int(r["chinese_2010"]) if r["chinese_2010"] else None, float(r["share_pct_2010"]) if r["share_pct_2010"] else None, r["district"])
print("district join:",len(DIST),"matched; unmatched:",unmatched)
LAKES={"Danau","Danau Toba","Waduk Cirata","Wadung Kedungombo","Hutan"}
tree=STRtree(a1g); a2prov={}
for n,i,g in a2:
    rp=g.representative_point(); k=None
    for j in tree.query(rp):
        if a1g[j].contains(rp): k=j;break
    if k is None: k=int(tree.nearest(rp))
    a2prov[n]=a1n[k]
EXP={"Kota Jakarta Barat":"Jakarta Special Capital Region","Kota Medan":"North Sumatra","Kota Surabaya":"East Java","Kota Singkawang":"West Kalimantan","Kota Pontianak":"West Kalimantan","Kota Batam":"Riau Islands","Kota Tanjung Pinang":"Riau Islands","Karimun":"Riau Islands","Bangka":"Bangka-Belitung Islands","Bangka Tengah":"Bangka-Belitung Islands","Kota Pangkal Pinang":"Bangka-Belitung Islands","Mempawah":"West Kalimantan","Kota Tangerang":"Banten","Kota Bandung":"West Java","Kota Jakarta Pusat":"Jakarta Special Capital Region","Kota Jakarta Utara":"Jakarta Special Capital Region"}
for k,v in EXP.items():
    if a2prov[k]!=v: print("PROVINCE MISMATCH",k,a2prov[k],v)
ne10=json.load(open("../ne_10m_admin_0_countries.geojson"))["features"]
ne50=json.load(open("../ne_50m_admin_0_countries.geojson"))["features"]
def nec(feats,names): return [(f["properties"]["ADMIN"],shape(f["geometry"])) for f in feats if f["properties"]["ADMIN"] in names]
NEIGH=("Malaysia","Singapore","Brunei","Philippines","Papua New Guinea","East Timor","Australia","Thailand","Vietnam","Cambodia")
N50=nec(ne50,NEIGH); N10=nec(ne10,("Malaysia","Singapore","Brunei","East Timor","Papua New Guinea","Philippines"))

W=1080; H=2636
fig=plt.figure(figsize=(W/100,H/100),dpi=150); fig.patch.set_facecolor(BG)
ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(H,0); ax.axis("off")
def T(x,y,s,size,color=INK,w="normal",ha="center",fam=SERIF,va="center",**k):
    return ax.text(x,y,s,fontsize=size,color=color,fontweight=w,ha=ha,va=va,fontfamily=fam,**k)
def lab(x,y,t,size=12,color=INK,weight="bold",ha="center",z=9,halo="white",fam=SANS,ls=1.1,clip=None):
    o=ax.text(x,y,t,fontsize=size,fontfamily=fam,fontweight=weight,color=color,ha=ha,va="center",zorder=z,linespacing=ls,
            path_effects=[pe.withStroke(linewidth=3.2,foreground=halo)] if halo else None)
    if clip is not None: o.set_clip_path(clip)
    return o
def badge(n,x,y,r=11,z=10):
    ax.add_patch(Circle((x,y),r,facecolor=RED,edgecolor="white",lw=1.5,zorder=z))
    ax.text(x,y+0.5,str(n),fontsize=r*1.05,color="white",fontweight="bold",ha="center",va="center",fontfamily=SANS,zorder=z+1)
def fmtc(n):
    return f"{n/1e6:.2f}M" if n>=1e6 else (f"{n/1e3:.0f}K" if n>=10000 else (f"{n/1e3:.1f}K" if n>=1000 else f"{n:,}"))
def rings(g):
    out=[]
    for p in (g.geoms if hasattr(g,"geoms") else [g]):
        if p.geom_type!="Polygon" or p.is_empty: continue
        out.append([np.asarray(p.exterior.coords)]+[np.asarray(i.coords) for i in p.interiors])
    return out
def draw_geom(g,tf,fc,ec="none",lw=0,z=2,clip=None,hatch=None,fill=True):
    for poly in rings(g):
        v=[];c=[]
        for ring in poly:
            pts=np.column_stack(tf(ring[:,0],ring[:,1]))
            v.extend(map(tuple,pts)); c.extend([Path.MOVETO]+[Path.LINETO]*(len(pts)-1)); c[-1]=Path.CLOSEPOLY
        p=PathPatch(Path(v,c),facecolor=fc if fill else "none",edgecolor=ec,lw=lw,zorder=z,hatch=hatch)
        ax.add_patch(p)
        if clip is not None: p.set_clip_path(clip)
R_E=6371.0088
def mk(lonc,latc):
    lo0,la0=math.radians(lonc),math.radians(latc)
    def f(lo,la):
        lo=np.radians(lo);la=np.radians(la)
        k=np.sqrt(2/(1+math.sin(la0)*np.sin(la)+math.cos(la0)*np.cos(la)*np.cos(lo-lo0)))
        return R_E*k*np.cos(la)*np.sin(lo-lo0), R_E*k*(math.cos(la0)*np.sin(la)-math.sin(la0)*np.cos(la)*np.cos(lo-lo0))
    return f
ax.add_patch(Rectangle((0,0),W,92,color=NAVY))
T(W/2,34,"Where do Chinese Indonesians (Tionghoa) live?",30,"white","bold")
T(W/2,68,"Chinese share by province and regency/city, 2010 census (BPS) · one colour scale: 0% → 37% = full red (Singkawang)",11.5,"#C9D3E3",fam=SANS)
TOTC=sum(c for n,c,sh in prov); assert TOTC==2832510, TOTC
CIT=236728379  # BPS SP2010 citizens (Kewarganegaraan, Suku Bangsa, Agama dan Bahasa)
GRP={"JAVA (6 provinces)":["DKI Jakarta","Jawa Barat","Jawa Tengah","DI Yogyakarta","Jawa Timur","Banten"],
"SUMATRA + ISLANDS*":["Aceh (NAD)","Sumatera Utara","Sumatera Barat","Riau","Kepulauan Riau","Jambi","Sumatera Selatan","Bengkulu","Lampung","Bangka Belitung"],
"KALIMANTAN":["Kalimantan Barat","Kalimantan Tengah","Kalimantan Selatan","Kalimantan Timur"]}
CC={n:c for n,c,sh in prov}
def sbox_(x0,x1,y0,h,head,big,l1,l2,bs=24):
    ax.add_patch(Rectangle((x0,y0),x1-x0,h,facecolor="white",edgecolor=LINE,lw=1.2))
    ax.add_patch(Rectangle((x0,y0),6,h,color=RED))
    T(x0+16,y0+16,head,11,NAVY,"bold",ha="left",fam=SANS)
    T(x0+16,y0+46,big,bs,RED,"bold",ha="left")
    T(x0+16,y0+76,l1,8.8,MUTED,ha="left",fam=SANS); T(x0+16,y0+92,l2,8.8,MUTED,ha="left",fam=SANS)
SY=100; SHh=104
sbox_(16,400,SY,SHh,"INDONESIA (all 33 provinces)",f"≈ {TOTC/1e6:.2f}M Chinese · {TOTC/CIT*100:.1f}%",
      f"= {TOTC:,} of {CIT:,} citizens",f"self-identified Tionghoa, 2010 census (BPS)",bs=25)
xs=[408,632,856,1064]
for k,(hd,ps) in enumerate(GRP.items()):
    c=sum(CC[p] for p in ps)
    sbox_(xs[k],xs[k+1]-8,SY,SHh,hd,f"≈ {fmtc(c)}",f"{c:,} Chinese",f"{c/TOTC*100:.0f}% of Indonesia's Chinese",bs=21)
PY0=216
ax.add_patch(Rectangle((10,PY0-4),W-20,H-30-PY0+4,facecolor="white",edgecolor=LINE,lw=1.2))
lonw,lone,lats,latn=94.6,141.4,-11.6,7.4
laea=mk(118,-2)
gx=[]
for lo in np.linspace(lonw,lone,60):
    for la in (lats,latn): gx.append(laea(lo,la))
for la in np.linspace(lats,latn,30):
    for lo in (lonw,lone): gx.append(laea(lo,la))
gx=np.array(gx); minx,maxx,miny,maxy=gx[:,0].min(),gx[:,0].max(),gx[:,1].min(),gx[:,1].max()
MX0,MX1=20,1060; S=(MX1-MX0)/(maxx-minx); MY0=PY0+4
TOPB=58; BOTB=62; CORE=(maxy-miny)*S; MAPH=TOPB+CORE+BOTB
def TM(lo,la):
    x,y=laea(lo,la); return MX0+(x-minx)*S, MY0+TOPB+(maxy-y)*S
ax.add_patch(Rectangle((MX0,MY0),MX1-MX0,MAPH,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
mclip=Rectangle((MX0,MY0+TOPB),MX1-MX0,CORE,transform=ax.transData)
for n,g in N50: draw_geom(g,TM,NEUT,ec="#B9B8B2",lw=0.5,z=2,clip=mclip)
for n,i,g in a1: draw_geom(g,TM,col(pshare(n)),ec="none",z=3,clip=mclip)
for n,i,g in a2:
    if n in LAKES: continue
    if n in DIST:
        c,s,_=DIST[n]
        if s is not None: draw_geom(g,TM,col(s),ec=DARKRED,lw=0.6,z=5,clip=mclip)
        else: draw_geom(g,TM,col(pshare(a2prov[n])),ec=DARKRED,lw=0.7,z=5,clip=mclip,hatch="////")
    else: draw_geom(g,TM,None,ec="#C9A99E",lw=0.18,z=4,clip=mclip,fill=False)
for n,i,g in a1: draw_geom(g,TM,None,ec=NAVY,lw=0.85,z=6,clip=mclip,fill=False)
GREYC="#8A8982"
def grey_lab(lo,la,t,s=8): lab(*TM(lo,la),t,s,GREYC,halo=None,fam=SANS,z=5)
grey_lab(113.6,4.4,"MALAYSIA",8); grey_lab(101.0,5.0,"MALAYSIA",8); grey_lab(125.5,6.6,"PHILIPPINES",8); grey_lab(131.0,-11.2,"AUSTRALIA",8)
ax.text(*TM(141.2,-5.5),"PNG",fontsize=7,rotation=90,color=GREYC,ha="center",va="center",fontfamily=SANS,fontweight="bold",zorder=6)
def pt(en,short=None):
    n,c,s=P2[en]; return f"{short or EN2.get(n,n)}\n{fmtc(c)} · {s:.1f}%"
PL=[("Aceh",97.0,4.5,95.6,6.2),("North Sumatra",99.0,2.4,96.2,1.0),("West Sumatra",100.5,-0.8,98.3,-1.9),("Riau",101.6,0.2,None,None),
("Riau Islands",104.4,0.95,106.8,3.4),("Jambi",103.0,-1.6,None,None),("South Sumatra",104.3,-3.3,None,None),("Bengkulu",102.3,-3.8,100.4,-4.8),
("Lampung",105.0,-5.0,102.8,-6.6),("Bangka-Belitung Islands",106.4,-2.4,108.7,-2.3),("Jakarta Special Capital Region",106.85,-6.2,106.6,-4.7),
("Banten",106.1,-6.4,103.9,-8.0),("West Java",107.6,-7.0,106.5,-9.4),("Central Java",110.0,-7.3,108.9,-10.6),("Special Region of Yogyakarta",110.4,-7.9,111.3,-9.4),
("East Java",112.5,-7.6,112.9,-10.9),("Bali",115.1,-8.4,115.3,-9.7),("West Nusa Tenggara",117.3,-8.6,119.0,-10.9),("East Nusa Tenggara",121.5,-9.3,123.6,-10.4),
("West Kalimantan",111.2,-0.3,None,None),("Central Kalimantan",113.4,-1.6,None,None),("South Kalimantan",115.3,-2.8,115.9,-4.7),("East Kalimantan",116.3,0.6,None,None),
("North Sulawesi",124.4,0.8,125.4,2.7),("Gorontalo",122.5,0.7,121.6,2.4),("Central Sulawesi",121.0,-1.5,None,None),("West Sulawesi",119.3,-2.5,117.9,-2.6),
("South Sulawesi",120.0,-3.8,118.9,-5.9),("Southeast Sulawesi",122.2,-4.0,123.6,-5.8),("Maluku",129.5,-3.3,128.6,-6.2),("North Maluku",127.9,0.8,128.9,3.0),
("West Papua",132.5,-1.5,132.3,0.7),("Papua",138.5,-4.2,None,None)]
SH={"Jakarta Special Capital Region":"DKI Jakarta","Special Region of Yogyakarta":"Yogyakarta","Bangka-Belitung Islands":"Bangka-Belitung"}
for en,lo,la,tlo,tla in PL:
    x,y=TM(lo,la)
    if tlo is not None:
        tx,ty=TM(tlo,tla); ln,=ax.plot([x,tx],[y,ty],color="#333",lw=0.7,zorder=8); ax.add_patch(Circle((x,y),1.9,color="#222",zorder=9))
    else: tx,ty=x,y
    lab(tx,ty,pt(en,SH.get(en)),7.4,INK,z=9)
lab(*TM(116.4,3.2),"N. Kalimantan\n(in E. Kal. 2010*)",6.6,MUTED,z=9)
def rbox(x0,y0,w,g,top):
    c,s,nm=DIST[g]
    nm=nm.replace("Kota ","").replace("Kab Bangka Tengah","Bangka Tengah").replace("Kab Bangka","Bangka").replace("Kab ","Kab. ")
    v=f"{fmtc(c)} · {s:.1f}%" if (c and s is not None) else (f"{fmtc(c)} (count)" if c else f"{s:.1f}% (share)")
    fc=col(s) if s is not None else col(pshare(a2prov[g]))
    ax.add_patch(Rectangle((x0,y0),w,38,facecolor="white",edgecolor="#D8C3BC",lw=1.0,zorder=13))
    ax.add_patch(Rectangle((x0,y0),7,38,facecolor=fc,edgecolor="none",hatch=None if s is not None else "////",zorder=14))
    ax.text(x0+11,y0+12,nm,fontsize=7.9,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=14)
    ax.text(x0+11,y0+27,v,fontsize=7.9,fontfamily=SANS,fontweight="bold",color=DARKRED,va="center",zorder=14)
    rp=[gg for nn,ii,gg in a2 if nn==g][0].representative_point(); x,y=TM(rp.x,rp.y)
    axx=x0+w/2; ayy=y0+38 if top else y0
    ax.plot([x,axx],[y,ayy],color="#222",lw=0.7,zorder=12); ax.add_patch(Circle((x,y),2.0,color="#222",zorder=12))
TOPL=["Kota Medan","Karimun","Kota Batam","Kota Tanjung Pinang","Kota Singkawang","Mempawah","Kota Pontianak"]
BOTL=["Kota Bangka" if False else "Bangka","Kota Pangkal Pinang","Bangka Tengah","Kota Tangerang","Kota Jakarta Barat","Kota Jakarta Pusat","Kota Jakarta Utara","Kota Bandung","Kota Surabaya"]
tw=(MX1-MX0-16-6*6)/7
for k,g in enumerate(TOPL): rbox(MX0+8+k*(tw+6),MY0+10,tw,g,True)
bw=(MX1-MX0-16-8*5)/9
for k,g in enumerate(BOTL): rbox(MX0+8+k*(bw+5),MY0+MAPH-48,bw,g,False)
bx,by=MX1-14-500*S,MY0+TOPB+CORE-14
L=500*S; ax.plot([bx,bx+L],[by,by],color=INK,lw=3.2,solid_capstyle="butt",zorder=12)
for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.2,zorder=12)
T(bx-8,by,"500 km",9.5,INK,"bold",fam=SANS,zorder=12,ha="right")
def numdot(n,lo,la,tlo,tla):
    x,y=TM(lo,la); tx,ty=TM(tlo,tla)
    ax.plot([x,tx],[y,ty],color=RED,lw=1.0,zorder=10); badge(n,tx,ty,r=8,z=12)
numdot(1,106.85,-6.25,105.2,-6.0); numdot(2,98.68,3.60,99.6,4.6); numdot(3,112.75,-7.27,112.6,-5.8); numdot(4,104.05,1.08,104.9,2.2); numdot(5,106.1,-2.1,107.4,-1.2); numdot(6,108.99,0.9,108.1,2.0); numdot(7,109.33,-0.03,108.2,0.3)
MAPEND=MY0+MAPH
LY=MAPEND+10
gx0,gx1,gy=150,470,LY+8
T(gx0-10,gy+9,"Chinese share",10,INK,"bold",ha="right",fam=SANS)
ax.imshow(np.linspace(0,1,256).reshape(1,-1),cmap=CM,extent=(gx0,gx1,gy+18,gy),aspect="auto",zorder=3); ax.set_xlim(0,W); ax.set_ylim(H,0)
ax.add_patch(Rectangle((gx0,gy),gx1-gx0,18,fill=False,ec=LINE,lw=1,zorder=4))
for v in (0,10,20,30,37):
    xx=gx0+(gx1-gx0)*v/VMAX; T(xx,gy+30,f"{v}%" if v<37 else "37%+",9,INK,fam=SANS)
kx=500
for fc,ec,h,t in [(col(7),LINE,None,"province (BPS)"),(col(20),DARKRED,None,"regency own share"),(col(2.6),DARKRED,"////","count only"),(NEUT,LINE,None,"other country")]:
    ax.add_patch(Rectangle((kx,gy+1),20,15,facecolor=fc,edgecolor=ec,lw=1,hatch=h)); T(kx+25,gy+9,t,8.8,INK,ha="left",fam=SANS); kx+=25+len(t)*6.6+16
T(W/2,LY+58,"2010 census (latest with ethnicity) · citizens self-identified as Chinese, likely undercount · 16 published regencies · *E. Kal. incl. N. Kal. · *Sumatra box incl. Riau Is. & Bangka-Belitung",8.0,MUTED,fam=SANS)
RYE=LY+72
ZS=4.0
def paint(gg,n,Ti,clip,lw_pub=1.1):
    pv=a2prov[n]
    if n in LAKES: draw_geom(gg,Ti,SEA,ec="#9DB7D1",lw=0.4,z=5,clip=clip)
    elif n in DIST and DIST[n][1] is not None: draw_geom(gg,Ti,col(DIST[n][1]),ec=DARKRED,lw=lw_pub,z=5,clip=clip)
    elif n in DIST: draw_geom(gg,Ti,col(pshare(pv)),ec=DARKRED,lw=lw_pub,z=5,clip=clip,hatch="////")
    else: draw_geom(gg,Ti,col(pshare(pv)),ec="#A86E60",lw=0.9,z=4,clip=clip)
def window(x0,y0,w,h,title,num,sub,clon,clat,zs,labels=(),note=None,th=30):
    my=y0+th; mh=h-th
    ax.add_patch(Rectangle((x0,my),w,mh,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
    clip=Rectangle((x0,my),w,mh,transform=ax.transData)
    f=mk(clon,clat)
    def Ti(lo,la):
        xy=f(lo,la); return x0+w/2+xy[0]*zs, my+mh/2-xy[1]*zs
    dlat=mh/zs/111.2/2; dlon=w/zs/(111.3*math.cos(math.radians(clat)))/2
    bb=sbox(clon-dlon-.03,clat-dlat-.03,clon+dlon+.03,clat+dlat+.03)
    for n,g in N10:
        if g.intersects(bb): draw_geom(g.intersection(bb),Ti,NEUT,ec="#A9A8A2",lw=0.5,z=3,clip=clip)
    for n,i,g in a2:
        if g.intersects(bb): paint(g.intersection(bb),n,Ti,clip)
    ax.add_patch(Rectangle((x0,y0),w,th,color=NAVY,zorder=8))
    badge(num,x0+17,y0+th/2,r=11,z=9)
    ax.text(x0+36,y0+th/2,title,fontsize=13.5,fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
    ax.text(x0+10,my+14,sub,fontsize=9.3,fontfamily=SANS,fontweight="bold",color=INK,va="center",ha="left",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
    for L_ in labels:
        if len(L_)==4:
            lo,la,text,size=L_; x,y=Ti(lo,la); lab(x,y,text,size,INK,z=9,clip=clip)
        else:
            lo,la,text,size,alo,ala=L_; x,y=Ti(lo,la); ax_,ay_=Ti(alo,ala)
            ln,=ax.plot([x,ax_],[y,ay_],color="#222",lw=0.9,zorder=8); ln.set_clip_path(clip)
            ax.add_patch(Circle((ax_,ay_),2.4,color="#222",zorder=9)); lab(x,y,text,size,INK,z=9,clip=clip)
    bx,by=x0+16,y0+h-16; L=10*zs
    ax.plot([bx,bx+L],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
    for xx in (bx,bx+L): ax.plot([xx,xx],[by-7,by+7],color=INK,lw=3.5,zorder=12)
    ax.text(bx+L+10,by,"10 km",fontsize=11,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
    ax.text(x0+w-8,y0+th/2,f"ZOOM-IN · {zs:.1f} px/km"+(" (2.5× other panels)" if zs!=ZS else ""),fontsize=9.5,fontfamily=SANS,fontweight="bold",color="#C9D3E3",ha="right",va="center",zorder=12)
    if note: ax.text(x0+w-8,y0+h-16,note,fontsize=8.4,fontfamily=SANS,color="#3E4552",ha="right",va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
def dl(g):
    c,s,nm=DIST[g]
    if c and s is not None: return f"{fmtc(c)} · {s:.1f}%"
    if c: return f"{fmtc(c)} (count only)"
    return f"{s:.1f}% (share only)"
JK=P2['Jakarta Special Capital Region']
PW=510; XL,XR=20,550; PH=400
def place(Ti,clip,lo,la,name,dx,dy):
    x,y=Ti(lo,la); ax.add_patch(Rectangle((x-3,y-3),6,6,facecolor=NAVY,edgecolor="white",lw=0.8,zorder=10,transform=ax.transData))
    ln,=ax.plot([x,x+dx],[y,y+dy],color=NAVY,lw=0.7,zorder=10); ln.set_clip_path(clip)
    lab(x+dx,y+dy,name,8.2,NAVY,weight="bold",z=11,clip=clip)
IY=RYE+10
JH=480
SJ=f"South + East Jakarta & Thousand Is.: no own figure (≈52.8K combined)"
JZ=10.0
window(20,IY,1040,JH,"Greater Jakarta · most detailed",1,f"DKI JAKARTA {JK[1]:,} · {JK[2]:.1f}%  ·  BANTEN {P2['Banten'][1]:,} · {P2['Banten'][2]:.1f}%  ·  WEST JAVA {P2['West Java'][1]:,} · {P2['West Java'][2]:.1f}%",106.80,-6.215,JZ,
  [(106.56,-6.06,f"West Jakarta\n{dl('Kota Jakarta Barat')}",11,106.735,-6.17),(107.03,-6.06,f"North Jakarta\n{dl('Kota Jakarta Utara')}",11,106.93,-6.12),
   (106.99,-6.225,f"Central Jakarta\n{dl('Kota Jakarta Pusat')}",10.5,106.84,-6.18),(106.50,-6.24,f"Tangerang city\n{dl('Kota Tangerang')}",10.5,106.64,-6.18),
   (106.81,-6.30,"South Jakarta\n(no own figure)",9),(106.90,-6.25,"East Jakarta\n(no own figure)",9),
   (106.45,-6.12,"Tangerang regency\n(province shade)",8.5),(106.68,-6.30,"South Tangerang\n(province shade)",8.5),(107.10,-6.30,"Bekasi\n(province shade)",8.5),(106.70,-6.37,"Depok\n(province shade)",8.5)],note=SJ)
# place-name markers (no numbers)
_f=mk(106.80,-6.215); _my=IY+30; _mh=JH-30
def TJ(lo,la):
    xy=_f(lo,la); return 20+520+xy[0]*JZ, _my+_mh/2-xy[1]*JZ
jclip=Rectangle((20,_my),1040,_mh,transform=ax.transData)
for lo,la,nm,dx,dy in [(106.813,-6.145,"Glodok / Taman Sari",40,22),(106.79,-6.115,"Pluit / Penjaringan",20,-40),(106.905,-6.16,"Kelapa Gading",70,-30),(106.74,-6.10,"PIK (Pantai Indah Kapuk)",-30,-45)]:
    place(TJ,jclip,lo,la,nm,dx,dy)
ax.text(1052,IY+JH-36,"■ = Chinese-associated neighbourhood (place name only; no kecamatan data)  ·  10 km bar = 100 px",fontsize=8,fontfamily=SANS,color=NAVY,ha="right",va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
NS=P2['North Sumatra']; EJ=P2['East Java']
IY2=IY+JH+12
window(XL,IY2,PW,PH,"Medan (North Sumatra)",2,f"NORTH SUMATRA province {NS[1]:,} · {NS[2]:.1f}%",98.70,3.62,ZS,
  [(98.98,3.45,f"MEDAN\n{dl('Kota Medan')}",10.5,98.69,3.60)],note="Medan share not published (count only)")
window(XR,IY2,PW,PH,"Surabaya (East Java)",3,f"EAST JAVA province {EJ[1]:,} · {EJ[2]:.2f}%",112.68,-7.30,ZS,
  [(113.00,-7.50,f"SURABAYA\n{dl('Kota Surabaya')}",10.5,112.73,-7.28)],note="Surabaya share not published (count only)")
IY3=IY2+PH+12
KR=P2['Riau Islands']
window(XL,IY3,PW,PH,"Batam & Tanjung Pinang",4,f"RIAU ISLANDS province {KR[1]:,} · {KR[2]:.1f}%",104.17,0.98,ZS,
  [(103.80,1.27,f"BATAM\n{DIST['Kota Batam'][0]:,} (count only)",10,104.03,1.08),(104.50,0.72,f"Tanjung Pinang\n{dl('Kota Tanjung Pinang')}",9,104.47,0.92),(104.55,1.22,"Bintan regency\n(province shade)",8.5)],
  note="Batam share not published")
FX,FY=XR,IY3; FZ=1.0
ax.add_patch(Rectangle((FX,FY),PW,PH,facecolor="white",edgecolor=NAVY,lw=1.6,zorder=1))
ax.add_patch(Rectangle((FX,FY),PW,30,color=NAVY,zorder=8)); badge(5,FX+17,FY+15,r=11,z=9)
ax.text(FX+36,FY+15,"Bangka (flagged)",fontsize=13.5,fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
ax.add_patch(Rectangle((FX+4,FY+34),PW-8,38,facecolor="#FFE9B0",edgecolor="#E3B93A",lw=1.2,zorder=11))
for i,t in enumerate(["FLAG: Bangka (~230 km) is too big for the 4.0 px/km frame.","Drawn at 1.0 px/km (÷4). Belitung not shown."]):
    ax.text(FX+10,FY+45+i*15,t,fontsize=8.6,fontfamily=SANS,fontweight="bold",color="#5C4300",va="center",zorder=12)
def mini(x0,y0,w,h,clon,clat,labels,title=""):
    clip=Rectangle((x0,y0),w,h,transform=ax.transData)
    ax.add_patch(Rectangle((x0,y0),w,h,facecolor=SEA,edgecolor=NAVY,lw=1.0,zorder=2))
    f=mk(clon,clat)
    def Ti(lo,la):
        xy=f(lo,la); return x0+w/2+xy[0]*FZ, y0+h/2-xy[1]*FZ
    dlat=h/FZ/111.2/2; dlon=w/FZ/(111.3*math.cos(math.radians(clat)))/2
    bb=sbox(clon-dlon-.03,clat-dlat-.03,clon+dlon+.03,clat+dlat+.03)
    for n,g in N10:
        if g.intersects(bb): draw_geom(g.intersection(bb),Ti,NEUT,ec="#A9A8A2",lw=0.5,z=3,clip=clip)
    for n,i,g in a2:
        if g.intersects(bb): paint(g.intersection(bb),n,Ti,clip,lw_pub=0.9)
    for (lo,la,t,s,dx,dy,ha) in labels:
        x,y=Ti(lo,la); ax.plot([x,x+dx],[y,y+dy],color="#333",lw=0.8,zorder=8); ax.add_patch(Circle((x,y),2.2,color="#222",zorder=9))
        lab(x+dx,y+dy,t,s,INK,ha=ha,z=10,clip=clip)
    ax.text(x0+5,y0+10,title,fontsize=8.5,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground=SEA)])
my0=FY+78; mhh=PH-78-30
mini(FX+5,my0,PW-10,mhh,106.0,-2.35,
  [(106.1,-1.95,f"Bangka\n{dl('Bangka')}",8.5,60,-20,"center"),(106.05,-2.40,f"Bangka Tengah\n{dl('Bangka Tengah')}",8.5,-110,10,"center"),(106.13,-2.12,f"Pangkal Pinang\n{dl('Kota Pangkal Pinang')}",8.5,100,30,"center")],title="BANGKA ISLAND")
bx,by=FX+16,FY+PH-16
ax.plot([bx,bx+50],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
for xx in (bx,bx+50): ax.plot([xx,xx],[by-7,by+7],color=INK,lw=3.5,zorder=12)
ax.text(bx+60,by,"50 km (this panel only: 1.0 px/km)",fontsize=10,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12)
IY4=IY3+PH+12
WK=P2['West Kalimantan']
window(XL,IY4,PW,PH,"Singkawang (highest share)",6,f"WEST KALIMANTAN province {WK[1]:,} · {WK[2]:.1f}%",108.98,0.88,ZS,
  [(108.62,1.12,f"SINGKAWANG\n{dl('Kota Singkawang')}",10.5,109.0,0.9),(109.30,1.20,"Sambas\n(province shade)",8),(109.30,0.65,"Bengkayang\n(province shade)",8),(108.80,0.55,f"Mempawah\n{dl('Mempawah')}",8.5,108.98,0.55)])
window(XR,IY4,PW,PH,"Pontianak · Mempawah",7,f"WEST KALIMANTAN province {WK[1]:,} · {WK[2]:.1f}%",109.22,0.12,ZS,
  [(108.90,-0.12,f"Pontianak city\n{dl('Kota Pontianak')}",10,109.32,-0.03),(108.95,0.36,f"Mempawah\n(Kab. Pontianak)\n{dl('Mempawah')}",9,109.08,0.33),(109.48,-0.25,"Kubu Raya\n(province shade)",8),(109.55,0.30,"Landak\n(province shade)",8)])
IYE=IY4+PH
FOOT=H-30
ax.add_patch(Rectangle((0,FOOT),W,30,color=NAVY))
T(16,FOOT+15,"Sources: BPS SP2010 (L2.6) · Arifin et al. 2016 · Ananta et al. 2015 · geoBoundaries (BPS/OCHA 2020)",8.8,"#C9D3E3",ha="left",fam=SANS)
T(W-16,FOOT+15,HANDLE,13,"white","bold",ha="right",fam=SANS)
print("IYE",IYE,"H",H)
fig.savefig("chinese_indonesia_map_v4.png",dpi=200,facecolor=BG)
