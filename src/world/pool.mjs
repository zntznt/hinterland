import {bottomsetShare} from './bottomsets.mjs';

// Share accommodation before the solve exports sediment. Per-cell
// throughflow is still used in Chen's exponent. Identical areas.
// Each pool has a single spill elevation and a connected wet floor.
// Lewis et al. 2013, Water Resources Research, Brune relation.
// Retention = tau/(0.012 + 1.02 tau), tau in years. Evaluate at
// remaining storage after trapping to avoid overfilling on long steps.
// x = load (V-x) / (0.012 Q + 1.02 (V-x)), smaller root.
export function brune(load,V,Q) {
  if (!(load>0 && V>0)) return 0;
  const b=load+1.02*V+0.012*Q;
  return Math.min(V,2*load*V/(b+Math.sqrt(Math.max(0,b*b-4*1.02*load*V))));
}

export function lakePools(nx,ny,area,storage) {
  const n=nx*ny;
  const id=new Int32Array(n), cells=new Int32Array(n);
  const room=new Float64Array(n), capacity=new Float64Array(n);
  const free=new Float64Array(n), proximal=new Float64Array(n);
  const mud=new Float64Array(n), lateral=new Float64Array(n);
  const flow=new Float64Array(n), bypass=new Float64Array(n);
  let groups=0,size=0;
  function prepare(lake,stage,h,rise,down,Q){
    id.fill(-1); lateral.fill(0);
    size=groups=0;
    for(let i=0;i<n;i++) room[i]=lake[i]?Math.max(0,stage[i]-(h[i]+rise[i]))*area:0;
    for(let i=0;i<n;i++) if(room[i] && id[i]<0){
      const g=groups++;
      let j=size;
      capacity[g]=0; cells[size++]=i; id[i]=g;
      for(;j<size;j++){
        const a=cells[j], x=a%nx;
        capacity[g]+=room[a];
        for(let y=a-nx;y<=a+nx;y+=nx) for(let d=-1;d<=1;d++){
          const b=y+d;
          if(x+d<0||x+d>=nx||b<0||b>=n||id[b]>=0||!room[b]||stage[b]!==stage[i]) continue;
          cells[size++]=b; id[b]=g;
        }
      }
    }
    if(storage){
      flow.fill(0,0,groups);
      for(let j=0;j<size;j++){
        const i=cells[j];
        if(id[down[i]]!==id[i]) flow[id[i]]+=Q[i];
      }
    }
  }
  function reset(){
    if(storage) bypass.fill(0);
    free.set(capacity.subarray(0,groups));
    mud.fill(0,0,groups);
  }
  function retain(i,intercept,b){
    const g=id[i];
    if(g<0)return 0;
    if(storage){
      // Hold through-going load apart from new local arrivals. Excess
      // proximal material bypasses the pool with untrapped sediment.
      const fresh=Math.max(0,intercept-bypass[i]);
      const trapped=brune(fresh,free[g],flow[g]);
      const delta=proximal[i]=Math.min(room[i],trapped*(1-bottomsetShare));
      const fine=trapped*bottomsetShare;
      const taken=delta+fine;
      free[g]=Math.max(0,free[g]-taken);mud[g]+=fine;
      if(id[b]===g)bypass[b]+=Math.max(0,intercept-taken);
      return taken;
    }
    // Unplaced proximal material continues downstream. Suspended
    // material can settle even when the inlet column fills in this step.
    const delta=proximal[i]=Math.min(room[i],free[g],intercept*(1-bottomsetShare));
    const fine=Math.min(free[g]-delta,intercept*bottomsetShare);
    free[g]=(free[g]-delta)-fine; mud[g]+=fine;
    return delta+fine;
  }
  function settle(lake,stage,ceiling,h,deposit){
    for(let j=0;j<size;j++){
      const i=cells[j],g=id[i],d=proximal[i];
      const f=mud[g]?mud[g]/(mud[g]+free[g]):0;
      const amount=d+f*(room[i]-d);
      lateral[i]=amount-deposit[i]*area;
      deposit[i]=amount/area;
    }
  }
  return {prepare,reset,retain,settle,lateral};
}
