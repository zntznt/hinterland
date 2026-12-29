// Accumulate physical increments across subdivisions. Never call route(),
// water(), or any other simulation operation from this observer.
import assert from 'node:assert/strict';
export const terms=['rise','river','slide','outlet','marine'];
export function recorder(emit) {
  let row, last, gone, cap;
  return function({stage,epoch,part,divisions,clock,dt,h,rise,rock,bent,lem,L,open,fallback,g,into}) {
    const N=h.length;
    if(stage==='forcing') {
      if(!part) {
        row={epoch,start:h.slice(),initialK:rock.slice(),initialOpen:open.slice(),
          exposure:0,excess:0,deepest:0,cutCells:0,fallback:0,inlet:0,exported:0,passes:0,peak:0};
        for(const k of [...terms,'flex']) row[k]=new Float64Array(N);
      }
      last=h.slice();
      row.fallback+=+(fallback>=0);
      for(let i=0;i<N;i++) {
        row.rise[i]+=rise[i]; row.flex[i]+=bent[i]*dt; row.inlet+=into.P[i]*dt;
      }
    } else if(stage==='shelf') {
      cap=L.cap.slice(); gone=L.gone.slice();
    } else if(stage==='end') {
      if(part+1!==divisions) return;
      row.year=clock;
      Object.assign(row,{h,links:lem.down,shore:lem.wet,lake:lem.lake,open,k:rock,bent,
        cap:L.cap,discharge:lem.Q});
      emit(row,g);
    } else {
      if(stage==='river') {
        if(!part) {
          row.firstLinks=lem.down.slice(); row.firstShore=lem.wet.slice();
        }
        row.passes+=lem.sweeps;
        row.peak=Math.max(row.peak,lem.sweeps);
      }
      const field=row[stage];
      for(let i=0;i<N;i++) {
        const dz=h[i]-last[i];
        field[i]+=stage==='river'?dz-rise[i]:dz;
        if(stage==='river' && lem.down[i]===i) row.exported+=lem.sedIn[i];
        if(stage==='marine') {
          const excess=Math.max(0,-dz-cap[i]);
          row.excess+=excess; row.exposure+=L.gone[i]-gone[i];
          row.deepest=Math.max(row.deepest,excess);
          if(excess>1e-6) row.cutCells++;
        }
      }
      last.set(h);
      if(stage==='marine') {
        let worst=0;
        for(let i=0;i<N;i++) worst=Math.max(worst,Math.abs(h[i]-row.start[i]-row.rise[i]-row.river[i]-row.slide[i]-row.outlet[i]-row.marine[i]));
        assert.ok(worst<1e-7,'Unexplained bed change '+worst);
      }
    }
  };
}
