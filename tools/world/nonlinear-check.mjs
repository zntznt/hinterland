// Independent checks for the opt-in river solve. All reaches have length
// 100 m. Compare the implicit equation and the continuous solution separately.
import assert from 'node:assert/strict';
import {makeLem} from '../../src/world/lem.mjs';
import {NUM} from '../../src/world/numbers.mjs';

const dx=100, area=dx*dx;
const near=(actual,expected,tol=2e-7)=>{
  assert.ok(Math.abs(actual-expected)<=tol,actual+' vs '+expected+' (limit '+tol+')');
};
function root(f,lo,hi) {
  assert.ok(f(lo)<=0 && f(hi)>=0,'unbracketed reference');
  for(let k=0;k<60;k++) {
    const mid=(lo+hi)/2;
    if(f(mid)>0) hi=mid; else lo=mid;
  }
  return (lo+hi)/2;
}

function channel(bed,{nx=bed.length,p=2.3,G=0}={}) {
  const h=Float64Array.from(bed), zeros=()=>new Float64Array(h.length);
  const far=new Float32Array(8*h.length).fill(dx);
  const rock=zeros(), rise=zeros(), runoff=zeros().fill(1/area);
  const inflow={A:zeros(),Q:zeros(),P:zeros()};
  const m=makeLem({nx,ny:h.length/nx,dx,n:p,G,far,inflow,forwardOnly:true,movingSills:true});
  return {h,m,rock,rise,inflow,runoff};
}

