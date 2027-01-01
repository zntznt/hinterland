import numpy as np,csv,math
from pathlib import Path
def boxes(src):
 return list(csv.DictReader(open('balance/'+src+'.csv')))
real=boxes('real')
for k in ['sam','cam','cas','rest']:
 z=[float(r['mean']) for r in real if (r['arm']==k if k!='rest' else r['arm'] not in ['sam','cam','cas'])]
 print(k,len(z),sum(x>1000 for x in z),round(np.median(z),2))
p=8/106
print('iid P(X<=1)',(1-p)**36+36*p*(1-p)**35)
def pin(h):
 m=np.zeros(h.shape,bool)
 for a,b in [(h,m),(h.T,m.T)]:b[1:-1]|=(a[1:-1]>0)&(a[2:]<0)&(a[:-2]<0)
 return m.sum()
vals=[]
for r in boxes('worlds'):
 if r['arm']!='all':continue
 h=np.fromfile('../33-balance/balance/raw/all-'+r['seed']+'.h','f').reshape(500,800)
 z=h[:498,:798].reshape(166,3,266,3).mean((1,3))
 vals.append([pin(h),pin(z),pin(np.repeat(np.repeat(z,3,0),3,1))])
 if r['margin'] in ['Central Andes','Western Mexico']:print(r['seed'],r['margin'],r['mean'])
print('pin604,1812,nearest',np.median(vals,axis=0))
for src in ['worlds','real']:
 for limit in [50,25]:
  subset=[r for r in boxes(src) if (src=='real' or r['arm']=='all') and float(r['sea'])<limit and r['arm']!='sam' and r.get('margin')!='Central Andes']
  print(src,'outside South America, land >',100-limit,len(subset),round(np.median([float(r['mean']) for r in subset])))
