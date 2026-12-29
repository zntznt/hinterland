import pickle,numpy as np
inv,D=pickle.load(open('v2.pkl','rb'))
M=[];C=[];R1=[];lat=[];lon=[];ids=[];SK=[];SE=[]
for i,d in D.items():
    if i not in inv: continue
    ys=[y for y in d if 1931<=y<=1990]
    if len(ys)<40: continue
    a=np.array([sum(d[y]) for y in ys]);y=np.array(ys)
    m=a.mean()
    if m<20: continue
    s={k:v for k,v in zip(ys,a)}
    pr=[(s[k],s[k+1]) for k in ys if k+1 in s]
    M.append(m);C.append(a.std(ddof=1)/m);R1.append(np.corrcoef(*zip(*pr))[0,1]);SK.append(((a-m)**3).mean()/a.std()**3);lat.append(inv[i][1]);lon.append(inv[i][2]);ids.append(i)
    c=np.array([d[y] for y in ys]).mean(0);SE.append(c.max()/c.mean())
M,C,R1,SK,lat,lon,SE=map(np.array,(M,C,R1,SK,lat,lon,SE))
print('stations',len(M),'lag1 median',np.median(R1),np.percentile(R1,[10,90]),'expected bias -1/n','skew/cv med',np.median(SK/C))
for a,b in ((20,100),(100,200),(200,400),(400,600),(600,800),(800,1200),(1200,2000),(2000,9000)):
    q=(M>=a)&(M<b); print(a,b,q.sum(),'cv p10/50/90',np.percentile(C[q],[10,50,90]).round(2),'seasonal peak',np.median(SE[q]).round(2))
# equal-area balanced: average per 5deg box
def fit(X,y): 
    b,*_=np.linalg.lstsq(X,y,rcond=None);r=y-X@b;return b,1-r.var()/y.var(),r.std()
box={}
for k in range(len(M)): box.setdefault((int(lat[k]//5),int(lon[k]//5)),[]).append(k)
B=[v for v in box.values()]
lm=np.array([np.log(M[v]).mean() for v in B]);lc=np.array([np.log(C[v]).mean() for v in B]);ls=np.array([np.log(SE[v]).mean() for v in B]);al=np.array([abs(lat[v]).mean() for v in B])
print('boxes',len(B));print('lnCv~lnP',fit(np.c_[np.ones(len(B)),lm],lc));print('lnCv~lnP,lnSeas',fit(np.c_[np.ones(len(B)),lm,ls],lc));print('  +lat',fit(np.c_[np.ones(len(B)),lm,ls,al],lc))
# spatial correlation
rng=np.random.default_rng(1);I=rng.choice(len(M),1500,False)
Y=np.arange(1931,1991);A=np.full((len(I),60),np.nan)
for n,k in enumerate(I):
    for y,v in D[ids[k]].items():
        if 1931<=y<=1990:A[n,y-1931]=sum(v)
la=np.radians(lat[I]);lo=np.radians(lon[I]);dd=[];rr=[]
for a in range(len(I)):
    ds=6371*np.arccos(np.clip(np.sin(la[a])*np.sin(la)+np.cos(la[a])*np.cos(la)*np.cos(lo-lo[a]),-1,1))
    for b in np.where((ds<1500))[0]:
        if b>a:
            z=np.isfinite(A[a]+A[b])
            if z.sum()>35: dd.append(ds[b]);rr.append(np.corrcoef(A[a][z],A[b][z])[0,1])
dd=np.array(dd);rr=np.array(rr)
for a,b in ((0,30),(30,60),(60,100),(100,200),(200,300),(300,400),(400,500),(500,700),(700,1000),(1000,1500)):
    q=(dd>=a)&(dd<b);print('corr',a,b,q.sum(),np.median(rr[q]).round(2))
# drought: share of years below 75% of mean, by cv
