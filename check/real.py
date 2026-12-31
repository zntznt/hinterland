import csv,io,tarfile,hashlib,itertools,math
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.stats import spearmanr
Image.MAX_IMAGE_PIXELS=None
A=Path('..')
raw=A/'31-rain/rain/raw'
obs=sum(np.load(raw/(d+'.npy')) for d in('1991.2000','2001.2010','2011.2020'))/3
K=1.812
def score(z):
 b=z[:165,:265].reshape(33,5,53,5);ok=(b>0).mean((1,3))>.6
 rel=b.max((1,3))-np.where(b>0,b,np.inf).min((1,3));r=rel[ok]
 if not len(r):return None
 return 100*(z>0).mean(),z[z>0].mean(),100*(r>=600).mean(),100*(r>=300).mean(),100*(r<100).mean()
def summary(name,R):
 R=np.array(R,float);p=R[:,2];z=R[:,4];r=R[:,5]
 print(name,len(z),'high',sum(z>1000),'rugged',np.percentile(r,[0,25,50,75,100]).round(1),'height',np.percentile(z,[0,25,50,75,100]).round(),'land',round(np.median(R[:,3]),1),'rho',round(spearmanr(p,r,nan_policy='omit').statistic,3),'missing',np.isnan(p).sum())
def build():
 img=np.array(Image.open(A/'30-climates/climates/raw/etopo.tif'))
 with tarfile.open(A/'23-column/column/raw/crust.tar.gz') as t:
  b=np.loadtxt(io.BytesIO(t.extractfile('crust1.bnds').read())).reshape(180,360,9)
 H=b[:,:,2];T=H-b[:,:,8];dry=(H==b[:,:,0])&(H>0)
 def point(lat,lon):
  return map_coordinates(img,[(90-lat)*60-.5,((lon+180)%360)*60-.5],order=1,mode='grid-wrap')
 def frame(y,x):
  la=y-(np.arange(166)-82.5)*K/111.32;lo=x+(np.arange(266)-132.5)*K/(111.32*np.cos(np.radians(y)));Y,X=np.meshgrid(la,lo,indexing='ij')
  z=point(Y,X);s=score(z)
  if s is None or s[0]==100:return
  p=obs[((90-Y)*2).astype(int),(((X+180)%360)*2).astype(int)][z>0]
  idx=((90-Y).astype(int),((X+180)%360).astype(int))
  tt=T[idx][dry[idx]&(z>0)]
  return [y,x,np.nanmean(p) if np.isfinite(p).any() else np.nan,*s,np.mean(tt) if tt.size else np.nan]
 rows=[];log=[]
 for key,group in itertools.groupby(csv.DictReader(open('check/raw/t.csv')),lambda r:r['slab']):
  if key in ('him','exp','kur','izu'):continue
  lon,lat,az=np.array([[r[k] for k in ('lon','lat','az')] for r in group],float).T
  arc=np.r_[0,np.cumsum(111.32*np.hypot(np.diff(lat),np.diff(np.unwrap(lon,period=360))*np.cos(np.radians(lat[1:]))))]
  for at in np.arange(151,arc[-1],302):
   i=np.argmin(abs(arc-at));x,y=lon[i],lat[i];a=np.radians(az[i]+90)
   def along(d):return y+d*np.cos(a)/111.32,x+d*np.sin(a)/(111.32*np.cos(np.radians(y)))
   h=point(*along(np.arange(267)*K))
   reason='on land' if h[0]>0 else 'no coast' if h.max()<=0 else ''
   if not reason:
    yy,xx=along(np.argmax(h>0)*K+120.8);v=frame(yy,(xx+180)%360-180)
    if v is None:reason='no mixed frame'
    else:rows.append(v+[key,x,y,az[i]])
   log.append([key,x,y,az[i],reason or 'kept'])
 for path,head,data in [('points','slab,x,y,az,status',log),('real','lat,lon,rain,land,mean,rugged,hilly,flat,solid_km,slab,trench_lon,trench_lat,strike',rows)]:
  with open('check/'+path+'.csv','w') as f:
   w=csv.writer(f,lineterminator='\n');w.writerow(head.split(','));w.writerows(data)
 R=np.array([r[:9] for r in rows])
 print(len(log),'attempted')
 for name,m in [('all',R[:,3]>0),('majority',R[:,3]>50),('no sam',np.array([r[9]!='sam' for r in rows])),('rain available',np.isfinite(R[:,2]))]:summary(name,R[m])
 for m in [R[:,4]>1000,R[:,4]<=1000]:
  print('median solid',np.nanmedian(R[m,8]),'missing',np.isnan(R[m,8]).sum(),'slabs',' '.join(r[9] for r,t in zip(rows,m) if t))
 hand=np.load('check/raw/margins.npy');summary('owner',hand)
 print('high owner lat/lon',hand[hand[:,4]>1000,:2].T)
if __name__=='__main__':build()
