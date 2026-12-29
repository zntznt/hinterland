import math
class np: pass
def lsq(X,Y):
    n=len(X[0]);A=[[sum(r[i]*r[j] for r in X) for j in range(n)]+[sum(r[i]*y for r,y in zip(X,Y))] for i in range(n)]
    for i in range(n):
        p=A[i][i];A[i]=[v/p for v in A[i]]
        for k in range(n):
            if k!=i:
                f=A[k][i];A[k]=[a-f*c for a,c in zip(A[k],A[i])]
    return [A[i][n] for i in range(n)]
def sd(v): m=sum(v)/len(v);return (sum((x-m)**2 for x in v)/len(v))**.5

# (name,kW,kWh,plant$ or None, operating $ (ex fixed)) Illinois 1908 (Pfisterer); $1911-12 Data, Mass.
rows=[("ILC",1385,7.76e6,125000,50862),("ILD",3480,15.2e6,550000,113500),("ILG",1005,4.514e6,234713,7632),
("ILH",396,1.227e6,25000,8920),("ILI",2530,15.3e6,280000,95200),("ILJ",5000,8.427e6,550000,77255),("ILK",1800,5.652e6,190000,55630),
("ILL",2100,2.747e6,210000,38799),("ILM",4000,13.761e6,540000,63993),("ILN",900,1.24e6,90000,20193),("ILO",2000,4.869e6,220000,65455),
("ILP",4000,12.35e6,550000,53000),("ILQ",375,.448405e6,40000,11350),
("MA575",575,656880,None,.02888*656880),("MA725",725,889760,None,.02333*889760),("Hyde",1775,4357648,None,.01154*4357648),
("5000a",5000,6052518,None,.01419*6052518),("5000b",5000,8216267,None,.01202*8216267),("IRT",95000,402084635,None,.0075*402084635)]
st=[r for r in rows if r[0]!="ILG"]
Y=[math.log(r[4]) for r in st];X=[[1,math.log(r[1]),math.log(r[2])] for r in st]
b=lsq(X,Y);e=[y-sum(p*q for p,q in zip(x,b)) for x,y in zip(X,Y)]
print(b,'R2',1-sd(e)**2/sd(Y)**2,'sd',sd(e))
def op(kw,kwh): return math.exp(b[0])*kw**b[1]*kwh**b[2]
for r in st: print(r[0],r[1],round(r[2]/r[1]/8760,2),'c/kWh obs %.2f fit %.2f'%(100*r[4]/r[2],100*op(r[1],r[2])/r[2]), r[3] and round(r[3]/r[1]))
print([(k,round(100*op(k,k*2628)/(k*2628),2)) for k in(100,500,2000,10000,50000)])
