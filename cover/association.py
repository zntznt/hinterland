from mosaic import *
from scipy.stats import rankdata
maps={}
for r in csv.DictReader(open('cover/generated.csv')):
 v=np.load(root/(r['seed']+'.cover.npy'))
 maps[r['seed']]=[''.join(a if a else '.' for a in row) for row in v]
 assert sum(s.count('.') for s in maps[r['seed']])+int(r['cells'])==33*53
Path('cover/grids.json').write_text(json.dumps(maps,indent=1)+'\n')
for group in ['generated','coast-cover','observed']:
 for field in ['kinds','mixed']:
  rows=[r for r in csv.DictReader(open('cover/'+group+'.csv')) if int(r['cells'])>0 and r[field]!='']
  def arr(k):return np.array([float(r[k]) for r in rows])
  x,y,z=arr('rugged'),arr(field),rankdata(arr('cells'))
  def residual(a):
   b=rankdata(a)
   return b-np.polyval(np.polyfit(z,b,1),z)
  print(group,field,len(x),np.percentile(y,[0,50,100]).round(2),'rho',round(float(spearmanr(x,y).statistic),3),'adjust cell count',round(np.corrcoef(residual(x),residual(y))[0,1],3))
