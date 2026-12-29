import pickle,numpy as np,math
from model import *
inv,D=pickle.load(open('v2.pkl','rb'))
for n,la,lo,box in (('ws',17.,74.5,(15,19,72.7,76.5)),('nz',-43.5,170.8,(-45,-42,168,173))):
    x,y,h=terrain(la,lo,320,256,2.0); F=forcing(f'd/g_{n}.json'); q=F['ok']&(F['P']>=.1)
    print('=====',n,'rain hr',q.sum()/F['yrs'],'ocean 4yr',F['n4'].sum(),'30yr',F['n30'].sum(),'U',F['U'][q].mean(),'W',F['W'][q].mean(),'gam',1000*F['gam'][q].mean(),'T0',F['T0'][q].mean()-273)
    st=[]
    for i,(nm,a,b,e) in inv.items():
        if box[0]<=a<=box[1] and box[2]<=b<=box[3] and i in D and len(D[i])>=15:
            st.append((b,a,e,nm,np.mean(list(D[i].values()),0),len(D[i])))
    def at(P,lon,lat):
        X=(lon-lo)*111.32*math.cos(math.radians(la));Y=(lat-la)*110.95
        i=int(round(X/2+160-.5));j=int(round(Y/2+128-.5)); return P[...,j-2:j+3,i-2:i+3].mean((-1,-2))
    o=np.array([s[4].sum() for s in st])
    for tau,dep in ((600,1),(850,1),(850,0),(1200,1)):
        P,info=climate(h,2.,F,tau,deplete=bool(dep));m=np.array([at(P.sum(0),s[0],s[1]) for s in st])
        print('tau',tau,dep,'n',len(o),'r',round(np.corrcoef(o,m)[0,1],3),'bias',round(m.mean()/o.mean()-1,2),'MAE',round(abs(m-o).mean()),'mean',round(o.mean()),'rlog',round(np.corrcoef(np.log(o),np.log(m+1))[0,1],3))
        if tau==850 and dep: S=m;PP=P
    for s,m in sorted(zip(st,S),key=lambda t:t[0][0]): print(f'{s[0]:.2f} {s[1]:.2f} {s[2]:5.0f} {s[3]:22s} obs {s[4].sum():.0f} mod {m:.0f}')
    print('max mod',PP.sum(0).max()); np.save(f'P_{n}.npy',PP);np.save(f'h_{n}.npy',h)
    np.set_printoptions(linewidth=200); j=128
    print('row h',h[j,40:290:6].astype(int));print('row P',PP.sum(0)[j,40:290:6].astype(int))
