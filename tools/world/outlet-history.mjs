// Follow the same original southern pass even when the river changes course.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish } from '../../src/world/land.mjs';
import { lakeDeposit } from '../../src/world/lem.mjs';
import { past } from '../../src/world/settings.mjs';

const place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p=>p.key==='nz');
const schedules = {base:[1,1], early:[2,1], ice:[1,2], both:[2,2], aligned:[2,1], lifted:[1,1], refined:[2,1]};
const i = 355382, dx = 604, area = dx ** 2;
const selected = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(schedules);
for (const name of selected) assert.ok(Object.hasOwn(schedules,name), 'Unknown schedule ' + name);
const w = growLand(311, place, past);
assert.ok(!w.S.burst);
for (const name of selected) {
  const [substeps,iceSubsteps] = schedules[name];
  let row, previousSlide = 0;
  const inspect = ({epoch,part,dt,sea,h,before,rise,lem,L,marine}) => {
    if (!marine) {
      assert.notEqual(lem.down[i],i);
      const {incoming,outgoing,stored,nextSlide} = lem.balance(i,rise,dt);
      let upstream = previousSlide;
      for (const d of [-1,1,-lem.nx,lem.nx,-lem.nx-1,-lem.nx+1,lem.nx-1,lem.nx+1]) {
        if (lem.down[i+d] === i) upstream += lem.balance(i+d,rise,dt).outgoing;
      }
      previousSlide = nextSlide;
      assert.ok(Math.abs(incoming-upstream) < 1e-4 + Math.abs(incoming)*1e-9,
        'Incoming volume differs from upstream export and pending slides');
      const slide = before[i] + rise[i] + stored / area - h[i];
      assert.ok(slide > -1e-7);
      row = {name,epoch,part,dt,sea,start:before[i],cover:L.loose[i],rise:rise[i],
        lake:!!lem.lake[i],down:lem.down[i],flow:lem.Q[i]/31557600,
        incoming,outgoing,stored,slide,
        limited:!!lem.lake[i] && stored + 1e-5 < lakeDeposit(incoming,lem.Q[i],area,Infinity)};
    } else {
      const other = h[i]-before[i], end = h[i], loose = L.loose[i];
      assert.ok(Math.abs(end-row.start-row.rise-(row.incoming-row.outgoing)/area+row.slide-other)<1e-7);
      console.log(JSON.stringify({...row,other,end,loose}));
    }
  };
  const movingSills = name === 'lifted' || name === 'refined';
  const feedback = movingSills || name === 'aligned' ? 'interval' : 'step';
  const f = finish(w,dx,{routing:'fixed',feedback,movingSills,substeps,iceSubsteps,inspect});
  assert.ok(Math.abs(f.elapsed-w.S.years)<.01);
}
