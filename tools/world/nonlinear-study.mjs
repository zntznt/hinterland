import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(311,place,past);
import {slopeRule} from './slope-rules.mjs';
const dx=604, area=dx*dx, probe=355382, stop=Symbol();
function beforeSolve({epoch,dt,sea,h,rise,rock,runoff,open,lem,into}) {
  if(epoch!==5) return;
  let graph, order;
  const save=process.env.ATLAS;
  if(save) fs.mkdirSync(save,{recursive:true});
  for(const item of (process.argv.slice(2).length?process.argv.slice(2):['native:1','instant:1','newton:1','picard:1','newton:4','newton:16'])) {
    assert.match(item,/^(native|instant|newton|picard):[1-9][0-9]*$/);
    const [mode,count]=item.split(':'), n=Number(count);
    assert.ok(Number.isSafeInteger(n) && n>0);
    const nonlinear=['picard','newton'].includes(mode)?mode:undefined;
    const start=performance.now();
    let iterations=0, peak=0, error=nonlinear?0:null;
    const m=lem.fork({bounded:true,rewet:true}), z=h.slice(), uplift=rise.map(x=>x/n);
    const coefficient=nonlinear?undefined:slopeRule(mode,m.N,dt), years=dt/n;
    // Largest 64/128-step bed discrepancy in the fixed 240 by 200 sample.
    const target=443*m.nx+322, trace=[];
    let outlet;
    const old=save && !nonlinear?h.slice():null;
    let incision=0, river=0, lake=0, input=0, exit=0, slides=0, pending=0;
    for(let t=0;t<n;t++) {
      if(old && t===n-1) old.set(z);
      m.step(z,years,{rise:uplift,rock,runoff,open,sea,keep:t>0,epoch,coefficient,nonlinear});
      peak=Math.max(peak,m.sweeps); iterations+=m.sweeps;
      if(m.stats) error=Math.max(error,m.stats.residual);
      if(!graph) {
        graph=m.down.slice();
        const basin=new Uint8Array(m.N);
        for(const i of m.order) basin[i]=+(i===probe || (i!==graph[i] && basin[graph[i]]));
        order=m.order.filter(i=>basin[i]);
        assert.notEqual(graph[probe],probe);
      }
      if(!t) {
        assert.deepEqual(m.down,graph);
        for(const i of order) pending+=lem.balance(i,rise,dt).nextSlide;
      }
      if(process.env.TRACE) {
        const v=m.balance(target,uplift,years);
        trace.push({t,lake:m.lake[target],bed:z[target],fill:m.fill[target],...v});
      }
      slides+=pending; pending=0;
      for(const i of order) {
        const v=m.balance(i,uplift,years);
        assert.ok(v.outgoing>=-1e-5);
        pending+=v.nextSlide;
        input+=into.P[i]*years;
        if(i===probe) exit+=v.outgoing;
        if(m.lake[i]) lake+=v.stored;
        else {
          const settled=area/m.A[i]*v.outgoing; // G=1
          assert.ok(settled-v.stored>=-1e-5);
          incision+=settled-v.stored; river+=settled;
        }
      }
    }
    if(trace.length) fs.writeFileSync(process.env.TRACE+'-'+mode+'-'+n+'.json',JSON.stringify(trace));
    if(save) {
      const nx=240, ny=200, x0=Math.max(0,Math.min(m.nx-nx,probe%m.nx-120)), y0=Math.max(0,Math.min(m.ny-ny,Math.floor(probe/m.nx)-100));
      const cut=f=>Array.from({length:nx*ny},(_,k)=>f((y0+Math.floor(k/nx))*m.nx+x0+k%nx));
      // The final slope limiter acts after incision. Use pre-slide bed.
      const bedAt=i=>old[i]+uplift[i]+m.balance(i,uplift,years).stored/area;
      const down=cut(i=>{
        const j=m.down[i], x=j%m.nx-x0,y=Math.floor(j/m.nx)-y0;
        return i===j || x<0 || x>=nx || y<0 || y>=ny?-1:y*nx+x;
      });
      fs.writeFileSync(save+'/'+item.replace(':','-')+'.json',JSON.stringify({mode:mode+" ×"+n,n:nx*ny,steps:n,nx,ny,dx,x0,y0,seed:311,epoch,
        bed:cut(i=>z[i]),delta:cut(i=>z[i]-h[i]-rise[i]),lake:cut(i=>m.lake[i]),down,
        residual:cut(i=>{
          const j=m.down[i];
          if(m.lake[i] || i===j) return null;
          if(m.stats) return m.stats.errors[i];
          const v=m.balance(i,uplift,years);
          const base=m.lake[j] || j===m.down[j]?m.fill[j]:bedAt(j);
          const cutRate=rock[i]*(m.Q[i]**.45*Math.max(0,bedAt(i)-base)/m.len[i])**2.3;
          if(i===(y0+106)*m.nx+x0+122) {
            outlet={i,j,drop:bedAt(i)-base,length:m.len[i],Q:m.Q[i],K:rock[i],bed:bedAt(i),
              afterSlides:z[i],net:v.stored/area,settled:v.outgoing/m.A[i],pureIncision:years*cutRate};
          }
          return Math.abs(v.stored/area+years*cutRate-v.outgoing/m.A[i]);
        })}));
    }
    const residual=input+slides+incision-river-lake-exit;
    assert.ok(Math.abs(residual)<1e-9*(input+slides+incision));
    console.log(JSON.stringify({mode,n,dt,outlet,incision,river,lake,input,exit,slides,pending,residual,probeM:z[probe],iterations,peak,error,seconds:(performance.now()-start)/1000,rss:process.memoryUsage().rss}));
  }
  throw stop;
}
try { finish(w,dx,{movingSills:true,beforeSolve}); assert.fail('Missing interval 5'); }
catch(e) { if(e!==stop) throw e; }
