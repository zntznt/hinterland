import json,math,csv,collections
C=json.load(open('SCRATCH/soil25/clim.json'))
LAT=dict(batumi=41.6,tbilisi=41.7,roth=51.8,topeka=39.05,goodland=39.35,akron=40.16,logan=41.7,jackson=32.3,sar=51.5,wich=37.65,dodge=37.76)
D=[31,28,31,30,31,30,31,31,30,31,30,31];J=[17,47,75,105,135,162,198,228,258,288,318,344]
def ra(lat,j):
    p=math.radians(lat);dr=1+.033*math.cos(2*math.pi*j/365);d=.409*math.sin(2*math.pi*j/365-1.39)
    w=math.acos(max(-1,min(1,-math.tan(p)*math.tan(d))))
    return .408*24*60/math.pi*.082*dr*(w*math.sin(p)*math.sin(d)+math.cos(p)*math.cos(d)*math.sin(w))
def run(k,awc=150,irr=0):
    c=C[k];T=[(a+b)/2 for a,b in zip(c['hi'],c['lo'])]
    E=[max(0,.0023*(t+17.8)*math.sqrt(a-b)*ra(LAT[k],j))*n for t,a,b,j,n in zip(T,c['hi'],c['lo'],J,D)]
    S=awc;A=[0]*12
    for y in range(20):
        for m in range(12):
            P=c['p'][m]; e=min(E[m], P+S*(1-math.exp(-max(0,E[m]-P)/awc)) if E[m]>P else E[m])
            A[m]=e; S=min(awc,max(0,S+P-e))
    P=sum(c['p']);Tm=sum(T)/12
    gdd5=sum(max(0,t-5)*n for t,n in zip(T,D))
    npp=min(3000/(1+math.exp(1.315-.119*Tm)),3000*(1-math.exp(-.000664*P)))
    return dict(T=Tm,Tc=min(T),Tw=max(T),P=P,E=sum(E),A=sum(A),gdd5=gdd5,npp=npp,ET=E,AA=A,TT=T)
if __name__=='__main__':
    for k in C:
        r=run(k); al=r['A']/r['E']; tc=max(0,min(100,.14*r['P']-14.2)) 
        print(f"{k:9} T{r['T']:5.1f} Tc{r['Tc']:5.1f} P{r['P']:5.0f} PET{r['E']:5.0f} P/PET{r['P']/r['E']:5.2f} a{al:5.2f} gdd{r['gdd5']:5.0f} NPP{r['npp']/100:5.1f}t P-PET{r['P']-r['E']:6.0f} surplus{r['P']-r['A']:6.0f}")
    # Broadbalk
    d=collections.defaultdict(list)
    for x in csv.DictReader(open('SCRATCH/soil25/dl/bbk.csv')):
        try:d[x['plot']].append((int(x['year']),float(x['grain']),float(x['straw'])))
        except:pass
    for p in ['P02','P03','P05','P06','P07','P08','P10']:
        v=[q for q in d[p] if 1893<=q[0]<=1912]; a=[q for q in d[p] if 1852<=q[0]<=1912]
        g=sum(q[1] for q in v)/len(v);s=sum(q[2] for q in v)/len(v); ga=sum(q[1] for q in a)/len(a)
        print(p,'1893-1912 grain',round(g,2),'straw',round(s,2),'HI',round(g/(g+s),3),'1852-1912',round(ga,2))
