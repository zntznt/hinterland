from fit import *
gdp,le=load('gdp.csv',True),load('le.csv',True);cbr=load('cbr.csv')
rows=[]
for k in 'SWE NOR DNK FIN NLD BEL FRA GBR DEU CHE ITA ESP PRT AUT HUN IRL USA'.split():
    s=cbr[k];sm=lambda y:st.mean(s[z] for z in range(y-2,y+3))
    base=st.mean(s[y] for y in range(1850,1876));on=None
    for y in range(1852,1935):
        if all(sm(z)<.9*base for z in range(y,min(y+10,1938))): on=y;break
    g=avg(gdp,k,1900,1913);sl=ols([[y] for y in range(on,on+20)],[math.log(s[y]) for y in range(on,on+20)])[0][1] if on else None
    rows.append((k,round(base,1),on,round(100*sl,2) if sl else None,round(s[1910],1),round(g) if g else None))
for r in rows: print(r)
o=[r[2] for r in rows if r[0]!='FRA' and r[2]];print('onset mean sd',st.mean(o),st.stdev(o),sorted(o),'slope med',st.median(r[3] for r in rows if r[3]))
r=[x for x in rows if x[5] and x[2] and x[0]!='FRA'];print('onset on lny',ols([[math.log(x[5])] for x in r],[x[2] for x in r]))
E=[400,500,600,750,950,1150];I=[153,148,142.9,117.9,85.8,89.6]
print('IMR-earn',ols([[math.log(x)] for x in E],[math.log(x) for x in I]))
# natural increase alone Iowa
for a,b in((58,1),): pass
