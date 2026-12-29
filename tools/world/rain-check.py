# writes real terrain and gauges for the rain test
import sys,csv,glob,json,math,numpy as np
D=sys.argv[1]+'/';O=sys.argv[2]+'/'
import pickle
inv={}
for l in open(D+'v2.inv',errors='replace'):
    try: inv[l[:11]]=(float(l[43:50]),float(l[50:58]))
    except: pass
import gzip
R={}
for l in gzip.open(D+'v2.prcp.gz','rt'):
    i=l[:11]
    if i not in inv: continue
    a,b=inv[i]
    if not(15<=a<=19 and 72.7<=b<=76.5): continue
    v=[int(l[16+5*k:21+5*k]) for k in range(12)]
    if -9999 in v: continue
    R.setdefault(i,{}).setdefault(int(l[12:16]),sum(0 if x==-8888 else x/10 for x in v))
ws=[(b,a,float(np.mean(list(R[i].values())))) for i,(a,b) in inv.items() if i in R and len(R[i])>=15]
o=[]
for f in glob.glob(D+'norm/*.csv'):
    r=list(csv.DictReader(open(f)))
    try: p=[float(x['MLY-PRCP-NORMAL'])*25.4 for x in r]
    except Exception: continue
    if len(p)==12 and min(p)>=0: o.append((float(r[0]['LONGITUDE']),float(r[0]['LATITUDE']),sum(p)))
for n,la,lo,st in (('or',44.4,-122.5,o),('ws',17.,74.5,ws)):
    h=np.load(D+f'h_{n}.npy') # 256 x 320 at 2 km, south first
    h=h.reshape(128,2,160,2).mean((1,3))[::-1]
    G=[[ (x-lo)*111.32*math.cos(math.radians(la)),(y-la)*110.95,p] for x,y,p in st]
    json.dump(dict(h=[[round(float(v),1) for v in r] for r in h],gauges=G),open(O+f'rain-{n}.json','w'))
    print(n,len(G))
