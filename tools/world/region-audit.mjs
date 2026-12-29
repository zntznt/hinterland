// Cross-check atlas coordinates and rounded fields against full-precision
// measurements. Run with an exported atlas file and its JSONL log.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {makeGrid,SHEET} from '../../src/world/land.mjs';
const [data,log]=process.argv.slice(2);
const {frames,seed,dx}=JSON.parse(fs.readFileSync(data));
const rows=fs.readFileSync(log,'utf8').trim().split('\n').map(JSON.parse)
  .filter(r=>r.seed===seed&&r.dx===dx&&r.mode==='live');
const g=makeGrid(dx,30000), a=frames[0];
assert.equal(a.nx,g.nx);assert.equal(a.ny,g.ny);assert.equal(frames.length,rows.length);
for(const [k,b] of frames.entries()){
  const row=rows[k];
  assert.equal(row.name,b.name);
  const left=(a.x0-b.x0)/dx,top=(a.y0-b.y0)/dx;
  assert.ok(Number.isInteger(left)&&Number.isInteger(top)&&left>=0&&top>=0);
  assert.ok(b.nx>=a.nx+left&&b.ny>=a.ny+top);
  for(const q of ['h','run','Q','wet','outlet','river']){
    assert.equal(b[q].length,b.nx*b.ny);
    assert.ok(b[q].every(Number.isFinite));
  }
  let count=0,sum=0,max=0,wet=0,river=0,after=0,marineAfter=0,outlets=0,dry=0,landOver=0,seaOver=0,landMax=0,landSum=0;
  for(let i=0;i<g.N;i++){
    if(g.X[i]<0||g.Y[i]<0||g.X[i]>=SHEET.w||g.Y[i]>=SHEET.h)continue;
    const j=(Math.floor(i/g.nx)+top)*b.nx+i%g.nx+left;
    const delta=b.h[j]-a.h[i],early=b.river[j]-a.river[i];
    if(!a.wet[i]&&!b.wet[j]){
      dry++;landOver+=Math.abs(delta)>1;
      landMax=Math.max(landMax,Math.abs(delta));landSum+=Math.abs(delta);
    }else if(a.wet[i]&&b.wet[j])seaOver+=Math.abs(delta)>1;
    count++;sum+=Math.abs(delta);max=Math.max(max,Math.abs(delta));
    wet+=b.wet[j]!==a.wet[i];outlets+=b.outlet[j]!==a.outlet[i];
    river+=Math.abs(early)>1;after+=Math.abs(delta-early)>1;
    if(b.wet[j]&&Math.abs(delta-early)>1)marineAfter++;
  }
  assert.equal(count,row.first.n);assert.equal(wet,row.first.wet);
  assert.ok(Math.abs(sum/count-row.first.mean)<=1.01e-6&&Math.abs(max-row.first.max)<=1.01e-6);
  console.log(JSON.stringify({seed,name:b.name,river,after,marineAfter,outlets,dry,landOver,seaOver,landMax,landMean:landSum/dry}));
}
