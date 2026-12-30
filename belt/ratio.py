# Reuse the locked input and movement functions. Only the paired comparison changes.
from pathlib import Path
import sys
from regions import W,dev,test
sys.path.append('travel')
import timecheck as t
import numpy as np,csv
from scipy.sparse.csgraph import dijkstra
saved=t.routes
def paired(h,dry,sea,flow,filled,down,origin,weight):
 paths=[]
 def remember(g,indices):
  d=dijkstra(g,indices=indices)
  paths.append(d[:t.N])
  return d
 # Capture the all-mode network in each direction. No rerouting, endpoint or crop changes.
 t.dijkstra=remember
 result={}
 for tag,height in [('terrain',h),('level',np.zeros_like(h))]:
  paths.clear()
  def collect(g,indices):
   return remember(g,indices)
  t.dijkstra=collect
  saved(height,dry,sea,flow,filled,down,origin,weight)
  half=len(paths)//2
  for who,end in [('people',half),('messages',2*half)]:result[who,tag]=paths[end-2]+paths[end-1]
 out={}
 for who in ('people','messages'):
  a,b=result[who,'terrain'],result[who,'level']
  assert np.array_equal(np.isfinite(a),np.isfinite(b))
  m=(weight>0)&np.isfinite(b)&(b>0)
  out[who]=np.average(a[m]/b[m],weights=weight[m])
  out[who+'_unreachable']=100*weight[~np.isfinite(b)].sum()/weight.sum()
 return out
t.routes=paired
rows=[t.measure(name) for name in W]
with open('belt/ratios.csv','w') as f:
 w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
print('pass',all(min(x[k] for x in rows[:4])>max(x[k] for x in rows[4:]) for k in ('people','messages')))
