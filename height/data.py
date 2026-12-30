from pathlib import Path
import numpy as np
import csv,hashlib,io,math,subprocess,sys,tarfile
from PIL import Image
sys.path.insert(0,'../research/scripts/real')
import frames
root=Path('height')
raw=root/'raw'
regions=list(csv.DictReader((root/'frames.csv').open()))
def write(file,rows):
 with (root/file).open('w') as f:
  w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
def crust():
 archive=Path('../23-column/column/raw/crust.tar.gz')
 assert hashlib.sha256(archive.read_bytes()).hexdigest()=='0b41b46fc3e1a76debbbcb66ab407febaeee4dc3033db7a0a24d2bb7c7adfe3e'
 with tarfile.open(archive) as t:
  b=np.loadtxt(io.BytesIO(t.extractfile('crust1.bnds').read())).reshape(180,360,9)
 return b[:,:,2],b[:,:,2]-b[:,:,8],(b[:,:,0]==b[:,:,2])
def check():
 h,t,dry=crust()
 for lower in [0,1e-10]:
  mask=dry&(h>=lower)&(h<=.2)
  w=np.broadcast_to(np.cos(np.radians(89.5-np.arange(180)))[:,None],h.shape)[mask]
  order=np.argsort(t[mask]);x=t[mask][order]
  print(lower,len(x),np.quantile(x,[.16,.50,.84]),x[np.searchsorted(w[order].cumsum(),w.sum()/2)])
 rows=[]
 for pair in csv.DictReader(open('column/test.csv')):
  if pair['field']=='thickness':th=pair;continue
  for kind in ['predicted','median']:
   T=float(th[kind]); obs=1000*float(pair['median'])
   rows.append(dict(region=pair['region'],kind=kind,T=T,observed_m=round(obs),at30=round(1000*(T-30)/6),at38=round(1000*(T-38)/6),bias38=round(1000*(T-38)/6-obs)))
 write('reference.csv',rows)
def fetch():
 T=raw/'tiles';T.mkdir(exist_ok=True)
 source=Path('../research/scripts/real/compare.py').read_text()
 scope=dict(math=math,np=np,Image=Image,T=str(T),NX=800,NY=500,SW=483200.,SH=302000.,Z=8)
 exec(source[source.index('cache = {}'):source.index('def grown')],scope)
 frames.W=483200.
 for r in regions:
  c=float(r['lat']),float(r['lon'])
  for x,y in frames.tiles(frames.box(*c)):
   p=T/f'8-{x}-{y}.png'
   if not p.exists():subprocess.run(['curl','-fsSL','--max-time','25','--retry','2','-o',str(p),frames.height(x,y)],check=True)
   assert Image.open(p).size==(256,256)
  scope['real'](*c).astype('<f4').tofile(raw/(r['name']+'.h'))
if __name__=='__main__':{'check':check,'fetch':fetch}[sys.argv[1]]()
