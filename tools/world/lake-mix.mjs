// End-member for a well mixed suspension. Redistribute only material
// already trapped in this interval. No claim about the actual trapping rate.
// All cells have equal area. Work in metres of deposited thickness.
export function mixLakeBeds(lem,bed,stored,surface,h) {
  const {nx,ny,N,lake}=lem,seen=new Uint8Array(N),transfer=new Float64Array(N);
  let moved=0,pools=0,largest=0;
  for(let i=0;i<N;i++){
    if(!lake[i]||seen[i]||surface[i]<=bed[i])continue;
    const cells=[i];seen[i]=1;
    let total=0;
    for(let k=0;k<cells.length;k++){
      const j=cells[k],x=j%nx,y=Math.floor(j/nx);
      total+=stored[j];
      for(let b=Math.max(0,y-1);b<=Math.min(ny-1,y+1);b++)
        for(let a=Math.max(0,x-1);a<=Math.min(nx-1,x+1);a++){
          const p=b*nx+a;
          if(!seen[p]&&lake[p]&&surface[p]===surface[i]&&surface[p]>bed[p]){
            seen[p]=1;cells.push(p);
          }
        }
    }
    if(cells.length<2||!total)continue;
    pools++;largest=Math.max(largest,cells.length);
    // Saturate shallow patches first, sharing the remainder equally.
    cells.sort((a,b)=>bed[b]-bed[a]);
    let left=total;
    for(let k=0;k<cells.length;k++){
      const j=cells[k],z=Math.min(surface[j]-bed[j],left/(cells.length-k));
      left-=z;
      transfer[j]=z-stored[j];
      h[j]+=transfer[j];
      if(transfer[j]>0)moved+=transfer[j];
      if(!(h[j]>=bed[j]-1e-7&&h[j]<=surface[j]+1e-7))throw Error('Invalid lake bed');
    }
    if(!(Math.abs(left)<1e-8*Math.max(1,total)))throw Error('Lake storage mismatch');
  }
  return {transfer,moved,pools,largest};
}
