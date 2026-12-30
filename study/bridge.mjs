// Each run uses fresh scenario draws. Change just one setting between neighbours.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {past as old} from './raw/old/src/world/settings.mjs';
import {past as current} from './raw/src/world/settings.mjs';
import {bumps,stream} from './raw/src/world/rng.mjs';
const fresh='study/raw/src/world/',base='study/raw/old/src/world/';
const read=p=>fs.readFileSync(p,'utf8');
const settings=read(fresh+'settings.mjs');
const match=settings.replace('act = draw < .66 ? 0 : draw < .66 + .34 * 4 / 10 ? .5 : .9','act = draw');
assert(match!==settings);fs.writeFileSync(fresh+'matched.mjs',match);
const {past:matched}=await import('./raw/src/world/matched.mjs');
const a=read(base+'land.mjs'),b=read(fresh+'land.mjs');
function change(s,from,to){assert(s.includes(from),from);return s.replace(from,to)}
// Preserve the old sea stages and 30 polish steps. The last 5% replaces
// coarse history instead of appending to it. Sample events at their own ages.
let clock=change(a,'stop = steps','stop = steps * (1-NUM.polish)');
clock=change(clock,'S.burst(t * dt,','S.burst((t + 1 - every) * dt,');
clock=change(clock,'let mud; const act','let age=S.years*(1-NUM.polish); let mud; const act');
clock=change(clock,'      for (let i = 0; i < N; i++) { rock[i] = w.erode',`      rising(L.ground, age+dt/2, now, g, broad);
      for (let i=0;i<N;i++) if (open[i]||gate[i]) now[i]=0;
      for (let i = 0; i < N; i++) { rock[i] = w.erode`);
clock=change(clock,'      if ((since += dt)',`      if(S.burst) S.burst(age,dt,h,L.lava,g);
      age+=dt;
      if ((since += dt)`);
clock=change(clock,'act(S.years * NUM.polish, polish','act(S.years * NUM.polish - NUM.iceAge - NUM.iceDeep - NUM.seaBack, polish');
clock=change(clock,'  w.sky(h, g, L.ground, run); lem.route','  if(Math.abs(age-S.years)>.001)throw Error("clock");\n  w.sky(h, g, L.ground, run); lem.route');
const uplift=clock.slice(0,clock.indexOf('const room ='))+b.slice(b.indexOf('const room = (z, most)'),b.indexOf('// Slip on a fault'))+clock.slice(clock.indexOf('// Slip on a fault'));
assert(uplift.includes('most) =>')&&uplift.length<clock.length+2000);
for(const [name,code] of [['clock',clock],['uplift',uplift]])fs.writeFileSync(base+name+'.mjs',code);
const C=await import('./raw/old/src/world/clock.mjs'),U=await import('./raw/old/src/world/uplift.mjs'),M=await import('./raw/src/world/land.mjs');
const places=JSON.parse(read(fresh+'places.json'));
const draw=(f,i)=>f(stream(i,'setting'),bumps(i));
const jobs=process.argv.slice(2);
for(const task of jobs){
 const [phase,number]=task.split('-'),seed=Number(number),key=({11:'or',12:'nz',13:'ws',14:'nz',15:'or'})[seed];
 const prefix='study/raw/'+task+'.';
 if(fs.existsSync(prefix+'json'))continue;
 const A=draw(old,seed),B=draw(current,seed),T=draw(matched,seed);
 assert.equal(A.name,T.name);assert.equal(A.Te,T.Te);assert.equal(A.years,B.years);
 if(['regime','stiffness'].includes(phase)&&A.name===B.name){
   for(const ext of ['json','h','gone'])fs.copyFileSync('study/raw/history-'+seed+'.'+ext,prefix+ext);
   continue;
 }
 const engines={renewal:C,clock:C,surface:C,history:U,regime:U,stiffness:U,mechanics:M};
 const engine=engines[phase];assert(engine);
 const scenario={renewal:T,clock:A,surface:{...A,first:B.first},history:T,regime:{...B,Te:A.Te},stiffness:B,mechanics:B}[phase];
 console.log(new Date(),task,scenario.name,scenario.Te);
 const parent=engine.growLand(seed,places.find(q=>q.key===key),()=>scenario,{log:console.log});
 let startGone,startH;
 const f=engine.finish(parent,604,{log:console.log,record:engine===M?e=>{
   if(!startGone){startGone=e.L.gone.slice();startH=e.h.slice()}
 }:undefined});
 const {raster}=await import(engine===M?'./raw/src/world/raster.mjs':'./raw/old/src/world/raster.mjs');
 for(const [key,v]of Object.entries({h:f.h,gone:f.L.gone,...(startGone?{startGone,startH}:{})})){
  const z=raster(f.g,v,2400,1500,engine.SHEET.w,engine.SHEET.h),out=new Float32Array(400000);
  for(let i=0;i<out.length;i++){
   const j=Math.floor(i/800)*7200+(i%800)*3;
   let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];
   out[i]=sum/9;
  }
  assert(out.every(Number.isFinite));
  fs.writeFileSync(prefix+key,Buffer.from(out.buffer));
 }
 fs.writeFileSync(prefix+'json',JSON.stringify({name:scenario.name,Te:scenario.Te,years:scenario.years}));
}
