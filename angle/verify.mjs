import {history} from '../src/world/margin.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const old=JSON.parse(fs.readFileSync('../21-margin/margin/ledger.json'));
const rows=[],hashes=[];
for(const a of old){
 const i=a.plan.seed,b=JSON.parse(fs.readFileSync('angle/raw/'+i+'.json'));
 assert.deepEqual(b.plan,JSON.parse(JSON.stringify(history(i))));
 assert.equal(b.donor,a.donor);assert.equal(b.place,a.place);assert.equal(b.plan.shortening,a.plan.shortening);
 assert(Math.abs(b.years-b.plan.minimumYears)<.001);
 const bytes=fs.readFileSync('angle/raw/'+i+'.h');
 assert.equal(bytes.length,1600000);
 hashes.push(createHash('sha256').update(bytes).digest('hex')+'  angle/raw/'+i+'.h');
 rows.push(b);
 console.log(i,a.years/1e6,b.years/1e6,a.rivers,b.rivers);
}
fs.writeFileSync('angle/ledger.json',JSON.stringify(rows,null,2)+'\n');
fs.writeFileSync('angle/sha256.txt',hashes.join('\n')+'\n');
