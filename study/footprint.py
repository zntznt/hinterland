from measurements import load, blocks,span,np,save,stages,file
rows=[]
def flags(h):
 land=h>0; valid=blocks(land).mean(-1)>.6
 return valid,valid&(span(h,land)>=600)
for i in range(11,16):
 for x,y in [*zip(stages,stages[1:]),('old','fixed')]:
  if not file(i,x).exists() or not file(i,y).exists():continue
  a,b=load(i,x),load(i,y);m,s=flags(a);n,t=flags(b)
  counts=dict(became_water_dominated=(s&~n).sum(),lost_relief=(s&n&~t).sum(),kept=(s&t).sum(),gained_relief=(m&~s&t).sum(),new_land_rugged=(~m&t).sum())
  assert counts['became_water_dominated']+counts['lost_relief']+counts['kept']==s.sum()
  assert counts['kept']+counts['gained_relief']+counts['new_land_rugged']==t.sum()
  rows.append(dict(seed=i,start=x,end=y,initial=s.sum(),final=t.sum(),**counts))
save('footprint',rows)
