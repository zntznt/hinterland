import{run,show}from'./k.mjs';
const b=(n,o)=>{const t=Date.now(),R=run(o);show(n,R);console.log('   ',R.C.map((c,k)=>R.n[k].filter(v=>v>0).length).join(' '),R.C.map((c,k)=>Math.round(R.n[k].reduce((a,b)=>a+b,0)/1000)).join(' '),((Date.now()-t)/1000).toFixed(1)+'s');return R};
b('cs12 ',{cs:12.08,exit:.3,iters:150});
b('cs9.66',{cs:9.66,exit:.3,iters:150});
