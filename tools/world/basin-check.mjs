// Verify the critical passes by connectivity below and at their elevations.
// This check does not use the priority flood, gradients or the solve.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir=process.argv[2]||'fleet-results';
const rows=fs.readFileSync(process.argv[3]||'trace.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse);
function get(e,mode='live'){
  const values=rows.filter(r=>r.east===e&&r.mode===mode);
  assert.equal(values.length,1);
  return values[0];
}
function escape(d,start,limit,blocked=-1){
  const nx=180+d.east,N=d.h.length,seen=new Uint8Array(N),stack=[start];
  seen[start]=1;
  while(stack.length){
    const i=stack.pop();
    if(d.open[i]||(d.gate[i]&&d.h[i]<=0))return true;
    for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
      const j=i+y*nx+x;
      if(i%nx+x<0||i%nx+x>=nx||j<0||j>=N||seen[j]||j===blocked||d.h[j]>limit)continue;
      stack.push(j);seen[j]=1;
    }
  }
  return false;
}
for(let east=0;east<=10;east++){
  const d=JSON.parse(fs.readFileSync(dir+'/basin-'+east+'.json'));
  const r=get(east),normal=get(east,'normal');
  assert.equal(r.initial,get(0).initial);assert.equal(r.rise,get(0).rise);
  assert.equal(r.low,169);assert.equal(r.gate169,0);assert.equal(r.inlet169,0);
  assert.equal(r.open169,Number(east>0));assert.equal(r.exit,east?169:1139);
  assert.equal(normal.exit,169);assert.equal(normal.open169,1);
  assert.ok(r.lake&&normal.lake);
  for(const a of [r,normal]){
    assert.ok(Math.abs(a.initial+a.rise+a.balance.stored/3020**2-a.height)<1e-6);
    assert.ok(Math.abs(a.Q-a.local-a.imports)<1e-4);
  }
  // The actual pass is a sample height. Ignore sub-millimetre tie breaking.
  let pass=r.site;
  for(let i=0;i<d.h.length;i++)if(Math.abs(d.h[i]-r.fill)<Math.abs(d.h[pass]-r.fill))pass=i;
  const z=d.h[pass];
  assert.ok(Math.abs(z-r.fill)<1e-3&&z>0);
  assert.ok(escape(d,r.site,z));
  assert.ok(!escape(d,r.site,z-1e-6));
  assert.ok(!escape(d,r.site,z,pass));
  const nx=180+east;
  console.log(JSON.stringify({east,pass,x:pass%nx,y:Math.floor(pass/nx),height:z,onEast:pass%nx===nx-1}));
}
for(const east of [0,10]){
  for(const mode of ['no imports','no sediment']){
    assert.equal(get(east,mode).exit,get(east).exit);
    assert.ok(Math.abs(get(east,mode).height-get(east).height)<1e-5);
  }
  assert.equal(get(east,'toggle 169').exit,get(10-east).exit);
}
assert.equal(get(10,'old exits').exit,1139);
assert.equal(get(10,'old runoff').exit,169);
assert.equal(get(10,'old imports').exit,169);
assert.equal(get(0,'normal').height,get(1,'normal').height);
