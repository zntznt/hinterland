import csv,math,collections
D='SCRATCH/p39/data/'
gaz={}
for l in open(D+'Gaz_counties_national.txt',encoding='latin-1').read().split('\n')[1:]:
    f=[x.strip() for x in l.split('\t')]
    if len(f)>=12: gaz[f[1]]=(f[0],f[3],float(f[6])/1e6,float(f[10]),float(f[11]))
rows=list(csv.DictReader(open(D+'cencounts.csv',encoding='latin-1')))
P=collections.defaultdict(list); miss=0;mp=0
for r in rows:
    fp=r['fips']
    if fp.endswith('000'): continue
    try: p=int(r['pop1910'])
    except: continue
    if p<=0: continue
    if fp in gaz: g=gaz[fp]; P[g[0]].append((fp,g[1],p,g[2],g[3],g[4]))
    else: miss+=1;mp+=p
print('unmatched counties',miss,'people',mp)
caps=dict(AL='Montgomery',AZ='Phoenix',AR='Little Rock',CA='Sacramento',CO='Denver',CT='Hartford',DE='Dover',FL='Tallahassee',GA='Atlanta',ID='Boise City',IL='Springfield',IN='Indianapolis',IA='Des Moines',KS='Topeka',KY='Frankfort',LA='Baton Rouge',ME='Augusta',MD='Annapolis',MA='Boston',MI='Lansing',MN='St. Paul',MS='Jackson',MO='Jefferson City',MT='Helena',NE='Lincoln',NV='Carson City',NH='Concord',NJ='Trenton',NM='Santa Fe',NY='Albany',NC='Raleigh',ND='Bismarck',OH='Columbus',OK='Oklahoma City',OR='Salem',PA='Harrisburg',RI='Providence',SC='Columbia',SD='Pierre',TN='Nashville',TX='Austin',UT='Salt Lake City',VT='Montpelier',VA='Richmond',WA='Olympia',WV='Charleston',WI='Madison',WY='Cheyenne')
pl={}
for l in open(D+'Gaz_places_national.txt',encoding='latin-1').read().split('\n')[1:]:
    f=[x.strip() for x in l.split('\t')]
    if len(f)<10: continue
    st=f[0];nm=f[3];c=caps.get(st)
    if c and (nm.startswith(c+' ') or nm.startswith(c+'-')) and not nm.endswith('CDP'): pl.setdefault(st,(float(f[-2]),float(f[-1]),nm))
print('missing',[s for s in caps if s not in pl]); print([v[2] for v in pl.values()])
def km(a,b,c,d):
    a,b,c,d=map(math.radians,(a,b,c,d)); h=math.sin((c-a)/2)**2+math.cos(a)*math.cos(c)*math.sin((d-b)/2)**2
    return 12742*math.asin(math.sqrt(h))
out=[]
for st in caps:
    if st not in pl: continue
    C=P[st]
    if len(C)<10: continue
    def cost(la,lo,k): return sum(c[k]*km(la,lo,c[4],c[5]) for c in C)/sum(c[k] for c in C)
    sites=[(cost(c[4],c[5],2),c) for c in C]; best=min(sites); cp=cost(pl[st][0],pl[st][1],2)
    rank=sum(s[0]<cp for s in sites)/len(sites)
    ca=cost(pl[st][0],pl[st][1],3); sa=[cost(c[4],c[5],3) for c in C]; ra=sum(s<ca for s in sa)/len(sa)
    near=min(C,key=lambda c:km(pl[st][0],pl[st][1],c[4],c[5]))
    prank=1+sum(c[2]>near[2] for c in C); med=sorted(s[0] for s in sites)[len(sites)//2]
    big=max(C,key=lambda c:c[2]); bigr=sum(s[0]<cost(big[4],big[5],2) for s in sites)/len(sites)
    out.append((st,len(C),cp,best[0],med,rank,ra,prank,km(pl[st][0],pl[st][1],best[1][4],best[1][5]),bigr))
for o in sorted(out,key=lambda o:o[5]): print('%s n%d cap%.0f best%.0f med%.0f rank%.2f arearank%.2f popRank%d kmfrombest%.0f bigrank%.2f'%o)
for nm,i in(('people-weighted',5),('area-weighted',6),('largest county',9)):
    R=sorted(o[i] for o in out); n=len(R)
    print(nm,'n',n,'median rank',R[n//2],'mean',round(sum(R)/n,3),'best tenth',round(sum(r<.1 for r in R)/n,2),'quarter',round(sum(r<.25 for r in R)/n,2),'half',round(sum(r<.5 for r in R)/n,2),'z',round((0.5-sum(R)/n)*math.sqrt(12*n),1))
q=sorted(o[2]/o[3] for o in out);n=len(q); print('cap/best cost',q[n//4],q[n//2],q[3*n//4],'median site/best',sorted(o[4]/o[3] for o in out)[n//2])
print('capital county largest',sum(o[7]==1 for o in out),'top3',sum(o[7]<=3 for o in out))
def mols(Xs,Y):
    n=len(Xs);k=len(Xs[0]);M=[[sum(x[i]*x[j] for x in Xs) for j in range(k)]+[float(i==j) for j in range(k)] for i in range(k)]
    for i in range(k):
        p=max(range(i,k),key=lambda r:abs(M[r][i]));M[i],M[p]=M[p],M[i];d=M[i][i];M[i]=[v/d for v in M[i]]
        for r in range(k):
            if r!=i: f=M[r][i];M[r]=[a-f*b for a,b in zip(M[r],M[i])]
    inv=[m[k:] for m in M];xy=[sum(x[i]*y for x,y in zip(Xs,Y)) for i in range(k)];b=[sum(inv[i][j]*xy[j] for j in range(k)) for i in range(k)]
    rs=[y-sum(a*c for a,c in zip(b,x)) for x,y in zip(Xs,Y)];my=sum(Y)/n;s2=sum(e*e for e in rs)/(n-k)
    return [round(v,3) for v in b],'se',[round(math.sqrt(s2*inv[i][i]),3) for i in range(k)],'R2',round(1-sum(e*e for e in rs)/sum((y-my)**2 for y in Y),2),'rmse',round(math.sqrt(s2),2)
N=[(st,sum(c[2] for c in C),sum(c[3] for c in C),len(C)) for st,C in P.items() if st in caps and len(C)>=3]
L=math.log
print('states ln(area/n) on ln density',len(N),mols([[1,L(p/a)] for s,p,a,n in N],[L(a/n) for s,p,a,n in N]))
print('states ln n on lnP, lnA',mols([[1,L(p),L(a)] for s,p,a,n in N],[L(n) for s,p,a,n in N]))
print([(s,round(p/a,1),round(a/n),n) for s,p,a,n in N if s in('IA','KS','NE','MO','TX','NY','NV','MT','GA')])
allc=[c for C in P.values() for c in C]; print('counties',len(allc),mols([[1,L(c[2]/c[3])] for c in allc],[L(c[3]) for c in allc]))
