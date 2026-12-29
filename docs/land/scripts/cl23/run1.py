import sys,csv,glob,numpy as np,math
from model import *
x,y,h=terrain(44.4,-122.5,320,256,2.0)
F=forcing('d/g_or.json'); q=F['ok']&(F['P']>=.1)
print('rain hr/yr',q.sum()/F['yrs'],'ocean mm/yr',F['P'][F['ok']].sum()/F['yrs'],'meanU',F['U'][q].mean(),'W',F['W'][q].mean(),'gam',1000*F['gam'][q].mean(),'T0',F['T0'][q].mean()-273.15)
print('4yr',F['n4'].astype(int),F['n4'].sum(),'30yr',F['n30'].astype(int),F['n30'].sum())
st=[]
for f in glob.glob('norm/*.csv'):
    R=list(csv.DictReader(open(f)))
    try: p=[float(r['MLY-PRCP-NORMAL'])*25.4 for r in R]
    except Exception: continue
    if len(p)!=12 or min(p)<0: continue
    st.append((float(R[0]['LONGITUDE']),float(R[0]['LATITUDE']),float(R[0]['ELEVATION']),R[0]['NAME'],np.array(p)))
def at(P,lon,lat):
    X=(lon+122.5)*111.32*math.cos(math.radians(44.4));Y=(lat-44.4)*110.95
    i=int(round(X/2+160-.5));j=int(round(Y/2+128-.5)); return P[...,j,i]
np.save('h_or.npy',h)
for tau,dep in ((600,1),(850,1),(850,0),(1200,1)):
    P,info=climate(h,2.,F,tau,deplete=bool(dep)); A=P.sum(0)
    o=np.array([s[4].sum() for s in st]);m=np.array([at(A,s[0],s[1]) for s in st])
    print('tau',tau,'dep',dep,'n',len(o),'r',round(np.corrcoef(o,m)[0,1],3),'bias',round((m.mean()/o.mean()-1),2),'MAE',round(abs(m-o).mean()),'obs mean',round(o.mean()),'rlog',round(np.corrcoef(np.log(o),np.log(m+1))[0,1],3))
    if tau==850 and dep: np.save('P_or.npy',P)
P=np.load('P_or.npy')
print('lonbin obs mod')
lon=np.array([s[0] for s in st]);el=np.array([s[2] for s in st]);m=np.array([at(P.sum(0),s[0],s[1]) for s in st])
for a in np.arange(-124.25,-121,.25):
    q=(lon>=a)&(lon<a+.25)
    if q.sum(): print(f'{a:.2f} n{q.sum()} elev {el[q].mean():.0f} obs {o[q].mean():.0f} mod {m[q].mean():.0f}')
obm=np.mean([s[4] for s in st],0);mm=np.mean([at(P,s[0],s[1]) for s in st],0);print('months obs',obm.astype(int),'mod',mm.astype(int))
