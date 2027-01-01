from pathlib import Path
import csv,json,hashlib,sys
import numpy as np
from scipy.ndimage import label,map_coordinates
from PIL import Image
sys.path[:0]=['check','rain']
from real import score
from coasts import rain_grid
raw=Path('balance/raw')
def write(name,data):
 with open('balance/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(data[0]),lineterminator='\n');w.writeheader();w.writerows(data)
def strip(h,n):
 m=np.zeros_like(h,bool)
 for a,b in [(h,m),(h.T,m.T)]:
  b[n:-n]|=(a[n:-n]>0)&(a[:-2*n]<0)&(a[2*n:]<0)
 return m
def largest(m):
 l,n=label(m,np.ones((3,3)))
 return int(np.bincount(l.ravel())[1:].max()) if n else 0
def window(h):
 wet,n=label(h<=0,np.ones((3,3)))
 rim=np.unique(np.r_[wet[0],wet[-1],wet[:,0],wet[:,-1]])
 return round(100*np.isin(wet,rim[rim>0]).mean(),4)
def assess(h,base,mask=None):
 base['ocean604']=window(h)
 for step in [1,3]:
  m=strip(h,step)
  base['count'+str(step)]=int(m.sum());base['largest'+str(step)]=largest(m)
  if mask is not None:
   base['overlap'+str(step)]=int((m&mask).sum());base['candidate'+str(step)]=largest(m&mask)
   if base['seed']==83010:
    q=np.s_[180:206,220:311]
    print(base['arm'],step,'in reported box',m[q].sum(),largest(m[q]),(m&mask)[q].sum(),largest((m&mask)[q]))
 return base
def obs():
 im=Image.open('../30-climates/climates/raw/etopo.tif')
 out=[]
 for i,r in enumerate(csv.DictReader(open('check/real.csv'))):
  lat,lon=float(r['lat']),float(r['lon'])
  y=(90-lat)*60-.5+(np.arange(500)-249.5)*.604*60/111.32
  x=(180+lon)*60-.5+(np.arange(800)-399.5)*.604*60/(111.32*np.cos(np.radians(lat)))
  l,t=int(np.floor(x.min())),int(np.floor(y.min()))
  w=int(np.ceil(x.max()))+1-l;b=int(np.ceil(y.max()))+1
  l%=im.width
  a=np.array(im.crop((l,t,min(l+w,im.width),b)),dtype='f')
  if a.shape[1]<w:a=np.c_[a,np.array(im.crop((0,t,w-a.shape[1],b)),dtype='f')]
  h=map_coordinates(a,np.meshgrid(y-t,x-np.floor(x.min()),indexing='ij'),order=1)
  row=dict(seed=i,arm=r['slab'],rain=r['rain'],sea=100-float(r['land']),mean=r['mean'],rugged=r['rugged'],lat=lat,lon=lon)
  out.append(assess(h,row))
 write('real',out)
def worlds():
 out=[]
 for arm,folder in [('default',Path('../32-margins/check/raw')),('band',raw),('all',raw)]:
  for f in sorted(folder.glob(arm+'-*.json')):
   r=json.load(f.open());seed=r['seed']
   if seed<85000:
    original=json.load(open('../32-margins/check/raw/default-'+str(seed)+'.json'))
    for k in ['seed','plan','donor','place','east','years']:assert r[k]==original[k],(seed,k)
   h=np.fromfile(f.with_suffix('.h'),'<f4').reshape(500,800)
   assert np.isfinite(h).all() and r['ocean']>0
   z=h[:498,:798].reshape(166,3,266,3).mean((1,3))
   land,mean,rugged,*_=score(z)
   u,g=np.fromfile(f.with_suffix('.geom'),'<f4').reshape(2,500,800)
   row=dict(seed=seed,arm=arm,key=r['place'],margin=r['plan']['younger'],rain=round(float(rain_grid(folder,f.stem)[h>0].mean()),2),sea=round(100-land,4),mean=round(float(mean),3),rugged=round(float(rugged),4),marker=r['plan']['coastal']['name'],omitted=int(r['datum'].get('omitted',False)),shift=r['shift'],rivers=r['rivers'],sha256=hashlib.sha256(h.tobytes()).hexdigest())
   out.append(assess(h,row,(u>h)&(g>1)))
 write('worlds',out)
def summary():
 data=list(csv.DictReader(open('balance/worlds.csv')));real=list(csv.DictReader(open('balance/real.csv')))
 groups={'real':real,'real-no-SAm':[r for r in real if r['arm']!='sam']}
 for k in ['default','band','all']:
  for name,rows in [('repeat',[r for r in data if r['arm']==k and int(r['seed'])<85000]),('new',[r for r in data if r['arm']==k and int(r['seed'])>=85000]),('combined',[r for r in data if r['arm']==k])]:
   if not rows or name=='combined' and k!='all':continue
   groups[k+'-'+name]=rows
   groups[k+'-'+name+'-no-Andes']=[r for r in rows if r['margin']!='Central Andes']
 result=[]
 for name,rows in groups.items():
  if not rows:continue
  x=dict(sample=name,n=len(rows),high=sum(float(r['mean'])>1000 for r in rows))
  for k in ['mean','rugged','sea','ocean604','count1','largest1','count3','largest3','candidate1','candidate3']:
   values=[float(r[k]) for r in rows if k in r]
   x[k]=' / '.join(f'{v:.2f}' for v in np.percentile(values,[0,50,100])) if values else ''
  result.append(x)
 write('summary',result)
if __name__=='__main__':
 if not Path('balance/real.csv').exists():obs()
 worlds();summary()
