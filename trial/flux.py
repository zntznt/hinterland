from pathlib import Path
import subprocess,hashlib,json,csv
import numpy as np
root=Path('travel/raw')
base='https://www.hydroshare.org/'
api=base+'hsapi/resource/547dda8a59b345eeb62c24b2cf6511bb/files/?count=1000'
def get(url,p):
 if not p.exists():subprocess.run(['curl','-fsSL','--max-time','60','--retry','2',url,'-o',str(p)],check=True)
get(api,root/'files.json')
files={f['file_name']:f for f in json.load(open(root/'files.json'))['results']}
out=[]
for age in sorted(int(k[4:-4]) for k in files if k.startswith('flow') and int(k[4:-4])<=150):
 row=[age]
 for metric in ['flow','sed']:
  k=metric+str(age)+'.csv';f=files[k];p=root/k
  get(f['url'].replace('http:','https:'),p)
  assert hashlib.md5(p.read_bytes()).hexdigest()==f['checksum']
  if metric=='sed':v=np.loadtxt(p,skiprows=1,usecols=(3,),delimiter=',')
  else:a,v=np.loadtxt(p,skiprows=1,usecols=(3,4),delimiter=',',unpack=True)
  assert np.all(v>=0) and np.isfinite(v).all()
  row.append(v.sum()/a.sum())
 print(row,flush=True);out.append(row)
o=np.array(out);o[:,1:]/=o[0,1:].copy()
Path('trial/flux.json').write_text(json.dumps(o.tolist(),indent=1)+'\n')
