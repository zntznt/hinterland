import{history}from'./hist.mjs';import{show}from'./s.mjs';
console.log('REAL 2.225                               |25k 8 8k 19 2.5k 69 1k 183 500 395 | 86.4 47.8 43 38.5 32.8 29.3');
let t=Date.now();show('history',history({log:1}));console.log(Date.now()-t);
for(let s=2;s<=6;s++)show('history seed'+s,history({seed:s}));
show('all at once',history({atOnce:1,iters:150}));
show('t0=3 history',history({t0:3}));
