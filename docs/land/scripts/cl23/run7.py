import numpy as np
from model import *
x,y,h=terrain(44.4,-122.5,160,128,4.)
b=(slice(26,102),slice(20,140))  # 304 x 480 km
for n in ('or','ws','nz'):
    F=forcing(f'd/g_{n}.json');P,_=climate(h,4.,F,1000.,Nm=.005,nq=4,ns=8);A=P.sum(0)[b];L=h[b]>5
    a=A[L];print(n,'sea',F['n30'].sum().round(),'sheet mean land',a.mean().round(),'p10/50/90',np.percentile(a,[10,50,90]).round(),'share<250',(a<250).mean().round(2),'<500',(a<500).mean().round(2),'>2000',(a>2000).mean().round(2),'peak/mean month',(P[:,26:102,20:140][:,L].mean(1).max()/a.mean()*12).round(1), 'driest',P[:,26:102,20:140][:,L].mean(1).min().round())
