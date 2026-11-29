import math, pickle, csv
import numpy as np, pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from matplotlib.patches import Rectangle, PathPatch, Circle
from matplotlib.path import Path
from matplotlib.colors import LinearSegmentedColormap
from matplotlib import font_manager as fm
from shapely.geometry import box as sbox
from shapely.affinity import translate
D="/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/"
for f in ["SourceSerifPro-Regular.ttf","SourceSerifPro-Semibold.ttf","SourceSerifPro-Bold.ttf","SourceSerifPro-Black.ttf"]:
    try: fm.fontManager.addfont(D+f)
    except Exception: pass
SERIF="Source Serif Pro"; SANS="DejaVu Sans"
NAVY="#3A1407"; ACC="#C2410C"; BG="#EEF1F6"; INK="#17202E"; MUTED="#5A6270"; LINE="#D3D8E2"; SEA="#E3EEF8"; NEUT="#DAD9D4"; DARK="#7A1E05"
HANDLE="@youngsirmuda"
HH=int(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else 2600
d=pd.read_csv('pl2020_county_state.csv',dtype={'geoid':str}); t=pd.concat([pd.read_csv(f,dtype={'geoid':str}) for f in ('pl2020_tract.csv','pl2020_tract_west.csv','pl2020_tract_hisp.csv','pl2020_tract_ct.csv')]).drop_duplicates('geoid')
for x in (d,t): x['sh']=np.where(x.total>0,x.hispanic/x.total.clip(lower=1)*100,np.nan)
S_=d[d.sumlev==40].copy(); C_=d[d.sumlev==50].copy()
STN=dict(zip(S_.geoid,S_.name)); C_['st']=C_.geoid.str[:2].map(STN)
CSH=dict(zip(C_.geoid,C_.sh)); TSH=dict(zip(t.geoid,t.sh)); CROW=C_.set_index('geoid')
US=S_[S_.geoid!='72']; NT=US.total.sum(); NH=US.hispanic.sum(); byc0=US.sort_values('hispanic',ascending=False); TOPS=US.loc[US.sh.idxmax()]; cs0=C_[C_.geoid.str[:2]!='72']
_c=C_[C_.geoid.str[:2]!='72']; VMAX=float(_c.sh.max()); TOPC=_c.loc[_c.sh.idxmax()]
CM=LinearSegmentedColormap.from_list("bk",["#FFF8EC","#FDD49E","#FC8D59","#D7301F","#7F0000"])
col=lambda v: NEUT if v is None or (isinstance(v,float) and math.isnan(v)) else CM(min(max(v,0),VMAX)/VMAX)
cty=pickle.load(open('county20.pkl','rb')); sta=pickle.load(open('state20.pkl','rb'))
cty5=pickle.load(open('county5.pkl','rb')); sta5=pickle.load(open('state5.pkl','rb')); trc=pickle.load(open('tract.pkl','rb'))
print("national",NT,NH,"VMAX",VMAX,TOPC['name'])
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
    ax.text(x,y+0.5,str(n),fontsize=r*1.0,color="white",fontweight="bold",ha="center",va="center",fontfamily=SANS,zorder=z+1)
def fmtc(n): return f"{n/1e6:.2f}M" if n>=1e6 else (f"{n/1e3:.0f}K" if n>=10000 else f"{n:,}")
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
        p=PathPatch(Path(v,c),facecolor=fc if fill else "none",edgecolor=ec,lw=lw,zorder=z)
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
def albers(lon0,lat0,p1,p2):
    l0,f0,f1,f2=map(math.radians,(lon0,lat0,p1,p2)); n=(math.sin(f1)+math.sin(f2))/2; C=math.cos(f1)**2+2*n*math.sin(f1); r0=R_E*math.sqrt(C-2*n*math.sin(f0))/n
    def f(lo,la):
        lo=np.radians(lo);la=np.radians(la); r=R_E*np.sqrt(C-2*n*np.sin(la))/n; th=n*(lo-l0)
        return r*np.sin(th), r0-r*np.cos(th)
    return f
ax.add_patch(Rectangle((0,0),W,92,color=NAVY))
T(W/2,34,"Where do America's Hispanic and Latino people live?",31,"white","bold")
T(W/2,68,f"Hispanic or Latino (any race), share of county population · 2020 Census (P.L. 94-171) · 0% → {VMAX:.1f}% = full colour",11,"#C9D3E3",fam=SANS)
PY0=106
ax.add_patch(Rectangle((10,PY0-4),W-20,H-30-PY0+4,facecolor="white",edgecolor=LINE,lw=1.2))
AB={'01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL','13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME','24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH','34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI','45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY','72':'PR'}
SROW=S_.set_index('geoid')
def sl(f): r=SROW.loc[f]; return f"{AB[f]} {r.sh:.1f}%\n{fmtc(int(r.hispanic))}"
def cl(g,short=None):
    r=CROW.loc[g]; return (short or r['name'].replace(" County","")+", "+AB[g[:2]]), f"{fmtc(int(r.hispanic))} · {r.sh:.1f}%"
alb=albers(-96,37.5,29.5,45.5)
cont=[(g,n,s) for g,n,s in sta if g not in('02','15','72')]
xs=[];ys=[]
for g,n,s in cont:
    for p in (s.geoms if hasattr(s,'geoms') else [s]):
        a=np.asarray(p.exterior.coords); x,y=alb(a[:,0],a[:,1]); xs+=list(x); ys+=list(y)
minx,maxx,miny,maxy=min(xs),max(xs),min(ys),max(ys)
MX0,MX1=20,1060; RC=878; S=(RC-MX0-24)/(maxx-minx); MY0=PY0+4
CH=(maxy-miny)*S; TOPB=34; BOTB=150; MAPH=TOPB+CH+14+BOTB
def TM(lo,la):
    x,y=alb(lo,la); return MX0+12+(x-minx)*S, MY0+TOPB+(maxy-y)*S
ax.add_patch(Rectangle((MX0,MY0),MX1-MX0,MAPH,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
mclip=Rectangle((MX0,MY0),MX1-MX0,MAPH,transform=ax.transData)
print("S",S,"MAPH",MAPH)
for g,n,s in cty:
    if g[:2] in ('02','15','72'): continue
    draw_geom(s,TM,col(CSH[g]),ec="#A89A90",lw=0.22,z=3,clip=mclip)
for g,n,s in cont: draw_geom(s,TM,None,ec=NAVY,lw=0.9,z=4,clip=mclip,fill=False)
# state labels
NUDGE={'12':(-81.2,28.0),'22':(-92.4,31.0),'26':(-84.7,43.4),'06':(-121.4,39.6),'36':(-75.3,42.8),'42':(-77.6,40.9),'51':(-78.6,37.5),'37':(-79.3,35.5),'21':(-85.3,37.5),'47':(-86.4,35.8),'39':(-82.8,40.3),'18':(-86.2,39.8),'17':(-89.2,40.0),'55':(-89.8,44.6),'54':(-80.7,38.7),'23':(-69.2,45.3),'45':(-80.9,33.9),'13':(-83.4,32.7),'01':(-86.8,32.8),'28':(-89.7,32.7),'05':(-92.4,34.9),'48':(-99.0,31.3),'53':(-120.4,47.4),'16':(-114.6,44.0),'27':(-94.4,46.0),'24':None,'10':None,'11':None,'34':None,'09':None,'44':None,'25':None,'33':None,'50':None}
for g,n,s in cont:
    if g in NUDGE and NUDGE[g] is None: continue
    if g in NUDGE: lo,la=NUDGE[g]
    else: rp=s.representative_point() if g!='12' else None; lo,la=rp.x,rp.y
    lab(*TM(lo,la),sl(g),6.6,INK,z=9,halo="white")
# small states: callouts into Atlantic
SMALL=[('50',-72.7,44.0,-76.0,47.6),('33',-71.6,43.6,-70.5,47.9),('25',-71.8,42.3,-68.6,43.3),('44',-71.5,41.7,-69.2,41.2),('09',-72.7,41.6,-71.2,39.6),('34',-74.5,40.1,-72.9,38.2),('10',-75.5,39.0,-73.9,36.7),('24',-76.8,39.1,-74.6,35.3),('11',-77.03,38.9,-76.3,33.9)]
for g,lo,la,tlo,tla in SMALL:
    x,y=TM(lo,la); tx,ty=TM(tlo,tla)
    ax.plot([x,tx],[y,ty],color="#333",lw=0.7,zorder=8); ax.add_patch(Circle((x,y),1.8,color="#222",zorder=9))
    lab(tx,ty,sl(g),6.4,INK,z=9)
# sub-insets in bottom band
def subinset(x0,y0,w,h,proj,sc,cx,cy,codes,title,lbl):
    ax.add_patch(Rectangle((x0,y0),w,h,facecolor=SEA,edgecolor=NAVY,lw=1.0,zorder=5))
    clip=Rectangle((x0,y0),w,h,transform=ax.transData)
    def Ti(lo,la):
        lo=np.where(np.asarray(lo)>0,np.asarray(lo)-360,lo); x,y=proj(lo,la); return x0+w/2+(x-cx)*sc, y0+h/2+6-(y-cy)*sc
    for g,n,s in cty:
        if g[:2] in codes: draw_geom(s,Ti,col(CSH[g]),ec="#A89A90",lw=0.25,z=6,clip=clip)
    for g,n,s_ in sta:
        if g in codes: draw_geom(s_,Ti,None,ec=NAVY,lw=0.7,z=7,clip=clip,fill=False)
    ax.text(x0+5,y0+10,title,fontsize=7.6,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=8)
    ax.text(x0+w-5,y0+h-12,lbl,fontsize=7.4,fontfamily=SANS,fontweight="bold",color=INK,ha="right",va="center",zorder=8,path_effects=[pe.withStroke(linewidth=2.5,foreground="white")])
BY=MY0+MAPH-BOTB+4
akp=albers(-154,50,55,65)
subinset(MX0+6,BY,200,BOTB-10,akp,0.066,akp(-152.5,60)[0],akp(-152.5,62.6)[1],('02',),"ALASKA (÷3)",sl('02').replace("\n"," · "))
hip=albers(-157,13,8,18); hx,hy=hip(-157.4,20.6)
subinset(MX0+212,BY,140,BOTB-10,hip,S,hx,hy+30,('15',),"HAWAII",sl('15').replace("\n"," · "))
prp=albers(-66.4,18,8,18); px_,py_=prp(-66.45,18.2)
subinset(MX1-168,BY,162,BOTB-10,prp,S*2.4,px_,py_,('72',),"PUERTO RICO (×2.4)","PR "+f"{float(SROW.loc['72'].sh):.1f}% · {fmtc(int(SROW.loc['72'].hispanic))}")
bx,by=MX0+16,MY0+18; L=500*S
ax.plot([bx,bx+L],[by,by],color=INK,lw=3.2,solid_capstyle="butt",zorder=12)
for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.2,zorder=12)
T(bx+L+8,by,"500 km (main map)",9.5,INK,"bold",fam=SANS,ha="left",zorder=12)
# county callout boxes (Malaysia style)
def cbox(x0,y0,g,lo,la,w=168,short=None,anchor=None):
    a,b=cl(g,short); r=CROW.loc[g]
    ax.add_patch(Rectangle((x0,y0),w,36,facecolor="white",edgecolor="#E3C7B4",lw=1.0,zorder=13))
    ax.add_patch(Rectangle((x0,y0),9,36,facecolor=col(r.sh),edgecolor="none",zorder=14))
    ax.text(x0+15,y0+11,a,fontsize=8.6,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=14)
    ax.text(x0+15,y0+26,b,fontsize=8.4,fontfamily=SANS,color=DARK,fontweight="bold",va="center",zorder=14)
    x,y=TM(lo,la)
    if anchor=="left": ax_,ay_=x0,y0+18
    elif y<y0: ax_,ay_=min(max(x,x0+12),x0+w-12),y0
    else: ax_,ay_=min(max(x,x0+12),x0+w-12),y0+36
    ax.plot([x,ax_],[y,ay_],color="#222",lw=0.8,zorder=12); ax.add_patch(Circle((x,y),2.3,color="#222",zorder=12))
RX=RC+4; RW=MX1-RX-6
RB=[('17031',-87.75,41.84,"Cook (Chicago), IL"),('36005',-73.87,40.85,"Bronx, NY"),('36047',-73.95,40.64,"Kings (Brooklyn), NY"),('48113',-96.78,32.77,"Dallas, TX"),('12086',-80.5,25.6,"Miami-Dade, FL")]
RB=sorted(RB,key=lambda r:-r[2])
for k,(g,lo,la,sh_) in enumerate(RB):
    cbox(RX,MY0+40+k*44,g,lo,la,w=RW,short=sh_,anchor='left')
LB=[]
for (g,lo,la,sh_),(x0,y0) in zip([('48029',-98.5,29.45,'Bexar, TX'),('48201',-95.4,29.86,'Harris, TX'),('48427',-98.7,26.55,'Starr, TX (top)'),('48215',-98.2,26.3,'Hidalgo, TX')],[(455,578),(578,578),(455,622),(578,622)]):
    cbox(x0,y0,g,lo,la,w=118,short=sh_)
for g,lo,la,sh_,(x0,y0) in LB: cbox(x0,y0,g,lo,la,w=172,short=sh_)
BB=[('06037',-118.25,34.05,'Los Angeles, CA'),('06071',-116.6,34.6,'San Bernardino, CA'),('06065',-116.0,33.75,'Riverside, CA'),('04013',-112.1,33.45,'Maricopa (Phoenix), AZ'),('35001',-106.65,35.08,'Bernalillo (ABQ), NM'),('48141',-106.4,31.8,'El Paso, TX')]
for k,(g,lo,la,sh_) in enumerate(BB):
    cbox(MX0+358+(k%3)*158,BY+12+(k//3)*62,g,lo,la,w=152,short=sh_)
METROS=[("Atlanta",-84.39,33.75),("Washington DC · Prince George's",-76.95,38.88),("Baltimore",-76.62,39.30),("Philadelphia",-75.16,39.98),
 ("New York City · Newark",-73.95,40.73),("Chicago",-87.68,41.80),("Detroit",-83.10,42.38),("Houston",-95.40,29.76),("Memphis",-90.00,35.10),("Jackson",-90.18,32.30)]
MAPEND=MY0+MAPH
Y=MAPEND+16
NPR=int(SROW.loc['72'].hispanic)
cards=[(fmtc(NH),f"Hispanic or Latino · {NH/NT*100:.1f}% of the US","(50 states + DC; excl. Puerto Rico)"),
 (fmtc(int(byc0.iloc[0].hispanic)),f"in California · {byc0.iloc[0].hispanic/NH*100:.1f}% of US total","largest of any state"),
 (f"{TOPS.sh:.1f}%","New Mexico: highest state share","highest of 50 states + DC"),
 (str(int((cs0.sh>=50).sum())),"majority-Hispanic counties",f"of {len(cs0):,} (excl. PR)")]
cw=(W-40-30)/4
for i,(big,a,b) in enumerate(cards):
    x0=20+i*(cw+10)
    ax.add_patch(Rectangle((x0,Y),cw,92,facecolor="#FFF1E6",edgecolor="#F2B58A",lw=1.2))
    T(x0+cw/2,Y+28,big,24,DARK,"bold"); T(x0+cw/2,Y+58,a,9.6,INK,"bold",fam=SANS); T(x0+cw/2,Y+76,b,8.4,MUTED,fam=SANS)
LY=Y+110
gx0,gx1,gy=40,520,LY+34
ax.imshow(np.linspace(0,1,256).reshape(1,-1),cmap=CM,extent=(gx0,gx1,gy+22,gy),aspect="auto",zorder=3); ax.set_xlim(0,W); ax.set_ylim(H,0)
ax.add_patch(Rectangle((gx0,gy),gx1-gx0,22,fill=False,ec=LINE,lw=1,zorder=4))
for v in (0,20,40,60,80,VMAX):
    xx=gx0+(gx1-gx0)*v/VMAX
    ax.plot([xx,xx],[gy+22,gy+30],color=INK,lw=1.2); T(xx,gy+44,f"{v:.0f}%" if v<VMAX else f"{VMAX:.1f}%",11,INK,fam=SANS,ha="center" if v<VMAX else "right")
T(gx0,gy-16,f"Hispanic or Latino share (linear, 0 → {VMAX:.1f}%)",13,INK,"bold",ha="left",fam=SANS)
T(gx0,gy+66,f"Full colour = {VMAX:.1f}%, {TOPC['name']}, Texas (highest county).",9.4,INK,ha="left",fam=SANS)
T(gx0,gy+86,"One linear scale for all counties, Alaska, Hawaii and Puerto Rico.",9.4,INK,ha="left",fam=SANS)
ax.add_patch(Rectangle((gx0,gy+100),26,16,facecolor=NEUT,edgecolor=LINE,lw=1)); T(gx0+34,gy+108,"No population / not shown",9.2,INK,ha="left",fam=SANS)
NBX=560; NW=490
ax.add_patch(Rectangle((NBX,LY),NW,182,facecolor="#FFF5D6",edgecolor="#E3B93A",lw=1.6))
notes=["CAVEATS",
"• Hispanic or Latino origin is SELF-IDENTIFIED and is an",
"   ETHNICITY, not a race: Hispanic people can be of any race.",
"• Map = Hispanic or Latino total (P.L. 94-171 table P2).",
"• Shares = Hispanic ÷ total population of the area.",
"• 2020 data; counties as of 2020 (CT’s 8 old counties).",
"• National figures exclude Puerto Rico (shown in its inset):",
f"   PR {NPR:,} Hispanic ({float(SROW.loc['72'].sh):.1f}%).",
"• Counts are census counts, not estimates."]
for i,t_ in enumerate(notes): T(NBX+12,LY+16+i*19.5,t_,9.5,INK,"bold" if i==0 else "normal",ha="left",fam=SANS)
CYT=LY+200
T(W/2,CYT+10,"States (50 + DC): Hispanic or Latino population, 2020",15,NAVY,"bold")
s2=US.copy(); bys=s2.sort_values('sh',ascending=False); byc=s2.sort_values('hispanic',ascending=False)
cols3=[("Top 12 by share",bys.head(12)),("Top 12 by count",byc.head(12)),("Lowest 12 by share",bys.tail(12).iloc[::-1])]
cw3=(W-48)/3
for ci,(ttl,df) in enumerate(cols3):
    x0=24+ci*(cw3+0)
    ax.add_patch(Rectangle((x0-4,CYT+26),cw3-8,20,color="#E6EAF2"))
    T(x0+4,CYT+36,ttl,9.5,MUTED,"bold",ha="left",fam=SANS); T(x0+cw3-80,CYT+36,"Hispanic",9.5,MUTED,"bold",ha="right",fam=SANS); T(x0+cw3-16,CYT+36,"Share",9.5,MUTED,"bold",ha="right",fam=SANS)
    for k,(_,r) in enumerate(df.iterrows()):
        y=CYT+60+k*18.5
        ax.add_patch(Rectangle((x0,y-7),18,14,facecolor=col(r.sh),edgecolor=LINE,lw=0.8))
        nm=r['name'].replace("District of Columbia","Washington DC")
        T(x0+24,y,nm,9.8,INK,ha="left",fam=SANS); T(x0+cw3-80,y,fmtc(r.hispanic),9.8,INK,"bold",ha="right",fam=SANS); T(x0+cw3-16,y,f"{r.sh:.1f}%",9.8,INK,ha="right",fam=SANS)
TY=CYT+60+12*18.5
T(W/2,TY+2,f"US total {NH:,} Hispanic or Latino of {NT:,} ({NH/NT*100:.2f}%). Puerto Rico: {NPR:,} ({float(SROW.loc['72'].sh):.1f}%).",9.0,MUTED,fam=SANS)
RY=TY+24
T(W/2,RY+10,"Counties: highest Hispanic share and largest Hispanic population, 2020",15,NAVY,"bold")
ab={v:k for k,v in {}.items()}
STAB={'New Mexico':'NM','Colorado':'CO','Oregon':'OR','Utah':'UT','Kansas':'KS','Idaho':'ID','Mississippi':'MS','Alabama':'AL','Virginia':'VA','Georgia':'GA','Illinois':'IL','Texas':'TX','California':'CA','New York':'NY','Michigan':'MI','Pennsylvania':'PA','Maryland':'MD','Florida':'FL','Tennessee':'TN','Louisiana':'LA','South Carolina':'SC','North Carolina':'NC','Arkansas':'AR','District of Columbia':'DC','Ohio':'OH','New Jersey':'NJ','Missouri':'MO','Wisconsin':'WI','Minnesota':'MN','Indiana':'IN','Arizona':'AZ','Nevada':'NV','Kentucky':'KY','Massachusetts':'MA','Washington':'WA','Delaware':'DE','Connecticut':'CT'}
cs=C_[C_.st!='Puerto Rico']
top=[("Top 14 by share",cs.sort_values('sh',ascending=False).head(14)),("Top 14 by Hispanic population",cs.sort_values('hispanic',ascending=False).head(14))]
for ci,(ttl,df) in enumerate(top):
    x0=(24,552)[ci]
    ax.add_patch(Rectangle((x0-4,RY+26),512,20,color="#E6EAF2"))
    T(x0+4,RY+36,ttl,9.5,MUTED,"bold",ha="left",fam=SANS); T(x0+400,RY+36,"Hispanic",9.5,MUTED,"bold",ha="right",fam=SANS); T(x0+488,RY+36,"Share",9.5,MUTED,"bold",ha="right",fam=SANS)
    for k,(_,r) in enumerate(df.iterrows()):
        y=RY+60+k*18.5
        ax.add_patch(Rectangle((x0,y-7),18,14,facecolor=col(r.sh),edgecolor=LINE,lw=0.8))
        nm=r['name'].replace(" County","").replace("District of Columbia","Washington")
        if r['name'].endswith("city"): nm=r['name']
        T(x0+24,y,f"{k+1}. {nm}, {STAB.get(r.st,r.st)}",9.8,INK,ha="left",fam=SANS); T(x0+400,y,f"{int(r.hispanic):,}",9.8,INK,"bold",ha="right",fam=SANS); T(x0+488,y,f"{r.sh:.1f}%",9.8,INK,ha="right",fam=SANS)
RYE=RY+60+14*18.5
print('RYE',RYE)
ZS=3.0
from shapely.strtree import STRtree
TG=[g for _,_,g in trc]; TT=STRtree(TG)
C5=[g for _,_,g in cty5]; CT=STRtree(C5); C5I={g:i for i,(g,_,_) in enumerate(cty5)}
def window(x0,y0,w,h,title,num,clon,clat,labels,city=(),stat='',ZS=3.0,lsz=9.3,sbkm=20):
    th=30; my=y0+th; mh=h-th
    ax.add_patch(Rectangle((x0,my),w,mh,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
    clip=Rectangle((x0,my),w,mh,transform=ax.transData)
    f=mk(clon,clat)
    def Ti(lo,la):
        xy=f(lo,la); return x0+w/2+xy[0]*ZS, my+mh/2-xy[1]*ZS
    dlat=mh/ZS/111.2/2+.05; dlon=w/ZS/(111.3*math.cos(math.radians(clat)))/2+.05
    bb=sbox(clon-dlon,clat-dlat,clon+dlon,clat+dlat)
    for i in CT.query(bb): draw_geom(C5[i].intersection(bb),Ti,col(CSH[cty5[i][0]]),ec="none",z=2,clip=clip)
    for i in TT.query(bb):
        v=TSH.get(trc[i][0],float('nan')); draw_geom(TG[i].intersection(bb),Ti,col(v),ec=col(v),lw=0.25,z=3,clip=clip)
    for i in CT.query(bb): draw_geom(C5[i].intersection(bb),Ti,None,ec="#3A1407",lw=1.15,z=4,clip=clip,fill=False)
    for g,n,s_ in sta5:
        if s_.intersects(bb): draw_geom(s_.intersection(bb),Ti,None,ec=NAVY,lw=2.2,z=5,clip=clip,fill=False)
    ax.add_patch(Rectangle((x0,y0),w,th,color=NAVY,zorder=8)); badge(num,x0+17,y0+th/2,r=11,z=9)
    ax.text(x0+36,y0+th/2,title,fontsize=12.5,fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
    ax.text(x0+w-8,y0+th/2,stat,fontsize=8.3,fontfamily=SANS,fontweight="bold",color="#C9D3E3",ha="right",va="center",zorder=9)
    for (lo,la,t_) in city:
        x,y=Ti(lo,la); lab(x,y,t_,8,"#3E3550",weight="bold",z=9,clip=clip)
    for L_ in labels:
        g,short,dx,dy=L_[:4]; anc=L_[4] if len(L_)>4 else None
        r=CROW.loc[g]
        if anc: ax_,ay_=Ti(*anc)
        else:
            p=C5[C5I[g]].intersection(bb).representative_point(); ax_,ay_=Ti(p.x,p.y)
        tx,ty=ax_+dx,ay_+dy
        if dx or dy:
            ln,=ax.plot([ax_,tx],[ay_,ty],color="#111",lw=0.9,zorder=10); ln.set_clip_path(clip)
            c=Circle((ax_,ay_),2.4,color="#111",zorder=10); ax.add_patch(c); c.set_clip_path(clip)
        lab(tx,ty,f"{short}\n{fmtc(int(r.hispanic))} · {r.sh:.1f}%",lsz,INK,z=11,clip=clip)
    bx,by=x0+16,y0+h-16; L=sbkm*ZS
    ax.plot([bx,bx+L],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
    for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.5,zorder=12)
    ax.text(bx+L+8,by,f"{sbkm} km",fontsize=10.5,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground="white")])
def pstat(codes):
    h=sum(int(CROW.loc[c].hispanic) for c in codes); tt=sum(int(CROW.loc[c].total) for c in codes); return f"labelled counties: {fmtc(h)} · {h/tt*100:.0f}%"
P=[("Miami · S. Florida",-80.3,25.95,[('12086','Miami-Dade',60,40,(-80.35,25.75)),('12011','Broward',70,-20,(-80.25,26.15))],[(-80.32,25.86,"HIALEAH")]),
("Phoenix",-112.05,33.48,[('04013','Maricopa',-90,-70,(-112.1,33.42)),('04021','Pinal',40,30)],[(-112.07,33.45,"PHOENIX")]),
("LA · Inland Empire",-117.75,34.0,[('06037','Los Angeles',-70,-50,(-118.2,34.0)),('06059','Orange',20,30),('06071','San Bernardino',30,-40,(-117.3,34.1)),('06065','Riverside',40,30,(-117.4,33.9))],[(-118.2,33.98,"E. LA")]),
("Houston",-95.40,29.76,[('48201','Harris',-80,-60,(-95.36,29.72)),('48157','Fort Bend',-40,30),('48339','Montgomery',0,0),('48039','Brazoria',0,30)],[(-95.36,29.74,"E. HOUSTON")]),
("Phoenix",-112.05,33.48,[('04013','Maricopa',-90,-70,(-112.1,33.42)),('04021','Pinal',40,30)],[(-112.07,33.45,"PHOENIX")]),
("LA · Inland Empire",-117.75,34.0,[('06037','Los Angeles',-70,-50,(-118.2,34.0)),('06059','Orange',20,30),('06071','San Bernardino',30,-40,(-117.3,34.1)),('06065','Riverside',40,30,(-117.4,33.9))],[(-118.2,33.98,"E. LA")]),
("New York City · Newark",-73.97,40.76,[('36005','Bronx',50,-30),('36081','Queens',70,10),('36047','Brooklyn',30,40),('36061','Manhattan',-20,-60),('34017','Hudson',-60,40),('34031','Passaic',-40,-30)]),
("Rio Grande Valley",-97.85,26.25,[('48215','Hidalgo',60,-70,(-98.2,26.25)),('48061','Cameron',40,-40,(-97.6,26.1)),('48489','Willacy',50,-45),('48427','Starr',50,75,(-98.55,26.35))]),
("Laredo · Webb County",-99.45,27.55,[('48479','Webb',60,-50,(-99.48,27.53)),('48505','Zapata',0,0)],[(-99.5,27.5,"LAREDO")]),
("Chicago",-87.75,41.85,[('17031','Cook',60,-65,(-87.72,41.82)),('17043','DuPage',-20,-20),('17097','Lake IL',30,20),('18089','Lake IN',50,40)],[(-87.72,41.84,"LITTLE VILLAGE · PILSEN")]),
("Albuquerque",-106.65,35.0,[('35001','Bernalillo',60,-50,(-106.62,35.1)),('35061','Valencia',30,30),('35043','Sandoval',-40,-20,(-106.7,35.3))],[(-106.65,35.08,"ALBUQUERQUE")])]
_seen=set(); _P=[]
for pp in P:
    if pp[0] in _seen or pp[0].startswith('New York'): continue
    _seen.add(pp[0]); _P.append(pp)
P=_P; print([pp[0] for pp in P])
PW=510; PH=380; IY=RYE+24
T(W/2,IY+8,"Cut-outs: biggest Hispanic population centres (census tracts, county lines bold; 3.0 px/km, NYC 11 px/km)",13,NAVY,"bold")
IY+=26
NYCL=[('36005','Bronx',120,-40,(-73.88,40.85)),('36061','Manhattan',-30,-150,(-73.97,40.78)),('36081','Queens',90,40,(-73.82,40.71)),('36047','Brooklyn',30,90,(-73.95,40.65)),('36085','Staten Island',-60,60,(-74.15,40.58)),('34017','Hudson NJ',-110,10,(-74.06,40.73)),('34013','Essex (Newark) NJ',-80,-40,(-74.2,40.76))]
nb=['36005','36061','36081','36047','36085']; h=sum(int(CROW.loc[c].hispanic) for c in nb); tt=sum(int(CROW.loc[c].total) for c in nb)
window(20,IY,1040,760,"New York City: the five boroughs",1,-73.94,40.71,NYCL,[(-73.94,40.80,"EAST HARLEM"),(-73.93,40.84,"WASH. HEIGHTS"),(-73.88,40.75,"JACKSON HTS · CORONA")],stat=f"NYC: {h:,} Hispanic of {tt:,} ({h/tt*100:.1f}%) · tracts · 11 px/km",ZS=11.0,lsz=11,sbkm=5)
IY+=772
for k,pp in enumerate(P):
    ttl,lo,la,lbl=pp[:4]; cityl=pp[4] if len(pp)>4 else ()
    window(20+(k%2)*530,IY+(k//2)*(PH+12),PW,PH,ttl,k+2,lo,la,lbl,cityl,stat=pstat([l[0] for l in lbl]))
print("END",IY+((len(P)+1)//2)*(PH+12))

FOOT=H-30
ax.add_patch(Rectangle((0,FOOT),W,30,color=NAVY))
T(16,FOOT+15,"Source: US Census Bureau, 2020 Census (P.L. 94-171).",8.8,"#C9D3E3",ha="left",fam=SANS)
T(W-16,FOOT+15,HANDLE,13,"white","bold",ha="right",fam=SANS)
fig.savefig("hispanic_usa_map_v3.png",dpi=200,facecolor=BG)
