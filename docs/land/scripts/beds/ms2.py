import json,urllib.request,collections
import statistics as st
r=urllib.request.Request('https://macrostrat.org/api/v2/units?project_id=1&response=long&format=json',headers={'User-Agent':'research-script'}); U=json.load(urllib.request.urlopen(r,timeout=100))['success']['data']
A={u['col_id']:float(u['col_area']) for u in U}; tot=sum(A.values()); print('columns',len(A),'area Mkm2',round(tot/1e6,1))
sed=[u for u in U if any(l['class']=='sedimentary' for l in u['lith'])]; hard=[u for u in sed if not (u['b_age']<=2.6)]
print('sedimentary units',len(sed),'older than ice age',len(hard)); names=collections.Counter(l['name'] for u in U for l in u['lith']); print(names.most_common(130))
seg=lambda u:(u['max_thick']+u['min_thick'])/2
def row(tag,f,pool=hard):
    s=[u for u in pool if f(u)]; a=sum(A[c] for c in {u['col_id'] for u in s}); t=[seg(u) for u in s if seg(u)>0]; p=[l['prop'] for u in s for l in u['lith'] if f({'lith':[l],'econ':u['econ'],'environ':u['environ']})]
    env=collections.Counter(e['class'] for u in s for e in u['environ']); ages=sorted(u['b_age'] for u in s)
    print(f"{tag:14} units {len(s):5} = {100*len(s)/len(pool):5.2f}% of beds; under {100*a/tot:4.0f}% of area; bed {st.median(t) if t else 0:.0f} m; share of bed {st.median(p) if p else 0:.2f}; {dict(env)}; age mid {ages[len(ages)//2] if ages else 0:.0f}")
L=lambda *n:(lambda u:any(l['name'] in n for l in u['lith']))
for t,n in {'coal':('coal','lignite','anthracite'),'salt':('halite',),'gypsum':('gypsum','anhydrite'),'evaporite':('evaporite',),'potash':('potash','sylvite','carnallite'),'phosphate':('phosphorite','phosphate'),'iron':('iron formation','ironstone','banded iron formation','iron'),'dolomite':('dolomite','dolostone'),'chalk':('chalk',),'chert':('chert',),'diatomite':('diatomite',),'bentonite':('bentonite','ash'),'peat':('peat',),'marl':('marl',),'limestone':('limestone',),'sandstone':('sandstone',),'shale':('shale','mudstone','claystone')}.items(): row(t,L(*n))
for e in ('coal','oil reservoir','gas reservoir','oil/gas reservoir','oil-prone source','oil/gas source','oil shale','oil sand','uranium ore','artesian aquifer'): row('use '+e[:10],lambda u,e=e:any(x['name']==e for x in u['econ']) if u['econ'] else False)
row('red beds',lambda u:any('red' in l.get('atts',[]) or 'red bed' in l.get('atts',[]) for l in u['lith']))
pre=[u for u in U if u['b_age']>541]; row('iron, old',L('iron formation','ironstone','banded iron formation'),pre)
