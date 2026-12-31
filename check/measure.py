from real import *
import json,sys
from scipy.ndimage import label
sys.path.insert(0,'rain')
from coasts import rain_grid
folder=Path('check/raw')
rows=[];walls=[]
def strip(h,n):
 mask=np.zeros_like(h,bool)
 for a in (h,h.T):
  b=mask if a is h else mask.T
  b[n:-n]|=(a[n:-n]>0)&(a[:-2*n]<0)&(a[2*n:]<0)
 return mask
def largest(mask):
 labels,count=label(mask,np.ones((3,3)))
 if not count:return 0
 return np.bincount(labels.ravel())[1:].max()
for path in sorted(folder.glob('default-*.json')):
 meta=json.load(path.open());name=path.stem;seed=meta['seed']
 h=np.fromfile(path.with_suffix('.h'),'<f4').reshape(500,800)
 assert np.isfinite(h).all() and meta['ocean']>0
 rain=rain_grid(folder,name)[h>0].mean()
 z=h[:498,:798].reshape(166,3,266,3).mean((1,3))
 sha=hashlib.sha256(path.with_suffix('.h').read_bytes()).hexdigest()
 rows.append([seed,meta['place'],rain,*score(z),sha])
 u,g=np.fromfile(path.with_suffix('.geom'),'<f4').reshape(2,500,800)
 m=strip(h,1);b=strip(h,3)
 wet,n=label(h<0,np.ones((3,3)))
 # Candidates that actually cross the datum when subtracting the nominal rise.
 suspect=(u>h)&(g>1)
 def stat(m):
  a=m&suspect
  return [m.sum(),a.sum(),largest(a),round(g[a].max(initial=0),2)]
 walls.append([seed,meta['plan']['coastal']['name'],*stat(m),*stat(b),round(g.max(),2)])
 if seed==83010:
  q=np.s_[180:206,220:311];print('reported',m[q].sum(),(m&suspect)[q].sum(),b[q].sum(),largest(b[q]),wet[180,260],wet[204,260])
for name,head,data in [('worlds','seed,key,rain,land,mean,rugged,hilly,flat,sha256',rows),('walls','seed,marker,one,one_overlap,one_largest,one_peak,three,three_overlap,three_largest,three_peak,peak_anywhere',walls)]:
 with open('check/'+name+'.csv','w') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(head.split(','));w.writerows(data)
if len(rows)==24:
 G=np.array([[r[0],0,*r[2:-1]] for r in rows])
 R=np.array([row[:8] for row in list(csv.reader(open('check/real.csv')))[1:]],float)
 for name,a in [('original',G[:12]),('new',G[12:]),('all',G),('majority',G[G[:,3]>50]),('real',R)]:
  summary(name,a);print('rain split',[(len(v),round(np.median(v),2) if v.size else None) for v in (a[a[:,2]<500,5],a[a[:,2]>=500,5])])
