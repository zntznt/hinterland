import gzip,numpy as np,sys
D=np.loadtxt(gzip.open('ATLAS/research/data/climate/grid_10min_elv.dat.gz','rt')); print(D.shape,D[:2],D[:,2].min(),D[:,2].max())
Z=np.full((1080,2160),np.nan); Z[((90-D[:,0])*6).astype(int),((D[:,1]+180)*6).astype(int)%2160]=D[:,2]*1000
r=np.random.default_rng(1); out=[]
while len(out)<6000:
    la=np.degrees(np.arcsin(r.uniform(-.83,.94))); lo=r.uniform(-180,180); 
    if la>59 and -75<lo<-10: continue
    ny=302/18.53; nx=483/(18.53*np.cos(np.radians(la))); y=int((90-la)*6); x=int((lo+180)*6); y0=max(0,int(y-ny/2)); w=Z[y0:y0+int(round(ny))][:,np.arange(x-int(nx/2),x-int(nx/2)+int(round(nx)))%2160]; f=np.isfinite(w).mean()
    if .5<f<.95: v=w[np.isfinite(w)]; out.append((v.max(),v.mean(),np.percentile(v,90),f,la,lo,(v<100).mean(),(v<200).mean()))
o=np.array(out); np.save('SCRATCH/world.npy',o)
for k,n in enumerate(('highest 18 km square','mean height','height of the upper tenth')): print(n,{p:int(np.percentile(o[:,k],p)) for p in(10,25,50,75,90,95,99)})
print('highest over 4,000:',(o[:,0]>4000).mean().round(3),'over 3,000:',(o[:,0]>3000).mean().round(3),'over 5,000:',(o[:,0]>5000).mean().round(3))

for k,n in((6,'share of land under 100 m'),(7,'under 200 m')): print(n,{p:round(float(np.percentile(o[:,k],p)),2) for p in(10,25,50,75,90)},'mean',o[:,k].mean().round(2))
