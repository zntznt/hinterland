import assert from 'node:assert/strict';
import {tags,split,columnStore,provenance} from '../../src/world/provenance.mjs';
import {spreadLake} from '../../src/world/lake-spread.mjs';
const vec=()=>new Float64Array(tags.length);
const sum=v=>v.reduce((a,b)=>a+b,0);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const get=(v,k)=>v[tags.indexOf(k)];
const rock=(i,z)=>({key:z<1?'granite':'shale'});
const stock=columnStore([[0,[['inherited',1],['lava',.5]]]],1,rock);
const a=vec();stock.erode(0,3.5,a);
close(get(a,'inherited'),1);
close(get(a,'lavaCoarse'),.25);
close(get(a,'graniteFine'),.25);
close(get(a,'shaleFine'),.9);
stock.deposit(0,a);
const b=vec();b[0]=3;stock.deposit(0,b);
const recycled=vec();stock.erode(0,4.75,recycled);
close(recycled[0],3);close(get(recycled,'shaleFine'),.45);
close(sum(stock.supplied),3.5);
close(sum(stock.retained()),1.75);
for(const kept of [0,1,3,3.5]){
  const v=a.slice(),out=vec();
  split(v,kept,4,out);
  close(sum(out),kept);
  for(let k=0;k<tags.length;k++){
    close(v[k]+out[k],a[k]);assert.ok(v[k]>=0&&out[k]>=0);
  }
  if(kept===1)close(get(out,'graniteCoarse')/get(out,'graniteFine'),12);
}
// Two independent deposits mix through one lake, then the newly covered
// cell is stripped into a terminal. Its neighbour's provenance must follow.
const columns=Array.from({length:3},()=>[0,[]]);
const p=provenance({columns,area:1,rock,imports:[0,2,0],sill:1});
const grid={G:0,nx:3,ny:1,N:3,order:[0,1,2],A:[1,1,1],wet:[1,0,0],lake:[0,1,1],down:[0,0,0]};
function run(flux,load,slide=0,passes=0){
  grid.balance=i=>({incoming:flux[i][0],stored:flux[i][1],outgoing:flux[i][0]-flux[i][1]});
  p.route(grid,[],1);
  const h=[0,0,0];
  const mixed=spreadLake(grid,[0,0,0],[0,10,10],load,h,passes,p.mixing);
  const before=h.slice();before[2]+=slide;
  p.finish(grid,mixed.load,before,h);
  return p.report();
}
const first=run([[0,0],[2,2],[0,0]],[0,2,0],0,1);
close(first.held[0],2);
grid.lake[2]=0;
const second=run([[1,0],[2,2],[0,-1]],[0,2,0],.5);
close(second.marine[0],1/6);
close(sum(second.waiting),.5);
const third=run([[.5,0],[2,2],[0,0]],[0,2,0]);
close(sum(third.waiting),0);close(sum(third.marine),1.5);
close(sum(third.supplied),6+1.5-1/6);
console.log('Source contacts, recycling, selective trapping, lake redistribution, slides and closure passed.');
// One unit of local incision is balanced by one unit of settling, so
// net height alone would miss both turnover and a change in composition.
const q=provenance({columns:columns.slice(0,2),area:1,rock,imports:[0,1],sill:1});
const link={G:1,order:[0,1],A:[2,1],wet:[1,0],lake:[0,0],down:[0,0],
  balance:()=>({incoming:1,stored:0,outgoing:1})};
q.route(link,[],1);
q.finish(link,[0,0],[0,0],[0,0]);
const r=q.report();
close(r.marine[0],.5);close(get(r.marine,'graniteFine'),.125);
close(r.held[0],.5);close(sum(r.held),1);
close(sum(r.supplied),2);
console.log('Zero net bed change still tracks gross turnover.');
import {makeLem} from '../../src/world/lem.mjs';
const lem=makeLem({nx:3,ny:3,dx:100,G:.75});
assert.equal(lem.fork().G,.75);
assert.throws(()=>q.route({...link,G:undefined},[],1),/coefficient/);
// A four-pass lake transfer must preserve a mix of imported and local grains.
const four=provenance({columns:[...columns,[0,[]]],area:1,rock,imports:[2,0,0,0],sill:1});
const routes={G:0,nx:4,ny:1,N:4,A:[1,1,1,1],order:[3,2,1,0],down:[1,2,3,3],
  wet:[0,0,0,1],lake:[0,1,1,0]};
routes.balance=i=>({incoming:[2,3,0,0][i],stored:[-1,3,0,0][i],outgoing:[3,0,0,0][i]});
four.route(routes,[],1);
const heights=[0,0,0,0];
const transfers=spreadLake(routes,heights.slice(),[0,5,5,0],[0,3,0,0],heights,4,four.mixing);
four.finish(routes,transfers.load,heights,heights);
close(sum(four.report().held),3);
