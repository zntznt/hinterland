import numpy as np
Z=np.load('cru.npz');T=Z['T'];E=Z['E'];FR=Z['FR'];DT=Z['DT'];land=np.isfinite(T[...,0])
Tsl=T+4.9*E[...,None]/1000
R=Tsl.max(-1)-Tsl.min(-1);Tx=Tsl.max(-1);Tn=Tsl.min(-1)
rng=np.random.default_rng(3);S=[]
lat=(np.arange(1080)+.5)/6-90
# ocean = water cells with >=95% water in 1.5 deg box
from numpy.lib.stride_tricks import sliding_window_view as sw
pad=np.pad(~land,((4,4),(0,0)),constant_values=True);pad=np.concatenate([pad[:,-4:],pad,pad[:,:4]],1)
oc=sw(pad.astype(np.float32),(9,9)).mean((2,3));oc=(oc>.6)&~land
bins=[0,20,40,60,100,150,200,300,400]
for face in 'WE':
  for lo,hi in ((30,45),(45,60)):
    acc=[]
    for sgn in (1,-1):
      rows=[j for j in range(1080) if lo<=sgn*lat[j]<hi]
      for j in rows:
        km=111.32*np.cos(np.radians(lat[j]))/6;n=int(400/km)
        for i in range(2160):
            if land[j,i]:
                d=1 if face=='W' else -1
                if oc[j,(i-d)%2160]:
                    idx=[(i+d*k)%2160 for k in range(n)]
                    if land[j,idx].all():
                        x=(np.arange(n)+.5)*km
                        acc.append([ [np.mean(A[j,idx][(x>=a)&(x<b)]) if ((x>=a)&(x<b)).any() else np.nan for a,b in zip(bins,bins[1:])] for A in (R,Tx,Tn,DT.mean(-1))])
    a=np.array(acc)
    print(face,lo,hi,len(a));
    for k,nm in enumerate(('range','warmest','coldest','dtr')): print('  ',nm,np.nanmean(a[:,k],0).round(1))
print('bins',bins)
Tm=(T-DT/2)[land].ravel();d=np.array([31,28.25,31,30,31,30,31,31,30,31,30,31]);f=(FR[land]/d).ravel()
q=np.isfinite(Tm+f)
for a in range(-12,14,2):
    z=q&(Tm>=a)&(Tm<a+2);print('Tmin',a+1,'frost frac',f[z].mean().round(2),end='; ')
