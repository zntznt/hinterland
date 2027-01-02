from pathlib import Path
import csv,json,numpy as np,gzip,base64
from netCDF4 import Dataset
boxes=list(csv.DictReader(open('climates/coasts.csv')))
counts=np.zeros((20,2,124,12,40),np.uint8)
data=np.zeros_like(counts,dtype=np.float32)
land=[]
for i,r in enumerate(boxes):
 rec=json.load(open('src/world/years/'+r['key']+'.json'))
 land.append(np.array(rec['land'],bool))
 data[i]=np.frombuffer(base64.b64decode(rec['data']),'<i2').reshape(2,124,12,40)/10
for start in range(1901,2025,10):
 end=min(2024,start+9);ny=end-start+1
 for j,var in enumerate(['pre','tmp']):
  path=Path('../35-years/years/raw')/f'{start}.{var}.gz'
  if start==2011:path=Path('../30-climates/climates/raw')/(var+'.nc')
  if var=='pre' and start in (1991,2001):path=Path('../31-rain/rain/raw')/f'{start}.{end}.gz'
  with (Dataset(path) if path.suffix=='.nc' else Dataset('mem',memory=gzip.open(path).read())) as nc:
   lat,lon=nc['lat'][:],nc['lon'][:]
   for i,r in enumerate(boxes):
    y=float(r['lat']);x=float(r['lon']);c=111.32*np.cos(np.radians(y))
    X=x+(1 if r['sea']=='W' else -1)*(120.8+60.4*(np.arange(8)-3.5))/c
    Y=y-60.4*(np.arange(5)-2)/111.32
    xx=np.abs(lon[:,None]-X).argmin(0);yy=np.abs(lat[:,None]-Y).argmin(0)
    for key in ['stn',var]:
     a=nc[key][:,yy.min():yy.max()+1,xx.min():xx.max()+1].filled(0)[:,yy-yy.min()][:,:,xx-xx.min()].reshape(ny,12,40)
     if key=='stn':counts[i,j,start-1901:end-1900]=a
     else:assert np.allclose(a[:,:,land[i]],data[i,j,start-1901:end-1900][:,:,land[i]],atol=.051)
 print(end,flush=True)
np.save('cover/raw/counts.npy',counts)
rows=[]
for i,r in enumerate(boxes):
 s=counts[i][:,:,:,land[i]]>0
 a=data[i][1][:,:,land[i]].mean((1,2))
 rows.append([r['key'],round(float(a[110:120].mean()-a[:30].mean()),3),*list((s.mean((2,3))<.5).sum(1)),*[(s.all((0,2,3))[j:k]).sum() for j,k in [(0,30),(0,100),(100,124)]],*list((s.mean((2,3))>=.5).all(0).reshape(1,-1).sum(1))])
with open('cover/support.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('key modernMinusEarly fillP fillT completeEarly completeTrain completeLate majorityBoth'.split());w.writerows(rows)
