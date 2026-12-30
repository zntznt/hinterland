from pathlib import Path
import sys,zipfile,gzip
root=Path('angle/raw')
kind=sys.argv[2]
with zipfile.ZipFile(root/(sys.argv[1]+'.zip')) as z:
 for k in z.namelist():
  p=Path(k)
  if k.endswith('.h.gz'):(root/p.stem).write_bytes(gzip.decompress(z.read(k)))
  if k.endswith('.json') and (p.stem.isdigit() or p.stem=='pool'):
   (root/(('old-' if kind=='old' else '')+p.name)).write_bytes(z.read(k))
