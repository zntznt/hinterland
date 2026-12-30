import fs from 'node:fs';
import {makeLem} from '../src/world/lem.mjs';
import {CROPS,year,grain} from '../src/world/soil.mjs';
import {thirst,runoff} from '../src/world/climate.mjs';
import {NUM} from '../src/world/numbers.mjs';
const nx=800,ny=500,dx=604,N=nx*ny;
const far=Float32Array.from({length:N*8},(_,i)=>dx*(i%8<4?1:Math.SQRT2));
const gate=Uint8Array.from({length:N},(_,i)=>+(i<nx||i>=N-nx||i%nx===0||i%nx===nx-1));
const normals=JSON.parse(fs.readFileSync('study/normals.json'));
const file='study/raw/'+process.argv[2], d=normals[process.argv[3]];
const h=new Float32Array(fs.readFileSync(file+'.h').buffer);
if(h.length!==N)throw Error('wrong shape');
const wheat=new Float32Array(N),run=new Float64Array(N);
const T=new Float64Array(12), E=T.slice(), use=T.slice(), P=d.pre, annual=P.reduce((a,b)=>a+b);
for(let i=0;i<N;i++){
 if(h[i]<=0)continue;
 let pet=0;
 for(let m=0;m<12;m++){
  T[m]=d.tmp[m]+6.5*(d.elv[0]-h[i]/1000);
  pet+=E[m]=thirst(T[m],d.dtr[m],d.lat,m);
 }
 run[i]=runoff(annual,pet)/1000;
 const x=i%nx;
 const grade=Math.max(...[x?i-1:i,x<nx-1?i+1:i,i<nx?i:i-nx,i>=N-nx?i:i+nx].map(j=>Math.abs(h[i]-h[j])))/dx;
 if(Math.atan(grade)*180/Math.PI<=NUM.plough){
  year(P,E,T,150,use);wheat[i]=grain(use,E,T,CROPS.wheat);
 }
}
const lem=makeLem({nx,ny,dx,far,gate});
lem.route(h,0,run,gate);
for(const [ext,v] of Object.entries({wheat,down:Int32Array.from(lem.down),flow:Float32Array.from(lem.Q,q=>q/31557600),wet:lem.wet,filled:Float64Array.from(lem.fill)}))
 fs.writeFileSync(file+'.'+ext,Buffer.from(v.buffer));
