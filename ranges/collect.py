import csv,gzip,json,zipfile
from pathlib import Path
import numpy as np
root=Path('ranges')
raw=root/'raw'
def collect(stage):
 jobs=dict(line.split() for line in (root/'jobs.txt').read_text().splitlines())
 ref=json.load(open('shores/ledger.json' if stage=='base' else 'ranges/ledger.json'))
 names=[];out=[]
 for key in (['0','6','12'] if stage=='all' else [stage]):
  with zipfile.ZipFile(raw/(jobs[key]+'.zip')) as z:
   paths={Path(p).name:p for p in z.namelist()}
   for seed in (range(2101+int(key),2107+int(key)) if stage=='all' else [2113] if stage=='isolated' else [2113,2118,2104]):
    name=('' if stage=='all' else stage+'-')+str(seed)
    names.append(name)
    h=gzip.decompress(z.read(paths[name+'.h.gz']))
    data=z.read(paths[name+'.json'])
    r=json.loads(data);p=r['plan'];q=p['coastal'];m=r['magma'];d=r['datum']
    if stage=='base':ref[seed-2101]['coastal']['range']=q['range']
    assert p==ref[seed-2101] and abs(p['minimumYears']-r['years'])<.01
    assert len(h)==1600000 and np.isfinite(np.frombuffer(h,'<f4')).all()
    assert abs(m['supply']-m['erupted']-m['intruded']-m['unused'])<1e-9*m['supply']
    if not d.get('omitted'):assert q['range'][0]<=d['start']<=q['range'][1] and abs(d['start']+d['forcing']-q['end'])<1e-5
    (raw/(name+'.json')).write_bytes(data);(raw/(name+'.h')).write_bytes(h)
    out.append(dict(name=name,record=q['name'],omitted=d.get('omitted',False),start=d.get('start'),forcing=d.get('forcing'),end=q['end'],x=d.get('x'),y=d.get('y'),earlyYears=d.get('earlyYears'),peak=float(np.frombuffer(h,'<f4').max()),intruded_km3=m['intruded']/1e9,erupted_km3=m['erupted']/1e9))
    if stage=='all' and seed in (2113,2118,2104):assert h==(raw/('paired-'+name+'.h')).read_bytes()
    if stage=='paired' and seed==2118:assert h==(raw/'base-2118.h').read_bytes()
 with (root/(stage+'-audit.csv')).open('w') as f:
  w=csv.DictWriter(f,list(out[0]),lineterminator='\n');w.writeheader();w.writerows(out)
 return names
