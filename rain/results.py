from coasts import *
import zipfile,gzip,shutil,hashlib,subprocess,sys
from scipy.ndimage import maximum_filter,minimum_filter
sys.path.insert(0,'climates')
from zones import classify
ids=['in','na','cl','no']+[str(x) for x in range(83001,83013)]
arms=['old','rain','storm','both']
ref={r['name']:r for r in csv.DictReader(open('climates/results.csv'))}
history={r['seed']:r for r in csv.DictReader(open('rain/building.csv'))}
def unpack():
 for p in raw.glob('fleet-*.zip'):
  with zipfile.ZipFile(p) as z:
   for entry in z.namelist():
    if not entry.startswith('fleet-results/'):continue
    key=Path(entry).name
    if key.split('.')[0] not in [a+'-'+k for a in arms for k in ids]:continue
    dest=raw/key.removesuffix('.gz')
    data=z.read(entry)
    data=gzip.decompress(data) if key.endswith('.gz') else data
    if dest.exists():assert data==dest.read_bytes()
    else:dest.write_bytes(data)
def score(name):
 arm,id=name.split('-');orig=ref[id]
 if arm=='old':
  for tag in ['h','json','rain']:
   p=id+'.'+tag
   shutil.copyfile(old/p,raw/('old-'+p))
 meta=json.load(open(raw/(name+'.json')))
 before=json.load(open(old/(id+'.json')))
 for k in ['seed','plan','donor','place','east','years','rivers']:assert meta[k]==before[k],(name,k)
 assert meta['ocean']>0
 digest=hashlib.sha256((raw/(name+'.h')).read_bytes()).hexdigest()
 if arm=='old':assert digest==orig['sha256']
 h=load(name,'h').astype(float)
 saved=raw/(name+'.score')
 if saved.exists():
  row=json.load(open(saved));assert row['sha256']==digest;return row
 assert np.isfinite(h).all() and (h>0).any()
 rain=rain_grid(raw,name)
 b=h[:496].reshape(62,8,100,8);ax=(1,3)
 ok=(b>0).mean(ax)>.6
 relief=b.max(ax)-np.where(b>0,b,np.inf).min(ax)
 rugged=100*(relief[ok]>=600).mean()
 flat=100*((b.mean(ax)>200)&(np.ptp(b,axis=ax)<20))[ok].mean()
 if arm=='old':
  ksn=float(orig['ksn']);zones=int(orig['zones'])
  assert abs(rugged-float(orig['rugged']))<1e-4 and abs(float(orig['annual'])-rain[h>0].mean())<.05
 else:
  subprocess.run(['node','rain/weather.mjs',name],check=True,capture_output=True)
  data=np.fromfile('travel/raw/synthetic.data','d').reshape(-1,37)[h.ravel()>0]
  zones=len(np.unique(classify(data[:,:12]-.0065*h[h>0,None],data[:,24:36])))
  assert abs(data[:,24:36].sum(1).mean()-rain[h>0].mean())<.05
  subprocess.run(['node','rain/profile.mjs',name],check=True)
  k,area=[np.fromfile(raw/(name+'.'+tag),'d').reshape(500,800) for tag in ['ks','area']]
  hill=maximum_filter(h,16)-minimum_filter(np.where(h>0,h,np.inf),16)
  v=k[(hill>91.44)&(area>=1e7)&np.isfinite(k)]
  ksn=round(float(np.median(v)),3) if len(v) else ''
 z=history[str(meta['seed'])]
 compression=z['compression']
 building='Arc and shortening' if compression!='none' else 'Arc and rifting' if float(z['rift_myr']) else 'Arc only'
 q=meta['plan']['coastal']
 dur=sum(max(0,min(5,a)-b) for a,b in q['windows'])
 coast=meta['datum'].get('forcing',0)*dur/q['active']
 row=dict(name=name,climate=orig['climate'],sea=orig['sea'],annual=round(float(rain[h>0].mean()),2),mean=round(float(h[h>0].mean()),2),rugged=round(rugged,4),flat=round(flat,4),land=round(100*(h>0).mean(),4),ksn=ksn,zones=zones,building=building,compression=compression,coastal=q['name'],recent_coastal_centre_m=round(coast,2),shift=meta['shift'],sha256=digest)
 saved.write_text(json.dumps(row));print(name,row['annual'],row['rugged'],flush=True)
 return row
def group(x):return 'dry' if x<250 else 'wet' if x>=2000 else 'middle'
if __name__=='__main__':
 unpack()
 rows=[];geo=[]
 for k in ids:
  for a in arms:
   name=a+'-'+k
   if a!='old' and not (raw/(name+'.json')).exists():continue
   row=score(name);rows.append(row)
   geo.extend(summarize(name,load(name,'h'),dict(annual=rain_grid(raw,name))))
 write('results',rows);write('distances',geo)
 if len(rows)==64:
  by={r['name']:r for r in rows}
  summary=[]
  for assignment in ['old','both']:
   for groupname in ['dry','middle','wet','all']:
    names=[k for k in ids[4:] if groupname=='all' or group(by[assignment+'-'+k]['annual'])==groupname]
    for a in arms:
     v=[by[a+'-'+k]['rugged'] for k in names]
     summary.append(dict(grouped_by=assignment,band=groupname,arm=a,count=len(names),median=round(np.median(v),3) if v else '',lo=min(v,default=''),hi=max(v,default=''),seeds=' '.join(names)))
  write('groups',summary)
