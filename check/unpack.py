import gzip,zipfile,json,hashlib
from pathlib import Path
d=Path('check/raw')
for f in d.glob('fleet-*.zip'):
 with zipfile.ZipFile(f) as z:
  for name in z.namelist():
   if not name.startswith('fleet-results/default-'):continue
   dest=d/Path(name.removesuffix('.gz')).name
   if dest.exists():continue
   a=z.read(name);a=gzip.decompress(a) if name.endswith('.gz') else a
   if int(dest.stem.split('-')[1])<84000 and dest.suffix in ['.h','.rain']:
    assert a==(Path('../31-rain/rain/raw')/dest.name.replace('default','both')).read_bytes(),dest
   dest.write_bytes(a)
