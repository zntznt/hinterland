import json,os,re,statistics as st,math
F=.0283168; ft=.3048
sites={}
L=[l.rstrip('\n').split('\t') for l in open('data/sites.rdb') if not l.startswith('#')]
h=L[0]
for r in L[2:]:
    d=dict(zip(h,r)); sites[d['site_no']]=d
def fit(xs,ys):
    n=len(xs);mx=sum(xs)/n;my=sum(ys)/n
    sxx=sum((x-mx)**2 for x in xs); b=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sxx
    a=my-b*mx; r=[y-a-b*x for x,y in zip(xs,ys)]; ss=sum(e*e for e in r); 
    return a,b,1-ss/sum((y-my)**2 for y in ys),math.sqrt(ss/(n-2))
out=[]
for s,d in sites.items():
    try:
        ann=[float(l.split('\t')[-1]) for l in open(f'data/{s}.ann') if l.startswith('USGS')]
        ch=json.load(open(f'data/{s}.ch'))['features']; pk=json.load(open(f'data/{s}.pk'))['features']
    except Exception as e: print(s,'miss',e); continue
    p=[]
    for x in pk:
        q=x['properties']
        if q.get('parameter_code','00060')=='00060' and q.get('value') not in(None,''):p.append(float(q['value']))
    M=[]
    for x in ch:
        q=x['properties']
        try:
            Q,W,A=float(q['channel_flow'])*F,float(q['channel_width'])*ft,float(q['channel_area'])*ft*ft
            if Q>0 and W>0 and A>0: M.append((Q,W,A/W))
        except: pass
    if len(ann)<10 or len(M)<20 or len(p)<8: print(s,d['station_nm'],'thin',len(ann),len(M),len(p)); continue
    A=float(d['drain_area_va'])*2.58999; Qm=st.mean(ann)*F; Q2=st.median(p)*F
    def at(Q):
        n=[m for m in M if 1/1.3<m[0]/Q<1.3]
        if len(n)>=3: return st.median(m[1] for m in n),st.median(m[2] for m in n),len(n)
        return None,None,len(n)
    wm,dm,nm=at(Qm); w2,d2,n2=at(Q2)
    out.append(dict(s=s,n=d['station_nm'][:34],A=A,Qm=Qm,q=Qm/A*31557.6,Q2=Q2,wm=wm,dm=dm,w2=w2,d2=d2,nm=nm,n2=n2))
out.sort(key=lambda o:o['q'])
print(len(out)); print('site                                   A_km2   run_mm  Qm   Q2  Q2/Qm  Wm  dm  W2  d2   W/sqrtA  Wm/sqrtQm  W2/sqrtQ2')
f=lambda v,p=0:'-' if v is None else f'{v:.{p}f}'
for o in out: print(f"{o['s']} {o['n']:34s} {o['A']:7.0f} {o['q']:5.0f} {o['Qm']:6.1f} {o['Q2']:6.0f} {o['Q2']/o['Qm']:5.1f} {f(o['wm'])} {f(o['dm'],2)} {f(o['w2'])} {f(o['d2'],2)} n{o['nm']}/{o['n2']} | {f(o['w2'] and o['w2']/o['A']**.5,2)} {f(o['wm'] and o['wm']/o['Qm']**.5,1)} {f(o['w2'] and o['w2']/o['Q2']**.5,1)}")
lg=math.log10
def rep(name,x,y,sel=lambda o:True):
    S=[o for o in out if x(o) and y(o) and sel(o)]
    a,b,r2,se=fit([lg(x(o)) for o in S],[lg(y(o)) for o in S]); print(f'{name}: {10**a:.3g} x^{b:.3f} r2={r2:.2f} factor se={10**se:.2f} n={len(S)}')
rep('Wm~Qm',lambda o:o['Qm'],lambda o:o['wm']); rep('dm~Qm',lambda o:o['Qm'],lambda o:o['dm'])
rep('W2~Q2',lambda o:o['Q2'],lambda o:o['w2']); rep('d2~Q2',lambda o:o['Q2'],lambda o:o['d2']); rep('W2~A',lambda o:o['A'],lambda o:o['w2']); rep('W2~Qm',lambda o:o['Qm'],lambda o:o['w2'])
rep('Q2/Qm~runoff',lambda o:o['q'],lambda o:o['Q2']/o['Qm'])
for lo,hi in((0,50),(50,200),(200,500),(500,9999)):
    S=[o for o in out if lo<=o['q']<hi]; 
    g=lambda k:[k(o) for o in S if o['w2']]
    if S and g(lambda o:1): print(lo,hi,'n',len(S),'W2/sqrtA',round(st.median(g(lambda o:o['w2']/o['A']**.5)),2),'range',[round(z,2) for z in (min(g(lambda o:o['w2']/o['A']**.5)),max(g(lambda o:o['w2']/o['A']**.5)))],'W2/sqrtQ2',round(st.median(g(lambda o:o['w2']/o['Q2']**.5)),2),'Q2/Qm',round(st.median([o['Q2']/o['Qm'] for o in S]),1),'Q2/A^.8', 'Wm/sqrtQm',round(st.median([o['wm']/o['Qm']**.5 for o in S if o['wm']]),1))
json.dump(out,open('out.json','w'))
# multiple regression Q2 on A and runoff
