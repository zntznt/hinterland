from pathlib import Path
import numpy as np,subprocess
# Isolated reference integrator from basin screen against JS, no basin data.
s=Path('rain/basins.py').read_text()
from scipy.special import gamma,gammainc
exec(s[s.index('def storm'):s.index('rows=[]')])
A=np.geomspace(1e-7,1e6,5000)
script="""import {stormFactor} from './src/world/storm.mjs';
for(const p of JSON.parse(process.argv[1]))console.log(stormFactor(1,p)*p*1e6);"""
import json
actual=np.fromstring(subprocess.check_output(['node','--input-type=module','-e',script,json.dumps(A.tolist())]),sep='\n')
print('max relative error',max(abs(actual/storm(1,A)-1)))
assert np.allclose(actual,storm(1,A),rtol=1e-6,atol=0)
