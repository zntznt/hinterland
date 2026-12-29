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

import itertools
TG={'coal':{'coal','lignite','anthracite'},'salt':{'halite'},'gypsum':{'gypsum','anhydrite'},'phosphate':{'phosphorite'},'ironstone':{'ironstone','siderite'},'chalk':{'chalk'}}
al=[u for us in col.values() for u in us if young(u) and main(u)]
for k,v in TG.items(): print(k,{m:round(np.mean([any(l['name'] in v for l in u['lith']) for u in al if main(u)==m]),4) for m in 'LSHQE'})
print('red',{m:round(np.mean([any('red' in str(a) for l in u['lith'] for a in l.get('atts',[])) for u in al if main(u)==m]),4) for m in 'LSHQE'})
for K in('flat','fold'):
    T=np.zeros((5,5));N='LSHQE'
    for c,us in col.items():
        if kind[c]!=K: continue
        p=None
        for u in sorted([u for u in us if young(u)],key=lambda u:u['t_age']):
            m=main(u)
            if m is None: p=None;continue
            j=N.index(m)
            if p is not None: T[p,j]+=1
            p=j
    print(K,'going DOWN, rows from L S H Q E',(T/np.maximum(1,T.sum(1,keepdims=True))).round(3).tolist())
