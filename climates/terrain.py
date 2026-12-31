from pathlib import Path
import numpy as np,subprocess,math,sys
from PIL import Image
sys.path.insert(0,'../research/scripts/real')
import frames
T='climates/raw';NX=NY=80;SW=SH=80*604;Z=8
s=Path('../research/scripts/real/compare.py').read_text()
exec(s[s.index('cache = {}'):s.index('def grown')])
for key,y,x in [('taiwan',23.7,121.1),('akaishi',35.65,138.18),('ardennes',50.2,5.65)]:
 for i,j in frames.tiles((y-.24,x-.36,y+.24,x+.36)):
  p=Path(T)/f'8-{i}-{j}.png'
  if not p.exists():subprocess.run(['curl','--retry','2','-fsSL',frames.height(i,j),'-o',str(p)],check=True)
 real(y,x).astype('<f8').tofile(T+'/'+key+'.h')
