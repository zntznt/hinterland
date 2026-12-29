// Compare routes on their common dry reach. An identical path truncated
// by the advancing sea (or extended by retreat) is a mouth migration.
// Keep separate counts for land/sea transitions at the source itself.
export function routeDelta(a,b){
  if(a.N!==b.N||a.nx!==b.nx||a.count!==a.N||b.count!==b.N)throw Error('Incomplete or incompatible routes');
  const shared=new Uint8Array(a.N),left=new Int32Array(a.N),right=new Int32Array(a.N);
  for(const i of b.order)right[i]=b.down[i]===i?i:right[b.down[i]];
  let count=0,cell=-1,mouth=0,shore=0,raw=0,kind=0;
  for(const i of a.order){
    const j=a.down[i];
    left[i]=j===i?i:left[j];
    shared[i]=a.wet[i]||b.wet[i]||(j===b.down[i]&&j!==i&&shared[j]);
    raw+=left[i]!==right[i];
    if(a.wet[i]!==b.wet[i]){shore++;continue}
    // The same terminal can change from a land boundary to sea.
    const changed=a.wet[left[i]]!==b.wet[right[i]];
    kind+=changed&&left[i]===right[i];
    if(left[i]===right[i]&&!changed)continue;
    if(shared[i]&&!changed)mouth++;
    else {if(!count)cell=i;count++}
  }
  return {count,cell,from:left[cell],to:right[cell],mouth,shore,raw,kind};
}
