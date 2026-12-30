import numpy as np,csv
from pathlib import Path
from scipy.ndimage import minimum_filter,maximum_filter,label,gaussian_filter
raw=Path('angle/raw')
def full(path):return np.fromfile(path,'<f4').reshape(500,800).astype(float)
def save(name,rows):
 with open('angle/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
def detail(name,a):
 z=a[:85,:80]
 d=z-gaussian_filter(z,1)
 flat=(maximum_filter(a,3)-minimum_filter(a,3)<=3)&(minimum_filter(a,3)>0)
 comp=label(flat,np.ones((3,3)))[0]
 return dict(name=name,nw_rms=round(np.mean(d*d)**.5,4),nw_median_abs=round(np.median(abs(d)),4),
  flat3=round(flat.mean()*100,2),patch=int(np.bincount(comp.ravel())[1:].max(initial=0)))
rows=[]
for name,path in [('distance','../21-margin/margin/raw/16-capped.h'),('shared',raw/'pool.h')]:
 a=full(path)
 fill=a.copy();fill[1:-1,1:-1]=np.inf
 while True:
  v=np.maximum(a,minimum_filter(fill,3))
  if np.array_equal(v,fill):break
  fill=v
 n=np.stack([np.roll(a,(j,i),(0,1))for j in [-1,0,1]for i in [-1,0,1]if i or j])
 deep=(n.min(0)>a)&(a>0)&(np.ptp(n,0)<100)&(n.mean(0)-a>30)&(fill-a>30)
 deep[[0,-1],:]=False;deep[:,[0,-1]]=False
 rows.append(dict(**detail(name,a[100:271,630:791]),deep_in_window=deep[100:271,630:791].sum(),deep_in_frame=deep.sum()))
for name in ['bonneville','uyuni']:
 rows.append(detail(name,np.fromfile('../21-margin/margin/raw/'+name+'.h','<f4').reshape(171,161).astype(float)))
save('rings',rows)
