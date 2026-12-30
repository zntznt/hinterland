import numpy as np,csv
from scipy.ndimage import label,maximum_filter,minimum_filter
from pathlib import Path
raw=Path('margin/raw')
def full(path):return np.fromfile(path,'<f4').reshape(500,800).astype(float)
def save(name,rows):
 with open('margin/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
def detail(name,z):
 assert z.shape==(171,161)
 span=maximum_filter(z,3)-minimum_filter(z,3)
 dry=minimum_filter(z,3)>0
 flat=dry&(span<=3)
 comp=label(flat,np.ones((3,3)))[0]
 # Signed alignment of local slope with map axes. Zero is isotropic,
 # +1 cardinal, -1 diagonal. Give each nonzero gradient one vote.
 y,x=np.gradient(z)
 angle=np.arctan2(y,x)
 mask=dry&((x*x+y*y)>0)
 # For each nonzero cross-cell jump count consecutive collinear edges
 # of the same sign, where the cross-slope exceeds along-slope.
 runs=[]
 for a in (z,z.T):
  dy,dx=np.gradient(a)
  step=np.diff(a,axis=0)
  for sign in (-1,1):
   m=(sign*step>0)&(np.abs(step)>np.maximum(abs(dx[:-1]),abs(dx[1:])))&(np.minimum(a[:-1],a[1:])>0)
   edges=np.diff(np.pad(m.astype(int),((0,0),(1,1))),axis=1)
   runs.extend(np.where(edges==-1)[1]-np.where(edges==1)[1])
 # Opposite edges of a one-cell terrace jump have a low gradient on
 # either side. A smooth tilted plane is not a staircase.
 def persistence(a):
  d=np.diff(a,axis=0);t=np.diff(a,axis=1)
  # local maxima of absolute rise along each profile, counted once
  p=(abs(d[1:-1])>abs(d[:-2]))&(abs(d[1:-1])>=abs(d[2:]))
  r=[]
  for sign in (-1,1):
   m=p&(d[1:-1]*sign>0)&(np.minimum(a[1:-2],a[2:-1])>0)
   e=np.diff(np.pad(m.astype(int),((0,0),(1,1))),axis=1)
   r.extend(np.where(e==-1)[1]-np.where(e==1)[1])
  return r
 lengths=persistence(z)+persistence(z.T)
 return dict(site=name,flat3_pct=round(100*flat.mean(),3),largest3=int(np.bincount(comp.ravel())[1:].max(initial=0)),
  alignment=round(np.cos(4*angle[mask]).mean(),4),longest_slope=max(runs,default=0),
  longest_step=max(lengths,default=0),weighted_step=round(sum(i*i for i in lengths)/max(1,sum(lengths)),3),
  relief_m=round(np.ptp(z),1))
real=Path('../19-time/travel/raw')
tests=[]
for name,path in [('path','../20-belt/belt/raw/16-capped.h'),('square','../20-belt/belt/raw/16-fixed.h'),('new',raw/'16-capped.h')]:
 if Path(path).exists():tests.append(detail(name,full(path)[100:271,630:791]))
for name in ['bonneville','uyuni']:tests.append(detail(name,np.fromfile(raw/(name+'.h'),'<f4').reshape(171,161).astype(float)))
for name,path in [('Poland',real/'poland.h'),('Pampas','../20-belt/travel/raw/pampas.h'),('North China','../20-belt/travel/raw/north_china.h')]:
 tests.append(detail(name,full(path)[165:336,320:481]))
save('steps',tests)
def report(name,z):
 b=z[:496].reshape(62,8,100,8);ax=(1,3)
 v=(b.max(ax)-np.where(b>0,b,np.inf).min(ax))[(b>0).mean(ax)>.6]
 return dict(name=name,land_pct=round(100*(z>0).mean(),2),peak_m=round(z.max()),blocks=len(v),
  rugged_pct=round(100*np.mean(v>=600),2) if len(v) else None)
if (raw/'2106.h').exists():
 save('lands',[report(i,full(raw/f'{i}.h')) for i in range(2101,2107)]+[report(k,full(real/(k+'.h'))) for k in ['mexico','japan','afghanistan','poland']])

# Repeat the former deep-pit screen in the seed 16 window, including
# spill paths outside it. The flatness measure above is independent.
rows=[]
for name,path in [('path','../20-belt/belt/raw/16-capped.h'),('square','../20-belt/belt/raw/16-fixed.h'),('new',raw/'16-capped.h')]:
 a=full(path)
 fill=a.copy();fill[1:-1,1:-1]=np.inf
 while True:
  v=np.maximum(a,minimum_filter(fill,3))
  if np.array_equal(v,fill):break
  fill=v
 n=np.stack([np.roll(a,(j,i),(0,1)) for j in [-1,0,1] for i in [-1,0,1] if i or j])
 deep=(n.min(0)>a)&(a>0)&(np.ptp(n,0)<100)&(n.mean(0)-a>30)&(fill-a>30)
 deep[[0,-1],:]=False;deep[:,[0,-1]]=False
 rows.append(dict(site=name,deep_in_window=deep[100:271,630:791].sum(),deep_in_frame=deep.sum()))
save('pits',rows)
