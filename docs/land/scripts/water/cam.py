import csv,statistics as st,math
D={}
for f in('clim','hydro','geol','topo','vege'):
    for r in csv.DictReader(open(f'cam/camels_{f}.txt'),delimiter=';'): D.setdefault(r['gauge_id'],{}).update(r)
R=[]
for g,r in D.items():
    try: R.append(dict(g=g,P=float(r['p_mean'])*365.25,E0=float(r['pet_mean'])*365.25,q=float(r['q_mean'])*365.25,bfi=float(r['baseflow_index']),q5=float(r['q5'])*365.25,q95=float(r['q95'])*365.25,rock=r['geol_1st_class'],perm=float(r['geol_permeability']),carb=float(r['carbonate_rocks_frac']),A=float(r['area_gages2']),forest=float(r['frac_forest']),snow=float(r['frac_snow']),slope=float(r['slope_mean']),sea=float(r['p_seasonality'])))
    except Exception as e: pass
print(len(R))
def fu(P,E0,w): p=E0/P; return P*((1+p**w)**(1/w)-p)
def stats(S,w):
    e=[(fu(r['P'],r['E0'],w),r['q']) for r in S]; m=st.mean(o for _,o in e)
    ns=1-sum((a-b)**2 for a,b in e)/sum((b-m)**2 for _,b in e); return ns, st.median(a/b for a,b in e if b>0), st.median(abs(a-b)/b for a,b in e if b>0), sum(1 for a,b in e if b>0 and .5<a/b<2)/len(e)
W=[1.6+.05*i for i in range(50)]
def best(S): return max(W,key=lambda w:stats(S,w)[0])
print('all best w',best(R),stats(R,best(R)),'w2.6',stats(R,2.6))
for n,S in {'forest>.8':[r for r in R if r['forest']>.8],'forest<.2':[r for r in R if r['forest']<.2],'snow>.3':[r for r in R if r['snow']>.3],'dry phi>1.5':[r for r in R if r['E0']/r['P']>1.5],'wet':[r for r in R if r['E0']/r['P']<.7]}.items(): b=best(S); print(n,len(S),'w',round(b,2),[round(x,2) for x in stats(S,b)],'at2.6',[round(x,2) for x in stats(S,2.6)])
print('per-basin w quantiles')
def inv(r):
    lo,hi=1.01,12
    for _ in range(60):
        m=(lo+hi)/2
        if fu(r['P'],r['E0'],m)>r['q']: lo=m
        else: hi=m
    return lo
ws=sorted(inv(r) for r in R); print([round(ws[int(len(ws)*k)],2) for k in(.1,.25,.5,.75,.9)])
print('BFI by rock'); 
from collections import defaultdict
G=defaultdict(list)
for r in R: G[r['rock']].append(r)
for k,S in sorted(G.items(),key=lambda x:-len(x[1])):
    b=sorted(r['bfi'] for r in S); q=sorted(r['q5']/r['q'] for r in S if r['q']>0); print(f"{k:45s} n={len(S):3d} BFI med {st.median(b):.2f} iqr {b[len(b)//4]:.2f}-{b[3*len(b)//4]:.2f}  Q95low/Qm med {st.median(q):.2f} perm {st.mean(r['perm'] for r in S):.1f}")
def corr(x,y):
    mx,my=st.mean(x),st.mean(y); return sum((a-mx)*(b-my) for a,b in zip(x,y))/math.sqrt(sum((a-mx)**2 for a in x)*sum((b-my)**2 for b in y))
print('corr BFI perm',corr([r['perm'] for r in R],[r['bfi'] for r in R]),'snow',corr([r['snow'] for r in R],[r['bfi'] for r in R]),'arid',corr([r['E0']/r['P'] for r in R],[r['bfi'] for r in R]))
print('q5/qm vs bfi', corr([r['bfi'] for r in R if r['q']],[r['q5']/r['q'] for r in R if r['q']]))
for lo,hi in((0,.2),(.2,.35),(.35,.45),(.45,.55),(.55,.65),(.65,.75),(.75,1)):
    S=[r for r in R if lo<=r['bfi']<hi and r['q']]; 
    if S: print('BFI',lo,hi,len(S),'q5/qm med',round(st.median(r['q5']/r['q'] for r in S),3),'q95/qm',round(st.median(r['q95']/r['q'] for r in S),2))
