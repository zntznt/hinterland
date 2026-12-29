import struct,json,re,math
from collections import defaultdict
b='../atack/RR1826-1911Modified103123'
d=open(b+'.dbf','rb').read();n,h,r=struct.unpack('<IHH',d[4:12]);f=[];p=32
while d[p]!=13: f.append((d[p:p+11].split(b'\0')[0].decode(),d[p+16]));p+=32
off={};o=1
for nm,l in f: off[nm]=(o,l);o+=l
def g(i,nm): a,l=off[nm]; s=h+i*r+a; return d[s:s+l].decode('latin1').strip()
s=open(b+'.shp','rb').read();p=100;out=[];near=[];i=0
while p<len(s):
    ln=struct.unpack('>I',s[p+4:p+8])[0]*2;c=s[p+8:p+8+ln];p+=8+ln
    st=g(i,'STATENAM');yr=int(g(i,'InOpBy') or 0);ex=int(float(g(i,'ExactDate') or 0));nm=g(i,'RRname');i+=1
    if struct.unpack('<i',c[:4])[0] not in (3,13,23): continue
    np_,nv=struct.unpack('<ii',c[36:44]);parts=list(struct.unpack('<%di'%np_,c[44:44+4*np_]))+[nv]
    q=44+4*np_;pts=[struct.unpack('<2d',c[q+16*k:q+16*k+16]) for k in range(nv)]
    x,y=pts[0]
    if not(-80e3<x<540e3 and 300e3<y<720e3): continue
    for a,bb in zip(parts,parts[1:]):
        L=[(round(u/1000,3),round(v/1000,3)) for u,v in pts[a:bb]]
        (out if st=='Iowa' else near).append([yr,ex,nm,L])
def km(L): return sum(math.dist(a,b) for a,b in zip(L,L[1:]))
by=defaultdict(float)
for e in out: by[e[0]]+=km(e[3])
c=0
for y in sorted(by): c+=by[y];print(y,round(c),end='; ')
print()
# albers
R=6378.137;e2=0.00669438;e=math.sqrt(e2)
def qf(ph): sn=math.sin(ph);return (1-e2)*(sn/(1-e2*sn*sn)-math.log((1-e*sn)/(1+e*sn))/(2*e))
def mf(ph): return math.cos(ph)/math.sqrt(1-e2*math.sin(ph)**2)
p1,p2,p0=[math.radians(z) for z in(29.5,45.5,37.5)]
nn=(mf(p1)**2-mf(p2)**2)/(qf(p2)-qf(p1));C=mf(p1)**2+nn*qf(p1);r0=R*math.sqrt(C-nn*qf(p0))/nn
def alb(lat,lon):
    ph=math.radians(lat);rr=R*math.sqrt(C-nn*qf(ph))/nn;t=nn*math.radians(lon+96);return rr*math.sin(t),r0-rr*math.cos(t)
cj=json.load(open('../pop/counties.json'));cnt=[]
for ft in cj['features']:
    if ft['properties']['STATE']!='19':continue
    G=ft['geometry'];P=G['coordinates'][0] if G['type']=='Polygon' else max((q[0] for q in G['coordinates']),key=len)
    cnt.append([ft['properties']['NAME'],[alb(b_,a) for a,b_ in P]])
cp={}
for l in open('../papers/cop.txt'):
    t=re.split(r'\s{2,}',l.strip())
    m=re.match(r"\s*([A-Z][A-Za-z'\. ]+?)\s{2,}(.*)",l)
    if m:
        v=re.findall(r'[\d,]+|---',m.group(2))
        if len(v)==16: cp[m.group(1).strip()]=[0 if x=='---' else int(x.replace(',','')) for x in v][::-1]  #1850..2000
print(len(cnt),[k for k,_ in cnt if k not in cp and k.replace("O'","O'")],len(cp))
gz={}
for l in open('../papers/gaz.zip'):
    t=l.rstrip('\n').split('\t')
    if t[0]=='IA': gz[re.sub(r' (city|town|CDP)$','',t[3]).strip()]=alb(float(t[10]),float(t[11]))
pl=defaultdict(dict);yrs=[]
for l in open('../papers/iowa_places.txt'):
    m=re.findall(r'\b(1[89]\d0|2000)\b',l)
    if len(m)>=2 and not re.search('[A-Za-z]{4}',l): yrs=[int(x) for x in m];continue
    if not yrs or max(yrs)>1940: continue
    m=re.match(r'\s*(\d+)\s+(.*)',l)
    if not m: continue
    for y,(nm,v) in zip(yrs,re.findall(r"([A-Z][A-Za-z\.'\- ()]*?)\s+(\d[\d,]*)",m.group(2))): pl[nm.strip()][y]=int(v.replace(',',''))
miss=[(k,v) for k,v in pl.items() if k not in gz and max(v.values())>1500]
print(len(pl),'missing',miss[:20])
for y in range(1850,1920,10): print(y,sum(y in v for v in pl.values()),sum(v.get(y,0) for v in pl.values()))
json.dump(dict(rail=out,near=near,counties=[[k,P,cp.get(k)] for k,P in cnt],places=[[k,*gz[k],v] for k,v in pl.items() if k in gz]),open('../pop/iowa.json','w'))
