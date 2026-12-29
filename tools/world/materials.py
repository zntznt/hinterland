# What the land was worked for around 1912: fuels and power, metals, stone and salts, timber. usage: materials.py <land dir> <out.png>
import sys,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1]+'/';H,W=1500,2400;F=lambda n:np.nan_to_num(np.fromfile(D+n+'.f32','<f4').reshape(H,W).astype(float));LEG=620;GAP=40
h,sea,lake,coal,rank,cdeep,dig,power,wood=[F(n) for n in 'h sea lake coal coalRank coalDeep dig power wood'.split()]
land=(sea<.5)&(lake<=0);gy,gx=np.gradient(np.maximum(h,0),201);s=np.clip(1+.9*(gx+gy)/np.sqrt(1+gx*gx+gy*gy),.55,1.25)[...,None];px=483.2e3/W
finds=json.load(open(D+'finds.json'));f=lambda z,b=0:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',z,index=b);tot=land.sum()
def base(c=(232,228,218)):
    a=np.zeros((H,W,3));a[:]=(206,222,232);a[land]=c;return a
def pic(a): a[land]=(a*s)[land];a[lake>0]=(150,196,214);return Image.fromarray(a.clip(0,255).astype('u1'))
im=Image.new('RGB',(W*2+GAP,(H+LEG)*2),'white');d=ImageDraw.Draw(im)
def mark(d,x,y,r,c,t,hid):
    ink='white' if sum(c)<390 else 'black'
    d.ellipse([x-r,y-r,x+r,y+r],fill='white' if hid else c,outline=c if hid else (40,40,40),width=4 if hid else 2)
    if t: d.text((x,y),t,font=f(int(r*1.05),1),fill=tuple(int(v*.7) for v in c) if hid else ink,anchor='mm')
