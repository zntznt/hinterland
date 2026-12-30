import numpy as np,json,csv
from pathlib import Path
def save(name,rows):
 with open('angle/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
def summary(name,path):
 h=np.fromfile(path,'<f4').reshape(500,800).astype(float);land=h[h>0]
 a=h[:480].reshape(6,80,10,80);z=np.where(a>0,a,np.nan)
 use=(a>0).mean((1,3))>.6
 floor=np.array([np.percentile(v[v>0],10) for v in a.transpose(0,2,1,3)[use]])
 return dict(name=name,mean=round(land.mean()),median=round(np.median(land)),peak=round(land.max()),pct_over1500=round(100*np.mean(land>=1500),1),blocks=len(floor),mean_block_floor=round(floor.mean()),floor_gt1000=int((floor>=1000).sum()),mean_local_above_floor=round((np.nanmean(z.transpose(0,2,1,3)[use],(1,2))-floor).mean()))
rows=[summary(i,f'../21-margin/margin/raw/{i}.h') for i in range(2101,2107)]
rows.extend(summary(k,f'../19-time/travel/raw/{k}.h') for k in ['mexico','japan','afghanistan','poland'])
save('before',rows)
if Path('angle/raw/old-2106.json').exists():
 rows=[]
 for i in range(2101,2107):
  data=json.load(open(f'angle/raw/old-{i}.json'))
  peak=max(data['rows'],key=lambda x:x[3])
  for site in ['sites','inland']:
   vals=data[site]
   rows.append(dict(seed=i,site=site,end_Ma=data['end'],peak_dry_mean=round(peak[3]),peak_age_Ma=round(peak[1],1),**{k:round(v) for k,v in vals.items()},net_surface_m_Myr=round(vals['netSurface']/(data['rows'][data['stop']-1][1]-data['rows'][-1][1]),1)))
 save('decay',rows)
if Path('angle/raw/2106.h').exists():save('after',[summary(i,f'angle/raw/{i}.h') for i in range(2101,2107)])
def compare(seed,which,h):
 b=h[:496].reshape(62,8,100,8);axes=(1,3)
 v=(b.max(axes)-np.where(b>0,b,np.inf).min(axes))[(b>0).mean(axes)>.6]
 return dict(seed=seed,version=which,land_pct=round(100*np.mean(h>0),2),
  mean=round(h[h>0].mean()) if (h>0).any() else None,peak=round(h.max()),blocks=len(v),
  rugged_pct=round(100*np.mean(v>=600),2) if len(v) else None)
if Path('angle/raw/2106.h').exists():
 rows=[]
 for seed in range(2101,2107):
  for label,base in [('old','../21-margin/margin/raw'),('new','angle/raw')]:
   rows.append(compare(seed,label,np.fromfile(f'{base}/{seed}.h','<f4').reshape(500,800)))
 for k in ['mexico','japan','afghanistan','poland']:
  rows.append(compare(k,'actual',np.fromfile(f'../19-time/travel/raw/{k}.h','<f4').reshape(500,800)))
 save('pairs',rows)
