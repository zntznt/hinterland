# First plain picture of a grown land: height tints, shading, rivers, lakes. usage: draw.py <land dir> [out.png] [scale]
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=sys.argv[1]+'/';m=json.load(open(D+'meta.json'));W,H=m['W'],m['H']
R=lambda n:np.nan_to_num(np.fromfile(D+n+'.f32',np.float32).reshape(H,W));up=lambda A,f=None:A
z=R('h');land=R('sea')<.5;mpp=483200/W
gy,gx=np.gradient(np.maximum(z,0),mpp);ex=6 if m.get('flat') else 4
def shade(az,alt):
    az,alt=np.radians(az),np.radians(alt);l=np.array([np.sin(az)*np.cos(alt),-np.cos(az)*np.cos(alt),np.sin(alt)]);n=np.stack([-gx*ex,-gy*ex,np.ones_like(gx)]);n/=np.sqrt((n**2).sum(0));return np.clip((n*l[:,None,None]).sum(0),0,1)
s=.6*shade(315,42)+.25*shade(270,50)+.15*shade(0,55);s=s/np.median(s[land])
rain=up(R('rain'));dry=np.clip(rain/np.maximum(up(R('thirst')),1),0,1.6)/1.6
def ramp(v,st):
    x=[k for k,_ in st];c=np.array([k for _,k in st],float);return np.stack([np.interp(v,x,c[:,i]) for i in range(3)],-1)
wet=ramp(z,[(0,(150,176,128)),(200,(164,186,134)),(700,(190,196,146)),(1400,(204,190,150)),(2300,(196,176,152)),(3200,(224,218,212)),(4500,(250,250,250))])
arid=ramp(z,[(0,(214,202,160)),(300,(222,204,156)),(900,(216,186,138)),(1600,(200,164,124)),(2600,(196,176,160)),(3600,(240,236,230))])
w=np.clip((dry-.2)/.5,0,1)[...,None];c=arid*(1-w)+wet*w
c=c*np.clip(.35+.65*s,.35,1.3)[...,None]
sea=ramp(np.maximum(-z,0),[(0,(188,212,218)),(40,(170,200,210)),(110,(150,186,200)),(1500,(120,160,182)),(3000,(104,146,172))])
c=np.where(land[...,None],c,sea);im=Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((W*2,H*2),Image.LANCZOS);d=ImageDraw.Draw(im);k=2*W/483200
lk=np.asarray(Image.fromarray((R('lake')>1).astype(np.uint8)*255).resize((W*2,H*2),Image.BILINEAR))
for r in m['rivers']:
    p=[(x*k,y*k) for x,y,_ in r]
    if len(p)<3: continue
    q=[p[0]]+[((p[i-1][0]+2*p[i][0]+p[i+1][0])/4,(p[i-1][1]+2*p[i][1]+p[i+1][1])/4) for i in range(1,len(p)-1)]+[p[-1]]
    for i in range(1,len(q)):
        wd=r[min(i,len(r)-1)][2]
        if wd<9: continue
        d.line([q[i-1],q[i]],fill=(92,140,168),width=max(1,round(.6+wd*k*1.0+ (wd/60)**.6)))
A=np.asarray(im).astype(float);t=(lk/255.)[...,None];A=A*(1-t)+np.array([150,186,200])*t
Image.fromarray(A.astype(np.uint8)).resize((W,H),Image.LANCZOS).save(sys.argv[2] if len(sys.argv)>2 else D+'land.png')
