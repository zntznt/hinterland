import numpy as np,sys,shutil,csv,subprocess
sys.path.insert(0,'travel')
from timecheck import score,km,N
from pathlib import Path
def table(path,rows):
 with open(path,'w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader()
  for r in rows:w.writerow({k:round(v,6) if isinstance(v,float) else v for k,v in r.items()})
def real():
 rows=[]
 for phase in ['dev','test']:
  for ref in csv.DictReader(open('travel/'+phase+'.csv')):
   name=ref['name'];s=score(name,'travel/raw/'+name+'.')
   for k in ref:
    if k!='name':assert abs(float(ref[k])-s[k])<1e-6,(name,k)
   rows.append(s)
 table('travel/directions.csv',rows)
def sim(seed,mode):
 name=str(seed)+'-'+mode
 path='travel/raw/synthetic.'
 source=('../18-access/study/raw/' if mode=='seq' else 'trial/raw/')+name+'.h'
 shutil.copyfile(source,path+'h')
 h=np.fromfile(source,'f').astype(float)
 analog=['mexico','afghanistan','japan'][(seed-11)//2]
 obs='travel/raw/'+analog+'.'
 # Use the matched region's mean fraction of land equipped for irrigation.
 ref=np.fromfile(obs+'h','f')>0
 f=np.fromfile(obs+'irr','d')[ref].mean()
 np.full(N,f).tofile(path+'irr')
 np.arange(N,dtype='i').tofile(path+'index')
 lat=subprocess.check_output(['node','trial/weather.mjs',str(seed)],text=True).strip()
 subprocess.run(['node','travel/farm.mjs','synthetic',lat],check=True)
 a=score(name,path);a['irrigation_fraction']=f
 b=h[:496*800].reshape(62,8,100,8);axes=(1,3)
 rel=(b.max(axes)-np.where(b>0,b,np.inf).min(axes))[(b>0).mean(axes)>.6]
 a.update(rugged=100*(rel>=600).mean(),land_km2=(h>0).sum()*km**2)
 print(name,a['people_all'],a['messages_all'],flush=True)
 return a
if __name__=='__main__':
 real()
 results=[]
 for i in range(11,17):
  for mode in ['seq','base','width','river','both']:
   results.append(sim(i,mode))
   table('trial/times.csv',results)
