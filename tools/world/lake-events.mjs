// Rates are m³ per normalized interval. An event changes the rate at t in [0,1].
// Empty space before sedimentation varies linearly between start and end.
// When full, a cell can trap at most the rate at which new space opens.
export function settle(events, start, end, fraction) {
  const growth=end-start, changes=[], hits=[];
  let rate=0, stored=0, last=0, sent=0;
  function emit(t, flux) {
    if (flux!==last) changes.push([t,flux-last]);
    last=flux;
  }
  events.sort((a,b)=>a[0]-b[0]);
  for(let k=0;k<events.length;k++) {
    const t=events[k][0], until=events[k+1]?.[0]??1;
    rate+=events[k][1];
    if(t===until) continue;
    const room=Math.max(0,start+growth*t-stored);
    const potential=rate*fraction, excess=potential-growth;
    const hit=excess>0 ? t+room/excess : Infinity;
    const split=Math.min(hit,until);
    if(split>t) emit(t,rate-potential);
    const retained=potential*(split-t)+Math.max(0,growth)*(until-split);
    if(hit<until) {
      if(hit>t) hits.push(hit);
      emit(hit,rate-Math.max(0,growth));
    }
    stored+=retained;
    sent+=rate*(until-t)-retained;
  }
  return {stored,sent,changes,hits};
}
