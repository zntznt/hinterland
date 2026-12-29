import json,math,statistics as st
src=open('an2.py').read(); ns={}
exec(src[src.index('def ols'):src.index('lg=math')],globals()); lg=math.log10
T=[(3900,61,1008,83),(3100,50,869,72.475),(6000,108,1520,122.175),(1500,17,275,33.6),(12000,80,1380,111.6),(9000,40,2042.8,163.7),(2700,24,247.78,25.822),(2000,60,139,18.12),(5600,100,271,34.68),(10000,17,2100,150),(15000,25,3000,225),(7500,85,1300,110),(5860,17,1436.1,138),(4000,110,271.4,30.13)]
b,r2,se=ols([[1,lg(p),lg(h)] for p,h,_,_ in T],[lg(c*1000) for _,_,c,_ in T]); print('hydro cost $ =',10**b[0],'hp^',b[1],'headft^',b[2],r2,se)
print('annual/capital',sorted(round(a/c,3) for _,_,c,a in T),st.median(a/c for _,_,c,a in T)); print('$/hp',sorted(round(c*1000/p) for p,_,c,_ in T))
b,r2,se=ols([[1,c] for _,_,c,_ in T],[a for *_,a in T]); print('annual=',b,r2)
out=json.load(open('out.json')); F=.0283168
rs=[]
for o in out:
    p=sorted((float(x['properties']['value']) for x in json.load(open(f"data/{o['s']}.pk"))['features'] if x['properties'].get('value') and x['properties'].get('parameter_code','00060')=='00060'),reverse=True)
    n=len(p)
    if n>=50:
        k=(n+1)/50; i=int(k)-1; q50=p[max(i,0)]*F; rs.append((o['q'],q50/o['Q2'],o['n']))
for lo,hi in((0,50),(50,300),(300,700),(700,9e9)):
    v=[r[1] for r in rs if lo<=r[0]<hi]; print('Q50/Q2',lo,hi,len(v),round(st.median(v),2),round(min(v),2),round(max(v),2))
# mean-width rule test on independent rivers
for n,A,Q in(('Severn',11420,61),('Thames',12935,66),('Garonne',56000,650),('Po',74000,1540),('Ebro',80093,426)):
    print(n,'runoff',round(Q/A*31557.6),'W mean',round(8.41*Q**.546),'0.55rootA',round(.55*A**.5),'1.2',round(1.2*A**.5),'Miller',round(13.4*Q**.46),'d',round(.211*Q**.394,2),'Q2',round(.077*A**.597*(Q/A*31557.6)**.685))
for R in(20,50,100,200,400,800,1600): print(R,[round(8.41*(A*R/31557.6)**.546) for A in(400,2000,10000,40000,80000)], 'coef at 10^4',round(8.41*(1e4*R/31557.6)**.546/100,2))
