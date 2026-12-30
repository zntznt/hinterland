import {past,arc} from '../src/world/settings.mjs';
import {past as legacy,arc as oldArc} from '../../23-column/src/world/settings.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const g={N:160,X:Array.from({length:160},(_,i)=>i%16*30200),Y:Array.from({length:160},(_,i)=>Math.floor(i/16)*30200)};
for(const {plan} of JSON.parse(fs.readFileSync('angle/ledger.json'))){
 const seed=plan.seed;
 const build=f=>f(stream(seed,'setting'),bumps(seed),null,plan);
 const before=build(legacy),after=build(past);
 const a=before.on(g),b=after.on(g);
 const free=e=>e.held&&!e.peak;
 assert.equal(a.rises.filter(free).length,plan.events.filter(e=>e.type==='arc').length);
 assert(!b.rises.some(free));
 const fields=ground=>ground.rises.filter(e=>!free(e)).map(({from,to,U,rate})=>({from,to,U,rate}));
 assert.deepEqual(fields(a),fields(b));
 assert.deepEqual(a.book().volcanic,b.book().volcanic);
 assert.deepEqual(a.inland,b.inland);
 const old=build(oldArc),now=build(arc);
 assert.equal(old.line,now.line);
 assert.deepEqual(old.on(g).inland,now.on(g).inland);
 assert(now.on(g).rise.every(v=>v===0));
 console.log(seed,'OK');
}
