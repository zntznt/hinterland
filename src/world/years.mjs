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
export function departures({n,P,T}){
 const meanP=new Float64Array(stride),meanT=meanP.slice();
 for(let i=0;i<P.length;i++){
  meanP[i%stride]+=P[i]/n;meanT[i%stride]+=T[i]/n;
 }
 return {n,rain:P.map((v,i)=>meanP[i%stride]?v/meanP[i%stride]:1),temp:T.map((v,i)=>v-meanT[i%stride])};
}
const clamp=(x,n)=>Math.max(0,Math.min(n,x));
export function yearReader(seed,archive){
 const {n,rain,temp}=departures(archive),draw=sampler(seed,n),warmup=Math.round(Math.cbrt(n));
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
 return yearReader(seed,await readers.get(key));
}
