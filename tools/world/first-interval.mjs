// Branch at the first fine solve, before shoreline erosion and marine feedback.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {growLand,finish} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const stop=Symbol(),dx=Number(process.argv[2]);
assert.ok(dx>=604 && dx<=3020);
function diff(a,b) {
  let max=0,at=-1,abs=0,over=0;
  for(let i=0;i<a.length;i++){
    const d=Math.abs(a[i]-b[i]);abs+=d;
    if(d>max){max=d;at=i;}
    if(d>1)over++;
  }
  assert.ok(Number.isFinite(abs));
  return {max,at,mean:abs/a.length,over};
}
for(const seed of [311,548]){
  const w=growLand(seed,place,past);
  assert.ok(!w.S.burst);
  let baseline,graph;
  function beforeSolve({epoch,dt,sea,h,rise,rock,runoff,open,lem}) {
    assert.equal(epoch,1);
    for(const mode of ['single','fixed','mobile']){
      const n=mode==='single'?1:2, u=rise.map(x=>x/n), z=h.slice();
      const m=lem.fork({bounded:true,rewet:true});
      let changes=0;
      for(let t=0;t<n;t++){
        m.step(z,dt/n,{rise:u,rock,runoff,open,sea,keep:t>0 && mode==='fixed',epoch,nonlinear:'newton'});
        if(!graph)graph=m.down.slice();
        if(!t)assert.deepEqual(graph,m.down);
      }
      if(!baseline)baseline=z;
      for(let i=0;i<m.N;i++)changes+=+(graph[i]!==m.down[i]);
      console.log(JSON.stringify({seed,dx,mode,changes,bed:diff(baseline,z)}));
    }
    throw stop;
  }
  try {finish(w,dx,{movingSills:true,projectedWet:true,forwardOnly:true,beforeSolve});assert.fail();}
  catch(e){if(e!==stop)throw e;}
}
