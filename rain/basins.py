"""Only derived aggregates leave this offline diagnostic."""
from pathlib import Path
import numpy as np,struct,zipfile,csv
from scipy.special import gamma,gammainc
from netCDF4 import Dataset
from scipy.ndimage import distance_transform_edt
exec(Path('spill/global.py').read_text().split('ok=')[0].replace('spill/raw/','../29-spill/spill/raw/'))
p=np.array([float(d[i:i+w][fields['MAP']].strip(b'* ') or 'nan') for i in range(h,h+n*w,w)])
with zipfile.ZipFile('../29-spill/spill/raw/global.zip') as z:
 s=z.read(next(a for a in z.namelist() if a.endswith('.shp') and '/' not in a))
assert len(s)==100+28*n and all(struct.unpack_from('<I',s,108+i*28)[0]==1 for i in range(n))
lon,lat=np.array([struct.unpack_from('<dd',s,112+i*28) for i in range(n)]).T
valid=(p>0)&(k>0)&(e>0)
p,k,e,lat,lon=[x[valid] for x in (p,k,e,lat,lon)]
def climate(key):
 with Dataset('../30-climates/climates/raw/'+key+'.nc') as f:
  a=sum(f[key][i:i+12].filled(np.nan).astype(float) for i in range(0,120,12))[:,::-1,:]/10
  j,l=distance_transform_edt(~np.isfinite(a[0]),return_indices=True,return_distances=False)
  ix=((90-lat)*2).astype(int),((180+lon)*2).astype(int)
  return a[:,j[ix],l[ix]]
t,dt=climate('tmp'),climate('dtr')
mid=np.array([17,47,75,105,135,162,198,228,258,288,318,344])[:,None]
days=np.array([31,28,31,30,31,30,31,31,30,31,30,31])[:,None]
phi=np.radians(lat);j=mid*2*np.pi/365
dec=.409*np.sin(j-1.39);w=np.arccos(np.clip(-np.tan(phi)*np.tan(dec),-1,1))
sun=.408*1440/np.pi*.082*(1+.033*np.cos(j))*(w*np.sin(phi)*np.sin(dec)+np.cos(phi)*np.cos(dec)*np.sin(w))
pet=np.maximum(0,.0023*(t+17.8)*np.sqrt(dt)*sun*days).sum(0)
def storm(R,K):
 sec=31557600
 u=1000**1.5/3.7*(R/sec)**.45*K
 v=14.21**1.5
 shape=2.01;x=1.01*(u/v)**(1/.75)
 return 1.86e-14*sec*1e6*(u*1.01**.75*gamma(shape-.75)/gamma(shape)*gammainc(shape-.75,x)-v*gammainc(shape,x))
rows=[]
for label,evap in [('local',pet),('sensitivity',1000)]:
 f=evap/p
 R=np.maximum(.001,p*((1+f**2.6)**(1/2.6)-f)/1000)
 print(label,len(e),np.linalg.lstsq(np.c_[np.ones(len(e)),np.log(k),np.log(R)],np.log(e),rcond=None)[0])
 errors=[]
 for law,pred in [('30',.00366*k**2.3*R**1.035),('ST7',storm(R,k))]:
  assert (pred>0).all() and np.isfinite(pred).all()
  scores=[]
  for name,m in [('dry',p<250),('middle',(p>=250)&(p<2000)),('wet',p>=2000),('400–2000',(p>=400)&(p<2000))]:
   ratio=pred[m]/e[m];error=np.median(abs(np.log(ratio)))
   rows.append([label,law,name,m.sum(),round(np.median(ratio),5),round(error,5),round(np.exp(error),3)])
   scores.append(error)
  errors.append(np.array(scores[:3]))
 a,b=errors
 print(a,b,a.mean(),b.mean(),'pass',b.mean()<a.mean() and b.max()<a.max() and b[0]<a[0] and (b<a).sum()>=2)
with open('rain/basins.csv','w') as out:
 w=csv.writer(out,lineterminator='\n');w.writerow(['PET','law','band','n','median_ratio','median_absolute_log_error','typical_factor']);w.writerows(rows)
