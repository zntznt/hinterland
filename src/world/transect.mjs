// Input stations are in solver coordinates, so positive x points inland.
// Interpolate forcing responses, not a target rain total. Keep monthly
// weather for finished maps and the original directional grouping for growth.
import {makeRain,yearly} from './climate.mjs';
import {CN,CDX,SHEET} from './land.mjs';
export function atmosphere(sites,inland,n=CN,dx=CDX){
 const N=n*n,run=makeRain(n,dx);
 const weights=sites.map(()=>new Float64Array(N));
 for(let i=0;i<N;i++){
  const km=inland((i%n+.5-n/2)*dx+SHEET.w/2,((i/n|0)+.5-n/2)*dx+SHEET.h/2)/1000;
  let j=0;while(j+1<sites.length-1&&sites[j+1].km<km)j++;
  const t=Math.max(0,Math.min(1,(km-sites[j].km)/(sites[j+1].km-sites[j].km)));
  weights[j][i]=1-t; weights[j+1][i]=t;
 }
 const annual=sites.map(s=>yearly(s.classes));
 return function rain(h,unused,months=12,component){
  const out=Array.from({length:months},()=>new Float64Array(N));
  sites.forEach(({classes,drizzle},j)=>{
   const other=component&&out.map(()=>new Float64Array(N));
   const grid=run(h,months===1?annual[j]:classes,months,null,other);
   for(let m=0;m<months;m++){
    const light=months===1?drizzle.reduce((a,b)=>a+b,0):drizzle[m];
    for(let i=0;i<N;i++){
     out[m][i]+=(grid[m][i]+light)*weights[j][i];
     if(other)component[m][i]+=other[m][i]*weights[j][i];
    }
   }
  });
  return out;
 };
}
