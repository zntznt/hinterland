// km³ per strike km per Myr, with grid volumes in m³. Use projected in-domain
// strike length, not the long sampling line used by the vent RNG.
import {overlap} from './records.mjs';
export function reservoir(events,production){
 const ledger={supply:0,erupted:0,intruded:0,unused:0,activeYears:0};
 const cache=new WeakMap();
 function mask(e,g){
  let bands=cache.get(g);
  if(!bands)cache.set(g,bands=new Map());
  if(!bands.has(e)){
   const ids=[],weights=[];
   let area=0;
   for(let i=0;i<g.N;i++){
    const w=e.weight(g.X[i],g.Y[i]);
    if(w>0){ids.push(i);weights.push(w);area+=w;}
   }
   // Integral of the raised cosine across the volcanic band is half its width.
   const width=(g.nx*Math.abs(Math.sin(e.angle))+g.ny*Math.abs(Math.cos(e.angle)))*g.dx;
   bands.set(e,{ids,weights,area,length:Math.min(width,2*area*g.dx*g.dx/e.band)});
  }
  return bands.get(e);
 }
 function burst(t,span,h,lava,g,exposed){
  const stop=t+span;
  const active=events.filter(e=>overlap(t,stop,e.from,e.to)>0);
  if(!active.length)return;
  const bounds=[...new Set([t,stop,...active.flatMap(e=>[Math.max(t,e.from),Math.min(stop,e.to)])])].sort((a,b)=>a-b);
  const cell=g.dx*g.dx;
  for(let j=1;j<bounds.length;j++){
   const lo=bounds[j-1],hi=bounds[j],on=active.filter(e=>e.from<=lo&&e.to>=hi);
   if(!on.length)continue;
   ledger.activeYears+=hi-lo;
   for(const e of on){
    const m=mask(e,g);
    const supply=production*m.length*(hi-lo)/on.length; // 1 km³/km/Myr = 1 m²/yr
    const cones=new Map();
    e.emit(lo,hi-lo,null,null,g,cones,i=>(exposed?.(i)??0)+lava[i]);
    if(!m.area)continue;
    let requested=0;
    for(const v of cones.values())requested+=v*cell;
    const erupted=Math.min(supply,requested), f=requested?erupted/requested:0;
    for(const [i,v] of cones){h[i]+=v*f;lava[i]+=v*f;}
    // Net production is a ceiling, not a quota. At most nine retained
    // intrusive volumes per erupted volume to date. Never bank unused supply.
    const intruded=Math.min(supply-erupted,Math.max(0,9*(ledger.erupted+erupted)-ledger.intruded));
    ledger.unused+=supply-erupted-intruded;
    const dz=intruded/(m.area*cell)*(3250-2800)/3250;
    for(let i=0;i<m.ids.length;i++)h[m.ids[i]]+=dz*m.weights[i];
    ledger.supply+=supply;ledger.erupted+=erupted;ledger.intruded+=intruded;
   }
  }
 }
 return {burst,ledger};
}
