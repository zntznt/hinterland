from pathlib import Path
import numpy as np,csv,json
rows={r['name']:r for r in csv.DictReader(open('trial/times.csv'))}
assert len(rows)==30
def save(name,items):
 with open('trial/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(items[0]),lineterminator='\n');w.writeheader();w.writerows(items)
changes=[];ledger=[]
for seed in range(11,17):
 def row(mode):return rows[str(seed)+'-'+mode]
 def value(mode,k):return float(row(mode)[k])
 def grid(mode):
  return np.fromfile('trial/raw/'+str(seed)+'-'+mode+'.h','f').reshape(500,800)
 base=grid('base')
 for mode in ['base','width','river','both']:
  m=json.load(open(f'trial/raw/{seed}-{mode}.h.json'))
  assert abs(m['elapsed']-m['years'])<.01
  assert all(65000<=x<= (350000 if mode in ('width','both') else 200000) for x in m['widths'])
  a=grid(mode);assert np.isfinite(a).all()
  b=a[:496].reshape(62,8,100,8);axes=(1,3)
  blocks=(b>0).mean(axes)>.6
  rugged=((b.max(axes)-np.where(b>0,b,np.inf).min(axes))>=600)&blocks
  assert abs(100*rugged.sum()/blocks.sum()-value(mode,'rugged'))<.00001
  ledger.append(dict(seed=seed,mode=mode,years=m['years'],widths_km=' '.join(str(round(x/1000,2)) for x in m['widths']),external=len(m['inputs']),parent_last_mud_m3_yr=sum(x[-1] for x in m['inputs']),rugged_blocks=rugged.sum(),land_blocks=blocks.sum(),land_flip_pct=round(100*((base>0)!=(a>0)).mean(),3),mean_abs_dz_m=round(float(abs(base-a).mean()),3),core_shift_km=round(np.hypot(value(mode,'x')-value('base','x'),value(mode,'y')-value('base','y'))*.604,2)))
 for k in ['rugged','land_km2','good_equiv_km2','people_land','people_all','messages_all']:
  short,b,w,r,t=[value(mode,k) for mode in ['seq','base','width','river','both']]
  changes.append(dict(seed=seed,metric=k,old_short=short,full=b,width=w,river=r,both=t,long_minus_short=round(b-short,6),width_alone=round(w-b,6),river_alone=round(r-b,6),combined=round(t-b,6),interaction=round(t-w-r+b,6)))
save('effects',changes);save('audit',ledger)
