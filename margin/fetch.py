from pathlib import Path
import sys,zipfile,gzip
root=Path('margin/raw')
with zipfile.ZipFile(root/(sys.argv[1]+'.zip')) as z:
 for k in z.namelist():
  p=Path(k)
  if k.endswith('.h.gz'):(root/p.stem).write_bytes(gzip.decompress(z.read(k)))
  if p.stem.isdigit() and k.endswith('.json'):(root/p.name).write_bytes(z.read(k))
