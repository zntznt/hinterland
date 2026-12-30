import csv,subprocess,sys
import numpy as np
from scipy.signal import fftconvolve
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from regions import W,dev,test
km=.604
N=400000
grid=np.arange(N,dtype=np.int32).reshape(500,800)
def routes(h,dry,sea,flow,filled,down,origin,weight):
 # edges store days for foot travellers and for relay dispatches.
 land=[];boat=[];river=[]
 def add(group,i,j,t,m):
  if len(i):group.append((i,j,np.broadcast_to(t,i.shape),np.broadcast_to(m,i.shape)))
 for dy,dx in [(1,0),(0,1),(1,1),(1,-1)]:
  a=grid[:500-dy,max(0,-dx):min(800,800-dx)].ravel();b=a+dy*800+dx
  length=km*np.hypot(dx,dy)
  for mask,group in [(dry,land),(sea,boat)]:
   m=mask[a]&mask[b]
   if dy and dx:m &= mask[a+800]|mask[a+dx]
   i,j=a[m],b[m]
   for p,q in [(i,j),(j,i)]:
    if group is land:
     s=(h[q]-h[p])/(length*1000)
     distance=length*np.exp(3.5*(np.abs(s+.05)-.05))
     add(group,p,q,distance/30,distance/250)
    else:add(group,p,q,length/92.6,length/92.6)
  if dy*dx==0:
   for p,q in [(a,b),(b,a)]:
    m=dry[p]&sea[q];i,j=p[m],q[m]
    for sign in [1,-1]:
     walk=km/2*np.exp(3.5*(np.abs(sign*h[i]/604+.05)-.05))
     add(boat,j if sign==1 else i,i if sign==1 else j,walk/30+km/185.2,walk/250+km/185.2)
 i=np.flatnonzero((.211*flow**.394>=6*.3048)&(down!=np.arange(N))&~sea).astype('i')
 j=down[i]
 length=km*np.where(np.isin(abs(j-i),[1,800]),1,np.sqrt(2))
 keep=(filled[i]-np.maximum(0,filled[j])<=4*length)&~sea[j]
 i,j,length=i[keep],j[keep],length[keep]
 ids=np.unique(np.r_[i,j]);p=N+np.searchsorted(ids,i);q=N+np.searchsorted(ids,j)
 add(river,p,q,length/65,length/120);add(river,q,p,length/15,length/50)
 shore=ids[dry[ids]];dock=N+np.searchsorted(ids,shore)
 add(river,shore,dock,0.,0.);add(river,dock,shore,0.,0.)
 n=N+len(ids);out={'river_km':length.sum()}
 for who,k in [('people',2),('messages',3)]:
  prev=None
  for mode,extra in [('land',[]),('sea',boat),('all',boat+river)]:
   if prev is None or (mode=='sea' and boat) or (mode=='all' and river):
    edges=land+extra
    i,j,c=[np.concatenate([e[v] for e in edges]) for v in [0,1,k]]
    g=csr_matrix((c,(i,j)),shape=(n,n))
    assert g.nnz==len(c) and np.isfinite(c).all() and min(c)>=0
    outward=dijkstra(g,indices=origin)[:N]
    inward=dijkstra(g.T.tocsr(),indices=origin)[:N]
    trip=outward+inward
    assert trip[origin]==0 and (prev is None or (trip<=prev+1e-8).all())
    prev=trip
   ok=np.isfinite(prev)&(weight>0)
   out[who+'_'+mode]=np.average(prev[ok],weights=weight[ok])
   if mode=='all':
    out[who+'_out']=np.average(outward[ok],weights=weight[ok])
    out[who+'_back']=np.average(inward[ok],weights=weight[ok])
   if k==2:out['missing_'+mode]=100*weight[~ok].sum()/weight.sum()
 return out

def measure(name):
 print(name,flush=True)
 path='travel/raw/'+name+'.'
 d=np.load(path+'npz')
 for ext,v in [('data',np.c_[d['tmp'],d['dtr'],d['pre'],d['elv']]),('index',d['i'].astype('i')),('irr',d['ir'])]:
  np.ascontiguousarray(v).tofile(path+ext)
 subprocess.run(['node','travel/farm.mjs',name,str(W[name][0])],check=True)
 return score(name,path)

def score(name,path):
 def get(k,t='d'):return np.fromfile(path+k,t)
 h=get('h','f').astype(float);filled=get('filled');p=get('p')
 dry=(h>0)&(filled-h<=.001)
 weight=get('potential')*dry
 assert np.all(weight>=0) and 0<weight.max()<=1
 radius=int(28/km)
 y,x=np.ogrid[-radius:radius+1,-radius:radius+1]
 mass=fftconvolve(weight.reshape(grid.shape),(x*x+y*y)*km**2<=28**2,mode='same').ravel()
 origin=int(np.where(weight>0,mass,-1).argmax())
 out=dict(name=name,x=origin%800,y=origin//800,good_equiv_km2=weight.sum()*km**2,
          irrigation_gain_km2=(weight-get('rainfed')*dry).sum()*km**2,
          p10=np.percentile(p[dry],10),p90=np.percentile(p[dry],90),
          core_pct=100*mass[origin]/weight.sum(),peak=h.max())
 out['equal_cores']=int(((np.abs(mass-mass[origin])<1e-8)&(weight>0)).sum())
 out.update(routes(h,dry,get('wet','?'),get('flow','f'),filled,get('down','i'),origin,weight))
 return out
if __name__=='__main__':
 phase=sys.argv[1]
 assert phase in ('dev','test')
 with open('travel/'+phase+'.csv','x') as f:
  for name in (dev if phase=='dev' else test):
   row=measure(name)
   if not f.tell():w=csv.DictWriter(f,list(row),lineterminator='\n');w.writeheader()
   w.writerow({k:round(v,6) if isinstance(v,float) else v for k,v in row.items()});f.flush()
