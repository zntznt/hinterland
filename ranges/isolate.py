# Matched absence for 2113. The base lacked a depth match while the
# compression run gained one. Disable only its marker activation.
from pathlib import Path
import subprocess
p=Path('ranges/raw/isolated');p.mkdir(exist_ok=True)
subprocess.run('git archive e17a6aa src/world ranges/grow.mjs trial/donors.json | tar -x -C '+str(p),shell=True,check=True)
f=p/'ranges/grow.mjs'
s=f.read_text().replace('[2113,2118,2104]','[2113]').replace("const prefix=stage==='all'?'':stage+'-';","const prefix='isolated-';").replace('{outside:{records}}','{outside:{records},locate:()=>false,datum:{omitted:true}}')
f.write_text(s)
