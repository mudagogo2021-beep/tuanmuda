# Amish population poster v1 — data: Young Center, Elizabethtown College, "Amish Population 2026"
import math, pickle
import numpy as np, pandas as pd
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, matplotlib.patheffects as pe
from matplotlib.patches import Rectangle, PathPatch, Circle
from matplotlib.path import Path
from matplotlib.colors import LinearSegmentedColormap
from matplotlib import font_manager as fm
from shapely.geometry import box as sbox
D="/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/"
for f in ["SourceSerifPro-Regular.ttf","SourceSerifPro-Semibold.ttf","SourceSerifPro-Bold.ttf","SourceSerifPro-Black.ttf"]:
    try: fm.fontManager.addfont(D+f)
    except Exception: pass
SERIF="Source Serif Pro"; SANS="DejaVu Sans"
NAVY="#2B2416"; ACC="#7A4E12"; BG="#EEF1F6"; INK="#17202E"; MUTED="#5A6270"; LINE="#D3D8E2"; SEA="#E3EEF8"; NEUT="#ECEBE6"; DARK="#5A3608"
HANDLE="@youngsirmuda"
URL="groups.etown.edu/amishstudies/amish-population-2026"
# --- Young Center 2026 state table (estimated population; settlements) ---
AM={'Alabama':(20,1),'Arkansas':(250,3),'Colorado':(1000,8),'Delaware':(2155,1),'Florida':(100,1),'Idaho':(125,1),'Illinois':(9395,20),
'Indiana':(68025,28),'Iowa':(11180,29),'Kansas':(3085,17),'Kentucky':(17222,59),'Maine':(1330,10),'Maryland':(2020,5),'Michigan':(21110,55),
'Minnesota':(5520,26),'Mississippi':(155,1),'Missouri':(19360,69),'Montana':(1630,16),'Nebraska':(713,7),'New Mexico':(35,1),'New York':(26320,64),
'North Carolina':(265,2),'Ohio':(87760,78),'Oklahoma':(790,4),'Pennsylvania':(96535,67),'South Dakota':(215,2),'Tennessee':(4610,16),'Texas':(60,1),
'Vermont':(230,2),'Virginia':(2605,18),'West Virginia':(1185,14),'Wisconsin':(28940,72),'Wyoming':(600,6)}
USTOT=414545
assert sum(v[0] for v in AM.values())==USTOT
# Twelve largest settlements 2026 (name, state, pop, marker lon/lat = settlement's central town)
SET=[("Lancaster Co. area","PA",45575,-76.10,40.04),("Holmes Co. area","OH",38775,-81.79,40.56),("Elkhart/LaGrange area","IN",30795,-85.58,41.67),
("Geauga Co. area","OH",22125,-81.07,41.46),("Adams Co. area","IN",11255,-84.95,40.66),("Nappanee area","IN",6500,-86.00,41.44),
("Daviess Co. area","IN",6490,-86.99,38.84),("Arthur/Arcola area","IL",5790,-88.47,39.72),("Mifflin Co. area","PA",5650,-77.72,40.60),
("Seymour area","MO",4555,-92.77,37.15),("Allen Co. area","IN",4130,-84.97,41.21),("Heuvelton area","NY",3360,-75.40,44.62)]
LAYER={'windows':[],'settle_labels':[]}
HH=2615
d=pd.read_csv('pl2020_county_state.csv',dtype={'geoid':str})
S_=d[(d.sumlev==40)&(d.geoid!='72')].copy()
S_['am']=S_.name.map(lambda n: AM.get(n,(0,0))[0]); S_['sh']=S_.am/S_.total*100
NT=int(S_.total.sum())
SROW=S_.set_index('geoid'); ASH=dict(zip(S_.geoid,S_.sh))
VMAX=1.0
CM=LinearSegmentedColormap.from_list("am",["#FBF4E4","#EBCB8B","#C98A2E","#8A5410","#3E2304"])
def col(v): return NEUT if not v else CM(min(v,VMAX)/VMAX)
cty=pickle.load(open('county20.pkl','rb')); sta=pickle.load(open('state20.pkl','rb'))
cty5=pickle.load(open('county5.pkl','rb')); sta5=pickle.load(open('state5.pkl','rb'))
W=1080; H=HH
fig=plt.figure(figsize=(W/100,H/100),dpi=150); fig.patch.set_facecolor(BG)
ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(H,0); ax.axis("off")
def T(x,y,s,size,color=INK,w="normal",ha="center",fam=SERIF,va="center",**k):
    return ax.text(x,y,s,fontsize=size,color=color,fontweight=w,ha=ha,va=va,fontfamily=fam,**k)
