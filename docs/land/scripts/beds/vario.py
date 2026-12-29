# How alike are two rock columns a given distance apart? For beds of one age slice: does each hold the thing.
import json,urllib.request,math,collections
import numpy as np
import sys; U=json.load(sys.stdin)['success']['data']
pos={}; col=collections.defaultdict(list)
for u in U:
    pos[u['col_id']]=(float(u['clat']),float(u['clng']))
    if any(l['class']=='sedimentary' for l in u['lith']): col[u['col_id']].append((u['t_age'],u['b_age'],{l['name'] for l in u['lith']},any('red' in str(a) for l in u['lith'] for a in l.get('atts',[]))))
ids=[c for c in col]; P=np.radians([pos[c] for c in ids]); la,lo=P[:,0],P[:,1]
D=6371*np.arccos(np.clip(np.sin(la)[:,None]*np.sin(la)+np.cos(la)[:,None]*np.cos(la)*np.cos(lo[:,None]-lo),-1,1))
bins=[0,75,125,175,250,350,500,700,1000,1500,2500]
T={'coal':{'coal','lignite','anthracite'},'salt':{'halite'},'gypsum':{'gypsum','anhydrite'},'phosphate':{'phosphorite'},'ironstone':{'ironstone'},'chalk':{'chalk'},'red':None}
ages=np.arange(5,540,5.); iu=np.triu_indices(len(ids),1); d=D[iu]
for name,want in T.items():
    has=np.zeros((len(ages),len(ids)));sed=np.zeros_like(has)
    for j,c in enumerate(ids):
        for t,b,l,red in col[c]:
            k=(ages>=t)&(ages<b); sed[k,j]=1
            if (red if want is None else l&want): has[k,j]=1
    n=np.zeros(len(bins)-1);both=n.copy();dif=n.copy();one=n.copy()
    for a in range(len(ages)):
        if has[a].sum()<2: continue
        s=sed[a][iu[0]]*sed[a][iu[1]]; x=has[a][iu[0]];y=has[a][iu[1]]; h=np.digitize(d,bins)-1
        for q in range(len(n)): m=(h==q)&(s>0); n[q]+=m.sum(); both[q]+=(x*y)[m].sum(); dif[q]+=(np.abs(x-y))[m].sum(); one[q]+=(x+y)[m].sum()/2
    p=one/np.maximum(n,1); cond=both/np.maximum(one,1e-9)
    print(f'{name:10} share where any {one.sum()/n.sum():.3f} | chance the other has it too, by km', ' '.join(f'{bins[q]}-{bins[q+1]}:{cond[q]:.2f}' for q in range(len(n))))
print('nearest neighbours km, middle', np.median(np.where(D<1,9e9,D).min(1)).round())
