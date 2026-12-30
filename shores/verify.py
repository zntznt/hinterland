import csv,hashlib,json
from pathlib import Path
import numpy as np
root=Path('shores')
rows=list(csv.DictReader((root/'results.csv').open()))
assert [r['name'] for r in rows]==[str(s) for s in range(2101,2119)]+['mexico','japan','afghanistan','poland']
audit=list(csv.DictReader((root/'audit.csv').open()))
marks=[]
for i,r in enumerate(rows):
 p=root/'raw'/(r['name']+'.h')
 assert hashlib.sha256(p.read_bytes()).hexdigest()==r['sha256']
 h=np.fromfile(p,'<f4').reshape(500,800)
 dry=h>0
 assert abs(100*dry.mean()-float(r['land']))<1e-6
 assert abs(h[dry].mean(dtype='d')-float(r['mean']))<1e-6
 values=[h[y:y+8,x:x+8] for y in range(0,496,8) for x in range(0,800,8)]
 spans=[np.ptp(a[a>0].astype(float)) for a in values if (a>0).sum()>=39]
 assert abs(100*(np.array(spans)>=600).mean()-float(r['rugged']))<1e-6
 assert (float(r['biggest'])>0)==(int(r['plains'])>0)
 if i>=18:continue
 a=audit[i]
 assert a['seed']==r['name'] and a['used']==r['record']
 y,x=[int(float(a[key])/604) for key in ('y','x')]
 assert 0<=y<500 and 0<=x<800
 marks.append(dict(seed=a['seed'],site=a['used'],x=x,y=y,start_m=a['start'],reference_end_m=a['end'],today_nearest_surface_m=float(h[y,x])))
with (root/'markers.csv').open('w') as f:
 w=csv.DictWriter(f,marks[0],lineterminator='\n');w.writeheader();w.writerows(marks)
print(len(rows),'frames checked')
