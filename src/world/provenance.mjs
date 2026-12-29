// Passive diagnostic. Units are the river solver's equivalent m³, not
// dry mass. The grain splits are sensitivity inputs, not a rock assay.
export const fineShare={granite:.25,gneiss:.4,slate:.6,quartzite:.1,greenstone:.5,
  lava:.5,limestone:.5,sandstone:.15,shale:.9,youngSand:.2,clay:.95};
const keys=Object.keys(fineShare);
export const tags=['external','inherited',...keys.flatMap(k=>[k+'Fine',k+'Coarse'])];
const K=tags.length;
const vector=()=>new Float64Array(K);
const sum=v=>v.reduce((s,x)=>s+x,0);
function add(a,b){for(let k=0;k<K;k++)a[k]+=b[k];}
function source(v,key,volume){
  if(key==='inherited'){v[1]+=volume;return}
  const k=keys.indexOf(key);
  if(k<0)throw Error('Unknown source '+key);
  const fine=volume*fineShare[key];
  v[2+2*k]+=fine;v[3+2*k]+=volume-fine;
}

// Mobile layers are consumed from the top. Do not add recycled material
// to the primary source ledger twice. Initial runs are top first.
export function columnStore(columns,area,rock,spacing=.25){
  if(!(area>0&&spacing>0))throw RangeError('Invalid resolution');
  const cells=columns.map(([gone,runs])=>({gone,stack:[],runs:runs.map(([k,h])=>[k,h*area]).reverse()}));
  const supplied=vector();
  function deposit(i,v){
    const a=[];
    for(let k=0;k<K;k++)if(v[k]>0)a.push(k,v[k]);
    if(a.length)cells[i].stack.push(a);
  }
  function erode(i,volume,v){
    const c=cells[i];
    while(volume>0&&c.stack.length){
      const a=c.stack.at(-1);
      let size=0;
      for(let j=1;j<a.length;j+=2)size+=a[j];
      const f=Math.min(1,volume/size);
      for(let j=1;j<a.length;j+=2){
        const x=a[j]*f;v[a[j-1]]+=x;a[j]-=x;
      }
      if(f===1)c.stack.pop();
      volume-=Math.min(volume,size);
    }
    function fresh(key,x){source(v,key,x);source(supplied,key,x);}
    while(volume>0&&c.runs.length){
      const r=c.runs.at(-1),x=Math.min(r[1],volume);
      fresh(r[0],x);
      volume-=x;r[1]-=x;
      if(!r[1])c.runs.pop();
    }
    if(volume>0){
      const n=Math.ceil(volume/(area*spacing)),dz=volume/area/n;
      for(let j=0;j<n;j++)fresh(rock(i,c.gone+(j+.5)*dz).key,volume/n);
      c.gone+=volume/area;
    }
  }
  function retained(){
    const v=vector();
    for(const c of cells)for(const a of c.stack)
      for(let j=1;j<a.length;j+=2)v[a[j-1]]+=a[j];
    return v;
  }
  return {deposit,erode,retained,supplied};
}

// Preserve the solver's total trapped amount. Give coarse particles a
// specified preference in lakes only. Unclassified material and fines
// have equal weights. Saturated fractions are redistributed exactly.
export function split(v,kept,ratio,out){
  const total=sum(v);
  let coarse=0;
  for(let k=3;k<K;k+=2)coarse+=v[k];
  const f=kept/(total+(ratio-1)*coarse);
  const fast=Math.min(1,ratio*f);
  const slow=fast<1?f:Math.min(1,(kept-coarse)/(total-coarse||1));
  for(let k=0;k<K;k++){
    const x=v[k]*(k>=3&&k%2?fast:slow);
    out[k]=x;v[k]-=x;
  }
}

export function provenance({columns,area,rock,imports,sill,ratio=1,spacing}){
  if(!(ratio>=1&&Number.isFinite(ratio)))throw RangeError('Invalid preference');
  const n=columns.length,rows=()=>Array.from({length:n},vector);
  const stock=columnStore(columns,area,rock,spacing);
  const flowing=rows(),trapped=rows(),concentration=rows(),pending=rows();
  const marine=vector(),edge=vector(),crossing=vector(),lake=vector(),river=vector();
  let maxError=0,slides=0;
  function check(a,b){
    const d=Math.abs(a-b);
    if(!(d<=.01+1e-8*Math.max(Math.abs(a),Math.abs(b))))throw Error('Tracer mismatch '+a+' vs '+b);
    maxError=Math.max(maxError,d);
  }
  function route(l,rise,years){
    if(!(Number.isFinite(l.G)&&l.G>=0))throw Error("Missing settling coefficient");
    for(let i=0;i<n;i++){
      const v=flowing[i];
      v.set(pending[i]);pending[i].fill(0);
      const x=imports[i]*years;
      stock.supplied[0]+=x;v[0]+=x;
      trapped[i].fill(0);
    }
    for(let j=n-1;j>=0;j--){
      const i=l.order[j],b=l.down[i],v=flowing[i];
      const {incoming,outgoing,stored}=l.balance(i,rise,years);
      check(sum(v),incoming);
      if(b===i){add(l.wet[i]?marine:edge,v);continue}
      // Invert the nonlinear solver's gross settling term, including
      // contemporaneous incision. Lakes have no river incision.
      const kept=l.lake[i]?stored:Math.max(0,l.G*outgoing*area/l.A[i]);
      const cut=kept-stored;
      if(cut<0)check(cut,0);
      if(cut>0)stock.erode(i,cut,v);
      if(kept>0){
        const actual=Math.min(kept,sum(v));
        check(actual,kept);
        if(actual>0)split(v,actual,l.lake[i]?ratio:1,trapped[i]);
        if(!l.lake[i]){stock.deposit(i,trapped[i]);add(river,trapped[i]);}
      }
      check(sum(v),outgoing);
      if(i===sill)add(crossing,v);
      add(flowing[b],v);
    }
  }
  // Synchronous exchange uses donor concentrations frozen at pass start.
  const mixing={
    begin(active,load){
      for(const i of active){
        const c=concentration[i],v=trapped[i];
        if(load[i]>0)for(let k=0;k<K;k++)c[k]=v[k]/load[i];
      }
    },
    transfer(i,j,h){
      if(h<0){[i,j]=[j,i];h=-h;}
      const a=trapped[i],b=trapped[j],c=concentration[i];
      for(let k=0;k<K;k++){const x=h*c[k];a[k]-=x;b[k]+=x;}
    }
  };
  function finish(l,load,before,after){
    for(let i=0;i<n;i++){
      if(l.lake[i]){
        check(sum(trapped[i]),load[i]*area);
        stock.deposit(i,trapped[i]);add(lake,trapped[i]);
      }else if(before[i]>after[i]){
        const x=(before[i]-after[i])*area;
        stock.erode(i,x,pending[l.down[i]]);slides+=x;
      }
    }
  }
  function report(){
    const held=stock.retained(),waiting=vector(),residual=vector();
    for(const v of pending)add(waiting,v);
    const {supplied}=stock;
    for(let k=0;k<K;k++){
      const accounted=held[k]+waiting[k]+marine[k]+edge[k];
      residual[k]=supplied[k]-accounted;
      check(supplied[k],accounted);
    }
    return {tags,supplied,held,waiting,marine,edge,river,lake,crossing,residual,slides,maxError};
  }
  return {route,mixing,finish,report};
}
