import math
def rho(z): return (1-2.25577e-5*z)**4.2559
# airship lane
ship,shed=130900,119000
def lane(D,kmday=500,days=258,i=.05,wage=.90,men=100,loss_per_flight=1/1531,fuel=1.5,pf=.062,h2=1.5*.026,crew=9,cw=1.38,sheds=2,fly='party'):
  km=min(kmday*days,1e9); fl=km/D
  a=dict(ship_int=ship*i,shed_int=shed*i*sheds,crew=2*crew*cw*365,party=men*wage*days*sheds,loss=fl*ship*loss_per_flight,fuel=km*fuel*pf,gas=km*h2)
  t=sum(a.values()); return km,t,{k:round(v/km,3) for k,v in a.items()},t/km
for D in(109,150,300,450):
  km,t,b,c=lane(D);print(D,km,round(t),b,'$/km',round(c,2),'tkm@4.3',round(c/4.3,3),'pkm20',round(c/20,3))
km,t,b,c=lane(300,loss_per_flight=1/1531*(1-3/11),h2=0);print('lumen',round(c,3),b)
km,t,b,c=lane(300,loss_per_flight=1/1531*(1-3/11),h2=0,men=8);print('lumen+mast 8 men',round(c,3),b)
# DELAG ledger
yr=6.86; i=.05
cost=dict(int_=131*i*yr,loss=4*130.9,shed=119*i*yr,crew=9*1.38*365*yr/1000,party=100*.9*1588/2/1000,fuel=172535*1.5*.062/1000,gas=172535*.039/1000)
print(cost,sum(cost.values()),'rev',10197*150*.238/1000,10197*200*.238/1000)
c1=sum(cost.values())-3*130.9; print('one loss only',c1,c1/172.535,'$/km; full',sum(cost.values())/172.535,'fare per km',150*.238/109,200*.238/109)
# height
G=18700*1.1/1000; print('gross',G)
for V,label,use0 in((18700,'LZ11',6.5),):
  for z in(300,1000,1500,2000,2500,3000):
    u=use0-G*(1-rho(z)/rho(300)); print(z,round(rho(z),3),'useful',round(u,2),'payload after 1.35 fuel .68 crew',round(u-1.35-.68,2))
# energy of lift
print('RT/M Wh/kg',287.05*288.15/3600, 'per ship kWh',287.05*288.15/3600*G*1000/1000/1.0,' canister kg/kg',287.05*288.15/3600/37)
# propulsion
P=330*(61/72)**3; print('cruise kW',P,'kWh/km',P/61,'battery kg/km',P/61/.037, 'range on 4.3+1.35 t', 5650/(P/61/.037),'petrol eff',P/61/(1.5*12))
# side wind slide
for mu in(.3,.5):
  v=math.sqrt(mu*G*1000*9.81*(1)/(0.5*1.225*148*14*1.0)); print('slide',mu,v)
# wind
v=17
for w in(5,8,10): print(w,'round trip head/tail',1/(1-(w/v)**2),'cross',1/math.sqrt(1-(w/v)**2))
# aeroplane
km=606000*1.609; print('uk km',km,'deaths4-9',km/4,km/9, 'per machine (137)',km/137)
for price in(2190,2920):
  print('cap/km',price*(52/113+.05)/(km/137), 'fuel/km',45*.24/85, 45*.24/85/.715*.0446)
print('Holt Thomas $/km',(4+8/12)/20*4.8665/1.609,'per tkm at 1000 lb',(4+8/12)/20*4.8665/1.609/.4536)
# truck vs horse  US
wL=.73*1.5/ .15/10 # placeholder
def truck(d,L,stand,run,v,t): return (stand/10*(2*d/v+t*L)+run*2*d)/L
E=.907
print('US 2ton: stand/day',6671.04/1200,'run c/km',2998.61/48000/1.609*100,'horse 1t/day',12071/3000,'horse 5 t team w helper',19418/2400, '3t stand',9966.15/1200,'run',4920/48000/1.609*100)
for d in(.5,1,2,3,5,8,12,16,20,30):
  h=(4.02/10*(2*d/4.8+.7*.907))/.907; h2=truck(d,.907,4.02,0,4.8,.7)
  m=truck(d,1.814,5.56,.0388,16,.7); print(d,'horse',round(h2,2),'lorry',round(m,2))
# threshold tonnage
sa=(780+1193+234+720)/4; dr=3.12
print('standing no driver per yr',sa)
hv=.402*2/4.8/.907; mv=(.312*2/16+.0388*2)/1.814; print('horse var',hv,'lorry var',mv,'threshold tkm',sa/(hv-mv))
# road physics
for gross,name in((7,'3t lorry'),):
  F=gross*1000*9.81*.02; print('MJ/km',F/1000,'fuel MJ',.353*32)
# tractor
print('per ha',1.05*2.471,1.63*2.471,'fixed',283+84*0.5)
