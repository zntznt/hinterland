// Independent factual inputs, km and Ma. Scope and caveats in records/SOURCES.md.
// Ranges refer to published sections, not probability distributions.
import {stream} from './rng.mjs';
export const totals={
 'Brooks':[500,600], 'Sevier':[100,200], 'Laramide':[40,50],
 'Mexican fold belt':[120*.55/.45,120*.65/.35],
 'Tell–Rif':[25,26], 'Southern Tibet':[46-9+12,46+9+12],
 'New Caledonia':[40,40], 'Patagonia':[32,40], 'Honshu':[4,15], 'East Java':[10,30]
};
// Finite marker packages eligible across all six margin clocks. Null means no
// measured cross-shore displacement geometry. Never splice fields from donors.
export const coasts=[
 ['Peru',[[11,8],[7,5],[2.5,0]],0,1000],
 ['South Chile',[[10.9,3.6]],0,-1500],
 ['Crete',[[5,3]],-900,-300],
 ['Viqueque',[[3.35,0]],-1500,50]
].map(([name,windows,start,end])=>({name,windows,start,end,metres:end-start}));
export const overlap=(a,b,start,end)=>Math.max(0,Math.min(b,end)-Math.max(a,start));
export function attach(plan) {
 const {seed,older,younger,events}=plan;
 // Retain the old assignments where admissible. Redraw only ineligible slots.
 const deck=['Peru','Central Chile','South Chile','Crete','Viqueque','Sumba'];
 const slot=(seed-1)%deck.length,r=stream(seed-slot,'coastal chronology deck');
 for(let i=deck.length-1;i;i--){const j=Math.floor(r.u()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 const original=deck[slot], geo=stream(seed,'finite forearc footprint');
 const selected=coasts.find(c=>c.name===original)??stream(seed,'replacement marker').pick(coasts);
 const record={...selected,original,range:({Viqueque:[-2000,-1000],Crete:[-1000,-800]})[selected.name]??[0,0],width:geo.between(25,75),length:geo.between(100,500),fraction:geo.u()};
 const active=record.windows.reduce((s,[a,b])=>s+a-b,0);
 for(const [a,b] of record.windows) {
  let last=b;
  for(const e of events.filter(e=>e.type==='arc').sort((x,y)=>x.end-y.end))
   if(e.end<=last)last=Math.max(last,e.start);
  if(last<a)throw Error('uncovered coast record '+seed);
 }
 let edge=0,years=0;
 for(const e of events.filter(e=>e.type==='arc').sort((a,b)=>a.end-b.end)){
  years+=Math.max(0,e.start-Math.max(edge,e.end));
  edge=Math.max(edge,e.start);
 }
 plan.arcYears=years*1e6;
 plan.coastal={...record,active};
 plan.belts=[];
 for(const [trace,name] of [['interior',older],['backarc',younger]]){
  const group=events.filter(e=>e.type==='collision'&&e.trace===trace);
  if(!group.length)continue;
  const dated=group.every(e=>Number.isFinite(e.km));
  const fixed=group.reduce((s,e)=>s+(e.km??0),0);
  const range=dated?[fixed,fixed]:totals[name],km=dated?fixed:stream(seed,'restoration '+name).between(...range);
  const duration=group.reduce((v,e)=>v+e.start-e.end,0);
  if(!dated)for(const e of group)e.km=km*(e.start-e.end)/duration;
  plan.belts.push({name,trace,range,km,duration});
 }
 // Long-term island arc growth brackets. Do not treat a flare-up as background.
 const pacific=['Tonga','Izu-Bonin','Honshu','Aleutian','Northland to Taupo'].includes(younger);
 plan.production=pacific?(28+60)/2:(12+25)/2;
 return plan;
}
