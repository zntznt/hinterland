import csv,subprocess,json
import numpy as np
from scipy.ndimage import label
from scipy.signal import find_peaks
from dem import sites,raw
model=json.loads(subprocess.check_output(['node','coast/change.mjs']))
metrics=('relief_m','width_km','offset_km')
def measure(a,x):
 # row indices from north, progress inland from south. Coast at cell edge.
 components,_=label(a>0)
 main=components==1+np.argmax(np.bincount(components.ravel())[1:])
 for i in range(a.shape[1]):
  land=main[::-1,i]
  if not land.any() or land[0]:continue
  start=int(np.argmax(land))
  end=start
  while end<len(land) and land[end] and (end-start+.5)*x<=100:end+=1
  v=np.r_[0.,a[::-1,i][start:end]]
  if end<len(land) and not land[end] and (end-start)*x<=100:v=np.r_[v,0.]
  else: # do not invent a back basin at the edge of the search
   pass
  p,r=find_peaks(v,prominence=(None,None),width=(None,None),rel_height=.5)
  if not len(p):continue
  k=int(np.argmax(r['prominences']))
  d=(np.arange(v.size)-.5)*x;d[0]=0
  if v[-1]==0:d[-1]-=.5*x
  def pos(ip):return np.interp(ip,np.arange(v.size),d)
  yield dict(line=i,relief_m=r['prominences'][k],width_km=pos(r['right_ips'][k])-pos(r['left_ips'][k]),
    offset_km=d[p[k]],shore_row=len(land)-1-start,crest_row=len(land)-start-p[k])
def save(name,rows):
 with open('coast/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
def run():
 x=.604
 d=(np.arange(300)-50+.5)*x
 y=1000*np.maximum(0,np.minimum(d/10,(50-d)/40))
 q=next(measure(y[::-1,None],x))
 assert abs(q['offset_km']-10)<x and abs(q['width_km']-25)<x and abs(q['relief_m']-1000)<x*100
 assert not list(measure(d[::-1,None],x))
 series=[];tests=[]
 for name in sites:
  a=np.fromfile(raw/(name+'.h'),'<f4').reshape(300,83)
  rows=[dict(range=name,**v) for v in measure(a,x)]
  series.extend(rows)
  for m in metrics:
   lo,mid,hi=np.quantile([r[m] for r in rows],[.16,.5,.84]) if rows else [np.nan]*3
   pred=model[m]
   tests.append(dict(range=name,metric=m,predicted=pred,p16=lo,median=mid,p84=hi,
     passed=int(len(rows)>83/2 and lo<=pred<=hi),n=len(rows)))
 save('lines',series);save('test',tests)
 print(sum(t['passed'] for t in tests),'of 9')
if __name__=='__main__':run()