def lab(x,y,t_,size=10,color=INK,weight="bold",ha="center",z=9,halo="white",clip=None):
    o=ax.text(x,y,t_,fontsize=size,fontfamily=SANS,fontweight=weight,color=color,ha=ha,va="center",zorder=z,linespacing=1.1,
            path_effects=[pe.withStroke(linewidth=3.2,foreground=halo)] if halo else None)
    if clip is not None: o.set_clip_path(clip)
    return o
def badge(n,x,y,r=11,z=10):
    ax.add_patch(Circle((x,y),r,facecolor=ACC,edgecolor="white",lw=1.5,zorder=z))
    ax.text(x,y+0.5,str(n),fontsize=r,color="white",fontweight="bold",ha="center",va="center",fontfamily=SANS,zorder=z+1)
def fmtc(n): return f"{n/1e3:.1f}K" if n>=10000 else f"{n:,}"
def rings(g):
    out=[]
    for p in (g.geoms if hasattr(g,"geoms") else [g]):
        if p.geom_type!="Polygon" or p.is_empty: continue
        out.append([np.asarray(p.exterior.coords)]+[np.asarray(i.coords) for i in p.interiors])
    return out
def draw_geom(g,tf,fc,ec="none",lw=0,z=2,clip=None,fill=True):
    for poly in rings(g):
        v=[];c=[]
        for ring in poly:
            pts=np.column_stack(tf(ring[:,0],ring[:,1]))
            v.extend(map(tuple,pts)); c.extend([Path.MOVETO]+[Path.LINETO]*(len(pts)-1)); c[-1]=Path.CLOSEPOLY
        p=PathPatch(Path(v,c),facecolor=fc if fill else "none",edgecolor=ec,lw=lw,zorder=z); ax.add_patch(p)
        if clip is not None: p.set_clip_path(clip)
R_E=6371.0088
def mk(lonc,latc):
    lo0,la0=math.radians(lonc),math.radians(latc)
    def f(lo,la):
        lo=np.radians(lo);la=np.radians(la)
        k=np.sqrt(2/(1+math.sin(la0)*np.sin(la)+math.cos(la0)*np.cos(la)*np.cos(lo-lo0)))
        return R_E*k*np.cos(la)*np.sin(lo-lo0), R_E*k*(math.cos(la0)*np.sin(la)-math.sin(la0)*np.cos(la)*np.cos(lo-lo0))
    return f
def albers(lon0,lat0,p1,p2):
    l0,f0,f1,f2=map(math.radians,(lon0,lat0,p1,p2)); n=(math.sin(f1)+math.sin(f2))/2; C=math.cos(f1)**2+2*n*math.sin(f1); r0=R_E*math.sqrt(C-2*n*math.sin(f0))/n
    def f(lo,la):
        lo=np.radians(lo);la=np.radians(la); r=R_E*np.sqrt(C-2*n*np.sin(la))/n; th=n*(lo-l0)
        return r*np.sin(th), r0-r*np.cos(th)
    return f
def bub(x,y,pop,k=0.11,z=10,clip=None):
    r=k*math.sqrt(pop); c=Circle((x,y),r,facecolor=(0.48,0.12,0.02,0.55),edgecolor="white",lw=1.2,zorder=z); ax.add_patch(c)
    if clip is not None: c.set_clip_path(clip)
    return r
# header
ax.add_patch(Rectangle((0,0),W,92,color=NAVY))
T(W/2,34,"Where do America's Amish live?",31,"white","bold")
T(W/2,68,f"Estimated Amish population by state, 2026 · share of 2020 Census population · 0% → {VMAX:.1f}% = full colour · circles = 12 largest settlements",10.5,"#E2D6BE",fam=SANS)
PY0=106
ax.add_patch(Rectangle((10,PY0-4),W-20,H-30-PY0+4,facecolor="white",edgecolor=LINE,lw=1.2))
AB={'01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL','13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME','24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH','34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI','45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY'}
def shs(v): return f"{v:.2f}%" if v>=0.01 else "<0.01%"
def sl(f): r=SROW.loc[f]; return f"{AB[f]} {fmtc(int(r.am))}\n{shs(r.sh)}"
alb=albers(-96,37.5,29.5,45.5)
cont=[(g,n,s) for g,n,s in sta if g not in('02','15','72')]
xs=[];ys=[]
for g,n,s in cont:
    for p in (s.geoms if hasattr(s,'geoms') else [s]):
        a=np.asarray(p.exterior.coords); x,y=alb(a[:,0],a[:,1]); xs+=list(x); ys+=list(y)
