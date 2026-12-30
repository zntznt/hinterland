import {stream} from './rng.mjs';
import {budget} from './shortening.mjs';
// Independently transcribed episode bounds in Ma. See margin/SOURCES.md.
// Old contraction pulses remain linked through pauses on a single trace.
export const interior=[
 ['Brooks',[[140,120],[60,45]]],
 ['Sevier',[[150,100]]],
 ['Laramide',[[70,40]]],
 ['Mexican fold belt',[[93,80],[75,64],[55,43]]]
];
// Volcanic intervals, extension and subsequent inversion on the rift axis.
export const margins=[
 ['Aleutian',[[47.8,0]],[],[]],
 ['Izu-Bonin',[[52,25],[15,0]],[[25,15]],[]],
 ['Honshu',[[15,12],[13.5,8],[8,1.7],[1.7,0]],[[44,30],[24,15]],[[15,0]]],
 ['Taupo',[[2,.34],[.34,0]],[],[]],
 ['Trans-Mexican',[[20,10],[11,7],[7.5,3],[3,0]],[[7.5,0]],[]]
];
export function history(seed){
 const [older,pulses]=stream(seed,'inland shortening').pick(interior);
 const [younger,arcs,rifts,inversion]=stream(seed,'active coast').pick(margins);
 const cap=budget(stream(seed,'belt budget'));
 const events=[];
 function add(type,trace,pairs){
  for(const [start,end] of pairs)events.push({id:trace+'-'+type+'-'+start,type,trace,start,end,strike:0});
 }
 add('collision','interior',pulses);
 add('arc','coast',arcs);
 add('rift','backarc',rifts);
 add('collision','backarc',inversion);
 events.sort((a,b)=>b.start-a.start);
 return {seed,older,younger,events,margin:true,shortening:cap.rate,source:cap.source,
  minimumYears:events[0].start*1e6};
}
