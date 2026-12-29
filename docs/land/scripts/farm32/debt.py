import random
def gini(a):
    a=sorted(a);n=len(a);s=sum(a);return 2*sum((i+1)*x for i,x in enumerate(a))/(n*s)-(n+1)/n
def run(m,r,cv,band,mort=1,years=40,n=1000,seed=1,rho=0.5,i=.05,rent=.4,need_on=1):
    R=random.Random(seed);land=[1.0]*n;cash=[0.0]*n;need=1/m   # mean crop on equal farm =1, need = 1/m
    price=rent/i                                               # land price in years of mean crop
    for t in range(years):
        z=R.gauss(0,1)
        for k in range(n):
            e=(rho**.5)*z+((1-rho)**.5)*R.gauss(0,1);y=land[k]*max(0,1+cv*e)
            lab=min(1,land[k])                                  # family feeds itself; land over 1 share is let at rent
            own=min(land[k],1)*max(0,1+cv*e)+max(0,land[k]-1)*rent
            wage=max(0,1-land[k])*(1-rent)*max(0,1+cv*z*rho**.5) # landless family crops half: keeps (1-rent)
            d=own+wage-need
            d=d*(1-band) if d>0 else d*(1+band)
            cash[k]=cash[k]*(1+(r if cash[k]<0 else i))+d
        order=sorted(range(n),key=lambda k:-cash[k]);j=0
        for k in range(n):
            if cash[k]<0 and -cash[k]>.5*land[k]*price and land[k]>0:     # lender stops at half of value: forced sale
                q=min(land[k],-cash[k]/price)
                while j<n and cash[order[j]]<=0.05: j+=1
                if j<n:
                    b=order[j];q=min(q,cash[b]/price);land[b]+=q;cash[b]-=q*price;land[k]-=q;cash[k]+=q*price
                    j+=1
    return gini(land),sum(x<.5 for x in land)/n,sum(c<0 for c in cash)/n
for m in (1.0,1.1,1.25,1.5,2):
  for r in (.05,.15,.40):
    a=[run(m,r,.33,.1,seed=s) for s in range(4)]
    print(m,r,*[round(sum(x[q] for x in a)/4,2) for q in range(3)], '| cv .25',*[round(x,2) for x in run(m,r,.25,.1)], '| band .3',*[round(x,2) for x in run(m,r,.33,.3)])
print('AVG')
for m in (1.1,1.25,1.5,2):
  for r,b in ((.05,.1),(.4,.1),(.05,.3),(.4,.3)):
    a=[run(m,r,.33,b,seed=s) for s in range(8)]
    print(m,r,b,*[round(sum(x[q] for x in a)/8,2) for q in range(3)])
