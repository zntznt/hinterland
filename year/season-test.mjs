import assert from 'node:assert/strict';
import {balance,workspace,seasons} from '../src/world/seasons.mjs';
const annual=a=>a.reduce((s,x)=>s+x,0);
for(const temp of [-30,-5,0,5,25]){
 const a=workspace();
 a.precip.fill(100);a.temp.fill(temp);
 balance(a);
 assert(Math.abs(annual(a.flow)+a.ice-1200)<1e-7);
 assert.equal(annual(a.grow),temp>5?12:0);
}
const dry=workspace();dry.pet.fill(60);dry.temp.fill(12);
balance(dry);assert.equal(annual(dry.flow)+annual(dry.grow),0);
const test=workspace();test.precip.fill(150);test.pet.fill(15);test.temp.fill(15);
test.temp[11]=-5;balance(test);assert(test.snow[11]>100&&test.snow[0]===0);
const place={km:[0],lat:40,temp:[Array(12).fill(10)],range:[Array(12).fill(0)],lapse:Array(12).fill(6)};
const {months}=seasons({place,h:[1,1,0],lem:{wet:[0,0,1],order:[2,1,0],down:[1,2,2],count:3},dx:604,km:()=>0,latitude:()=>40,precip:()=>50});
for(const m of months){assert.equal(m.flow[1],2*m.flow[0]);assert.equal(m.flow[2],0);}
console.log('cyclic water, thaw, dryland and routing checks passed');
