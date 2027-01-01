import numpy as np,csv
from PIL import Image
from scipy.ndimage import map_coordinates,uniform_filter,zoom
from pathlib import Path
exec(Path('year/check.py').read_text().split('vals=[]')[0])
Image.MAX_IMAGE_PIXELS=None
im=Image.open('../30-climates/climates/raw/etopo.tif')
def count(z):
 return int(pin(z)),int(pin(z[:498,:798].reshape(166,3,266,3).mean((1,3)))),int(pin(zoom(z[:498,:798].reshape(166,3,266,3).mean((1,3)),3,order=1))),int(pin(uniform_filter(z,3)))
out=[]
for i,r in enumerate(real):
 lat,lon=float(r['lat']),float(r['lon'])
 y=(90-lat)*60-.5+(np.arange(500)-249.5)*.604*60/111.32
 x=(180+lon)*60-.5+(np.arange(800)-399.5)*.604*60/(111.32*np.cos(np.radians(lat)))
 l,t=int(np.floor(x.min())),int(np.floor(y.min()))
 w=int(np.ceil(x.max()))+1-l;b=int(np.ceil(y.max()))+1
 l%=im.width
 a=np.array(im.crop((l,t,min(l+w,im.width),b)),dtype='f')
 if a.shape[1]<w:a=np.c_[a,np.array(im.crop((0,t,w-a.shape[1],b)),dtype='f')]
 h=map_coordinates(a,np.meshgrid(y-t,x-np.floor(x.min()),indexing='ij'),order=1)
 if i in [10,85]:h.tofile(f'year/raw/real-{i}.h')
 direct=map_coordinates(a,np.meshgrid(y[1:498:3]-t,x[1:798:3]-np.floor(x.min()),indexing='ij'),order=1)
 out.append(['real',i,*count(h),int(pin(direct))])
for r in boxes('worlds'):
 if r['arm']=='all':
  out.append(['all',r['seed'],*count(np.fromfile('../33-balance/balance/raw/all-'+r['seed']+'.h','f').reshape(500,800)),None])
for k in ['real','all']:print(k,np.median([r[2:6] for r in out if r[0]==k],axis=0))
print('direct ETOPO centres',np.median([r[-1] for r in out if r[0]=='real']))
with open('year/detail.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('sample id native blocks reexpanded moving direct'.split());w.writerows(out)
