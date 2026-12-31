from results import *
rows=[]
for seed in seeds:
 before=blocks(load('old-'+str(seed)))[1]
 for stage in ['spill','rate','both']:
  n=stage+'-'+str(seed)
  if not (raw/(n+'.lake')).exists():continue
  h=load(n)
  dry,after=blocks(h)
  b=h[:496].reshape(62,8,100,8)
  rough=np.ptp(b,axis=(1,3))>=20
  counts=[(before&m).sum() for m in (after,~dry,dry&rough,dry&~rough&~after)]
  assert sum(counts)==before.sum()
  r=dict(name=n,remains=counts[0],at_most_60pct_dry=counts[1],relief_at_least_20=counts[2],flat_but_low=counts[3])
  def unpack(m):return m.repeat(8,0).repeat(8,1)
  lake=load(n,'lake')[:496]
  rock=h[:496]-lake
  relief=np.ptp(rock.reshape(62,8,100,8),axis=(1,3))
  for tag,mask in [('flat',after),('other',dry&rough&(b.mean((1,3))>200))]:
   r[tag+'_beneath_lake_relief']=round(float(np.median(relief[mask])),2)
   r[tag+'_lake_m']=round(float(np.median(lake[unpack(mask)])),2)
   r[tag+'_median_relief']=round(float(np.median(np.ptp(b,axis=(1,3))[mask])),2)
  rows.append(r)
write('footprints',rows)
