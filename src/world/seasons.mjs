// A repeating 365-day climatology. Temperature °C, water mm, flow m³/s.
// Sources, equations and limitations in year/STATIONS.md.
import {snowy,thirst,seaLevelTemp,lapse,DAYS} from './climate.mjs';
const series=()=>new Float64Array(12);
export function workspace(){
 return {temp:series(),precip:series(),rain:series(),pet:series(),snow:series(),
   liquid:series(),grow:series(),flow:series(),surplus:series(),ice:0};
}
// Solve December carry-in exactly. For the snow reservoir, ending
// snow is max(start + annual net, largest nonnegative suffix of net).
// Any permanent annual accumulation moves to ice at the year boundary.
export function balance(a,state){
 const {temp:T,precip:P,rain,pet:E,snow,liquid,grow,flow,surplus}=a;
 let total=0,pack=0;
 for(let m=0;m<12;m++){
  const solid=P[m]*snowy(T[m]);
  rain[m]=P[m]-solid;
  const delta=solid-3*DAYS[m]*Math.max(0,T[m]);
  total+=delta;pack=Math.max(0,pack+delta);
 }
 a.ice=Math.max(0,total);
 pack-=a.ice;
 if(state?.ready)pack=state.pack;
 let perennial=pack;
 // The soil map for a full cycle is min(c, b+s*x) at initial water x.
 const capacity=155;
 let c=capacity,b=0,s=1;
 for(let m=0;m<12;m++){
  pack+=P[m]-rain[m];
  const thaw=Math.min(pack,3*DAYS[m]*Math.max(0,T[m]));
  snow[m]=pack-=thaw;
  perennial=Math.min(perennial,pack);
  liquid[m]=rain[m]+thaw;
  const net=liquid[m]-E[m];
  if(net>=0){b+=net;c=Math.min(capacity,c+net);}
  else{const f=Math.exp(net/capacity);b*=f;c*=f;s*=f;}
 }
 let soil=s<1?Math.min(c,b/(1-s)):c,storage=0;
 if(state?.ready){soil=state.soil;storage=state.store;}
 for(let m=0;m<12;m++){
  grow[m]=+(T[m]>5 && liquid[m]+soil>E[m]/2);
  const net=liquid[m]-E[m];
  if(net>=0){const next=soil+net;surplus[m]=Math.max(0,next-capacity);soil=Math.min(next,capacity);}
  else{soil*=Math.exp(net/capacity);surplus[m]=0;}
  flow[m]=storage=.5*(storage+surplus[m]);
 }
 if(state?.ready){
  // Snow surviving the whole year moves into permanent ice.
  a.ice=perennial;state.pack=pack-perennial;state.soil=soil;state.store=storage;
  return a;
 }
 storage/=1-.5**12;
 for(let m=0;m<12;m++)flow[m]=storage=.5*(storage+surplus[m]);
 if(state){state.ready=true;state.pack=pack-a.ice;state.soil=soil;state.store=storage;}
 return a;
}
export function climateAt(a,place,km,height,lat,precip,i){
 for(let m=0;m<12;m++){
  const t=seaLevelTemp(place,km,m)-lapse(place,m)*Math.max(0,height)/1000;
  a.temp[m]=t;a.precip[m]=precip(m,i);
  a.pet[m]=thirst(t,seaLevelTemp(place,km,m,'range'),lat,m);
 }
 return balance(a);
}
export function seasons({place,h,lem,into,dx,km,latitude,precip},cell=climateAt){
 const months=Array.from({length:12},()=>({
  temperature:new Float32Array(h.length),precipitation:new Float32Array(h.length),
  rain:new Float32Array(h.length),snow:new Float32Array(h.length),flow:new Float32Array(h.length),
  growing:new Uint8Array(h.length)
 }));
 const ice=new Float32Array(h.length),a=workspace(),vol=dx*dx/1000;
 for(let i=0;i<h.length;i++){
  cell(a,place,km(i),h[i],latitude(i),precip,i);
  if(!lem.wet[i])ice[i]=a.ice;
  for(let m=0;m<12;m++){
   const f=months[m];
   f.temperature[i]=a.temp[m];f.precipitation[i]=a.precip[m];f.rain[i]=a.rain[m];
   if(lem.wet[i])continue;
   f.snow[i]=a.snow[m];f.growing[i]=a.grow[m];
   f.flow[i]=a.flow[m]*vol/(86400*DAYS[m])+(into?.Q?.[i]??0)/(365*86400);
  }
 }
 // The existing routing graph is read only. Do not trigger a new drainage draw.
 for(const {flow} of months){
  for(let j=lem.count-1;j>=0;j--){
   const i=lem.order[j],d=lem.down[i];
   if(!lem.wet[i]&&d!==i&&!lem.wet[d])flow[d]+=flow[i];
  }
 }
 return {months,ice};
}
