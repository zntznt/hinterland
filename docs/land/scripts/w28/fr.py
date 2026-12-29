import math,statistics as st
# (route, low s, high s, nautical miles approx)
A=[('Tyne-London',3,5.625,320),('Wales-Cronstadt',3.75,7.75,1550),('Wales-Canaries',8.75,12,1550),('Wales-Barcelona',7.875,14,1550),('Wales-Genoa',6.5,13.75,1950),('Wales-Venice',7.75,16,2650),('Wales-Alexandria',7,13.75,2950),('Wales-Port Said',7.25,13.75,3050),('Wales-Constantinople',6.875,14,3000),('Wales-Rio',15,24.5,5000),('Wales-Cape Town',14.5,18,5950),('Wales-Bombay',9.25,15.5,6100),('Wales-River Plate',14.5,24.5,6150),('Wales-Colombo',9.875,16.5,6600),('Wales-Hong Kong',12,22.5,9500),
('Bilbao-Middlesbrough',4.625,7.75,950),('US Gulf-UK',13,24,4800),('Odessa-UK',9.5,27,3400),('Bombay-UK',20,29.5,6200),('Plate-UK',16,33,6300),('Burma-UK',27.5,35,7900),('Saigon-UK',31,43.25,8900),('Australia-UK',28.75,43.25,11500),('Nitrate coast-UK',22.5,37.5,9900),('NY-Liverpool avg',11.3,11.3,3050)]
def ols(P):
    x=[p[0] for p in P];y=[p[1] for p in P];mx,my=st.mean(x),st.mean(y);b=sum((i-mx)*(j-my) for i,j in P)/sum((i-mx)**2 for i in x);a=my-b*mx
    return a,b,1-sum((j-a-b*i)**2 for i,j in P)/sum((j-my)**2 for j in y)
f=.05*4.8665/1.01605
for nm,s in(('all',A),('outward coal',A[:15]),('homeward',A[15:])):
    P=[(d*1.852/1000,(l+h)/2*f) for _,l,h,d in s]
    a,b,r=ols(P);print(nm,'USD/t = %.2f + %.3f per 1000 km r2 %.2f'%(a,b,r), 'loglog',[round(v,2) for v in ols([(math.log(x),math.log(y)) for x,y in P])])
