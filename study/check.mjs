import assert from 'node:assert/strict';
import {past as old} from './raw/251b391/src/world/settings.mjs';
import {past} from '../src/world/settings.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import {design} from './episodes.mjs';
const g={N:800,X:[],Y:[]};
for(let i=0;i<g.N;i++){g.X.push(i%40*12080);g.Y.push(Math.floor(i/40)*15100)}
function sample(seed,setting){
 const S=setting(stream(seed,'setting'),bumps(seed));
 const {rises,book}=S.on(g);
 const h=g.X.map((x,i)=>S.first(x,g.Y[i]));
 const b=book(), lava=new Float64Array(g.N);
 if(S.burst)for(let t=0;t<200;t++) S.burst(S.years*t/200,S.years/200,h.slice(),lava,g);
 return {name:S.name,years:S.years,Te:S.Te,h,rises:rises.map(({k,...e})=>e),lava,lid:b.lid,volcanic:b.volcanic};
}
for(const seed of [11,12,13,14,15,16,311,548]){
 assert.deepEqual(sample(seed,old),sample(seed,past));
 if(seed>16)continue;
 const a=sample(seed,design(seed,false).setting),b=sample(seed,design(seed,true).setting);
 for(const k of ['h','lid','Te','years'])assert.deepEqual(a[k],b[k]);
 const e=design(seed,true).plan.events.find(v=>!v.main);
 const i=b.rises.findIndex(q=>q.from===a.years-e.start*1e6&&q.to===a.years-e.end*1e6);
 assert(i>=0);const [extra]=b.rises.splice(i,1);
 assert.deepEqual(a.rises,b.rises);
 const nonzero=extra.U.filter(x=>x!==0).length;
 assert(nonzero>0);console.log(seed,'extra cells affected',nonzero,'additional sampled cone cells',b.lava.filter((x,i)=>x>a.lava[i]).length);
}
