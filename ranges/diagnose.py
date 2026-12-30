from pathlib import Path
import csv,zipfile,gzip,json,hashlib
import numpy as np
from scipy.ndimage import label,uniform_filter
raw=Path('ranges/raw')
archive=zipfile.ZipFile(raw/'fleet-7d852fec3ae04b80.zip')
entries={Path(p).name:p for p in archive.namelist()}
def layer(n,k):
 return np.frombuffer(gzip.decompress(archive.read(entries[str(n)+k+'.gz'])),'<f4').reshape(500,800)
peaks=[];bands=[]
for n in [2107,2110,2118]:
 h=layer(n,'.h')
 assert h.tobytes()==Path('../27-shores/shores/raw/'+str(n)+'.h').read_bytes()
 y,x=np.unravel_index(h.argmax(),h.shape)
 layers={k:layer(n,k) for k in ['lava','loose','lake','depth','worn','river','marine','run']}
 t,X,Y,H,R,dx=np.array(json.loads(archive.read(entries[str(n)+'events.json']))).T
 d=np.hypot((x+.5)*604-X,(y+.5)*604-Y)
 for k in np.where(d<R)[0]:
  peaks.append(dict(seed=n,x=x,y=y,summit=h[y,x],surviving_lava=layers['lava'][y,x],age=t[k],offset=d[k],drawn_height=H[k],radius=R[k],volume_km3=2*np.pi/8.75*H[k]*R[k]**2/1e9))
 if n==2118:continue
 # Smoothest quartile of slopes among above-median dry cells, keep connected bands.
 dry=h>0;high=h>np.median(h[dry]);grade=np.hypot(*np.gradient(h))
 quiet=high&(grade<=np.percentile(grade[high],25))
 ids,_=label(quiet)
 for i in np.bincount(ids.ravel())[1:].argsort()[::-1][:5]+1:
  mask=ids==i; yy,xx=np.where(mask)
  row=dict(seed=n,area=mask.sum()*.604**2,x0=xx.min(),x1=xx.max(),y0=yy.min(),y1=yy.max(),height=np.median(h[mask]),lake_share=np.mean(layers['lake'][mask]>0),submerged=np.mean(layers['depth'][mask]>.01))
  row.update({k:np.median(a[mask]) for k,a in layers.items()})
  bands.append(row)
  print(n,*(round(float(v),3) for v in list(row.values())[1:]))
for key,rows in [('peaks',peaks),('bands',bands)]:
 with open('ranges/'+key+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
