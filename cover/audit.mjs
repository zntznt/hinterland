import {stream,bumps} from './raw/baseline/src/world/rng.mjs';
import {coast} from './raw/baseline/src/world/coastal.mjs';
import library from './raw/baseline/src/world/coasts.json' with {type:'json'};
console.log('seed,margin,fromMa,toMa,gapKm,bandKm,projectedKm,availableKm,acceptedPct,oldSpacingKm');
for(let i=0;i<36;i++){
 const seed=83001+1000*Math.floor(i/12)+i%12;
 const {place,plan,setting}=coast(seed,library);
 const S=setting(stream(seed,'setting'),bumps(seed),place);
 for(const e of S.audit){
  let n=0;
  for(let y=0;y<442;y++)for(let x=0;x<623;x++)n+=+(e.weight((x+.5)*1000-70000,(y+.5)*1000-70000)>0);
  const area=n*623.2/623, km=area*1000/e.band;
  const accept=1-(1-area/(623.2*442))**60,gap=e.rate/1500;
  const projected=623.2*Math.abs(Math.sin(e.angle))+442*Math.abs(Math.cos(e.angle));
  console.log([seed,plan.younger,...[(S.years-e.from)/1e6,(S.years-e.to)/1e6,gap,e.band/1000,projected,km,100*accept,gap*km/(1000*accept)].map(v=>v.toFixed(3))].join(','));
 }
}
