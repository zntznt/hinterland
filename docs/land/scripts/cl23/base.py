import gzip,numpy as np
def load(v,cols=12):
    G=np.full((1080,2160,cols),np.nan,np.float32)
    for l in gzip.open(f'd/{v}.gz' if v=='pre' else f'd/grid_10min_{v}.dat.gz','rt'):
        p=l.split();a=float(p[0]);b=float(p[1]);G[min(1079,int((a+90)*6)),min(2159,int((b+180)*6))]=[float(x) for x in p[2:2+cols]]
    return G
T=load('tmp');E=load('elv',1)[...,0]*1000;P=load('pre',24);DT=load('dtr');W=load('rd0');FR=load('frs')
np.savez('cru.npz',T=T,E=E,P=P,DT=DT,W=W,FR=FR)
print('land cells',np.isfinite(T[...,0]).sum(),E[np.isfinite(E)].max(),np.nanmax(P[...,:12].sum(-1)))
