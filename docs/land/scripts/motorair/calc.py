import math
d=1.2602 # 1 penny/mile -> US cents/km (4.8665/240*100/1.609)
print('penny/mile->c/km',4.8665/240*100/1.609344)
d=4.8665/240*100/1.609344
L=[.508,1.016,2.032,3.048,5.08]
rows=dict(driver=[.84,.84,1,1.09,1.6],fuel=[.55,.77,.95,1.25,1.67],oil=[.12,.12,.14,.16,.24],tyre=[.5,.75,1.15,1.5,2.6],rep=[.55,.85,1.03,1.17,1.55],rent=[.12,.15,.25,.4,.5],ins=[.12,.24,.35,.42,.65],dep=[.65,.9,1.06,1.36,1.6],inte=[.15,.25,.33,.47,.64])
mi=[400,400,390,350,300]
for i in range(5):
  t=sum(r[i] for r in rows.values())
  stand=sum(rows[k][i] for k in('driver','rent','ins','inte'))*mi[i]/240*4.8665
  run=sum(rows[k][i] for k in('fuel','oil','tyre','rep','dep'))*d
  print(L[i],'tot d/mi',round(t,2),'c/km',round(t*d,1),'c/tkm oneway',round(2*t*d/L[i],1),'both',round(t*d/L[i],1),'standing $/wk',round(stand,2),'run c/km',round(run,2),'l/km',round(rows['fuel'][i]/10*4.546/1.609,3),'fuelshare',round(rows['fuel'][i]/t,2),'tyre',round(rows['tyre'][i]/t,2))
# linear fits vs load
import statistics as s
def fit(x,y):
  mx,my=s.mean(x),s.mean(y);b=sum((a-mx)*(c-my) for a,c in zip(x,y))/sum((a-mx)**2 for a in x);a0=my-b*mx
  r2=1-sum((c-a0-b*a)**2 for a,c in zip(x,y))/sum((c-my)**2 for c in y);return a0,b,r2
print('stand fit',fit(L,[sum(rows[k][i] for k in('driver','rent','ins','inte'))*mi[i]/240*4.8665 for i in range(5)]))
print('run fit',fit(L,[sum(rows[k][i] for k in('fuel','oil','tyre','rep','dep'))*d for i in range(5)]))
print('fuel fit',fit(L,[rows['fuel'][i]/10*4.546/1.609 for i in range(5)]))
# bus
st=(1.09+.40+.42+.47)*350/(117*7); ru=1.25+.16+1.5+1.17+1.36
cond=1.09*350/(117*7)
print('bus d/mi',st,ru,cond,st+ru+cond,(st+ru+cond)*d*1.609,'c/mi','bare',(st+ru+cond-1.36-.47*350/819))
print('pass per bus mile',676e6/(3000*117*365))
# airship
M=.238
ship=550000*M; shed=500000*M
print(ship,shed)
def sy(a,b): return (b-a)/365.25
from datetime import date as D
end=D(1914,8,1)
yrs={'LZ8':(D(1911,3,30),D(1911,5,16)),'LZ7':(D(1910,6,19),D(1910,6,28)),'LZ10':(D(1911,6,26),D(1912,6,28)),'LZ11':(D(1912,2,19),end),'LZ13':(D(1912,7,30),end),'LZ17':(D(1913,5,3),end)}
tot=0
for k,(a,b) in yrs.items():
  y=(b-a).days/365.25; tot+=y; print(k,round(y,2))
print('shipyears ex LZ6',tot,172535/tot)
for km,lab in((54312/2.45,'LZ11'),(44437/2.0,'LZ13'),(39919/1.25,'LZ17')):print(lab,km)
print('speed',172535/3176,'km/flight',172535/1588,'pax/flight',34028/1588,'paying',10197/1588)
