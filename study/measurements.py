import numpy as np, csv, json, warnings, sys
from pathlib import Path
warnings.simplefilter('ignore',RuntimeWarning)
sys.path.insert(0,'../research/scripts/real')
from measure import one
root=Path('study')
raw=root/'raw'; old=Path('../five-evidence/review/raw'); new=Path('../16-lakes/study/raw')
stages='old clock surface renewal history regime stiffness mechanics fixed'.split()
def save(name,rows):
 with open(root/(name+'.csv'),'w') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n')
  w.writeheader();w.writerows(rows)
def file(i,k,f='h'):
 if k in ('old','fixed'):return (old if k=='old' else new)/f'{i}.{f}'
 return raw/(f'{i}-equal.{f}' if k=='equal' else f'{k}-{i}.{f}')
def load(i,k,f='h'):
 return np.fromfile(file(i,k,f),'f4').reshape(500,800).astype(float)
def blocks(h):
 return h[:496,:].reshape(62,8,100,8).transpose(0,2,1,3).reshape(62,100,64)
def span(h,land):
 x=np.where(blocks(land),blocks(h),np.nan)
 return np.nanmax(x,-1)-np.nanmin(x,-1)
def stats(i,k,h):
 land=h>0;m=blocks(land).mean(-1)>.6
 v=span(h,land)[m]
 numbers=one(h)
 share=100*np.mean(v>=600)
 assert abs(share-sum(numbers[6:8]))<1e-8
 return dict(seed=i,stage=k,share=share,count=np.sum(v>=600),blocks=len(v),land=numbers[0],top=numbers[1],mean=h[land].mean(),p90=np.percentile(h[land],90),median_relief=np.median(v),p90_relief=np.percentile(v,90),switch=numbers[10],local=numbers[9])
def pairs(i,j,k):
 a=load(i,j);b=load(i,k)
 m=(a>0)&(b>0);valid=blocks(m).mean(-1)>.6
 u,v=[span(h,m)[valid] for h in (a,b)]
 return dict(seed=i,start=j,end=k,blocks=len(u),before=100*np.mean(u>=600),after=100*np.mean(v>=600),lost=np.sum((u>=600)&(v<600)),gained=np.sum((v>=600)&(u<600)),delta=100*(np.mean(v>=600)-np.mean(u>=600)),abs_h=np.mean(abs(a[m]-b[m])),h_corr=np.corrcoef(a[m],b[m])[0,1],relief_corr=np.corrcoef(u,v)[0,1],changed=100*np.mean(np.digitize(u,[30,100,300,600,1000])!=np.digitize(v,[30,100,300,600,1000])),abs_relief=np.mean(abs(u-v)),flip=100*np.mean((a>0)!=(b>0)))
def rates():
 rows=[]
 for i in range(11,16):
  for k in ['old','fixed']:
   meta=json.load(open(file(i,k,'summary')))
   age=meta['age'];late=age-meta['years'] if k=='old' else meta['years']*.05
   h=load(i,k);m=h>0
   # Field time integrals already sampled onto the same mesh by the original observers.
   motion=load(i,k,'lift')*1000/age
   recent=load(i,k,'late')*1000/late
   stripping=load(i,k,'gone')*1000/age
   net=load(i,k,'net')*1000/age
   relief=span(h,m);steep=(relief>=600)&(blocks(m).mean(-1)>.6)
   rugged=m.copy();rugged[:]=False;rugged[:496]=steep.repeat(8,axis=0).repeat(8,axis=1)
   for name,mask in [('land',m),('rugged',rugged)]:
    rec=dict(seed=i,stage=k,terrain=name,years=age,late_years=late,cells=mask.sum())
    for field,a in [('tectonic',motion),('net_motion',net),('late_motion',recent),('stripping',stripping)]:
     rec[field+'_mean']=a[mask].mean()
     for q in [50,95,99,100]:rec[field+str(q)]=np.percentile(a[mask],q)
    rows.append(rec)
 save('rates',rows)
 for r in rows:
  if r['terrain']=='rugged':print(r['seed'],r['stage'],*[round(r[f],4) for f in ['tectonic_mean','late_motion_mean','late_motion95','stripping_mean','stripping95']])
def rocks():
 i=11
 assert np.array_equal(load(i,'fixed','start'),load(i,'equal','start'))
 assert np.ptp(load(i,'equal','weak0'))<1e-6
 a,b=[load(i,k) for k in ['fixed','equal']];m=(a>0)&(b>0)
 rec=pairs(11,'fixed','equal')
 rec['median_h_abs'],rec['p95_h_abs']=np.percentile(abs(a[m]-b[m]),[50,95])
 for field in ['lift','gone','loose']:
  rec[field+'_abs']=np.mean(abs(load(i,'fixed',field)[m]-load(i,'equal',field)[m]))
 save('rock-pair',[rec])
 records=[stats(11,k,load(i,k))for k in ['fixed','equal']]
 save('rock',records)
 print([[round(float(r[f]),3)for f in ['share','top','mean','median_relief','switch','local']]for r in records])
 print({k:round(float(v),3)for k,v in rec.items() if k not in ('start','end')})
def allmaps():
 rows=[];p=[]
 for i in range(11,16):
  for ix,k in enumerate(stages):
   if not file(i,k).exists():continue
   r=stats(i,k,load(i,k));rows.append(r)
   if ix and file(i,stages[ix-1]).exists():p.append(pairs(i,stages[ix-1],k))
  print(i,' '.join(r['stage']+':'+str(round(r['share'],2))for r in rows if r['seed']==i))
 save('relief',rows);save('matched',p)
 with np.load('../wheel-1206e17/output/frames.npz')as z:save('real',[stats(i,'real',z[i].astype(float)) for i in z if not i.startswith('MINE')])
if __name__=='__main__':
 for f in sys.argv[1:]:globals()[f]()
