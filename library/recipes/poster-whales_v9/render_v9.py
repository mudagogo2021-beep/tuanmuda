import matplotlib.patheffects as pe
# All-whales map v1 (church-map style). Windows: set PYTHONUTF8=1
import json,numpy as np,geopandas as gpd,matplotlib,shapely
matplotlib.use('Agg');import matplotlib.pyplot as plt
from matplotlib.colors import to_rgb
from scipy.ndimage import gaussian_filter,distance_transform_edt
from pyproj import Transformer
SP=[('Humpback','#ff7f00'),('Sperm','#e41a1c'),('Fin','#17becf'),('Minke','#2ca02c'),('Right whales','#e7298a'),('Killer whale (orca)','#d4b000'),('Gray','#00e5b0'),('Blue','#1f5fd6'),('Bowhead','#7b3fbf')]
COL=dict(SP);D=json.load(open('data/obis.json'))
CRS='EPSG:8857';T=Transformer.from_crs(4326,CRS,always_xy=True)
land=gpd.read_file('/workspace/longform/promise-of-freedom/bible/maps/_data/ne_50m_land.shp').to_crs(CRS)
LU=shapely.union_all(land.geometry.values)
B=T.transform([-180,180,0,0],[0,0,-90,90]);XM=max(abs(B[0][0]),B[0][1]);YM=max(abs(B[1][2]),B[1][3])
YB,YT=-62,84
pts={};dots={};dotn=0
for k,_ in SP:
  c=D[k]['cells'];lon=np.array([a[0][0] for a in c])+0.17;lat=np.array([a[0][1] for a in c])+0.09;n=np.array([a[2] for a in c])
  x,y=T.transform(lon,lat);pts[k]=(np.array(x),np.array(y),np.log1p(n))
  g=np.unique(np.c_[np.floor(lon),np.floor(lat)],axis=0)+.5  # thin: one dot per 1° cell per species
  dx,dy=T.transform(g[:,0],g[:,1]);dots[k]=(np.array(dx),np.array(dy));dotn+=len(g)
import pandas as pd,os
FN={'Humpback':'humpback','Blue':'blue','Fin':'fin','Minke':'minke','Sperm':'sperm','Gray':'gray','Right whales':'right','Bowhead':'bowhead','Killer whale (orca)':'killer'}
cells={};AUD={}
for k,_ in SP:
  df=pd.read_csv(f'data/raw/{FN[k]}.csv.gz');r=len(df)
  dupid=df.id.duplicated().sum();df=df.drop_duplicates('id')
  ok=df.lon.between(-180,180)&df.lat.between(-90,90)&df.lon.notna()&df.lat.notna()
  inv=(~ok).sum();df=df[ok]
  x,y=T.transform(df.lon.values,df.lat.values);cells[k]=(np.array(x),np.array(y),None)
  AUD[k]=dict(rows=r,dup_ids=int(dupid),invalid=int(inv),plotted=len(df),same_coord_rows=int(df.duplicated(['lon','lat']).sum()),api_records_v7=D[k]['records'])
json.dump(AUD,open('v9_counts.json','w'),indent=1)
NCELL=sum(len(cells[k][0]) for k,_ in SP)
DRAW_ORDER=[k for k,_ in sorted(SP,key=lambda t:-D[t[0]]['records'])]
NREC=sum(D[k]['records'] for k,_ in SP);ND='900+'
_,y0=T.transform(0,YB);_,y1=T.transform(0,YT)
def bg_img(W):
  H=int(W*(y1-y0)/(2*XM));xe=np.linspace(-XM,XM,W+1);ye=np.linspace(y0,y1,H+1)
  X,Y=np.meshgrid((xe[:-1]+xe[1:])/2,(ye[:-1]+ye[1:])/2)
  lon,lat=Transformer.from_crs(CRS,4326,always_xy=True).transform(X,Y);la=np.linspace(-90,90,361);ox,oy=T.transform(np.r_[np.full(361,-180.0),np.full(361,180.0)],np.r_[la,la[::-1]]);inworld=shapely.contains_xy(shapely.Polygon(np.c_[ox,oy]),X,Y)
  isl=shapely.contains_xy(LU,X,Y)
  Dn=np.array([gaussian_filter(np.histogram2d(pts[k][1],pts[k][0],[ye,xe],weights=pts[k][2])[0],W/90) for k,_ in SP])
  dom=Dn.argmax(0);weak=Dn.sum(0)<1e-2
  _,idx=distance_transform_edt(weak,return_indices=True);dom=dom[idx[0],idx[1]]
  pal=np.array([to_rgb(c) for _,c in SP]);bg=np.array(to_rgb('#ffffff'));landc=np.array(to_rgb('#000000'))
  img=bg*0.6+pal[dom]*0.4;img=np.where(weak[...,None],bg*0.84+pal[dom]*0.16,img)
  img=np.where(isl[...,None],landc,img);img=np.where(inworld[...,None],img,bg)
  return np.flipud(img),[-XM,XM,y0,y1]
