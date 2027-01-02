import csv,json,hashlib,math
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates,uniform_filter
d=Path('years/raw');old=Path('../31-rain/rain/raw')
Image.MAX_IMAGE_PIXELS=None
im=Image.open('../30-climates/climates/raw/etopo.tif')
def read(k):
 result={}
 for row in list(csv.reader(open(d/(k+'.csv'),encoding='latin1')))[1:]:
  try:
   lat,lon,z=map(float,row[4:7]);v=list(map(float,row[-13:-1]))
   if len(v)!=12 or not -500<z<9000 or not all((0<=t<10000 if k=='PRCP' else -80<t<60) for t in v):continue
   result[row[2],lat,lon,z]=v
  except ValueError:pass
 return result
p,t=read('PRCP'),read('TAVG')
rows=[];extra=[];used=set();blocks=[]
for r in csv.DictReader(open('climates/coasts.csv')):
 k=r['key'];lat=float(r['lat']);lon=float(r['lon']);sgn=1 if r['sea']=='W' else -1
 c=111.32*np.cos(np.radians(lat))
 x0=lon+sgn*120.8/c
 l=int((180+x0-540/c)*60);top=int((90-lat-540/111.32)*60)
 a=np.maximum(0,np.array(im.crop((l,top,l+int(1080*60/c),top+int(1080*60/111.32))),dtype='f'))
 def sample(z,y,x):return map_coordinates(z,[(90-y)*60-.5-top,(x+180)*60-.5-l],order=1)
 dy,dx=np.meshgrid((np.arange(512)-255.5)*2,(np.arange(512)-255.5)*2,indexing='ij')
 sample(uniform_filter(a,(round(120/111.32),round(120/c))),lat-dy/111.32,x0+sgn*dx/c).tofile(d/(k+'.fine'))
 off=len(rows)
 for id,y,x,z in sorted(p,key=lambda a:(a not in t,a)):
  X=(x-x0)*sgn*c;Y=(lat-y)*111.32
  if abs(X)>241.6 or abs(Y)>151 or (x,y) in used:continue
  used.add((x,y))
  az=np.arange(8)[:,None]*np.pi/4;km=np.arange(1,61)
  ray=sample(a,y+km*np.sin(az)/111.32,x-sgn*km*np.cos(az)/c).max(1)>z+300
  group='basin' if ray.all() else 'lee' if ray[0] else 'sea'
  (rows if (id,y,x,z) in t else extra).append(dict(id=id,key=k,X=X,Y=Y,z=z,lat=y,group=group,P=p[id,y,x,z],T=t.get((id,y,x,z))))
 print(k,len(rows)-off)
 def grid(tag):return np.fromfile(old/(k+'.'+tag),'f').reshape(500,800)
 h=grid('h');ref=grid('obs');sim=grid('supply')
 for i in range(0,500,100):
  for j in range(0,800,100):
   sl=np.s_[i:i+100,j:j+100];land=(h[sl]>0)&np.isfinite(ref[sl])
   if land.any():blocks.append([k,ref[sl][land].mean(),sim[sl][land].mean()])
def digest(r):return hashlib.sha256(('35/'+r['id']+str(r['lat'])).encode()).hexdigest()
rows.sort(key=lambda r:(r['key'],r['group'],digest(r)))
seen={'00047629','00047610','00076692','00076687'}
eligible=[r for r in rows if r['id'] not in seen]
test={digest(r) for r in eligible[1::2]}
for r in rows:r['split']='test' if digest(r) in test else 'dev'
extra.sort(key=lambda r:(r['key'],r['group'],digest(r)))
for i,r in enumerate(extra):r['split']='extra-test' if i%2 else 'extra-dev'
rows+=extra
(d/'stations.json').write_text(json.dumps(rows))
with open('years/membership.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['coast','group','split','digest'])
 for r in rows:w.writerow([r['key'],r['group'],r['split'],digest(r)])
with open('years/blocks.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['key','rank','n','dry','wet','spread_ratio'])
 for key in ['all']+sorted(set(r[0] for r in blocks)):
  a,b=np.array([r[1:] for r in blocks if key=='all' or r[0]==key]).T
  for tag,v in [('obs',a),('paired',a+b)]:
   q=np.array_split(v.argsort(),4)
   w.writerow([key,tag,len(a),*[round(float(b[i].sum()/a[i].sum()),3) if a[i].sum() else '-' for i in [q[0],q[-1]]],round(float(b.std()/a.std()),3)])
