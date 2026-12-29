import fs from 'node:fs';
import v8 from 'node:v8';
import {growLand,finish,SHEET} from './raw/src/world/land.mjs';
import {past} from './raw/src/world/settings.mjs';
import {raster} from './raw/src/world/raster.mjs';
import assert from 'node:assert/strict';
const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key==='nz');
function save(mode,z){
 const a=new Float32Array(400000);
 for(let i=0;i<a.length;i++){
  const j=Math.floor(i/800)*7200+(i%800)*3;
  let s=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)s+=z[j+y*2400+x];
  a[i]=s/9;
 }
 assert(a.every(Number.isFinite));fs.writeFileSync('study/raw/shore-'+mode+'.h',Buffer.from(a.buffer));
}
for(const mode of ['before','after']){
 const z=fs.readFileSync('../five-evidence/review/raw/311-'+mode+'.h');
 save(mode,new Float32Array(z.buffer,z.byteOffset,z.length/4));
}
const rows=['epoch,stage,sea,x,height,loose,gone,rise,bent'];
function record({epoch,stage,sea,h,g,L,rise,bent}){
 for(let x=710;x<=760;x+=10){
   const i=(235+50)*g.nx+x+50;
   rows.push([epoch,stage,sea,x,h[i],L.loose[i],L.gone[i],rise[i],bent[i]].join(','));
 }
}
for(const [mode,opts] of Object.entries(process.argv.includes('--pair')?{'river-sea':{forwardOnly:true,marineLimit:'both',record}}:{rim:{normalRim:true},forward:{forwardOnly:true},limit:{marineLimit:'both'},sills:{movingSills:true},wet:{movingSills:true,projectedWet:true}})){
 if(fs.existsSync('study/raw/shore-'+mode+'.h'))continue;
 console.log(new Date(),mode);
 const w=Object.assign(growLand(311,place,past,{stop:1}),v8.deserialize(fs.readFileSync('/private/tmp/hinter-geo-14/coarse311.bin')));
 w.sent=i=>w.P[i];assert(!w.S.burst);
 const f=finish(w,604,opts);
 save(mode,raster(f.g,f.h,2400,1500,SHEET.w,SHEET.h));
}

if(typeof rows!=="undefined" && rows.length>1)fs.writeFileSync('study/shore-history.csv',rows.join('\n')+'\n');
