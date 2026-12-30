import {growLand,finish,SHEET,regionalCorrections as all} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import {scenario} from '../trial/history.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const seed=Number(process.argv[2]),mode=process.argv[3],root='belt/raw/'+seed+'-'+mode+'.';
const d=scenario(seed,mode);
const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key===d.place);
console.log(new Date(),root);
const w=growLand(seed,place,d.setting,{log:console.log});
const fields={};
let start,prev;
function add(k,i,x){
 fields[k][i]+=x;
}
function record({stage,h,g,rise,bent,dt,lem,L,epoch}){
 if(!start){
  start=h.slice();prev=h.slice();
  for(const k of ['tectonic','bend','incision','deposition','lake','slide','marine','lava','wetN','lakeN'])fields[k]=new Float64Array(g.N);
 }
 if(stage==='forcing'){
  for(let i=0;i<h.length;i++){
   add('tectonic',i,rise[i]-bent[i]*dt);add('bend',i,bent[i]*dt);
   prev[i]=h[i]+rise[i];
  }
 }else if(stage==='river'){
  for(let i=0;i<h.length;i++){
   const v=h[i]-prev[i];
   add(v<0?'incision':lem.lake[i]?'lake':'deposition',i,v);
   add('wetN',i,lem.wet[i]);add('lakeN',i,lem.lake[i]);
  }
  prev.set(h);
 }else if(stage==='shelf'){
  for(let i=0;i<h.length;i++) add('slide',i,h[i]-prev[i]);
  prev.set(h);
 }
}
const burst=w.S.burst;
if(burst)w.S.burst=(t,dt,h,lava,g)=>{
 burst(t,dt,h,lava,g);
 for(let i=0;i<g.N;i++)add('lava',i,lava[i]);
};
function inspect({marine,h}){
 if(!marine)return;
 for(let i=0;i<h.length;i++)add('marine',i,h[i]-prev[i]);
}
const f=finish(w,604,{log:console.log,...all,record,inspect});
assert(Math.abs(w.S.years-f.elapsed)<.001);
let error=0;
for(let i=0;i<f.g.N;i++){
 fields.marine[i]-=fields.lava[i];
 let sum=start[i];for(const k of Object.keys(fields).slice(0,8))sum+=fields[k][i];
 error=Math.max(error,Math.abs(sum-f.h[i]));
}
console.log('closure',error);assert(error<1e-5);
function save(k,v){
 const z=raster(f.g,v,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
 for(let i=0;i<out.length;i++){
  const j=Math.floor(i/800)*7200+i%800*3;
  let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];
  out[i]=sum/9;
 }
 assert(out.every(Number.isFinite));fs.writeFileSync(root+k,Buffer.from(out.buffer));
}
for(const [k,v] of Object.entries({...fields,start,loose:f.L.loose,h:f.h}))save(k,v);
fs.writeFileSync(root+'json',JSON.stringify({elapsed:f.elapsed,limit:w.S.on({N:0},true).shortening,widths:w.S.widths,error,rivers:w.into.list.length}));
