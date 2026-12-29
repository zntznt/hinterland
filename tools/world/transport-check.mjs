// Exact sediment budgets for manufactured one-dimensional channels.
// These tests have no stochastic choice of path, flexure or sea-level changes.
import assert from 'node:assert/strict';
import { makeLem } from '../../src/world/lem.mjs';
import { NUM } from '../../src/world/numbers.mjs';
const area=10000, dx=100;
function channel(bed,{G=0,forwardOnly=true,projectedWet=false}={}) {
  const h=Float64Array.from(bed), zeros=()=>new Float64Array(h.length);
  const inflow={A:zeros(),P:zeros(),Q:zeros()}, rock=zeros(), rise=zeros();
  const model=makeLem({nx:h.length,ny:1,dx,G,inflow,movingSills:true,projectedWet,forwardOnly});
  const step=(dt,keep=false)=>model.step(h,dt,{rise,rock,runoff:zeros(),sea:0,keep});
  return {model,h,inflow,rock,rise,step};
}
function near(x,y) { assert.ok(Math.abs(x-y)<1e-6, x+' differs from '+y); }

// Give each lake cell a settling fraction of exactly 1/2. Over one year
// 40,000 m³ enters at the shallow upstream end. Once that end fills,
// all further sediment passes to the deeper cell.
for (const n of [1,2,3,4,8,16,64]) for (const freeze of [true,false]) {
  for(const [upper,lower,top,bottom] of [[3,3,20000,10000],[1,5,10000,15000],[1,1,10000,10000]]) {
    const {model,h,inflow,step}=channel([0,12,12-lower,12-upper]);
    inflow.A[3]=area; inflow.P[3]=40000; inflow.Q[3]=NUM.lakeFall*area/Math.LN2;
    let out=0;
    for(let k=0;k<n;k++) {
      out+=step(1/n,freeze && k>0);
      assert.deepEqual([...model.down],[0,0,1,2]);
    }
    near((h[3]-12+upper)*area,top);
    near((h[2]-12+lower)*area,bottom);
    near(out,40000-top-bottom);
  }
}

// With incision disabled the river equation retains G/(a+G) of its
// supply at a cell draining a cell areas. Three reaches telescope.
for(const n of [1,2,8,32]) {
  const {h,inflow,step}=channel([0,2,4,6],{G:1});
  inflow.P[3]=12000;
  let out=0;
  for(let k=0;k<n;k++) out+=step(1/n,k>0);
  near(out,3000);
  for(const [i,expected] of [[3,6000],[2,2000],[1,1000]]) near((h[i]-2*i)*area,expected);
}

// An upstream cell subsides below the next reach within the solve.
// The historical signed slope makes sediment out of an empty reach.
for(const forwardOnly of [false,true]) {
  const {model,h,inflow,rock,rise,step}=channel([0,5,6],{G:1,forwardOnly});
  inflow.A[2]=area; inflow.Q[2]=1e5; rock[2]=1; rise[2]=-3;
  const out=step(1);
  const b=model.balance(2,rise,1);
  near(out+(h[2]-3+h[1]-5)*area,0);
  if(forwardOnly) {
    near(out,0); near(b.outgoing,0); near(h[2],3); near(h[1],5);
    assert.ok(model.sweeps>1);
  } else {
    assert.ok(b.outgoing<0); assert.ok(out<0);
    console.log('Historical dry-load reversal',b.outgoing,'m3');
  }
}
console.log('Two-cell settling, finite capacity, throughflow and slope reversal passed.');

// A floor starts 1 m below its sill. The sill rises another 2 m during
// the year. With abundant sediment it should retain 30,000 m³ regardless
// of how many times the channel solver runs. Use nonzero local runoff.
for(const n of [1,2,3,4,5,8,16,32,64]) for(const freeze of [false,true]) {
  const {model,h,inflow,rock,rise}=channel([0,3,2],{projectedWet:true});
  inflow.P[2]=100000; rise[1]=2/n;
  let out=0;
  for(let t=0;t<n;t++) out+=model.step(h,1/n,{rise,rock,sea:0,keep:freeze && t>0});
  near(h[1],5); near(h[2],5); near(out,70000);
}
console.log('Rising spill capacity independent of step count passed.');
