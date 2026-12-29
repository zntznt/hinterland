import numpy as np
h=np.array([55,100,150,212,300,425,600,850,1250,2000.]);y=np.array([.66,.63,.55,.52,.39,.31,.26,.17,.06,.01])
best=min(((( np.exp(-(h/a)**b)-y)**2).sum(),a,b) for a in np.geomspace(50,2000,200) for b in np.linspace(.2,2,73));print('thickness: reach %.0f km power %.2f miss %.3f'%(best[1],best[2],(best[0]/len(h))**.5))
g=np.random.default_rng(1);G=g.random((900,900))-.5
F=lambda t:t*t*t*(t*(t*6-15)+10)
def bump(x,y): a=x.astype(int);b=y.astype(int);u=F(x-a);v=F(y-b);return (G[b,a]*(1-u)+G[b,a+1]*u)*(1-v)+(G[b+1,a]*(1-u)+G[b+1,a+1]*u)*v
q=np.linspace(0,3,61);x=g.random(200000)*880;yy=g.random(200000)*880;th=g.random(200000)*6.283;f0=bump(x,yy);C=[]
for v in q: X=np.clip(x+v*np.cos(th),0,898);Y=np.clip(yy+v*np.sin(th),0,898);C.append((f0*bump(X,Y)).mean()/f0.var())
L=np.array([2560,1280,640,320,160,80,40,20.]);H=np.geomspace(10,2500,50);A=np.array([[np.interp(v/l,q,C,right=0) for l in L] for v in H]);t=np.exp(-(H/best[1])**best[2]);w=np.full(8,.125)
for _ in range(60000): w=np.maximum(0,w-.02*(A.T@(A@w-t))/len(H))
print('weights',np.sqrt(w/w.sum()).round(3).tolist(),'worst miss',np.abs(A@w-t).max().round(2))
