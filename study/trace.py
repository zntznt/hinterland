from pathlib import Path
import numpy as np, csv,warnings
warnings.simplefilter('ignore',RuntimeWarning)
def elevation(k):
 p=Path('study/raw/'+k+'.h') if k!='stiffness' else Path('../17-relief/study/raw/stiffness-14.h')
 return np.fromfile(p,'f').reshape(500,800).astype(float)
def blocks(a):
 return a[:496].reshape(62,8,100,8).transpose(0,2,1,3).reshape(-1,64)
def relief(h,m):
 v=np.where(blocks(m),blocks(h),np.nan)
 return np.nanmax(v,1)-np.nanmin(v,1)
def row(b,a):
 u,v=elevation(a),elevation(b)
 m=(u>0)&(v>0); keep=blocks(m).mean(1)>.6
 x,y=relief(u,m)[keep],relief(v,m)[keep]
 n=blocks(v>0).mean(1)>.6
 z=relief(v,v>0)[n]
 q=len(z)
 return dict(stage=b,vs=a,land_blocks=q,rugged_blocks=int((z>=600).sum()),rugged_pct=round(100*(z>=600).mean(),4),
  common=len(x),common_lost=int(((x>=600)&(y<600)).sum()),common_gained=int(((x<600)&(y>=600)).sum()),
  median_change=round(np.median(y-x),3),top_m=round(v.max(),2),land_km2=round((v>0).sum()*.604**2,2))
path=['stiffness']+['rev-'+k for k in '69ffc51 829208b 80728d6 698e09e ece0cae 773a729'.split()]+['fix-base','fix-sill','fix-wet','fix-all']
rows=[row(k,path[max(i-1,0)]) for i,k in enumerate(path)]
rows+=[row('fix-'+k,'fix-base') for k in ['river','sea','rim','all']]
rows+=[row(k,'rev-829208b') for k in ['rev-noMud','rev-alone'] if Path('study/raw/'+k+'.h').exists()]
rows+=[row('fix-all','stiffness')]
with open('study/regression.csv','w') as f:
 w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
