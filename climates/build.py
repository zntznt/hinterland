import heapq
"""Reduce the observation decade to game inputs. See SOURCES.md."""
import csv,json,sys
from pathlib import Path
import numpy as np
from netCDF4 import Dataset
from scipy.ndimage import distance_transform_edt
root=Path('climates/raw')
coasts=list(csv.DictReader(open('climates/coasts.csv')))
# ETOPO 2022 surface elevation, average the central four samples of a 10-minute bin.
from PIL import Image
Image.MAX_IMAGE_PIXELS=21600*10800
with Image.open(root/'etopo.tif') as img:
 assert img.size==(21600,10800) and img.mode=='F'
 Z=np.empty((1080,2160))
 for i in range(0,1080,20):
  slab=np.asarray(img.crop((0,i*10,21600,(i+20)*10)))
  Z[i:i+20]=slab.reshape(20,10,2160,10)[:,4:6,:,4:6].mean((1,3))
assert np.isfinite(Z).all() and -12000<Z.min() and 8000>Z[0,0] and Z.max()<9000
H,W=Z.shape
def point(lat,lon):return (int((90-lat)*6),int((lon+180)*6))
def air(r):
 rows=[]
 for year in range(2011,2021):
  a=json.load(open(root/f"{r['key']}{year}.json"))['properties']['parameter']
  keys=sorted(a['TQV'])
  rows.append(np.array([[int(k[4:6])-1]+[a[t][k] for t in ['U50M','V50M','TQV','T2M','PRECTOTCORR']] for k in keys]))
 m,u,v,w,t,p=np.concatenate(rows).T
 assert min(u.min(),v.min(),t.min())>-100 and w.min()>=0 and p.min()>=0
 d=(np.rint(np.degrees(np.arctan2(-u,-v))/45)*45)%360
 speed=np.hypot(u,v)
 classes=[];wind=[]
 for i in range(12):
  wind.append([round(float((d[m==i]==k).mean()),6) for k in range(0,360,45)])
  for k in range(0,360,45):
   a=np.flatnonzero((m==i)&(d==k)&(p>=.1))
   if not len(a):continue
   for b in np.array_split(a[np.argsort(p[a])],min(4,len(a))):
    classes.append([i,k,len(b)/10,*[round(float(x[b].mean()),5) for x in [speed,w,t+273.15]],6.5,round(float(p[b].mean()),6)])
 return dict(wind=wind,classes=classes,seaRain=round(p.sum()/10,2))
if sys.argv[1]=='air':
 for r in coasts:
  a=air(r);z=Z[point(float(r['lat']),float(r['offshore']))]
  print(r['key'],z,a['seaRain'],len(a['classes']),flush=True)
  (root/(r['key']+'.air')).write_text(json.dumps(a))
 sys.exit()
def read(key):
 with Dataset(root/(key+'.nc')) as f:
  assert f['lat'][0]==-89.75 and f['lon'][0]==-179.75
  a=sum(f[key][i:i+12].filled(np.nan).astype(float) for i in range(0,120,12))[:,::-1,:]/10
  assert np.isfinite(a[:,np.isfinite(a[0])]).all()
  j,k=distance_transform_edt(~np.isfinite(a[0]),return_indices=True,return_distances=False)
  return a[:,j,k].transpose(1,2,0).astype(float)
tmp,dtr,pre=map(read,['tmp','dtr','pre'])
assert pre.min()>=0 and dtr.min()>=0
# Mean exposed elevation of each forcing cell, extended by nearest land.
z=np.maximum(Z,0).reshape(360,3,720,3);z=z.sum((1,3))/np.maximum(1,(z>0).sum((1,3)))
sl=tmp+6.5*z[:,:,None]/1000
for key,y,x in [('taiwan',23.7,121.1),('akaishi',35.65,138.18),('ardennes',50.2,5.65)]:
 i,j=point(y,x);q=i//3,j//3
 (root/(key+'.weather')).write_text(json.dumps(dict(temp=sl[q].tolist(),range=dtr[q].tolist(),rain=pre[q].tolist())))
np.savez(root/'observed.npz',sl=sl,pre=pre)
if sys.argv[1]=='test':sys.exit()
# Reuse the existing map-size crossing test and Turc runoff on the new data.
Z[Z<=0]=np.nan
src=Path('../research/scripts/rivers-in.py').read_text()
exec(src[src.index('land=np.isfinite'):src.index('def grid')])
Pr,Te=[a.repeat(3,0).repeat(3,1).ravel() for a in (pre.sum(2),tmp.mean(2))]
exec(src[src.index('lim=np.maximum'):src.index('while len(out)')])
crossings=src[src.index('    ny=round'):src.index('tosea=np.array')].replace('if not .4<f<=1: continue','assert 0<f<=1')
places=[]
for r in coasts:
 q=float(r['lat']);shore=float(r['lon']);sign=1 if r['sea']=='W' else -1
 scale=111.32*np.cos(np.radians(q))
 # Frame centre one quarter sheet inland, no search for large rivers.
 lo=shore+sign*483.2/4/scale
 exec('for _ in [0]:\n'+crossings)
 assert np.isnan(Z[point(q,float(r['offshore']))]),r
 years=json.load(open(root/(r['key']+'.air')))
 km=[10,30,50,80,125,175,250,390]
 i,j=point(q,shore)
 xs=np.where(np.isfinite(Z[i])&((np.arange(W)-j)*sign>=0))[0]
 # Stop at the first other sea instead of borrowing another continent's winter.
 start=xs[np.argmin(abs(xs-j))]
 last=start
 # Cross mainland fjords and offshore islands at the native forcing scale.
 if r['key'] in ('nz','jp','mg'):
  while 0<=last+sign<W and np.isfinite(Z[i,last+sign]):last+=sign
 else:last=int(xs[-1] if sign==1 else xs[0])
 pts=[(i//3,int(np.clip(point(q,shore+sign*dist/scale)[1],min(start,last),max(start,last)))//3) for dist in km]
 vals=lambda field:[field[ix].round(3).tolist() for ix in pts]
 p=dict(key=r['key'],name=r['name'],lat=q,sea=r['sea'],km=km,temp=vals(sl),range=vals(dtr),lapse=[6.5]*12,**years,records=out[-1][3])
 print(p['name'],p['seaRain'],len(p['records']),pts[0],pts[-1],flush=True);places.append(p)
assert len(places)==len(out)==20
Path('src/world/coasts.json').write_text(json.dumps(places,separators=(',',':'))+'\n')
