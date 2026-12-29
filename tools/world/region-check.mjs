// Small exact tests. The moving window selects an immutable world by location.
import {raster,nearest} from '../../src/world/raster.mjs';
import assert from 'node:assert/strict';
import {makeGrid,reader,SHEET} from '../../src/world/land.mjs';
import {makeLem} from '../../src/world/lem.mjs';
import {past} from '../../src/world/settings.mjs';
import {stream,bumps} from '../../src/world/rng.mjs';
import fs from 'node:fs';
const places=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url)));
const settings=[311,548,503].map(seed=>past(stream(seed,'setting'),bumps(seed),places.find(p=>p.key==='nz')));
const id=(g,i)=>g.keys?.[i]??i;
function crop(g,left){
  const cells=new Map();
  for(let i=0;i<g.N;i++)if(g.X[i]>=left&&g.X[i]<left+SHEET.w&&g.Y[i]>=0&&g.Y[i]<SHEET.h)
    cells.set(id(g,i),[g.X[i],g.Y[i],...settings.map(s=>s.first(g.X[i],g.Y[i]))]);
  return cells;
}
const dx=3020, a=makeGrid(dx,30000);
const region=makeGrid(dx,30000,0,{west:9,east:40,north:8,south:11});
const old=crop(a,0), here=crop(region,0), east=crop(region,100000);
assert.deepEqual(here,old);
let overlap=0;
for(const [key,data] of east)if(old.has(key)){assert.deepEqual(data,old.get(key));overlap++;}
assert.ok(overlap>10000&&overlap<east.size);
const keys=new Set(region.keys);
assert.equal(keys.size,region.N);
for(const p of [{west:4},{north:5},{east:3},{south:10},{west:7,north:2,east:10,south:2}]){
  const g=makeGrid(dx,30000,0,p);
  for(let i=0;i<g.N;i++){
    const j=(Math.floor(i/g.nx)-g.padding.north+8)*region.nx+i%g.nx-g.padding.west+9;
    assert.ok(id(g,i)===id(region,j)&&g.X[i]===region.X[j]&&g.Y[i]===region.Y[j]&&g.bin[i]===region.bin[j]);
    for(let k=0;k<8;k++)if(g.far[8*i+k])assert.equal(g.far[8*i+k],region.far[8*j+k]);
  }
  assert.deepEqual(reader(g)(43123,195148,g.X,g.Y),reader(a)(43123,195148,a.X,a.Y));
}
assert.deepEqual(makeGrid(dx,30000,10),makeGrid(dx,30000,0,{south:10}));
for(const p of [{east:-1},{north:.5},{weast:1},{south:500}])assert.throws(()=>makeGrid(dx,30000,0,p),RangeError);
// Same active terrain in a wider array, uniform lengths and a forced
// channel switch. The unanchored version is a positive control.
function receiver(nx,anchor,epoch){
  const n=nx*3, domain=new Uint8Array(n), open=new Uint8Array(n), h=new Float64Array(n).fill(10);
  const keys=Int32Array.from(h,(_,i)=>Math.floor(i/nx)*3+i%nx);
  for(let i=0;i<n;i++)domain[i]=i%nx<3;
  h[nx]=h[nx+2]=open[nx]=open[nx+2]=1;
  const l=makeLem({nx,ny:3,dx:1,far:new Float32Array(8*n).fill(1),bed:()=>0,keys:anchor?keys:undefined});
  l.memory.built[nx+1]=1;
  const f=l.fork();
  for(const b of [l,f])b.route(h,0,null,open,domain,epoch);
  assert.deepEqual(f.down,l.down);
  return l.down[nx+1]%nx;
}
assert.notEqual(receiver(3,false,2),receiver(4,false,2));
for(let e=1;e<=64;e++)assert.equal(receiver(3,false,e),receiver(4,true,e));


// Odd offsets flip local checkerboard parity unless triangle choice uses
// the same origin as the sampling lattice. Use a nonlinear field.
for(const read of [nearest,raster]){
  const sample=g=>read(g,g.X.map((x,i)=>Math.sin(x/4000)+Math.cos(g.Y[i]/5000)),160,100,SHEET.w,SHEET.h);
  assert.deepEqual(sample(a),sample(region));
}

// Route a level plain on an unchanged active mask surrounded by new land.
// This isolates flood tie-breaking from inlet, climate and outlet changes.
function flat(g){
  const domain=new Uint8Array(g.N), open=new Uint8Array(g.N);
  for(let i=0;i<g.N;i++){
    const k=id(g,i);
    if(k<0||k>=a.N)continue;
    domain[i]=1;
    open[i]=k===0||k===a.N-1;
  }
  const l=makeLem({nx:g.nx,ny:g.ny,dx,keys:g.keys,far:g.far});
  l.route(new Float64Array(g.N).fill(10),0,null,open,domain,7);
  assert.equal(l.count,a.N);
  const receivers=new Int32Array(a.N), fill=new Float64Array(a.N), area=fill.slice();
  for(let i=0;i<g.N;i++)if(domain[i]){
    const k=id(g,i);
    receivers[k]=id(g,l.down[i]);fill[k]=l.fill[i];area[k]=l.A[i];
  }
  return {receivers,fill,area};
}
assert.deepEqual(flat(region),flat(a));
console.log({overlap,original:old.size,east:east.size,epochs:64,flat:a.N});
