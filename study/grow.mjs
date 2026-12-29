// Materialize 251b391 under study/raw via git archive before running this.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {ROCK} from './raw/src/world/numbers.mjs';
const looseWeak=ROCK.loose.weak;
import {past} from './raw/src/world/settings.mjs';
import {raster} from './raw/src/world/raster.mjs';
const root='study/raw/src/world/';
const equal=process.argv[2]==='equal';
const factor=equal?JSON.parse(fs.readFileSync('study/raw/13.summary')).mean:0;
const source=fs.readFileSync(root+'land.mjs','utf8')
 .replace('lem.step(h, dt, { rise, rock, runoff: run, keep','globalThis.observe(g,h,U,rise,rock,dt,erode,false); lem.step(h, dt, { rise, rock, runoff: run, keep')
 .replace("beforeSolve?.({epoch", "globalThis.observe(g,h,now,rise,rock,dt,w.erode,true); beforeSolve?.({epoch")
 .replaceAll('L.kind(i).weak',equal?'(L.kind(i)===ROCK.loose?ROCK.loose.weak:'+factor+')':'L.kind(i).weak');
fs.writeFileSync(root+'observed.mjs',source);
const {growLand,finish,regionalCorrections,SHEET,reader}=await import('./raw/src/world/observed.mjs');
const places=JSON.parse(fs.readFileSync(root+'places.json'));
for(const seed of process.argv.slice(3).map(Number)){
 const key=({11:'or',12:'nz',13:'ws',14:'nz',15:'or'})[seed],name='past-'+key+'-'+seed,p='study/raw/'+seed+(equal?'-equal.':'.');
 if(fs.existsSync(p+'summary'))continue;
 let coarse,fields,age=0,count=0,total=0,weight=0,masked=0;
 function blank(g){return Object.fromEntries(['start','weak0','lift','net','weakTime','late'].map(k=>[k,new Float64Array(g.N)]))}
 globalThis.observe=(g,h,u,r,k,dt,E,fine)=>{
  if(!fields){fields=blank(g);coarse=g;fields.start.set(h);fields.weak0.set(k.map(x=>x/E))}
  if(fine&&!fields.parent){
   const look=reader(coarse),sample=Object.values(fields),out=blank(g),to=Object.values(out);
   for(let i=0;i<g.N;i++){
    const a=look(g.X[i],g.Y[i],...sample);
    for(let j=0;j<a.length;j++)to[j][i]=a[j];
   }
   fields=out;fields.parent=h.slice();
  }
  count++;age+=dt;
  const {lift,net,weakTime,late}=fields;
  for(let i=0;i<g.N;i++){
   if(h[i]>0){
    const w=g.dx*g.dx*dt;
    if(k[i]===E*looseWeak)masked+=w;
    else {weight+=w;total+=k[i]/E*w;}
   }
   lift[i]+=u[i]*dt;net[i]+=r[i];weakTime[i]+=k[i]/E*dt;
   if(fine)late[i]+=u[i]*dt;
  }

 };
 const parent=growLand(seed,places.find(q=>q.key===key),past,{log:console.log});
 const f=finish(parent,604,{log:console.log,...regionalCorrections}),g=f.g;
 assert(Math.abs(age-f.S.years)<.001);
 const draw=a=>raster(g,a,2400,1500,SHEET.w,SHEET.h);
 fields.weakTime=fields.weakTime.map(x=>x/age);
 fields.weakEnd=f.h.map((_,i)=>equal && f.L.kind(i)!==ROCK.loose ? factor : f.L.kind(i).weak);
 const {gone,loose,lava}=f.L;
 const all={...fields,gone,loose,lava,h:f.h};
 for(const [k,a] of Object.entries(all)){
  const z=draw(a),out=new Float32Array(800*500);
  for(let i=0;i<out.length;i++){
   const j=Math.floor(i/800)*7200+(i%800)*3;
   let s=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)s+=z[j+y*2400+x];
   out[i]=s/9;
  }
  fs.writeFileSync(p+k,Buffer.from(out.buffer));
 }
 const info={name,count,age,years:f.S.years,mean:total/weight,covered:masked/(masked+weight),equal,factor};
 fs.writeFileSync(p+'summary',JSON.stringify(info));
 console.log(info);
}
