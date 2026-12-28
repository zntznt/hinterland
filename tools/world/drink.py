# Fresh water and what lies under the ground. usage: drink.py <land dir> <out.png>
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1]+'/';H,W=1500,2400;F=lambda n:np.nan_to_num(np.fromfile(D+n+'.f32','<f4').reshape(H,W).astype(float))
h,sea,lake,brine,reach,strong,buried,low,flow,spring=[F(n) for n in 'h sea lake brine reach strong buried low flow spring'.split()]
land=(sea<.5)&(lake<=0);gy,gx=np.gradient(np.maximum(h,0),201);s=np.clip(1+.9*(gx+gy)/np.sqrt(1+gx*gx+gy*gy),.55,1.25)[...,None];f=lambda z:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',z)
R=[('River, lake or spring within 1 km',(104,168,186)),('Well a hand pump can lift from, under 10 m',(150,196,130)),('Deep dug well, 10 to 100 m',(236,208,130)),('Only a drilled well with an engine',(206,132,84)),('Salt',(238,226,232))]
# m2 a day: how much water the beds pass, whatever the depth
Q=[(3,(226,222,214),'Almost none'),(15,(206,214,220),'Little'),(60,(158,190,212),'Fair'),(200,(98,150,190),'Good'),(1e9,(44,96,150),'Very good')]
def base(): a=np.zeros((H,W,3));a[:]=(214,228,236);return a
A=base();r=reach.astype(int);share=[]
for k,(n,c) in enumerate(R,1): q=land&(r==k);A[q]=c;share.append(100*q.sum()/land.sum())
A[land&(r==0)]=R[0][1]
B=base();lo=-1;share2=[]
for t,c,_ in Q: q=land&(strong>lo)&(strong<=t);B[q]=c;lo=t;share2.append(100*q.sum()/land.sum())
yy,xx=np.mgrid[0:H,0:W];hid=land&(buried>=0);B[hid&((xx+yy)%22<4)]=(120,70,120)
def pic(a): a[land]=(a*s)[land];a[lake>0]=(120,180,206);a[(lake>0)&(brine>.5)]=(226,206,216);return Image.fromarray(a.clip(0,255).astype('u1'))
A,B=pic(A),pic(B);px=483.2e3/W
for im in (A,B):
    d=ImageDraw.Draw(im)
    for l in json.load(open(D+'meta.json'))['rivers']:
        for (x,y,w),(X,Y,_) in zip(l,l[1:]):
            i,j=int(np.clip(Y/px,0,H-1)),int(np.clip(X/px,0,W-1))
            if w<6: continue
            j0,j1,i0,i1=max(0,j-3),j+4,max(0,i-3),i+4;live=low[i0:i1,j0:j1].max()>.02*max(.05,flow[i0:i1,j0:j1].max())
            d.line([x/px,y/px,X/px,Y/px],fill=(24,82,140) if live else (150,84,40),width=max(2,min(9,int(w/14)+2)))
d=ImageDraw.Draw(B);cells=spring*(land)
for i in range(0,H,30):
    for j in range(0,W,30):
        q=cells[i:i+30,j:j+30];v=q.max()
        if v>.035: a,b=np.unravel_index(q.argmax(),q.shape);y,x=i+a,j+b;d.ellipse([x-6,y-6,x+6,y+6],fill=(255,255,255),outline=(24,82,140),width=3)
im=Image.new('RGB',(W*2+40,H+660),'white');im.paste(A,(0,0));im.paste(B,(W+40,0));d=ImageDraw.Draw(im)
def key(x,title,rows,note):
    y=H+50;d.text((x,y),title,fill='black',font=f(64));y+=80;d.text((x,y),note,fill=(70,70,70),font=f(38));y+=80
    for t,c in rows:
        if c=='hatch':
            d.rectangle([x,y,x+70,y+44],fill=(206,214,220),outline=(90,90,90))
            for q in range(4,70,18): d.line([x+q,y+44,x+q+16,y],fill=(120,70,120),width=4)
        elif c=='spring': d.ellipse([x+23,y+10,x+47,y+34],fill='white',outline=(24,82,140),width=5)
        elif isinstance(c,list): d.line([x,y+22,x+70,y+22],fill=tuple(c),width=9)
        else: d.rectangle([x,y,x+70,y+44],fill=c,outline=(90,90,90))
        d.text((x+95,y),t,fill='black',font=f(42));y+=62
pc=lambda p:f'{p:.0f}%' if p>=1 else 'under 1%'
key(60,'How people would get drinking water all year',[(f'{n}, {pc(p)}',c) for (n,c),p in zip(R,share) if p>=.1]+[('River that keeps flowing all year',[24,82,140]),('River that all but dries up',[150,84,40])],'Everyday water, no pipes. Rivers narrower than 6 m are not drawn.')
key(W+100,'Aquifers: how much water the ground can give',[(f'{n}, {pc(p)}',c) for (_,c,n),p in zip(Q,share2)]+[('Good water rock hidden under tight rock','hatch'),('Big spring','spring')],'All beds down to 500 m, however deep the water lies.')
im.save(sys.argv[2]);print(D.split('/')[-2],', '.join(f'{n} {p:.0f}%' for (n,_),p in zip(R,share)))
