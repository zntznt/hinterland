from pathlib import Path
import csv,json
exec(Path('spill/global.py').read_text().split('ok=')[0].replace('spill/raw/','../29-spill/spill/raw/'))
p=np.array([float(d[i:i+w][fields['MAP']].strip(b'* ') or 'nan') for i in range(h,h+n*w,w)]);print('valid',sum(p>0));p,k,e=[x[p>0] for x in (p,k,e)]
print('MAP',np.percentile(p,[0,25,50,75,100]),n)
def slope(a):
 i=np.isfinite(a)&(a>0)
 return np.linalg.lstsq(np.c_[np.ones(i.sum()),np.log(k[i]),np.log(a[i])],np.log(e[i]),rcond=None)[0]
print('log regression',slope(p))
def fu(p,pet):
 f=pet/p
 return np.maximum(1,p*((1+f**2.6)**(1/2.6)-f))
print('runoff proxy',[(v,slope(fu(p,v))[-1]) for v in (500,1000,1500)])
b=np.polyfit(np.log(k),np.log(e),1)[0]
for i,j in zip([0,250,400,800,1200,1600,2000],[250,400,800,1200,1600,2000,np.inf]):
 a=(p>=i)&(p<j); print(i,a.sum(),np.median(e[a]*(100/k[a])**b))
old=Path('../30-climates/climates/raw')
P=np.load(old/'observed.npz')['pre'].sum(-1)
rows=list(csv.DictReader(open('climates/results.csv')))
for c in csv.DictReader(open('climates/coasts.csv')):
 y,x=float(c['lat']),float(c['lon'])
 side=1 if c['sea']=='W' else -1
 lat=y-(np.arange(500)-249.5)*.604/111.32
 lon=x+side*(np.arange(800)-199.5)*.604/(111.32*np.cos(np.radians(y)))
 a=P[((90-lat)*2).astype(int)[:,None],((180+lon)*2).astype(int)]
 print(c['key'],round(a.mean()),round(a[:,200:].mean()),[r['annual'] for r in rows if r['climate']==c['name']])
