import fs from 'node:fs';
import assert from 'node:assert/strict';
import {poolGeometry,exchange} from '../../src/world/marine-storage.mjs';

const path=new URL('../../docs/land/marine/replay.jsonl',import.meta.url);
const {cells,dx,inherited,crest,annualFresh,year,lastYear,worst}=JSON.parse(fs.readFileSync(path));
assert.equal(cells.length,1748);
assert.equal(new Set(cells.map(([i])=>i)).size,cells.length);
assert.ok(year===770&&lastYear===768&&worst<1&&inherited>=0&&annualFresh>0);
const pool=poolGeometry(cells.map(([,z])=>z),dx**2);
const capacity=pool.volume(0),secondsPerYear=365.25*86400;
console.log(JSON.stringify({capacity,inherited,annualFresh,year,lastYear,worst}));
function run(name,n,{start=inherited,sill=crest,width=500,river=annualFresh,sea=()=>0}){
  let state={water:start,marine:0},incoming=0,outgoing=0,tagOut=0,peak=0,first90=start>=.9*capacity?0:null;
  const years=40;
  for(let i=0;i<years*n;i++){
    state=exchange(pool,state,{crest:sill,width,sea:sea(i/n),fresh:river/secondsPerYear,seconds:secondsPerYear/n});
    incoming+=state.incoming;outgoing+=state.outgoing;tagOut+=state.tagOut;
    peak=Math.max(peak,state.marine);
    if(first90===null&&state.water>=.9*capacity)first90=(i+1)/n;
  }
  const {water,marine,level}=state;
  const waterError=start+river*years+incoming-outgoing-water,tagError=incoming-tagOut-marine;
  assert.ok(Math.abs(waterError)<10&&Math.abs(tagError)<10&&marine>=0&&marine<=water);
  const row={name,n,years,first90,water,level,marine,peak,incoming,outgoing,tagOut,waterError,tagError};
  console.log(JSON.stringify(row));
  return row;
}
const cases={
  inherited:{},empty:{start:0},deep:{sill:-2},dryDeep:{start:0,sill:-2},
  narrow:{start:0,sill:-2,width:100},noRiver:{start:0,sill:-2,river:0},
  pulse:{sea:t=>t<2?3:0},deepPulse:{sill:-2,sea:t=>t<2?3:0}
};
const results={};
for(const [name,options] of Object.entries(cases)){
  const rows=[12,48,192,768].map(n=>run(name,n,options));
  const [a,b,c,d]=rows;
  for(const field of ['water','incoming','marine']){
    const diff=x=>Math.abs(x[field]-d[field]);
    assert.ok(diff(c)<=diff(a)+1&&diff(c)<capacity*.001&&diff(c)<=1+.01*d[field],name+' '+field);
  }
  results[name]=d;
}
assert.equal(results.empty.incoming,0);
assert.equal(results.inherited.incoming,0);
assert.ok(results.dryDeep.first90<results.narrow.first90&&results.narrow.first90<results.empty.first90);
assert.ok(results.pulse.peak>results.pulse.marine&&results.pulse.tagOut>0);
assert.ok(results.noRiver.water<=capacity&&Math.abs(results.noRiver.marine-results.noRiver.water)<1);
assert.equal(results.deep.incoming,0);
assert.ok(Math.abs(inherited-capacity)/capacity<1e-5);
assert.ok(Math.abs(results.empty.first90-.9*capacity/annualFresh)<=1/768);
