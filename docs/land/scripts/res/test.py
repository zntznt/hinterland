import math,random,re
random.seed(1912)
a0,bA,bT,s=-.679,.563,-.434,.292
def q(v,p): v=sorted(v);return v[min(len(v)-1,int(p*len(v)))]
def poisson(l):
  if l>400: return max(0,int(random.gauss(l,l**.5)))
  L=math.exp(-l);k=0;p=1
  while True:
    p*=random.random()
    if p<L:return k
    k+=1
def run(A,mt,st,mg,sg,n=20000,name=''):
  Ns=[];M=[];Big=[];O=[]
  for _ in range(n):
    N=poisson(10**(a0+bA*math.log10(A)+bT*(mt-6)+random.gauss(0,s)))
    m=[];o=0
    for i in range(N):
      t=10**random.gauss(mt,st);o+=t;m.append(t*10**random.gauss(mg,sg)/100)
    Ns.append(N);M.append(sum(m));O.append(o);Big.append(max(m)/sum(m) if m else 0)
  print(name,'N',[q(Ns,p) for p in(.1,.5,.9)],'ore Mt',[round(q(O,p)/1e6,2) for p in(.1,.5,.9)],'metal kt',[round(q(M,p)/1e3,1) for p in(.1,.5,.9)],'largest share',round(q(Big,.5),2))
run(10000,5.374,1.0,.1038,.2028,name='Sn veins SW England')
run(10000,5.748,.8574,-.04,.1408,name='W veins')
# oil: largest/total for n lognormal
t=open('o.txt').read()
rows=[]
for l in t.split('\n'):
  m=re.match(r"[ .]*(\d{3}).{5,28}?\s+([1-8])\s+(\d+)\s+(\d+)\s*\.?\s+(\d+)\.\s+(\d+)\.",l)
  if m: rows.append((m.group(1),int(m.group(3)),float(m.group(5)),float(m.group(6))))
print(len(rows))
sig=2.6;inb=0;o=[]
for id,n,tot,big in rows:
  sh=[]
  for _ in range(400):
    v=[random.lognormvariate(0,sig) for _ in range(n)];sh.append(max(v)/sum(v))
  lo,md,hi=q(sh,.1),q(sh,.5),q(sh,.9);r=big/tot;inb+=lo<=r<=hi;o.append((id,n,round(r,3),round(lo,3),round(md,3),round(hi,3)))
print('within 10-90%:',inb,'of',len(rows));print(o)
xs=[2.87,2.51,2.34,2.81,2.71,2.67,2.33,2.72,2.71,2.74,2.83,2.49,2.49,2.43,2.72,2.60,2.54,2.41,2.28,2.60,2.12,3.23,2.37,2.29,2.23,2.12,2.77,2.29,3.08,2.46,2.86,1.92,2.64,2.57,2.77,3.02,2.22,3.15,2.58,3.05,3.42,3.53,2.90,3.10,3.00,2.42,2.87,1.54,2.77,1.68]
m=sum(xs)/len(xs);sd=(sum((x-m)**2 for x in xs)/len(xs))**.5;print('sigma mean',m,'sd',sd,len(xs))
inb=0
for id,n,tot,big in rows:
  sh=[]
  for _ in range(400):
    g=random.choice(xs);v=[random.lognormvariate(0,g) for _ in range(n)];sh.append(max(v)/sum(v))
  inb+=q(sh,.1)<=big/tot<=q(sh,.9)
print('with drawn sigma',inb,len(rows))
# Th veins (aetherstone analogue)
sT=math.log10(4.4/.007)/2/1.2816; sG=math.log10(1.2/.13)/2/1.2816; print('Th sT',sT,'sG',sG)
for A in(500,2000,10000): run(A,math.log10(.18e6),sT,math.log10(.39),sG,name='Th veins A=%d'%A)
