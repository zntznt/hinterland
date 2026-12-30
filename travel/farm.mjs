import fs from 'node:fs';
import {makeLem} from '../src/world/lem.mjs';
import {thirst,runoff} from '../src/world/climate.mjs';
import {NUM} from '../src/world/numbers.mjs';
const nx=800,ny=500,dx=604,N=nx*ny;
const far=Float32Array.from({length:N*8},(_,i)=>dx*(i%8<4?1:Math.SQRT2));
const gate=Uint8Array.from({length:N},(_,i)=>+(i<nx||i>=N-nx||i%nx===0||i%nx===nx-1));
const file='travel/raw/'+process.argv[2],lat=+process.argv[3];
const read=(ext,C)=>new C(fs.readFileSync(file+'.'+ext).buffer);
const h=read('h',Float32Array),id=read('index',Int32Array),d=read('data',Float64Array),ir=read('irr',Float64Array);
const run=new Float64Array(N),potential=run.slice(),rainfed=run.slice(),p=run.slice(),crop=new Uint8Array(N);
const staples=fs.readFileSync('travel/staples.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(',').slice(1).map(Number));
const fit=(v,a,b,c,e)=>Math.max(0,Math.min(1,(v-a)/(b-a),(e-v)/(e-c)));
const months=staples.map(v=>Math.ceil(v[8]*12/365));
const temps=new Float64Array(12);
for(let i=0;i<N;i++){
 if(h[i]<=0) continue;
 const j=id[i]*37;
 let pet=0;
 for(let m=0;m<12;m++){
  temps[m]=d[j+m]+6.5*(d[j+36]-h[i]/1000);
  pet+=thirst(temps[m],d[j+12+m],lat,m);
  p[i]+=d[j+24+m];
 }
 run[i]=runoff(p[i],pet)/1000;
 const x=i%nx;
 const grade=Math.max(...[x?i-1:i,x<nx-1?i+1:i,i<nx?i:i-nx,i<N-nx?i+nx:i].map(j=>Math.abs(h[i]-h[j])))/dx;
 if(Math.atan(grade)*180/Math.PI>NUM.plough)continue;
 let wet=0;
 for(let k=0;k<staples.length;k++){
  const [a,b,c,e,r,s,t,u]=staples[k];
  let best=0;
  for(let m=0;m<12;m++){
   let score=1;
   for(let w=0;w<months[k] && score>best;w++)score=Math.min(score,fit(temps[(m+w)%12],a,b,c,e));
   best=Math.max(best,score);
  }
  const rain=Math.min(best,fit(p[i],r,s,t,u));
  const watered=Math.min(best,fit(Math.max(p[i],s),r,s,t,u));
  if(rain>rainfed[i]){rainfed[i]=rain;crop[i]=k+1}
  wet=Math.max(wet,watered);
 }
 potential[i]=(1-ir[i])*rainfed[i]+ir[i]*wet;
}
const lem=makeLem({nx,ny,dx,far,gate});
lem.route(h,0,run,gate);
for(const [ext,v] of Object.entries({potential,rainfed,p,crop,down:Int32Array.from(lem.down),flow:Float32Array.from(lem.Q,q=>q/31557600),wet:lem.wet,filled:Float64Array.from(lem.fill)})){
 if(!v.every(Number.isFinite))throw Error(ext);
 fs.writeFileSync(file+'.'+ext,Buffer.from(v.buffer));
}
