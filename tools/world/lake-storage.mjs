import fs from 'node:fs';
import {routeStorage} from '../../src/world/lake-water.mjs';
const {nx,ny,dx,dt,frames,site}=JSON.parse(fs.readFileSync(process.argv[2]));
const {runoff,Q}=JSON.parse(fs.readFileSync(process.argv[3]));
const n=nx*ny,s=dx*dx;
for(const loss of [0,1]){
  let carry=new Float64Array(n),prior=0;
  for(const f of frames){
    const years=dt*(f.t-prior);
    const supply=Float64Array.from(runoff,(v,i)=>(v*s+Q[i])*years);
    const {held,...budget}=routeStorage({nx,ny,dx,...f},carry,supply,years*loss);
    console.log(JSON.stringify({t:f.t,loss,years,siteDepth:held[site]/s,...budget}));
    carry=held;prior=f.t;
  }
}
