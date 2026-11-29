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
NAVY="#0B2545"; ACC="#6A1B9A"; BG="#EEF1F6"; INK="#17202E"; MUTED="#5A6270"; LINE="#D3D8E2"; SEA="#E3EEF8"; NEUT="#DAD9D4"; DARK="#2E0854"
HANDLE="@youngsirmuda"
d=pd.read_csv('pl2020_county_state.csv',dtype={'geoid':str}); t=pd.read_csv('pl2020_tract.csv',dtype={'geoid':str})
for x in (d,t): x['sh']=np.where(x.total>0,x.black_alone/x.total.clip(lower=1)*100,np.nan)
S_=d[d.sumlev==40].copy(); C_=d[d.sumlev==50].copy()
STN=dict(zip(S_.geoid,S_.name)); C_['st']=C_.geoid.str[:2].map(STN)
CSH=dict(zip(C_.geoid,C_.sh)); TSH=dict(zip(t.geoid,t.sh)); CROW=C_.set_index('geoid')
US=S_[S_.geoid!='72']; NT=US.total.sum(); NB=US.black_alone.sum(); NA=US.black_aic.sum(); NNH=US.nh_black_alone.sum()
VMAX=float(C_.sh.max()); TOPC=C_.loc[C_.sh.idxmax()]
CM=LinearSegmentedColormap.from_list("bk",["#FAF6FC","#DCC9E8","#AE86CC","#7442A6","#3A0C6E"])
col=lambda v: NEUT if v is None or (isinstance(v,float) and math.isnan(v)) else CM(min(max(v,0),VMAX)/VMAX)
cty=pickle.load(open('county20.pkl','rb')); sta=pickle.load(open('state20.pkl','rb'))
cty5=pickle.load(open('county5.pkl','rb')); sta5=pickle.load(open('state5.pkl','rb')); trc=pickle.load(open('tract.pkl','rb'))
print("national",NT,NB,NA,NNH,"VMAX",VMAX,TOPC['name'])
W=1080; H=int(open("H.txt").read()) if __import__("os").path.exists("H.txt") else 4700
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
T(W/2,34,"Where Black Americans Live",31,"white","bold")
T(W/2,68,f"Black or African American alone, share of county population · 2020 Census (P.L. 94-171) · one scale: 0% → {VMAX:.1f}% = full colour",11,"#C9D3E3",fam=SANS)
PY0=106
ax.add_patch(Rectangle((10,PY0-4),W-20,H-30-PY0+4,facecolor="white",edgecolor=LINE,lw=1.2))
AB={'01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL','13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME','24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH','34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI','45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY','72':'PR'}
SROW=S_.set_index('geoid')
def sl(f): r=SROW.loc[f]; return f"{AB[f]} {r.sh:.1f}%\n{fmtc(int(r.black_alone))}"
def cl(g,short=None):
    r=CROW.loc[g]; return (short or r['name'].replace(" County","")+", "+AB[g[:2]]), f"{fmtc(int(r.black_alone))} · {r.sh:.1f}%"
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
    draw_geom(s,TM,col(CSH[g]),ec="#9B95A8",lw=0.22,z=3,clip=mclip)
