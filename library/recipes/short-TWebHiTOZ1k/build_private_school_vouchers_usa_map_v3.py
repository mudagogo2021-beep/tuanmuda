# Private school choice programs (vouchers/ESAs/tax credits) vs tuition by state — poster v2
exec(open('_ps_head.py').read())
import sys
plt.rcParams['text.parse_math']=False
from shapely.geometry import box as sbox
d=pd.read_csv('private_school_state_data.csv')
AB={'01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL','13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME','24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH','34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI','45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY'}
sta=pickle.load(open('state20.pkl','rb')); sta5=pickle.load(open('state5.pkl','rb')); cty=pickle.load(open('county20.pkl','rb')); cty5=pickle.load(open('county5.pkl','rb'))
NAME={g:n for g,n,s in sta}; d['fips']=d.state.map({n:g for g,n in NAME.items()})
R=d.set_index('fips')
exec(open('v3data.py').read())
AB2={v:k for k,v in AB.items()}
CATC={'UV':"#1B7F5B",'UT':"#7FC8A9",'LV':"#E59A3B",'TC':"#F5D58A",'TT':"#9C7FD0",'EX':"#C2185B",'OT':"#4FA3D9",'NO':"#D3D6DB"}
CATN={'UV':"Universal ESA / voucher",'UT':"Universal tax credit / other",'LV':"Limited ESA / voucher (income, need, zone, cap)",'TC':"Tax-credit scholarship only (limited)",'TT':"Town tuitioning only",'EX':"Expense tax credit/deduction only",'NO':"No private-school choice program",'OT':"Homeschool/correspondence allotment"}
def rec(g): return PS[AB[g]]
def col(g): return CATC[rec(g)['cat']] if g in AB else NEUT
def cov(g):
    a=rec(g)['amt']
    if not a: return None
    t=R.loc[g].tuition; return (a[0]/t*100,a[1]/t*100)
def covs(g):
    c=cov(g)
    if c is None: return ""
    if c[0]>=100: return "≥ avg"
    return f"{c[0]:.0f}%"+("+" if round(c[1])>round(c[0]) else "")
NAVY="#0B2545"; ACC="#C2410C"; DARK="#0B3C5D"
def k(v): return f"${v/1000:.1f}K"
def shr(g): r=R.loc[g]; return "share n/a‡" if math.isnan(r.share) else f"{r.share:.1f}%"
def amk(g):
    a=rec(g)['amt']
    if not a: return ""
    return k(a[0]) if a[0]==a[1] else f"{k(a[0])}-{a[1]/1000:.1f}K"
def sl(g):
    fs="★" if AB[g] in FSTC else ""
    t=f"{fs}{AB[g]} {k(R.loc[g].tuition)}"
    a=rec(g)['amt']
    if a: t+=f"\naward {k(a[0])}{'+' if a[1]>a[0] else ''}"
    if AB[g] in LIT: t+="\n⚖ in litigation"
    return t
HH=int(sys.argv[1]) if len(sys.argv)>1 else 2900
W=1080; H=HH
fig=plt.figure(figsize=(W/100,H/100),dpi=150); fig.patch.set_facecolor(BG)
ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(H,0); ax.axis("off")
exec(open('_ps_help.py').read())
ax.add_patch(Rectangle((0,0),W,92,color=NAVY))
T(W/2,32,"Who helps pay for private school in your state?",27,"white","bold")
T(W/2,68,"Private-school choice programs by state, 2026-27: type, award per student, and average tuition",10.5,"#C9D3E3",fam=SANS)
if 0: T(W/2,60,"Colour: school-choice program type & eligibility, 2026-27 · Label: avg private tuition / state award per private-school student · coverage %",8.8,"#C9D3E3",fam=SANS)
if 0: T(W/2,78,"coverage = award ÷ avg tuition (our calculation; + = award range, minimum shown) · ★ = state opted into the new federal scholarship tax credit",8.8,"#C9D3E3",fam=SANS)
if 0: T(W/2,68,"School-choice programs 2026-27 by type & eligibility · label: avg tuition / state amount per private-school student · coverage = amount ÷ tuition (our calc) · ★ = opted into federal tax credit",9.2,"#C9D3E3",fam=SANS)
PY0=106
ax.add_patch(Rectangle((10,PY0-4),W-20,H-30-PY0+4,facecolor="white",edgecolor=LINE,lw=1.2))
alb=albers(-96,37.5,29.5,45.5)
cont=[(g,n,s) for g,n,s in sta if g in AB and g not in('02','15')]
xs=[];ys=[]
for g,n,s in cont:
    for p in (s.geoms if hasattr(s,'geoms') else [s]):
        a=np.asarray(p.exterior.coords); x,y=alb(a[:,0],a[:,1]); xs+=list(x); ys+=list(y)
