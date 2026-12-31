from pathlib import Path
import csv,json,numpy as np
raw=Path('rain/raw')
src=list(csv.DictReader(open('rain/transects.csv')))
coasts=list(csv.DictReader(open('climates/coasts.csv')))
lib={}
for r in coasts:
 key=r['key'];lib[key]=[]
 for site in (v for v in src if v['key']==key):
  a=json.load(open(raw/(key+'-'+site['source']+'.json')))['properties']['parameter']
  keys=sorted(a['TQV'])
  assert keys[0]=='19910101' and keys[-1]=='20201231' and len(keys)==10958
  m,u,v,w,t,p=np.array([[int(k[4:6])-1]+[a[n][k] for n in ['U50M','V50M','TQV','T2M','PRECTOTCORR']] for k in keys]).T
  sign=1 if r['sea']=='W' else -1
  km=sign*(float(site['lon'])-float(r['lon']))*111.32*np.cos(np.radians(float(r['lat'])))
  d=np.rint(np.degrees(np.arctan2(-sign*u,-v))/45)*45%360
  speed=np.hypot(u,v);t0=t+273.15+.0065*float(site['elevation'])
  classes=[];drizzle=[]
  for i in range(12):
   active=(p>=1)&(speed>0)&(w>0)
   drizzle.append(float(p[(m==i)&~active].sum()/30))
   for j in range(0,360,45):
    ix=np.flatnonzero((m==i)&(d==j)&active)
    if not len(ix):continue
    # Mean rainy day by direction and month. Within-day bursts unresolved.
    classes.append([i,j,24*len(ix)/30,*[float(x[ix].mean()) for x in [speed,w,t0]],6.5,float(p[ix].mean()/24)])
  assert abs(sum(c[-1]*c[2] for c in classes)+sum(drizzle)-p.sum()/30)<1e-5
  lib[key].append(dict(km=round(float(km),3),classes=classes,drizzle=drizzle))
 assert np.all(np.diff([v['km'] for v in lib[key]])>0)
(raw/'weather.json').write_text(json.dumps(lib))
