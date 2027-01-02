import json,csv,sys
import numpy as np
from scipy.special import ndtr
d=json.load(open('years/raw/pred.json'));s=d['s']
def pack(t,p,solid,daily=False):
 u=t/s
 degree=t*ndtr(u)+s*np.exp(-u*u/2)/np.sqrt(2*np.pi) if daily else np.maximum(t,0)
 delta=p*solid-3*degree*d['DAYS']
 a=0
 for v in delta:a=max(0,a+v)
 a-=max(0,sum(delta));snow=[]
 for v in delta:
  a=max(0,a+v);snow.append(a)
 return np.array(snow)
def assess(rows,k):
 P=np.array([r['P'] for r in rows]);pred=np.array([r[k] for r in rows])
 err=np.abs(P-pred).mean(1);keys=np.array([r['key'] for r in rows])
 metrics=[err.mean(),np.mean([err[keys==i].mean() for i in set(keys)]),np.mean((pred-P).sum(1)),pred.sum()/P.sum()]
 scores=[]
 for r in rows:
  if not r['T']:continue
  T,M=np.array(r['T']),np.array(r['model'])
  ref=pack(T,np.array(r['P']),r['obsSolid'])>0
  scores.append([np.abs(T-M).mean(),*[sum((pack(M,np.array(r['256']),r['solid'],a)>0)!=ref) for a in [False,True]]])
 return [round(float(x),3) for x in metrics+([] if not scores else list(np.mean(scores,0)))]
mode=sys.argv[1]
with open('years/'+mode+'.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('split group n km mae coast_mae bias_mm ratio temp_mae snow_wrong daily_wrong'.split())
 for split in [mode,'extra-'+mode]:
  sample=[r for r in d['rows'] if r['split']==split]
  for g in ['all','sea','lee','basin',*sorted(set(r['key'] for r in sample))]:
   rows=[r for r in sample if g=='all' or r['group']==g or r['key']==g]
   if not rows:continue
   for k in ['256','512']:w.writerow([split,g,len(rows),1024//int(k),*assess(rows,k)])
if mode=='dev':
 r=next(r for r in d['rows'] if r['id']=='00047610')
 print('Nagano',r['group'],sum(r['P']),sum(r['256']),sum(r['512']))
 for a in [False,True]:print(pack(np.array(r['model']),np.array(r['256']),r['solid'],a))
