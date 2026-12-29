// Move the southern fine boundary without changing the visible sheet.
// A new handoff can change climate, incoming supplies and outlet conditions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {growLand,finish,SHEET} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
import {water} from '../../src/world/water.mjs';
const dx=Number(process.argv[2]), short=process.argv.includes('--first'), stop=Symbol();
assert.ok([3020,604].includes(dx));
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
for(const seed of [311,548]){
  const w=growLand(seed,place,past);
  assert.ok(!w.S.burst);
  const base=new Map();
  for(const extension of [0,15100,30200]){
    function measure(stage,g,h,lem,run,lake) {
      const {X,Y,N}=g;
      const old=base.get(stage);
      let cells=0,links=0,shore=0,over=0,max=0,sum=0,volume=0,wet=0,common=0,either=0,runDiff=0;
      for(let i=0;i<N;i++) {
        if(X[i]<0 || X[i]>=SHEET.w || Y[i]<0 || Y[i]>=SHEET.h) continue;
        cells++;
        if(lake) volume+=lake[i]*dx*dx;
        if(lem) wet+=lem.wet[i];
        if(!old) continue;
        assert.ok(X[i]===old.X[i] && Y[i]===old.Y[i]);
        const diff=Math.abs(h[i]-old.h[i]);
        sum+=diff; max=Math.max(max,diff); if(diff>1) over++;
        if(run && old.run[i]!==run[i]) runDiff++;
        if(lem){
          if(lem.down[i]!==old.down[i]) links++;
          if(lem.wet[i]!==old.wet[i]) shore++;
        }
        if(lake) {
          if(lake[i] || old.lake[i]) either++;
          if(lake[i] && old.lake[i]) common++;
        }
      }
      assert.ok(Number.isFinite(sum+volume) && cells);
      if(!old) base.set(stage,{X,Y,cells,h:h.slice(),down:lem?.down.slice(),wet:lem?.wet.slice(),run:run?.slice(),lake});
      else assert.equal(cells,old.cells);
      console.log(JSON.stringify({seed,dx,extension,stage,cells,wet:lem?wet:null,volume:lake?volume:null,
        comparison:old?{links,shore,max,mean:sum/cells,over,runDiff,overlap:either?common/either:null}:null}));
    }
    function record({epoch,stage,h,g,lem}) {
      if(epoch!==1) return;
      if(stage==='forcing')measure('initial',g,h);
      if(stage==='end'){
        measure('first',g,h,lem);
        if(short) throw stop;
      }
    }
    try {
      const f=finish(w,dx,{record,nonlinear:'newton',forwardOnly:true,movingSills:true,projectedWet:true,southRows:extension/dx});
      assert.ok(!short);
      const W=water(f);
      measure('final',f.g,f.h,f.lem,W.run,W.lake);
    } catch(e){if(e!==stop)throw e;}
  }
}
