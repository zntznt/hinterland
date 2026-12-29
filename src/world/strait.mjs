import {cutProfile} from './strait-material.mjs';
// One subgrid rectangular throat, separate from the pool's storage curve.
// SI except erosion coefficients (m per Pa per Julian year). Sediment
// volumes are solids, including bank material and littoral supply.
import {exchange} from './marine-storage.mjs';
export const year=365.25*86400;
export function sectionVoid({width,crest,cover=0},{length,top,porosity,profile}){
  if(profile?.solids){
    const bed=crest-cover/(width*length*(1-porosity));
    return width*length*profile.solids(bed)-cover;
  }
  return width*(top-crest)*length*(1-porosity);
}
export function straitStep(pool,state,forcing,material){
  const {width,crest,cover=0}=state; // cover is loose solids in m³
  const {seconds,sea,coast=0,oceanLoad=0,riverLoad=0}=forcing;
  const {looseRate,looseCritical,length,top,floor,maxWidth,porosity,drag,critical,bedRate,bankRate,settling}=material;
  if(![looseRate,looseCritical,cover,length,top,floor,maxWidth,porosity,drag,critical,bedRate,bankRate,settling,
       width,crest,coast,oceanLoad,riverLoad].every(Number.isFinite)||
     !(length>0&&floor<=crest&&crest<=top&&width>0&&width<=maxWidth&&
       porosity>=0&&porosity<1&&drag>=0&&critical>=looseCritical&&looseCritical>=settling&&looseRate>=0&&cover>=0&&settling>0&&
       bedRate>=0&&bankRate>=0&&coast>=0&&oceanLoad>=0&&riverLoad>=0))
    throw RangeError('Invalid strait geometry, supply or material');
  const flow=exchange(pool,state,{...forcing,width,crest});
  const {level,incoming,outgoing}=flow;
  // Approximate depth at control by critical depth or the downstream
  // depth under backwater. The hydraulic solve holds geometry fixed.
  const high=Math.max(level,sea),low=Math.min(level,sea);
  if(high>top)throw RangeError("Flow above banks requires floodplain routing");
  const depth=Math.max(0,(high-crest)*2/3,low-crest);
  const velocity=depth?(incoming+outgoing)/(seconds*width*depth):0;
  const stress=1000*drag*velocity**2;
  const solid=length*(1-porosity);
  if(cover>(crest-floor)*width*solid+1e-6)throw RangeError('Cover below floor');
  // Remove loose cover before exposing the substrate and bank toes.
  // Only leftover time can mobilize the resistant section.
  const looseFlux=looseRate*Math.max(0,stress-looseCritical)*width*solid/year;
  const stripped=Math.min(cover,looseFlux*seconds);
  const exposed=cover===0?seconds:stripped<cover?0:Math.max(0,seconds-cover/looseFlux);
  const excess=Math.max(0,stress-critical)*exposed/year;
  const substrate=crest-stripped/(solid*width);
  const {base,retreat}=material.profile&&exposed>0
    ?cutProfile(material.profile,substrate,stress,exposed/year,floor)
    :{base:Math.max(floor,substrate-bedRate*excess),retreat:bankRate*excess};
  // Both banks retreat. The overlying bank collapses into the load.
  const wide=Math.min(maxWidth,width+2*retreat);
  const solids=material.profile?.solids;
  const bed=solids?(solids(base)-solids(substrate))*width*length:(substrate-base)*width*solid;
  const banks=solids?(wide-width)*length*solids(base):(wide-width)*(top-base)*solid;
  const advected=incoming*oceanLoad+outgoing*riverLoad;
  const drift=coast*seconds;
  const input=advected+drift;
  // Prescribed littoral delivery can build a dry bar. Flow-borne
  // material can only settle up to the higher water surface.
  const capture=Math.max(0,1-stress/settling);
  const suspended=Math.min(advected*capture,Math.max(0,Math.min(high,top)-base)*wide*solid);
  const stranded=Math.min(drift*capture,Math.max(0,(top-base)*wide*solid-suspended));
  const deposited=suspended+stranded;
  const next={cover:cover-stripped+deposited,water:flow.water,marine:flow.marine,width:wide,crest:Math.min(top,base+deposited/(wide*solid))};
  // Untrapped drift bypasses alongshore. All mobilized material leaves
  // this short reach in the direction of the current.
  const mobile=advected-suspended+stripped+bed+banks;
  const toSea=outgoing>0?mobile:0,toPool=incoming>0?mobile:0,bypass=drift-stranded;
  const change=sectionVoid(next,material)-sectionVoid(state,material);
  const residual=input+change-toSea-toPool-bypass;
  if(!(Math.abs(residual)<=1e-6+1e-10*(input+stripped+bed+banks)))throw Error('Strait sediment imbalance '+residual);
  return {next,flow,stress,stripped,bed,banks,input,deposited,toSea,toPool,bypass,residual};
}
