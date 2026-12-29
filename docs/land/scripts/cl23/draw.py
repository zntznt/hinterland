import numpy as np
Z=np.load('cru.npz');T=Z['T'];E=Z['E'];P=Z['P'][...,:12];CV=Z['P'][...,12:];W=Z['W'];FR=Z['FR']
land=np.isfinite(T[...,0])
rng=np.random.default_rng(7);R=[]
while len(R)<4000:
    la=np.degrees(np.arcsin(rng.uniform(-.87,.95)));lo=rng.uniform(-180,180)
    hy=302/110.95/2*6;hx=483/(111.32*np.cos(np.radians(la)))/2*6
    r=np.arange(int((la+90)*6-hy),int((la+90)*6+hy)+1);c=np.arange(int((lo+180)*6-hx),int((lo+180)*6+hx)+1)%2160
    if r.min()<0 or r.max()>1079: continue
    g=np.ix_(r,c);L=land[g];f=L.mean()
    if not .1<f<.9 : continue   # sheet must hold both land and sea, share reported only
    n=len(c)//2; wl=L[:,:n].mean();el=L[:,n:].mean();nl=L[len(r)//2:].mean();sl=L[:len(r)//2].mean()
    face='NSWE'[int(np.argmax([sl-nl,nl-sl,el-wl,wl-el]))]
    t=T[g][L]+4.9*E[g][L][:,None]/1000;p=P[g][L];pa=p.sum(1)
    tm=t.mean(0);R.append((la,'NSWE'.index(face),f,tm.mean(),tm.max()-tm.min(),np.nanmean(pa),np.nanpercentile(pa,90)/max(np.nanpercentile(pa,10),1),np.nanmax(E[g][L]),tm.max(),tm.min(),p.mean(0).max()/p.mean()))
R=np.array(R);np.save('draw.npy',R)
print('n',len(R)); a=abs(R[:,0])
q=lambda k,z:np.percentile(R[z,k],[10,50,90]).round(1)
al=np.ones(len(R),bool)
for k,n in ((3,'T sea level'),(4,'range'),(5,'rain'),(6,'rain p90/p10 inside'),(7,'maxelev'),(8,'warmest'),(9,'coldest')): print(n,q(k,al))
print('warmest month <10C:',(R[:,8]<10).mean().round(2),'annual<0',(R[:,3]<0).mean().round(2),'rain<250',(R[:,5]<250).mean().round(2),'>2000',(R[:,5]>2000).mean().round(2))
for b in ((0,10),(10,20),(20,30),(30,40),(40,50),(50,60)):
    for f in (2,3):
        z=(a>=b[0])&(a<b[1])&(R[:,1]==f)
        print(b,'WE'[f-2],z.sum(),'T',q(3,z),'range',q(4,z),'rain',q(5,z))
