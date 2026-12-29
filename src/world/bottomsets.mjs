// Lake Taihu field mean (PMID 27832435), mm/s to metres/year.
// USGS Circ 346, Colorado delta, about half the deposited mass in
// bottomsets. Equal bulk density here. Both are analogues, see study.
export const taihu = .11e-3 * 365.25 * 86400;
export const bottomsetShare = .5;

// After the river solve the retained sediment is known. Keep the proximal
// fraction on the inflow paths. Distribute the rest in proportion to
// remaining water depth (Van Rijn 2013, extended from section to pool).
// Identical cell areas. An exact spill comparison avoids transferring
// across nested basins or the epsilon gradients used for routing.
export function bottomsets(nx, ny, area, place) {
  const n = nx*ny, queue = new Int32Array(n), seen = new Uint8Array(n);
  const depth = new Float64Array(n), lateral = new Float64Array(n);
  function settle(lake, stage, ceiling, h, deposit) {
    lateral.fill(0);
    seen.fill(0);
    for (let i=0;i<n;i++) if (lake[i]) depth[i]=Math.max(0,ceiling[i]-h[i]);
    for (let k=0;k<n;k++) {
      if (!lake[k] || seen[k] || !deposit[k]) continue;
      let size=1, total=0, space=0;
      seen[k]=1; queue[0]=k;
      for (let j=0;j<size;j++) {
        const i=queue[j], x=i%nx;
        total+=deposit[i]; space+=depth[i];
        for(let y=i-nx;y<=i+nx;y+=nx) for(let d=-1;d<=1;d++){
          const b=y+d;
          if(x+d<0 || x+d>=nx || b<0 || b>=n || seen[b] ||
             !lake[b] || stage[b]!==stage[k] || !depth[b]) continue;
          seen[b]=1; queue[size++]=b;
        }
      }
      if(size===1 || !space) continue;
      const patch=queue.subarray(0,size);
      for(const i of patch) lateral[i]=-deposit[i]*area;
      if(place) place(patch,total,depth,h,deposit);
      else {
        const proximal=1-bottomsetShare;
        const fraction=bottomsetShare*total/(space-proximal*total);
        for(const i of patch) {
          const delta=proximal*deposit[i];
          deposit[i]=delta+fraction*(depth[i]-delta);
        }
      }
      for(const i of patch) lateral[i]+=deposit[i]*area;
    }
  }
  return {settle,lateral};
}