minx,maxx,miny,maxy=min(xs),max(xs),min(ys),max(ys)
MX0,MX1=20,1060; S=(MX1-MX0-24-90)/(maxx-minx); MY0=PY0+4
CH=(maxy-miny)*S; TOPB=34; BOTB=24; MAPH=TOPB+CH+14+BOTB
def TM(lo,la):
    x,y=alb(lo,la); return MX0+12+(x-minx)*S, MY0+TOPB+(maxy-y)*S
ax.add_patch(Rectangle((MX0,MY0),MX1-MX0,MAPH,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
mclip=Rectangle((MX0,MY0),MX1-MX0,MAPH,transform=ax.transData)
for g,n,s in cty:
    if g[:2] in ('02','15','72'): continue
    draw_geom(s,TM,col(ASH.get(g[:2],0)),ec="#B7AEA4",lw=0.2,z=3,clip=mclip)
for g,n,s in cont: draw_geom(s,TM,None,ec=NAVY,lw=0.9,z=4,clip=mclip,fill=False)
NUDGE={'12':(-81.6,28.6),'26':(-84.7,43.6),'36':(-74.6,42.5),'42':(-77.9,41.3),'51':(-78.6,37.4),'37':(-79.3,35.6),'21':(-85.3,37.4),'47':(-86.4,35.8),
'39':(-83.15,39.6),'18':(-86.35,40.0),'21':(-84.9,37.3),'42':(-77.6,41.5),'17':(-89.2,40.6),'55':(-89.9,44.6),'54':(-80.7,38.5),'23':(-69.2,45.3),'28':(-89.7,32.7),'05':(-92.4,34.9),'48':(-99.0,31.3),
'16':(-114.6,44.0),'27':(-94.4,46.0),'19':(-93.5,42.0),'29':(-92.4,38.2),'01':(-86.8,32.8)}
SMALL={'50':(-72.7,44.0,-73.6,47.0),'10':(-75.5,39.0,-73.7,37.6),'24':(-76.8,39.3,-75.2,36.4)}
for g,n,s in cont:
    if g not in SROW.index or SROW.loc[g].am==0 or g in SMALL: continue
    lo,la=NUDGE.get(g) or (lambda p:(p.x,p.y))(s.representative_point())
    lab(*TM(lo,la),sl(g),6.8,INK,z=9)
for g,(lo,la,tlo,tla) in SMALL.items():
    x,y=TM(lo,la); tx,ty=TM(tlo,tla)
    ax.plot([x,tx],[y,ty],color="#333",lw=0.7,zorder=8); ax.add_patch(Circle((x,y),1.8,color="#222",zorder=9)); lab(tx,ty,sl(g),6.6,INK,z=9)
# settlement bubbles on main map (labels only for top few outside cut-outs)
for nm,st,p,lo,la in SET:
    x,y=TM(lo,la); bub(x,y,p,k=0.055,z=10)
MLAB={"Seymour area":(-10,32),"Heuvelton area":(46,-10)}
for nm,st,p,lo,la in SET:
    if nm in MLAB:
        x,y=TM(lo,la); dx,dy=MLAB[nm]; ax.plot([x,x+dx*0.7],[y,y+dy*0.7],color="#111",lw=0.7,zorder=10)
        lab(x+dx,y+dy,f"{nm.replace(' area','')}, {st}\n{p:,}",6.6,DARK,z=11)
# cut-out frames on main map
FR=[(1,-82.3,-80.6,40.1,41.9),(2,-86.4,-84.6,40.4,41.85),(3,-78.3,-75.6,39.7,41.0)]
for n,a,b,c,e in FR:
    (x0,y0),(x1,y1)=TM(a,e),TM(b,c); ax.add_patch(Rectangle((min(x0,x1),y0),abs(x1-x0),y1-y0,fill=False,ec=ACC,lw=1.4,ls="--",zorder=11))
bx,by=MX0+16,MY0+18; L=500*S
ax.plot([bx,bx+L],[by,by],color=INK,lw=3.2,solid_capstyle="butt",zorder=12)
for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.2,zorder=12)
T(bx+L+8,by,"500 km",9.5,INK,"bold",fam=SANS,ha="left",zorder=12)
T(MX1-10,MY0+MAPH-14,"Alaska, Hawaii: no Amish settlements · state labels only where Amish live",8.4,MUTED,fam=SANS,ha="right",zorder=12)
MAPEND=MY0+MAPH
# cards
Y=MAPEND+16
top3=sum(p for _,_,p,_,_ in SET[:3])
cards=[(fmtc(USTOT),f"Amish in the US · {USTOT/NT*100:.2f}% of pop.","704 settlements, 3,229 church districts"),
 ("96.5K","in Pennsylvania, largest state","0.74% of PA's 2020 pop."),
 ("1.00%","Indiana: highest state share","68,025 of 6.79M"),
 (f"{top3/USTOT*100:.0f}%","live in the 3 largest settlements",f"{top3:,} of {USTOT:,}")]
cw=(W-40-30)/4
for i,(big,a,b) in enumerate(cards):
    x0=20+i*(cw+10)
    ax.add_patch(Rectangle((x0,Y),cw,92,facecolor="#FBF1DF",edgecolor="#D9B676",lw=1.2))
    T(x0+cw/2,Y+28,big,24,DARK,"bold"); T(x0+cw/2,Y+58,a,9.4,INK,"bold",fam=SANS); T(x0+cw/2,Y+76,b,8.4,MUTED,fam=SANS)
LY=Y+110
gx0,gx1,gy=40,520,LY+34
ax.imshow(np.linspace(0,1,256).reshape(1,-1),cmap=CM,extent=(gx0,gx1,gy+22,gy),aspect="auto",zorder=3); ax.set_xlim(0,W); ax.set_ylim(H,0)
ax.add_patch(Rectangle((gx0,gy),gx1-gx0,22,fill=False,ec=LINE,lw=1,zorder=4))
for v in (0,0.25,0.5,0.75,1.0):
    xx=gx0+(gx1-gx0)*v/VMAX; ax.plot([xx,xx],[gy+22,gy+30],color=INK,lw=1.2); T(xx,gy+44,f"{v:.2f}%",11,INK,fam=SANS)
T(gx0,gy-16,"Amish share of state pop. (0 → 1.00%)",13,INK,"bold",ha="left",fam=SANS)
T(gx0,gy+66,"Whole state shaded one colour (no county figures published).",9.4,INK,ha="left",fam=SANS)
ax.add_patch(Rectangle((gx0,gy+80),26,16,facecolor=NEUT,edgecolor=LINE,lw=1)); T(gx0+34,gy+88,"No Amish settlement",9.2,INK,ha="left",fam=SANS)
for i,p in enumerate((5000,20000,45000)):
    r=0.075*math.sqrt(p); cx=gx0+250+i*80; ax.add_patch(Circle((cx,gy+96),r,facecolor=(0.48,0.12,0.02,0.55),edgecolor="white",lw=1.2)); T(cx,gy+122,f"{p:,}",8.6,INK,fam=SANS)
T(gx0+160,gy+96,"Settlement:",9.2,INK,ha="left",fam=SANS)
NBX=560; NW=490
ax.add_patch(Rectangle((NBX,LY),NW,182,facecolor="#FFF5D6",edgecolor="#E3B93A",lw=1.6))
notes=["CAVEATS",
"• The US Census does NOT count the Amish. Figures are 2026",
"   estimates by the Young Center (Elizabethtown College),",
"   incl. adults and children, horse-and-buggy groups only",
"   (excl. Beachy Amish / Amish Mennonites).",
"• Share = 2026 Amish estimate ÷ 2020 Census state population.",
"• Only state totals and 12 largest settlements are published:",
"   counties are outlined but not shaded individually.",
"• Settlements span several counties; circle = central town."]
for i,t_ in enumerate(notes): T(NBX+12,LY+16+i*19.5,t_,9.3,INK,"bold" if i==0 else "normal",ha="left",fam=SANS)
# tables
CYT=LY+200
T(W/2,CYT+10,"All 33 states with Amish settlements, 2026",15,NAVY,"bold")
st=S_[S_.am>0].sort_values('am',ascending=False)
cw3=(W-48)/3
for ci in range(3):
    x0=24+ci*cw3; df=st.iloc[ci*11:(ci+1)*11]
    ax.add_patch(Rectangle((x0-4,CYT+26),cw3-8,20,color="#EEE8DC"))
    T(x0+4,CYT+36,"State",9.5,MUTED,"bold",ha="left",fam=SANS); T(x0+cw3-80,CYT+36,"Amish",9.5,MUTED,"bold",ha="right",fam=SANS); T(x0+cw3-16,CYT+36,"Share",9.5,MUTED,"bold",ha="right",fam=SANS)
    for k,(_,r) in enumerate(df.iterrows()):
        y=CYT+60+k*18.5
        ax.add_patch(Rectangle((x0,y-7),18,14,facecolor=col(r.sh),edgecolor=LINE,lw=0.8))
        T(x0+24,y,f"{ci*11+k+1}. {r['name']}",9.6,INK,ha="left",fam=SANS); T(x0+cw3-80,y,f"{int(r.am):,}",9.6,INK,"bold",ha="right",fam=SANS); T(x0+cw3-16,y,shs(r.sh),9.6,INK,ha="right",fam=SANS)
TY=CYT+60+11*18.5
T(W/2,TY+2,f"US total {USTOT:,} Amish (2026 est.) vs. {NT:,} people in the 2020 Census (50 states + DC) = {USTOT/NT*100:.3f}%.",9.0,MUTED,fam=SANS)
RY=TY+24
T(W/2,RY+10,"The 12 largest Amish settlements, 2026",15,NAVY,"bold")
for ci in range(2):
    x0=(24,552)[ci]
    ax.add_patch(Rectangle((x0-4,RY+26),512,20,color="#EEE8DC"))
    T(x0+4,RY+36,"Settlement",9.5,MUTED,"bold",ha="left",fam=SANS); T(x0+400,RY+36,"Amish",9.5,MUTED,"bold",ha="right",fam=SANS); T(x0+488,RY+36,"% of US",9.5,MUTED,"bold",ha="right",fam=SANS)
    for k,(nm,s2,p,_,_) in enumerate(SET[ci*6:(ci+1)*6]):
        y=RY+60+k*18.5
        T(x0+4,y,f"{ci*6+k+1}. {nm}, {s2}",9.8,INK,ha="left",fam=SANS); T(x0+400,y,f"{p:,}",9.8,INK,"bold",ha="right",fam=SANS); T(x0+488,y,f"{p/USTOT*100:.1f}%",9.8,INK,ha="right",fam=SANS)
RYE=RY+60+6*18.5
# cut-outs
def window(x0,y0,w,h,title,num,clon,clat,cnames,sets,stat='',ZS=3.0,sbkm=20):
    th=30; my=y0+th; mh=h-th
    ax.add_patch(Rectangle((x0,my),w,mh,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
    clip=Rectangle((x0,my),w,mh,transform=ax.transData)
    f=mk(clon,clat)
    def Ti(lo,la):
        xy=f(lo,la); return x0+w/2+xy[0]*ZS, my+mh/2-xy[1]*ZS
    dlat=mh/ZS/111.2/2+.05; dlon=w/ZS/(111.3*math.cos(math.radians(clat)))/2+.05
    bb=sbox(clon-dlon,clat-dlat,clon+dlon,clat+dlat)
    for g,n,s in cty5:
        if s.intersects(bb): draw_geom(s.intersection(bb),Ti,col(ASH.get(g[:2],0)),ec="#6B5A44",lw=0.8,z=3,clip=clip)
    for g,n,s_ in sta5:
        if s_.intersects(bb): draw_geom(s_.intersection(bb),Ti,None,ec=NAVY,lw=2.2,z=5,clip=clip,fill=False)
    boxes=[]
    for nm,st_,p,lo,la,dx,dy in sets:
        x,y=Ti(lo,la); r=bub(x,y,p,k=0.15,z=9,clip=clip)
        ln,=ax.plot([x,x+dx],[y,y+dy],color="#111",lw=0.9,zorder=10); ln.set_clip_path(clip)
        t1=nm; t2=f"{p:,} Amish"; bw=max(len(t1),len(t2))*8.2+14; bh=40
        boxes.append((x+dx-bw/2,y+dy-bh/2,x+dx+bw/2,y+dy+bh/2)); boxes.append((x-r,y-r,x+r,y+r))
        o=ax.text(x+dx,y+dy,f"{t1}\n{t2}",fontsize=9.6,fontfamily=SANS,fontweight='bold',color=DARK,ha='center',va='center',zorder=11,linespacing=1.1,bbox=dict(boxstyle='round,pad=0.3',fc='white',ec=ACC,lw=1)); o.set_clip_path(clip)
        LAYER['settle_labels'].append(dict(name=nm,state=st_,pop=p,x=round(2*x,1),y=round(2*y,1)))
    for g,nm,(dx,dy) in cnames:
        s=[s for gg,n,s in cty5 if gg==g][0]
        ii=s.intersection(bb)
        if ii.is_empty or ii.area<0.6*s.area: continue
        p=ii.representative_point(); x,y=Ti(p.x,p.y); x+=dx; y+=dy
        hw=len(nm)*3.4+3
        if any(x+hw>a and x-hw<c and y+7>b and y-7<d for a,b,c,d in boxes): x,y=x,y+24
        if any(x+hw>a and x-hw<c and y+7>b and y-7<d for a,b,c,d in boxes): continue
        lab(x,y,nm.upper(),7.6,"#4A3F33",weight="bold",z=8,clip=clip)
    LAYER['windows'].append(dict(title=title,x=2*x0,y=2*y0,w=2*w,h=2*h))
    ax.add_patch(Rectangle((x0,y0),w,th,color=NAVY,zorder=8)); badge(num,x0+17,y0+th/2,r=11,z=9)
    ax.text(x0+36,y0+th/2,title,fontsize=12.5,fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
    ax.text(x0+w-8,y0+th/2,stat,fontsize=8.3,fontfamily=SANS,fontweight="bold",color="#E2D6BE",ha="right",va="center",zorder=9)
    bx,by=x0+16,y0+h-16; L=sbkm*ZS
    ax.plot([bx,bx+L],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
    for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.5,zorder=12)
    ax.text(bx+L+8,by,f"{sbkm} km",fontsize=10.5,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground="white")])
IY=RYE+24
T(W/2,IY+8,"Cut-outs: where the Amish are concentrated (county lines; circles sized by settlement population)",13,NAVY,"bold")
IY+=26; PW=510; PH=430
window(20,IY,PW,PH,"Northeast Ohio",1,-81.45,41.0,
 [('39075','Holmes',(-30,-38)),('39169','Wayne',(0,-30)),('39151','Stark',(0,0)),('39157','Tuscarawas',(0,10)),('39031','Coshocton',(0,0)),('39083','Knox',(0,0)),('39005','Ashland',(0,0)),('39055','Geauga',(-25,-28)),('39133','Portage',(0,0)),('39153','Summit',(0,0)),('39007','Ashtabula',(0,0)),('39155','Trumbull',(0,0)),('39035','Cuyahoga',(0,0)),('39103','Medina',(0,0)),('39139','Richland',(0,0)),('39059','Guernsey',(0,0)),('39019','Carroll',(0,0)),('39099','Mahoning',(0,0)),('39029','Columbiana',(0,0)),('39093','Lorain',(0,0))],
 [("Holmes Co. area","OH",38775,-81.79,40.56,125,-50),("Geauga Co. area","OH",22125,-81.07,41.46,-90,-45)],
 stat="Ohio 87,760 · 0.74%",ZS=2.6)
window(550,IY,PW,PH,"Northern Indiana",2,-85.45,41.1,
 [('18039','Elkhart',(-10,-28)),('18087','LaGrange',(10,-35)),('18085','Kosciusko',(0,10)),('18113','Noble',(0,15)),('18033','DeKalb',(0,0)),('18151','Steuben',(0,0)),('18141','St. Joseph',(0,0)),('18099','Marshall',(0,0)),('18049','Fulton',(0,0)),('18169','Wabash',(0,0)),('18069','Huntington',(0,0)),('18179','Wells',(0,0)),('18183','Whitley',(0,0)),('18003','Allen',(-25,-20)),('18001','Adams',(-28,-30)),('18103','Miami',(0,0)),('26149','St. Joseph MI',(0,0)),('26027','Cass MI',(0,0)),('26023','Branch MI',(0,0))],
 [("Elkhart/LaGrange area","IN",30795,-85.58,41.67,60,45),("Nappanee area","IN",6500,-86.00,41.44,-75,105),("Allen Co. area","IN",4130,-84.97,41.21,-15,50),("Adams Co. area","IN",11255,-84.95,40.66,-115,12)],
 stat="Indiana 68,025 · 1.00%",ZS=2.6)
IY+=PH+12
window(20,IY,1040,440,"Central & southeast Pennsylvania",3,-76.95,40.35,
 [('42071','Lancaster',(-40,40)),('42087','Mifflin',(-15,-35)),('42029','Chester',(0,0)),('42011','Berks',(0,0)),('42075','Lebanon',(0,0)),('42043','Dauphin',(0,0)),('42133','York',(0,0)),('42041','Cumberland',(0,0)),('42099','Perry',(0,0)),('42067','Juniata',(0,0)),('42027','Centre',(0,0)),('42061','Huntingdon',(0,0)),('42109','Snyder',(0,0)),('42119','Union',(0,0)),('42001','Adams',(0,0)),('42055','Franklin',(0,0)),('42107','Schuylkill',(0,0)),('42097','Northumberland',(0,0)),('42013','Blair',(0,0)),('42091','Montgomery',(0,0)),('42077','Lehigh',(0,0)),('42057','Fulton',(0,0)),('42009','Bedford',(0,0)),('24025','Harford MD',(0,0)),('24005','Baltimore MD',(0,0)),('10003','New Castle DE',(0,0)),('42045','Delaware',(0,0)),('42033','Clearfield',(0,0)),('42035','Clinton',(0,0)),('42081','Lycoming',(0,0))],
 [("Lancaster Co. area","PA",45575,-76.10,40.04,0,-75),("Mifflin Co. area","PA",5650,-77.72,40.60,95,-10)],
 stat="Pennsylvania 96,535 · 0.74%",ZS=3.0)
END=IY+440; print("END",END,"H",H)
FOOT=H-30
ax.add_patch(Rectangle((0,FOOT),W,30,color=NAVY))
T(W/2,FOOT-12,f"{URL}",7.6,MUTED,fam=SANS)
T(W/2,FOOT-44,f"Sources: Amish = Young Center for Anabaptist & Pietist Studies, Elizabethtown College, 'Amish Population 2026' & 'Twelve Largest Amish Settlements 2026':",7.6,MUTED,fam=SANS)
T(W/2,FOOT-28,"Population for shares: US Census Bureau, 2020 Census (P.L. 94-171). Boundaries: US Census Bureau TIGER/cartographic boundary files (public domain).",7.6,MUTED,fam=SANS)
T(16,FOOT+15,"Source: Young Center, Elizabethtown College (2026) · US Census 2020 · Census TIGER",8.8,"#E2D6BE",ha="left",fam=SANS)
T(W-16,FOOT+15,HANDLE,12,"white","bold",ha="right",fam=SANS)
import json
LAYER['scale_note']='poster px = 2 x canvas units; poster 2160 x %d'%(2*H)
LAYER['states']={}
for g,n,s_ in cont:
    if g not in SROW.index or SROW.loc[g].am==0: continue
    polys=[]
    for poly in rings(s_):
        polys.append([[[round(2*a,1),round(2*b,1)] for a,b in zip(*TM(r[:,0],r[:,1]))] for r in poly])
    LAYER['states'][AB[g]]=dict(name=n,amish=int(SROW.loc[g].am),share=round(float(SROW.loc[g].sh),4),rgba=[round(c,4) for c in col(SROW.loc[g].sh)],polys=polys)
LAYER['settlements']=[dict(rank=i+1,name=nm,state=st,pop=p,lon=lo,lat=la,x=round(2*TM(lo,la)[0],1),y=round(2*TM(lo,la)[1],1),r=round(2*0.055*math.sqrt(p),1)) for i,(nm,st,p,lo,la) in enumerate(SET)]
LAYER['map_frame']=dict(x=2*MX0,y=2*MY0,w=2*(MX1-MX0),h=round(2*MAPH,1))
json.dump(LAYER,open('amish_v2_layers.json','w'))
fig.savefig("amish_usa_map_v2.png",dpi=200,facecolor=BG)
import os
if os.environ.get("HIRES"): fig.savefig("amish_usa_map_v2_hires.png",dpi=440,facecolor=BG)
