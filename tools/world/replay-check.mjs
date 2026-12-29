// Compare the second JSON line between runtimes. No terrain cache.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import v8 from 'node:v8';
import assert from 'node:assert/strict';
import { runtime } from './runtime.mjs';
import { growLand, finish, keep, revive } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
import { water } from '../../src/world/water.mjs';

// A saved report can be checked without spending another generation.
if (process.argv[2] === '--verify') {
  const expected = JSON.parse(fs.readFileSync(new URL('./replay-311.json',import.meta.url)));
  const rows = fs.readFileSync(process.argv[3],'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line));
  assert.equal(rows.length,2,'Expected runtime and result rows');
  assert.equal(rows[0].math,expected.math,'Reference math profile mismatch');
  assert.deepEqual(rows[1],expected.fields);
  console.log('Seed 311 matched the 604 m reference on',rows[0].node,rows[0].platform,rows[0].arch);
} else {
  check();
}

function check() {
  const seed=311, dx=Number(process.argv[2] || 3020);
  assert.ok(Number.isFinite(dx) && dx>=604 && dx<=8000);
  const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
  const hash = (...arrays) => {
    const d=createHash('sha256');
    for (const a of arrays) d.update(a);
    return d.digest('hex');
  };
  console.log(JSON.stringify(runtime));
  const w=growLand(seed,place,past);
  const f=finish(w,dx);
  const saved=v8.deserialize(v8.serialize(keep(f)));
  const columns = ({offsets,times,keys,depth})=>hash(offsets,times,keys,depth);
  const result={seed,dx,coarse:hash(w.h,w.lem.down),inlets:hash(f.into.Q,f.into.P),
    bed:hash(f.h),strata:columns(saved.columns),cover:hash(f.L.loose,f.L.lava,f.L.gone),flow:hash(f.lem.down,f.lem.Q)};
  const waters = field => {
    const W=water(field);
    return hash(W.lake,W.flow,W.run,field.lem.down);
  };
  result.water=waters(f);
  const restored = revive(seed,place,past,dx,saved);
  assert.equal(columns(keep(restored).columns),result.strata);
  assert.equal(waters(restored),result.water);
  console.log(JSON.stringify(result));
}
