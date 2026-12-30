from pathlib import Path
import json,csv,zipfile,gzip,sys
import numpy as np
raw=Path('shores/raw')
def save(name,rows):
 with open('shores/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
def unpack(job,files):
 with zipfile.ZipFile(raw/(job+'.zip')) as z:
  for path in z.namelist():
   name=Path(path).name
   if name in files:
    data=z.read(path)
    if name.endswith('.gz'):data=gzip.decompress(data);name=name[:-3]
    (raw/name).write_bytes(data)
def controls():
 unpack('fleet-016c6039bca347bc',[str(n)+k+'.h' for n in (2103,2105) for k in ('base','shore','swell')])
 out=[]
 for n in (2103,2105):
  for k in ('base','shore','swell'):
   h=np.fromfile(raw/(str(n)+k+'.h'),'<f4').astype(float)
   assert len(h)==16000 and np.isfinite(h).all()
   if k=='base':base=h
   dry=h>0;both=dry&(base>0)
   out.append(dict(seed=n,case=k,land=100*dry.mean(),mean=h[dry].mean(),flipped=100*(dry!=(base>0)).mean(),dry_delta_median=np.median(abs(h[both]-base[both])),dry_delta_p90=np.percentile(abs(h[both]-base[both]),90)))
 save('controls',out)
def full(job):
 for batch in job.split(','):unpack(batch,[str(n)+k for n in range(2101,2119) for k in ('.h.gz','.json')])
 rows=[]
 for p in json.load(open('shores/ledger.json')):
  n=p['seed'];q=p['coastal']
  z=json.load(open(raw/(str(n)+'.json')))
  h=np.fromfile(raw/(str(n)+'.h'),'<f4')
  assert len(h)==400000 and np.isfinite(h).all()
  assert p==z['plan'] and abs(z['years']-p['minimumYears'])<.001
  d=z['datum'];m=z['magma'];r=m['intruded']/m['erupted']
  assert abs(d['start']-q['start'])<1e-5 and r<=9.00000001
  assert abs(m['supply']-m['erupted']-m['intruded']-m['unused'])<1e-9*m['supply']
  rows.append(dict(seed=n,draw=q['original'],used=q['name'],width=q['width'],length=q['length'],end=q['end'],**d,ratio=r,used_pct=100*(1-m['unused']/m['supply']),**{k+'_km3':m[k]/1e9 for k in ('supply','erupted','intruded','unused')}))
 save('audit',rows)
if __name__=='__main__':
 if len(sys.argv)>1:full(sys.argv[1])
 else:controls()
