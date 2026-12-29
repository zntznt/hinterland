import csv,glob,numpy as np
st=[]
for f in glob.glob('norm/*.csv'):
    R=list(csv.DictReader(open(f)))
    try: st.append((float(R[0]['LONGITUDE']),float(R[0]['LATITUDE']),float(R[0]['ELEVATION']),[(float(r['MLY-TAVG-NORMAL'])-32)/1.8 for r in R],[(float(r['MLY-TMAX-NORMAL'])-32)/1.8 for r in R],[(float(r['MLY-TMIN-NORMAL'])-32)/1.8 for r in R]))
    except Exception: pass
lo=np.array([s[0] for s in st]);e=np.array([s[2] for s in st]);T=np.array([s[3] for s in st]);X=np.array([s[4] for s in st]);N=np.array([s[5] for s in st])
q=(lo>-123.6)&(lo<-121.85)&(np.array([len(s[3])==12 for s in st]))
print('west slope n',q.sum(),'elev',e[q].min(),e[q].max())
for nm,A in (('mean',T),('max',X),('min',N)): print(nm,[round(np.polyfit(e[q]/1000,A[q,m],1)[0],1) for m in range(12)],'ann',round(np.polyfit(e[q]/1000,A[q].mean(1),1)[0],2))
print('coast vs valley low stations: Jan,Jul mean; Jul max')
for a,b in ((-124.3,-123.95),(-123.6,-123.0),(-121.3,-121)):
    z=(lo>a)&(lo<b); print(a,z.sum(),e[z].mean().round(),T[z][:,0].mean().round(1),T[z][:,6].mean().round(1),X[z][:,6].mean().round(1))
