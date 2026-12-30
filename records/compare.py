"""Same raster, sea level, connected component and ridge rule on every coast."""
import csv,hashlib,gzip,json,zipfile,sys
from pathlib import Path
import numpy as np
from scipy.ndimage import label,binary_propagation
from scipy.signal import find_peaks
from real import raw,sites
out=Path('records')
def save(name,rows):
 with (out/(name+'.csv')).open('w') as f:
  w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
def read(path):
 a=np.fromfile(path,'<f4').reshape(500,800)
 assert np.isfinite(a).all()
 return a
def survey(a,group,name):
 labels,n=label(a>0)
 stats=dict(group=group,name=name)
 main=labels==np.bincount(labels.ravel())[1:].argmax()+1 if n else a>0
 edge=np.zeros_like(main);edge[:,0]=True
 ocean=binary_propagation(edge&(a<=0),mask=a<=0)
 lines=[];eligible=0
 for j,line in enumerate(a):
  land=main[j]
  if not land.any():continue
  start=land.argmax()
  if start==0 or not ocean[j,start-1]:continue
  eligible+=1
  end=start
  while end<800 and land[end] and (end-start+.5)*.604<=100:end+=1
  v=np.r_[0.,line[start:end]]
  if end<800 and not land[end] and (end-start)*.604<=100:v=np.r_[v,0.]
  p,r=find_peaks(v,prominence=(None,None),width=(None,None),rel_height=.5)
  if not len(p):continue
  k=int(np.argmax(r['prominences']))
  d=(np.arange(v.size)-.5)*.604;d[0]=0
  if v[-1]==0:d[-1]-=.302
  def pos(ip):return np.interp(ip,np.arange(v.size),d)
  lines.append(dict(**stats,line=j,shore=start,relief_m=float(r['prominences'][k]),
     width_km=pos(r['right_ips'][k])-pos(r['left_ips'][k]),offset_km=d[p[k]]))
 def q(field):
  if not lines:return ['']*3
  return np.quantile([r[field] for r in lines],[.16,.5,.84]).round(3)
 rows=[]
 for field in ('relief_m','width_km','offset_km'):
  lo,m,hi=q(field)
  rows.append(dict(**stats,n=len(lines),p16=lo,median=m,p84=hi,eligible=eligible,field=field))
 return rows,lines
def fetch():
 with zipfile.ZipFile(raw/'fleet-a8b5edaac9374902.zip') as z:
  for k in z.namelist():
   p=Path(k)
   if p.name in [f'{s}.h.gz' for s in range(2101,2107)]: (raw/p.stem).write_bytes(gzip.decompress(z.read(k)))
   if p.name in [f'{s}.json' for s in range(2101,2107)]: (raw/p.name).write_bytes(z.read(k))
def run(realonly=False):
 pairs=[];summary=[];details=[];hashes=[];audit=[]
 def add(path,g,name):
  a=read(path)
  hashes.append(dict(group=g,name=name,sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
  rows,lines=survey(a,g,name);summary.extend(rows);details.extend(lines)
  return a
 if not realonly:
  fetch()
  truth={int(r['seed']):r for r in csv.DictReader(open('angle/pairs.csv')) if r['version']=='new'}
  for group,folder,sections in [('22',Path('../22-angles/angle/raw'),Path('height')),('26',raw,out)]:
   shortening={int(r['seed']):r['maximum'] for r in csv.DictReader((sections/'shortening.csv').open())}
   for plan in json.load(open('records/ledger.json')):
    s=plan['seed'];a=add(folder/f'{s}.h',group,str(s));c=plan['coastal'];new=group=='26'
    b=a[:496].reshape(62,8,100,8);axes=(1,3)
    v=(b.max(axes)-np.where(b>0,b,np.inf).min(axes))[(b>0).mean(axes)>.6]
    row=dict(seed=s,version=group,land_pct=round(100*np.mean(a>0),2),mean_m=round(a[a>0].mean()) if (a>0).any() else None,
     rugged_pct=round(100*np.mean(v>=600),2) if len(v) else None,shortening_km=shortening[s],
     record=c['name'] if new else '',years_Ma=f"{c['windows'][0][0]}-{c['windows'][-1][1]}" if new else '',delta_m=c['metres'] if new else '',
     clock_Ma=plan['minimumYears']/1e6 if new else json.load(open('angle/ledger.json'))[s-2101]['plan']['minimumYears']/1e6,blocks=len(v))
    if not new:
     assert hashes[-1]['sha256']+'  angle/raw/'+str(s)+'.h' in Path('angle/sha256.txt').read_text()
     for x,y in [('land_pct','land_pct'),('mean_m','mean'),('rugged_pct','rugged_pct'),('blocks','blocks')]:assert row[x]==float(truth[s][y])
    else:
     r=json.load(open(folder/f'{s}.json'))
     assert r['plan']==plan and abs(r['years']-plan['minimumYears'])<.01
     m=r['magma'];assert abs(m['supply']-m['intruded']-m['erupted'])<1e-9*m['supply']
     audit.append(dict(seed=s,reach_km=r['reach']/1000,production=plan['production'],active_Myr=m['activeYears']/1e6,**{k+'_km3':m[k]/1e9 for k in ('supply','erupted','intruded')}))
    pairs.append(row)
  save('pairs',pairs);save('magma',audit)
 for name,*_ in sites:add(raw/(name+'.h'),'real',name)
 save('geometry',summary);save('relief',[r for r in summary if r['field']=='relief_m']);save('hashes',hashes)
 with gzip.open(raw/'profiles.csv.gz','wt') as f:
  w=csv.DictWriter(f,details[0]);w.writeheader();w.writerows(details)
 for g in ['22','26','real']:
  q=[r['median'] for r in summary if r['group']==g and r['field']=='relief_m' and r['n']]
  if q:print(g,len(q),np.quantile(q,[0,.16,.5,.84,1]),'pooled',np.quantile([r['relief_m'] for r in details if r['group']==g],[.16,.5,.84]))
if __name__=='__main__':run(sys.argv[1:]==['real'])