for g,n,s in cont: draw_geom(s,TM,None,ec=NAVY,lw=0.9,z=4,clip=mclip,fill=False)
# state labels
NUDGE={'12':(-81.6,28.4),'22':(-92.4,31.0),'26':(-84.7,43.4),'06':(-119.8,37.0),'36':(-75.3,42.8),'42':(-77.6,40.9),'51':(-78.6,37.5),'37':(-79.3,35.5),'21':(-85.3,37.5),'47':(-86.4,35.8),'39':(-82.8,40.3),'18':(-86.2,39.8),'17':(-89.2,40.0),'55':(-89.8,44.6),'54':(-80.7,38.7),'23':(-69.2,45.3),'45':(-80.9,33.9),'13':(-83.4,32.7),'01':(-86.8,32.8),'28':(-89.7,32.7),'05':(-92.4,34.9),'48':(-99.0,31.3),'53':(-120.4,47.4),'16':(-114.6,44.0),'27':(-94.4,46.0),'24':None,'10':None,'11':None,'34':None,'09':None,'44':None,'25':None,'33':None,'50':None}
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
        if g[:2] in codes: draw_geom(s,Ti,col(CSH[g]),ec="#9B95A8",lw=0.25,z=6,clip=clip)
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
subinset(MX1-168,BY,162,BOTB-10,prp,S*2.4,px_,py_,('72',),"PUERTO RICO (×2.4)","PR "+f"{float(SROW.loc['72'].sh):.1f}% · {fmtc(int(SROW.loc['72'].black_alone))}")
bx,by=MX0+16,MY0+18; L=500*S
ax.plot([bx,bx+L],[by,by],color=INK,lw=3.2,solid_capstyle="butt",zorder=12)
for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.2,zorder=12)
T(bx+L+8,by,"500 km (main map)",9.5,INK,"bold",fam=SANS,ha="left",zorder=12)
# county callout boxes (Malaysia style)
def cbox(x0,y0,g,lo,la,w=168,short=None,anchor=None):
    a,b=cl(g,short); r=CROW.loc[g]
    ax.add_patch(Rectangle((x0,y0),w,36,facecolor="white",edgecolor="#C9C3D6",lw=1.0,zorder=13))
    ax.add_patch(Rectangle((x0,y0),9,36,facecolor=col(r.sh),edgecolor="none",zorder=14))
    ax.text(x0+15,y0+11,a,fontsize=8.6,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=14)
    ax.text(x0+15,y0+26,b,fontsize=8.4,fontfamily=SANS,color=DARK,fontweight="bold",va="center",zorder=14)
    x,y=TM(lo,la)
    if anchor=="left": ax_,ay_=x0,y0+18
    elif y<y0: ax_,ay_=min(max(x,x0+12),x0+w-12),y0
    else: ax_,ay_=min(max(x,x0+12),x0+w-12),y0+36
    ax.plot([x,ax_],[y,ay_],color="#222",lw=0.8,zorder=12); ax.add_patch(Circle((x,y),2.3,color="#222",zorder=12))
RX=RC+4; RW=MX1-RX-6
RB=[('36005',-73.87,40.85,"Bronx, NY"),('36047',-73.95,40.64,"Kings (Brooklyn), NY"),('34013',-74.25,40.79,None),('42101',-75.13,40.0,None),('24033',-76.85,38.83,None),('11001',-77.03,38.9,"Washington, DC"),('24510',-76.61,39.30,"Baltimore city, MD"),('13121',-84.47,33.79,None),('12011',-80.45,26.15,None),('22071',-90.0,30.0,'Orleans (N.O.), LA'),('28049',-90.4,32.27,'Hinds (Jackson), MS'),('28021',-91.0,31.97,'Claiborne, MS (top share)')]
for k,(g,lo,la,sh_) in enumerate(RB):
    cbox(RX,MY0+40+k*44,g,lo,la,w=RW,short=sh_,anchor='left')
