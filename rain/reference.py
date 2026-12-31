import csv,sys,json,math,gzip
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates,distance_transform_edt,uniform_filter
from netCDF4 import Dataset
from PIL import Image
Image.MAX_IMAGE_PIXELS=21600*10800
raw=Path('rain/raw')
old=Path('../30-climates/climates/raw')
def pre(decade):
 path=raw/(decade+'.npy')
 if not path.exists():
  data=Dataset(old/'pre.nc') if decade=='2011.2020' else Dataset('mem',memory=gzip.open(raw/(decade+'.gz')).read())
  with data as nc:
   a=sum(nc['pre'][i:i+12].filled(np.nan).astype(float) for i in range(0,120,12))[:,::-1,:]/10
   np.save(path,a.sum(0))
 return np.load(path)
before=pre('2011.2020')
obs=before if 'old' in sys.argv else (before+pre('1991.2000')+pre('2001.2010'))/3
def nearest(a):
 j,k=distance_transform_edt(~np.isfinite(a),return_indices=True,return_distances=False)
 return a[j,k]
obs=nearest(obs);before=nearest(before)
boxes=list(csv.DictReader(open('climates/coasts.csv')))
stations=list(csv.DictReader(open('rain/transects.csv')))
if not (raw/'lb.h').exists():
 image=Image.open(old/'etopo.tif')
for r in boxes:
 key=r['key'];y=float(r['lat']);x=float(r['lon']);sgn=1 if r['sea']=='W' else -1
 c=111.32*np.cos(np.radians(y))
 def coord(nx,ny,dx):
  lat=y-(np.arange(ny)+.5-ny/2)*dx/111.32
  lon=x+sgn*(120.8+(np.arange(nx)+.5-nx/2)*dx)/c
  return np.meshgrid(lat,lon,indexing='ij')
 yy,xx=coord(800,500,.604)
 for tag,a in [('obs',obs),('pre',before)]:
  a[((90-yy)*2).astype(int),((xx+180)*2).astype(int)].astype('<f4').tofile(raw/(key+'.'+tag))
 if not (raw/(key+'.h')).exists():
  v,u=coord(256,256,4)
  # MERRA-2 cell dimensions. Original solver always works west to east.
  left=int((min(u.min(),x)-1+180)*60);right=int((max(u.max(),x)+1+180)*60)
  top=int((90-v.max()-1)*60);bottom=int((90-v.min()+1)*60)
  z=np.asarray(image.crop((left,top,right,bottom)))
  def sample(z,y,x):
   return map_coordinates(z,[(90-y)*60-.5-top,(x+180)*60-.5-left],order=1,mode='nearest')
  sample(z,yy,xx).astype('<f4').tofile(raw/(key+'.h'))
  z=np.maximum(0,z)
  sample(uniform_filter(z,(round(4*60/111.32),max(1,round(4*60/c)))),v,u).astype('<f4').tofile(raw/(key+'.actual'))
  sample(uniform_filter(z,(30,38)),v,u).astype('<f4').tofile(raw/(key+'.coarse'))
 h=np.fromfile(raw/(key+'.h'),'f')
 p=lambda tag:np.fromfile(raw/(key+'.'+tag),'f')[h>0].mean()
 print(key,round(p('pre')),round(p('obs')),flush=True)
