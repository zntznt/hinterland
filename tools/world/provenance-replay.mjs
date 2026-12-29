import fs from 'node:fs';
import assert from 'node:assert/strict';
import {provenance} from '../../src/world/provenance.mjs';

export function traceBasin({seed,east,initial,solve,dt,input,inspect,g,S}){
  const read=name=>JSON.parse(fs.readFileSync(new URL('../../docs/land/marine/'+name+'.jsonl',import.meta.url)));
  const region=read('sources'),opening=read('replay');
  const {columns,clock}=region;
  const {sill,year}=opening;
  assert.ok(region.seed===seed&&region.east===east&&columns.length===g.N&&region.dx===g.dx);
  const {rock}=S.on(g,false,clock);
  for(const [i,[gone,runs,surface,deep]] of columns.entries()){
    function at(z){
      for(const [key,h] of runs){
        if(z<h)return key==='inherited'?'loose':key;
        z-=h;
      }
      return rock(i,gone+z).key;
    }
    assert.equal(at(0),surface,'Surface mismatch '+i);
    assert.equal(at(10),deep,'Contact mismatch '+i);
  }
  const ratio=process.argv.includes('--sorted')?4:1;
  const spacing=process.argv.includes('--fine-rock') ? .0625 : .25;
  const years=process.argv.includes('--annual')?1:2;
  const tracer=provenance({columns,area:g.dx**2,rock,imports:input.P,sill,ratio,spacing});
  let state=initial,firstWet=null;
  for(let t=years;t<=year;t+=years){
    state=solve(state,years/dt,4,tracer);
    if(state.lem.wet[sill]&&firstWet===null)firstWet=t-years;
    if(t===2||t===100||t===year){
      const r=tracer.report();
      const total=v=>v.reduce((a,b)=>a+b,0);
      assert.ok(Math.abs(total(r.marine)+total(r.edge)-state.exported)<1);
      assert.ok(Math.abs(total(r.waiting)-state.pending)<1);
      assert.ok(Math.abs(total(r.lake)-total(state.placed)*g.dx**2)<1);
      console.log(JSON.stringify({seed,t,ratio,spacing,...r},(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v));
    }
  }
  const {l}=inspect(state);
  if(years===1){
    console.log(JSON.stringify({years,firstWet:firstWet??(l.wet[sill]?year:null),
      wetAtEnd:Boolean(l.wet[sill]),height:state.h[sill]}));
    return;
  }
  for(const [i,z] of opening.cells){
    assert.equal(state.h[i],z);
    assert.equal(l.wet[i],1);
  }
}
