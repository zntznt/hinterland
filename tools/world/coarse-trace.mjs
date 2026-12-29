// Compare JSON Lines from identical inputs. The first mismatch is a
// checkpoint, not necessarily the first operation with a rounding difference.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';

const place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p=>p.key==='nz');
const hash = a => createHash('sha256').update(a).digest('hex').slice(0,24);
const digest = a => ({bits:hash(a), sample:[a[0],a[51],a[4000],a[20011]]});
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,powSample:Math.pow(8.529,2.6),
  powFlags:process.execArgv.filter(flag=>/^--(no-)?use-std-math-pow$/.test(flag))}));
const stop = process.argv[2] ? Number(process.argv[2]) : undefined;
const inspect = (step,{g,h,run,rise,lem,bent}) => {
  if (step > 12 && step % 4) return;
  const row = {step,h:digest(h),millimetres:hash(Int32Array.from(h,z=>Math.round(z*1000)))};
  if (!step) Object.assign(row,{x:hash(g.X),y:hash(g.Y),distance:hash(g.far)});
  else Object.assign(row,{down:hash(lem.down),run:hash(run),rise:hash(rise),bend:hash(bent)});
  console.log(JSON.stringify(row));
};
const w = growLand(311,place,past,{stop,inspect});
if (!stop) {
  // The inlet rates are already set before the first fine solve.
  const done = Symbol();
  try {
    finish(w,604,{inspect:({into})=>{
      const imported = into.list.reduce((q,i)=>q+into.Q[i]/31557600,0);
      console.log(JSON.stringify({imported,water:hash(into.Q),mud:hash(into.P)}));
      throw done;
    }});
  } catch (error) { if (error!==done) throw error; }
}
