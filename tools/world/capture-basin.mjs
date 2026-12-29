// Capture first-interval inputs for small, independent routing replays.
import fs from 'node:fs';
import {growLand,finish} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(548,place,past);
const stop=Symbol();
fs.mkdirSync('fleet-results',{recursive:true});
for(const east of [0,1,2,3,4,5,6,7,8,9,10]){
  let gate;
  const record=e=>{gate=e.gate;};
  const beforeSolve=({dt,h,rise,rock,runoff,open,into})=>{
    const {A,P,Q}=into;
    const f={east,dt,h,rise,rock,runoff,open,gate,A,P,Q};
    fs.writeFileSync('fleet-results/basin-'+east+'.json',JSON.stringify(f,(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v));
    throw stop;
  };
  try{finish(w,3020,{padding:{east},record,beforeSolve,nonlinear:'newton',forwardOnly:true,movingSills:true,projectedWet:true});}
  catch(e){if(e!==stop)throw e;}
}
