from mosaic import *
from scipy.ndimage import map_coordinates
import sys
sys.path.insert(0,'check')
from real import score
with Dataset(root/'vegtype_5min.nc') as d:
 grid=d['vegtype'][0,0].filled(0).astype(int)
lut=np.array(['']+list(R))
rows=[]
for k,r in boxes.items():
 lat=float(r['lat']);lon=float(r['lon']);sgn=1 if r['sea']=='W' else -1
 y=lat+(151-(np.arange(33)+.5)*9.06)/111.32
 x=lon+sgn*((np.arange(53)+.5)*9.06-120.8)/(111.32*np.cos(np.radians(lat)))
 a=grid[((90-y)*12).astype(int)[:,None],((180+x)*12).astype(int)%4320]
 veg=lut[np.where((a>0)&(a<=15),a,0)]
 z=np.fromfile('../31-rain/rain/raw/'+k+'.h','f').reshape(500,800)[1:498:3,1:798:3]
 veg[blocks(z>0).mean((2,3))<=.6]=''
 rows.append(stats('coasts',k,k,veg,score(z)[2]))
write('coast-cover',rows)
for k in ['kinds','mixed']:
 a=[r for r in rows if r[k]!=''];v=np.array([r[k] for r in a])
 print('climate boxes',k,len(a),np.percentile(v,[0,50,100]),'rho',spearmanr(v,[r['rugged'] for r in a]).statistic)
