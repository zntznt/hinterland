from fit import *
le=load('le.csv',True)
tot={}
for k in['SWE','DNK','NOR','NLD','BEL','FRA','GBR','ITA','CHE','FIN','ISL']:
    s=le.get(k,{});ys=[y for y in s if 1845<=y<=1913 and all(y+d in s for d in range(-5,6) if y+d<=1913)]
    dev=[]
    for y in ys:
        w=sorted(s[z] for z in range(y-5,y+6) if z in s);med=w[len(w)//2]
        dev.append((med/s[y]-1,y))   # ~ relative rise in death rate (stationary)
    n=len(dev)
    if n<20: print(k,'short',n);continue
    for a,b in((1845,1879),(1880,1913)):
        d=[x for x in dev if a<=x[1]<=b]
        if len(d)<15: continue
        print(k,a,b,'n',len(d),'>10%%: %d  >20%%: %d  >40%%: %d'%tuple(sum(1 for x in d if x[0]>t) for t in(.1,.2,.4)),'worst',[(round(x,2),y) for x,y in sorted(d)[-3:]])
        t=tot.setdefault(a,[0,0,0,0]);t[0]+=len(d)
        for i,q in enumerate((.1,.2,.4)): t[i+1]+=sum(1 for x in d if x[0]>q)
print(tot)
D=[138,149,187,214,307,435,662,1281,1803,2437,3299,5329,4295,5722,19584];m=[12.70,13.45,14.48,15.41,16.47,17.35,18.55,19.39,20.43,21.47,22.5,23.41,24.51,26.22,33]
print('farr corrected fit',ols([[math.log(x)] for x in D],[math.log(x) for x in m]), math.exp(ols([[math.log(x)] for x in D],[math.log(x) for x in m])[0][0]))
