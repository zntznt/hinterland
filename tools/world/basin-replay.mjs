// Isolate seed 548's first solve. Alter exactly the quantities named.
// Inputs from capture-basin, reference from regional --batch on the same host.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {makeLem} from '../../src/world/lem.mjs';
import {makeGrid,channelDepth,landward,doors} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
import {stream,bumps} from '../../src/world/rng.mjs';
const dx=3020, dir=process.argv[2]||'fleet-results';
const load=name=>JSON.parse(fs.readFileSync(dir+'/'+name+'.json'));
const ref=load('regional-548'), frames=[];
const base=load('basin-0'),ext=load('basin-10');
function replay(src,mode='live'){
  const {east,h:initial,dt,rise,rock,runoff,open,gate,A,Q,P}=structuredClone(src);
  const g=makeGrid(dx,30000,0,{east}),{nx,ny,N,keys,far}=g;
  const site=34*nx+160;
  const id=i=>keys?.[i]??i;
  const S=past(stream(548,'setting'),bumps(548));
  const inland=g.X.map((x,i)=>S.inland(x,g.Y[i]));
  const fields={rise,rock,runoff,open,gate,A,Q,P};
  for(let i=0;i<N;i++){
    const k=id(i);
    if(k>=0)assert.equal(initial[i],base.h[k]);
    if(mode==='no imports')A[i]=Q[i]=P[i]=0;
    if(mode==='no sediment')P[i]=0;
    if(mode==='old runoff'&&k>=0)runoff[i]=base.runoff[k];
    if(mode==='old imports')for(const q of ['A','P','Q'])fields[q][i]=k>=0?base[q][k]:0;
    if(mode==='old exits')for(const q of ['open','gate'])fields[q][i]=k>=0?base[q][k]:0;
  }
  if(mode==='normal'||mode==='live'){
    const inner=landward(g,inland,mode==='normal'), candidates=doors(g,initial,gate);
    for(let i=0;i<N;i++){
      if(gate[i])continue;
      const active=Number(candidates[i]&&!inner[i]&&!A[i]);
      if(mode==='live')assert.equal(open[i],active,'rim '+i);
      else open[i]=active;
    }
  }
  if(mode==='toggle 169')open[169]=1-open[169];
  const lem=makeLem({nx,ny,dx,keys,far,gate,bed:channelDepth,inflow:{A,Q,P},movingSills:true,forwardOnly:true,projectedWet:true});
  const h=Float64Array.from(initial);
  let river;
  lem.step(h,dt,{rise,rock,runoff,open,epoch:1,nonlinear:'newton',beforeSlides:()=>river=h.slice()});
  const {down,wet,fill}=lem;
  assert.equal(lem.count,N);
  const path=[site],catchment=new Uint8Array(N);
  while(down[path.at(-1)]!==path.at(-1)){
    path.push(down[path.at(-1)]);assert.ok(path.length<=N);
  }
  catchment[site]=1;
  let local=0,imports=0,mud=0,n=0;
  for(let k=0;k<N;k++){
    const i=lem.order[k];
    if(catchment[down[i]])catchment[i]=1;
    if(catchment[i]){n++;local+=runoff[i]*dx*dx;imports+=Q[i];mud+=P[i];}
  }
  assert.ok(Math.abs(local+imports-lem.Q[site])<1e-5*lem.Q[site]);
  const end=path.at(-1);
  const result={east,mode,dt,site,initial:initial[site],rise:rise[site],fill:fill[site],lake:lem.lake[site],
    height:river[site],Q:lem.Q[site],local,imports,mud,n,exit:id(end),endHeight:initial[end],marine:wet[end],
    open169:open[169],gate169:gate[169],inlet169:A[169],h169:initial[169],balance:lem.balance(site,rise,dt)};
  if(mode==='live'){

    const j=15*nx+Math.min(nx-16,169);
    result.inland=inland[169];result.inner=inland[169]-inland[j];
    let low=169;
    for(let x=154;x<=184;x++){
      const i=x<nx?x:(x-nx+1)*nx+nx-1;
      if(initial[i]<initial[low])low=i;
    }
    result.low=id(low);result.lowHeight=initial[low];
    if(east===0||east===10){
      const f=ref.frames.find(a=>a.name===(east?'east 30.2':'control'));
      for(let i=0;i<N;i++){
        assert.ok(Math.abs(f.river[i]-river[i])<1e-4,'river '+i+' '+f.river[i]+' '+river[i]);
        assert.ok(Math.abs(f.Q[i]-lem.Q[i])<1e-4,'Q '+i);
        assert.equal(f.wet[i],wet[i]);
      }
      assert.equal(f.outlet[site],id(end));
      frames.push({...f,site,initial,path,fill:[...fill],catchment:[...catchment],down:[...down]});
    }
  }
  console.log(JSON.stringify(result));
}
for(let e=0;e<=10;e++){
  const src=load('basin-'+e);
  replay(src);replay(src,'normal');
}
for(const s of [base,ext])for(const m of ['toggle 169','no imports','no sediment'])replay(s,m);
for(const m of ['old runoff','old imports','old exits'])replay(ext,m);
const [a,b]=frames;
let split=0;
while(split<Math.min(a.path.length,b.path.length)){
  const p=a.path[split],q=b.path[split];
  if(p%a.nx!==q%b.nx||Math.floor(p/a.nx)!==Math.floor(q/b.nx))break;
  split++;
}
console.error('last shared cell',a.path[split-1],'successors',a.path[split],b.path[split], 'paths',a.path.length,b.path.length);
fs.writeFileSync('basin-map.json',JSON.stringify({dx,frames,split}));
// Embed the matched data for offline viewing, keeping the renderer in source.
const template=fs.readFileSync(new URL('./basin-map/basin.html',import.meta.url),'utf8');
const data=JSON.stringify({dx,frames,split}).replaceAll('<','\\u003c');
fs.writeFileSync('basin-map.html',template.replace('</script>',()=> 'window.render('+data+');\n</script>'));
