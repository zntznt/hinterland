import csv,math,statistics as st
g=[(r['Entity'],r['Code'],float(r['GDP per capita'])) for r in csv.DictReader(open('../dl/o/gdp-per-capita-maddison.csv')) if r['Year']=='1913' and r['GDP per capita']]
h=[x for x in g if len(x[1])==3];x=[math.log(a[2]) for a in h];print(len(g),len(h),st.mean(x),st.pstdev(x),math.exp(st.median(x)),[a[0] for a in g if len(a[1])!=3][:12])
# 1901 budget: midpoints
M=[250,350,450,550,650,750,850,950,1050,1150];F=[47.33,48.09,46.88,46.16,43.48,41.44,41.37,39.90,38.79,37.68];C=[8.66,10.02,11.39,11.96,12.88,13.50,13.57,14.35,15.06,14.89];R=[18.02,18.69,18.57,18.43,18.48,18.17,17.07,17.58,17.53,16.59];U=[6.09+1.13,5.97+1.14,5.54+1.12,5.09+1.12,4.65+1.12,4.14+1.12,3.87+1.10,3.85+1.11,3.77+1.16,3.63+1.08];S=[18.77,16.09,16.5,17.22,19.39,21.63,23.02,23.21,23.69,26.13]
def ols(X,Y):
    mx,my=st.mean(X),st.mean(Y);b=sum((i-mx)*(j-my) for i,j in zip(X,Y))/sum((i-mx)**2 for i in X);a=my-b*mx
    return round(a,3),round(b,3),round(1-sum((j-a-b*i)**2 for i,j in zip(X,Y))/sum((j-my)**2 for j in Y),3)
L=[math.log(m) for m in M]
for n,v in(('food',F),('clothing',C),('rent',R),('fuel+light',U),('sundries',S)):
    a,b,r=ols(L,v);print(n,a,b,r,'elasticity at mean',round(1+b/st.mean(v),2))
