"""Verify the sample identity, saved grids, and matched plans of all 84 runs."""
import csv, json, hashlib
from pathlib import Path
from collections import Counter
import numpy as np
rows=list(csv.DictReader(open('balance/worlds.csv')))
assert Counter(r['arm'] for r in rows)=={'default':24,'band':24,'all':36}
prior=Path('../32-margins/check/raw')
expected={start+i for start in (83000,84000) for i in range(1,13)}
for arm in ('default','band','all'):
 actual={int(r['seed']) for r in rows if r['arm']==arm}
 assert actual==expected.union(range(85001,85013) if arm=='all' else [])
for r in rows:
 arm=r['arm'];seed=int(r['seed'])
 folder=prior if arm=='default' else Path('balance/raw')
 base=folder/f'{arm}-{seed}'
 h=base.with_suffix('.h').read_bytes()
 assert len(h)==800*500*4 and hashlib.sha256(h).hexdigest()==r['sha256']
 assert np.isfinite(np.frombuffer(h,'<f4')).all()
 meta=json.load(base.with_suffix('.json').open())
 assert meta['seed']==seed and meta['ocean']>0 and float(r['ocean604'])>0
 if seed in expected:
  old=json.load((prior/f'default-{seed}.json').open())
  assert all(meta[k]==old[k] for k in ('plan','years','donor','place','east','seed'))
real=list(csv.DictReader(open('balance/real.csv')))
assert len(real)==127 and sum(r['arm']=='sam' for r in real)==21
print(len(rows),'maps verified, all matched plans intact, every map has ocean')
