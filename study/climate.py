import numpy as np,json,gzip,math
from pathlib import Path
W={'mexico':(19.4,-98),'afghanistan':(34.5,67),'japan':(36.1,138),'poland':(52,19)}
def normals():
 out={k:{'lat':a} for k,(a,b) in W.items()}
 for v in ['tmp','elv','dtr','pre']:
  data={k:[] for k in W}
  with gzip.open(Path('../research/data/climate')/('pre.gz' if v=='pre' else 'grid_10min_'+v+'.dat.gz'),'rt') as src:
   for line in src:
    y=float(line[:9])
    if y<18 or y>54:continue
    p=line.split();x=float(p[1])
    for k,(a,b) in W.items():
     if abs(y-a)*111.32<151 and abs(x-b)*111.32*math.cos(math.radians(a))<241.6:
      data[k].append(list(map(float,p[2:14])))
  for k,d in data.items():
   assert len(d)>0 and np.isfinite(d).all()
   out[k][v]=np.mean(d,axis=0).tolist()
   out[k][v+'_cells']=len(d)
 for k,d in out.items():
  print(k,round(sum(d['pre'])),d['elv'],d['tmp_cells'],d['pre_cells'])
  assert min(d['pre']+d['dtr'])>=0
 Path('study/normals.json').write_text(json.dumps(out,indent=2)+'\n')
if __name__=='__main__':normals()
