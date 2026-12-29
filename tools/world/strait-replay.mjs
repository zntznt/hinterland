import {materialProfile} from '../../src/world/strait-material.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {poolGeometry} from '../../src/world/marine-storage.mjs';
import {sectionVoid,straitStep,year} from '../../src/world/strait.mjs';
const path=new URL('../../docs/land/marine/replay.jsonl',import.meta.url);
const {cells,dx,inherited,crest,annualFresh}=JSON.parse(fs.readFileSync(path));
const pool=poolGeometry(cells.map(([,z])=>z),dx**2);
const initial={cover:0,water:inherited,marine:0,width:500,crest};
const material={length:1000,top:6,floor:-3,maxWidth:dx,porosity:.4,drag:.004,
  critical:8,looseRate:.02,looseCritical:5,bedRate:.004,bankRate:.02,settling:5};
function geologyCases(){
  const snapshot=JSON.parse(fs.readFileSync(new URL('../../docs/land/marine/column.jsonl',import.meta.url)));
  const {after,controls}=snapshot;
  assert.equal(snapshot.year,770);
  assert.equal(snapshot.dx,dx);
  assert.equal(after.i,1318);
  const use=column=>({profile:materialProfile(column,crest,material)});
  const recovery={low:true,drift:true,returnFlow:true};
  const runs={uniform:{},site:use(after),recoverUniform:recovery,recoverSite:{...recovery,...use(after)},
    noCap:use({...after,cap:0,layers:[]})};
  // Only this site's known continuous cover supports deeper tests.
  assert.ok(after.cap>30);
  function deep(floor,overrides={}){
    const m={...material,...overrides,floor};
    return {floor,profile:materialProfile(after,crest,m)};
  }
  runs.deep=deep(-10);
  runs.deeper=deep(-30);
  runs.recoverDeep={...recovery,...deep(-10)};
  runs.firm=deep(-10,{looseRate:material.bedRate,looseCritical:material.critical});
  for(const column of controls)runs['swap-'+column.layers[0].rock]=use(column);
  return runs;
}
const geology=process.argv.includes('--material');
const burial=process.argv.includes('--burial');
const cases=burial?(await import('./burial-cases.mjs')).burialCases(material,crest):geology?geologyCases():{
  fixed:{bedRate:0,bankRate:0},river:{},resistant:{critical:80},
  surge:{pulse:true},drift:{drift:true},weak:{low:true},
  bar:{low:true,drift:true},recovery:{low:true,drift:true,returnFlow:true},
  armored:{low:true,drift:true,returnFlow:true,critical:80},
  muddy:{low:true,load:.0001}
};
function run(name,n,{pulse,drift,low,returnFlow,load=0,...overrides}){
  const m={...material,...overrides};
  let s=initial,firstBlocked=null,firstOverflow=null,firstBreach=null,maxCrest=crest;
  let incoming=0,outgoing=0,river=0,tagOut=0,input=0,toSea=0,toPool=0,bypass=0,stripped=0,bed=0,banks=0,deposited=0;
  // Resolve the startup and abrupt forcing changes at 0, 2 and 4 years.
  // Integer ticks keep the forcing discontinuities on step boundaries.
  const ticks=1024*n;
  for(let k=0;k<20*ticks;){
    const t=k/ticks;
    const stride=k<ticks/192 ? 1 : t<4.25&&k%(2*ticks)<ticks/4 ? 32 : 1024;
    k+=stride;
    const at=k/ticks;
    const fresh=annualFresh/year*(low&&(!returnFlow||t<4) ? .01 : 1);
    const sea=pulse&&t<2?3:0,coast=drift&&t<2?200000/year:0;
    const r=straitStep(pool,s,{seconds:year*stride/ticks,sea,fresh,coast,riverLoad:load},m);
    const f=r.flow;
    incoming+=f.incoming;outgoing+=f.outgoing;tagOut+=f.tagOut;river+=f.river;
    input+=r.input;toSea+=r.toSea;toPool+=r.toPool;bypass+=r.bypass;
    stripped+=r.stripped;bed+=r.bed;banks+=r.banks;deposited+=r.deposited;
    s=r.next;maxCrest=Math.max(maxCrest,s.crest);
    if(s.crest>Math.max(sea,f.level)&&firstBlocked===null)firstBlocked=at;
    if(firstBlocked!==null&&at>firstBlocked&&f.outgoing>0&&firstOverflow===null)firstOverflow=at;
    if(firstOverflow!==null&&s.crest< -1e-8&&firstBreach===null)firstBreach=at;
  }
  const waterError=initial.water+river+incoming-outgoing-s.water,tagError=incoming-tagOut-s.marine;
  const sedimentError=input+sectionVoid(s,m)-sectionVoid(initial,m)-toSea-toPool-bypass;
  assert.ok(Math.abs(sedimentError)<.001&&Math.abs(waterError)<10&&Math.abs(tagError)<1);
  assert.ok(Math.abs(s.cover+stripped-deposited)<.001);
  const row={name,n,...s,level:pool.level(s.water),maxCrest,firstBlocked,firstOverflow,firstBreach,
    incoming,outgoing,river,tagOut,input,stripped,bed,banks,deposited,toSea,toPool,bypass,waterError,tagError,sedimentError};
  console.log(JSON.stringify(row));
  return row;
}
const results={};
for(const [name,options] of Object.entries(cases)){
  const rows=[12,48,192,768].map(n=>run(name,n,options));
  const a=rows.at(-2),b=rows.at(-1);
  for(const key of ['width','level','crest'])
    assert.ok(Math.abs(a[key]-b[key])<.005,name+' '+key);
  for(const key of ['incoming','outgoing','marine','bed','banks','deposited','stripped','toPool','toSea','bypass'])
    assert.ok(Math.abs(a[key]-b[key])<=1+.01*b[key],name+' '+key);
  for(const key of ['firstBlocked','firstOverflow','firstBreach']){
    assert.equal(a[key]===null,b[key]===null);
    if(b[key]!==null)assert.ok(Math.abs(a[key]-b[key])<=1/192);
  }
  results[name]=b;
}
if(burial){
  const {unaltered,mixedMechanical,mixed,fine,fast,slow}=results;
  assert.ok(Math.abs(fine.crest-mixed.crest)<.005);
  assert.ok(Math.abs(fine.width-mixed.width)<.005);
  for(const r of [unaltered,mixedMechanical,mixed,fast,slow])assert.ok(r.crest> -10);
}else if(geology){
  const {site,deep,deeper,firm,recoverDeep}=results;
  assert.equal(site.crest,material.floor);
  assert.ok(deep.crest<site.crest&&deep.crest> -10);
  assert.equal(deep.crest,deeper.crest);
  assert.equal(deep.width,deeper.width);
  assert.ok(firm.crest>deep.crest);
  assert.ok(recoverDeep.firstOverflow>4&&recoverDeep.firstBreach>recoverDeep.firstOverflow);
  assert.ok(results['swap-granite'].crest>results['swap-sandstone'].crest);
}else{
const {fixed,river,resistant,surge,drift,weak,bar,recovery,armored,muddy}=results;
assert.equal(fixed.crest,resistant.crest);
assert.equal(resistant.width,initial.width);
assert.ok(river.width>fixed.width&&river.crest<fixed.crest&&river.level<fixed.level);
assert.ok(surge.toPool>0&&surge.toSea>0&&surge.marine>0);
assert.ok(drift.bypass>0&&drift.firstBlocked===null);
assert.ok(weak.crest===0&&bar.firstBlocked!==null&&bar.firstOverflow===null&&bar.crest>bar.level);
assert.ok(recovery.firstOverflow>4&&recovery.firstBreach>recovery.firstOverflow&&recovery.crest<0);
assert.ok(armored.firstOverflow>4&&armored.stripped>0&&armored.cover===0&&armored.bed===0&&armored.banks===0);
assert.ok(muddy.cover>0&&muddy.toSea>0);
}
