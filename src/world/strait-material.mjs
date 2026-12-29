import {ROCK} from './numbers.mjs';

// The generator stores a dimensionless relative weakness, not a critical
// shear stress. Scale rates only, holding the chosen rock threshold fixed.
// Use the original strait coefficients for the sandstone reference.
export function materialProfile(column,origin,m){
  if(!Number.isFinite(origin)||!(origin>m.floor)||!Number.isFinite(column.cap)||column.cap<0)
    throw RangeError('Invalid column extent');
  if(origin-m.floor>3&&column.cap<origin-m.floor)
    throw RangeError('Cut exceeds sampled material depth');
  const layers=[];
  function add(depth,key){
    if(!Number.isFinite(depth)||depth<0||!Object.hasOwn(ROCK,key))throw RangeError('Invalid layer');
    if(depth>=origin-m.floor||layers.at(-1)?.key===key)return;
    if(layers.length&&depth<=layers.at(-1).depth)throw RangeError('Unordered layers');
    const loose=key==='loose';
    const ratio=ROCK[key].weak/ROCK.sandstone.weak;
    layers.push({depth,key,critical:loose?m.looseCritical:m.critical,
      bedRate:loose?m.looseRate:m.bedRate*ratio,bankRate:m.bankRate*ratio});
  }
  // Honour the exact surface veneer even when it is thinner than one
  // depth sample. Deeper contacts use the captured depth intervals.
  if(column.cap>0)add(0,'loose');
  add(column.cap,column.belowCap);
  for(const l of column.layers)if(l.depth>column.cap)add(l.depth,l.rock);
  return {origin,floor:m.floor,layers};
}

// Spend only the time left after reaching each new contact. The same
// exposed material controls the two bank toes. Hydraulic stress is held
// constant within this call, as in the homogeneous experiment.
export function cutProfile(profile,z,stress,years,floor){
  const {layers,origin}=profile;
  if(floor!==profile.floor||!layers.length||z>origin+1e-7||z<floor-1e-7||
     ![z,stress,years].every(Number.isFinite)||stress<0||years<0)
    throw RangeError('Cut outside material profile');
  let retreat=0;
  // The burial replay may have hundreds of thin contacts above the cut.
  let first=0,last=layers.length;
  while(last-first>1){
    const mid=(first+last)>>1;
    if(z<=origin-layers[mid].depth)first=mid;else last=mid;
  }
  for(let i=first;i<layers.length&&years>0;i++){
    const layer=layers[i];
    const stop=i+1<layers.length?Math.max(floor,origin-layers[i+1].depth):floor;
    if(z<=stop&&i+1<layers.length)continue;
    const excess=Math.max(0,stress-layer.critical);
    const speed=layer.bedRate*excess;
    const duration=speed>0&&stop>floor?Math.min(years,(z-stop)/speed):years;
    retreat+=duration*layer.bankRate*excess;
    z=Math.max(stop,z-speed*duration);
    years-=duration;
  }
  return {base:z,retreat};
}