from PIL import Image
ICF={'Humpback':('hump2',0),'Blue':('blue',0),'Fin':('fin',90),'Minke':('minke',0),'Sperm':('sperm',0),'Gray':('gray',0),'Right whales':('right',0),'Bowhead':('bowhead',0),'Killer whale (orca)':('orca',0)}
def icon(k,c,x,y,w,h):
  f,r=ICF[k];a=np.array(Image.open(f'icons/{f}.png').convert('RGBA').rotate(r,expand=True))[...,3]/255.
  im=np.zeros(a.shape+(4,));im[...,:3]=to_rgb(c);im[...,3]=a
  ax=fig_[0].add_axes([x,y,w,h]);ax.axis('off');ax.imshow(im,interpolation='antialiased');ax.set_anchor('E')
fig_=[None]
LEN={'Blue':33.5,'Fin':26,'Humpback':18,'Bowhead':19,'Sperm':16,'Right whales':16,'Gray':15,'Minke':10.7,'Killer whale (orca)':9.8}
SC=lambda k:max(0.42,LEN[k]/33.5)
def _icn(k,c):
  f,r=ICF[k];im=Image.open(f'icons/{f}.png').convert('RGBA').rotate(r,expand=True);im=im.crop(im.getbbox())
  a=np.array(im)[...,3]/255.;o=np.zeros(a.shape+(4,));o[...,:3]=np.array(to_rgb(c))*0.8;o[...,3]=a;return o
