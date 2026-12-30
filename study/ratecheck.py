from measurements import load,raw,blocks,span,np,json,save,new
rows=[]
for i in range(11,16):
 meta=json.load(open(new/f'{i}.summary'))
 years=meta['years']*.05
 h=load(i,'fixed');land=h>0;u=load(i,'fixed','late')*1000/years
 hand=load(i,'mechanics','startH')
 assert np.array_equal(hand,load(i,'fixed','parent')),f'handoff changed {i}'
 removal=(load(i,'fixed','gone')-load(i,'mechanics','startGone'))*1000/years
 assert removal.min()>=-1e-6
 dh=(h-hand)*1000/years
 r=span(h,land);mask=(blocks(land).mean(-1)>.6)&(r>=600)
 high=np.zeros_like(land);high[:496]=mask.repeat(8,axis=0).repeat(8,axis=1)
 for terrain,m in [('land',land),('rugged',high&land),('other',land&~high)]:
  a=dict(seed=i,terrain=terrain,years=years,cells=m.sum())
  for k,f in [('uplift',u),('basement_removal',removal),('elev_change',dh)]:
   a[k+'_mean']=f[m].mean()
   for q in [5,50,95,99,100]:a[k+str(q)]=np.percentile(f[m],q)
  rows.append(a)
  if terrain=='rugged':print(i,*[round(a[k],4) for k in ['uplift_mean','uplift95','basement_removal_mean','basement_removal95','elev_change_mean']])
save('fine-rates',rows)
