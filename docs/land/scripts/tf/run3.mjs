import {solve} from './townfast.mjs';
const show=(n,r)=>console.log(n.padEnd(30),'area',r.area.toFixed(0),'dens',r.density.toFixed(0),'edge',r.re.toFixed(2),'grad',r.grad.toFixed(2),'D0',r.D0.toFixed(0),'in/out dens',r.prof[0][1].toFixed(0),r.prof.at(-1)[1].toFixed(0),'order',r.prof.map(q=>q[2]).filter((x,i,a)=>x!==a[i-1]).join('>'));
const Y=(N,o={})=>solve({N,v:.5,lam:.23,det:1.27,rent:.056,net:.6,house:{cost:7400,rooms:5,plot:134},Re:.23*7400/134*1e4,
 groups:[{y:19,hrs:56,beta:.2,share:.3,hh:4.9,workers:1},{y:32,hrs:56,beta:.15,share:.45,hh:4.9,workers:1},{y:56,hrs:56,beta:.11,share:.25,hh:4.9,workers:1}],...o});
show('York 75812',Y(75812)); const r=Y(75812); let inn=0,a=0; for(const q of r.prof){const A=2*Math.PI*q[0]*(r.prof[1][0]-r.prof[0][0])*100; if(a<149){a+=A;inn+=A*q[1];}} console.log('inner 149 ha density',inn/a, 'rooms per hh', [...new Set(r.prof.filter((q,i)=>i%30==0).map(q=>q[4].toFixed(1)+'@'+q[2]))].join(' '));
const g=(y,b)=>({y,hrs:72,beta:b,share:.5,hh:4.3,workers:1});
const T=(N,o={})=>solve({N,v:.5,lam:.23,det:1.27,rent:.05,net:.6,house:{cost:4800,rooms:5,plot:217},Re:.23*4800/217*1e4,groups:[g(14.4,.135),g(20.2,.193)],...o});
show('Tournai 1900',T(35004)); show('Tournai 1866 no wall',T(29745)); 
show('Tournai same beta .16',T(35004,{groups:[g(14.4,.16),g(20.2,.16)]}));
show('Tournai one group',T(35004,{groups:[{...g(17.3,.164),share:1}]}));
show('Tournai wages x2 rents same',T(35004,{groups:[g(28.8,.135),g(40.4,.193)]}));
show('Tournai land+street half',T(35004,{Re:.115*4800/217*1e4}));
show('net .5',T(35004,{net:.5}));show('hh4',T(35004,{groups:[{...g(14.4,.135),hh:4},{...g(20.2,.193),hh:4}]}));
// timing: 120 towns, 10 decades, Zipf sizes
let t=performance.now(),c=0;for(let i=1;i<=120;i++)for(let d=0;d<10;d++){T(Math.max(300,90000/i*(d+1)/10));c++;}
console.log(c,'solves ms',performance.now()-t);
