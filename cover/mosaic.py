from plants import *
def stats(sample,seed,key,veg,rugged):
 pairs=mixed=0
 for a in [veg,veg.T]:
  ok=(a[1:]!='')&(a[:-1]!='')
  pairs+=int(ok.sum());mixed+=int((ok&(a[1:]!=a[:-1])).sum())
 counts={k:int((veg==k).sum()) for k in 'ABCDEFGH'}
 return dict(sample=sample,seed=seed,key=key,rugged=round(float(rugged),3),kinds=sum(n>0 for n in counts.values()),edges=pairs,mixed=round(100*mixed/pairs,3) if pairs else '',cells=sum(counts.values()),**counts)
def blocks(a):return a[:165,:265].reshape(33,5,53,5).transpose(0,2,1,3)
def world(r,aux):
 seed=r['seed'];prefix=root/('all-'+seed)
 z=np.fromfile(prefix.with_suffix('.h'),'f').reshape(500,800)[1:498:3,1:798:3]
 age,lava,km,soil,Q,lake=np.fromfile(prefix.with_suffix('.layers'),'f').reshape(6,166,266)
 key=r['key'];lat=float(boxes[key]['lat'])
 month=np.fromfile(root/(seed+'.climate'),'f').reshape(24,166,266)
 # Equivalent channel area in each support cell assuming a single crossing.
 width=np.where(Q>=.5,8.29*Q**.543,0)
 area=np.where((z>0)&(lake<=0),1-np.minimum(1,width/1812),0.)
 valid=(blocks(area).mean((2,3))>.6)
 def avg(a):
  b=blocks(area);return (blocks(a)*b).sum((2,3))/np.where(valid,b.sum((2,3)),1)
 h=avg(z);cap=avg(soil);clim=np.array([avg(m) for m in month])
 good=valid&(cap>0);batch=[];sup=aux[key]
 for y,x in zip(*np.where(good)):
  site=clim[:,y,x]
  batch.append(inputs(lat+(151-(y*5+2.5)*1.812)/111.32,0,h[y,x],site[:12],site[12:],sup[:12],sup[12:],cap[y,x]*np.array([.2,.8])))
 veg=np.full(good.shape,'',dtype='U1')
 idx=np.arange(good.sum())
 # Keep one record per climate block. Water and bare substrate have no terrestrial simulation.
 return veg,good,batch,int((valid&~good).sum())
def reference():
 with Dataset(root/'vegtype_5min.nc') as d:
  grid=d['vegtype'][0,0].filled(0).astype(int)
 lut=np.array(['']+list(R))
 for r in csv.DictReader(open('balance/real.csv')):
  lat,lon=float(r['lat']),float(r['lon'])
  y=lat+(151-(np.arange(33)+.5)*9.06)/111.32
  x=lon+((np.arange(53)+.5)*9.06-241.6)/(111.32*np.cos(np.radians(lat)))
  a=grid[((90-y)*12).astype(int)[:,None],((180+x)*12).astype(int)%4320]
  veg=lut[np.where((a>0)&(a<=15),a,0)]
  yield stats('real',r['seed'],r['arm'],veg,r['rugged'])
if __name__=='__main__':
 aux=json.load(open(root/'ancillary.json'));allrows=[];cases=[];batch=[]
 for r in csv.DictReader(open('cover/terrain.csv')):
  veg,mask,records,missing=world(r,aux)
  cases.append((r,veg,mask,missing));batch.extend(records)
 print('Evaluating',len(batch),'locations',flush=True)
 results=execute(batch);offset=0
 for r,veg,mask,missing in cases:
  n=mask.sum();veg[mask]=results[offset:offset+n];offset+=n
  np.save(root/(r['seed']+'.cover.npy'),veg)
  row=stats('generated',r['seed'],r['key'],veg,r['rugged'])
  row['no_storage']=missing;allrows.append(row)
 assert offset==len(results)
 write('generated',allrows);ref=list(reference());write('observed',ref)
 for sample in [allrows,ref]:
  for k in ['kinds','mixed']:
   a=[r for r in sample if r[k]!=''];v=np.array([r[k] for r in a])
   print(a[0]['sample'],k,len(a),np.percentile(v,[0,50,100]),'rho',spearmanr(v,[r['rugged'] for r in a]).statistic)
