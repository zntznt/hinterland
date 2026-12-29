import csv,json,math,statistics as st
rows=json.load(open('sheet1.xml.json'));h={int(k):v for k,v in rows[0].items()}
D=[{h[int(k)]:v for k,v in r.items()} for r in rows[1:]]
f=lambda x:float(x) if x not in(None,'') else None
print('JST 1910-13: country, stir, ltrate, bill')
for c in sorted({d['country'] for d in D}):
    q=[d for d in D if d['country']==c and 1910<=int(float(d['year']))<=1913]
    o=[]
    for k in('stir','ltrate'):
        v=[f(d.get(k)) for d in q if f(d.get(k)) is not None]; o.append(round(st.mean(v),2) if v else None)
    r=[]
    for k in('bond_tr','eq_tr','housing_rent_yd'):
        v=[f(d.get(k)) for d in D if d['country']==c and 1870<=int(float(d['year']))<=1913 and f(d.get(k)) is not None]; r.append((round(100*st.mean(v),1),round(100*st.pstdev(v),1),len(v)) if v else None)
    e=[f(d.get('eq_dp')) for d in q if f(d.get('eq_dp')) is not None]
    print(c,o,r,'dp',round(100*st.mean(e),1) if e else None)
gdp={}
for r in csv.DictReader(open('../dl/o/gdp-per-capita-maddison.csv')):
    if r['Year'] in('1910','1911','1912','1913') and r['GDP per capita']: gdp.setdefault(r['Code'],{})[int(r['Year'])]=float(r['GDP per capita'])
nm=list(csv.DictReader(open('nmc/NMC_5_0.csv')));print(nm[0].keys())
