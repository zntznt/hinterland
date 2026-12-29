import json,sys,numpy as np
S='SCRATCH/'; L=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.startswith('[')]; o=np.load(S+'world.npy'); low=len(L[0])>8
a=np.array([[l[3],l[4],l[5]]+([l[7],l[8]] if low else [0,0])+[l[2]] for l in L],float); k=(a[:,5]>=.5)&(a[:,5]<=.95); print(len(a),'lands; land share 10/50/90',np.percentile(a[:,5],[10,50,90]).round(2),'; with 50 to 95% land',k.sum())
P=[10,25,50,75,90,95]; R=[0,1,2,6,7]
for q,n in enumerate(('highest 18 km square','mean height','upper tenth','under 100 m','under 200 m')):
    if q>2 and not low: break
    d=0 if q<3 else 2; print(f'{n:22}made',np.percentile(a[k][:,q],P).round(d),'real',np.percentile(o[:,R[q]],P).round(d),'' if q<3 else 'mean %.2f real %.2f'%(a[k][:,q].mean(),o[:,R[q]].mean()))
for t in('quiet','collision','volcanic'):
    b=np.array([l[3:7] for l,m in zip(L,k) if m and l[1].startswith(t)],float)
    if len(b): print(f'{t:10}{len(b):4} highest square',np.percentile(b[:,0],[10,50,90]).astype(int),'mean',np.percentile(b[:,1],[10,50,90]).astype(int),'top',np.percentile(b[:,3],[50,90]).astype(int))
