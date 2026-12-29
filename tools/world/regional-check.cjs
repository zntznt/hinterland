// Checks regional.html's data logic with a small hand-made fixture (test only, never shown in the page).
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'regional.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const stub=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'0':k===Symbol.iterator?undefined:k in t&&k!=='name'?t[k]:t[k]=stub(),set:(t,k,v)=>(t[k]=v,true),apply:()=>stub(),construct:()=>stub()});
const ctx=vm.createContext({document:stub(),addEventListener(){},ResizeObserver:class{observe(){}},Option:class{},console,matchMedia:stub(),requestAnimationFrame(){}});
vm.runInContext(src+';globalThis.api={validate,prepare,fmt,quant,setD:d=>D=d,cell,S}',ctx);
const {validate,prepare,fmt,setD,cell,S}=ctx.api;

const dx=30200;                                   // control: 16 x 10 cells, exactly the sheet
const frame=(name,nx,ny,cx,cy)=>{const f={name,nx,ny,x0:-cx*dx,y0:-cy*dx,h:[],run:[],Q:[],wet:[],outlet:[],river:[]};
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const X=x-cx,Y=y-cy,wet=X===15?1:0;
    f.h.push(100+X*10+Y);f.river.push(99+X*10+Y);f.run.push(.5+X/100);f.Q.push(1e9*(X+20));f.wet.push(wet);f.outlet.push(wet?900+Y:Y<5?1:2)}
  return f};
const make=()=>({seed:1,dx,frames:[frame('control',16,10,0,0),frame('wide',22,15,2,3)]});

const d=make(),e=d.frames[1],J=(x,y)=>(y+3)*22+x+2;
e.h[J(0,0)]+=8; e.outlet[J(0,0)]=77; e.wet[J(4,4)]=1; e.wet[J(15,9)]=0;
validate(d);prepare(d);const m=d.cmp[1];
assert.equal(e.ox,2);assert.equal(e.oy,3);assert.equal(m.J(17),J(1,1));
assert.deepEqual([...e.cols],[2,18]);assert.deepEqual([...e.rows],[3,13]);
assert.equal(m.h[0],8);assert.equal(m.h.reduce((a,b)=>a+Math.abs(b)),8,'only the edited cell differs');
assert.ok(m.infl[0]>0);assert.equal(m.infl[1],0);
assert.equal(m.cat[0],1);assert.equal(m.cat[4*16+4],2);assert.equal(m.cat[9*16+15],3);assert.equal(m.cat[15],4);assert.equal(m.cat[1],0);
assert.ok(Math.abs(m.rms.h-8/Math.sqrt(160))<1e-9);assert.equal(m.max.h,8);
assert.equal(m.dist(0),.5*dx/1000);
assert.equal(d.frames[0].basins.get(1).n,75);assert.equal(d.frames[0].basins.get(1).in,75);
assert.ok(e.basins.get(1).in<e.basins.get(1).n);assert.notEqual(d.colour.get(1),d.colour.get(2));
setD(d);S.k=1;const c=cell({x:dx*1.5,y:dx*1.5});assert.equal(c.a,17);assert.equal(c.b,J(1,1));assert.equal(cell({x:-dx,y:5}).a,-1);
assert.equal(fmt(-1.5e9),'−1.50×10⁹');assert.equal(fmt(0),'0');

const rejects=(change,re)=>{const x=make();change(x);assert.throws(()=>validate(x),re)};
rejects(x=>x.frames[1].x0+=100,/whole multiples/);
rejects(x=>x.frames[0].h.pop(),/nx × ny/);
rejects(x=>x.frames[1].Q[3]=null,/finite/);
rejects(x=>x.frames[0].wet[2]=2,/0 or 1/);
rejects(x=>x.frames[1].x0+=3*dx,/contain/);
rejects(x=>x.frames.pop(),/at least one/);
const same=make();validate(same);prepare(same);assert.equal(same.lim.h,0);assert.equal(same.cmp[1].outletChg,0);
console.log('ok');
