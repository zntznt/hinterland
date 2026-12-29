// A finite travel distance for the already trapped sediment. Equal areas,
// thickness in metres. A pass proposes half the load to eight neighbours
// (diagonal weight 1/2). Unavailable faces reflect. Receivers accept only
// what fits and rejected proposals stay at their source.
export function spreadLake(lem,base,stage,stored,h,passes=4,mixing){
  if(!Number.isInteger(passes)||passes<0)throw new RangeError('Invalid mixing passes');
  const {nx,ny,N,lake}=lem,load=stored.slice(),incoming=new Float64Array(N);
  const active=[];
  for(let i=0;i<N;i++)if(lake[i]&&stage[i]>base[i]){
    if(!(stored[i]>=0&&stored[i]<=stage[i]-base[i]+1e-7))throw Error('Invalid lake input');
    active.push(i);
  }
  const links=[];
  for(const i of active){
    const x=i%nx,y=Math.floor(i/nx);
    for(let b=y;b<=Math.min(ny-1,y+1);b++)for(let a=Math.max(0,x-1);a<=Math.min(nx-1,x+1);a++){
      const j=b*nx+a;
      if(j>i&&lake[j]&&stage[j]===stage[i]&&stage[j]>base[j])
        links.push(i,j,a===x||b===y?1/12:1/24);
    }
  }
  const flux=new Float64Array(links.length/3);
  for(let n=0;n<passes;n++){
    mixing?.begin(active,load);
    for(const i of active)incoming[i]=0;
    for(let k=0;k<links.length;k+=3){
      const i=links[k],j=links[k+1],v=(load[i]-load[j])*links[k+2];
      flux[k/3]=v;incoming[v>0?j:i]+=Math.abs(v);
    }
    for(const i of active)incoming[i]=incoming[i]?Math.min(1,Math.max(0,stage[i]-base[i]-load[i])/incoming[i]):0;
    for(let k=0;k<links.length;k+=3){
      const i=links[k],j=links[k+1],v=flux[k/3],accepted=v*incoming[v>0?j:i];
      if(accepted)mixing?.transfer(i,j,accepted);
      load[i]-=accepted;load[j]+=accepted;
    }
  }
  let moved=0,net=0;
  for(const i of active){
    const change=load[i]-stored[i];
    if(!(load[i]>=-1e-8&&load[i]<=stage[i]-base[i]+1e-7))throw Error('Lake capacity exceeded');
    net+=change;moved+=Math.max(change,0);h[i]+=change;
  }
  if(!(Math.abs(net)<1e-8*Math.max(1,moved)))throw Error('Lost sediment');
  return {moved,net,load};
}

// Compare one full solve to two half solves. All trials must own their
// mutations. Only the accepted half steps contribute to history.
export function refine(state,advance,error,{tolerance,depth=5,accept=()=>{}}){
  if(!(Number.isFinite(tolerance)&&tolerance>0&&Number.isInteger(depth)&&depth>=0))throw RangeError('Invalid refinement');
  let rejected=0,unresolved=0,steps=0,worst=0;
  function visit(start,t,span,d,whole){
    whole??=advance(start,span);
    const mid=advance(start,span/2),fine=advance(mid,span/2),err=error(whole,fine);
    if(!(Number.isFinite(err)&&err>=0))throw Error('Invalid step error');
    if(err>tolerance&&d<depth){
      rejected++;
      const left=visit(start,t,span/2,d+1,mid);
      return visit(left,t+span/2,span/2,d+1);
    }
    if(err>tolerance)unresolved++;
    worst=Math.max(worst,err);steps+=2;
    accept(mid,t+span/2,err);accept(fine,t+span,err);
    return fine;
  }
  const final=visit(state,0,1,0);
  return {final,rejected,unresolved,steps,worst};
}
