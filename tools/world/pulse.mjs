// Seed 311, fixed geographic catchment across all replays of interval 5.
// Amounts are m³ except for the per-cell output, divided by cell area (m).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(311,place,past);
assert.ok(!w.S.burst);
const stop=Symbol(), dx=604, area=dx*dx;
function beforeSolve({epoch,dt,sea,h,rise,rock,runoff,open,lem,into}) {
  if(epoch!==5) return;
  const target=443*lem.nx+322, cells=new Uint8Array(lem.N);
  let order, graph, previous;
  for(const arg of process.argv.slice(2).length?process.argv.slice(2):['fixed:64','fixed:128','mid:64','mobile:64','mobile:128']) {
    assert.match(arg,/^(fixed|mobile|mid):[1-9][0-9]*$/);
    const [mode,count]=arg.split(':'), n=+count, years=dt/n, uplift=rise.map(x=>x/n);
    const m=lem.fork({bounded:true,rewet:true}), z=h.slice();
    const zero=()=>new Float64Array(m.N);
    const load=zero(), stored=zero(), wet=zero(), moment=zero(), peak=zero(), peakTime=zero();
    let entering=0,leaving=0,internal=0,local=0,slides=0,scheduled=0,shifts=0;
    let hits=0,late=0,first=0;
    const source=453*m.nx+375, connection=[];
    let original;
    function path(links) {
      const nodes=[];
      for(let i=source;i!==target && i!==links[i];i=links[i]) {
        assert.ok(nodes.length<m.N);
        nodes.push(i);
      }
      return nodes;
    }
    for(let t=0;t<n;t++) {
      m.step(z,years,{rise:uplift,rock,runoff,open,sea,keep:t>0 && (mode==='fixed' || (mode==='mid' && t!==Math.floor(n/2))),epoch,nonlinear:'newton'});
      if(!graph) {
        graph=m.down.slice();
        for(const i of m.order) cells[i]=+(i===target || (i!==graph[i] && cells[graph[i]]));
        order=m.order.filter(i=>cells[i]);
      }
      if(!t) {
        assert.deepEqual(m.down,graph);
        for(const i of order) scheduled+=lem.balance(i,rise,dt).nextSlide;
      }
      if(!t) {
        original=path(graph);
        assert.equal(graph[original.at(-1)],target);
      }
      if(!t || mode==='mobile' || (mode==='mid' && t===Math.floor(n/2))) {
        const now=path(m.down), reaches=m.down[now.at(-1)]===target;
        const cut=original.find(i=>graph[i]!==m.down[i]);
        const exit=now.find(i=>cells[i] && !cells[m.down[i]]);
        const prior=connection.at(-1);
        if(!prior || prior.reaches!==reaches || prior.cut!==cut || prior.exit!==exit || prior.to!==m.down[cut])
          connection.push({t,reaches,cut,was:graph[cut],to:m.down[cut],exit,receiver:m.down[exit],area:m.A[target]/area});
      }
      slides+=scheduled; scheduled=0;
      if(mode!=='fixed') for(let i=0;i<m.N;i++) {
        if(!cells[i] && cells[m.down[i]]) entering+=m.balance(i,uplift,years).outgoing;
      }
      for(const i of order) {
        const j=m.down[i], v=m.balance(i,uplift,years);
        assert.ok(v.outgoing>=-1e-5);
        if(!cells[j] || i===j) leaving+=v.outgoing;
        if(j!==graph[i]) shifts++;
        internal+=v.stored; local+=into.P[i]*years; scheduled+=v.nextSlide;
        load[i]+=v.outgoing; stored[i]+=v.stored; wet[i]+=m.lake[i];
        moment[i]+=v.outgoing*(t+.5)/n;
        if(v.outgoing>peak[i]) {peak[i]=v.outgoing;peakTime[i]=(t+.5)/n;}
        if(i===target) {
          hits+=v.incoming;
          if(t>=.75*n) late+=v.incoming;
          if(t<n/2) first+=v.incoming;
        }
      }
    }
    const residual=entering+local+slides-internal-leaving;
    assert.ok(Math.abs(residual)<1e-5+1e-9*Math.max(1,entering+local+slides,leaving));
    const summary={arg,cells:order.length,entering,leaving,internal,local,slides,scheduled,shifts,residual,
      inputM:hits/area,depositM:stored[target]/area,wet:wet[target]/n,late:late/hits,first:first/hits,connection};
    console.log(JSON.stringify(summary));
    if(mode==='fixed') {
      assert.equal(shifts,0);
      if(previous) {
        const delta=i=>(load[i]-previous.load[i])/area;
        const parent=new Int32Array(m.N).fill(-1);
        for(const i of order) {
          const j=graph[i];
          if(i!==target && (parent[j]<0 || Math.abs(delta(i))>Math.abs(delta(parent[j])))) parent[j]=i;
        }
        const describe=i=>({i,x:i%m.nx,y:Math.floor(i/m.nx),
          exportChange:delta(i),storageChange:(stored[i]-previous.stored[i])/area,
          wet:[previous.wet[i]/previous.n,wet[i]/n],
          mean:[previous.moment[i]/previous.load[i],moment[i]/load[i]],
          peak:[previous.peakTime[i],peakTime[i]]});
        const path=[];
        for(let i=target;i>=0;i=parent[i]) path.push(describe(i));
        const ranked=[...order].filter(i=>i!==target).sort((a,b)=>Math.abs(stored[b]-previous.stored[b])-Math.abs(stored[a]-previous.stored[a]));
        const loss=ranked.reduce((sum,i)=>sum+Math.max(0,previous.stored[i]-stored[i]),0);
        const gain=ranked.reduce((sum,i)=>sum+Math.max(0,stored[i]-previous.stored[i]),0);
        console.log(JSON.stringify({pair:[previous.n,n],loss,gain,path,largest:ranked.slice(0,12).map(describe)}));
      }
      previous={n,load,stored,wet,moment,peakTime};
    }
  }
  throw stop;
}
try {finish(w,dx,{movingSills:true,beforeSolve});assert.fail('Missing interval');}
catch(e){if(e!==stop)throw e;}
