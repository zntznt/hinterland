from pathlib import Path
import sys,subprocess,os
sys.path.insert(0,'../research/scripts/real')
import frames
import numpy as np
import PIL.Image
T=Path('travel/raw/tiles');T.mkdir(exist_ok=True)
from regions import W; W={k:v for k,v in W.items() if k not in ("afghanistan","japan","mexico","poland")}
for x,y in sorted({tile for center in W.values() for tile in frames.tiles(frames.box(*center))}):
 p=T/f'8-{x}-{y}.png';q=Path('../research/data/real/height')/p.name
 if not p.exists():
  if q.exists():p.symlink_to(q.resolve())
  else:subprocess.run(['curl','-fsSL','--max-time','35','--retry','2','-o',str(p),frames.height(x,y)],check=True)
 assert PIL.Image.open(p).size==(256,256)
source=Path('../research/scripts/real/compare.py').read_text()
scope={'math':__import__('math'),'np':np,'Image':PIL.Image,'T':str(T),'NX':800,'NY':500,'SW':483200.,'SH':302000.,'Z':8}
exec(source[source.index('cache = {}'):source.index('def grown')],scope)
for name,center in W.items():
 h=scope['real'](*center).astype('<f4')
 # Two isolated corrupt samples at the Noto shoreline. Retain original for audit.
 if name=='japan':
  h.tofile('travel/raw/japan-original.h')
  assert list(h[128,274:276])==[8876.5,9069.5]
  h[128,274:276]=np.median(np.delete(h[127:130,273:277].flatten(),[5,6]))
 h.tofile(f'travel/raw/{name}.h');print(name,h.min(),h.max())
