import assert from 'node:assert/strict';
import {makeGrid,landward} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
import {stream,bumps} from '../../src/world/rng.mjs';
const S=past(stream(548,'setting'),bumps(548));
const sample=(dx,pad)=>{
  const g=makeGrid(dx,30000,0,pad), inland=g.X.map((x,i)=>S.inland(x,g.Y[i]));
  const old=landward(g,inland), normal=landward(g,inland,true);
  const {nx,ny}=g,d=Math.round(45000/dx), clamp=(x,n)=>Math.min(n-1-d,Math.max(d,x));
  for(let i=0;i<g.N;i++){
    const x=i%nx,y=Math.floor(i/nx),rim=!x||!y||x===nx-1||y===ny-1;
    const expected=rim&&inland[i]>0?Math.max(0,inland[i]-inland[clamp(y,ny)*nx+clamp(x,nx)]):0;
    assert.equal(old[i],expected);
  }
  return {g,old,normal};
};
const a=sample(3020,{});
for(const side of ['east','west','north','south']){
  const {g,normal,old}=sample(3020,{[side]:1});
  if(side==='east'){assert.ok(a.old[169]>3600&&old[169]===0);assert.equal(a.normal[169],0);}
  const {nx,ny}=a.g;
  for(let i=0;i<a.g.N;i++){
    const x=i%nx,y=Math.floor(i/nx);
    if(side==='east'||side==='west'){
      if((y!==0&&y!==ny-1)||x===0||x===nx-1)continue;
    }else if((x!==0&&x!==nx-1)||y===0||y===ny-1)continue;
    const j=(y+g.padding.north)*g.nx+x+g.padding.west;
    assert.equal(normal[j],a.normal[i]);
  }
}
console.log('Legacy mask exact. Noncorner normal samples stable across four perpendicular extensions.');
