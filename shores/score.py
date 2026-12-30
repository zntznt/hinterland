from pathlib import Path
import sys, csv, json, shutil, subprocess, hashlib
import numpy as np
from scipy.ndimage import label,uniform_filter,maximum_filter,minimum_filter
sys.path.insert(0,'travel')
# Exact previous paired networks and scoring, without invoking the old regional suite.
exec(Path('belt/ratio.py').read_text().split('rows=[t.measure')[0])
raw=Path('shores/raw')
real=['mexico','japan','afghanistan','poland']
old='../19-time/travel/raw/'
def frac(n):
 return np.fromfile(old+n+'.irr','d')[np.fromfile(old+n+'.h','f')>0].mean()
irr=np.mean([frac(n) for n in real])
def plains(h):
 dry=h>0
 gentle=dry&(np.hypot(*np.gradient(h,604))<.08)
 avg=lambda a:uniform_filter(a.astype(float),16,mode='constant',cval=0)
 count=avg(dry)
 high=maximum_filter(np.where(dry,h,-np.inf),16,mode='constant',cval=-np.inf)
 low=minimum_filter(np.where(dry,h,np.inf),16,mode='constant',cval=np.inf)
 mask=dry&(count>.5*avg(np.ones_like(h)))&(avg(gentle)>=.8*count)&(high-low<=91.44)
 lab,_=label(mask)
 sizes=np.bincount(lab.ravel())[1:]
 wide=sizes[sizes>=256]
 return len(wide),100*wide.max(initial=0)/max(1,dry.sum())
def measure(n):
 name=str(n)
 path=raw/(name+'.h')
 if n in real:
  original=old+n+'.'
  shutil.copyfile(original+'h',path)
  record=''
 else:
  original='travel/raw/synthetic.'
  shutil.copyfile(path,original+'h')
  np.full(t.N,irr).tofile(original+'irr')
  np.arange(t.N,dtype='i').tofile(original+'index')
  lat=subprocess.check_output(['node','shores/weather.mjs',name],text=True).strip()
  subprocess.run(['node','travel/farm.mjs','synthetic',lat],check=True)
  record=json.loads((raw/(name+'.json')).read_text())['plan']['coastal']['name']
 h=np.fromfile(path,'<f4').reshape(500,800).astype(float)
 assert np.isfinite(h).all()
 b=h[:496].reshape(62,8,100,8)
 ax=(1,3)
 ranges=(b.max(ax)-np.where(b>0,b,np.inf).min(ax))[(b>0).mean(ax)>.6]
 nplain,big=plains(h)
 row=dict(name=name,land=100*(h>0).mean(),mean=h[h>0].mean() if (h>0).any() else '',rugged=100*(ranges>=600).mean() if ranges.size else '',plains=nplain,biggest=big,people='',messages='',record=record,irr=frac(n) if n in real else irr,sha256=hashlib.sha256(path.read_bytes()).hexdigest())
 if (np.fromfile(original+'potential','d')*(h.ravel()>0)*(np.fromfile(original+'filled','d')-h.ravel()<=.001)).any():
  z=t.score(name,original)
  row.update({k:z[k] for k in ('people','messages','people_unreachable','messages_unreachable','x','y')})
 else:row.update({k:'' for k in ('people_unreachable','messages_unreachable','x','y')})
 print(name,nplain,round(big,2),row['people'],flush=True)
 return {k:round(v,6) if isinstance(v,float) else v for k,v in row.items()}
if __name__=='__main__':
 assert plains(np.ones((500,800)))==(1,100.)
 a=np.ones((500,800));a[:,390:410]=-1000
 assert plains(a)[0]==2
 target=Path('shores/results.csv')
 if not target.exists():
  for n in real:
   r=measure(n)
   with target.open('a') as f:
    w=csv.DictWriter(f,list(r),lineterminator='\n')
    if not f.tell():w.writeheader()
    w.writerow(r)
 rows={r['name']:r for r in csv.DictReader(target.open())}
 for n in [*range(2101,2119),*real]:
  if str(n) in rows:continue
  r=measure(n)
  rows[str(n)]=r
  with target.open('a') as f:csv.DictWriter(f,list(r),lineterminator='\n').writerow(r)
 with target.open('w') as f:
  w=csv.DictWriter(f,list(rows['mexico']),lineterminator='\n');w.writeheader()
  for n in [*range(2101,2119),*real]:w.writerow(rows[str(n)])
