import pickle,numpy as np,math,csv,glob
from model import *
inv,D=pickle.load(open('v2.pkl','rb'))
S={}
for n,la,lo,box in (('or',44.4,-122.5,None),('ws',17.,74.5,(15,19,72.7,76.5)),('nz',-43.5,170.8,(-45,-42,168,173))):
    x,y,h=terrain(la,lo,320,256,2.0); F=forcing(f'd/g_{n}.json'); st=[]
    if n=='or':
        for f in glob.glob('norm/*.csv'):
            R=list(csv.DictReader(open(f)))
            try: p=[float(r['MLY-PRCP-NORMAL'])*25.4 for r in R]
            except Exception: continue
            if len(p)==12 and min(p)>=0: st.append((float(R[0]['LONGITUDE']),float(R[0]['LATITUDE']),float(R[0]['ELEVATION']),R[0]['NAME'],np.array(p)))
    else:
        for i,(nm,a,b,e) in inv.items():
            if box[0]<=a<=box[1] and box[2]<=b<=box[3] and i in D and len(D[i])>=15: st.append((b,a,e,nm,np.mean(list(D[i].values()),0)))
    w=0 if n=='or' else 2
    def at(P,lon,lat):
        X=(lon-lo)*111.32*math.cos(math.radians(la));Y=(lat-la)*110.95
        i=int(round(X/2+160-.5));j=int(round(Y/2+128-.5)); return P[...,j-w:j+w+1,i-w:i+w+1].mean((-1,-2))
    o=np.array([s[4].sum() for s in st]); q=F['ok']&(F['P']>=.1)
    print('==',n,len(o),'obs mean',o.mean().round(),'null MAE',abs(o-o.mean()).mean().round(),'rainhr',q.sum()/F['yrs'],'sea mm',F['n30'].sum(),'U',F['U'][q].mean().round(1),'W',F['W'][q].mean().round(1),'gam',1000*F['gam'][q].mean().round(5))
    for tau,dx2 in ((1000,2),(0,2)):
        for Nm,nq in ((.005,10),) if tau else ((0,10),):
            P,_=climate(h,2.,F,tau,Nm=Nm,nq=nq);A=P.sum(0);m=np.array([at(A,s[0],s[1]) for s in st])
            print(tau,Nm,nq,'r',np.corrcoef(o,m)[0,1].round(2),'rlog',np.corrcoef(np.log(o),np.log(m+1))[0,1].round(2),'bias',(m.mean()/o.mean()-1).round(2),'MAE',abs(m-o).mean().round(),'max',A.max().round())

            if nq==10:
                lon=np.array([s[0] for s in st]);e=.25
                print(' '.join(f'{a:.2f}:{o[z].mean():.0f}/{m[z].mean():.0f}' for a in np.arange(np.floor(lon.min()*4)/4,lon.max()+.01,e) for z in [(lon>=a)&(lon<a+e)] if z.any()))
                np.save(f'P_{n}_{tau}.npy',P); np.save(f'h_{n}.npy',h)
