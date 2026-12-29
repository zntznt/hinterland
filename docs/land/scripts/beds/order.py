import json,sys,math,collections,numpy as np
U=json.load(sys.stdin)['success']['data']; col=collections.defaultdict(list); pos={}; area={}
for u in U: col[u['col_id']].append(u); pos[u['col_id']]=(float(u['clat']),float(u['clng'])); area[u['col_id']]=float(u['col_area'])
seg=lambda u:(float(u['max_thick'])+float(u['min_thick']))/2
CLS={'limestone':'L','dolomite':'L','dolostone':'L','chalk':'L','marl':'L','carbonate':'L','grainstone':'L','packstone':'L','wackestone':'L','lime mudstone':'L','boundstone':'L','sandstone':'S','sand':'S','quartz arenite':'S','conglomerate':'S','arkose':'S','greywacke':'S','graywacke':'S','litharenite':'S','subarkose':'S','sublitharenite':'S','gravel':'S','shale':'H','siltstone':'H','mudstone':'H','claystone':'H','clay':'H','silt':'H','argillite':'H','quartzite':'Q','anhydrite':'E','gypsum':'E','halite':'E','evaporite':'E','chert':'L'}
def main(u):
    w=collections.Counter()
    for l in u['lith']:
        if l['name'] in CLS: w[CLS[l['name']]]+=l['prop']
        elif l['class']!='sedimentary': return None
    return w.most_common(1)[0][0] if w else None
young=lambda u:u['b_age']<=541 and u['b_age']>2.6
# a column is folded country if it holds metamorphic or deep rock younger than 541 My, or beds thicker than a platform's
kind={}
for c,us in col.items(): kind[c]='fold' if any(l['class'] in('metamorphic','igneous') and l.get('type')!='volcanic' and u['b_age']<541 for u in us for l in u['lith']) else 'flat'
print(collections.Counter(kind.values()),'area share flat',round(sum(area[c] for c in col if kind[c]=='flat')/sum(area.values()),2))
for K in('flat','fold'):
    T=np.zeros((5,5));N='LSHQE';th=collections.defaultdict(list);n0=np.zeros(5);first=np.zeros(5)
    for c,us in col.items():
        if kind[c]!=K: continue
        s=sorted([u for u in us if young(u)],key=lambda u:-u['b_age']);p=None
        for u in s:
            m=main(u)
            if m is None: p=None;continue
            i=N.index(m);n0[i]+=1
            if seg(u)>0: th[m].append(seg(u))
            if p is None: first[i]+=1
            else: T[p,i]+=1
            p=i
    P=T/T.sum(1,keepdims=True);m0=T.sum(0)/T.sum();E=np.outer(T.sum(1),m0);chi=((T-E)**2/np.maximum(E,1e-9)).sum()
    print(K,'beds',int(n0.sum()),'shares',dict(zip(N,(n0/n0.sum()).round(3).tolist())),'chi2',round(chi),'for 16 degrees'); print(' next bed up, rows from L S H Q E:');print(P.round(3).tolist());print(' plain shares',m0.round(3).tolist());print(' first',(first/first.sum()).round(2).tolist());print(' thickness median, ln spread',{k:(round(float(np.median(v)),1),round(float(np.std(np.log(v))),2),len(v)) for k,v in th.items()})
# thickness of all beds since 541 My in a column, flat country
C=[c for c in col if kind[c]=='flat'];Z=np.array([sum(seg(u) for u in col[c] if young(u) and any(l['class']=='sedimentary' for l in u['lith'])) for c in C]);w=np.array([area[c] for c in C])
o=np.argsort(Z);cw=np.cumsum(w[o])/w.sum();print('flat columns',len(C),'none on',round(w[Z<=0].sum()/w.sum(),3),'thickness at area share',{q:int(Z[o][np.searchsorted(cw,q)]) for q in(.05,.1,.2,.3,.4,.5,.6,.7,.8,.9,.95,.99)})
P=np.radians([pos[c] for c in C]);la,lo=P[:,0],P[:,1];D=6371*np.arccos(np.clip(np.sin(la)[:,None]*np.sin(la)+np.cos(la)[:,None]*np.cos(la)*np.cos(lo[:,None]-lo),-1,1))
from statistics import NormalDist
r=np.empty(len(Z));r[o]=(np.arange(len(Z))+.5)/len(Z);g=np.array([NormalDist().inv_cdf(v) for v in r]);z0=Z<=0
if z0.any(): g[z0]=g[z0].mean()
g=(g-g.mean())/g.std();b=[0,75,125,175,250,350,500,700,1000,1500,2500,3500];print('likeness of thickness by km',[(f'{b[k]}-{b[k+1]}',round(float((np.outer(g,g)[(D>b[k])&(D<=b[k+1])]).mean()),2),int(((D>b[k])&(D<=b[k+1])).sum()/2)) for k in range(len(b)-1)])
# what a map-sized window of the real continent holds
X=np.array([pos[c] for c in col]);ids=list(col);has=lambda c,s,f=lambda u:True:any(f(u) and any(l['name'] in s for l in u['lith']) for u in col[c])
W={'old iron':[has(c,{'iron formation','banded iron formation'}) for c in ids],'ironstone':[has(c,{'ironstone','siderite'}) for c in ids],'coal':[has(c,{'coal','lignite','anthracite'}) for c in ids],'salt':[has(c,{'halite'}) for c in ids],'gypsum':[has(c,{'gypsum','anhydrite'}) for c in ids],'phosphate':[has(c,{'phosphorite'}) for c in ids],'greenstone':[has(c,{'greenstone','amphibolite','metabasalt','metavolcanic'}) for c in ids]}
W={k:np.array(v) for k,v in W.items()};W['any iron']=W['old iron']|W['ironstone'];R=np.random.default_rng(1);cnt=collections.Counter();n=0;num=[]
wt=np.array([area[c] for c in ids]);wt/=wt.sum()
for t in range(4000):
    c=R.choice(len(ids),p=wt);la0=X[c,0]+R.normal(0,.7);lo0=X[c,1]+R.normal(0,.9);m=(abs(X[:,0]-la0)*111<151)&(abs(X[:,1]-lo0)*111*math.cos(math.radians(la0))<241.6)
    if m.sum()<4: continue
    n+=1;num.append(m.sum())
    for k in W: cnt[k]+=W[k][m].any()
print('windows',n,'columns in each',np.median(num),{k:round(v/n,2) for k,v in cnt.items()})
# what the old floor is made of, by area
F=collections.Counter();tot=0
G={'granite':'granite','granodiorite':'granite','tonalite':'granite','quartz monzonite':'granite','monzonite':'granite','syenite':'granite','anorthosite':'granite','diorite':'granite','gabbro':'granite','plutonic':'granite','gneiss':'gneiss','migmatite':'gneiss','granulite':'gneiss','orthogneiss':'gneiss','metamorphic':'gneiss','schist':'slate','slate':'slate','phyllite':'slate','argillite':'slate','metasedimentary':'slate','greywacke':'slate','greenstone':'greenstone','amphibolite':'greenstone','metabasalt':'greenstone','metavolcanic':'greenstone','volcanic':'greenstone','basalt':'greenstone','quartzite':'quartzite'}
for c,us in col.items():
    p=[l for u in us if u['b_age']>541 for l in u['lith'] if l['name'] in G]; s=sum(l['prop'] for l in p)
    for l in p: F[G[l['name']]]+=area[c]*l['prop']/s
s=sum(F.values());print('old floor by area',{k:round(v/s,3) for k,v in F.items()})
