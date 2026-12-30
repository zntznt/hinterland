from pathlib import Path
import math,sys,subprocess
import numpy as np
from PIL import Image
sys.path.insert(0,'../research/scripts/real')
import frames
T=Path('margin/raw/tiles');T.mkdir(exist_ok=True)
source=Path('../research/scripts/real/compare.py').read_text()
scope=dict(math=math,np=np,Image=Image,T=str(T),NX=161,NY=171,SW=161*604.,SH=171*604.,Z=8)
exec(source[source.index('cache = {}'):source.index('def grown')],scope)
for name,(la,lo) in dict(bonneville=(40.7848,-113.8299),uyuni=(-20.2,-67.6)).items():
 for x,y in frames.tiles(frames.box(la,lo)):
  p=T/f'8-{x}-{y}.png'
  if not p.exists():subprocess.run(['curl','-fsSL','--max-time','25','--retry','2','-o',str(p),frames.height(x,y)],check=True)
 a=scope['real'](la,lo).astype('<f4');print(name,a.shape,a.min(),a[85,80],a.max());a.tofile('margin/raw/'+name+'.h')
