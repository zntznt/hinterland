KM=1/247.105
def st(n,V,farm_ac,workers,area_km2,land_ac,impl,hours):
    ha=farm_ac/2.471; fk=ha/100
    lab=workers*528
    print(f"{n}: V {V/1e6:.0f}M  $/km2 farm {V/fk:.0f} $/km2 state {V/area_km2:.0f}  V/worker {V/workers:.0f}  share@528 {lab/V:.2f}  workers/km2 state real {workers/area_km2:.2f} pred0.6 {0.6*V/528/area_km2:.2f}  residual $/ha {(V-lab-.15*impl)/ha:.1f}  land $/ha {land_ac*2.471:.0f} x5% {land_ac*2.471*.05:.1f}  hours/worker {hours/workers:.0f} hours/ha {hours/ha:.0f} ha/worker {ha/workers:.1f}")
# V = crops - (feed grown - feed sold) + animals sold and killed + dairy + poultry - feed bought - fertiliser ($M)
iowaV=314.67-((167.62+49.05+5.32+59.36)-57.03)+218.22+31.2+19.24+13.91-18.58-.11
ksV=214.86-((80.75+9.72+1.08+3.05+32.03)-22.91)+137.92+13.09+13.86+9.38-17.82-.08
msV=147.32-((26.03+.82+3.36)-.94)+12.27+6.03+3.66+4.8-3.98-2.70
iH=(9.229*35.2+4.655*15.7+5.046*11.9+.527*15.2+.571*16.9+.170*76+1.407*146)*1e6
kH=(8.109*35.2+5.974*15.2+.933*15.7+3.958*11.9+.388*18.2+.079*76+.736*146)*1e6
mH=(3.400*116+2.173*35.2+.097*15.7+.230*11.9+.064*132)*1e6
st('Iowa',iowaV*1e6,33930688,354499,35575040*.00404686,82.58,95.48e6,iH)
st('Kansas',ksV*1e6,43384799,274246,52335360*.00404686,35.45,48.31e6,kH)
st('Miss',msV*1e6,18557533,437863+241416,29671680*.00404686,18.01,16.905e6,mH)
print('US hours/worker',22.5e9/12.659e6)
# crop margins per acre: value - hours*w
for w in (.18,.10,.05):
  print(w,'Iowa',{k:round(v-h*w,1) for k,(v,h) in dict(corn=(18.16,35.2),oats=(10.54,15.7),hay=(11.76,11.9),wheat=(14.62,15.2),barley=(9.31,16.9)).items()},'KS',{k:round(v-h*w,1) for k,(v,h) in dict(corn=(9.96,35.2),wheat=(12.4,15.2),hay=(8.09,11.9),oats=(10.41,15.7)).items()},'MS',{k:round(v-h*w,1) for k,(v,h) in dict(cotton=(24.45+13.2/3.4,116),corn=(11.98,35.2),oats=(8.48,15.7),hay=(14.64,11.9)).items()})
print('cotton=corn at wage',(24.45+13.2/3.4-11.98)/(116-35.2))
# nitrogen
pN=48/.155/1000
for carry,i in((0,0),(10,.06)): print('threshold farm price $/t',((48+carry)*(1+i)/155)/11.7*1000)
print('US wheat $/t',{y:round(b/60*2204.6*.01) for y,b in dict(a1890s=65.3,a1909=95.45).items()})
# hand v machine
for w96 in (.06,.10): M=.72-2.967*w96; print('M',M,'breakeven c/h',100*M/(64.25-2.967))
print('hours/ha', {k:round(v*2.471) for k,v in dict(corn=35.2,oats=15.7,barley=16.9,wheat=15.2,rice=55,hay=11.9,potato=76,beet=128,cotton=116,tobacco=356,wheat_hand=64.25).items()})
bu=dict(corn=(135,25.4),oats=(53,14.515),barley=(78,21.77),wheat=(106,27.216),rice=(154,20.41),potato=(76,27.216))
print('hours/t',{k:round(h/(100*m)*1000) for k,(h,m) in bu.items()},'beet',round(12.1/.907),'hay',round(10.3/.907),'lint cotton',round(116/200.6*2204.6),'milk/t',round(3.8*22.046),'pork live',round(3.6*22.046))
