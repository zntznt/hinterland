from pathlib import Path
from scipy.ndimage import binary_propagation
import numpy as np
import csv,zipfile,gzip,hashlib,json
root=Path('column/raw')
with zipfile.ZipFile(root/'fleet-4a8dc94f36684652.zip') as z:
 for k in z.namelist():
  p=Path(k)
  if not p.name.startswith('210'):continue
  if k.endswith('.h.gz'):(root/p.stem).write_bytes(gzip.decompress(z.read(k)))
  if k.endswith('.json'):(root/p.name).write_bytes(z.read(k))
def report(key):return json.loads((root/(key+'.json')).read_text())
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def land(z):return 100*(z>0).mean()
def ocean(z):
 edge=np.zeros_like(z,dtype=bool);edge[[0,-1],:]=1;edge[:,[0,-1]]=1
 return 100*binary_propagation(edge&(z<=0),mask=z<=0).mean()
def get(p):
 z=np.fromfile(p,'<f4').reshape(500,800)
 assert np.isfinite(z).all()
 return z
rows=[]
for seed in range(2103,2107):
 s=str(seed)
 old=Path('../22-angles/angle/raw')/(s+'.h')
 assert digest(old)+'  angle/raw/'+old.name in Path('angle/sha256.txt').read_text()
 orig=get(old)
 for mode in ['parent','remove']+(['divide','rate'] if seed==2103 else []):
  key=s+'-'+mode
  p=old if mode=='parent' else root/(key+'.h')
  z=get(p);r=report(key)
  if mode!='parent':assert abs(r['land']-land(z))<1e-6 and np.any(z!=orig)
  rows.append(dict(seed=seed,case='original' if mode=='parent' else mode,parent_dx_m=r['dx'],parent_pct=r['parent'],
   dry_pct=land(z),edge_sea_pct=ocean(z),switched_pct=100*((z>0)!=(orig>0)).mean(),
   mean_absolute_change_m=np.abs(z.astype(float)-orig).mean(),sha256=digest(p)))
with open('column/controls.csv','w') as f:
 w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader()
 for row in rows:w.writerow({k:round(v,6) if isinstance(v,float) else v for k,v in row.items()})
