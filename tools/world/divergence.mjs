// node tools/world/divergence.mjs DX LAST_EPOCH [--verify]
// The two runs share only the coarse handoff, never mutable fine history.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import v8 from 'node:v8';
import {createHash} from 'node:crypto';
import {growLand,finish,keep} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
import {water} from '../../src/world/water.mjs';
import {recorder,terms} from './record-epochs.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const dx=Number(process.argv[2]), last=Number(process.argv[3]), verify=process.argv.includes('--verify');
assert.ok(dx>=604 && dx<=3020 && Number.isInteger(last) && last>=1 && last<=149);
assert.ok(!verify || last===149);
const stop=Symbol(), atlas=process.env.ATLAS, marineLimit=process.argv.includes('--limit')?'both':process.argv.includes('--creep')?'creep':'off';
if(atlas) fs.mkdirSync(atlas,{recursive:true});
function digest(value) {
  return createHash('sha256').update(v8.serialize(value)).digest('hex');
}
function diff(x,y) {
  let count=0,max=0,at=-1,abs=0,over=0;
  for(let i=0;i<x.length;i++) {
    const d=Math.abs(y[i]-x[i]);
    abs+=d;
    if(d>max) {max=d;at=i;}
    if(d>0) count++;
    if(d>1) over++;
  }
  assert.ok(Number.isFinite(abs));
  return {count,mean:abs/x.length,max,at,over};
}
function compare(a,b) {
  assert.ok(a.epoch===b.epoch && Math.abs(a.year-b.year)<.01);
  const out={epoch:a.epoch,year:a.year};
  for(const key of ['start',...terms,'h','flex','cap','discharge']) out[key]=diff(a[key],b[key]);
  for(const key of ['initialK','initialOpen','firstLinks','firstShore','links','open','k','shore','lake']) out[key]=diff(a[key],b[key]).count;
  for(const key of ['exposure','excess','cutCells','deepest','inlet','exported','fallback','passes','peak']) out[key]=[a[key],b[key]];
  return out;
}
function frame(a,b) {
  const f={epoch:a.epoch,year:a.year,a:Array.from(a.h),b:Array.from(b.h)};
  for(const key of terms) f[key]=Array.from(b[key],(v,i)=>v-a[key][i]);
  for(const key of ['links','shore','lake']) f[key]=Array.from(b[key],(v,i)=>+(v!==a[key][i]));
  return f;
}
for(const seed of [311,548]) {
  const w=growLand(seed,place,past);
  assert.ok(!w.S.burst);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'epochs-'));
  const frames=[];
  let finalA;
  try {
    for(const substeps of [1,2]) {
      const options={marineLimit,substeps,iceSubsteps:1,routing:'interval',feedback:'interval',
        nonlinear:'newton',forwardOnly:true,projectedWet:true,movingSills:true};
      const run=record=>{
        let end;
        const f=finish(w,dx,{...options,record:record && ((event)=>{
          record(event);
          if(event.stage==='end' && event.epoch===149) end=event.lem.down.slice();
        })});
        const pre=f.lem.down.slice(), saved=digest([keep(f),f.lem.down,f.lem.Q,f.outletM3,f.marineM3]);
        const W=water(f);
        return {saved,post:digest([W.lake,W.flow,W.run,f.lem.down,f.lem.memory]),
          end,pre,postLinks:f.lem.down.slice(),lake:W.lake};
      };
      const record=recorder((row,g)=>{
        const file=path.join(tmp,String(row.epoch));
        if(substeps===1) fs.writeFileSync(file,v8.serialize(row));
        else {
          const a=v8.deserialize(fs.readFileSync(file));
          fs.unlinkSync(file);
          const result=compare(a,row);
          if(row.epoch===1) for(const key of ['firstLinks','initialK','initialOpen','firstShore']) assert.equal(result[key],0);
          if(row.epoch===1) assert.equal(result.start.max,0);
          console.log(JSON.stringify({seed,dx,marineLimit,...result}));
          if(atlas && [1,2,3,4,5,10,15,20,30,60,100,149].includes(row.epoch)) {
            frames.push(frame(a,row));
            if(row.epoch===last) fs.writeFileSync(path.join(atlas,'seed-'+seed+'-'+dx+'.json'),JSON.stringify({seed,dx,nx:g.nx,ny:g.ny,frames}));
          }
        }
        if(row.epoch===last && last<149) throw stop;
      });
      let result;
      try {result=run(record);} catch(e){if(e===stop)continue; throw e;}
      if(verify) {
        const control=run();
        assert.equal(control.saved,result.saved);
        assert.equal(control.post,result.post);
      }
      const {end,pre,postLinks,lake,saved,post}=result;
      const comparison=finalA && {end:diff(finalA.end,end).count,pre:diff(finalA.pre,pre).count,
        post:diff(finalA.postLinks,postLinks).count,lake:diff(finalA.lake,lake)};
      console.log(JSON.stringify({seed,dx,marineLimit,substeps,verify,saved,post,finishChanges:diff(end,pre).count,
        waterChanges:diff(pre,postLinks).count,comparison}));
      finalA=result;
    }
  } finally {fs.rmSync(tmp,{recursive:true,force:true});}
}
