// Diagnostic replay of event thicknesses in the generator's original
// uncompacted coordinates. Preserve the original coalesced transfer order,
// but retain individual deposition times within each run.
function replay(events,start,end,stack=[]){
  const levels=[];
  let z=stack.reduce((sum,p)=>sum+p.h,0),time=start,run;
  for(const [t,kind,h] of events){
    if(!(time<=t&&t<=end&&h>0&&Number.isFinite(h)))throw RangeError('Invalid sediment history');
    time=t;
    if(kind==='cut'){
      let left=h;
      while(left>0&&stack.length){
        const p=stack.at(-1),cut=Math.min(left,p.h);
        p.h-=cut;left-=cut;
        if(!p.h)stack.pop();
      }
      z-=h;
    }else{
      if(!['lava','lake','marine','river'].includes(kind))throw RangeError('Unknown process');
      run=stack.at(-1)?.kind===kind?stack.at(-1).run:{};
      run.last=t;
      stack.push({kind,t,h,base:z,run,index:levels.length,levels,scale:1});
      z+=h;
    }
    levels.push({t,z});
  }
  levels.push({t:end,z});
  return stack;
}
function cap(stack){
  let h=0;
  for(let k=stack.length-1;k>=0&&stack[k].kind!=='lava';k--)h+=stack[k].h;
  return h;
}
function check(actual,expected){
  if(!(Math.abs(actual-expected)<1e-6))throw Error('Mismatched sediment thickness '+actual+' vs '+expected);
}
export function parcels({sources,fine,clock,year,before,after},spacing=1,chronological=false){
  if(!(Number.isFinite(spacing)&&spacing>0))throw RangeError('Invalid slice size');
  const total=sources.reduce((s,r)=>s+r.weight,0),stack=[];
  for(const source of sources){
    if(!(source.weight>0&&Number.isFinite(source.weight)))throw RangeError('Invalid transfer weight');
    const parts=replay(source.events,0,clock);
    check(cap(parts),source.cap);
    for(const p of parts){
      p.scale=source.weight/total;
      p.h*=p.scale;
      stack.push(p);
    }
  }
  if(chronological)stack.sort((a,b)=>a.t-b.t);
  else stack.sort((a,b)=>a.run.last-b.run.last);
  check(cap(stack),before.cap);
  let z=0;
  for(const p of stack){p.transferBase=z;z+=p.h;}
  const transferTop=z;
  const later=fine.map(([t,k,h])=>({t,z:z+=k==='cut'?-h:h}));
  later.push({t:clock+year,z});
  replay(fine,clock,clock+year,stack);
  check(cap(stack),after.cap);
  const slices=[];
  for(const p of stack.reverse()){
    if(p.kind==='lava')break;
    // Subdivide in the original source coordinate, even if its weight
    // is tiny. A partly eroded packet retains its basal portion.
    const n=Math.max(1,Math.ceil(p.h/p.scale/spacing)),h=p.h/n;
    for(let j=n-1;j>=0;j--){
      const offset=(j+.5)*h;
      let peak=0,dose=0;
      function accumulate(depth,years){
        depth=Math.max(0,depth);
        peak=Math.max(peak,depth);
        dose+=years*depth/(1000+depth);
      }
      for(let k=p.index;k<p.levels.length-1;k++){
        const {t,z}=p.levels[k];
        accumulate(z-p.base-offset/p.scale,p.levels[k+1].t-t);
      }
      if(p.transferBase!==undefined){
        let time=clock,top=transferTop;
        const base=p.transferBase+offset;
        for(const e of later){accumulate(top-base,e.t-time);top=e.z;time=e.t;}
      }
      slices.push({kind:p.kind,h,age:clock+year-p.t,peak,dose});
    }
  }
  check(slices.reduce((s,p)=>s+p.h,0),after.cap);
  return slices;
}

// Endmembers after Sclater & Christie. Cementation is a test of
// burial-weighted residence time, not a calibrated reaction model.
export function compact(slices,{mud,bondYears=10e6}){
  if(!(mud>=0&&mud<=1&&bondYears>0))throw RangeError('Invalid material');
  const initial=.49+.14*mud,k=.00027+.00024*mud;
  let original=0,height=0,solid=0;
  const beds=slices.map(({h,peak,dose,...p})=>{
    if(!(h>0&&peak>=0&&dose>=0&&Number.isFinite(h+peak+dose)))throw RangeError('Invalid parcel');
    const phi=initial*Math.exp(-k*peak),bond=-Math.expm1(-dose/bondYears);
    const grains=h*(1-initial),thickness=grains/(1-phi),depth=height;
    original+=h;solid+=grains;height+=thickness;
    return {...p,depth,thickness,phi,bond,peak,dose};
  });
  return {original,height,solid,expelled:original-height,beds};
}

// Hold the measured opening datum fixed. Compacted thickness changes
// contact depths, without imposing a second subsidence on the full DEM.
export function burialProfile(column,origin,m,mud){
  const {floor}=m;
  if(!(mud>=0&&mud<=1&&column.height>=origin-floor&&origin>floor))
    throw RangeError('Outside compacted section');
  const layers=[];
  let sum=(m.top-origin)*(1-m.porosity);
  for(const b of column.beds){
    if(b.depth>=origin-floor)break;
    const fraction=1-b.phi;
    const strength=1-(1-b.bond)*b.phi/(.49+.14*mud);
    const blend=(a,c)=>a+(c-a)*strength;
    layers.push({depth:b.depth,critical:blend(m.looseCritical,m.critical),
      bedRate:blend(m.looseRate,m.bedRate),bankRate:blend(m.looseBankRate,m.bankRate),
      sum,fraction});
    sum+=b.thickness*fraction;
  }
  function solids(z){
    const depth=origin-z;
    let lo=0,hi=layers.length;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(layers[mid].depth<=depth)lo=mid;else hi=mid;
    }
    const l=layers[lo];
    return l.sum+(depth-l.depth)*l.fraction;
  }
  return {layers,solids,origin,floor};
}
