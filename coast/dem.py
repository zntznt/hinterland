"""Use the atlas comparison rasterizer. No DEMs are distributed in game."""
import math,sys,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,'../research/scripts/real')
import frames
raw=Path('coast/raw')
sites={'Makran':(24.8,63.6),'Crete':(34.9,24.85),'Java':(-8.6,110.65)}
if __name__=='__main__':
 frames.W=83*604
 frames.H=300*604
 T=raw/'tiles';T.mkdir(exist_ok=True)
 src=Path('../research/scripts/real/compare.py').read_text()
 scope=dict(math=math,np=np,Image=Image,T=str(T),NX=83,NY=300,SW=frames.W,SH=frames.H,Z=8)
 exec(src[src.index('cache = {}'):src.index('def grown')],scope)
 for name,(south,lon) in sites.items():
  centre=south+frames.H/2/111320,lon
  for x,y in frames.tiles(frames.box(*centre)):
   p=T/f'8-{x}-{y}.png'
   if not p.exists():subprocess.run(['curl','-fsSL','--max-time','25','--retry','2','-o',str(p),frames.height(x,y)],check=True)
   assert Image.open(p).size==(256,256)
  a=scope['real'](*centre)
  assert a.shape==(300,83) and np.isfinite(a).all()
  a.astype('<f4').tofile(raw/(name+'.h'))
