"""Read-only summary for Kuhasubpasin et al. doi:10.5281/zenodo.18755965. No data bundled."""
import zipfile,numpy as np
with zipfile.ZipFile("spill/raw/global.zip") as z:
 d=z.read(next(a for a in z.namelist() if a.endswith(".dbf") and '/' not in a))
num=lambda a,b:int.from_bytes(d[a:b],'little')
n,h,w=num(4,8),num(8,10),num(10,12)
fields={}
start=1
for i in range(32,h-1,32):
 fields[d[i:i+11].rstrip(b'\0').decode()]=slice(start,start+d[i+16])
 start+=d[i+16]
assert start==w
def column(key):
 return np.array([float(d[i:i+w][fields[key]]) for i in range(h,h+n*w,w)])
k,e=column('ksn045'),1000*column('EBE_MMYR')
ok=(k>0)&(e>0)&np.isfinite(e+k)
print(n,ok.sum(),len(set(d[i:i+w][fields['OBSID1']] for i in range(h,h+n*w,w))))
k,e=k[ok],e[ok]
pct=lambda a:np.round(np.percentile(a,[25,50,75]),2)
model=lambda a:.00366*a**2.3
print('k, E, standard-rock E/observed',pct(k),pct(e),pct(model(k)/e))
print('log E vs log k OLS slope',np.polyfit(np.log(k),np.log(e),1)[0])
for i in np.array_split(np.argsort(k),5):
 print(len(i),pct(k[i]),pct(e[i]),pct(model(k[i])/e[i]))
for x in [46,61,68]:
 print(x,model(x))