ICN={}
def draw(W,H,fn):
  for k,c in SP: ICN[k]=_icn(k,c)
  s=W/1080;fig=plt.figure(figsize=(W/100,H/100),dpi=100,facecolor='#ffffff');fig_[0]=fig
  ax=fig.add_axes([0.0,0.42,1.0,0.44]);ax.axis('off');ax.set_facecolor('#ffffff')
  land.plot(ax=ax,color='#000000',lw=0,zorder=2)
  for k in DRAW_ORDER:
    x,y,_n=cells[k];ax.scatter(x,y,s=(1.3*s)**2,c=COL[k],alpha=0.55,linewidths=0,zorder=3,rasterized=True)
  ax.set_xlim(-XM,XM);ax.set_ylim(y0,y1);ax.set_aspect('equal')
  L=[[(20,-35),(20,-60)],[(147,-44),(147,-60)],[(-67,-56),(-67,-60)],[(-180,-60),(180,-60)],[(-20,66.5),(15,66.5)],[(-170,66),(-166,66)]]
  segs=[]
  for l in L:
    lo=np.linspace(l[0][0],l[1][0],200);la_=np.linspace(l[0][1],l[1][1],200);x,y=T.transform(lo,la_)
    g=shapely.LineString(np.c_[x,y]).difference(LU)
    if not g.is_empty: segs.append(g)
  gpd.GeoSeries(segs,crs=CRS).plot(ax=ax,color='#111',lw=1.5*s,linestyle=(0,(5,3)),alpha=0.85,zorder=5)
  la=np.linspace(-90,90,721);ox,oy=T.transform(np.r_[np.full(721,-180.0),np.full(721,180.0)],np.r_[la,la[::-1]])
  ed=shapely.Polygon(np.c_[ox,oy]).intersection(shapely.box(-XM*1.01,y0,XM*1.01,y1))
  ax.plot(*ed.exterior.xy,color='#1b1f2a',lw=1.4*s,zorder=6)
  for nm,lo,la_ in [('Pacific Ocean',-140,8),('Pacific Ocean',160,18),('Atlantic Ocean',-38,22),('Indian Ocean',78,-22),('Southern Ocean',20,-57),('Arctic Ocean',2,69)]:
    px,py=T.transform(lo,la_);ax.text(px,py,nm,ha='center',va='center',style='italic',fontsize=12*s,color='#1b1f2a',alpha=0.85,zorder=7,path_effects=[pe.withStroke(linewidth=2.5*s,foreground='white',alpha=0.7)])
  ax.set_xlim(-XM*1.01,XM*1.01)

  fig.patches.append(plt.Rectangle((0,0.885),1,0.115,transform=fig.transFigure,color='#1b1f2a'))
  fig.text(0.5,0.955,"Where do the world's whales live?",ha='center',va='center',color='white',fontsize=36*s,weight='bold')
  fig.text(0.5,0.908,f'{NCELL:,} individual OBIS occurrence records plotted • 9 whale groups • one dot per record',ha='center',va='center',color='#b8bfcc',fontsize=11.5*s)
  fig.text(0.5,0.395,'Record counts, not whale counts',ha='center',va='center',fontsize=17*s,weight='bold',color='#1b1f2a')
  for i,(k,c) in enumerate(SP):
    cc,rw=i%3,i//3;x0=0.03+cc*0.32;yy=0.33-rw*0.062
    fig.patches.append(matplotlib.patches.FancyBboxPatch((x0,yy),0.30,0.052,boxstyle='round,pad=0.003',transform=fig.transFigure,fc='none',ec=c,lw=0.9*s))
    icon(k,c,x0+0.285-0.13*SC(k),yy+0.006+0.02*(1-SC(k)),0.13*SC(k),0.04*SC(k));fig.text(x0+0.285,yy+0.046,f'~{LEN[k]:g} m',color='#2a2f3a',fontsize=9*s,ha='right',va='center')
    fig.text(x0+0.012,yy+0.035,f"{len(cells[k][0]):,}",color=c,fontsize=17*s,weight='bold',va='center')
    fig.text(x0+0.012,yy+0.013,k,color='#2a2f3a',fontsize=10.5*s,va='center')
  fig.text(0.5,0.06,f"Each dot = one OBIS occurrence record at its supplied coordinates (no jitter, no gridding). Records at identical coordinates overlap, so not every dot is visible.\nRecords ≠ whales: one whale can be logged many times; dots cluster where surveys are dense (N. Atlantic, US/European coasts); empty ocean ≠ no whales.\nChecked: 0 duplicate record IDs, 0 missing/out-of-range coordinates, so nothing excluded. Largest groups drawn first, rarest on top.\nMinke = common + Antarctic; right whales = all 3 Eubalaena. Silhouettes: PhyloPic (CC0); sperm whale by Margot Michaud (CC0). Lengths: NOAA Fisheries.\nOBIS records fetched 2026-11-08 via api.obis.org/v3/occurrence (all years, worldwide, 9 taxon groups).",ha='center',color='#4a5060',fontsize=8.6*s,linespacing=1.45)
  fig.patches.append(plt.Rectangle((0,0),1,0.035,transform=fig.transFigure,color='#1b1f2a'))
  fig.text(0.02,0.0175,f'Data: OBIS (obis.org), CC-BY/CC0 · Base map: Natural Earth (public domain) · Equal Earth',color='#9aa0ad',fontsize=8.5*s,va='center')
  fig.text(0.98,0.0175,'@youngsirmuda',color='white',fontsize=12*s,weight='bold',va='center',ha='right')
  fig.savefig(fn,dpi=100,facecolor=fig.get_facecolor());plt.close(fig)
draw(1080,1350,'whales_all_v9.png');draw(2160,2700,'whales_all_v9_2160.png');draw(4320,5400,'whales_all_v9_4320.png')
