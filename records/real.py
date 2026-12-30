"""Mapzen Terrarium via the atlas importer. Near-cardinal normals, first 80 km oceanward of anchor."""
import math,sys,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,'../research/scripts/real')
import frames
raw=Path('records/raw')
# Shore anchors and inland direction. Include small islands, embayments, plate
# collisions and accretionary margins. No replacements after observation.
sites=[
 ('Oregon',44.5,-124.1,'E'),('Washington',47.6,-124.35,'E'),
 ('northern California',40.2,-124.3,'E'),('Guatemala',13.9,-90.8,'N'),
 ('Nicoya',10.1,-85.7,'E'),('Ecuador',-.9,-80.7,'E'),
 ('southern Peru',-16.6,-72.7,'E'),('central Chile',-33.5,-71.65,'E'),
 ('south Chile',-38,-73.5,'E'),('Makran',25.2,63.6,'N'),
 ('Crete',35,24.85,'N'),('Calabria',38.5,16.55,'W'),
 ('Java',-8.15,110.65,'N'),('Sumba',-9.35,119.7,'S'),
 ('Timor',-8.95,126.35,'N'),('Taiwan',23.5,121.5,'W'),
 ('Honshu',39.4,142,'W'),('Hikurangi',-38.8,178,'W')]
if __name__=='__main__':
 import concurrent.futures as cf
 T=raw/'tiles';T.mkdir(exist_ok=True)
 src=Path('../research/scripts/real/compare.py').read_text()
 todo=set();spec=[]
 for name,la,lo,d in sites:
  horizontal=d in 'EW'
  x,y=(800,500) if horizontal else (500,800)
  frames.W=x*604;frames.H=y*604
  off=(483200/2-80000)/111320
  lat=la+off*((d=='N')-(d=='S'))
  lon=lo+off*((d=='E')-(d=='W'))/math.cos(math.radians(lat))
  todo.update(frames.tiles(frames.box(lat,lon)))
  spec.append((name,lat,lon,x,y,d))
 caches=[Path(p) for p in ['../research/data/real/height','../18-access/study/raw/tiles','../19-time/travel/raw/tiles','../20-belt/belt/raw/tiles','../24-height/height/raw/tiles','../25-coast/coast/raw/tiles']]
 def tile(xy):
  x,y=xy;p=T/f'8-{x}-{y}.png'
  if p.exists():
   try:
    with Image.open(p) as im:im.verify()
   except Exception:p.rename(p.with_suffix('.partial'))
  for c in caches:
   if not p.exists() and (c/p.name).exists():p.write_bytes((c/p.name).read_bytes())
  if not p.exists():
   q=p.with_suffix('.part')
   url=f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/8/{x}/{y}.png'
   subprocess.run(['curl','-fsSL','--max-time','60','--retry','2','-o',str(q),url],check=True)
   q.replace(p)
  assert Image.open(p).size==(256,256)
 print(len(todo),'tiles',flush=True)
 with cf.ThreadPoolExecutor(2) as pool:list(pool.map(tile,sorted(todo)))
 for name,lat,lon,x,y,d in spec:
  scope=dict(math=math,np=np,Image=Image,T=str(T),NX=x,NY=y,SW=x*604,SH=y*604,Z=8)
  exec(src[src.index('cache = {}'):src.index('def grown')],scope)
  a=np.rot90(scope['real'](lat,lon),dict(E=0,W=2,N=-1,S=1)[d])
  assert a.shape==(500,800) and np.isfinite(a).all()
  a.astype('<f4').tofile(raw/(name+'.h'))
