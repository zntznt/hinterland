from data import crust,regions,raw,write
import numpy as np
import math
def height(t,hot):
 return 1000*((min(t,60)-38)*(3340-2920)/3340+max(t-60,0)*(3340-3390)/3340+1.6*hot)
assert height(38,0)==0 and height(38,1)==1600
assert height(59,0)<height(60,0)>height(61,0)
_,solid,dry=crust()
summary=[];cells=[]
for frame in regions:
 name=frame['name'];hot=int(frame['hot']);la,lo=float(frame['lat']),float(frame['lon'])
 z=np.fromfile(raw/(name+'.h'),'<f4').reshape(500,800).astype(float)
 assert np.isfinite(z).all()
 dl=604/111320; dx=dl/math.cos(math.radians(la))
 lat=la+(249.5-np.arange(500))*dl
 lon=lo+(np.arange(800)-399.5)*dx
 first=len(cells)
 for j,y in enumerate(89.5-np.arange(180)):
  if abs(y-la)>=250*dl:continue
  for i,x in enumerate(np.arange(360)-179.5):
   if abs(x-lo)>=400*dx or not dry[j,i]:continue
   if z[np.argmin(abs(lat-y)),np.argmin(abs(lon-x))]<=0:continue
   a=z[np.ix_(abs(lat-y)<.5,abs(lon-x)<.5)]
   t=solid[j,i]; assert t>0 and (a>0).any()
   cells.append(dict(name=name,lat=y,lon=x,T=t,predicted=height(t,hot),actual=a[a>0].mean()))
 sample=cells[first:]
 if sample:
  lower,mid,upper=np.quantile([c['actual'] for c in sample],[.16,.50,.84])
  t,p=[np.median([c[k] for c in sample]) for k in ['T','predicted']]
 else: t=p=lower=mid=upper=np.nan
 row=dict(group=frame['group'],name=name,hot=hot,n=len(sample),T=t,predicted=p,p16=lower,median=mid,p84=upper,error=p-mid)
 row['pass']=int(lower<=p<=upper)
 summary.append(row)
assert len(summary)==12
write('test.csv',summary);write('columns.csv',cells)
for g in ('margin','interior','plateau','all'):
 rows=[r for r in summary if g=='all' or r['group']==g]
 print(g,sum(r['pass'] for r in rows),len(rows),np.median([abs(r['error']) for r in rows]))
print('PASS' if all(r['pass'] for r in summary) else 'FAIL')
