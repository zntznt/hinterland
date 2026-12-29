import{run,show}from'./s.mjs';
export const b=(n,o)=>{const t=Date.now(),R=run(o);show(n,R);console.log('   ',R.C.map((c,k)=>R.n[k].filter(v=>v>0).length).join(' '),((Date.now()-t)/1000).toFixed(1)+'s');return R};
const a=process.argv.slice(2).map(Number);
for(const cs of [12.08,8.05,6.04,4.83])b('cs'+cs+' t0='+a[0]+' dS='+a[1],{cs,exit:.2,iters:150,t0:a[0],dS:a[1],O:[]});
