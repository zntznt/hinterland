"""Report 45's international arc predicate. No Australian catchments qualify."""
import csv,re,sys,math,hashlib,statistics as st
from pathlib import Path
from collections import defaultdict
path=Path(sys.argv[1])
assert hashlib.sha256(path.read_bytes()).hexdigest()=='28773f16552fdf5aa7a76215aa493e1b0fa980dff63c84988144619e7c69acb7'
samples=defaultdict(list)
for a in csv.DictReader(path.open()):
 c,n=a['CNTRY'],a['REGION_INT'].strip()
 if ((c in ('CHL','PER','ECU','BOL','COL') and not re.search('Napo|Patagonia',n))
    or (c=='ARG' and re.search('Central Andes|Toro',n)) or 'Washington Cascades' in n or c in ('GTM','PAN')):
  rate=float(a['EBE_MMKYR'] or 0)
  if rate>0:samples[a['STUDYID']].append((a,rate))
rows=[]
for k,s in sorted(samples.items()):
 if len(s)<5:continue
 r=s[0][0]
 # 160 g/cm2 divided by 2.7 g/cm3 gives cm. Convert to mm then divide by mm/kyr.
 years=[160/2.7*10*1000/v for _,v in s]
 rows.append(dict(id=k,author=r['AUTHOR'],year=r['PUBYEAR'],basins=len(s),median_mm_kyr=st.median(v for _,v in s),
   approx_shortest_years=min(years),approx_median_years=st.median(years),approx_longest_years=max(years)))
rates=[r['median_mm_kyr'] for r in rows];med=[r['approx_median_years'] for r in rows]
assert len(rows)==31 and round(st.median(rates))==69 and round(st.stdev(map(math.log,rates)),2)==1.23
print(len(rows),sum(r['basins'] for r in rows),st.median(rates),min(med),st.median(med),max(med),sum(x<100000 for x in med))
with open('column/raw/times.csv','w') as f:
 w=csv.DictWriter(f,rows[0],lineterminator='\n');w.writeheader()
 for r in rows:w.writerow({k:round(x,2) if isinstance(x,float) else x for k,x in r.items()})
