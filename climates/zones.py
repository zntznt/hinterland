# Beck et al. (2018), Table 1. All inputs January first in C and mm/month.
import numpy as np
def classify(t,p):
 assert t.shape==p.shape and t.shape[1]==12 and np.isfinite(t+p).all() and p.min()>=0
 warm=t[:,3:9].mean(1)>=t[:,[9,10,11,0,1,2]].mean(1)
 a,b=p[:,3:9],p[:,[9,10,11,0,1,2]]
 s,w=np.where(warm[:,None],a,b),np.where(warm[:,None],b,a)
 mean=t.mean(1);lo=t.min(1);hi=t.max(1);total=p.sum(1)
 pt=2*mean+np.where(s.sum(1)>.7*total,28,np.where(w.sum(1)>.7*total,0,14))
 z=np.full(len(t),'',dtype='U3')
 cold=np.where(hi>0,'ET','EF')
 tropical=np.where(p.min(1)>=60,'Af',np.where(p.min(1)>=100-total/25,'Am','Aw'))
 dry=np.char.add(np.where(total<5*pt,'BW','BS'),np.where(mean>=18,'h','k'))
 ds=(s.min(1)<40)&(s.min(1)<w.max(1)/3);dw=w.min(1)<s.max(1)/10
 both=ds&dw
 ds[both]=(s.sum(1)<w.sum(1))[both];dw[both]=~ds[both]
 season=np.where(ds,'s',np.where(dw,'w','f'))
 summer=np.where(hi>=22,'a',np.where((t>10).sum(1)>=4,'b',np.where(lo<-38,'d','c')))
 temperate=np.char.add(np.char.add(np.where(lo>0,'C','D'),season),summer)
 return np.where(total<10*pt,dry,np.where(lo>=18,tropical,np.where(hi<=10,cold,temperate)))
if __name__=='__main__':
 a=np.array([[25]*12,[25]*12,[-5]*12,[15]*12,[-5]*6+[18]*6,[26]*12])
 p=np.array([[80]*12,[0]*12,[20]*12,[50]*12,[70]*12,[120]*6+[1]*6])
 assert list(classify(a,p))==['Af','BWh','EF','Cfb','Dfb','Aw']
 assert np.array_equal(classify(a,p),classify(np.roll(a,6,1),np.roll(p,6,1)))
