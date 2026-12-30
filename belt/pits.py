"""Signed small-scale relief accounting. Regions chosen on the old raster."""
import numpy as np
from pathlib import Path
from scipy.ndimage import gaussian_filter,maximum_filter,minimum_filter
import csv,sys
root=Path('belt/raw')
windows={13:[('north',500,800,0,100),('south',400,500,400,500)],16:[('east',630,791,100,271)]}
parts='start tectonic bend incision deposition lake slide marine lava'.split()
def hp(h):return h-gaussian_filter(h,1)
def read(p):return np.fromfile(p,'<f4').reshape(500,800).astype(float)
def save(k,rows):
 with open('belt/'+k+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader()
  for r in rows:w.writerow({k:round(v,5) if isinstance(v,float) else v for k,v in r.items()})
rows=[];scores=[]
for i in (13,14,16):
 for mode in ['previous','open','capped','fixed']:
  pre=f'{i}-{mode}.'
  def path(k):return root/(pre+k)
  old=mode=='previous'
  if not old and not path('h').exists():continue
  h=read(f'../19-time/trial/raw/{i}-both.h' if old else path('h'))
  b=h[:496].reshape(62,8,100,8);axes=(1,3)
  v=(b.max(axes)-np.where(b>0,b,np.inf).min(axes))[(b>0).mean(axes)>.6]
  scores.append(dict(seed=i,mode=mode,rugged_pct=100*np.mean(v>=600),rugged=int(sum(v>=600)),blocks=len(v),peak=h.max(),land_km2=(h>0).sum()*.604**2))
  if i==14:continue
  d=hp(h)
  values={} if old else {k:hp(read(path(k))) for k in parts}
  for name,x0,x1,y0,y1 in windows[i]:
   m=np.zeros_like(h,dtype=bool);m[y0:y1,x0:x1]=True
   interior=m & (minimum_filter(h,3)>0)
   low=interior & (h==minimum_filter(h,3))
   high=interior & (h==maximum_filter(h,3))
   for kind,mask in [('all',m),('pit',low),('bump',high)]:
    w=d[mask];s=w@w
    row=dict(seed=i,mode=mode,window=name,feature=kind,cells=len(w),signed_m=w.mean(),rms=np.sqrt(np.mean(w*w)),**{k:None for k in parts+['water_pct','marine_pct','loose_m','closure_m']})
    if values:
     for k,c in values.items():row[k]=100*(c[mask]@w)/s
     row['water_pct']=100*np.mean(read(path('lakeN'))[mask]>0)
     row['marine_pct']=100*np.mean(read(path('wetN'))[mask]>0)
     row['loose_m']=np.median(read(path('loose'))[mask])
     row['closure_m']=abs(sum(values.values())[mask]-w).max()
    rows.append(row)
save('rugged',scores);save('pits',rows)

# Repeat the direct 604 m screen from 16-lakes/study/closed.py.
# Use eight-neighbour paths to the frame edge, including outside each crop.
from scipy.ndimage import label
checks=[]
for seed,areas in windows.items():
 for mode in ['capped','fixed']:
  path=root/f'{seed}-{mode}.h'
  if not path.exists():continue
  a=read(path)
  fill=a.copy();fill[1:-1,1:-1]=np.inf
  while True:
   v=np.maximum(a,minimum_filter(fill,3))
   if np.array_equal(v,fill):break
   fill=v
  assert np.isfinite(fill).all()
  n=np.stack([np.roll(a,(j,i),(0,1)) for j in [-1,0,1] for i in [-1,0,1] if i or j])
  direct=(n.min(0)>a)&(a>0)&(np.ptp(n,0)<100)&(n.mean(0)-a>30)
  direct[[0,-1],:]=False;direct[:,[0,-1]]=False
  span=maximum_filter(a,3)-minimum_filter(a,3)
  for name,x0,x1,y0,y1 in [('frame',0,800,0,500)]+areas:
   mask=np.zeros_like(a,bool);mask[y0:y1,x0:x1]=True
   def largest(t):
    component=label(mask&(a>0)&(span<=t),np.ones((3,3)))[0]
    return max(np.bincount(component.ravel())[1:],default=0)
   checks.append(dict(seed=seed,mode=mode,window=name,lows=(direct&mask).sum(),
    closed30=(direct&mask&(fill-a>30)).sum(),flat_mm=largest(.001),flat_m=largest(1)))
save('floors',checks)
