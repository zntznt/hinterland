from pathlib import Path
import numpy as np,csv,base64,json
from scipy.stats import mode
counts=np.load('cover/raw/counts.npy')
meta={};rows=[]
for i,r in enumerate(csv.DictReader(open('climates/coasts.csv'))):
 k=r['key'];rec=json.load(open('src/world/years/'+k+'.json'))
 land=np.array(rec['land'],bool)
 t=np.frombuffer(base64.b64decode(rec['data']),'<i2').reshape(2,124,12,40)[1][:,:,land]/10
 support=(counts[i][:,:,:,land]>0).all((2,3))
 repeated=(t==mode(t,axis=0).mode).mean((1,2))>.5
 ok=support[1]&~repeated
 valid=ok&support[0]
 monthly=t.mean(2);year=np.arange(124)
 early=ok&(year<30);modern=ok&(year>=110)&(year<120)
 trend=np.polyfit(year[ok],monthly[ok],1)
 base=monthly[early].mean(0) if early.any() else trend[0]*14.5+trend[1]
 shift=base-monthly[modern].mean(0)
 meta[k]=dict(shift=shift.tolist(),valid=np.where(valid)[0].tolist())
 a=monthly[valid].mean(1);z=year[valid]
 pred=np.polyval(np.polyfit(z,a,1),z)
 rows.append([k,round(monthly[110:120].mean()-monthly[:30].mean(),3),repeated.sum(),early.sum(),modern.sum(),round(shift.mean(),3),valid.sum(),round(a.std(),3),round((a-pred).std(),3),round(pred.var()/a.var(),3)])
with open('cover/filter.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('key rawDifference repeat early modern shift usable sd residualSD trendVarianceShare'.split());w.writerows(rows)
Path('src/world/era.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
print(np.median(np.array(rows)[:,1:].astype(float),axis=0))
