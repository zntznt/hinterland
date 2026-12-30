// Observe the generated fault populations before gridding. Expose the engine's
// section functions in an ignored test module only. Never use U as displacement.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {stream,bumps} from '../src/world/rng.mjs';
import {allowance} from '../src/world/shortening.mjs';
const src=fs.readFileSync('src/world/settings.mjs','utf8');
assert.equal(src.split('S.widths = widths;').length,2);
fs.writeFileSync('ranges/raw/inspect.mjs',src.replace('eps.push({heave,peak:', 'eps.push({ begin, until, heave, peak:').replaceAll("from './","from '../../src/world/").replace('S.widths = widths;','S.sections=eps.filter(e=>e.heave); S.parallel=parallel; S.widths = widths;'));
const {past}=await import('./raw/inspect.mjs');
const csv=['seed,source,rate,active,ceiling,median,maximum,demand'];
const phases=['seed,event,median_km,max_km'];
for(const p of JSON.parse(fs.readFileSync('ranges/ledger.json'))){
 if(!p.belts.some(b=>b.trace==='backarc'))continue;const seed=p.seed,s=past(stream(seed,'setting'),bumps(seed),null,p);
 const times=[...new Set(s.sections.flatMap(e=>[e.from,e.to]))].sort((a,b)=>a-b);
 const events=p.events.filter(e=>e.type==='collision');
 const N=800*500,tot=new Float64Array(N),raw=tot.slice();
 const panels=events.map(()=>tot.slice());
 let active=0;
 for(let j=1;j<times.length;j++){
  const a=times[j-1],b=times[j],dt=b-a;
  const set=s.sections.filter(e=>e.from<=a&&e.to>=b);
  if(!set.length)continue;
  active+=dt;
  const ids=set.map(e=>events.findIndex(o=>s.years-o.start*1e6===e.begin&&s.years-o.end*1e6===e.until));
  assert(ids.every(id=>id>=0)&&new Set(ids).size===ids.length);
  const terms=set.map(e=>({peak:e.peak,rate:s.parallel?[0]:null}));
  const rates=new Float64Array(set.length);
  for(let i=0;i<N;i++){
   const x=(i%800+.5)*604,y=(Math.floor(i/800)+.5)*604;
   for(let k=0;k<set.length;k++){
    rates[k]=set[k].heave(x,y);
    if(s.parallel)terms[k].rate[0]=rates[k];
   }
   const f=allowance(terms,p.shortening,0);
   for(let k=0;k<set.length;k++){
    const km=rates[k]*dt/1000;
    raw[i]+=km;tot[i]+=km*f;panels[ids[k]][i]+=km*f;
   }
  }
 }
 const stats=z=>{z.sort();return [(z[N/2]+z[N/2-1])/2,z[N-1]]};
 const ceiling=active*p.shortening/1000;
 for(let i=0;i<N;i++)assert(tot[i]<=ceiling+1e-7 && tot[i]<=raw[i]+1e-7);
 const row=[seed,p.source,1000*p.shortening,active/1e6,ceiling,...stats(tot),stats(raw)[1]];
 csv.push(row.map(v=>typeof v==='number'?+v.toFixed(6):v).join(','));console.log(csv.at(-1));
 panels.forEach((z,i)=>phases.push([seed,events[i].id,...stats(z)].join(',')));
}
fs.writeFileSync('ranges/shortening.csv',csv.join('\n')+'\n');
fs.writeFileSync('ranges/events.csv',phases.join('\n')+'\n');