LB=[('17031',-87.75,41.84,None,(170,MY0+40)),('26163',-83.25,42.28,None,(350,MY0+40)),('47157',-89.9,35.18,"Shelby (Memphis), TN",(530,MY0+40))]
for g,lo,la,sh_,(x0,y0) in LB: cbox(x0,y0,g,lo,la,w=172,short=sh_)
BB=[('48201',-95.4,29.86,None),('48113',-96.78,32.77,None),('06037',-118.2,34.05,None)]
for k,(g,lo,la,sh_) in enumerate(BB):
    cbox(MX0+358+(k%2)*230,BY+20+(k//2)*50,g,lo,la,w=224,short=sh_)
METROS=[("Atlanta",-84.39,33.75),("Washington DC · Prince George's",-76.95,38.88),("Baltimore",-76.62,39.30),("Philadelphia",-75.16,39.98),
 ("New York City · Newark",-73.95,40.73),("Chicago",-87.68,41.80),("Detroit",-83.10,42.38),("Houston",-95.40,29.76),("Memphis",-90.00,35.10),("Jackson",-90.18,32.30)]
MAPEND=MY0+MAPH
Y=MAPEND+16
cards=[(fmtc(NB),f"Black alone · {NB/NT*100:.1f}% of the US","(50 states + DC; excl. Puerto Rico)"),
 (fmtc(NA),f"Alone or in combination · {NA/NT*100:.1f}%","incl. multiracial Black Americans"),
 (fmtc(NB-NNH),"Hispanic & Black alone",f"{(NB-NNH)/NB*100:.1f}% of Black alone; non-Hisp. {fmtc(NNH)}"),
 (str(int((C_.sh>=50).sum())),"majority-Black counties","of 3,143 (+PR); 25 in Mississippi")]
cw=(W-40-30)/4
for i,(big,a,b) in enumerate(cards):
    x0=20+i*(cw+10)
    ax.add_patch(Rectangle((x0,Y),cw,92,facecolor="#F4EEF8",edgecolor="#CDB8DD",lw=1.2))
    T(x0+cw/2,Y+28,big,24,DARK,"bold"); T(x0+cw/2,Y+58,a,9.6,INK,"bold",fam=SANS); T(x0+cw/2,Y+76,b,8.4,MUTED,fam=SANS)
LY=Y+110
gx0,gx1,gy=40,520,LY+34
ax.imshow(np.linspace(0,1,256).reshape(1,-1),cmap=CM,extent=(gx0,gx1,gy+22,gy),aspect="auto",zorder=3); ax.set_xlim(0,W); ax.set_ylim(H,0)
ax.add_patch(Rectangle((gx0,gy),gx1-gx0,22,fill=False,ec=LINE,lw=1,zorder=4))
for v in (0,20,40,60,VMAX):
    xx=gx0+(gx1-gx0)*v/VMAX
    ax.plot([xx,xx],[gy+22,gy+30],color=INK,lw=1.2); T(xx,gy+44,f"{v:.0f}%" if v<VMAX else f"{VMAX:.1f}%",11,INK,fam=SANS,ha="center" if v<VMAX else "right")
T(gx0,gy-16,f"Black alone share (linear, 0 → {VMAX:.1f}%)",13,INK,"bold",ha="left",fam=SANS)
T(gx0,gy+66,f"Full colour = {VMAX:.1f}%, {TOPC['name']}, Mississippi (highest county).",9.4,INK,ha="left",fam=SANS)
T(gx0,gy+86,"Cut-outs use census tracts on the same scale; tracts above it show full colour.",9.4,INK,ha="left",fam=SANS)
ax.add_patch(Rectangle((gx0,gy+100),26,16,facecolor=NEUT,edgecolor=LINE,lw=1)); T(gx0+34,gy+108,"No population / not shown",9.2,INK,ha="left",fam=SANS)
NBX=560; NW=490
ax.add_patch(Rectangle((NBX,LY),NW,182,facecolor="#FFF5D6",edgecolor="#E3B93A",lw=1.6))
notes=["CAVEATS",
"• Race is SELF-IDENTIFIED on the 2020 Census form.",
"• Map = Black or African American ALONE (one race only). Alone",
"   or in combination adds multiracial people: 46.94M (14.2%).",
"• Hispanic origin is a separate question: Black alone includes",
f"   {fmtc(NB-NNH)} Hispanic Black people (they also count as Hispanic).",
"• Shares = Black alone ÷ total population of the area.",
"• 2020 data; counties as of 2020 (CT’s 8 old counties).",
"• National figures exclude Puerto Rico (shown in its inset)."]
for i,t_ in enumerate(notes): T(NBX+12,LY+16+i*19.5,t_,9.5,INK,"bold" if i==0 else "normal",ha="left",fam=SANS)
CYT=LY+200
T(W/2,CYT+10,"States (50 + DC): Black or African American alone, 2020",15,NAVY,"bold")
s2=US.copy(); bys=s2.sort_values('sh',ascending=False); byc=s2.sort_values('black_alone',ascending=False)
cols3=[("Top 12 by share",bys.head(12)),("Top 12 by count",byc.head(12)),("Lowest 12 by share",bys.tail(12).iloc[::-1])]
cw3=(W-48)/3
for ci,(ttl,df) in enumerate(cols3):
    x0=24+ci*(cw3+0)
    ax.add_patch(Rectangle((x0-4,CYT+26),cw3-8,20,color="#E6EAF2"))
    T(x0+4,CYT+36,ttl,9.5,MUTED,"bold",ha="left",fam=SANS); T(x0+cw3-80,CYT+36,"Black",9.5,MUTED,"bold",ha="right",fam=SANS); T(x0+cw3-16,CYT+36,"Share",9.5,MUTED,"bold",ha="right",fam=SANS)
    for k,(_,r) in enumerate(df.iterrows()):
        y=CYT+60+k*18.5
        ax.add_patch(Rectangle((x0,y-7),18,14,facecolor=col(r.sh),edgecolor=LINE,lw=0.8))
        nm=r['name'].replace("District of Columbia","Washington DC")
        T(x0+24,y,nm,9.8,INK,ha="left",fam=SANS); T(x0+cw3-80,y,fmtc(r.black_alone),9.8,INK,"bold",ha="right",fam=SANS); T(x0+cw3-16,y,f"{r.sh:.1f}%",9.8,INK,ha="right",fam=SANS)
TY=CYT+60+12*18.5
T(W/2,TY+2,f"US total {NB:,} Black alone of {NT:,} ({NB/NT*100:.2f}%). Puerto Rico: {int(S_[S_.geoid=='72'].black_alone.iloc[0]):,} ({float(S_[S_.geoid=='72'].sh.iloc[0]):.1f}%; alone-or-combination 17.5%).",9.0,MUTED,fam=SANS)
RY=TY+24
T(W/2,RY+10,"Counties: highest Black share and largest Black population, 2020",15,NAVY,"bold")
ab={v:k for k,v in {}.items()}
STAB={'Mississippi':'MS','Alabama':'AL','Virginia':'VA','Georgia':'GA','Illinois':'IL','Texas':'TX','California':'CA','New York':'NY','Michigan':'MI','Pennsylvania':'PA','Maryland':'MD','Florida':'FL','Tennessee':'TN','Louisiana':'LA','South Carolina':'SC','North Carolina':'NC','Arkansas':'AR','District of Columbia':'DC','Ohio':'OH','New Jersey':'NJ','Missouri':'MO','Wisconsin':'WI','Minnesota':'MN','Indiana':'IN','Arizona':'AZ','Nevada':'NV','Kentucky':'KY','Massachusetts':'MA','Washington':'WA','Delaware':'DE','Connecticut':'CT'}
cs=C_[C_.st!='Puerto Rico']
top=[("Top 14 by share",cs.sort_values('sh',ascending=False).head(14)),("Top 14 by Black population",cs.sort_values('black_alone',ascending=False).head(14))]
for ci,(ttl,df) in enumerate(top):
    x0=(24,552)[ci]
    ax.add_patch(Rectangle((x0-4,RY+26),512,20,color="#E6EAF2"))
    T(x0+4,RY+36,ttl,9.5,MUTED,"bold",ha="left",fam=SANS); T(x0+400,RY+36,"Black",9.5,MUTED,"bold",ha="right",fam=SANS); T(x0+488,RY+36,"Share",9.5,MUTED,"bold",ha="right",fam=SANS)
    for k,(_,r) in enumerate(df.iterrows()):
        y=RY+60+k*18.5
        ax.add_patch(Rectangle((x0,y-7),18,14,facecolor=col(r.sh),edgecolor=LINE,lw=0.8))
        nm=r['name'].replace(" County","").replace("District of Columbia","Washington")
        if r['name'].endswith("city"): nm=r['name']
        T(x0+24,y,f"{k+1}. {nm}, {STAB.get(r.st,r.st)}",9.8,INK,ha="left",fam=SANS); T(x0+400,y,f"{int(r.black_alone):,}",9.8,INK,"bold",ha="right",fam=SANS); T(x0+488,y,f"{r.sh:.1f}%",9.8,INK,ha="right",fam=SANS)
RYE=RY+60+14*18.5
ZS=3.0
from shapely.strtree import STRtree
TG=[g for _,_,g in trc]; TT=STRtree(TG)
C5=[g for _,_,g in cty5]; CT=STRtree(C5); C5I={g:i for i,(g,_,_) in enumerate(cty5)}
def window(x0,y0,w,h,title,num,clon,clat,labels,city=()):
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
    for i in CT.query(bb): draw_geom(C5[i].intersection(bb),Ti,None,ec="#1E1A2B",lw=1.15,z=4,clip=clip,fill=False)
    for g,n,s_ in sta5:
        if s_.intersects(bb): draw_geom(s_.intersection(bb),Ti,None,ec=NAVY,lw=2.2,z=5,clip=clip,fill=False)
    ax.add_patch(Rectangle((x0,y0),w,th,color=NAVY,zorder=8)); badge(num,x0+17,y0+th/2,r=11,z=9)
    ax.text(x0+36,y0+th/2,title,fontsize=12.5,fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
    ax.text(x0+w-8,y0+th/2,"tracts · 3.0 px/km",fontsize=8.3,fontfamily=SANS,fontweight="bold",color="#C9D3E3",ha="right",va="center",zorder=9)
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
        lab(tx,ty,f"{short}\n{fmtc(int(r.black_alone))} · {r.sh:.1f}%",9.3,INK,z=11,clip=clip)
    bx,by=x0+16,y0+h-16; L=20*ZS
    ax.plot([bx,bx+L],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
    for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.5,zorder=12)
    ax.text(bx+L+8,by,"20 km",fontsize=10.5,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground="white")])
P=[("Atlanta",-84.39,33.72,[('13121','Fulton',-105,25),('13089','DeKalb',60,-30),('13063','Clayton',-60,40),('13067','Cobb',-40,-45),('13135','Gwinnett',30,-20),('13151','Henry',65,10)],[(-84.39,33.75,"ATLANTA")]),
("Washington DC · Prince George's",-76.93,38.86,[('11001','Washington DC',-70,-40),('24033',"Prince George's",70,10),('24017','Charles',30,10),('24031','Montgomery',-30,-30),('51059','Fairfax',-30,20)]),
("Baltimore",-76.62,39.31,[('24510','Baltimore city',85,-35),('24005','Baltimore Co.',-40,-40),('24003','Anne Arundel',-60,20),('24027','Howard',-70,30)]),
("Philadelphia · Camden",-75.13,39.98,[('42101','Philadelphia',-50,-50),('34007','Camden NJ',50,20),('42045','Delaware Co.',-40,30),('42091','Montgomery',-30,-20)]),
("New York City · Newark",-73.97,40.72,[('36047','Brooklyn',30,40),('36005','Bronx',50,-30),('36081','Queens',70,10),('36061','Manhattan',-20,-60),('34013','Essex (Newark)',-80,-30),('34017','Hudson',-60,40)]),
("Chicago",-87.72,41.80,[('17031','Cook',60,-65,(-87.66,41.78)),('18089','Lake IN',50,40),('17197','Will',-40,30),('17043','DuPage',-20,-20)]),
("Detroit",-83.12,42.38,[('26163','Wayne',-70,30,(-83.1,42.38)),('26125','Oakland',-40,-30),('26099','Macomb',40,-20),('26161','Washtenaw',0,0)]),
("Houston",-95.40,29.74,[('48201','Harris',-80,-60,(-95.36,29.72)),('48157','Fort Bend',-40,30),('48039','Brazoria',0,30),('48167','Galveston',30,20),('48339','Montgomery',0,0)]),
("Memphis",-90.00,35.10,[('47157','Shelby TN',60,-30,(-89.98,35.12)),('28033','DeSoto MS',30,30),('05035','Crittenden AR',-50,-20),('47047','Fayette TN',0,0)]),
("Jackson, Mississippi",-90.17,32.32,[('28049','Hinds',-60,40,(-90.2,32.3)),('28089','Madison',40,-30),('28121','Rankin',50,30),('28163','Yazoo',0,0)]),
("Los Angeles · Inland Empire",-117.95,34.0,[('06037','Los Angeles',-70,-50,(-118.3,33.95)),('06059','Orange',20,30),('06071','San Bernardino',0,0,),('06065','Riverside',0,0),('06111','Ventura',70,0)],[(-118.3,33.96,"S. LA · INGLEWOOD")]),
("SF Bay Area · Oakland",-122.2,37.85,[('06001','Alameda (Oakland)',60,40,(-122.22,37.79)),('06013','Contra Costa',50,-20),('06075','San Francisco',-70,-10),('06095','Solano',20,-30),('06081','San Mateo',75,10)])]
PW=510; PH=380; IY=RYE+24
T(W/2,IY+8,"Cut-outs: the biggest Black population centres (all at the same scale, 3.0 px/km; census tracts, county lines bold)",13,NAVY,"bold")
IY+=26
for k,pp in enumerate(P):
    ttl,lo,la,lbl=pp[:4]; cityl=pp[4] if len(pp)>4 else ()
    window(20+(k%2)*530,IY+(k//2)*(PH+12),PW,PH,ttl,k+1,lo,la,lbl,cityl)
NR=(len(P)+1)//2
FY=IY+NR*(PH+12); FH=600; FZ=0.6
ax.add_patch(Rectangle((20,FY),1040,FH,facecolor="white",edgecolor=NAVY,lw=1.6,zorder=1))
ax.add_patch(Rectangle((20,FY),1040,30,color=NAVY,zorder=8)); badge(len(P)+1,37,FY+15,r=11,z=9)
ax.text(56,FY+15,"The Black Belt & Mississippi Delta (flagged: too big for the cut-out scale)",fontsize=13,fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
my=FY+30; mh=FH-30
clip=Rectangle((20,my),1040,mh,transform=ax.transData)
ax.add_patch(Rectangle((20,my),1040,mh,facecolor=SEA,zorder=1))
f=mk(-85.6,33.4)
def Tb(lo,la):
    xy=f(lo,la); return 540+xy[0]*FZ, my+mh/2-xy[1]*FZ
bb=sbox(-98,25,-73,41)
for g,n,s_ in cty5:
    if s_.intersects(bb) and g[:2]!='72': draw_geom(s_,Tb,col(CSH[g]),ec="#8E889C",lw=0.3,z=2,clip=clip)
for g,n,s_ in sta5:
    if s_.intersects(bb): draw_geom(s_,Tb,None,ec=NAVY,lw=1.4,z=4,clip=clip,fill=False)
ax.add_patch(Rectangle((30,my+10),560,40,facecolor="#FFE9B0",edgecolor="#E3B93A",lw=1.2,zorder=11))
for i,t_ in enumerate(["FLAG: ~1,500 km from the Delta to Virginia — 3.0 px/km would need 4,500 px.","Drawn at 0.6 px/km (÷5) with counties. Badge numbers = cut-outs above."]):
    ax.text(38,my+21+i*16,t_,fontsize=8.6,fontfamily=SANS,fontweight="bold",color="#5C4300",va="center",zorder=12)
BBL=[('28021','Claiborne MS',-60,40),('28053','Humphreys MS',-80,-20),('28027','Coahoma MS',-70,-40),('01063','Greene AL',-40,-40),('01087','Macon AL',50,-30),('01085','Lowndes AL',-30,40),('13273','Terrell GA',-40,40),('13193','Macon GA',40,-40),('45027','Clarendon SC',50,30),('51730','Petersburg VA',-70,35),('37131','Northampton NC',-70,-20),('22033','E. Baton Rouge LA',-40,40)]
for g,short,dx,dy in BBL:
    r=CROW.loc[g]; p=[s for gg,_,s in cty5 if gg==g][0].representative_point(); x,y=Tb(p.x,p.y)
    ax.plot([x,x+dx],[y,y+dy],color="#111",lw=0.8,zorder=9); ax.add_patch(Circle((x,y),2.2,color="#111",zorder=9))
    lab(x+dx,y+dy,f"{short}\n{fmtc(int(r.black_alone))} · {r.sh:.1f}%",8.2,INK,z=10,clip=clip)
for k,pp in enumerate(P):
    x,y=Tb(pp[1],pp[2])
    if 30<x<1050 and my+60<y<my+mh-10: badge(k+1,x,y,r=8,z=10)
bx,by=36,my+mh-18; L=200*FZ
ax.plot([bx,bx+L],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.5,zorder=12)
ax.text(bx+L+8,by,"200 km (this panel only: 0.6 px/km)",fontsize=10,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground="white")])
IYE=FY+FH
print("IYE",IYE,"H",H)
FOOT=H-30
ax.add_patch(Rectangle((0,FOOT),W,30,color=NAVY))
T(16,FOOT+15,"Sources: US Census Bureau, 2020 Census P.L. 94-171 (P1, P2) · 2020 cartographic boundary files",8.8,"#C9D3E3",ha="left",fam=SANS)
T(W-16,FOOT+15,HANDLE,13,"white","bold",ha="right",fam=SANS)
fig.savefig("black_usa_map_v2.png",dpi=200,facecolor=BG)
