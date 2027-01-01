import zipfile,gzip
from pathlib import Path
d=Path('year/raw')
for p in d.glob('fleet-*.zip'):
 with zipfile.ZipFile(p) as z:
  for n in z.namelist():
   if not n.startswith(('fleet-results/before-','fleet-results/trial-','fleet-results/comb-','fleet-results/probe-')):continue
   out=d/Path(n.removesuffix('.gz')).name
   if out.exists():continue
   val=z.read(n)
   out.write_bytes(gzip.decompress(val) if n.endswith('.gz') else val)
