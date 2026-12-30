"""Run from 23-column after locking. CRUST1.0 row order follows getCN1point.f."""
from pathlib import Path
import numpy as np
import sys, math, io, tarfile, hashlib, csv, subprocess, json
from PIL import Image
sys.path.insert(0,'../research/scripts/real')
import frames
root=Path('column/raw')
centres=dict(mexico=(19.4,-98),japan=(36.1,138),andes=(-20,-67))
def fetch():
 T=root/'tiles'
 T.mkdir(exist_ok=True)
 source=Path('../research/scripts/real/compare.py').read_text()
 scope=dict(math=math,np=np,Image=Image,T=str(T),NX=800,NY=500,SW=483200.,SH=302000.,Z=8)
 exec(source[source.index('cache = {}'):source.index('def grown')],scope)
 for name,centre in centres.items():
  file=root/(name+'.h')
  old=Path('../19-time/travel/raw')/file.name
  if name!='andes':
   file.write_bytes(old.read_bytes())
   continue
  for x,y in frames.tiles(frames.box(*centre)):
   p=T/f'8-{x}-{y}.png'
   if not p.exists():subprocess.run(['curl','-fsSL','--max-time','30','--retry','2','-o',str(p),frames.height(x,y)],check=True)
   assert Image.open(p).size==(256,256)
  scope['real'](*centre).astype('<f4').tofile(file)
def save(filename,rows):
 with Path('column',filename).open('w') as f:
  w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
def test():
 inputs=root/'crust.tar.gz'
 assert hashlib.sha256(inputs.read_bytes()).hexdigest()=='0b41b46fc3e1a76debbbcb66ab407febaeee4dc3033db7a0a24d2bb7c7adfe3e'
 with tarfile.open(inputs) as t:
  b=np.loadtxt(io.BytesIO(t.extractfile('crust1.bnds').read())).reshape(180,360,9)
 predictions=list(map(json.loads,subprocess.check_output(['node','column/balance.mjs']).splitlines()))
 save('budget.csv',predictions)
 results=[];cells=[]
 for r in predictions:
  name=r['name'];la,lo=centres[name]
  z=np.fromfile(root/(name+'.h'),'<f4').reshape(500,800).astype(float)/1000
  assert np.isfinite(z).all()
  dl=604/111320;dx=dl/math.cos(math.radians(la))
  lats=la+(249.5-np.arange(500))*dl
  lons=lo+(np.arange(800)-399.5)*dx
  start=len(cells)
  for j,lat in enumerate(89.5-np.arange(180)):
   if abs(lat-la)>=250*dl:continue
   for i,lon in enumerate(np.arange(360)-179.5):
    if abs(lon-lo)>=400*dx:continue
    if z[np.argmin(abs(lats-lat)),np.argmin(abs(lons-lon))]<=0:continue
    vals=z[np.ix_(abs(lats-lat)<.5,abs(lons-lon)<.5)]
    thickness=b[j,i,2]-b[j,i,8]
    assert thickness>0 and (vals>0).any()
    cells.append(dict(name=name,lat=lat,lon=lon,thickness=thickness,height=vals[vals>0].mean()))
  assert len(cells)>start
  for field in ['thickness','height']:
   lower,mid,upper=np.quantile([c[field] for c in cells[start:]],[.16,.5,.84])
   results.append(dict(region=name,n=len(cells)-start,field=field,predicted=r[field],p16=lower,median=mid,p84=upper,passed=lower<=r[field]<=upper))
 save('columns.csv',cells);save('test.csv',results)
 print('PASS' if len(results)==6 and all(r['passed'] for r in results) else 'FAIL')
if __name__=='__main__':
 if sys.argv[1:] == ['fetch']:fetch()
 elif sys.argv[1:] == ['test']:test()
