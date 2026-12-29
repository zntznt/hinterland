// Same sloping pool, single sediment source and supply on either side of 773a729.
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const results=[];
for(const rev of ['773a729^','773a729','mixed']){
 if(rev!=='mixed'){
  const folder='study/raw/'+rev;
  fs.mkdirSync(folder,{recursive:true});
  for(const file of ['lem.mjs','numbers.mjs'])fs.writeFileSync(folder+'/'+file,execFileSync('git',['show',rev+':src/world/'+file]));
 }
 const {makeLem}=await import(rev==='mixed'?'../src/world/lem.mjs':'./raw/'+rev+'/lem.mjs');
 const zeros=()=>new Float64Array(35),h=zeros().fill(20),P=zeros();
 h.set([-1,10,5,4,3,2,1],14);P[16]=5*100**2;
 const l=makeLem({nx:7,ny:5,dx:100,inflow:{A:zeros(),Q:zeros(),P},lakeFloor:'sections'});
 l.step(h,1,{rise:zeros(),rock:zeros()});
 const floor=Array.from(h.slice(16,21));
 results.push({rev,floor});
 assert(Math.abs(floor.reduce((x,y)=>x+y)-20)<1e-6);
}
assert(results[0].floor[4]===results[0].floor[3]);
assert(results[1].floor[4]===1);
assert(results[2].floor[4]>1 && results[2].floor[4]<results[2].floor[3]);
console.log(results);
fs.writeFileSync('study/fixture.json',JSON.stringify(results,null,2)+'\n');
