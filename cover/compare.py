from peaks import *
def write(name,rows):
 with open('cover/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(rows[0]),lineterminator='\n');w.writeheader();w.writerows(rows)
def peaks_all(h):
 z=h[1:498:3,1:798:3]
 sel=(z-maximum_filter(z,footprint=ring)>=300)&(z==maximum_filter(z,3))
 sel[:4]=sel[-4:]=False;sel[:,:4]=sel[:,-4:]=False
 return sel,z
out=[];points=[]
base=Path('cover/raw')
for r in lands('new',base):
 seed=r['seed'];p=base/f'all-{seed}'
 h=np.fromfile(p.with_suffix('.h'),'f').reshape(500,800)
 age,lava,km,holds,Q,lake=np.fromfile(p.with_suffix('.layers'),'f').reshape(6,166,266)
 assert np.isfinite([age,lava,km,holds,Q,lake]).all()
 sel,z=peaks_all(h)
 plan=json.load(open(p.with_suffix('.json')))['plan']
 overlaps=sum(e['start']-e['end'] for e in plan['events'] if e['type']=='arc')-plan['arcYears']/1e6
 row=dict(r,arcMyr=plan['arcYears']/1e6,overlapMyr=round(overlaps,2))
 for tag,mask in [('land',z>0),('sub',z<0)]:
  ok=sel&mask
  row[tag]=int(ok.sum())
  for k,m in [('lava',lava>0),('old',(lava>0)&(age>2.58)),('deep',lava>=300)]:
   row[tag+'_'+k]=int((ok&m).sum())
  for y,x in zip(*np.where(ok)):
   points.append(dict(seed=seed,side=tag,x=1+3*x,y=1+3*y,h=round(float(z[y,x]),1),age=round(float(age[y,x]),4),lava=round(float(lava[y,x]),1)))
 out.append(row)
print('n',len(out))
for tag in ['land','sub']:
 print(tag,{k:sum(r[k] for r in out) for k in out[0] if k.startswith(tag)})
write('terrain',out);write('points',points)
real=list(csv.DictReader(open('balance/real.csv')))
old=[r for r in csv.DictReader(open('years/terrain.csv')) if r['sample']=='new']
summ=[]
for name,data in [('real',real),('old',old),('new',out)]:
 for omit in [False,True]:
  a=[r for r in data if not omit or r.get('arm',r.get('margin')) not in ['sam','Central Andes']]
  b=dict(sample=name,noSA=omit,n=len(a),high=sum(float(r['mean'])>1000 for r in a))
  for k in ['mean','rugged','sea','ocean604','largest1','largest3']:
   b[k]=' / '.join(f'{v:.2f}' for v in np.percentile([float(r[k]) for r in a],[0,50,100]))
  summ.append(b)
write('summary',summ)