minx,maxx,miny,maxy=min(xs),max(xs),min(ys),max(ys)
MX0,MX1=20,1060; RC=1060-150; S=(RC-MX0-24)/(maxx-minx); MY0=PY0+4
CH=(maxy-miny)*S; TOPB=30; BOTB=150; MAPH=TOPB+CH+14+BOTB
def TM(lo,la):
    x,y=alb(lo,la); return MX0+12+(x-minx)*S, MY0+TOPB+(maxy-y)*S
ax.add_patch(Rectangle((MX0,MY0),MX1-MX0,MAPH,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
mclip=Rectangle((MX0,MY0),MX1-MX0,MAPH,transform=ax.transData)
for g,n,s in cont: draw_geom(s,TM,col(g),z=2,clip=mclip)
for g,n,s in cty:
    if g[:2] in AB and g[:2] not in ('02','15'): draw_geom(s,TM,None,ec="#FFFFFF",lw=0.12,z=3,clip=mclip,fill=False)
for g,n,s in cont: draw_geom(s,TM,None,ec=NAVY,lw=0.9,z=4,clip=mclip,fill=False)
def hatch_geom(g,tf,clip=None,z=5):
    for poly in rings(g):
        v=[];c=[]
        for ring in poly:
            pts=np.column_stack(tf(ring[:,0],ring[:,1])); v.extend(map(tuple,pts)); c.extend([Path.MOVETO]+[Path.LINETO]*(len(pts)-1)); c[-1]=Path.CLOSEPOLY
        pp=PathPatch(Path(v,c),facecolor="none",edgecolor="#111",hatch="////",lw=0,zorder=z); ax.add_patch(pp)
        if clip is not None: pp.set_clip_path(clip)
plt.rcParams['hatch.linewidth']=0.9
for g,n,s in cont:
    if AB[g] in LIT: hatch_geom(s,TM,mclip)
NUDGE={'12':(-81.6,28.3),'22':(-92.4,31.0),'26':(-84.7,43.4),'06':(-120.0,37.0),'36':(-75.7,42.5),'42':(-77.6,40.9),'51':(-78.6,37.5),'37':(-79.3,35.5),'21':(-85.3,37.5),'47':(-86.4,35.8),'39':(-82.5,40.75),'18':(-86.1,39.3),'17':(-89.5,40.0),'55':(-89.8,44.6),'54':(-80.7,38.7),'23':(-69.2,45.3),'45':(-80.9,33.9),'13':(-83.4,32.7),'01':(-86.6,32.5),'28':(-89.8,33.1),'05':(-92.4,34.9),'48':(-99.0,31.3),'53':(-120.4,47.4),'16':(-114.6,43.6),'27':(-94.4,46.0),
 '24':None,'10':None,'11':None,'34':None,'09':None,'44':None,'25':None,'33':None,'50':None}
for g,n,s in cont:
    if g in NUDGE and NUDGE[g] is None: continue
    if g in NUDGE: lo,la=NUDGE[g]
    else: rp=s.representative_point(); lo,la=rp.x,rp.y
    lab(*TM(lo,la),sl(g),6.8,INK,z=9,halo="white")
SMALL=[('50',-72.7,44.0,-75.6,47.9),('33',-71.6,43.6,-70.2,47.6),('25',-71.8,42.3,-68.3,43.6),('44',-71.5,41.7,-68.6,41.5),('09',-72.7,41.6,-70.8,39.9),('34',-74.5,40.1,-72.5,38.3),('10',-75.5,39.0,-73.6,36.7),('24',-76.8,39.1,-74.4,35.1),('11',-77.03,38.9,-76.0,33.5)]
for i,(g,lo,la,tlo,tla) in enumerate(sorted(SMALL,key=lambda r:-r[2])):
    x,y=TM(lo,la); tx,ty=858,334+i*33
    ax.plot([x,tx],[y,ty],color="#333",lw=0.7,zorder=8); ax.add_patch(Circle((x,y),1.8,color="#222",zorder=9))
    lab(tx,ty,sl(g),6.6,INK,z=9)
def subinset(x0,y0,w,h,proj,sc,cx,cy,codes,title,lbl):
    ax.add_patch(Rectangle((x0,y0),w,h,facecolor=SEA,edgecolor=NAVY,lw=1.0,zorder=5))
    clip=Rectangle((x0,y0),w,h,transform=ax.transData)
    def Ti(lo,la):
        lo=np.where(np.asarray(lo)>0,np.asarray(lo)-360,lo); x,y=proj(lo,la); return x0+w/2+(x-cx)*sc, y0+h/2+6-(y-cy)*sc
    for g,n,s_ in sta:
        if g in codes: draw_geom(s_,Ti,col(g),ec=NAVY,lw=0.7,z=7,clip=clip)
    ax.text(x0+5,y0+10,title,fontsize=7.6,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=8)
    ax.text(x0+w-5,y0+h-12,lbl,fontsize=7.6,fontfamily=SANS,fontweight="bold",color=INK,ha="right",va="center",zorder=8,path_effects=[pe.withStroke(linewidth=2.5,foreground="white")])
BY=MY0+MAPH-BOTB+4
akp=albers(-154,50,55,65)
subinset(MX0+6,BY,200,BOTB-10,akp,0.066,akp(-152.5,60)[0],akp(-152.5,62.6)[1],('02',),"ALASKA (÷3)",sl('02').replace("\n"," · "))
hip=albers(-157,13,8,18); hx,hy=hip(-157.4,20.6)
subinset(MX0+212,BY,150,BOTB-10,hip,S,hx,hy+30,('15',),"HAWAII",sl('15').replace("\n"," · "))
bx,by=MX0+16,MY0+16; L=500*S
ax.plot([bx,bx+L],[by,by],color=INK,lw=3.2,solid_capstyle="butt",zorder=12)
for xx in (bx,bx+L): ax.plot([xx,xx],[by-6,by+6],color=INK,lw=3.2,zorder=12)
T(bx+L+8,by,"500 km",9.5,INK,"bold",fam=SANS,ha="left",zorder=12)
# right column: largest / smallest base award (not coverage)
RX=RC+2; RW=MX1-RX-6
aw=sorted([(rec(g)['amt'][0],g) for g in AB if rec(g)['amt']],reverse=True)
def card(x0,y0,w,g,tag):
    for gg,_,s_ in sta:
        if gg==g: draw_geom(s_,TM,None,ec=ACC,lw=2.2,z=6,clip=mclip,fill=False)
    r=R.loc[g]; a=rec(g)['amt']
    ax.add_patch(Rectangle((x0,y0),w,58,facecolor="white",edgecolor="#9DB4CC",lw=1.0,zorder=13))
    ax.add_patch(Rectangle((x0,y0),9,58,facecolor=col(g),edgecolor="none",zorder=14))
    ax.text(x0+14,y0+11,tag,fontsize=7.0,fontfamily=SANS,fontweight="bold",color=ACC,va="center",zorder=14)
    ax.text(x0+14,y0+26,r.state.replace("District of Columbia","Washington DC"),fontsize=8.6,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=14)
    ax.text(x0+14,y0+43,f"${a[0]:,}{'+' if a[1]>a[0] else ''} / student",fontsize=8.2,fontfamily=SANS,fontweight="bold",color=DARK,va="center",zorder=14)
T(RX+RW/2,MY0+40,"LARGEST AWARD*",10,NAVY,"bold",fam=SANS)
for i,(c,g) in enumerate(aw[:3]): card(RX,MY0+52+i*64,RW,g,f"#{i+1} OF {len(aw)}")
T(RX+RW/2,MY0+262,"SMALLEST AWARD*",10,NAVY,"bold",fam=SANS)
for i,(c,g) in enumerate(aw[-3:][::-1]): card(RX,MY0+274+i*64,RW,g,f"#{len(aw)-i} OF {len(aw)}")
T(RX+RW/2,MY0+474,"*base award for a",7.4,MUTED,fam=SANS); T(RX+RW/2,MY0+486,"general-ed private-",7.4,MUTED,fam=SANS); T(RX+RW/2,MY0+498,"school student",7.4,MUTED,fam=SANS)
MAPEND=MY0+MAPH
Y=MAPEND+16
COUNTED=('UV','UT','LV','TC','TT')
cnt=lambda cats:[a for a,v in PS.items() if v['cat'] in cats]
c_main=cnt(COUNTED); c_all=cnt(COUNTED+('EX','OT'))
def sd(lst): n=len([a for a in lst if a!='DC']); return f"{n} states" + (" + DC" if 'DC' in lst else "")
nUV=len(cnt(('UV',)))
cards=[(sd(c_main).replace(" states",""),"states with a private-school choice program",f"{sd(c_all)} incl. IL/MN expense credits & AK allotment"),
 (f"{nUV}","universal ESA / voucher states","+ ID, OK, MT universal credits [5,7-9]"),
 ("$10,474","largest flat ESA: Texas TEFA","116,574 funded, 2026-27 [33]"),
 (f"{len(FSTC)}","states opted into federal $1,700 credit","IRS list, Oct 22 2026; credit starts 2027 [10]")]
cw=(W-40-30)/4
for i,(big,a,b) in enumerate(cards):
    x0=20+i*(cw+10)
    ax.add_patch(Rectangle((x0,Y),cw,92,facecolor="#E8F1FA",edgecolor="#9DB4CC",lw=1.2))
    T(x0+cw/2,Y+28,big,22 if len(big)<6 else 18,DARK,"bold"); T(x0+cw/2,Y+58,a,7.8,INK,"bold",fam=SANS); T(x0+cw/2,Y+76,b,6.6,MUTED,fam=SANS)
LY=Y+110
T(30,LY+10,"Legend: colour = program type, 2026-27",11.5,INK,"bold",ha="left",fam=SANS)
LEG=['UV','UT','LV','TC','TT','EX','OT','NO']
for i,c in enumerate(LEG):
    y=LY+32+i*19
    ax.add_patch(Rectangle((30,y-7),24,14,facecolor=CATC[c],edgecolor=NAVY,lw=0.8))
    n=len(cnt((c,))); T(60,y,f"{CATN[c]}  ({sd(cnt((c,))) if c!='NO' else str(n)+' states'})"+("" if c in COUNTED+('NO',) else "  — not counted"),8.4,INK,ha="left",fam=SANS)
y=LY+32+8*19
ax.add_patch(Rectangle((30,y-7),24,14,facecolor="white",edgecolor="#111",hatch="////",lw=0.8)); T(60,y,"⚖ In litigation (WY, OH): program operating, legal status unsettled",8.4,INK,ha="left",fam=SANS)
defs=["★ = opted into federal scholarship tax credit (IRC §25F)",
"Label: state · avg private tuition 2026-27 · base state award",
"Universal = any K-12 child may apply (funding/caps may limit seats)",
"Award = state amount per general-ed private-school student"]
for j,t_ in enumerate(defs): T(30,y+20+j*16,t_,8.0,INK,"bold" if j==0 else "normal",ha="left",fam=SANS)
NBX=548; NW=502
notes=["CAVEATS & CONFLICTS",
"• Tax-credit scholarship award sizes are set by private SGOs: not shown.",
"• Conflicts (primary source used): AR $7,208 (ADE) vs $6,864 (25-26);",
"  TN 35,000 seats (TDOE) vs 20,000 (EdChoice, 25-26); IN 80,548 (IDOE)",
"  vs 79,448 (EdChoice); MO 10,235 (Treasurer) vs ~2,700 (EdChoice);",
"  federal opt-ins 30 (IRS) vs 31 incl. NY (DFER).",
"• OH: appeals court ruled EdChoice unconstitutional Oct 15 2026 —",
"  stayed; Ohio Supreme Court appeal pending [46]. WY: case pending.",
"• Caps/funding limit seats in TN, TX, NH, SC, LA (waitlists).",
"• 'EdChoice only' = no state-agency source found for that figure.",
"• Blank / n/p = no verified figure published."]
ax.add_patch(Rectangle((NBX,LY),NW,14+len(notes)*17+6,facecolor="#FFF5D6",edgecolor="#E3B93A",lw=1.6))
for i,t_ in enumerate(notes): T(NBX+12,LY+14+i*17,t_,8.0,INK,"bold" if i==0 else "normal",ha="left",fam=SANS)
CYT=max(y+20+4*16, LY+14+len(notes)*17+6)+18
T(W/2,CYT+10,"States with a voucher, ESA or refundable credit: award vs average tuition",14,NAVY,"bold")
rows=[a for a in sorted(PS,key=lambda a:-(PS[a]['amt'][0] if PS[a]['amt'] else -1)) if PS[a]['amt'] or PS[a]['part']]
rows=[AB2[a] for a in rows]
half=(len(rows)+1)//2; cw2=(W-48)/2
for ci,grp in enumerate([rows[:half],rows[half:]]):
    x0=24+ci*cw2
    ax.add_patch(Rectangle((x0-4,CYT+26),cw2-8,20,color="#E6EAF2"))
    for xx,t_,h in [(x0+4,"State",'left'),(x0+104,"Award",'right'),(x0+152,"Tuition",'right'),(x0+200,"Cover†",'right'),(x0+208,"Participation (year) [src]",'left')]: T(xx,CYT+36,t_,8.2,MUTED,"bold",ha=h,fam=SANS)
    for kk,g in enumerate(grp):
        yy=CYT+58+kk*17; q=rec(g); a=q['amt']
        ax.add_patch(Rectangle((x0,yy-7),14,14,facecolor=col(g),edgecolor=LINE,lw=0.8))
        T(x0+19,yy,("★" if AB[g] in FSTC else "")+AB[g]+(" ⚖" if AB[g] in LIT else ""),8.4,INK,"bold",ha="left",fam=SANS)
        T(x0+104,yy,(k(a[0])+("+" if a[1]>a[0] else "")) if a else "—",8.4,INK,"bold",ha="right",fam=SANS); T(x0+152,yy,k(R.loc[g].tuition),8.4,INK,ha="right",fam=SANS)
        T(x0+200,yy,covs(g) or "—",8.4,DARK,"bold",ha="right",fam=SANS)
        T(x0+208,yy,(q['part'] or "n/p")+f" [{','.join(map(str,q['src'][:2]))}]",7.0,INK,ha="left",fam=SANS)
TY=CYT+58+half*17
T(24,TY+2,"† Cover = base award ÷ state AVERAGE listed tuition — our calculation, capped: '≥ avg' when award ≥ average. Average tuition is not what voucher families",7.6,MUTED,ha="left",fam=SANS)
T(24,TY+15,"   actually pay (schools, grades and aid differ; vouchers pay at most a school's actual tuition). + = award range, minimum shown.",7.6,MUTED,ha="left",fam=SANS)
IY=TY+32
T(W/2,IY+8,"Cut-out: the Northeast corridor, Maine to Washington DC",13,NAVY,"bold")
IY+=24
def window(x0,y0,w,h,title,num,clon,clat,ZS,labels,stat,sbkm):
    th=30; my=y0+th; mh=h-th
    ax.add_patch(Rectangle((x0,my),w,mh,facecolor=SEA,edgecolor=NAVY,lw=1.6,zorder=1))
    clip=Rectangle((x0,my),w,mh,transform=ax.transData); f=mk(clon,clat)
    def Ti(lo,la): xy=f(lo,la); return x0+w/2+xy[0]*ZS, my+mh/2-xy[1]*ZS
    dlat=mh/ZS/111.2/2+.3; dlon=w/ZS/(111.3*math.cos(math.radians(clat)))/2+.6
    bb=sbox(clon-dlon,clat-dlat,clon+dlon,clat+dlat)
    for g,n,s_ in sta5:
        if g in AB and s_.intersects(bb):
            gi=s_.intersection(bb); draw_geom(gi,Ti,col(g),z=2,clip=clip)
            if AB[g] in LIT: hatch_geom(gi,Ti,clip,z=3)
    for g,n,s_ in sta5:
        if g in AB and s_.intersects(bb): draw_geom(s_.intersection(bb),Ti,None,ec=NAVY,lw=1.6,z=4,clip=clip,fill=False)
    ax.add_patch(Rectangle((x0,y0),w,th,color=NAVY,zorder=8)); badge(num,x0+17,y0+th/2,r=11,z=9)
    ax.text(x0+36,y0+th/2,title,fontsize=12.5,fontfamily=SERIF,fontweight="bold",color="white",va="center",zorder=9)
    ax.text(x0+w-8,y0+th/2,stat,fontsize=8.3,fontfamily=SANS,fontweight="bold",color="#C9D3E3",ha="right",va="center",zorder=9)
    for L_ in labels:
        g,lo,la=L_[:3]; r=R.loc[g]; q=rec(g); x,y=Ti(lo,la)
        if len(L_)>3:
            px,py=Ti(*L_[3]); ax.plot([px,x],[py,y],color="#222",lw=0.8,zorder=10); ax.add_patch(Circle((px,py),2.5,color="#222",zorder=10))
        nm=r.state.replace('District of Columbia','Washington DC')
        t_=f"{('★' if AB[g] in FSTC else '')}{nm} · tuition ${r.tuition:,.0f}\n{CATN[q['cat']]}"
        if q['amt']: t_+=f"\naward {q['amt_t']}"
        lab(x,y,t_,8.6,INK,z=11,clip=clip)
    bx,by=x0+16,y0+h-16; L=sbkm*ZS
    ax.plot([bx,bx+L],[by,by],color=INK,lw=3.5,solid_capstyle="butt",zorder=12)
    ax.text(bx+L+8,by,f"{sbkm} km",fontsize=10.5,fontfamily=SANS,fontweight="bold",color=INK,va="center",zorder=12,path_effects=[pe.withStroke(linewidth=3,foreground="white")])
CL=-74.3; CLA=41.75; ZS=0.98
NE=[('23',-69.3,44.75),('33',-71.55,43.55),('50',-72.75,44.3),('25',-71.95,42.4),('44',-70.4,41.0,(-71.5,41.6)),('09',-72.7,41.55),('36',-75.6,42.6),('34',-73.0,40.15,(-74.5,40.2)),('42',-77.3,41.2),('10',-73.3,39.35,(-75.5,38.95)),('24',-76.6,39.55),('11',-74.2,38.35,(-77.02,38.9)),('51',-78.9,38.6)]
window(20,IY,1040,860,"Northeast corridor: ME → DC",1,CL,CLA,ZS,NE,"Highest tuition, fewest programs: NY NJ CT MA DE have none",100)
IY+=870
print("END",IY)
# short footer list
SH={i:v[0] for i,v in SRC.items()}
def short(t): 
    t=t.replace("Department of Education","DOE").replace("Dept of Education","DOE").replace(" (PDF)","")
    return t if len(t)<=66 else t[:64]+"…"
ids=sorted(SRC); ncol=2; per=(len(ids)+ncol-1)//ncol; LH=14.5
FH=34+per*LH+8
FOOT=H-FH
ax.add_patch(Rectangle((0,FOOT),W,FH,color=NAVY))
T(12,FOOT+12,f"SOURCES (accessed Oct 31 2026). Full titles + URLs for all {len(ids)}: private_school_vouchers_sources_v3.csv / .md",8.6,"white","bold",ha="left",fam=SANS)
for j,i in enumerate(ids):
    cc=j//per; rr=j%per
    T(12+cc*536,FOOT+30+rr*LH,f"[{i}] {short(SH[i])}",8.0,"#DCE3EE",ha="left",fam=SANS)
T(W-14,FOOT-14,HANDLE,13,NAVY,"bold",ha="right",fam=SANS)
print("FOOT",FOOT)
fig.savefig("private_school_vouchers_usa_map_v3.png",dpi=200,facecolor=BG)
import csv as _c
with open('v2src/private_school_vouchers_sources_v3.csv','w',newline='') as f:
    w=_c.writer(f); w.writerow(['type','state','field','value','source_ids','confidence','note'])
    for a in sorted(PS):
        g=AB2[a]; q=PS[a]; t=R.loc[g].tuition
        flag=' | EdChoice only' if a in EDCONLY else ''
        w.writerow(['state',a,'category',CATN[q['cat']]+('' if q['cat'] in COUNTED+('NO',) else ' (not counted in headline)'),'|'.join(map(str,q['src'])),q['conf']+flag,q['prog']])
        w.writerow(['state',a,'avg_tuition_2026_27',int(t),'1','High','PrivateSchoolReview'])
        if q['amt_t']: w.writerow(['state',a,'award_2026_27',q['amt_t'],'|'.join(map(str,q['src'][:2])),q['conf'],''])
        if q['amt']: w.writerow(['state',a,'coverage_our_calc_capped',covs(g),'1|'+str(q['src'][0]),'derived','base award ÷ state avg listed tuition; not what voucher families pay'])
        if q['part']: w.writerow(['state',a,'participation',q['part'],'|'.join(map(str,q['src'])),q['conf']+flag,''])
        if a in LIT: w.writerow(['state',a,'litigation',LIT[a],'46' if a=='OH' else '40','High',''])
        w.writerow(['state',a,'federal_FSTC_opt_in','yes' if a in FSTC else 'no','10|12','High',''])
    for i in ids: w.writerow(['source',i,SRC[i][0],SRC[i][1],'','','accessed 2026-10-31'])
with open('v2src/private_school_vouchers_sources_v3.md','w') as f:
    f.write("# Sources — private_school_vouchers_usa_map_v3 (accessed 2026-10-31)\n\n")
    f.write(f"Headline: {sd(c_main)} have a private-school choice program (universal/limited ESA or voucher, tax-credit scholarship, universal refundable credit, or town tuitioning). Including IL & MN expense-only credits and Alaska's correspondence allotment: {sd(c_all)}.\n\n")
    for i in ids: f.write(f"{i}. {SRC[i][0]} — {SRC[i][1]}\n")
    f.write("\n## State figures\n\n| State | Category | Program | Award 2026-27 | Coverage (our calc, capped) | Participation (year) | Sources | Confidence |\n|---|---|---|---|---|---|---|---|\n")
    for a in sorted(PS):
        g=AB2[a]; q=PS[a]; f.write(f"| {a}{' ★' if a in FSTC else ''}{' ⚖' if a in LIT else ''} | {CATN[q['cat']]} | {q['prog']} | {q['amt_t'] or '—'} | {covs(g) or '—'} | {q['part'] or '—'} | {', '.join(map(str,q['src']))} | {q['conf']}{' · EdChoice only' if a in EDCONLY else ''} |\n")
    f.write(open('v2src/_v3_notes.md').read())
