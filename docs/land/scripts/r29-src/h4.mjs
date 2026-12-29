import{history}from'./hist.mjs';import{show}from'./s.mjs';
for(const it of[80,300]){const t=Date.now(),R=history({cs:12.08,seed:1,iters:it});show('iters'+it,R);console.log(R.ch,(Date.now()-t)/1000)}
const R=history({cs:12.08,seed:1,exp:0});show('no export jobs',R);
const Q=history({cs:12.08,seed:1,farmless:1});