for(const nonlinear of ['newton','picard']) {
  let worst=0, peak=0;
  function advance({h,m,rock,rise,runoff,inflow},dt,keep=false) {
    const start=h.slice();
    const out=m.step(h,dt,{rise,rock,runoff,keep,nonlinear});
    assert.ok(Number.isInteger(m.stats.iterations) && m.stats.iterations>=1);
    assert.ok(m.stats.residual>=0 && m.stats.residual<=1e-8,'reported residual '+m.stats.residual);
    worst=Math.max(worst,m.stats.residual);
    peak=Math.max(peak,m.stats.iterations);
    let budget=out;
    for(let i=0;i<h.length;i++) {
      const b=m.balance(i,rise,dt);
      near(b.nextSlide,0);
      assert.ok(b.outgoing>=-1e-5,'negative export at '+i);
      budget+=(h[i]-start[i]-rise[i])*area-inflow.P[i]*dt;
    }
    near(budget,0,1e-5);
    return out;
  }

  // dh/dt = -10 (h/10)^p. Scalar bisection gives the implicit step.
  // Only the refined limit should agree with the continuous answer.
  for(const p of [1,2.3]) {
    const exact=p===1?10/Math.E:10*p**(-1/(p-1));
    let previous=Infinity;
    for(const n of [1,4,16,64,256,1024]) {
      const c=channel([0,10],{p});
      c.rock[1]=10*(dx/10)**p;
      let z=10;
      for(let t=0;t<n;t++) {
        const old=z;
        z=root(x=>x-old+10/n*(x/10)**p,0,old);
        advance(c,1/n,t>0);
      }
      near(c.h[1],z,2e-5);
      const error=Math.abs(c.h[1]/exact-1);
      assert.ok(error<previous,'refinement error stopped declining');
      previous=error;
    }
    assert.ok(previous<.001);
    console.log({nonlinear,p,relativeError:previous});
  }

  // Uplift at 2 m/yr against linear incision of 0.5 h per year.
  {
    const c=channel([0,9],{p:1}), n=512;
    c.rock[1]=.5*dx;
    c.rise[1]=2/n;
    for(let t=0;t<n;t++) advance(c,1/n,t>0);
    near(c.h[1],4+5/(1+.5/n)**n,1e-5);
    near(c.h[1],4+5*Math.exp(-.5),.001);
  }

  // A dropped outlet beneath a level plateau. With unit discharge
  // and p=1, dh_i/dt = h_(i-1)-h_i. At t=1 the solution is the
  // truncated exponential series times 10/e for each upstream cell.
  {
    const c=channel([0,10,10,10,10],{p:1}), n=1024;
    c.rock.fill(dx); c.runoff.fill(0); c.runoff[4]=1/area;
    for(let t=0;t<n;t++) advance(c,1/n,t>0);
    let series=0, term=1;
    for(let i=1;i<=4;i++) {
      series+=term; term/=i;
      const exact=10*series/Math.E;
      near(c.h[i],exact,.001*exact);
    }
  }

  // A step in the longitudinal profile followed by a rock boundary.
  // With zero deposition, solve each link in downstream-to-upstream order.
  {
    const c=channel([0,8,10,12,14]);
    c.rock.set([0,300,300,30,30]);
    const expected=c.h.slice();
    for(let t=0;t<8;t++) {
      for(let i=1;i<expected.length;i++) {
        const base=expected[i-1], old=expected[i], Q=expected.length-i;
        expected[i]=root(x=>x-old+c.rock[i]/8*(Q**.45*(x-base)/dx)**2.3,base,old);
      }
      advance(c,1/8,t>0);
      for(let i=1;i<expected.length;i++) near(c.h[i],expected[i],2e-6);
    }
  }

  // Confluence with sediment trapping. Reconstruct discharge and sediment
  // fluxes directly from the final bed without the solver's elimination.
  {
    const c=channel([12,15,12,20,6,20,30,0,30],{nx:3,G:1});
    const old=c.h.slice(), dt=.25;
    c.rock.fill(80); c.rise[4]=.4; c.inflow.P[0]=5000;
    const out=advance(c,dt);
    const q=new Float64Array(9).fill(1), load=c.inflow.P.map(v=>dt*v);
    const tree=[4,4,4,7,7,7,7,7,7];
    assert.deepEqual([...c.m.down],tree);
    for(const i of [0,1,2,3,4,5,6,8]) {
      const j=tree[i], change=c.h[i]-old[i]-c.rise[i];
      const flux=load[i]-area*change;
      const cut=dt*c.rock[i]*(q[i]**.45*Math.max(0,c.h[i]-c.h[j])/dx)**2.3;
      near(change,flux/(q[i]*area)-cut);
      q[j]+=q[i]; load[j]+=flux;
    }
    near(out,load[7],1e-5);
  }

  // A subsiding headwater can reverse its gradient. There is no source.
  {
    const c=channel([0,5,6],{G:1});
    c.rise[2]=-3; c.rock[2]=1000;
    near(advance(c,1),0,1e-5);
    near(c.h[2],3); near(c.h[1],5);
  }

  // A river feeds a lake with half-settling discharge and a fixed sill.
  // Choose the top reach's coefficient to cut one metre at the end slope.
  for(const depth of [.25,2]) {
    const c=channel([0,4,4-depth,9]);
    const Q=NUM.lakeFall*area/Math.LN2;
    c.runoff[2]=0; c.runoff[3]=Q/area;
    c.rock[3]=(dx/(4*Q**.45))**2.3;
    const out=advance(c,1);
    assert.equal(c.m.lake[2],1);
    const target=root(x=>x-9+(Math.max(0,x-c.m.fill[2])/4)**2.3,4,9);
    near(c.h[3],target);
    const kept=Math.min(depth,(9-target)/2);
    near(c.h[2],4-depth+kept);
    near(out/area,9-target-kept);
  }
  console.log({nonlinear,worst,peak});
}

// The nonlinear branches target the pure power law, including below
// the historical 0.001 cutoff. Increase K to make the difference visible.
for(const nonlinear of ['newton','picard']) {
  for(const slope of [1e-4,2e-3]) {
    const top=dx*slope, c=channel([0,top]);
    c.rock[1]=.25*top/slope**2.3;
    const expected=root(z=>z-top+c.rock[1]*(z/dx)**2.3,0,top);
    c.m.step(c.h,1,{...c,nonlinear});
    near(c.h[1],expected,2e-10);
  }
  // Reject a short iteration budget explicitly. A failed run is disposable.
  const c=channel([0,10]);
  c.rock[1]=10*10**2.3;
  const before=c.m.memory;
  before.built=before.built.slice();
  assert.throws(()=>c.m.step(c.h,1,{...c,nonlinear,maxIterations:1}),/failed/);
  assert.deepEqual([...c.h],[0,10]);
  assert.deepEqual(c.m.memory,before);
  assert.throws(()=>c.m.step(c.h,1,{...c,nonlinear,keep:true}),/Reroute/);
  c.m.step(c.h,1,{...c,nonlinear});
  near(c.h[1],root(z=>z-10+10*(z/10)**2.3,0,10));
}
