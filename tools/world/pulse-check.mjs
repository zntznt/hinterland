// Validate the trace independently of rerunning the landscape.
// Usage: node tools/world/pulse-check.mjs pulse.jsonl coupled.jsonl [fine.jsonl]
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=file=>fs.readFileSync(file,'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line));
const [pulse,...coupled]=process.argv.slice(2);
const rows=read(pulse), area=604**2;
const get=arg=>rows.find(r=>r.arg===arg);
const near=(a,b,eps)=>assert.ok(Math.abs(a-b)<eps,a+' versus '+b);
for(const r of rows.filter(r=>r.arg)) {
  const [mode,n]=r.arg.split(':');
  assert.equal(r.cells,3522);
  near(r.entering+r.slides+r.local-r.leaving,r.internal,1e-4);
  assert.ok(r.shifts<=r.cells*n);
  if(mode==='fixed') {
    assert.equal(r.shifts,0);
    near(r.inputM-r.depositM,r.leaving/area,1e-7);
    assert.equal(r.wet,1);
  }
}
const pair=rows.find(r=>r.pair?.[0]===64 && r.pair[1]===128);
const a=get('fixed:64'), b=get('fixed:128');
near((pair.loss-pair.gain)/area,b.inputM-a.inputM,1e-7);
near(pair.path[0].storageChange,b.depositM-a.depositM,1e-7);
near(pair.path[0].exportChange,(b.leaving-a.leaving)/area,1e-7);
for(const [k,p] of pair.path.entries()) {
  assert.equal(p.i,p.y*899+p.x);
  if(k) {
    const d=pair.path[k-1];
    assert.equal(Math.max(Math.abs(d.x-p.x),Math.abs(d.y-p.y)),1);
  }
}
const mid=get('mid:64'), mobile=get('mobile:64');
assert.equal(mid.connection.length,2);
assert.equal(mid.connection[1].t,32);
assert.equal(mid.connection[1].reaches,true);
assert.equal(mobile.connection.find(c=>!c.reaches).t,63);
assert.ok(mid.depositM<.001 && mobile.depositM<.001 && get('mobile:128').depositM<.001);
near(pair.path.slice(1,69).reduce((s,c)=>s-c.storageChange,0),b.inputM-a.inputM,.01);
for(const file of coupled) {
  const data=read(file);
  for(const seed of [311,548]) {
    const series=data.filter(r=>r.seed===seed);
    assert.deepEqual(series.map(r=>r.substeps+':'+r.routing),series.length===2?
      ['1:interval','2:interval']:['1:interval','2:interval','2:fixed','4:interval','4:fixed']);
    for(const r of series) {
      assert.equal(r.steps,119+30*r.substeps);
      assert.ok(r.volume>=0 && r.incision>=0 && r.deposited>=0);
      assert.ok(r.error<1e-9 && r.residual<1e-8 && r.minLoad>=-1e-5);
      if(r.substeps>1) {
        const c=r.comparison;
        assert.ok(c.max>=0 && c.lakeOverlap>=0 && c.lakeOverlap<=1 && c.changedFraction>=0 && c.changedFraction<=1);
      }
    }
  }
}
console.log('Catchment balances, upstream storage attribution and coupled run checks passed.');
