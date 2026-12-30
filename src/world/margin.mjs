import {stream} from './rng.mjs';
import {budget} from './shortening.mjs';
import {marginYears} from './settings.mjs';
// Observational windows in Ma, see angle/SOURCES.md. These are chronologies,
// not polygons, and durations do not specify eruption or shortening rates.
export const interior=[
 ['Brooks',[[140,120],[60,45]]],
 ['Sevier',[[150,100]]],
 ['Laramide',[[70,40]]],
 ['Mexican fold belt',[[93,80],[75,64],[55,43]]],
 ['Tell–Rif',[[45,35]]],
 ['Southern Tibet',[[30,24],[19,10]]],
 ['New Caledonia',[[38,34]]],
 ['Patagonia',[[88,80],[80,28],[21,18],[18,14]]]
];
// Arc envelopes (third field is an older rotation), rifting, inversion,
// and reported magmatic hiatuses. A missing interval has no implicit state.
export const margins=[
 ['Aleutian',[[47.8,38],[38,27],[27,16],[16,11],[11,6],[6,0]],[],[],[]],
 ['Izu-Bonin',[[52,25],[15,0]],[[25,15]],[],[]],
 ['Honshu',[[130,60],[46,15],[15,12],[13.5,8],[8,1.7],[1.7,0]],[[44,30],[24,15]],[[15,0]],[[60,46]]],
 ['Northland to Taupo',[[24,15,90],[18,2],[2,.34],[.34,0]],[[2,0]],[],[]],
 ['Western Mexico',[[90,40,45],[32,28,45],[24,20,45],[20,10],[11,7],[7.5,3],[3,0]],[[30,27],[24,20],[20,11],[12,6],[7.5,0]],[],[]],
 ['East Java',[[45,20],[12,0]],[],[],[[20,12]]],
 ['Tonga',[[48,32.5],[32.5,26],[26,6],[6,0]],[[32.5,26],[6,0]],[],[]],
 ['Central Andes',[[180,120],[110,85],[85,65],[65,55],[26,0]],[],[],[]]
];
// Clockwise relative to the local margin. Treat the landward side of
// the arc separately from the undirected axes of a fold belt or rift.
export function directions(seed){
 const r=stream(seed,'observed directions');
 const arc=r.pick([0,15]) * r.pick([-1,1]);
 const [grain,delta]=r.pick([['Mexico fold',45],['Mexico provinces',67.5],['Taupo',-30],['Chile',-55]]);
 const [arm,offset]=r.pick([['Chapala',0],['Tepic',22.5],['Colima',90],['Sumisu west',-10],['Sumisu east',10]]);
 return {arc,grain,arm,interior:arc+delta,backarc:arc+offset};
}
// Find missing coverage in the actual simulated span. A documented
// hiatus or spreading phase is a state. An empty calendar is not.
function missing(span,windows){
 const gaps=[];
 let t=0;
 for(const [start,end] of windows.slice().sort((a,b)=>a[1]-b[1])){
  if(end>t)gaps.push([end,t]);
  t=Math.max(t,start);
 }
 if(span>t)gaps.push([span,t]);
 return gaps;
}
export function history(seed){
 const [older,pulses]=stream(seed,'inland shortening').pick(interior);
 const [younger,arcs,rifts,inversion,hiatus]=stream(seed,'active coast').pick(margins);
 const cap=budget(stream(seed,'belt budget')),angles=directions(seed);
 const span=Math.max(marginYears(seed)/1e6,pulses[0][0],arcs[0][0]);
 const events=[];
 function add(type,trace,pairs,strike,analogue){
  for(const [start,end,rotation=0] of pairs){
   const id=trace+'-'+type+'-'+start;
   events.push({id,type,trace,start,end,strike:strike+rotation,...(analogue?{unknown:true,analogue}:{})});
  }
 }
 add('collision','interior',pulses,angles.interior);
 add('arc','coast',arcs,angles.arc);
 add('rift','backarc',rifts,angles.backarc);
 add('collision','backarc',inversion,angles.backarc);
 const unknown=missing(span,[...arcs,...rifts,...inversion,...hiatus]);
 // Conditional on an active setting, use a contemporaneous arc analogue
 // across unknown time. Clip each borrowing to the documented window.
 // Never treat the borrowed episode as observed at the recipient margin.
 for(const [start,end] of unknown){
  const r=stream(seed,'unrecorded margin '+end);
  let t=end;
  while(t<start){
   const candidates=margins.flatMap(([name,dates])=>dates.filter(([a,b])=>b<=t&&t<a).map(([a,,turn=0])=>[name,a,turn]));
   if(!candidates.length)throw Error('No documented analogue at '+t+' Ma');
   const [name,a,turn]=r.pick(candidates),until=Math.min(a,start);
   add('arc','coast',[[until,t,turn]],angles.arc,name);
   t=until;
  }
 }
 events.sort((a,b)=>b.start-a.start);
 return {seed,older,younger,events,angles,unknown,hiatus,margin:true,shortening:cap.rate,source:cap.source,minimumYears:span*1e6};
}
