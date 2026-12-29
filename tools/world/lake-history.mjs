// Audit archived checkpoints without advancing the solver. Group connected
// standing water by its reconstructed escape surface (rounded to millimetres).
import fs from 'node:fs';
import assert from 'node:assert/strict';
const {frames,nx,ny,site,dx,dt}=JSON.parse(fs.readFileSync(process.argv[2]));
const N=nx*ny,area=dx*dx;
let last;
for(const f of frames){
  const {h,depth,wet,placed,down}=f;
  const owner=new Int32Array(N).fill(-1),exit=new Int32Array(N).fill(-1);
  const groups=[];
  let changed=0,wetGain=0,wetLoss=0,total=0;
  assert.ok(!last||f.t>last.t);
  for(let i=0;i<N;i++){
    assert.ok(depth[i]>=0&&(!wet[i]||!depth[i])&&Number.isFinite(h[i]+placed[i]));
    if(last){
      assert.ok(placed[i]>=last.placed[i]);
      if(depth[i]>0&&!last.depth[i])wetGain++;
      if(depth[i]===0&&last.depth[i]>0)wetLoss++;
    }
    if(exit[i]<0){
      const path=[];
      let j=i;
      while(exit[j]<0&&j!==down[j]){
        assert.ok(path.length<N&&down[j]>=0&&down[j]<N);
        path.push(j);j=down[j];
      }
      if(exit[j]<0)exit[j]=j;
      for(const k of path)exit[k]=exit[j];
    }
    if(last&&exit[i]!==last.exit[i])changed++;
    if(!depth[i]||owner[i]>=0)continue;
    const id=groups.length,level=h[i]+depth[i],cells=[i];
    owner[i]=id;
    let sum=0;
    for(let k=0;k<cells.length;k++){
      const j=cells[k],x=j%nx,y=Math.floor(j/nx);
      sum+=depth[j];
      for(let b=Math.max(0,y-1);b<=Math.min(ny-1,y+1);b++)
        for(let a=Math.max(0,x-1);a<=Math.min(nx-1,x+1);a++){
          const p=b*nx+a;
          if(owner[p]<0&&depth[p]>0&&Math.abs(h[p]+depth[p]-level)<.003){
            owner[p]=id;cells.push(p);
          }
        }
    }
    total+=sum;
    groups.push({areaKm2:cells.length*area/1e6,capacityKm3:sum*area/1e9,level});
  }
  const from=groups.map(()=>new Set()),to=last?.groups.map(()=>new Set())||[];
  if(last)for(let i=0;i<N;i++)if(last.owner[i]>=0&&owner[i]>=0){
    from[owner[i]].add(last.owner[i]);to[last.owner[i]].add(owner[i]);
  }
  assert.equal(exit[site],f.exit);
  console.log(JSON.stringify({t:f.t,years:f.t*dt,groups:groups.length,capacityKm3:total*area/1e9,
    focus:groups[owner[site]],bed:h[site],gross:placed[site],exit:f.exit,changed,wetGain,wetLoss,
    splitCandidates:to.filter(a=>a.size>1).length,mergeCandidates:from.filter(a=>a.size>1).length}));
  last={owner,exit,groups,placed,depth,t:f.t};
}
