# Independent follow-up to the curvature screen. Count parallel crest
# lines (allow one cell of lateral drift) sustained across a majority of a submerged 81-cell transect.
from lands import *
from scipy.ndimage import maximum_filter1d
def count(h):
 def axis(a):
  centre=a[:,2:-2]
  prominence=np.maximum(0,centre-np.maximum(a[:,:-4],a[:,4:]))*(centre<0)
  # Two-cell separation. Require a local summit at the centre, too.
  prominence*=(centre>a[:,1:-3])&(centre>=a[:,3:-1])
  def mean(x,axis,n):return uniform_filter1d(x.astype(float),n,axis=axis)
  supported=mean(maximum_filter1d(prominence,3,axis=1)>0,0,81)[40:-40]>.5
  p=mean(prominence,0,81)[40:-40]*supported
  p*= (p==maximum_filter1d(p,3,axis=1))
  supported=p>0
  return int(round(mean(supported,1,67)[:,33:-33].max()*67)),float((mean(p,1,67)[:,33:-33].max()*67))
 return np.max([axis(h),axis(h.T)],0)
rows=[]
for r in csv.DictReader(open('years/terrain.csv')):
 if r['sample']=='real':continue
 folder=d if r['sample']=='new' else Path('../33-balance/balance/raw')
 h=np.fromfile(folder/('all-'+r['seed']+'.h'),'f').reshape(500,800)
 n,p=count(h)
 rows.append(dict(sample=r['sample'],seed=r['seed'],lines=int(n),amplitude=round(p,3)))
 if r['seed']=='84004':print(r['sample'],'full maxima',n,p)
for r,h in realboxes(True):
 n,p=count(h)
 rows.append(dict(sample='real',seed=r['seed'],lines=int(n),amplitude=round(p,3)))
write('ridges',rows)
for k in ['old','new','real']:
 for j in ['lines','amplitude']:
  a=sorted([r for r in rows if r['sample']==k],key=lambda r:-r[j])
  print(k,j,[(r['seed'],r[j]) for r in a[:5]])
