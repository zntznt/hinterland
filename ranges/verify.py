from pathlib import Path
import numpy as np, csv,hashlib
def read(p):return {r['name']:r for r in csv.DictReader(open(p))}
before=read('../27-shores/shores/results.csv')
after=read('ranges/results.csv')
assert list(after)==list(before)
for n,r in after.items():
 f=Path('ranges/raw/'+n+'.h')
 assert hashlib.sha256(f.read_bytes()).hexdigest()==r['sha256']
 h=np.fromfile(f,'<f4').reshape(500,800)
 assert abs(100*(h>0).mean()-float(r['land']))<1e-6
 assert abs(h[h>0].mean(dtype=float)-float(r['mean']))<1e-6
 b=[h[y:y+8,x:x+8] for y in range(0,496,8) for x in range(0,800,8)]
 spans=[np.ptp(v[v>0].astype(float)) for v in b if (v>0).sum()>=39]
 assert abs(100*(np.array(spans)>=600).mean()-float(r['rugged']))<1e-6
 if not n.isdigit():assert r==before[n]
print('22 frames verified, real results equal')
with open('ranges/pairs.csv','w') as f:
 w=csv.writer(f,lineterminator='\n')
 keys=['land','mean','rugged','plains','biggest','people','messages']
 w.writerow(['name']+[k+'_'+v for k in keys for v in ['27','28']])
 for n in after:w.writerow([n]+[r[n][k] for k in keys for r in [before,after]])
for r in (before,after):
 for k in ('land','mean','rugged','plains','biggest','people','messages'):
  v=[float(r[n][k]) for n in r if n.isdigit()]
  print(k,np.round(np.quantile(v,[0,.5,1]),4))