def put(k,p,title,note,rows,cols=2):
    ox,oy=(W+GAP)*(k%2),(H+LEG)*(k//2);im.paste(p,(ox,oy));y0=oy+H+36;d.text((ox+50,y0),title,fill='black',font=f(62));d.text((ox+50,y0+76),note,fill=(70,70,70),font=f(36));per=math.ceil(len(rows)/cols)
    for q,(kind,c,t) in enumerate(rows):
        x,y=ox+50+(q//per)*((W-60)//cols),y0+140+(q%per)*56
        if kind=='box': d.rectangle([x,y,x+66,y+40],fill=c,outline=(90,90,90))
        elif kind=='tri': d.polygon([(x+33,y+2),(x+14,y+38),(x+52,y+38)],fill=c,outline=(255,255,255))
        else: mark(d,x+33,y+20,20,c,kind[1:],kind[0]=='o')
        d.text((x+90,y+20),t,fill='black',font=f(38),anchor='lm')
pc=lambda m:(lambda p:f'{p:.0f}%' if p>=1 else 'under 1%')(100*m.sum()/tot)
# fuels
A=base();CO=[(1,(176,140,104),'Brown coal'),(2,(140,112,96),'Sub-bituminous coal'),(3,(92,84,88),'Bituminous coal'),(4,(48,50,66),'Anthracite')];rows=[]
for v,c,n in CO:
    m=land&(coal>0)&(rank==v);A[m]=c;m2=m&(cdeep>300);A[m2]=np.array(c)*.5+np.array((232,228,218))*.5
    if m.any(): rows.append(('box',c,f'{n}, {pc(m)} of the land'))
if (land&(coal>0)&(cdeep>300)).any(): rows.append(('box',(180,174,170),'Paler: more than 300 m down'))
m=land&(dig==15);A[m]=(150,170,96)
if m.any(): rows.append(('box',(150,170,96),f'Peat, {pc(m)}'))
A=pic(A);dd=ImageDraw.Draw(A);b=60;fall=[(power[i:i+b,j:j+b].sum()/9,i+b//2,j+b//2) for i in range(0,H,b) for j in range(0,W,b)] # one sample in 9 is one cell of the land
big=sorted(q for q in fall if q[0]>2e4)[::-1][:60]
for p,y,x in big: r=min(26,8+3.2*math.log2(p/1e4)); dd.polygon([(x,y-r),(x-r,y+r*.8),(x+r,y+r*.8)],fill=(30,110,190),outline=(255,255,255))
if big: rows.append(('tri',(30,110,190),'Falling water, over 20,000 kW in 12 km; the best 60 shown'))
for name,c,t in (('oil',(20,20,20),'Oil field'),('gas',(200,60,60),'Gas field')):
    q=sorted([x for x in finds if x['type']==name],key=lambda x:-x['mbbl'])[:120]
    for x in q[::-1]: r=max(5,min(34,5+7*math.log10(1+x['mbbl'])));X,Y=x['x']/px,x['y']/px;dd.ellipse([X-r,Y-r,X+r,Y+r],fill=c,outline='white',width=2)
    if q: rows.append(('f',c,f'{t}; largest {q[0]["mbbl"]:.0f} million barrels'))
AE=[x for x in finds if x['type']=='aetherstone']
for x in sorted(AE,key=lambda x:x['mt']): mark(dd,x['x']/px,x['y']/px,max(12,min(30,20+7*math.log10(x['mt']/.18))),(130,60,190),'Æ',x['hidden'])
rows.append(('fÆ',(130,60,190),f'Aetherstone, {len(AE)} finds') if AE else ('box',(255,255,255),'No aetherstone here'))
if not any(x['type']=='oil' for x in finds): rows.append(('box',(255,255,255),'No oil here'))
put(0,A,'Fuels and power','Bigger circles hold more.',rows)
# metals
M={'iron':('Fe',(150,60,40)),'copper':('Cu',(200,110,40)),'lead and zinc':('Pb',(90,100,130)),'silver':('Ag',(150,160,175)),'gold':('Au',(222,178,30)),'tin':('Sn',(60,130,130)),'tungsten':('W',(50,70,60)),'manganese':('Mn',(120,60,100)),'nickel':('Ni',(80,140,70)),'chrome':('Cr',(40,110,90)),'aluminium ore':('Al',(210,120,110)),'mercury':('Hg',(200,40,60)),'antimony':('Sb',(100,80,160)),'asbestos':('As',(120,140,160)),'diamonds':('Di',(70,170,210))}
B=pic(base((236,232,222)));dd=ImageDraw.Draw(B);rows=[];todo=[]
for k,(t,c) in M.items():
    q=[x for x in finds if x['metal']==k]
    if not q: continue
    mid=lambda x:{'t':x.get('mt',1)}['t'];q.sort(key=lambda x:-mid(x));todo+= [(x,t,c,i) for i,x in enumerate(q[:25])];hid=sum(x['hidden'] for x in q)
    rows.append(('f'+t,c,f'{k[0].upper()+k[1:]}, {len(q)} finds'+(f', {hid} buried' if hid else '')))
for x,t,c,i in sorted(todo,key=lambda q:-q[3]): mark(dd,x['x']/px,x['y']/px,30-i*.62,c,t,x['hidden'])
none=[k for k in M if not any(x['metal']==k for x in finds)];put(1,B,'Metals and gems','The 25 biggest of each are drawn. White circles lie buried under other rock.',rows+[('box',(255,255,255),('None: ' if q==0 else '')+', '.join(none[q:q+4])) for q in range(0,len(none),4)])
# stone, clay, salts
G=[(16,(226,216,190),'Gravel and sand'),(14,(200,140,110),'Brick clay'),(13,(214,184,124),'Building sandstone'),(12,(240,232,200),'Quartz for glass'),(9,(170,196,206),'Limestone, lime and cement'),(10,(110,120,144),'Slate'),(11,(214,160,164),'Granite and hard stone'),(17,(110,96,96),'Lava stone'),(8,(250,244,236),'China clay'),(7,(236,240,232),'Chalk'),(4,(196,176,214),'Gypsum'),(5,(120,170,110),'Phosphate'),(6,(160,80,56),'Ironstone'),(3,(240,190,210),'Rock salt, under 1,000 m down'),(1,(250,220,232),'Salt pans, soda'),(2,(236,216,60),'Sulphur'),(15,(150,170,96),'Peat')]
C=base();rows=[]
for v,c,n in G:
    m=land&(dig==v);C[m]=c
    if m.any(): rows.append(('box',c,f'{n}, {pc(m)}'))
put(2,pic(C),'Stone, clay and salts','The most useful thing within reach at each place.',rows,3)
T=[(.05,(236,230,214),'None'),(1,(214,222,176),'Under 1'),(2,(160,192,122),'1 to 2'),(3,(96,152,84),'2 to 3'),(99,(44,102,62),'Over 3')];E=base();lo=-1;rows=[]
for t,c,n in T:
    m=land&(wood>lo)&(wood<=t);E[m]=c;lo=t
    if m.any(): rows.append(('box',c,f'{n}, {pc(m)}'))
put(3,pic(E),'Timber','Wood the land can give for ever, cubic metres a hectare each year, if left to forest.',rows)
im.save(sys.argv[2]);print(sys.argv[1].split('/')[-1],'drawn')
