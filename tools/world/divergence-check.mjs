// Lightweight verification of the archived study reports (no world generation).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const dir=process.argv[2]||'docs/land/divergence-data';
const rows=name=>fs.readFileSync(path.join(dir,name+'.jsonl'),'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line));
for(const seed of [311,548]){
  const select=name=>rows(name).filter(r=>r.seed===seed);
  for(const name of ['epochs','limited','both','early','early-both']){
    const runs=select(name), history=runs.filter(r=>r.epoch);
    assert.equal(history.length,name.startsWith('early')?5:149);
    assert.equal(history[0].start.max,0);
    for(const key of ['initialOpen','initialK','firstLinks','firstShore'])assert.equal(history[0][key],0);
    for(const [i,r] of history.entries()){
      assert.equal(r.epoch,i+1);
      if(i) {
        assert.ok(r.year>history[i-1].year);
        assert.deepEqual(r.start,history[i-1].h);
      }
      if(i<4)assert.equal(r.flex.max,0);
      if(name.endsWith('both')){
        assert.ok(Math.max(...r.deepest)<1e-6);
        assert.ok(Math.max(...r.exposure)*r.dx**2<.001);
      }
    }
    if(name.startsWith('early')) continue;
    const final=runs.filter(r=>r.substeps);
    assert.deepEqual(final.map(r=>r.substeps),[1,2]);
    for(const r of final){
      if(name!=='limited')assert.equal(r.verify,true);
      assert.match(r.saved,/^[a-f0-9]{64}$/);
      assert.match(r.post,/^[a-f0-9]{64}$/);
    }
  }
  const control=select('first');
  assert.deepEqual(control.map(r=>r.mode),['single','fixed','mobile']);
  assert.equal(control[1].changes,0);
  assert.ok(control[1].bed.max>1 && control[2].changes>0);
  for(const name of ['borders','borders604']){
    const points=select(name);
    const stages=name==='borders'?['initial','first','final']:['initial','first'];
    for(const extension of [0,15100,30200]){
      const series=points.filter(r=>r.extension===extension);
      assert.deepEqual(series.map(r=>r.stage),stages);
      if(extension)assert.equal(series[0].comparison.max,0);
      for(const r of series)assert.equal(r.cells,points[0].cells);
    }
  }
}
console.log('Matched epochs, control digests, experimental cover limits and overlapping terrain checked.');
