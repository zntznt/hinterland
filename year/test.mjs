import assert from 'node:assert/strict';
import {history} from '../src/world/margin.mjs';
import {bolivia,width,thickness} from '../src/world/bolivia.mjs';
const p=history(86011),years=p.minimumYears;
const phases=p.events.filter(e=>e.trace==='backarc'&&e.type==='collision').map(e=>({
 retroarc:true,from:years-e.start*1e6,to:years-e.end*1e6,peak:e.km*1000/((e.start-e.end)*1e6)
}));
for(const pass of [0,.5,1])for(const steps of [1,800,1600]){
 const root=bolivia(years,p.events,x=>x,0);
 let dz=0;
 for(let i=0;i<steps;i++)dz+=root.advance(years*i/steps,years/steps,phases,()=>pass);
 const {shortening,shallow,deep,diverted}=root.ledger;
 assert(Math.abs(shortening-337)<1e-8);
 assert(Math.abs(shallow+deep-337*35)<1e-7);
 assert(Math.abs(dz*width/1000-deep)<1e-7);
 assert.equal(Math.round((shallow+deep+width*thickness)*100/33586),97);
 console.log(pass,steps,shallow,deep,diverted);
}
