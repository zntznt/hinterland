import {routeStorage} from '../../src/world/lake-water.mjs';
import {routeDelta} from './route-delta.mjs';
import {bracketRoutes} from './route-brackets.mjs';
function outlets(l){
  const exit=new Int32Array(l.N);
  for(const i of l.order)exit[i]=l.down[i]===i?i:exit[l.down[i]];
  return exit;
}
function changes(a,b){
  let count=0;
  for(let i=0;i<a.length;i++)count+=a[i]!==b[i];
  return count;
}
export function experiment({seed,east,initial,solve,inspect,difference,dt,N,annual}){
  const advance=(s,t)=>solve(s,t,4);
  const states=[];
  if(process.argv.includes('--coast')){
    const observe=s=>inspect(s).l;
    const assess=(a,b)=>difference(a,b).rms;
    const refs=[];
    function compare(s,info){
      const l=observe(s);
      const vs=refs.map(r=>({steps:r.steps,...difference(r.s,s),...routeDelta(r.l,l)}));
      console.log(JSON.stringify({seed,east,...info,residual:s.residual,vs}));
      refs.push({s,l,steps:info.steps});
    }
    for(const threshold of [N+1,8]){
      const {state,brackets,...info}=bracketRoutes(initial,advance,observe,assess,
        {depth:7,threshold,tolerance:1,compare:routeDelta});
      compare(state,{threshold,...info,events:brackets.length,first:brackets[0],
        peak:brackets.reduce((a,b)=>!a||a.count<b.count?b:a,null),years:dt/256});
    }
    for(const steps of [512,1024]){
      let s=initial,prev,largest,active=0;
      for(let k=0;k<steps;k++){
        s=advance(s,1/steps);
        if(prev){
          const delta=routeDelta(prev,s.lem);
          if(!largest||delta.raw>largest.raw)largest={...delta,year:k*dt/steps};
          active+=delta.count>0;
        }
        prev=s.lem;
      }
      compare(s,{steps,largest,active});
    }
    return;
  }
  if(process.argv.includes('--trace')){
    const sample=s=>({s,...inspect(s)});
    for(const years of process.argv.includes("--sill")?[2]:[128,32,8,2]){
      let prev=sample(initial),firstDry;
      const marine=process.argv.includes('--marine');
      const supply=marine?annual.map(x=>x*years):null;
      let carry=new Float64Array(N),worst=0;
      for(let t=years;t<=2048;t+=years){
        const next=sample(advance(prev.s,years/dt));
        const count=changes(prev.exit,next.exit);
        if(count&&!firstDry){
          const d=routeDelta(prev.l,next.l);
          if(d.count){
            let i=d.cell;
            while(prev.l.down[i]===next.l.down[i]&&prev.l.down[i]!==i)i=prev.l.down[i];
            const detail=({s,l})=>({down:l.down[i],z:s.h[i],fill:l.fill[i],area:l.A[i]/1e6,
              receiver:l.fill[l.down[i]],built:s.lem.memory.built[i]});
            firstDry={lo:t-years,hi:t,...d,i,before:detail(prev),after:detail(next)};
          }
        }
        if(count>=1000){
          // Largest contributing branch whose own receiver changed.
          let i=-1;
          for(let j=0;j<N;j++)if(prev.exit[j]!==next.exit[j]&&prev.l.down[j]!==next.l.down[j]
            &&(i<0||prev.l.A[j]>prev.l.A[i]))i=j;
          const cells=[i,prev.l.down[i],next.l.down[i]];
          const describe=({l,s})=>cells.map(j=>({j,z:s.h[j],fill:l.fill[j],wet:l.wet[j],area:l.A[j]/1e6,exit:outlets(l)[j]}));
          // Hold the rest of the end terrain and channel memory fixed.
          // Restore just the old elevation of the highest-area changed receiver.
          const h=next.s.h.slice();
          h[i]=prev.s.h[i];
          const held=inspect({...next.s,h}).l;
          if(marine){
            const cells=[];
            for(let j=0;j<N;j++)if(next.l.wet[j]&&!held.wet[j])cells.push([j,next.s.h[j]]);
            console.log(JSON.stringify({seed,east,year:t,sill:i,previous:h[i],crest:next.s.h[i],
              annualFresh:held.Q[i],lastYear:t-years,worst,
              inherited:cells.reduce((v,[j])=>v+carry[j],0),nx:held.nx,dx:held.dx,cells}));
            return;
          }
          const wet=l=>l.wet.reduce((sum,x)=>sum+x,0);
          const sill={before:wet(prev.l),after:wet(next.l),held:wet(held),
            vsHeld:routeDelta(held,next.l)};
          console.log(JSON.stringify({seed,east,years,lo:t-years,hi:t,count,sill,firstDry,delta:routeDelta(prev.l,next.l),before:describe(prev),after:describe(next)}));
          break;
        }
        if(marine){
          const {nx,ny,dx,down}=next.l;
          const balance=routeStorage({nx,ny,dx,down,h:next.s.h,depth:next.depth},carry,supply);
          carry=balance.held;
          worst=Math.max(worst,Math.abs(balance.residual));
        }
        prev=next;
        if(t===2048)throw Error('No major switch in trace window');
      }
    }
    return;
  }
  function record(s,info){
    const exit=outlets(inspect(s).l);
    const comparisons=states.map(ref=>({steps:ref.steps,...difference(s,ref.s),switches:changes(exit,ref.exit)}));
    console.log(JSON.stringify({seed,east,...info,residual:s.residual,comparisons}));
    states.push({s,exit,steps:info.steps});
  }
  if(process.argv.includes('--bracket')){
    const observe=s=>outlets(inspect(s).l);
    const assess=(a,b)=>difference(a,b).rms;
    for(const threshold of [N+1,1000]){
      const {state,brackets,...info}=bracketRoutes(initial,advance,observe,assess,
        {depth:10,threshold,tolerance:1});
      record(state,{threshold,...info,events:brackets.length,first:brackets[0],
        peak:brackets.reduce((a,b)=>!a||a.count<b.count?b:a,null),years:dt/2048});
    }
    let s=initial;
    for(let i=0;i<512;i++)s=advance(s,1/512);
    record(s,{steps:512});
    return;
  }
  for(const steps of [1024,512,256,128]){
    let s=initial,last,first,total=0,peak=0,active=0;
    for(let k=0;k<steps;k++){
      s=advance(s,1/steps);
      const next=outlets(s.lem);
      if(last){
        const count=changes(last,next);
        if(count&&!first)first={year:k*dt/steps,count};
        total+=count;peak=Math.max(peak,count);active+=count>0;
      }
      last=next;
    }
    record(s,{steps,first,total,peak,active});
  }
}
