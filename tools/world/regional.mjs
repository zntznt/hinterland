// First interval survey. Reuse one coarse history within each comparison.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {growLand,finish,SHEET,keep,revive} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
import {water} from '../../src/world/water.mjs';
const [seed,spacing]=process.argv.slice(2,4).map(Number);
const wide=process.argv.includes('--wide'), batch=process.argv.includes('--batch');
assert.ok([3020,604].includes(spacing));
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const padding=wide?{south:56}:{};
const w=growLand(seed,place,past,{padding});
assert.ok(!w.S.burst);
for(const dx of batch?[3020,604]:[spacing])survey(dx);

function survey(dx){
  const full=process.argv.includes('--full')&&(!batch||dx===3020);
  const frames=[], stop=Symbol(), unit=15100/dx;
  const cases=[['control',{}]];
  if(wide) for(const k of [1,2,4,8])cases.push(['south '+k*15.1,{south:k*unit}]);
  else {
    for(const side of ['north','south','west','east','all'])for(const k of [1,2]){
      const n=k*unit;
      cases.push([side+' '+k*15.1,side==='all'?{north:n,south:n,west:n,east:n}:{[side]:n}]);
    }
    cases.push(['asymmetric',{north:unit,east:2*unit,south:2*unit}]);
  }
  const id=(g,i)=>g.keys?.[i]??i;
  const index=(g,i)=>(Math.floor(i/base.g.nx)+g.padding.north)*g.nx+i%base.g.nx+g.padding.west;
  let base, previous;
  function compare(a,b,stage){
    const {g,h}=b;
    let n=0,over=0,max=0,sum=0,links=0,wet=0,run=0,discharge=0,central=0,volume=0;
    for(let i=0;i<a.g.N;i++){
      const j=index(g,i),x=g.X[j],y=g.Y[j];
      assert.ok(x===a.g.X[i]&&y===a.g.Y[i]&&id(g,j)===i);
      if(stage==='initial')assert.ok(a.h[i]===h[j]&&a.rock[i]===b.rock[j]);
      const edge=Math.min(x,y,SHEET.w-x,SHEET.h-y);
      if(edge<0)continue;
      const d=Math.abs(a.h[i]-h[j]);
      n++;sum+=d;max=Math.max(max,d);
      if(d>1){over++;if(edge>100000)central++;}
      if(b.down){
        links+=a.down[i]!==id(g,b.down[j]);
        wet+=a.wet[i]!==b.wet[j];
        discharge+=Math.abs(a.Q[i]-b.Q[j])>1;
      }
      if(b.run)run+=a.run[i]!==b.run[j];
      if(b.lake)volume+=b.lake[j]*dx*dx/1e9;
    }
    assert.ok(n&&Number.isFinite(sum+volume));
    return {n,over,central,max,mean:sum/n,...(b.down?{links,wet,discharge}:{}),...(b.run?{run}:{}),...(b.lake?{volume}:{})};
  }
  function frame(name,{g,h,run,wet,Q,down,river}){
    const outlet=new Int32Array(g.N);
    for(let i=0;i<g.N;i++){
      let j=i,k=0;
      while(down[j]!==j){j=down[j];assert.ok(++k<g.N);}
      outlet[i]=id(g,j);
    }
    const f={name,nx:g.nx,ny:g.ny,x0:-g.margin-g.padding.west*dx,y0:-g.margin-g.padding.north*dx};
    for(const [key,v] of Object.entries({h,run,Q,wet,outlet,river}))f[key]=Array.from(v,x=>+x.toFixed(6));
    frames.push(f);
  }
  function experiment(name,padding,mode='live'){
    let initial,first,river,final,run,g;
    const fifth=mode==='flexure'||mode==='no flexure';
    const record=e=>{
      if(fifth&&e.stage==='forcing'){
        if(e.epoch===1)g=e.g;
        if(mode==='no flexure')for(let i=0;i<g.N;i++)e.rise[i]-=e.bent[i]*e.dt;
      }
      if(fifth&&e.epoch===5&&e.stage==='end'){
        final={g,h:e.h,down:e.lem.down,Q:e.lem.Q,wet:e.lem.wet};
        throw stop;
      }
      if(e.epoch!==1)return;
      if(e.stage==='forcing'){
        g=e.g;
        initial={g,gate:e.gate,h:e.h.slice(),rock:e.rock.slice()};
      }
      if(e.stage==='river')river=e.h.slice();
      if(e.stage==='end'){
        first={g,h:e.h.slice(),run,river,down:e.lem.down.slice(),wet:e.lem.wet.slice(),Q:e.lem.Q.slice()};
        if(!fifth&&(!full||mode!=='live'))throw stop;
      }
    };
    const beforeSolve=({epoch,runoff,into})=>{
      if(epoch!==1)return;
      if(mode==='matched runoff')for(let i=0;i<base.g.N;i++)runoff[index(g,i)]=base.first.run[i];
      if(mode==='no imports')for(const k of ['A','P','Q'])into[k].fill(0);
      if(mode==='old gates'){
        initial.gate.fill(0);
        for(let i=0;i<base.g.N;i++)initial.gate[index(g,i)]=base.initial.gate[i];
      }
      if(mode==='no sediment')into.P.fill(0);
      run=runoff.slice();
    };
    try{
      const f=finish(w,dx,{padding,record,beforeSolve,nonlinear:'newton',forwardOnly:true,movingSills:true,projectedWet:true});
      assert.ok(full);
      if(g.keys){
        const r=revive(seed,place,past,dx,structuredClone(keep(f)));
        assert.deepEqual(r.g.keys,g.keys);assert.deepEqual(r.h,f.h);
      }
      const W=water(f);
      final={g,h:f.h,run:W.run,lake:W.lake,down:f.lem.down,Q:f.lem.Q,wet:f.lem.wet};
    }catch(e){if(e!==stop)throw e;}
    base??={g,initial,first,final};
    const result={seed,dx,wide,name,mode,initial:compare(base.initial,initial,'initial'),first:compare(base.first,first,'first')};
    if(final)result[fifth?'fifth':'final']=compare(base.final,final,'final');
    // South-only expansions preserve stride. Compare consecutive sizes
    // as well as the fixed control to test convergence in the interior.
    if(wide){
      if(previous){
        result.increment=compare(previous.first,first,'first');
        if(final)result.finalIncrement=compare(previous.final,final,'final');
      }
      previous={first,final};
    }
    console.log(JSON.stringify(result));
    if(dx===3020&&mode==='live')frame(name,first);
  }
  for(const [name,pad] of cases)experiment(name,pad);
  if(!wide&&dx===3020){
    for(const mode of ['matched runoff','old gates','no sediment','no imports','flexure','no flexure']){
      const live=base;
      if(mode.startsWith('no ')||mode==='flexure'){base=undefined;experiment('control',{},mode);}
      const [name,pad]=cases.find(([label])=>label==='all 30.2');
      experiment(name,pad,mode);
      base=live;
    }
  }
  if(frames.length){
    fs.mkdirSync('fleet-results',{recursive:true});
    fs.writeFileSync('fleet-results/regional-'+seed+(wide?'-wide':'')+'.json',JSON.stringify({seed,dx,frames}));
  }
}
