import math
# British steam stations 1911: kW, fuel c, total c, LF
T=[(250,1.26,2.86,.132),(500,1.12,2.36,.133),(750,.86,1.90,.154),(1000,.80,1.78,.168),(1500,.84,1.62,.169),(2000,.74,1.56,.177),(3000,.66,1.38,.174),(4000,.80,1.54,.188),(5000,.68,1.38,.187),(7000,.79,1.46,.179),(10000,.52,1.12,.226),(20000,.60,1.20,.196),(50000,.46,.92,.2056)]
def fit(ix):
    xs=[math.log(t[0]) for t in T];ys=[math.log(t[ix]*(t[3]/.2)**.25) for t in T]
    mx=sum(xs)/len(xs);my=sum(ys)/len(ys)
    b=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs);a=my-b*mx
    r2=1-sum((y-a-b*x)**2 for x,y in zip(xs,ys))/sum((y-my)**2 for y in ys)
    return math.exp(a),b,r2
F=fit(1);O=fit(2);print("fuel",F,"total",O)
def opex(K,l): return O[0]*K**O[1]*(l/.2)**-.25
def cap(K): return 100 if K<5000 else 75
def gen(K,l,i=.105): return opex(K,l)+100*i*cap(K)/(8760*l)
for K in(29,115,500,2000,10000,50000):print(K,[round(gen(K,l),2) for l in(.2,.35,.5,.9)])
Lline=1902.5/1.609; print("line/km",Lline, "steel",4590/1.609)
lf_t=.2
def breakeven(E,l,cen,a=.12,sub=20,line=Lline):
    K=E/(8760*l); own=gen(K,l); 
    ann=E*(own-cen*1.1)/100 - a*sub*K
    return K,own,ann,ann/(a*line)
for l2,Kc,lc in((.2,10000,.35),):
    cen=gen(Kc,lc);print("central",cen)
    for pop in(500,1000,2600,5000,10000,15000,25000):
        for h in(40,85):
            K,own,ann,d=breakeven(pop*h,.2,cen);print(pop,h,"kW%.0f own%.2f saving$%.0f d%.1fkm"%(K,own,ann,d))
    for K in(500,2000):
        E=K*8760*.3;print("mine",K,[round(x,2) for x in breakeven(E,.3,cen)])
# coal by rail vs wire
f=.51;print("coal kWh/t",1000/(2.385*.4536),"GWh even wood %.1f steel %.1f"%tuple(x*.12*100/(f/(1000/(2.385*.4536)))/1e6 for x in(Lline,4590/1.609)))
for wh in(35,40):
    kg=1000/wh; 
    for nm,r in(("rail",.51),("wagon",15.8)):
        c=2*r*kg/1000;print(nm,wh,"c/kWh-km",round(c,4),"even kWh/yr",round(Lline*12/c))
print("eff IRT",3412/(2.385*14000),"gas",12500*540/(2240*14000))
print("loss %/km per kV", 27.7/1.609*math.sqrt(3)/.8/1000*100)
print("engine c/kWh",[(hp,round(100*c/3080/.746,2)) for hp,c in((10,174.7),(20,130),(40,105.6),(80,84.1))])
print("light parity", 8*.000039/.000094, 8*.000039/.000075, "UK kWh/head",255/9.24)
