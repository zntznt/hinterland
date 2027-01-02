import csv,json,sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, uniform_filter1d
sys.dont_write_bytecode=True
sys.path[:0]=['balance','check','rain']
from metrics import assess,score,strip,rain_grid
d=Path('years/raw')
def write(name,rows):
 with open('years/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
def scan(h):
 best=[]
 for axis,a in enumerate([h,h.T]):
  b=np.diff(a.astype(float),2)
  b[(a[:,2:]>=0)|(a[:,1:-1]>=0)|(a[:,:-2]>=0)]=0
  c=uniform_filter1d(b,81,axis=0)[40:-40]
  ms=uniform_filter1d(c*c,69,axis=1)[:,34:-34]
  y,x=np.unravel_index(ms.argmax(),ms.shape)
  best.append((np.sqrt(ms[y,x]),np.median(abs(c[y,x:x+69])),axis,int(y if axis else x),int(x if axis else y)))
 v,t,axis,x,y=max(best)
 return dict(comb=round(float(v),3),line_median=round(float(t),3),direction=['NS','EW'][axis],x=x,y=y)
def grid(h):return h[:498,:798].reshape(166,3,266,3).mean((1,3))
def realboxes(raw=False):
 im=Image.open('../30-climates/climates/raw/etopo.tif')
 for r in csv.DictReader(open('balance/real.csv')):
  lat,lon=float(r['lat']),float(r['lon'])
  y=(90-lat)*60-.5+(np.arange(500)-249.5)*.604*60/111.32
  x=(180+lon)*60-.5+(np.arange(800)-399.5)*.604*60/(111.32*np.cos(np.radians(lat)))
  l,t=int(np.floor(x.min())),int(np.floor(y.min()))
  w=int(np.ceil(x.max()))+1-l;b=int(np.ceil(y.max()))+1
  l%=im.width
  a=np.array(im.crop((l,t,min(l+w,im.width),b)),dtype='f')
  if a.shape[1]<w:a=np.c_[a,np.array(im.crop((0,t,w-a.shape[1],b)),dtype='f')]
  h=map_coordinates(a,np.meshgrid(y-t,x-np.floor(x.min()),indexing='ij'),order=1)
  if raw:
   yield r,h
   continue
  yield dict(sample='real',seed=r['seed'],margin=r['arm'],key='',mean=r['mean'],rugged=r['rugged'],sea=r['sea'],ocean604=r['ocean604'],pin=int(strip(grid(h),1).sum()),largest1=r['largest1'],largest3=r['largest3'],rain=r['rain'],**scan(h))
def lands(sample,folder):
 for p in sorted(folder.glob('all-*.json')):
  r=json.load(open(p))
  base=json.load(open(Path('../33-balance/balance/raw')/p.name))
  for k in ['seed','plan','donor','place','east','years']:assert r[k]==base[k]
  h=np.fromfile(p.with_suffix('.h'),'<f4').reshape(500,800)
  assert np.isfinite(h).all() and r['ocean']>0
  z=grid(h);land,mean,rug,*_=score(z)
  a=assess(h,{})
  yield dict(sample=sample,seed=r['seed'],margin=r['plan']['younger'],key=r['place'],mean=round(float(mean),2),rugged=round(float(rug),2),sea=round(float(100-land),3),ocean604=a['ocean604'],pin=int(strip(z,1).sum()),largest1=a['largest1'],largest3=a['largest3'],rain=round(float(rain_grid(folder,p.stem)[h>0].mean()),1),**scan(h))
if __name__=='__main__':
 real=list(realboxes());old=list(lands('old',Path('../33-balance/balance/raw')));new=list(lands('new',d))
 assert len(real)==127 and len(new)==len(old)==36
 write('terrain',real+old+new)
 stats=[]
 for rows in [real,old,new]:
  for excl in [False,True]:
   a=[r for r in rows if not excl or r['margin'] not in ['sam','Central Andes']]
   x=dict(sample=a[0]['sample'],excludeSA=excl,n=len(a),high=sum(float(r['mean'])>1000 for r in a))
   for k in 'mean rugged sea ocean604 pin largest1 largest3 comb'.split():
    x[k]=' / '.join(f'{v:.2f}' for v in np.percentile([float(r[k]) for r in a],[0,50,100]))
   stats.append(x)
 write('terrain-summary',stats)
