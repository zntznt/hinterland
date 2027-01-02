import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {withYear,CN,SHEET,makeGrid} from '../src/world/land.mjs';
import {nearest} from '../src/world/raster.mjs';
import {coast,orient} from '../src/world/coastal.mjs';
import {sampler,decode,departures} from '../src/world/years.mjs';
import {DAYS} from '../src/world/climate.mjs';
const seed=83001,name='years/raw/all-'+seed+'.';
const json=p=>JSON.parse(fs.readFileSync(p));
const read=(s,T=Float32Array)=>new T(fs.readFileSync(name+s).buffer);
const {place,east}=coast(seed,json('src/world/coasts.json'));
const {shift}=json(name+'json'),g=makeGrid(604,30000);
for(const k of ['X','Y'])assert.deepEqual(Float32Array.from(g[k]),read(k));
const order=read('order',Int32Array),P=read('rain');
const f=withYear(seed,{h:read('height'),place,g,L:{ground:{inland:read('km')}},into:{Q:read('Q')},
 lem:{order,count:order.length,wet:read('wet',Uint8Array),down:read('down',Int32Array)},
 S:{weather:()=>Array.from({length:12},(_,m)=>P.subarray(m*CN*CN,(m+1)*CN*CN))}});
const ids=orient(nearest({...g,X:g.X.map(x=>x-shift)},Uint32Array.from({length:g.N},(_,i)=>i),800,500,SHEET.w,SHEET.h),east);
const base=f.seasons;
const archive=decode(json('src/world/years/'+place.key+'.json'));
const {rain,n}=departures(archive),draw=sampler(seed,n);
const weights=new Float64Array(480);
let count=0;
for(const i of ids){
 if(f.lem.wet[i])continue;
 count++;
 const x=Math.max(0,Math.min(7,g.X[i]/60400-.5)),y=Math.max(0,Math.min(4,g.Y[i]/60400-.5));
 const l=Math.min(6,x|0),t=Math.min(3,y|0),u=x-l,v=y-t;
 for(let m=0;m<12;m++){
  const j=m*40+8*t+l,p=base.months[m].precipitation[i];
  weights[j]+=(1-u)*(1-v)*p;weights[j+1]+=u*(1-v)*p;
  weights[j+8]+=(1-u)*v*p;weights[j+9]+=u*v*p;
 }
}
const annual=i=>weights.reduce((s,w,j)=>s+w*rain[480*i+j],0)/count;
const totals=Array.from({length:n},(_,i)=>annual(i)).sort((a,b)=>a-b);
const q=.2*(n-1),dry=totals[q|0]+q%1*(totals[Math.ceil(q)]-totals[q|0]);
const seq=Array.from({length:100},(_,i)=>({y:i+1,p:annual(draw(i+1))}));
const sorted=seq.slice().sort((a,b)=>a.p-b.p);
const runs=[];let run=[];
for(const a of seq){
 if(a.p<dry){if(!run.length)runs.push(run);run.push(a);}else run=[];
}
const longest=runs.sort((a,b)=>b.length-a.length)[0];
const picks={normal:sorted[49],drought:longest.slice().sort((a,b)=>a.p-b.p)[0],wet:sorted.at(-1)};
console.log({dry,longest,picks});
const results=['case,year,source,precipitation_mm,temperature_C,rain_mm,peak_pack_mm,max_mean_flow_m3s,growing_months'];
const hash=({months,ice})=>{
 const sum=createHash('sha256').update(ice);
 for(const m of months)for(const a of Object.values(m))sum.update(a);
 return sum.digest('hex');
};
const before=hash(base);
let first;
for(const [tag,{y,p}] of Object.entries(picks)){
 const r=await f.year(y);
 if(tag==='normal')first=hash(r);
 const a=new Float32Array(ids.length*6);
 let qmax=0;
 for(let j=0;j<ids.length;j++){
  const i=ids[j],o=j*6;
  if(f.lem.wet[i]){a.fill(NaN,o,o+6);continue;}
  for(let m=0;m<12;m++){
   const b=r.months[m];
   a[o]+=b.precipitation[i];a[o+1]+=b.temperature[i]*DAYS[m]/365;a[o+2]+=b.rain[i];
   a[o+3]=Math.max(a[o+3],b.snow[i]);a[o+4]+=b.flow[i]*DAYS[m]/365;a[o+5]+=b.growing[i];
  }
  qmax=Math.max(qmax,a[o+4]);
 }
 const stats=Array.from({length:6},(_,k)=>{
  let sum=0;
  for(let j=0;j<ids.length;j++)if(!f.lem.wet[ids[j]])sum+=a[6*j+k];
  return k===4?qmax:sum/count;
 });
 assert(Math.abs(stats[0]-p)<.001);
 results.push([tag,y,r.sourceYear,...stats.map(v=>v.toFixed(2))].join(','));
 fs.writeFileSync('years/raw/'+tag+'.maps',Buffer.from(a.buffer));
}
assert.equal(hash(await f.year(picks.normal.y)),first);
assert.equal(hash(f.seasons),before);
fs.writeFileSync('years/example.csv',results.join('\n')+'\n');
console.log('All 12 monthly fields identical after seeks. Normals unchanged.');
