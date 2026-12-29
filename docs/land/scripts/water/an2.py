import json,math,statistics as st,os,glob
exec(open('an.py').read().split("def fit")[0])
out=json.load(open('out.json'))
def ols(X,y):
    n=len(X[0]);A=[[sum(r[i]*r[j] for r in X) for j in range(n)]+[sum(r[i]*v for r,v in zip(X,y))] for i in range(n)]
    for i in range(n):
        p=max(range(i,n),key=lambda k:abs(A[k][i])); A[i],A[p]=A[p],A[i]
        for k in range(n):
            if k!=i:
                f=A[k][i]/A[i][i]; A[k]=[a-f*b for a,b in zip(A[k],A[i])]
    b=[A[i][n]/A[i][i] for i in range(n)]; r=[v-sum(c*z for c,z in zip(b,x)) for x,v in zip(X,y)]; m=st.mean(y)
    return b,1-sum(e*e for e in r)/sum((v-m)**2 for v in y),10**math.sqrt(sum(e*e for e in r)/(len(y)-n))
lg=math.log10
b,r2,se=ols([[1,lg(o['A']),lg(o['q'])] for o in out],[lg(o['Q2']) for o in out]); print('Q2=',10**b[0],'A^',b[1],'R^',b[2],r2,se)
S=[o for o in out if o['wm']]
b,r2,se=ols([[1,lg(o['Qm']),lg(o['q'])] for o in S],[lg(o['wm']) for o in S]); print('Wm with runoff extra:',10**b[0],b[1:],r2,se)
b,r2,se=ols([[1,lg(o['A']),lg(o['q'])] for o in S],[lg(o['wm']) for o in S]); print('Wm A,R:',10**b[0],b[1:],r2,se)
b,r2,se=ols([[1,lg(o['A'])] for o in S],[lg(o['wm']) for o in S]); print('Wm A only:',10**b[0],b[1:],r2,se)
N=[o for o in out if o['w2'] and o['w2']<3*o['wm']]
b,r2,se=ols([[1,lg(o['Q2'])] for o in N],[lg(o['w2']) for o in N]); print('W2 in-bank',len(N),10**b[0],b[1:],r2,se)
b,r2,se=ols([[1,lg(o['Q2'])] for o in N],[lg(o['d2']) for o in N]); print('d2',10**b[0],b[1:],r2,se)
ex=[]
F=.0283168; ft=.3048
for o in out:
    M=[]
    for x in json.load(open(f"data/{o['s']}.ch"))['features']:
        q=x['properties']
        try:
            Q,W,A=float(q['channel_flow'])*F,float(q['channel_width'])*ft,float(q['channel_area'])*ft*ft
            if Q>0 and W>0 and A>0 and Q<o['Q2']: M.append((lg(Q),lg(W),lg(A/W)))
        except: pass
    bw=ols([[1,m[0]] for m in M],[m[1] for m in M])[0]; bd=ols([[1,m[0]] for m in M],[m[2] for m in M])[0]
    ex.append((bw[1],bd[1]))
    p=f"data/{o['s']}.day"
    if os.path.exists(p):
        L=[l.rstrip('\n').split('\t') for l in open(p) if not l.startswith('#')]; h=L[0]
        try:
            i10=h.index('p10_va'); i50=h.index('p50_va'); i5=h.index('p05_va')
            q10=st.mean(float(r[i10]) for r in L[2:] if r[i10])*F; lo=sorted(float(r[i10]) for r in L[2:] if r[i10]); ql=st.mean(lo[:90])*F
            o['ql']=ql; o['dl']=10**(bd[0]+bd[1]*lg(max(ql,1e-3))); o['wl']=10**(bw[0]+bw[1]*lg(max(ql,1e-3)))
            print(o['s'],o['n'][:30].ljust(30),f"run {o['q']:.0f} Qm {o['Qm']:.0f} driest-season P10 {ql:.1f} m3/s ratio {ql/o['Qm']:.2f} depth {o['dl']:.2f} width {o['wl']:.0f}")
        except Exception as e: print(o['s'],e)
q=lambda v:[round(sorted(v)[int(len(v)*k)],2) for k in(.25,.5,.75)]
print('at-station b,f',q([e[0] for e in ex]),q([e[1] for e in ex]))
# seasonality sample
