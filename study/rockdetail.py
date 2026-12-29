from metrics import read,table,tiles,np,raw,json
a,b=13,'13-equal'
h=read(a);v=read(b)
m=(h>0)&(v>0)
weak=read(a,'weak0')
factor=json.load(open(raw/'13.summary'))['mean']
assert np.ptp(read(b,'weak0'))<1e-6
assert (read(a,'lift')[m]==read(b,'lift')[m]).all()
# The sole loose class has the greatest K. Use the equal-bed run to
# estimate exposure from mean K without introducing a cover cutoff.
loose=12/7
cover=(read(b,'weakTime')-factor)/(loose-factor)
assert cover[m].min()>-1e-5 and cover[m].max()<1+1e-5
out=[]
for label,values in [('equal_run_cover',cover),('start_K',weak),('lift',read(a,'lift'))]:
 for low,hi in zip(range(0,100,25),range(25,101,25)):
  l,r=np.percentile(values[m],[low,hi])
  mask=m&(values>=l)&((values<r) if hi<100 else (values<=r))
  out.append(dict(field=label,percentile=low,left=l,right=r,count=mask.sum(),mean_signed=np.mean((v-h)[mask]),mean_abs=np.mean(abs(v-h)[mask]),mean_abs_K=np.mean(abs(read(a,'weakTime')-read(b,'weakTime'))[mask]),mean_abs_stripping=np.mean(abs(read(a,'gone')-read(b,'gone'))[mask])))
table('rock-detail.csv',out)
