# Which rivers really enter an area the size of our map? Water routed over the world's 10-minute heights (CRU CL 2.0).
import gzip,heapq,json,numpy as np
D=np.loadtxt(gzip.open('ATLAS/research/data/climate/grid_10min_elv.dat.gz','rt'))
H,W=1080,2160; Z=np.full((H,W),np.nan); Z[((90-D[:,0])*6).astype(int),((D[:,1]+180)*6).astype(int)%W]=D[:,2]*1000
land=np.isfinite(Z); la=90-(np.arange(H)+.5)/6; cell=(18.53**2)*np.cos(np.radians(la)); z=Z.ravel(); L=land.ravel(); N=H*W
par=np.full(N,-1,np.int64); done=~L; fill=np.where(L,z,-1e9); heap=[]; order=[]
def nb(i):
    y,x=divmod(i,W)
    for a,b in((-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)):
        if 0<=y+a<H: yield (y+a)*W+(x+b)%W
sea=np.zeros(N,bool)
for i in np.nonzero(L)[0]:
    if any(not L[j] for j in nb(i)): heap.append((z[i],int(i))); done[i]=True; par[i]=i
heapq.heapify(heap)
while heap:
    f,i=heapq.heappop(heap); order.append(i)
    for j in nb(i):
        if not done[j]: done[j]=True; par[j]=i; fill[j]=max(z[j],f+1e-4); heapq.heappush(heap,(fill[j],j))

def grid(f,k):
    d=np.loadtxt(gzip.open('ATLAS/research/data/climate/'+f,'rt')); g=np.full((H,W),np.nan); g[((90-d[:,0])*6).astype(int),((d[:,1]+180)*6).astype(int)%W]=k(d[:,2:14]); return g.ravel()
Pr=grid('pre.gz',lambda m:m.sum(1)); Te=grid('grid_10min_tmp.dat.gz',lambda m:m.mean(1))
lim=np.maximum(100,300+25*Te+.05*Te**3); Ro=np.maximum(0,Pr-Pr/np.sqrt(.9+(Pr/lim)**2)); Ro=np.where(Pr<.316*lim,0,Ro)   # Turc 1954, 254 basins
a=np.repeat(cell,W); a[~L]=0; A=a.copy(); Q=a*np.nan_to_num(Ro); TA=a*np.nan_to_num(Te); T=np.where(L,z,-1e9).copy(); own=Q.copy()
for i in reversed(order):
    p=par[i]
    if p!=i: A[p]+=A[i]; Q[p]+=Q[i]; TA[p]+=TA[i]; T[p]=max(T[p],T[i])
print('world runoff km3/yr',round(own.sum()/1e6),'(measured about 37,000 to 40,000)')
r=np.random.default_rng(1); out=[]; tosea=[]; big=[]; ins=[]
while len(out)<5000:
    q=np.degrees(np.arcsin(r.uniform(-.83,.94))); lo=r.uniform(-180,180)
    if q>59 and -75<lo<-10: continue
    ny=round(458/18.53); nx=round(639.2/(18.53*np.cos(np.radians(q)))); y0=int((90-q)*6)-ny//2; x0=int((lo+180)*6)-nx//2
    if y0<1 or y0+ny>H-1 or nx>W//3: continue
    ys=np.arange(y0,y0+ny); xs=np.arange(x0,x0+nx)%W; f=land[np.ix_(ys,xs)].mean()
    if not .4<f<=1: continue
    inside=np.zeros(N,bool); inside[(ys[:,None]*W+xs).ravel()]=True; ring=set((ys[0]*W+xs).tolist())|set((ys[-1]*W+xs).tolist())|set((ys*W+xs[0]).tolist())|set((ys*W+xs[-1]).tolist())
    ent={}
    for i in ring:
        if L[i]:
            for j in nb(i):
                if L[j] and not inside[j] and par[j]==i and A[j]>=5000: ent[j]=i
    # a river that winds in and out is one river, taken where it first comes in
    later=set()
    for j in ent:
        k=j
        while par[k]!=k:
            k=par[k]
            if k in ent: later.add(k)
    keep=[]
    for j,i in ent.items():
        if j in later: continue
        k=i
        while par[k]!=k and inside[par[k]]: k=par[k]
        s=bool(par[k]==k); tosea.append(s); big.append(A[j]); keep.append([round(float(A[j])),round(float(Q[j]/A[j])),round(float(TA[j]/A[j]),1),round(float(T[j]-z[i]))])
    keep.sort(reverse=True); w=np.nonzero(inside&L)[0]; out.append([round(float(f),2),round(float(np.nanmean(Te[w])),1),round(float(np.nanmean(Pr[w]))),keep])
tosea=np.array(tosea); big=np.array(big); n=np.array([len(o[3]) for o in out])
print('none enters',np.mean(n==0).round(2),'number 25/50/75',np.percentile(n,[25,50,75])); print('reaches the sea inside the area: all',tosea.mean().round(2),'over 100,000 km2',tosea[big>1e5].mean().round(2))
f=np.array([o[0] for o in out])
for lo_,hi in((.4,.7),(.7,.95),(.95,1.01)):
    m=(f>=lo_)&(f<hi); b=np.array([o[3][0][0] if o[3] else 0 for o in out])[m]; print(lo_,hi,m.sum(),'biggest 25/50/75/90',np.percentile(b,[25,50,75,90]).astype(int))
json.dump(out,open('SCRATCH/inflow.json','w'),separators=(',',':'))
