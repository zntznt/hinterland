import assert from 'node:assert/strict';
import {compact,parcels,burialProfile} from '../../src/world/burial.mjs';
import {sectionVoid,straitStep} from '../../src/world/strait.mjs';
import {poolGeometry} from '../../src/world/marine-storage.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const source={weight:1,cap:4,events:[[0,'river',3],[1e6,'river',1002],[6e6,'cut',1001]]};
const input={sources:[source],clock:7e6,year:100,before:{cap:4},after:{cap:3},fine:[[7e6+50,'cut',1]]};
const p=parcels(input);
assert.equal(p.length,3);
close(p[0].peak,1002.5);
close(p[0].age,7e6+100);
const fresh=parcels({...input,sources:[{weight:1,cap:4,events:[[7e6,'river',4]]}]});
assert.ok(fresh[0].peak<p[0].peak&&fresh[0].dose<p[0].dose);
const c=compact(p,{mud:1});
assert.ok(c.height<3&&c.beds[0].bond>0);
close(c.solid,c.beds.reduce((s,b)=>s+b.thickness*(1-b.phi),0));
close(c.height+c.expelled,3);
const mechanical=compact(p,{mud:1,bondYears:Infinity});
assert.equal(mechanical.beds[0].bond,0);
close(mechanical.height,c.height);
const m={length:1000,top:6,floor:-1,maxWidth:3020,porosity:.4,drag:.004,critical:8,
  looseRate:.02,looseCritical:5,bedRate:.004,bankRate:.02,looseBankRate:.05,settling:5};
m.profile=burialProfile(c,0,m,1);
const pool=poolGeometry([-10],1e8);
const state={water:pool.volume(3),marine:0,width:500,crest:0};
const step=straitStep(pool,state,{seconds:86400,sea:0,fresh:0},m);
close(sectionVoid(step.next,m)-sectionVoid(state,m),step.toSea);
close(step.bed,-step.next.crest*500000*(1-c.beds[0].phi));
assert.ok(step.banks>0);
assert.throws(()=>compact(p,{mud:2}),RangeError);
assert.throws(()=>parcels({...input,after:{cap:4}}),/Mismatched/);
console.log('Reburial, erosion, retained ages, pore loss, solids and channel budgets passed.');
const mixed=parcels({clock:20,year:4,sources:[
  {weight:1,cap:4,events:[[2,'river',2],[15,'river',2]]},
  {weight:3,cap:4,events:[[1,'lava',5],[10,'lake',4]]}
],before:{cap:4},after:{cap:4},fine:[[21,'cut',.25],[22,'marine',.25]]});
assert.equal(mixed[0].age,2);
assert.equal(mixed[1].age,9);
assert.equal(mixed[2].age,22);
assert.equal(mixed.at(-1).kind,'lake');
close(mixed.reduce((s,p)=>s+p.h,0),4);
const stock={...state,crest:.5,cover:150000};
close(sectionVoid(state,m)-sectionVoid(stock,m),stock.cover);
const covered=straitStep(pool,stock,{seconds:86400,sea:0,fresh:0},m);
assert.ok(covered.stripped>0&&covered.bed===0&&covered.banks===0);
close(sectionVoid(covered.next,m)-sectionVoid(stock,m),covered.toSea);
console.log('Weighted transfer, surviving grains, lava and fresh cover passed.');

// The native merged run timestamp is younger than its oldest survivors.
import {layers} from '../../src/world/land.mjs';
const trace=new Map([[0,[]]]);
const L=layers({N:1},{on:()=>({})},false,0,trace);
L.add(0,1,'river',1);
L.add(0,2,'river',2);
L.settle([2],[3],[0],3,[0]);
assert.deepEqual(L.columns[0],[2,'river',2]);
assert.deepEqual(trace.get(0),[[1,'river',1],[2,'river',2],[3,'cut',1]]);
const preserved=parcels({sources:[{weight:1,events:trace.get(0),cap:2}],clock:3,year:0,
  before:{cap:2},after:{cap:2},fine:[]});
assert.deepEqual(preserved.map(p=>p.age),[1,2]);
console.log('Native coalescence preserved, unmerged deposition ages recovered.');
