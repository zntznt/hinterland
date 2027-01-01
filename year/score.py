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
assert len(q)==360
for key in ('jp','mx'):
 country=[r for r in rows if r['key']==key]
 for j in ('temp','precip'):
  print(key,j,sum(r[j+'_error'] for r in country)<sum(r[j+'_flat'] for r in country))
 print(key,'growing',sum(r['months_agree'] for r in country)>6*len(country))
print('range',np.ptp(d['Mito_47629']['pred']['temp'])>np.ptp(d['Veracruz_76692']['pred']['temp']))
winter=[11,0,1];summer=[5,6,7]
snow=np.array(d['Nagano_47610']['pred']['snow'])
print('snow',snow[winter].mean()>0 and snow[summer].max()==0)
print('flow',np.corrcoef(obs,p)[0,1]>0 and all(v[winter].mean()>v[summer].mean() for v in [p,obs]))
