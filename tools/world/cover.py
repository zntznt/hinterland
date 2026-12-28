# What grows where, and how much grain water allows. usage: cover.py <land dir> <painted.png> <out.png>
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1]+'/';H,W=1500,2400;F=lambda n:np.nan_to_num(np.fromfile(D+n+'.f32','<f4').reshape(H,W).astype(float))
h,sea,lake,marsh,brine,firn,warm,cold,deep,tree,grow,wheat,maize=[F(n) for n in 'h sea lake marsh brine firn warm cold deep tree grow wheat maize'.split()]
land=(sea<.5)&(lake<=0);gy,gx=np.gradient(np.maximum(h,0),201);s=np.clip(1+.9*(gx+gy)/np.sqrt(1+gx*gx+gy*gy),.55,1.25)[...,None]
K=[('Lasting snow',(240,244,250),firn>0),('Marsh',(120,190,185),marsh>.5),('Salt flat',(238,226,214),brine>.5),('Bare rock, thin soil',(170,160,152),deep<.15),('Too cold for trees',(196,190,150),warm<6),
('Desert and scrub',(236,208,150),grow<4),('Grassland',(222,214,120),tree<.35),('Open woodland',(172,196,96),tree<.85),('Evergreen forest of warm winters',(30,120,70),cold>15.5),('Broadleaf forest, mild winters',(74,152,72),cold>3),('Mixed forest, cold winters',(66,124,110),cold>-5),('Northern conifers',(52,92,112),cold>-99)]
def base():
    a=np.zeros((H,W,3));a[:]=(196,218,230);return a
A=base();done=~land;share=[];kind=np.zeros((H,W),'u1')
for k,(n,c,m) in enumerate(K,1): q=m&~done;A[q]=c;kind[q]=k;done|=q;share.append(100*q.sum()/land.sum())
A[land]=(A*s)[land];A[lake>0]=(150,196,214)
g=np.maximum(wheat,maize);R=[(0.05,(226,222,214),'None'),(1,(250,236,196),'Under 1'),(2,(242,212,130),'1 to 2'),(3,(226,176,74),'2 to 3'),(4.5,(190,126,42),'3 to 4.5'),(99,(128,76,30),'Over 4.5')];B=base();lo=-1
for t,c,_ in R: B[land&(g>lo)&(g<=t)]=c;lo=t
B[land]=(B*s)[land];B[lake>0]=(150,196,214)
f=lambda z:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',z)
im=Image.new('RGB',(W*2+40,H*2+40),'white');im.paste(Image.open(sys.argv[2]).convert('RGB'),(0,0));im.paste(Image.fromarray(A.clip(0,255).astype('u1')),(W+40,0));im.paste(Image.fromarray(B.clip(0,255).astype('u1')),(0,H+40))
d=ImageDraw.Draw(im);x,y=W+120,H+100;d.text((x,y),'What would grow here, before people',fill='black',font=f(64));y+=100
for (n,c,_),p in zip(K,share):
    if p>=.1: d.rectangle([x,y,x+70,y+44],fill=c,outline=(90,90,90));d.text((x+95,y),f'{n}, {p:.0f}%' if p>=1 else f'{n}, under 1%',fill='black',font=f(42));y+=62
y+=50;d.text((x,y),'Most grain that water allows, tonnes a hectare',fill='black',font=f(64));y+=80;d.text((x,y),'Wheat or maize, whichever gives more. None where slopes pass 15 degrees. Farms in 1910 got a quarter to a half.',fill=(70,70,70),font=f(38));y+=80
for _,c,n in R: d.rectangle([x,y,x+70,y+44],fill=c,outline=(90,90,90));d.text((x+95,y),n,fill='black',font=f(42));y+=62
kind.tofile(D+'kind.u8');im.save(sys.argv[3]);print(sys.argv[1].split('/')[-1],', '.join(f'{n} {p:.0f}%' for (n,_,_),p in zip(K,share) if p>=1))
