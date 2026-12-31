"""Validate the committed comparisons and tabulate effective subtype diversity."""
import math,hashlib,csv,json,statistics
from pathlib import Path
root=Path('climates')
rows=list(csv.DictReader((root/'results.csv').open()))
ctrl=rows[:4];sample=rows[4:16];real=rows[16:]
assert [x['name'] for x in rows]==['in','na','cl','no']+list(map(str,range(83001,83013)))+['mexico','japan','afghanistan','poland']
assert len({r['sha256'] for r in rows})==20
for x in rows:
 name=x['name'];p=root/'raw'/name
 assert hashlib.sha256(p.with_suffix('.h').read_bytes()).hexdigest()==x['sha256']
 if x not in real:
  assert float(x['ocean'])>0 and int(x['shift'])==0
  j=json.load(p.with_suffix('.json').open())
  if x in ctrl:
   assert j['seed']==83000 and j['plan']==json.load((root/'raw/in.json').open())['plan'] and j['donor']=='in'
  else: assert j['donor']==j['place'] and j['seed']==int(name)
 nums=[int(k.split('=')[1]) for k in x['zone_cells'].split()]
 assert len(nums)==int(x['zones']) and sum(nums)==round(4000*float(x['land']))
 f=[v/sum(nums) for v in nums]
 x['equiv']=math.exp(-sum(p*math.log(p) for p in f));x['top']=max(f)*100
print('Unique climate records',len(set(r['climate'] for r in sample)),'east',sum(r['sea']=='E' for r in sample))
print('Equivalent zones',statistics.median(x['equiv'] for x in sample))
with (root/'ALL.md').open('w') as out:
 print('# Land and climate by frame\n\nEach group uses the same 604 m cells and 483 × 302 km extent. Heights average land only. Rain is annual mm over land. The last column gives the percentage of land covered by the most widespread Köppen subtype. Effective count is exp of Shannon entropy over subtype area shares. A value of 3 means the same diversity as three equally common types. This additional diagnostic gives small patches less influence.\n',file=out)
 for title,group in [('Twelve consecutive draws',sample),('Real windows',real),('Same geology and exterior rivers',ctrl)]:
  print('## '+title+'\n\n| Frame | Sea | Land % | Mean m | Rugged % | High flat % | Plains | Biggest % | Rain | Zones | Effective | Largest type |\n|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|',file=out)
  for r in group:
   label=(r['name']+' ' if r in sample else '')+r['climate']
   print('| '+label+' | '+(r['sea'] or '–')+' | '+' | '.join(format(float(r[k]),fmt) for k,fmt in zip('land mean rugged flat plains biggest annual zones equiv'.split(),['.1f','.0f','.1f','.2f','.0f','.1f','.0f','.0f','.2f']))+f" | {r['dominant']} {r['top']:.1f}% |",file=out)
  if group is not ctrl:print(file=out)
