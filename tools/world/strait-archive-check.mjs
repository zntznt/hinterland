// Pipe the local replay into this check against the Windows snapshot.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const parse=file=>fs.readFileSync(file,'utf8').trim().split('\n').map(line=>JSON.parse(line));
const geology=process.argv.includes('--material');
const burial=process.argv.includes('--burial');
const file=burial?'burial':geology?'material':'strait';
const ref=parse(new URL('../../docs/land/marine/'+file+'.jsonl',import.meta.url));
const current=parse(0);
if(burial)assert.equal(ref.length,64);
else if(geology){
  const snapshot=JSON.parse(fs.readFileSync(new URL('../../docs/land/marine/column.jsonl',import.meta.url)));
  assert.equal(ref.length,4*(9+snapshot.controls.length));
}else assert.equal(ref.length,40);
assert.equal(current.length,ref.length);
for(const [i,a] of ref.entries()){
  const b=current[i];
  assert.deepEqual(Object.keys(a),Object.keys(b));
  for(const key of Object.keys(a)){
    if(a[key]===null||key==='name'||key==='n'||key.startsWith('first')){
      assert.equal(b[key],a[key]);
    }else{
      const length=['level','width','crest','maxCrest'].includes(key);
      assert.ok(Number.isFinite(b[key])&&Math.abs(a[key]-b[key])<=(length?1e-9:.001),
        a.name+' '+a.n+' '+key);
    }
  }
}
console.log(ref.length+' strait runs agree with the archive within 1 nm and 0.001 m³. Event samples match.');
