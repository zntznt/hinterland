import csv,math,statistics as st
f=lambda x:float(x) if x not in(None,'','-9') else None
gdp={}
for r in csv.DictReader(open('../dl/o/gdp-per-capita-maddison.csv')):
    if r['GDP per capita'] and 1905<=int(r['Year'])<=1914: gdp.setdefault(r['Entity'],{})[int(r['Year'])]=float(r['GDP per capita'])
g=lambda c:(lambda d:d[min(d,key=lambda y:abs(y-1912))] if d else None)(gdp.get(c))
N={'USA':'United States','UKG':'United Kingdom','GMY':'Germany','FRN':'France','BEL':'Belgium','NTH':'Netherlands','SWD':'Sweden','NOR':'Norway','DEN':'Denmark','ITA':'Italy','SPN':'Spain','POR':'Portugal','SWZ':'Switzerland','RUS':'Russia','JPN':'Japan','CHN':'China','ARG':'Argentina','CHL':'Chile','BRA':'Brazil','MEX':'Mexico','COL':'Colombia','URU':'Uruguay','PER':'Peru','VEN':'Venezuela','GRC':'Greece','ROM':'Romania','BUL':'Bulgaria','TUR':'Turkey','CUB':'Cuba','AUH':'Austria','THI':'Thailand','IRN':'Iran','SRB':'Serbia','YUG':'Serbia'}
def ols(P):
    x=[math.log(a) for a,b in P];y=[math.log(b) for a,b in P];mx,my=st.mean(x),st.mean(y)
    b=sum((i-mx)*(j-my) for i,j in zip(x,y))/sum((i-mx)**2 for i in x);a=my-b*mx
    r=[j-a-b*i for i,j in zip(x,y)];return a,b,1-sum(i*i for i in r)/sum((j-my)**2 for j in y),(sum(i*i for i in r)/(len(P)-2))**.5,len(P)
P=[];Q=[]
for r in csv.DictReader(open('nmc/NMC_5_0.csv')):
    if r['year']!='1912': continue
    p,e,s,u=f(r['tpop']),f(r['pec']),f(r['irst']),f(r['upop'])
    c=N.get(r['stateabb']);G=g(c) if c else None
    if p: print(r['stateabb'],'pop',p,'tce/cap',round(e/p,3) if e else e,'kg steel/cap',round(1000*s/p,1) if s else s,'urb100k',round(u/p,3) if u else u,'gdp',G)
    if G and e and p and e/p>.001: P.append((G,e/p))
    if G and s and p: Q.append((G,1000*s/p))
print('energy',ols(P));print('steel',ols(Q))
C=list(csv.DictReader(open('chat.csv')))
V=['railline','telephone','vehicle_car','vehicle_com','telegram','mail','elecprod','railtkm','ship_steam','ship_sail','newspaper','fert_total','ag_tractor','spindle_ring','radio','shipton_steam','shipton_sail','steel_acidbess']
import collections
for v in V:
    P=[]
    print('==',v)
    o=[]
    for c in sorted({r['country_name'] for r in C}):
        z=[(abs(int(r['year'])-1912),r) for r in C if r['country_name']==c and r[v] and 1908<=int(r['year'])<=1914 and f(r['xlpopulation'])]
        if not z: continue
        r=min(z,key=lambda t:t[0])[1];val=f(r[v])/f(r['xlpopulation'])
        G=g(c) or g({'Russian Federation':'Russia'}.get(c,c)); o.append((val,c,r['year'],G))
        if G and val>0:P.append((G,val))
    o.sort(reverse=True); print(len(o),[(round(a,5),b,y) for a,b,y,_ in o[:12]],'...',[(float('%.3g'%a),b) for a,b,y,_ in o[len(o)//2:len(o)//2+4]],'low',[(float('%.3g'%a),b) for a,b,y,_ in o[-4:]])
    if len(P)>6: print('  fit ln a,b,r2,se,n',[round(i,3) for i in ols(P)])
