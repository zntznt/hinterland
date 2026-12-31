from results import *
out=[]
for seed in seeds:
 _,before=blocks(load('old-'+str(seed)))
 for stage in ('spill','rate','both'):
  n=stage+'-'+str(seed)
  if not (raw/(n+'.json')).exists():continue
  z=json.load(open(raw/(n+'.json')))
  _,after=blocks(load(n))
  r=dict(name=n,old=before.sum(),kept=(before&after).sum(),new=(after&~before).sum(),total=after.sum())
  for grid in ('1500','604'):
   for key in ('sediment','water'):
    r[key+grid+'_km3']=round((z['spill'] or {}).get(grid,{}).get(key,0)/1e9,3)
  for name,mask in [('old',before),('now',after)]:
   mask=mask.repeat(8,0).repeat(8,1)
   for tag in ['h','lake','depth','run']:
    v=load(n,tag)[:496][mask]
    assert np.isfinite(v).all()
    r[name+'_'+tag]=round(float(np.median(v)),5) if len(v) else ''
    if tag=='lake':r[name+'_lake_pct']=round(100*np.mean(v>0),2) if len(v) else ''
  out.append(r)
write('deposits',out)
