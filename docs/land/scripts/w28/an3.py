import csv,math,statistics as st
f=lambda x:float(x) if x and x.strip() else None
C=list(csv.DictReader(open('chat.csv')))
def line(P):
    x,y=[p[0] for p in P],[p[1] for p in P];mx,my=st.mean(x),st.mean(y);b=sum((i-mx)*(j-my) for i,j in P)/sum((i-mx)**2 for i in x);a=my-b*mx
    return a,b,1-sum((j-a-b*i)**2 for i,j in P)/sum((j-my)**2 for j in y) if len(set(y))>1 else 0
print('Fisher-Pry steam share of tonnage')
R=[]
for c in sorted({r['country_name'] for r in C}):
    P=[]
    for r in C:
        if r['country_name']!=c or int(r['year'])>1913: continue
        s,w=f(r['shipton_steam']) or f(r['shipton_steammotor']),f(r['shipton_sail'])
        if s and w and .01<s/(s+w)<.99:P.append((int(r['year']),math.log(s/w)))
    if len(P)>=15:
        a,b,r2=line(P);R.append((b,-a/b,c));print(c,len(P),'k',round(b,3),'mid',round(-a/b),'dt',round(4.394/b,1),'r2',round(r2,2))
print('median k',st.median(x[0] for x in R),'median mid',st.median(x[1] for x in R))
print('logistic rail to 1913, K free grid')
R=[]
for c in sorted({r['country_name'] for r in C}):
    Z=[(int(r['year']),f(r['railline'])) for r in C if r['country_name']==c and int(r['year'])<=1913 and f(r['railline'])]
    if len(Z)<25: continue
    m=max(z[1] for z in Z);best=None
    for q in range(1,160):
        K=m*(1.0+0.02*q)
        P=[(t,math.log(v/(K-v))) for t,v in Z if v/K>.01]
        if len(P)<20 or len(set(p[1] for p in P))<3: continue
        a,b,_=line(P)
        s=[K/(1+math.exp(-a-b*t)) for t,v in Z];e=sum((v-w)**2 for (t,v),w in zip(Z,s));mv=st.mean(z[1] for z in Z);r2=1-e/sum((z[1]-mv)**2 for z in Z)
        if best is None or r2>best[0]:best=(r2,K,b,-a/b,q)
    if best and best[2]>0: R.append((4.394/best[2],best[3],c,best[0],best[4]));
R=[r for r in R if r[3]>.95 and r[4]<159]
for r in R: print(r[2],'dt',round(r[0]),'mid',round(r[1]),'r2',round(r[3],3),'K/max',round(1+.02*r[4],2))
print('n',len(R),'median dt',st.median(r[0] for r in R),'q',st.quantiles([r[0] for r in R],n=10))
for v,a,b in(('telephone',1900,1912),('vehicle_car',1905,1913),('elecprod',1902,1912),('railline',1900,1912),('telegram',1900,1912)):
    G=[]
    for c in {r['country_name'] for r in C}:
        P=[(int(r['year']),math.log(f(r[v]))) for r in C if r['country_name']==c and a<=int(r['year'])<=b and f(r[v])]
        if len(P)>=5 and len(set(p[1] for p in P))>1:G.append((round(100*line(P)[1],1),c))
    G.sort();print(v,len(G),'growth %/yr median',st.median(g[0] for g in G),G[:3],G[-6:])
# first years
for v in('railline','telegram','telephone','elecprod','vehicle_car','aviationpkm'):
    o=[]
    for c in {r['country_name'] for r in C}:
        y=[int(r['year']) for r in C if r['country_name']==c and f(r[v])]
        if y:o.append((min(y),c))
    o.sort();print(v,len(o),o[:6],'quant',st.quantiles([x[0] for x in o],n=10))
