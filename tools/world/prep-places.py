# Packs an hourly weather record of a real stretch of coast into a small table:
# month x 8 wind directions x 4 rain intensities, plus temperature against distance inland.
# Sources: ERA5 through Open-Meteo (CC BY 4.0), CRU CL 2.0 (New et al. 2002). See research/23-climate-model.md.
import sys,json,math,gzip,numpy as np
D=sys.argv[1]+'/'; OUT=sys.argv[2]
def grid(f,cols,skip=2):
    G=np.full((1080,2160,cols),np.nan,np.float32)
    for l in gzip.open(D+f,'rt'):
        p=l.split();a=float(p[0]);b=float(p[1]);G[min(1079,int((a+90)*6)),min(2159,int((b+180)*6))]=[float(x) for x in p[skip:skip+cols]]
    return G
T=grid('grid_10min_tmp.dat.gz',12);E=grid('grid_10min_elv.dat.gz',1)[...,0]*1000;R=grid('grid_10min_dtr.dat.gz',12)
def lerp(o,k): return np.array([np.nan if v is None else v for v in o[k]],float)
out=[]
# key, plain description, latitude, first land longitude at that latitude
for key,name,lat,lon0 in (('ws','monsoon coast',17.0,73.3),('or','cool coast with wet winters',44.4,-124.1),('nz','wet windy coast',-43.5,169.5)):
    H=json.load(open(D+f'g_{key}.json'))['hourly'];t=json.load(open(D+f't_{key}.json'))['hourly'];assert t['time']==H['time'];H.update(t)
    a={k:lerp(H,k) for k in H if k!='time'};mon=np.array([int(x[5:7]) for x in H['time']]);yrs=len(mon)/8766
    T0=a['temperature_2m']+273.15;gam=(T0-a['temperature_850hPa']-273.15)/a['geopotential_height_850hPa']
    W=a['total_column_integrated_water_vapour'];U=a['wind_speed_850hPa'];d=a['wind_direction_850hPa'];P=a['precipitation']
    N=json.load(open(D+f'n_{key}.json'))['daily'];nm=np.array([int(x[5:7]) for x in N['time']]);ns=np.array([x or 0 for x in N['precipitation_sum']],float);ny=len(ns)/365.25
    ok=np.isfinite(T0+gam+W+U+d+P);sec=np.floor(np.nan_to_num(d)/45+.5)%8;C=[]
    for m in range(12):
        scale=(ns[nm==m+1].sum()/ny)/(P[mon==m+1].sum()/yrs)   # recent hours scaled to the 30 year sea rain
        for s in range(8):
            ix=np.where(ok&(mon==m+1)&(P>=.1)&(sec==s))[0]
            if not len(ix): continue
            ix=ix[np.argsort(P[ix],kind='stable')]
            for q in np.array_split(ix,min(4,len(ix))):
                u=max((U[q]*W[q]).mean()/W[q].mean(),1.)
                C.append([m,s*45,round(len(q)/yrs*scale,2),round(u,2),round(W[q].mean(),2),round(T0[q].mean(),2),round(max(gam[q].mean(),.003)*1000,3),round(P[q].mean(),3)])
    # temperature at sea level against distance inland, and the daily range
    # how much the ground cools with height, month by month: fitted to the climate grid around the place,
    # beside distance from the west shore and latitude (degrees C per km)
    X=[];Y=[]
    for j in range(int((lat-3+90)*6),int((lat+3+90)*6)):
        i=int((lon0+180)*6)-24;n=0
        while n<60 and not np.isfinite(T[j,i%2160,0]): i+=1;n+=1
        for k in range(int(480/(111.32*math.cos(math.radians(lat))/6))):
            c=(i+k)%2160
            if np.isfinite(T[j,c,0]) and np.isfinite(E[j,c]): X.append([1,E[j,c]/1000,k,k*k,j]);Y.append(T[j,c])
    X=np.array(X,float);X[:,4]-=X[:,4].mean();fit=np.linalg.lstsq(X,np.array(Y,float),rcond=None)[0];LAP=-fit[1]
    print(key,'cooling with height by month',[round(float(v),1) for v in LAP],'from',len(X),'cells up to',round(X[:,1].max(),1),'km')
    bins=[0,20,40,60,100,150,200,300,480];km=111.32*math.cos(math.radians(lat))/6;S=[[] for _ in bins[1:]]
    for j in range(int((lat-1.35+90)*6),int((lat+1.35+90)*6)):
        i0=int((lon0+180)*6);row=np.isfinite(T[j,:,0])
        i=i0-12
        while not row[i%2160]: i+=1
        for k in range(int(480/km)):
            c=(i+k)%2160
            if not row[c]: break
            b=np.searchsorted(bins,(k+.5)*km,side='right')-1
            if b<len(S): S[b].append(np.r_[T[j,c]+LAP*E[j,c]/1000,R[j,c]])
    prof=[np.mean(x,0) if x else None for x in S];last=None
    for k,p in enumerate(prof):
        if p is None: prof[k]=last
        last=prof[k]
    wind=[[round(float((ok&(mon==m+1)&(sec==s)).sum()/max(1,(ok&(mon==m+1)).sum())),3) for s in range(8)] for m in range(12)]
    out.append(dict(key=key,name=name,lat=lat,sea='W',lapse=[round(float(v),2) for v in LAP],km=[(x+y)/2 for x,y in zip(bins,bins[1:])],temp=[[round(float(v),1) for v in p[:12]] for p in prof],range=[[round(float(v),1) for v in p[12:]] for p in prof],wind=wind,seaRain=round(float(ns.sum()/ny)),classes=C))
    print(key,len(C),'classes, sea rain',round(ns.sum()/ny),'T coast',[round(float(x),1) for x in prof[0][:12:3]],'inland',[round(float(x),1) for x in prof[-1][:12:3]],'cells',[len(x) for x in S])
json.dump(out,open(OUT,'w'),separators=(',',':'))
