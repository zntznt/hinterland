import csv,numpy as np
data=list(csv.DictReader(open('cover/validation.csv')))
with open('cover/climate-summary.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('period measure n actual_median generated_median inside90 median_absolute_error iid_error'.split())
 for p in ['recent','century','descriptive']:
  for m in ['dry','wet','duration','longest','worst','temperature']:
   def sample(model):
    a=[r for r in data if r['measure']==m and r['period']==p and r['model']==model]
    assert len(a)>=1
    return np.array([[float(r[k]) for r in a] for k in ['actual','p05','p50','p95']])
   x,l,y,u=sample('blocks')
   w.writerow([p,m,len(x),*[round(float(v),4) for v in (np.median(x),np.median(y),np.sum((l<=x)&(x<=u)),np.median(abs(x-y)),np.median(abs(x-sample('independent')[2])))]])
