// Diagnostic single, level, well-mixed pool. Lengths in m, volumes in m³,
// time in seconds. Marine is a conservative source tag, not salinity.
export function poolGeometry(beds,area){
  const z=Array.from(beds).sort((a,b)=>a-b);
  if(!z.length||!z.every(Number.isFinite)||!Number.isFinite(area)||area<=0)
    throw RangeError('Invalid pool geometry');
  const v=[0];
  for(let i=1;i<z.length;i++)v.push(v[i-1]+(z[i]-z[i-1])*i*area);
  function index(values,x){
    let lo=0,hi=values.length;
    while(hi-lo>1){
      const m=(lo+hi)>>1;
      if(values[m]<=x)lo=m;else hi=m;
    }
    return lo;
  }
  function volume(stage){
    const i=index(z,stage);
    return v[i]+Math.max(0,stage-z[i])*(i+1)*area;
  }
  function level(storage){
    const i=index(v,storage);
    return z[i]+(storage-v[i])/(area*(i+1));
  }
  return {level,volume};
}

// Ideal rectangular critical flow. Subtracting the two free ratings
// is an uncalibrated backwater approximation. No tidal or density flux.
export function exchange(pool,{water,marine},{crest,width,sea,fresh,seconds}){
  if(![water,marine,crest,width,sea,fresh,seconds].every(Number.isFinite)||
     water<0||marine<0||marine>water||width<0||fresh<0||seconds<=0)
    throw RangeError('Invalid marine exchange');
  const scale=width*Math.sqrt(9.81)*(2/3)**1.5;
  const rating=z=>scale*Math.max(0,z-crest)**1.5;
  const river=fresh*seconds,available=water+river;
  const flux=v=>seconds*(rating(sea)-rating(pool.level(v)));
  // Backward Euler. The net rating decreases monotonically with storage.
  // Bracket between the no-exchange state and zero-flow equilibrium.
  const equilibrium=pool.volume(Math.max(crest,sea));
  let lo=Math.min(available,equilibrium),hi=Math.max(available,equilibrium);
  if(flux(available)===0)lo=hi=available;
  for(let k=0;k<64&&hi>lo;k++){
    const mid=(lo+hi)/2;
    if(mid===hi||mid===lo)break;
    if(mid-available<flux(mid))lo=mid;else hi=mid;
  }
  const end=(lo+hi)/2;
  const incoming=Math.max(0,end-available),outgoing=Math.max(0,available-end);
  const tagged=marine+incoming;
  const tagOut=outgoing?tagged*(outgoing/available):0;
  const tagEnd=Math.min(end,Math.max(0,tagged-tagOut));
  const residual=end-available-flux(end);
  if(!Number.isFinite(residual)||Math.abs(residual)>1e-8*Math.max(1,end,available))
    throw Error('Unresolved exchange '+residual);
  return {water:end,marine:tagEnd,level:pool.level(end),river,incoming,outgoing,tagOut,residual};
}
