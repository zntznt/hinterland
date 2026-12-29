import{run,show,classes,D}from'./k.mjs';
console.log(classes(D).map(c=>c.t+(c.share*100).toFixed(2)+'% l'+c.l.toFixed(0)).join(' '));
console.log('REAL 2.225 M 78360 |8 19 69 183 395 | 86.4 47.8 43 38.5 32.8 29.3');
let t=Date.now();const b=run();show('base',b);console.log(Date.now()-t,'ms');
console.log(b.C.map((c,k)=>b.n[k].filter(v=>v>0).length).join(' '));
