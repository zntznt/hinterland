# worked check: emigration + freight + Engel; and spread curves at 1912
import math
# HW eq: Italy/Ireland/Sweden style. units per thousand per annum
def hw(ag,w,birth,stock,d): return -6.08-4.57*ag-6.86*math.log(w)+.37*birth+.22*stock/10*1+5.64*d
import csv
C=list(csv.DictReader(open('chat.csv')))
g={}
for r in csv.DictReader(open('../dl/o/gdp-per-capita-maddison.csv')):
    if r['Year'] in('1910','1911','1912','1913') and r['GDP per capita']: g[r['Entity']]=float(r['GDP per capita'])
for n,a,b in(('phones/1000',-13.616,1.883),('cars/1000',-19.099,2.217),('elec kWh/head',-7.722-math.log(1000),2.209),('rail km/1000',-12.3,1.476),('tce/head',-17.94,2.061)):
    print(n,[(c,round(math.exp(a+b*math.log(g[c])),2)) for c in('United States','United Kingdom','Argentina','Italy','Japan','Portugal','India') if c in g])
import statistics as st
x=sorted(math.log(v) for v in g.values());print('GDPpc 1913 n',len(x),'mean ln',st.mean(x),'sd',st.pstdev(x),'median',math.exp(st.median(x)),[round(math.exp(q)) for q in st.quantiles(x,n=10)])
# wages vs gdp
W={'United States':2.41,'United Kingdom':1.04,'Japan':.289,'India':.094}
X=[(math.log(g[c]),math.log(w)) for c,w in W.items()];print([(c,round(g[c])) for c in W])
mx=st.mean(a for a,b in X);my=st.mean(b for a,b in X);b=sum((i-mx)*(j-my) for i,j in X)/sum((i-mx)**2 for i,j in X);print('wage elasticity',b,my-b*mx)
# wheat check
print('wheat NY fob avg FY12,13',(0.94+.97)/2*36.743,'freight',3.6875/240*36.743*4.8665)
