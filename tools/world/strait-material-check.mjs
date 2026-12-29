import assert from 'node:assert/strict';
import {materialProfile,cutProfile} from '../../src/world/strait-material.mjs';
const m={floor:-3,critical:8,looseCritical:5,bedRate:.004,bankRate:.02,looseRate:.02};
const profile=(cap,belowCap,layers=[])=>materialProfile({cap,belowCap,layers},0,m);
const cut=(p,t,start=0,stress=15)=>cutProfile(p,start,stress,t,m.floor);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' vs '+b);
const p=profile(.1,'sandstone');
close(cut(p,.25).base,-.05);
close(cut(p,1).base,-.1-.5*.004*7);
close(cut(p,1,0,7).base,-.04);
close(cut(p,5,0,7).base,-.1);
const thin=profile(.0001,'granite');
assert.equal(thin.layers.length,2);
const stepped=profile(.05,'shale',[{depth:.125,rock:'granite'},{depth:.15,rock:'lava'}]);
const whole=cut(stepped,7);
let z=0,r=0;
for(let i=0;i<700;i++){
  const part=cut(stepped,.01,z);
  z=part.base;r+=part.retreat;
}
close(whole.base,z);close(whole.retreat,r);
assert.ok(z<-.15);
assert.equal(cut(profile(50,'shale'),100).base,-3);
assert.ok(cut(profile(0,'granite'),1).base>cut(profile(0,'shale'),1).base);
assert.throws(()=>profile(0,'imaginary'),RangeError);
console.log('Thin cap, remaining time, multiple contacts, constant stress, relative rates and floor passed.');
assert.throws(()=>materialProfile({cap:1,belowCap:'shale',layers:[]},0,{...m,floor:-4}),/sampled/);
assert.throws(()=>cutProfile(p,0,15,1,-5),/outside/);
