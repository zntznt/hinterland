import {stormFactor} from './storm.mjs';
import {atmosphere} from './transect.mjs';
import sources from './supply-weather.json' with {type:'json'};
// The solver works with the sea on the left. Reflect east-side wind vectors
// into that frame, then reflect all output layers back for north-up display.
import {history} from './margin.mjs';
import {past} from './settings.mjs';
import {stream} from './rng.mjs';
import {SHEET} from './land.mjs';
import {raster} from './raster.mjs';
export function coast(seed,library,control={}){
 const drawn=stream(seed,'coastal climate').pick(library);
 const record=control.weather??drawn;
 const donor=control.donor??record;
 const east=record.sea==='E';
 const place=east?{...record,classes:record.classes.map(([m,d,...a])=>[m,(360-d)%360,...a]),
   wind:record.wind.map(a=>a.map((_,i)=>a[(8-i)%8]))}:record;
 const plan=history(seed);
 const setting=(r,n,p)=>{
   const S=past(r,n,p,plan,control.distances);
   S.outside={records:donor.records};
   if(control.storm!==false)S.storm=stormFactor;
   if(control.supply!==false)S.weather=atmosphere(sources[record.key],S.inland);
   return S;
 };
 return {plan,place,donor:donor.key,setting,east};
}
export function orient(a,east,width=800){
 if(east)for(let i=0;i<a.length;i+=width)a.subarray(i,i+width).reverse();
 return a;
}
// Only slide inside the grown collar. No sea-level edits or re-rolls.
// The final routing mask distinguishes connected ocean from isolated depressions.
export function frame(f,east){
 const {g,h,lem}=f;
 const draw=shift=>{
  const grid=shift?{...g,X:g.X.map(x=>x-shift)}:g;
  const wet=raster(grid,lem.wet,800,500,SHEET.w,SHEET.h);
  if(!wet.some(v=>v>=.5))return;
  const z=raster(grid,h,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
  let ocean=0;
  for(let i=0;i<out.length;i++){
   const j=Math.floor(i/800)*7200+i%800*3;
   let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];
   out[i]=sum/9;
   if(wet[i]>=.5&&out[i]<0)ocean++;
  }
  if(ocean&&out.every(Number.isFinite))return {heights:orient(out,east),ocean,shift};
 };
 const initial=draw(0);
 if(initial)return initial;
 for(let i=1;i<=Math.floor(g.margin/g.dx)-2;i++)for(const sign of [-1,1]){
  const result=draw(sign*i*g.dx);
  if(result)return result;
 }
 throw Error('No connected ocean in permissible map frames');
}
