import {solve} from './town.mjs';
const show=(n,r)=>console.log(n.padEnd(34),'area ha',r.area.toFixed(0),'dens',r.density.toFixed(0),'edge km',r.re.toFixed(2),'grad/km',r.grad.toFixed(2),'D0',r.D0.toFixed(0),'edge dens',r.prof.at(-1)[1].toFixed(0),'order',[...new Set(r.prof.map(q=>q[2]))].join('>'));
const T=(N,v=.5,lam=.23,o={})=>solve({N,v,lam,det:1.27,rent:.05,net:.6,house:{cost:4800,rooms:5,plot:217},Re:lam*4800/217*1e4,
 groups:[{y:14.4,hrs:72,beta:.135,share:.5,hh:4.3,workers:1},{y:20.2,hrs:72,beta:.193,share:.5,hh:4.3,workers:1}],...o});
for(const v of [.25,.5,1]) show('Tournai 34400 v='+v,T(34400,v));
for(const l of [.2,.3]) show('Tournai lam='+l,T(34400,.5,l));
show('Tournai 4 trips/day',T(34400,.5,.23,{det:2.54}));
show('Tournai 5000',T(5000));
const M=(N,v=.5,o={})=>solve({N,v,lam:.286,det:1.27,rent:.08,net:.6,shape:.5,house:{cost:8740,rooms:6,plot:362},Re:.286*8740/362*1e4,
 tram:{fare:2.5/12,kmh:11.4,access:.1},groups:[{y:45,hrs:58,beta:.2,share:.5,hh:4.7,workers:1},{y:75,hrs:52,beta:.17,share:.5,hh:4.7,workers:1}],...o});
for(const v of [.25,.5,1]) show('Milwaukee v='+v,M(400000,v));
show('Milwaukee no tram',M(400000,.5,{tram:null}));
show('US town 5000',M(5000,.5,{shape:1}));show('US town 1000',M(1000,.5,{shape:1}));
