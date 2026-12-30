from pathlib import Path
import numpy as np, gzip,zipfile,csv
from regions import W
from scipy.spatial import cKDTree
root=Path('travel/raw')
with zipfile.ZipFile(root/'irr.zip') as z:
 with z.open('gmia_v5_aei_pct.asc') as f: irr=np.loadtxt(f,skiprows=6)
spp=['Triticum aestivum','Hordeum vulgare','Zea mays','Oryza sativa','Solanum tuberosum','Phaseolus vulgaris','Secale cereale','Setaria italica','Sorghum bicolor']
cols='ScientificName TMIN TOPMN TOPMX TMAX RMIN ROPMN ROPMX RMAX GMIN'.split()
with open(root/'crop.csv',encoding='latin1') as f,open('travel/staples.csv','w') as out:
 w=csv.DictWriter(out,cols,extrasaction='ignore',lineterminator='\n');w.writeheader()
 rows={d['ScientificName']:d for d in csv.DictReader(f)}
 for k in spp:w.writerow(rows[k])
# Restrict only the input search, retaining a margin of climate stations.
data={}
for v in ['tmp','elv','dtr','pre']:
 with gzip.open(Path('../research/data/climate')/('pre.gz' if v=='pre' else 'grid_10min_'+v+'.dat.gz'),'rt') as f:
  for l in f:
   if not 14<float(l[:9])<59:continue
   y,x=map(float,l[:18].split())
   if not any(abs(y-a)<4 and abs(x-b)<7 for a,b in W.values()):continue
   data.setdefault((y,x),{})[v]=list(map(float,l.split()[2:14]))
for name,(a,b) in W.items():
 c=np.cos(np.radians(a))
 coords=[p for p,d in data.items() if abs(p[0]-a)<4 and abs(p[1]-b)<7 and len(d)==4]
 tree=cKDTree(np.array(coords)*[1,c])
 y,x=np.meshgrid(a-(np.arange(500)-249.5)*.604/111.32,b+(np.arange(800)-399.5)*.604/(111.32*c),indexing='ij')
 _,i=tree.query(np.c_[y.ravel(),x.ravel()*c])
 d={v:np.array([data[p][v] for p in coords]) for v in ['tmp','elv','dtr','pre']}
 ir=np.maximum(0,irr[((90-y)*12).astype(int),((x+180)*12).astype(int)])/100
 assert ir.max()<=1 and d['pre'].min()>=0
 np.savez(root/(name+'.npz'),i=i,ir=ir.ravel(),**d)
 print(name,len(coords))
