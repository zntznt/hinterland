# Lays rivers, lakes and the coast line over a painted land. usage: ink.py <land dir> <out.png>
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=sys.argv[1]+'/';m=json.load(open(D+'meta.json'));W,H=m['W'],m['H'];K=2;k=K*W/483200
im=Image.fromarray(np.fromfile(D+'paint.rgb',np.uint8).reshape(H,W,3)).resize((W*K,H*K),Image.BICUBIC)
R=lambda n:np.nan_to_num(np.fromfile(D+n+'.f32',np.float32).reshape(H,W))
def soft(a): return np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((W*K,H*K),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6*K))).astype(float)/255
A=np.asarray(im).astype(float)
def lay(A,mask,c): t=mask[...,None]; return A*(1-t)+np.array(c)*t
def edge(f): return np.clip(1-np.abs(f-.5)*3.2,0,1)
lake=soft((R('lake')>0).astype(float));sea=soft((R('sea')>.5).astype(float))
im=Image.fromarray(A.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im)
def smooth(p):
    p=[p[0]]+[((a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4,b[2]) for a,b,c in zip(p,p[1:],p[2:])]+[p[-1]]
    for _ in range(2):
        q=[p[0]]
        for a,b in zip(p,p[1:]): q+=[tuple(.75*u+.25*v for u,v in zip(a,b)),tuple(.25*u+.75*v for u,v in zip(a,b))]
        p=q+[p[-1]]
    return p
for r in sorted(m['rivers'],key=lambda r:max(q[2] for q in r)):
    if len(r)<4: continue
    p=smooth(r)
    for a,b in zip(p,p[1:]):
        w=b[2]
        if w<8: continue
        t=min(1,(w-8)/30);c=tuple(int(u+(v-u)*t) for u,v in zip((118,164,178),(62,130,172)))
        wd=K*(.55+.5*(w/40)**.75);x,y=b[0]*k,b[1]*k
        d.line([(a[0]*k,a[1]*k),(x,y)],fill=c,width=max(1,round(wd)));
        if wd>2.5: d.ellipse([x-wd/2,y-wd/2,x+wd/2,y+wd/2],fill=c)
A=np.asarray(im).astype(float);A=lay(A,np.clip((lake-.42)*8,0,1),(150,196,214));A=lay(A,.75*edge(lake)*(lake>.05),(62,120,150));A=lay(A,.85*edge(sea),(58,112,146))
Image.fromarray(A.clip(0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS).save(sys.argv[2])
