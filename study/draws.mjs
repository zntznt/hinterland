import fs from 'node:fs';
import {stream,bumps} from './raw/src/world/rng.mjs';
import {NUM} from './raw/old/src/world/numbers.mjs';
const out=['seed,version,setting,Te_m,rate_mm_yr,broad_zero_m'];
let lo=0,hi=NUM.crustDeep;
while(hi-lo>1e-8){
 const v=(lo+hi)/2;
 if(NUM.crust*9.81*v*(NUM.crustDeep+v/2*NUM.mantle/(NUM.mantle-NUM.crust))/2>NUM.push)hi=v;else lo=v;
}
for(const [version,path,src] of [['old','old/','settings'],['matched','','matched'],['current','','settings']]){
 const root='study/raw/'+path+'src/world/';
 let code=fs.readFileSync(root+src+'.mjs','utf8')
 .replaceAll('U = M.lift(r)','U = (globalThis.drawRate = M.lift(r))')
 .replace('U = M.arcLift(r) * 2','U = (globalThis.drawRate = M.arcLift(r)) * 2')
 .replace(/most = (1e3 \* H.push(?:Meet|Arc)\(own\))/g,'most = (globalThis.limit = $1)');
 const name='draw-'+version+'.mjs';fs.writeFileSync(root+name,code);
 const {past}=await import('./raw/'+path+'src/world/'+name);
 for(let i=11;i<=15;i++){
   globalThis.drawRate=globalThis.limit=null;
   const s=past(stream(i,'setting'),bumps(i));
   out.push([i,version,s.name.split(',')[0],s.Te,drawRate==null?'':drawRate*1e3,drawRate==null?'':limit??lo].join(','));
 }
}
console.log(out.join('\n'));fs.writeFileSync('study/draws.csv',out.join('\n')+'\n')
