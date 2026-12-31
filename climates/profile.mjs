import fs from 'node:fs';
import {makeLem} from '../src/world/lem.mjs';
const nx=800,ny=500,dx=604,N=nx*ny;
const far=Float32Array.from({length:N*8},(_,i)=>dx*(i%8<4?1:Math.SQRT2));
const gate=Uint8Array.from({length:N},(_,i)=>+(i<nx||i>=N-nx||i%nx===0||i%nx===nx-1));
// Common raster diagnostic, independent of growth routing and external rivers.
const path='climates/raw/'+process.argv[2];
const h=new Float32Array(fs.readFileSync(path+'.h').buffer);
const {down,A,fill,len,route}=makeLem({nx,ny,dx,far,gate});
route(h,0,null,gate);
const k=new Float64Array(N).fill(NaN);
for(let i=0;i<N;i++){
 if(h[i]<=0||A[i]<1e6)continue;
 let j=i,d=0,chi=0;
 while(d<8*dx&&down[j]!==j&&h[j]>0&&fill[j]-h[j]<=.001){
   chi+=len[j]/A[j]**.45;
   d+=len[j];j=down[j];
 }
 if(d>=8*dx&&h[j]>0&&fill[j]-h[j]<=.001&&h[i]>=h[j])k[i]=(h[i]-h[j])/chi;
}
for(const [tag,a] of Object.entries({ks:k,area:A}))fs.writeFileSync(path+'.'+tag,Buffer.from(Float64Array.from(a).buffer));
