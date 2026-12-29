import csv,math,collections
D='SCRATCH/p39/data/'
n=list(csv.DictReader(open(D+'nmc/NMC_5_0.csv')))
code={}
for r in csv.DictReader(open(D+'intra.csv',encoding='latin-1')): pass
G=collections.defaultdict(dict)
for r in csv.DictReader(open(D+'gdp.csv')):
    if 1860<=int(r['Year'])<=1914: G[r['Entity']][int(r['Year'])]=float(r['GDP per capita'])
m=dict(USA='United States',CUB='Cuba',HAI='Haiti',DOM='Dominican Republic',MEX='Mexico',GUA='Guatemala',HON='Honduras',SAL='El Salvador',NIC='Nicaragua',COS='Costa Rica',COL='Colombia',VEN='Venezuela',ECU='Ecuador',PER='Peru',BRA='Brazil',BOL='Bolivia',PAR='Paraguay',CHL='Chile',ARG='Argentina',URU='Uruguay',UKG='United Kingdom',NTH='Netherlands',BEL='Belgium',FRN='France',SWZ='Switzerland',SPN='Spain',POR='Portugal',GMY='Germany',AUH='Austria',ITA='Italy',YUG='Serbia',GRC='Greece',BUL='Bulgaria',ROM='Romania',RUS='Russia',SWD='Sweden',NOR='Norway',DEN='Denmark',IRN='Iran',TUR='Turkey',CHN='China',JPN='Japan',THI='Thailand',MOR='Morocco')
on=set()
for r in csv.DictReader(open(D+'intra.csv',encoding='latin-1')):
    if r['StartYear1'].lstrip('-').isdigit(): on.add((r['CcodeA'],int(r['StartYear1'])))
def g(e,y):
    d=G.get(e,{});k=sorted(d)
    if not k: return None
    if y in d: return d[y]
    a=[q for q in k if q<y];b=[q for q in k if q>y]
    if a and b: a,b=a[-1],b[0]; return d[a]*(d[b]/d[a])**((y-a)/(b-a))
    return None
X=[];used=collections.Counter()
for r in n:
    y=int(r['year'])
    if 1870<=y<=1913 and r['stateabb'] in m:
        v=g(m[r['stateabb']],y)
        if v: X.append((math.log(v),math.log(float(r['tpop'])),int((r['ccode'],y) in on),r['stateabb']));used[r['stateabb']]+=1
print(len(X),sum(x[2] for x in X),len(used))
X.sort();k=len(X)//3
for i in range(3):
    s=X[i*k:(i+1)*k if i<2 else None];print('third',i+1,'income',round(math.exp(s[0][0])),round(math.exp(s[-1][0])),'onset rate',round(sum(x[2] for x in s)/len(s),4),sum(x[2] for x in s))
# logit by newton
import itertools
Z=[[1,x[0],x[1]] for x in X];Y=[x[2] for x in X];b=[-3,0,0]
def solve(M,v):
    k=len(v);M=[M[i][:]+[v[i]]+[float(i==j) for j in range(k)] for i in range(k)]
    for i in range(k):
        p=max(range(i,k),key=lambda r:abs(M[r][i]));M[i],M[p]=M[p],M[i];d=M[i][i];M[i]=[q/d for q in M[i]]
        for r in range(k):
            if r!=i:f=M[r][i];M[r]=[a-f*c for a,c in zip(M[r],M[i])]
    return [m[k] for m in M],[m[k+1:] for m in M]
for _ in range(60):
    p=[1/(1+math.exp(-sum(a*c for a,c in zip(b,z)))) for z in Z]
    H=[[sum(q*(1-q)*z[i]*z[j] for q,z in zip(p,Z)) for j in range(3)] for i in range(3)]
    s,inv=solve(H,[sum((y-q)*z[i] for y,q,z in zip(Y,p,Z)) for i in range(3)]);b=[a+c for a,c in zip(b,s)]
ll=sum(math.log(q if y else 1-q) for y,q in zip(Y,p));q=sum(Y)/len(Y);l0=len(Y)*(q*math.log(q)+(1-q)*math.log(1-q))
print('logit const, ln income, ln pop',[round(x,3) for x in b],'se',[round(math.sqrt(inv[i][i]),3) for i in range(3)],'McFadden',round(1-ll/l0,3))
