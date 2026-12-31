from pathlib import Path
exec(Path('rain/basins.py').read_text().split('rows=[]')[0])
def varied(R,K,a):
 sec=31557600
 u=1000**1.5/3.7*(R/sec)**.45*K
 v=14.21**1.5
 s=a+1;x=a*(u/v)**(1/.75)
 return 1.86e-14*sec*1e6*(u*a**.75*gamma(s-.75)/gamma(s)*gammainc(s-.75,x)-v*gammainc(s,x))
for evap in (pet,1000):
 f=evap/p
 base=np.maximum(.001,p*((1+f**2.6)**(1/2.6)-f)/1000)
 alt=np.where(f>2,np.maximum(.001,p*(1-f/np.hypot(f,1))/1000),base)
 a=np.where(f>2,.5,1.01)
 for name,R,A in [('control',base,1.01),('flow',alt,1.01),('k',base,a),('both',alt,a)]:
  pred=varied(R,k,A)
  assert np.all((pred>0)&np.isfinite(pred))
  errors=np.array([np.median(abs(np.log(pred[m]/e[m]))) for m in (p<250,(p>=250)&(p<2000),p>=2000)])
  if name=='control': ref=errors
  print(name,len(p),np.exp(errors).round(4),errors.mean(),errors[0]<ref[0] and errors.max()<ref.max() and errors.mean()<ref.mean() and (errors<ref).sum()>=2)
