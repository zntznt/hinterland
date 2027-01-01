from pathlib import Path
import numpy as np,json,csv
d=Path('year/raw')
def export(name,rows):
 with open('year/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
rows=[]
for seed in (86011,86037,86040,86009,86010,86019,86001,86002,86003):
 result=[]
 for arm in ('before','trial'):
  p=d/f'{arm}-{seed}.json'
  if arm=='trial' and seed==86040:
   assert not p.exists()
   rows.append(dict(seed=seed,margin=r['plan']['younger'],climate=r['place'],before=round(result[0],2),trial='no ocean',sea_pct=0,identical=False,passed=False))
   break
  r=json.loads(p.read_text())
  h=np.fromfile(p.with_suffix('.h'),'<f4').reshape(500,800)
  assert np.isfinite(h).all() and r['ocean']>0
  z=h[:498,:798].reshape(166,3,266,3).mean((1,3))
  result.append(float(z[z>0].mean()))
  if arm=='before':base=p
 if len(result)<2:continue
 same=lambda suffix:p.with_suffix(suffix).read_bytes()==base.with_suffix(suffix).read_bytes()
 eq=same('.h') and same('.rain')
 a,b=result
 ok=eq
 if r['plan']['younger']=='Central Andes':
  l=r['root']
  print(seed,l,r['magma'])
  ok=b>a and abs(l['shortening']-337)<1e-6 and abs(l['shallow']+l['deep']-11795)<1e-5
 rows.append(dict(seed=seed,margin=r['plan']['younger'],climate=r['place'],before=round(a,2),trial=round(b,2),sea_pct=round(r['ocean']/4000,2),identical=eq,passed=ok))
export('growth',rows)
print('Gate',all(r['passed'] for r in rows))
months=np.fromfile(d/'trial-86011.year','<f4').reshape(12,5,250,400)
export('monthly',[dict(month=m+1,temperature=round(float(np.nanmean(t)),2),rain=round(float(np.nanmean(p)),2),snow=round(float(np.nanmean(s)),2),max_flow=round(float(np.nanmax(q)),2),growing_pct=round(float(np.nanmean(g)*100),2)) for m,(t,p,s,q,g) in enumerate(months)])
