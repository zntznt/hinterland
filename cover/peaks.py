import sys,csv
sys.dont_write_bytecode=True
sys.path.insert(0,'years')
from lands import *
from scipy.ndimage import maximum_filter,uniform_filter
y,x=np.mgrid[-4:5,-4:5];ring=(x*x+y*y>=9)&(x*x+y*y<=16)
def peaks(a):
 local=maximum_filter(a,3)==a
 rel=a-maximum_filter(a,footprint=ring)
 ok=(rel>=300)&(a>0)
 ok[:4]=ok[-4:]=False;ok[:,:4]=ok[:,-4:]=False
 return int((ok&local).sum()),int(ok.sum())
def stats(a):
 return np.percentile(a,[0,50,100],axis=0)
def worlds(folder):
 for p in sorted(Path(folder).glob('all-*.h')):
  h=np.fromfile(p,'f').reshape(500,800)
  yield [p.stem, *peaks(grid(h)),*peaks(grid(uniform_filter(h,3))),*peaks(h[1:498:3,1:798:3])]
if __name__=='__main__':
 prev=list(worlds('../35-years/years/raw'))
 real=[[r['seed'],*peaks(grid(h)),*peaks(h[1:498:3,1:798:3])] for r,h in realboxes(True)]
 for name,data in [('old',prev),('real',real),('new',list(worlds('cover/raw')))]:
  if not data:continue
  print(name,stats([r[1:] for r in data]),sorted(data,key=lambda r:-r[1])[:4])
  with open('cover/'+name+'-peaks.csv','w') as f:
   w=csv.writer(f,lineterminator='\n');w.writerow(['box','local','ring']+([] if name=='real' else ['blurLocal','blurRing'])+['centreLocal','centreRing']);w.writerows(data)
