import fs from 'node:fs';
import assert from 'node:assert/strict';
import {makeLem} from '../src/world/lem.mjs';
import {ROCK,NUM} from '../src/world/numbers.mjs';
import {thirst,runoff} from '../src/world/climate.mjs';
const nx=80,ny=80,N=nx*ny,dx=604;
const far=Float32Array.from({length:N*8},(_,i)=>dx*(i%8<4?1:Math.SQRT2));
const inner=i=>i%80>=8&&i%80<72&&i>=640&&i<N-640;
const gate=Uint8Array.from({length:N},(_,i)=>+(i<nx||i>=N-nx||i%nx===0||i%nx===nx-1));
const median=a=>{a.sort((b,c)=>b-c);return (a[a.length>>1]+a[(a.length-1)>>1])/2};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function measure(h){
 const a=makeLem({nx,ny,dx,far,gate});
 a.route(h,0,null,gate);
 const rel=[],k=[];
 for(let y=8;y<72;y+=8)for(let x=8;x<72;x+=8){
  const heights=Array.from({length:64},(_,j)=>h[(y+(j>>3))*80+x+j%8]);
  rel.push(Math.max(...heights)-Math.min(...heights));
 }
 for(let i=0;i<N;i++)if(inner(i)&&a.A[i]>=1e7&&a.down[i]!==i&&a.fill[i]-h[i]<=.001&&h[i]>a.fill[a.down[i]])
  k.push(a.A[i]**.45*(h[i]-a.fill[a.down[i]])/a.len[i]);
 return [median(rel),median(k)];
}
const verify=process.argv.includes('--check-rain');
const area=verify?(await import('./area.mjs')).makeLem:makeLem;
const rows=verify?fs.readFileSync('climates/river.csv','utf8').trim().split('\n').slice(1).filter(x=>x.includes(',current,')).map(x=>{
 const fields=fs.readFileSync('climates/river.csv','utf8').split('\n')[0].split(',');
 return Object.fromEntries(x.split(',').map((v,i)=>[fields[i],isNaN(+v)?v:+v]));
}):[];
for(const [key,lat,rock,u] of [['taiwan',23.7,'slate',5],['akaishi',35.65,'sandstone',4],['ardennes',50.2,'slate',.06],['ardennes',50.2,'slate',.2]]){
 const path='climates/raw/'+key;
 const initial=new Float64Array(fs.readFileSync(path+'.h').buffer);
 const {rain,temp,range}=JSON.parse(fs.readFileSync(path+'.weather'));
 const observed=measure(initial),P=mean(rain)*12;
 const R=initial.map(z=>runoff(P,temp.reduce((e,t,i)=>e+thirst(t-6.5*z/1000,range[i],lat,i),0))/1000);
 for(const [law,n,K] of [['current',2.3,NUM.K],['A2',1.63,.07e-6],['A4',1,1.4e-6]]){
  if(verify&&law==='current')continue;
  const h=initial.slice(),rise=h.map((_,i)=>gate[i]?0:u);
  const lem=area({nx,ny,dx,n,G:1,far,gate,lakeFloor:'shared'});
  const coeff=h.map(()=>K*2*ROCK[rock].weak);
  let events=0,pre;
  for(let j=0;j<119;j++){
   lem.step(h,1000,{rise,rock:coeff,runoff:verify||law==='current'?R:null,open:gate,beforeSlides:()=>{pre=h.slice()}});
   for(let i=0;i<N;i++)if(h[i]<pre[i])events++;
  }
  assert(h.every(Number.isFinite));
  const [relief,ks]=measure(h),balance=1-mean(h.map((v,i)=>v-initial[i]).filter((_,i)=>inner(i)))/(u*119);
  const error=mean([relief/observed[0],ks/observed[1],balance].map(v=>v>0?Math.abs(Math.log(v)):Infinity));
  rows.push({key,u,rock,law,P,R:mean(R),events,rel0:observed[0],relief,k0:observed[1],ks,balance,error});
 }
}
const scores=[];
for(const law of ['current','A2','A4']){
 const err=['taiwan','akaishi','ardennes'].map(key=>mean(rows.filter(r=>r.key===key&&r.law===law).map(x=>x.error)));
 const pass=law!=='current'&&mean(err)<scores[0].avg&&Math.max(...err)<=scores[0].worst&&err.filter((e,i)=>e<scores[0].err[i]).length>=2;
 scores.push({law,err,avg:mean(err),worst:Math.max(...err),pass});
}
console.log(scores);
fs.writeFileSync(verify?'climates/river-rain.csv':'climates/river.csv',[Object.keys(rows[0]),...rows.map(r=>Object.values(r).map(v=>typeof v==='number'?+v.toFixed(6):v))].join('\n')+'\n');
