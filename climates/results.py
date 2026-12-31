from score import *
from zones import classify
from regions import W
import zipfile,gzip
coasts={x['key']:x for x in json.load(open('src/world/coasts.json'))}
controls=['in','na','cl','no']
sample=list(map(str,range(83001,83013)))
base={x['name']:x for x in csv.DictReader(open('spill/results.csv'))}
def unpack():
 for archive in raw.glob('fleet-*.zip'):
  with zipfile.ZipFile(archive) as z:
   assert json.loads(z.read('result.json'))['rc']==0
   for key in z.namelist():
    name=Path(key).name
    if name.split('.')[0] not in controls+sample:continue
    a=z.read(key)
    if name.endswith('.gz'):name=name[:-3];a=gzip.decompress(a)
    (raw/name).write_bytes(a)
def write(name,rows):
 with open('climates/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n')
  w.writeheader();w.writerows(rows)
def score(n):
 path=raw/(n+'.h')
 if n in real:shutil.copyfile(old+n+'.h',path)
 h=np.fromfile(path,'<f4').reshape(500,800).astype(float)
 assert np.isfinite(h).all() and h.max()>0
 saved=raw/(n+'.score')
 if not saved.exists():
  if n in real:
   row=base[n]
   y,x=W[n]
   u,v=np.where(h>0)
   a=((90-y+(u-249.5)*.604/111.32)*2).astype(int)
   b=((180+x+(v-399.5)*.604/(111.32*np.cos(np.radians(y))))*2).astype(int)
   with np.load(raw/'observed.npz') as obs:
    temp=obs['sl'][a,b];rain=obs['pre'][a,b]
   row.update(climate=n.capitalize(),sea='',ocean='',shift='',rivers='',older='',younger='')
  else:
   row=measure(n)
   z=json.load(open(raw/(n+'.json')))
   if z['datum'].get('omitted'):row['record']='omitted'
   p=coasts[z['place']]
   assert z['ocean']>0 and (n in controls or z['place']==z['donor'])
   row.update(climate=p['name'],sea=p['sea'],ocean=z['ocean']/4000,shift=z['shift'],rivers=z['rivers'],older=z['plan']['older'],younger=z['plan']['younger'])
   weather=np.fromfile('travel/raw/synthetic.data','d').reshape(-1,37)[h.ravel()>0]
   temp=weather[:,:12];rain=weather[:,24:36]
   b=h[:496].reshape(62,8,100,8);ax=(1,3);dry=(b>0).mean(ax)>.6
   row['flat']=round(100*((b.mean(ax)>200)&(np.ptp(b,axis=ax)<20))[dry].mean(),5)
   subprocess.run(['node','climates/profile.mjs',n],check=True)
   k,area=[np.fromfile(raw/(n+'.'+tag),'d').reshape(500,800) for tag in ['ks','area']]
   relief=maximum_filter(h,16)-minimum_filter(np.where(h>0,h,np.inf),16)
   v=k[(relief>91.44)&(area>=1e7)&np.isfinite(k)]
   row['ksn']=round(np.median(v),3) if len(v) else ''
  temp=temp-.0065*h[h>0,None]
  zones,counts=np.unique(classify(temp,rain),return_counts=True)
  area=sorted(zip(zones,counts),key=lambda x:-x[1])
  row.update(zones=len(area),annual=round(rain.sum(1).mean(),2),temperature=round(temp.mean(),2),dominant=area[0][0],zone_blocks=int((counts>=64).sum()),zone_cells=' '.join(f'{k}={v}' for k,v in area))
  for key in ['ks1','ks100','ks1_n','ks100_n','ksn_n','flat_blocks','dry_blocks']:row.pop(key,None)
  saved.write_text(json.dumps(row,default=lambda x:x.item()))
 row=json.loads(saved.read_text())
 assert row['sha256']==hashlib.sha256(path.read_bytes()).hexdigest()
 return row
if __name__=='__main__':
 unpack()
 ns=controls+sample+real
 rows=[score(n) for n in ns if n in real or (raw/(n+'.h')).exists()]
 write('results',rows)
 for r in rows: print(r['name'],r['climate'],r['land'],r['rugged'],r['flat'],r['annual'],r['zones'],r['dominant'],flush=True)
 pop=[r for r in rows if r['name'] in sample]
 if len(pop)==12:
  summary=[]
  for k in 'land mean rugged flat plains biggest people messages ksn zones zone_blocks annual'.split():
   a=[(float(r[k]),r['name']) for r in pop if r[k]!='']
   vals=np.percentile([x for x,_ in a],[0,25,50,75,100])
   summary.append(dict(metric=k,n=len(a),minimum=vals[0],low=' '.join(n for x,n in a if x==vals[0]),q1=vals[1],median=vals[2],q3=vals[3],maximum=vals[4],high=' '.join(n for x,n in a if x==vals[4])))
  write('distribution',summary)
