import csv,gzip,subprocess,json
from pathlib import Path
import numpy as np
from netCDF4 import Dataset
from PIL import Image
from scipy.stats import spearmanr
B='AAABBBBBBCCD EEEDDDFFHGGGGGHH'.replace(' ','')
R='AABBBCCBDFEEGHH'
assert len(B)==28 and len(R)==15
root=Path('cover/raw')
boxes={r['key']:r for r in csv.DictReader(open('climates/coasts.csv'))}
def write(name,rows):
 with open('cover/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
def inputs(lat,lon,h,T,P,sun,conduct,storage):
 a=np.zeros(50,np.float32)
 cold=min(T)
 a[:4]=lat,300,101325*(1-(9.80665*h)/(1004.68506*288.16))**(1004.68506*.02896968/8.314462618),.006*cold**2+1.316*cold-21.9
 a[4:16]=T;a[16:28]=P;a[28:40]=sun;a[40:42]=conduct;a[42:44]=storage;a[48]=lon
 assert np.isfinite(a).all() and min(storage)>0 and min(P)>=0 and min(sun)>=0 and max(sun)<=100
 return a
def execute(a):
 np.asarray(a,dtype='<f4').tofile(root/'in.bin')
 subprocess.run([root/'veg'],check=True)
 v=np.fromfile(root/'out.bin','<f4')
 assert len(v)==len(a) and np.isfinite(v).all() and (v>=1).all() and (v<=28).all() and (v==v.round()).all(),np.unique(v)
 return np.array([B[int(i)-1] for i in v])
def points(r):
 y=float(r['lat']);x=float(r['lon']);c=111.32*np.cos(np.radians(y))
 X=x+(1 if r['sea']=='W' else -1)*120.8/c
 for i in np.where(abs(89.75-.5*np.arange(360)-y)*111.32<=151)[0]:
  for j in np.where(abs(-179.75+.5*np.arange(720)-X)*c<=241.6)[0]:
   yield i,j
def validation():
 climate={}
 for var in ['tmp','pre']:
  for start in [1961,1971,1981]:
   file=Path('../35-years/years/raw')/f'{start}.{var}.gz'
   with Dataset('mem',memory=gzip.open(file).read()) as nc:
    data=nc[var][:].filled(np.nan).reshape(10,12,360,720).mean(0)[:,::-1,:]
    climate[var]=climate.get(var,0)+data/3
 with Dataset(root/'biome/BIOME4_inputdata.nc') as a:
  # The fields start in the north, despite the reversed latitude coordinate.
  sun=a['sun'][:].astype(float).filled(np.nan)/10
  whc=a['whc'][:].filled(np.nan);perc=a['perc'][:].filled(np.nan)
  test=a['temp'][0].astype(float).filled(np.nan)/10
  for t in [test,test[::-1]]:
   ok=np.isfinite(t+climate['tmp'][0])
   print('Jan orientation r',np.corrcoef(t[ok],climate['tmp'][0][ok])[0,1],flush=True)
 with Dataset(root/'vegtype_0.5.nc') as a:ref=a['vegtype'][0,0].filled(0)
 Image.MAX_IMAGE_PIXELS=None
 im=Image.open('../30-climates/climates/raw/etopo.tif')
 group=[];truth=[];batch=[];total={};stations={}
 for k,r in boxes.items():
  total[k]=0;sup=[]
  for i,j in points(r):
   if not 1<=ref[i,j]<=15:continue
   total[k]+=1
   cap=whc[:,i,j];cond=perc[:,i,j];light=sun[:,i,j]
   t=climate['tmp'][:,i,j];p=climate['pre'][:,i,j]
   if not np.isfinite(np.r_[cap,cond,light,t,p]).all() or min(cap)<=0 or max(cap)>=999 or min(cond)<=0 or max(cond)>=999:continue
   z=np.array(im.crop((30*j,30*i,30*j+30,30*i+30)))
   h=z[z>0].mean() if (z>0).any() else 0
   batch.append(inputs(89.75-.5*i,-179.75+.5*j,h,t,p,light,cond,cap*[.3,1.2]))
   group.append(k);truth.append(R[int(ref[i,j])-1]);sup.append(np.r_[light,cond])
  if sup:stations[k]=np.median(sup,0).tolist()
 (root/'ancillary.json').write_text(json.dumps(stations))
 print('valid',len(batch),sum(total.values()),flush=True)
 v=execute(batch);y=np.array(truth);g=np.array(group)
 classes,c=np.unique(y,return_counts=True);mode=classes[c.argmax()]
 rows=[];wins=0
 for key in boxes:
  ok=g==key
  if not ok.any():
   rows.append(dict(key=key,total=total[key],n=0,accuracy='',baseline=''));continue
  acc=np.mean(v[ok]==y[ok]);base=np.mean(y[ok]==mode)
  wins+=int(acc>base)
  rows.append(dict(key=key,total=total[key],n=ok.sum(),accuracy=round(acc,4),baseline=round(base,4)))
 write('real-test',rows)
 write('confusion',[dict(actual=k,**{j:sum((y==k)&(v==j)) for j in 'ABCDEFGH'}) for k in 'ABCDEFGH'])
 macro=np.mean([np.mean(v[y==k]==k) for k in classes])
 print('represented',len(set(g)),'wins',wins,'accuracy',np.mean(v==y),'constant',mode,np.mean(y==mode),'macro',macro,'constant macro',1/len(classes))
 print('Pass',len(set(g))==20 and wins>10 and np.mean(v==y)>np.mean(y==mode) and macro>1/len(classes))
if __name__=='__main__':validation()
