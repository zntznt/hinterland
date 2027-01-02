from pathlib import Path
import gzip,csv,json,base64
from netCDF4 import Dataset,num2date
from scipy.ndimage import distance_transform_edt
import numpy as np
d=Path('years/raw');out=Path('src/world/years');out.mkdir(exist_ok=True)
boxes=list(csv.DictReader(open('climates/coasts.csv')))
a=np.zeros((20,2,124,12,40),np.float32)
valid={}
for start in range(1901,2025,10):
 end=min(2024,start+9);ny=end-start+1
 for j,var in enumerate(['pre','tmp']):
  path=d/f'{start}.{var}.gz'
  if start==2011:path=Path('../30-climates/climates/raw')/(var+'.nc')
  if var=='pre' and start in (1991,2001):path=Path('../31-rain/rain/raw')/f'{start}.{end}.gz'
  with (Dataset(path) if path.suffix=='.nc' else Dataset('mem',memory=gzip.open(path).read())) as nc:
   time=nc['time'];assert len(time)==ny*12 and num2date(time[0],time.units).year==start
   lat,lon=nc['lat'][:],nc['lon'][:]
   for i,r in enumerate(boxes):
    y=float(r['lat']);x=float(r['lon']);c=111.32*np.cos(np.radians(y))
    X=x+(1 if r['sea']=='W' else -1)*(120.8+60.4*(np.arange(8)-3.5))/c
    Y=y-60.4*(np.arange(5)-2)/111.32
    xx=np.abs(lon[:,None]-X).argmin(0);yy=np.abs(lat[:,None]-Y).argmin(0)
    b=nc[var][:,yy.min():yy.max()+1,xx.min():xx.max()+1].filled(np.nan)[:,yy-yy.min()][:,:,xx-xx.min()]
    mask=~np.isfinite(b[0]);assert (~mask).any()
    valid.setdefault(i,~mask);assert np.array_equal(valid[i],~mask)
    near=distance_transform_edt(mask,return_distances=False,return_indices=True)
    v=b[:,near[0],near[1]].reshape(ny,12,40)
    assert np.isfinite(v).all() and (j or v.min()>=0)
    a[i,j,start-1901:end-1900]=v
 print(end,flush=True)
for i,r in enumerate(boxes):
 vals=np.rint(a[i]*10)
 assert vals.min()>-32768 and vals.max()<32768
 data=base64.b64encode(vals.astype('<i2').tobytes()).decode()
 (out/(r['key']+'.json')).write_text(json.dumps(dict(land=valid[i].astype(int).ravel().tolist(),data=data))+'\n')
