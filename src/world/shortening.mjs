// Sum the horizontal components of thrust slip crossing a section. Each
// triangular profile changes slope only at its tips and midpoint.
export function section(turns, years, sine) {
  const changes = [], cot = Math.sqrt(1 - sine*sine) / sine;
  for (const faults of turns) for (const [,m,l,k] of faults) {
    const slope = k*cot / (years*l);
    changes.push([m-l,slope],[m,-2*slope],[m+l,slope]);
  }
  changes.sort((a,b) => a[0]-b[0]);
  let slope=0, rate=0, last=changes[0][0], peak=0;
  for (const p of changes) {
    rate += (p[0]-last)*slope;
    last=p[0]; slope+=p[1]; p[1]=rate; p.push(slope);
    peak=Math.max(peak,rate);
  }
  return { peak, at(v) {
    let lo=0,hi=changes.length;
    while (lo<hi) {
      const mid=(lo+hi)>>>1;
      if (changes[mid][0]<=v) lo=mid+1; else hi=mid;
    }
    if (!lo || lo===changes.length) return 0;
    const [x,y,s]=changes[lo-1];
    return Math.max(0,y+(v-x)*s);
  }};
}

// A single allowance for simultaneous thrusts. Never ration arc, rift or mantle motion.
export function allowance(active,limit,i) {
  let demand=0;
  for (const e of active) demand+=e.rate ? e.rate[i] : e.peak;
  return demand>limit ? limit/demand : 1;
}

// Reported upper ends of geological rates for cross-belt transects,
// mm/yr. Each belt gets one vote. See margin/SOURCES.md for intervals.
export const belts = [
 ['Pamir',13], ['NE Japan',5], ['Central Andes',10], ['Nepal Himalaya',19]
];
export function budget(r){
 const [source,mm]=r.pick(belts);
 return {source,rate:mm/1000};
}
