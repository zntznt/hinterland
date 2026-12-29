// Each experiment owns one interval. Wet reaches skip the update.
// The elapsed control sets a numerical half-life of one original interval.
export function slopeRule(mode,N,interval) {
  if(mode==='native') return undefined;
  if(mode==='instant') return (_,raw)=>raw;
  if(mode==='frozen') {
    const first=new Float64Array(N).fill(-1);
    return (i,raw,old)=> {
      if(first[i]<0) first[i]=old>0?Math.sqrt(raw*old):raw;
      return first[i];
    };
  }
  if(mode==='elapsed') return (_,raw,old,dt)=> {
    if(old<=0 || raw===0) return raw;
    if(dt===interval) return Math.sqrt(raw*old);
    const weight=2**(-dt/interval);
    return Math.exp(weight*Math.log(old)+(1-weight)*Math.log(raw));
  };
  throw new Error('Unknown slope rule '+mode);
}
