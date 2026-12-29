import{mk,run,show}from'./m.mjs';
console.log('REAL Iowa 2224771 M 78360 | 8 19 69 183 395 | 86.4 47.8 43 38.5 32.8');
let t=Date.now();
show('base n=.15',run(mk({noise:.15})));console.log(Date.now()-t,'ms');
show('uniform',run(mk({noise:0})));
show('dS 2.7',run(mk({noise:.15,dS:2.7})));
show('dS 1.5',run(mk({noise:.15,dS:1.5})));
show('closed',run(mk({noise:.15,out:false})));
