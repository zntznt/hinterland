import csv,collections,math
D='SCRATCH/p39/data/'
n=list(csv.DictReader(open(D+'nmc/NMC_5_0.csv')))
sy=[(r['ccode'],int(r['year'])) for r in n if 1870<=int(r['year'])<=1913]
print('state-years',len(sy))
SY=set(sy)
intra=list(csv.DictReader(open(D+'intra.csv',encoding='latin-1')))
on=set();names=set()
for r in intra:
    if r['StartYear1'].lstrip('-').isdigit():
        k=(r['CcodeA'],int(r['StartYear1']))
        if k in SY: on.add(k);names.add(r['WarNum'])
print('intra onsets state-years',len(on),'rate',len(on)/len(SY))
dur=collections.defaultdict(lambda:[9999,0])
for r in intra:
    s,e=r['StartYear1'],r['EndYear1']
    if s.isdigit() and e.isdigit() and 1870<=int(s)<=1913: d=dur[r['WarNum']];d[0]=min(d[0],int(s));d[1]=max(d[1],int(e))
ds=sorted(b-a+1 for a,b in dur.values());print('calendar yrs touched median',ds[len(ds)//2],'q3',ds[3*len(ds)//4],len(ds))
inter=list(csv.DictReader(open(D+'inter.csv',encoding='latin-1')))
io={(r['ccode'],int(r['StartYear1'])) for r in inter if (r['ccode'],int(r['StartYear1'])) in SY}
print('inter entries',len(io),len(io)/len(SY))
g=[]
for r in n:
    if r['year']=='1912':
        m,p=float(r['milper']),float(r['tpop'])
        if m>0 and p>0: g.append((1000*m/p,r['stateabb'],m,p))
g.sort();v=[x[0] for x in g];k=len(v);print('soldiers per 1000, 1912 n',k,'median',v[k//2],'q1',v[k//4],'q3',v[3*k//4]);print([(a,round(x,1)) for x,a,_,_ in g])
for yrs in((1870,1891),(1892,1913)):
    S=[k for k in SY if yrs[0]<=k[1]<=yrs[1]];print(yrs,sum(k in on for k in S)/len(S),sum(k in io for k in S)/len(S))
top=collections.Counter(c for c,_ in on);print(top.most_common(10),len({c for c,_ in SY}))
