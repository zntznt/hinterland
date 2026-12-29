// Conservative end-of-interval water accounting, independent of incision.
// Volumes in m³. Carry water by location across a change of topography.
// Displaced water drains before the next forcing interval. An unfilled
// depression receives a horizontal free surface. No groundwater or tides.
export function routeStorage({nx,ny,dx,h,down,depth},carry,supply,loss=0){
  const n=nx*ny,s=dx*dx,owner=new Int32Array(n).fill(-1),groups=[];
  if(!(Number.isFinite(loss)&&loss>=0&&s>0))throw RangeError('Invalid water forcing');
  for(let i=0;i<n;i++){
    if(owner[i]>=0)continue;
    const id=groups.length,cells=[i],level=h[i]+depth[i];owner[i]=id;
    if(depth[i]>0)for(let k=0;k<cells.length;k++){
      const j=cells[k],x=j%nx,y=Math.floor(j/nx);
      for(let b=Math.max(0,y-1);b<=Math.min(ny-1,y+1);b++)
        for(let a=Math.max(0,x-1);a<=Math.min(nx-1,x+1);a++){
          const p=b*nx+a;
          if(owner[p]<0&&depth[p]>0&&Math.abs(h[p]+depth[p]-level)<.003){
            owner[p]=id;cells.push(p);
          }
        }
    }
    groups.push({cells,volume:0,capacity:0,receiver:-1});
  }
  // Contract connected depressions. Process the shallowest downstream
  // graph distance first to select one acyclic outlet per pool.
  const rank=new Int32Array(n).fill(-1);
  let input=0,prior=0;
  for(let i=0;i<n;i++){
    if(rank[i]<0){
      let j=i;const path=[];
      while(rank[j]<0&&down[j]!==j){
        if(path.length>=n||!(down[j]>=0&&down[j]<n))throw Error('Invalid water graph');
        path.push(j);j=down[j];
      }
      if(rank[j]<0)rank[j]=0;
      while(path.length){const p=path.pop();rank[p]=rank[down[p]]+1;}
    }
    const g=groups[owner[i]];
    if(g.rank===undefined||g.rank>rank[i]){
      g.rank=rank[i];g.receiver=down[i]===i?-1:owner[down[i]];
    }
    if(!(supply[i]>=0&&carry[i]>=0&&depth[i]>=0))throw Error('Negative storage or input');
    g.volume+=carry[i]+supply[i];g.capacity+=depth[i]*s;
    input+=supply[i];prior+=carry[i];
  }
  const held=new Float64Array(n);
  let exported=0,lost=0,retained=0,spilled=0;
  for(const g of [...groups].sort((a,b)=>b.rank-a.rank)){
    const {cells,capacity,volume,receiver}=g;
    const sink=capacity?Math.min(volume,loss*cells.length*s):0;
    lost+=sink;
    const water=Math.min(capacity,volume-sink),out=volume-sink-water;
    if(capacity&&out>0)spilled++;
    if(receiver<0)exported+=out;
    else{
      if(groups[receiver].rank>=g.rank)throw Error('Cyclic lake graph');
      groups[receiver].volume+=out;
    }
    if(!water)continue;
    if(water===capacity){for(const i of cells)held[i]=depth[i]*s;}
    else{
      // Bisection also handles millimetre rounding of stored sill heights.
      let lo=Infinity,hi=-Infinity;
      for(const i of cells){lo=Math.min(lo,h[i]);hi=Math.max(hi,h[i]+depth[i]);}
      for(let k=0;k<54;k++){
        const z=(lo+hi)*.5;
        let at=0;
        for(const i of cells)at+=s*Math.min(depth[i],Math.max(0,z-h[i]));
        if(at<water)lo=z;else hi=z;
      }
      for(const i of cells)held[i]=s*Math.min(depth[i],Math.max(0,hi-h[i]));
    }
    for(const i of cells)retained+=held[i];
  }
  const residual=prior+input-retained-exported-lost;
  if(!(Math.abs(residual)<1e-8+1e-10*(prior+input)))throw Error('Water budget '+residual);
  return {held,prior,input,retained,lost,exported,residual,spilled};
}
