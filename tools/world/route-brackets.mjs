// A trial solve owns a fork. Its down array describes its START surface.
// Compare both half intervals independently to catch A -> B -> A.
export function bracketRoutes(initial,advance,observe,assess,{depth,threshold,tolerance,compare=delta}){
  if(!Number.isInteger(depth)||depth<0||!Number.isInteger(threshold)||threshold<1||
     !Number.isFinite(tolerance)||tolerance<=0)throw RangeError('Invalid route control');
  let steps=0,trials=0,rejected=0,unresolved=0,below=0;
  const brackets=[];
  function trial(s,t){trials++;return advance(s,t)}
  function visit(s,start,t,span,d,whole){
    whole??=trial(s,span);
    const mid=trial(s,span/2),end=trial(mid,span/2);
    const a=observe(mid),b=observe(end);
    const left=compare(start,a),right=compare(a,b),error=assess(whole,end);
    if(!Number.isFinite(error)||error<0)throw Error('Invalid trial error');
    if(d<depth&&(error>tolerance||Math.max(left.count,right.count)>=threshold)){
      rejected++;
      const x=visit(s,start,t,span/2,d+1,mid);
      return visit(x.state,x.exit,t+span/2,span/2,d+1);
    }
    unresolved+=error>tolerance;
    for(const [lo,event] of [[t,left],[t+span/2,right]]){
      if(event.count>=threshold)brackets.push({lo,hi:lo+span/2,...event});
      else below+=event.count;
    }
    steps+=2;
    return {state:end,exit:b};
  }
  const {state}=visit(initial,observe(initial),0,1,0);
  return {state,steps,trials,rejected,unresolved,below,brackets};
}
function delta(a,b){
  if(a.length!==b.length)throw Error('Grid mismatch');
  let count=0,cell=-1;
  for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
    if(!count)cell=i;
    count++;
  }
  return {count,cell,from:a[cell],to:b[cell]};
}
