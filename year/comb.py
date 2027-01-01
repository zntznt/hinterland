import json,numpy as np
from pathlib import Path
raw=Path('year/raw')
def grid(k,z):
 i=np.array(k);x=i%nx;y=i//nx
 b=np.full((np.ptp(y)+1,np.ptp(x)+1),np.nan);b[y-y.min(),x-x.min()]=z
 return b[3:-3,3:-3]
def metric(b):
 return np.array([np.std(np.diff(b,2,axis=j).mean(axis=1-j)) for j in [1,0]]).round(2)
def trace(arm):
 global nx
 seq=json.load(open(raw/(arm+'-84004.trace')))
 for d,s,k,z,*a in seq:
  if d==1500 and s=='grid':nx=k;I=z
  if s=='parent' and k==760:return grid(I,z)
for arm in ['normal','flip']:
 path=raw/f'probe-{arm}.json'
 if not path.exists():continue
 (nx,I,z),*seq=json.load(open(path))
 for k,h,change,up in seq:
  H,C,U=[grid(I,b) for b in [h,change,up]]
  if k in (100,400,760):print(arm,k,'total, creep, uplift, remainder',metric(H),metric(C),metric(U),metric(H-C-U-grid(I,z)))
 if arm=='normal':assert np.max(abs(H-trace('before')))<.006
for arm in ['before','comb']:
 path=raw/(arm+'-84004.h')
 if path.exists():print(arm,'parent',metric(trace(arm)),'finished',metric(np.fromfile(path,'f').reshape(500,800)[30:111,270:341]))
