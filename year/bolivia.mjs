// Only the 21°S retroarc. See year/LOCK.md. Areas in km² per section.
// The first increment is the balance after the five dated increments.
// This 35 km case has no separately credited arc or removed root.
export const width=929-337,thickness=35;
export const equivalent=9.725681933352483; // integral in balance/gate.py
export function bolivia(years,events,distance,line){
 const late=events.filter(e=>e.type==='collision' && e.trace==='backarc');
 const early=337-late.reduce((s,e)=>s+e.km,0);
 if(!(early>0)||!late.every(e=>e.datedRate))throw Error('Invalid Andean chronology');
 const ledger={shortening:0,shallow:0,deep:0,diverted:0};
 const record=(km,coefficient,passed)=>{
  const shallow=km*coefficient*passed;
  ledger.shortening+=km;
  ledger.shallow+=shallow;
  ledger.diverted+=km*coefficient*(1-passed);
  ledger.deep+=km*thickness-shallow;
 };
 return {ledger,inside:(x,y)=>{const d=distance(x,y)-line;return d>=0&&d<width*1000;},
  advance(t,dt,phases,ratio){
   const prev=ledger.deep;
   const overlap=(a,b)=>Math.max(0,Math.min(t+dt,b)-Math.max(t,a));
   record(early*overlap(years-40e6,years-27e6)/13e6,0,0);
   for(const e of phases)if(e.retroarc){
    const span=overlap(e.from,e.to);
    if(span)record(span*e.peak/1000,equivalent,ratio(e));
   }
   return (ledger.deep-prev)*1000/width;
  }
 };
}
