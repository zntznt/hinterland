import {eligible} from './era.mjs';
// CRU TS 4.09, University of East Anglia and Met Office, OGL v3.
// See years/YEARS.md. Solver x runs from the offshore side inland.
import {stream} from './rng.mjs';
import {thirst,seaLevelTemp,lapse} from './climate.mjs';
import {balance,seasons} from './seasons.mjs';
const sites=40,stride=12*sites;
export function sampler(seed,n,length=Math.round(Math.cbrt(n))){
 const offset=Math.floor(stream(seed,'year offset').u()*length);
 return year=>{
  if(!Number.isSafeInteger(year)||!Number.isSafeInteger(year+offset))throw RangeError('Expected an integer year');
  const y=year+offset,block=Math.floor(y/length);
  const start=Math.floor(stream(seed,'climate block '+block).u()*n);
  return (start+(y-block*length))%n;
 };
}
export function decode({data,land}){
 const s=atob(data),b=new DataView(Uint8Array.from(s,c=>c.charCodeAt(0)).buffer);
 const n=b.byteLength/(4*stride);
 if(!Number.isInteger(n)||n<1||land.length!==sites)throw Error('Invalid climate archive');
 const values=Float64Array.from({length:b.byteLength/2},(_,i)=>b.getInt16(2*i,true)/10);
 return {n,land,P:values.subarray(0,n*stride),T:values.subarray(n*stride)};
}
// Source dates are zero-based offsets from 1901. Break blocks at gaps.
// On leaving a supported run, jump uniformly to a run head. This keeps
// the marginal draw uniform, including dates at either side of a gap.
export function sourceSampler(seed,dates,length=Math.round(Math.cbrt(dates.length))){
 if(!dates.length)throw RangeError('No supported climate years');
 const set=new Set(dates),heads=dates.filter(i=>!set.has(i-1));
 const offset=Math.floor(stream(seed,'year offset').u()*length);
 return year=>{
  if(!Number.isSafeInteger(year)||!Number.isSafeInteger(year+offset))throw RangeError('Expected an integer year');
  const y=year+offset,block=Math.floor(y/length),r=stream(seed,'climate block '+block);
  let index=r.pick(dates);
  for(let j=0;j<y-block*length;j++)index=set.has(index+1)?index+1:r.pick(heads);
  return index;
 };
}
export function line(dates,at){
 const x=dates.reduce((s,i)=>s+i,0)/dates.length;
 const y=dates.reduce((s,i)=>s+at(i),0)/dates.length;
 let xx=0,xy=0;
 for(const i of dates){xx+=(i-x)**2;xy+=(i-x)*(at(i)-y);}
 const slope=xx?xy/xx:0;
 return i=>y+(i-x)*slope;
}
export function departures({n,P,T,valid=Array.from({length:n},(_,i)=>i)}){
 const rain=new Float64Array(P.length),temp=new Float64Array(P.length);
 for(let k=0;k<stride;k++){
  const mean=valid.reduce((s,i)=>s+P[i*stride+k],0)/valid.length;
  const trend=line(valid,i=>T[i*stride+k]);
  for(const i of valid){
   const j=i*stride+k;
   rain[j]=mean?P[j]/mean:1;temp[j]=T[j]-trend(i);
  }
 }
 return {n:valid.length,rain,temp,valid};
}
const clamp=(x,n)=>Math.max(0,Math.min(n,x));
export function yearReader(seed,archive){
 const {n,rain,temp,valid}=departures(archive),draw=sourceSampler(seed,valid),warmup=Math.round(Math.cbrt(n));
 return (year,params)=>{
  const {g}=params;
  const offsets=Array.from({length:warmup+1},(_,i)=>stride*draw(year-warmup+i));
  const normalP=new Float64Array(12),normalT=normalP.slice(),range=normalP.slice();
  const state={};
  function cell(a,place,km,h,lat,p,i){
   const x=clamp(g.X[i]/60400-.5,7),y=clamp(g.Y[i]/60400-.5,4);
   const left=Math.min(6,Math.floor(x)),top=Math.min(3,Math.floor(y));
   const u=x-left,v=y-top,j=top*8+left;
   const interp=(field,k)=>(1-v)*((1-u)*field[k]+u*field[k+1])+v*((1-u)*field[k+8]+u*field[k+9]);
   for(let m=0;m<12;m++){
    normalP[m]=p(m,i);normalT[m]=seaLevelTemp(place,km,m)-lapse(place,m)*Math.max(0,h)/1000;
    range[m]=seaLevelTemp(place,km,m,'range');
   }
   state.ready=false;
   for(const start of offsets){
    for(let m=0;m<12;m++){
     const k=start+sites*m+j;
     a.precip[m]=normalP[m]*interp(rain,k);
     a.temp[m]=normalT[m]+interp(temp,k);
     a.pet[m]=thirst(a.temp[m],range[m],lat,m);
    }
    balance(a,state);
   }
  }
  return {...seasons(params,cell),year,sourceYear:1901+draw(year)};
 };
}
const readers=new Map();
export async function climateReader(seed,key){
 if(!/^[a-z]{2}$/.test(key))throw RangeError('A coastal climate key is required');
 if(!readers.has(key))readers.set(key,import('./years/'+key+'.json',{with:{type:'json'}}).then(m=>decode(m.default)));
 return yearReader(seed,{...await readers.get(key),valid:eligible(key)});
}
