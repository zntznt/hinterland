"""Read the original international export locally only. See 45 and column/times.py."""
import csv,re,sys,math,statistics as st,hashlib,collections
from pathlib import Path
p=Path(sys.argv[1])
assert hashlib.sha256(p.read_bytes()).hexdigest()=='28773f16552fdf5aa7a76215aa493e1b0fa980dff63c84988144619e7c69acb7'
g=collections.defaultdict(list)
for a in csv.DictReader(p.open()):
 c,n=a['CNTRY'],a['REGION_INT'].strip()
 if (c in ('TWN','NPL','BTN','CHE','AUT','GEO','AZE','NZL') or
    any(c==c0 and re.search(pat,n) for c0,pat in [('IND','Himachal|Garhwal|Uttarakhand|Sikkim|Indian Him|Mohand|Upper Ganges'),('ITA','Alp|Apenn|Appenn|Venosta'),('FRA','Alps'),('IRN','Zagros'),('CHN','Longmen|Himalayan|Namche')])):
  r=float(a['EBE_MMKYR'] or 0)
  if r>0:g[a['STUDYID']].append(r)
a=[v for v in g.values() if len(v)>=5]
rates=list(map(st.median,a));times=[st.median(160/2.7*1e4/r for r in v) for v in a]
print(sum(map(len,g.values())),len(a),st.median(rates),st.stdev(map(math.log,rates)),min(times),st.median(times),max(times),sum(t<10000 for t in times))
assert len(a)==63 and round(st.median(rates))==594
