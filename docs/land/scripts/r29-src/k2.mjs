import{run,show}from'./k.mjs';
const b=(n,o)=>{const t=Date.now(),R=run(o);show(n,R);console.log('   ',R.C.map((c,k)=>R.n[k].filter(v=>v>0).length).join(' '),((Date.now()-t)/1000).toFixed(1)+'s');return R};
b('cs9.66 exit.2',{cs:9.66,exit:.2,iters:200});
b('cs9.66 exit.05',{cs:9.66,iters:200});
