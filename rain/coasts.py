from pathlib import Path
import numpy as np,csv,json
from scipy.ndimage import distance_transform_edt,label,map_coordinates
raw=Path('rain/raw')
old=Path('../30-climates/climates/raw')
def load(key,tag):return np.fromfile(raw/(key+'.'+tag),'<f4').reshape(500,800)
def distances(h):
 # Distance to the nearest water belonging to a sea component inside this frame.
 a,n=label(h<=0,np.ones((3,3)))
 rim=np.unique(np.r_[a[0],a[-1],a[:,0],a[:,-1]])
 return distance_transform_edt(~np.isin(a,rim[rim!=0]))*.604
def rain_grid(folder,name):
 a=np.fromfile(folder/(name+'.rain'),'<f4').reshape(12,256,256).sum(0)
 info=json.load(open(folder/(name+'.json')))
 y,x=np.indices((500,800))
 if info['east']:x=799-x
 return map_coordinates(a,[127.5+(y-249.5)*.604/4,127.5+((x-399.5)*.604+info['shift']/1000)/4],order=1)
bands=[('all',0,9999),('0–50',0,50),('50–125',50,125),('125–250',125,250),('250+',250,9999)]
def summarize(key,h,fields):
 d=distances(h)
 for tag,lo,hi in bands:
  ok=(h>0)&(d>=lo)&(d<hi)
  yield dict(key=key,km=tag,cells=int(ok.sum()),**{k:round(float(a[ok].mean()),2) if ok.any() else '' for k,a in fields.items()})
def write(name,rows):
 with open('rain/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
if __name__=='__main__':
 rows=[]
 for c in csv.DictReader(open('climates/coasts.csv')):
  k=c['key']
  rows.extend(summarize(k,load(k,'h'),{tag:load(k,tag) for tag in ['pre','obs','original','supply','reverse','annual']}))
 write('coasts',rows)
 for a in rows:
  if a['km']=='all':print(a['key'],*[round(a[x]) for x in ['pre','obs','original','supply','reverse','annual']])
 for k in ['original','supply','annual']:
  a=np.array([abs(np.log(x[k]/x['obs'])) for x in rows if x['km']=='all'])
  print(k,round(np.exp(np.median(a)),2),round(np.exp(a.max()),2))
