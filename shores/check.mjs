import {history} from '../src/world/margin.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import {past,collision} from '../src/world/settings.mjs';
import {rising,makeGrid} from '../src/world/land.mjs';
import {reservoir} from '../src/world/supply.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const close=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),[a,b].join(' '));
const ledger=[],g=makeGrid(3020,78000);
for(let i=1;i<=1000;i++){
 const p=history(i);assert.deepEqual(p,history(i));
 close(p.minimumYears,Math.max(...p.events.map(e=>e.start))*1e6);
 assert(!p.events.some(e=>e.unknown));
 for(const b of p.belts)close(b.km,p.events.filter(e=>e.trace===b.trace&&e.type==='collision').reduce((v,e)=>v+e.km,0));
 for(const [a,b] of p.unknown)for(const [x,y] of p.coastal.windows)assert(b>=x||y>=a);
}
for(let seed=2101;seed<=2118;seed++){
 const p=history(seed),s=past(stream(seed,'setting'),bumps(seed),null,p);
 close(s.years,p.minimumYears);
 const z=s.on(g),markers=z.rises.filter(e=>e.marker),v=new Float64Array(g.N);
 assert(markers.length===p.coastal.windows.length);
 const u=markers[0].U,at=u.reduce((k,x,i)=>Math.abs(x)>Math.abs(u[k])?i:k,0);
 const terrain=new Float64Array(g.N).fill(110);
 const t=markers[0].from;
 assert(!s.locate(z,g,terrain,t-1,1));
 assert(s.locate(z,g,terrain,t,1));
 close(terrain[at],p.coastal.start);
 assert(!s.locate(z,g,terrain,t,1));
 assert(u.some(x=>!x));
 close(p.coastal.start+p.coastal.metres,p.coastal.end);
 const integral=(n,ev)=>{
  const dt=s.years/n;let sum=0;
  for(let i=0;i<n;i++){rising({...z,rises:ev},(i+.5)*dt,v,g,null,false,dt);sum+=v[at]*dt;}
  return sum;
 };
 const split=markers.flatMap(e=>[{...e,to:(e.from+e.to)/2},{...e,from:(e.from+e.to)/2}]);
 close(integral(1,markers),integral(17,split));
 close(integral(1,markers),markers[0].U[at]*p.coastal.active*1e6);
 assert(Math.abs(integral(1,markers)/p.coastal.metres-1)<.15);
 for(const e of z.rises)assert(e.U.every(Number.isFinite));
 const h=v.slice().fill(0),lava=h.slice();
 for(let i=0;i<37;i++)s.burst(i*s.years/37,s.years/37,h,lava,g);
 close(s.magma.activeYears,p.arcYears);close(s.magma.supply,s.magma.erupted+s.magma.intruded+s.magma.unused);assert(s.magma.intruded<=9*s.magma.erupted+1);
 close(lava.reduce((a,b)=>a+b,0)*g.dx**2,s.magma.erupted);
 close(h.reduce((a,b)=>a+b,0)*g.dx**2,s.magma.erupted+s.magma.intruded*450/3250);
 console.log(seed,p.coastal.name,p.minimumYears/1e6,p.unknown,s.reach,p.arcYears/1e6);
 ledger.push(p);
}
assert.equal(new Set(ledger.map(p=>p.coastal.name)).size,4);
const e={angle:0,from:0,to:1,weight:()=>1,band:1,emit:(t,dt,h,l,g,m)=>m.set(0,1e9)};
const r=reservoir([e,e],1),a=Float64Array.of(0);
r.burst(0,1,a,a.slice(),{X:[0],Y:[0],nx:1,ny:1,N:1,dx:1});
close(a[0],1);close(r.ledger.intruded,0);
assert(collision(stream(1,'setting'),bumps(1)).on(g).rise.every(Number.isFinite));
fs.writeFileSync('shores/ledger.json',JSON.stringify(ledger,null,2)+'\n');
