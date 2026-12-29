import numpy as np,math
# measured: share, then chance the other has it too (previous step), at the middle of each distance band
h=np.array([55,100,150,212,300,425,600,850,1250,2000.])
M={'coal':(.047,[.61,.61,.51,.49,.35,.32,.28,.22,.14,.09]),'salt':(.029,[.55,.52,.58,.52,.44,.34,.12,.04,.04,.01]),'gypsum':(.031,[.55,.35,.42,.39,.29,.21,.11,.07,.05,.02]),'phosphate':(.046,[.0,.28,.31,.24,.29,.11,.01,0,0,0]),'ironstone':(.014,[.23,.08,.30,.21,.08,.04,0,0,0,0]),'chalk':(.068,[.21,.57,.56,.58,.47,.39,.24,.14,.09,.07]),'red':(.065,[.62,.55,.52,.48,.39,.31,.23,.17,.13,.12])}
Phi=lambda x:.5*(1+math.erf(x/2**.5))
def cut(p):
    a,b=0,6
    for _ in range(60): m=(a+b)/2; a,b=(m,b) if 1-Phi(m)>p else (a,m)
    return a
z=np.linspace(0,8,1600)
def cond(t,r):
    x=t+z;w=np.exp(-x*x/2);r=min(r,.9999);q=np.array([1-Phi((t-r*v)/math.sqrt(1-r*r)) for v in x]);return (w*q).sum()/w.sum()
R=np.linspace(-.1,.999,120);best={}
for k,(p,c) in M.items():
    t=cut(p);tab=np.array([cond(t,r) for r in R]);rho=np.interp(c,tab,R);use=np.array([v>0 or i>1 for i,v in enumerate(c)]);use[0]=k not in('phosphate','chalk','ironstone') # a first band with very few pairs
    e=(9e9,)
    for a in np.geomspace(60,3000,70):
        for b in np.linspace(.2,2,37):
            m=np.exp(-(h/a)**b); s=((np.interp(m,R,tab)-np.array(c))**2)[use].sum()
            if s<e[0]: e=(s,a,b)
    s,a,b=e;best[k]=(a,b);print(f'{k:10} hidden likeness',rho.round(2),f'-> exp(-(h/{a:.0f} km)^{b:.2f}); misses by {math.sqrt(s/use.sum()):.2f}; edge dimension {2-b/2:.2f}')
# my smooth bumps: likeness against distance / bump size, measured, then the mix of sizes that gives each curve
g=np.random.default_rng(1);G=g.random((900,900))-.5
F=lambda t:t*t*t*(t*(t*6-15)+10)
def bump(x,y): a=x.astype(int);b=y.astype(int);u=F(x-a);v=F(y-b);return (G[b,a]*(1-u)+G[b,a+1]*u)*(1-v)+(G[b+1,a]*(1-u)+G[b+1,a+1]*u)*v
q=np.linspace(0,3,61);x=g.random(200000)*880;y=g.random(200000)*880;th=g.random(200000)*6.283;f0=bump(x,y);C=[]
for v in q: X=np.clip(x+v*np.cos(th),0,898);Y=np.clip(y+v*np.sin(th),0,898);C.append((f0*bump(X,Y)).mean()/f0.var())
L=np.array([2560,1280,640,320,160,80,40,20.]);H=np.geomspace(10,2500,50);A=np.array([[np.interp(v/l,q,C,right=0) for l in L] for v in H])
for k,(a,b) in best.items():
    y=np.exp(-(H/a)**b);w=np.full(len(L),1/len(L))
    for _ in range(60000): w=np.maximum(0,w-.01*(A.T@(A@w-y))/len(H)*2); 
    print(k,'weights',(np.sqrt(w/w.sum())).round(3).tolist(),'sum',w.sum().round(2),'worst miss',np.abs(A@w-y).max().round(2))
