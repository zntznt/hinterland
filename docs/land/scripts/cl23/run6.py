import re,numpy as np,math
import model
from model import *
src=open('run4.py').read().split("    w=0 if")[0]
src=src.replace("('nz',-43.5,170.8,(-45,-42,168,173))","")
exec(src.replace("S={}","S={};KEEP={}")+"    KEEP[n]=(st,F,la,lo)\n")
def score(n,dx,ns,nq,tau=1000,Nm=.005):
    st,F,la,lo=KEEP[n]; nx=int(640/dx);ny=int(512/dx);x,y,h=terrain(la,lo,nx,ny,dx)
    P,_=climate(h,dx,F,tau,Nm=Nm,nq=nq,ns=ns);A=P.sum(0)
    w=0 if n=='or' else max(0,int(round(4/dx)))
    m=[]
    for s in st:
        i=int(round((s[0]-lo)*111.32*math.cos(math.radians(la))/dx+nx/2-.5));j=int(round((s[1]-la)*110.95/dx+ny/2-.5));m.append(A[j-w:j+w+1,i-w:i+w+1].mean())
    m=np.array(m);o=np.array([s[4].sum() for s in st])
    print(n,'dx',dx,'ns',ns,'nq',nq,'r',np.corrcoef(o,m)[0,1].round(2),'rlog',np.corrcoef(np.log(o),np.log(m+1))[0,1].round(2),'bias',(m.mean()/o.mean()-1).round(2),'MAE',abs(m-o).mean().round(),'P95/max',np.percentile(A,95).round(),A.max().round(),'sheet mean',A.mean().round())
    return P,m
for n in ('or','ws'):
    for c in ((2,16,4),(4,16,4),(4,8,4),(4,8,1),(2,8,4)): P,m=score(n,*c)
    st,F,la,lo=KEEP[n]
    print('months obs',np.mean([s[4] for s in st],0).astype(int))
# westerly drying ratio Oregon
st,F,la,lo=KEEP['or'];x,y,h=terrain(la,lo,320,256,2.)
num=den=0
for s in range(10,14):
    q=F['ok']&(F['P']>=.1)&(np.floor(F['D']/22.5+.5)%16==s)
    a=(F['W'][q].mean(),F['T0'][q].mean(),F['gam'][q].mean(),F['P'][q].mean());U=F['U'][q].mean()
    p,th=lin(h,2.,U,s*22.5,*a,1000.,Nm=.005);d=1-th[60:200,240].mean();num+=d*q.sum();den+=q.sum();print('dir',s*22.5,'DR',d.round(2),q.sum())
print('DR W',num/den)
# gamma drought
rng=np.random.default_rng(0)
for cv in (.15,.2,.3,.4,.6):
    g=rng.gamma(1/cv**2,cv**2,400000);print('cv',cv,'<75%',(g<.75).mean().round(3),'<50%',(g<.5).mean().round(3))
# PET Hargreaves, Corvallis
def Ra(phi,J):
    phi=math.radians(phi);dr=1+.033*math.cos(2*math.pi*J/365);d=.409*math.sin(2*math.pi*J/365-1.39);ws=math.acos(max(-1,min(1,-math.tan(phi)*math.tan(d))))
    return 24*60/math.pi*.082*dr*(ws*math.sin(phi)*math.sin(d)+math.cos(phi)*math.cos(d)*math.sin(ws))
import csv
for f in ('USC00351862','USW00024230'):
    R=list(csv.DictReader(open(f'norm/{f}.csv')));tot=0;v=[]
    for i,r in enumerate(R):
        a=(float(r['MLY-TMAX-NORMAL'])-32)/1.8;b=(float(r['MLY-TMIN-NORMAL'])-32)/1.8
        e=max(0,.0023*((a+b)/2+17.8)*math.sqrt(a-b)*Ra(44.5,30.4*i+15)*.408)*30.4;v.append(round(e))
    print(f,'PET',sum(v),v,'P',round(sum(float(r['MLY-PRCP-NORMAL']) for r in R)*25.4),[round((float(r['MLY-TMAX-NORMAL'])-32)/1.8,1) for r in R][::6])
