// Local experimental increments only. Units km, Myr, km³ per km of strike.
// Regard et al. EGU21-7172. Do not restart these windows when a phase splits.
import assert from 'node:assert/strict';
const windows=[[11,8],[7,5],[2.5,0]];
function span(old,young) {
 assert(old>=young && young>=0);
 return windows.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(a,old)-Math.max(b,young)),0);
}
const rate=1/span(11,0);
assert(rate<=.25);
function coastalChange(x,old,young){
 const envelope=Math.max(0,Math.min(x/10,(50-x)/40));
 return rate*span(old,young)*envelope;
}
// Perkins et al. ncomms13185, exceptional documented flare only.
// Production is shared with surface eruptions. This is an upper bound assuming
// full retention and no recycled continental melt. No forearc credit.
function intrusion({duration,erupted,requested,production}){
 assert(duration>=0 && duration<=11 && erupted>=0 && requested>=0 && production>=0);
 const supply=Math.min(195,production)*duration;
 assert(erupted<=supply,'eruption demand exceeds total production');
 const retained=Math.min(requested,supply-erupted);
 const sigma=232/Math.sqrt(8*Math.log(2));
 const thickness=retained/(sigma*Math.sqrt(2*Math.PI));
 return {supply,retained,peakChange:thickness*(3250-2800)/3250};
}
assert.equal(span(11,0),7.5);
assert.equal(span(8,7)+span(5,2.5),0);
assert.equal(span(140,11),0);
for(const x of [0,5,10,30,50]){
 const dz=coastalChange(x,11,0);
 assert(Math.abs(dz-coastalChange(x,11,6)-coastalChange(x,6,0))<1e-12);
}
assert.equal(coastalChange(5,11,0),.5);
assert.equal(coastalChange(30,11,0),.5);
const high={duration:11,production:195,requested:Infinity,erupted:0};
const bound=intrusion(high);
assert.equal(bound.supply,2145);
assert.equal(intrusion({...high,erupted:2145}).retained,0);
assert.throws(()=>intrusion({...high,erupted:2146}),/exceeds/);
assert.equal(intrusion({...high,production:0}).peakChange,0);
assert.equal(intrusion({...high,production:390}).supply,2145);
console.log(JSON.stringify({active:span(11,0),rate,relief_m:1000*coastalChange(10,11,0),width_km:30-5,offset_km:10,bound}));
