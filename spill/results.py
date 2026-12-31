from score import *
import gzip,zipfile
seeds=[2113,2118,2107,2110]
base={x['name']:x for x in csv.DictReader(open('ranges/results.csv'))}
def unpack():
 for archive in raw.glob('fleet-*.zip'):
  with zipfile.ZipFile(archive) as z:
   for key in z.namelist():
    name=Path(key).name
    if not name.startswith(('spill-','rate-','both-')):continue
    a=z.read(key)
    if name.endswith('.gz'):name=name[:-3];a=gzip.decompress(a)
    (raw/name).write_bytes(a)
def blocks(h):
 b=h[:496].reshape(62,8,100,8);ax=(1,3)
 dry=(b>0).mean(ax)>.6
 return dry,dry&(b.mean(ax)>200)&(np.ptp(b,axis=ax)<20)
def load(name,tag='h',dtype='<f4'):
 return np.fromfile(raw/(name+'.'+tag),dtype).reshape(500,800)
def stats(name):
 h=load(name)
 dry,flat=blocks(h)
 subprocess.run(['node','spill/profile.mjs',name],check=True)
 k=load(name,'ks','d');area=load(name,'area','d')
 relief=maximum_filter(h,16)-minimum_filter(np.where(h>0,h,np.inf),16)
 out=dict(flat=round(100*flat.sum()/dry.sum(),5),flat_blocks=flat.sum(),dry_blocks=dry.sum())
 for a,label in [(10,'ksn'),(1,'ks1'),(100,'ks100')]:
  v=k[(relief>91.44)&(area>=a*1e6)&np.isfinite(k)]
  out[label]=round(np.median(v),3)
  out[label+'_n']=len(v)
 return out
def write(name,rows):
 with open('spill/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n')
  w.writeheader();w.writerows(rows)
if __name__=='__main__':
 unpack()
 rows=[]
 for seed in list(map(str,seeds))+real:
  name=seed if seed in real else 'old-'+seed
  p=raw/(name+'.h')
  shutil.copyfile('../28-ranges/ranges/raw/'+seed+'.h',p)
  assert hashlib.sha256(p.read_bytes()).hexdigest()==base[seed]['sha256']
  r=dict(base[seed],name=name,**stats(name));rows.append(r)
  print(name,r['flat'],r['ksn'],r['ks1'],r['ks100'],flush=True)
  if seed in real:continue
  for stage in ['spill','rate','both']:
   n=stage+'-'+seed
   if stage=='both' and seed!='2113':
    if not any(row['name']=='rate-'+seed for row in rows):continue
    r=next(row for row in rows if row['name']=='spill-'+seed)
    shutil.copyfile(raw/('spill-'+seed+'.h'),raw/(n+'.h'))
    rows.append(dict(r,name=n));continue
   if not (raw/(n+'.h')).exists():continue
   z=json.load(open(raw/(n+'.json')))
   prev=json.load(open('../28-ranges/ranges/raw/'+seed+'.json'))
   assert z['years']==prev['years'] and z['donor']==prev['donor']
   if stage=='rate' and seed!='2113':
    assert p.read_bytes()==(raw/(n+'.h')).read_bytes() and z==dict(prev,spill=None)
    rows.append(dict(next(row for row in rows if row['name']==name),name=n))
   else:
    saved=raw/(n+'.score')
    if not saved.exists():
     r=measure(n)
     if z['datum'].get('omitted'):r['record']='omitted'
     saved.write_text(json.dumps(dict(r,**stats(n)),default=lambda x:x.item()))
    r=json.loads(saved.read_text())
    assert hashlib.sha256((raw/(n+'.h')).read_bytes()).hexdigest()==r['sha256']
    rows.append(r)
 write('results',rows)
