import json,csv,numpy as np
d=json.load(open('year/raw/stations.json'))
rows=[]
for id,a in d.items():
 if id=='gauge':continue
 obs,pred=a['obs'],a['pred']
 r=dict(station=id,key=a['key'])
 for k in ['temp','precip']:
  x,y=np.array(obs[k]),np.array(pred[k])
  assert np.isfinite(x+y).all()
  r[k+'_error']=round(np.mean(abs(x-y)),2);r[k+'_flat']=round(np.mean(abs(x-x.mean())),2)
  if k=='precip':r['mm_obs']=round(x.sum());r['mm_model']=round(y.sum())
  else:r['range_obs']=round(np.ptp(x),1);r['range_model']=round(np.ptp(y),1)
 r['months_agree']=sum(x==y for x,y in zip(obs['grow'],pred['grow']))
 if id.startswith('Nagano'):print('Nagano end SWE',np.round(pred['snow'],1))
 rows.append(r)
with open('year/stations.csv','w') as f:
 w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
for k in ['jp','mx']:
 a=[r for r in rows if r['key']==k]
 print(k,*[(j,np.mean([r[j] for r in a]).item()) for j in ('temp_error','temp_flat','precip_error','precip_flat','months_agree')])
g=d['gauge']
print('Alsea',g['area'],g['target'],g['offset'])
q=np.array([line.split()[-3:] for line in open('year/raw/river') if line.startswith('USGS')],float)
p=np.array(g['pred']);obs=np.array([q[q[:,1]==m,2].mean() for m in range(1,13)])*.3048**3
print('records',len(q),'obs',obs.round(1),'modeled',p.round(1),'r',np.corrcoef(obs,p)[0,1])
