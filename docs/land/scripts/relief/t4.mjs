import {run} from './lem.mjs';
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const Kf=0.00366e-6,G=1,n=2.3,rm=1.035; const K0=(L,R)=>Kf*L*R**rm*(1+G); // field K holds E=K ks^n, so the model K is (1+G) larger
const stat=a=>{a=[...a].sort((x,y)=>x-y);return `med ${a[a.length>>1]|0} p90 ${a[(a.length*.9)|0]|0} max ${a[a.length-1]|0}`};
console.log('RIFT: floor 36 km wide sinking, shoulders 70 km tilted away, 36 Myr, granite L .286, basin fill L 1.71');
for(const dx of [3000,1500])for(const G1 of [1]){const nx=Math.round(180000/dx),ny=Math.round(300000/dx);seed=5;const T=36e6,dt=1e5;
 const w=i=>Math.abs((i%nx)*dx-90000);const u=i=>{const d=w(i);return d<18000?-3000/T:2500/T*Math.max(0,1-(d-18000)/70000)};
 const z=Float64Array.from({length:nx*ny},()=>rnd()*5+1);
 const r=run({nx,ny,dx,dt,steps:360,sea:-1e9,z,n,G,open:(x,y)=>y===0||x===0||x===nx-1,K:i=>K0(w(i)<18000?1.71:.286,.8),U:i=>{const y=(i/nx)|0,x=i%nx;return(y===0||x===0||x===nx-1)?0:u(i)}});
 const fl=[],sh=[];r.h.forEach((v,i)=>{const d=w(i),y=((i/nx)|0)*dx;if(y>60000&&y<280000){if(d<15000)fl.push(v);if(d>20000&&d<45000)sh.push(v)}});
 console.log(' dx',dx,'floor',stat(fl),'| shoulder',stat(sh),'(Black Forest top 1493, plain c. 100-250)');}
const mk=(dx,f)=>{const nx=Math.round(483000/dx),ny=Math.round(302000/dx);seed=4;return{nx,ny,z:Float64Array.from({length:nx*ny},(_,i)=>{const x=(i%nx)*dx;return x<3*dx?-1e5:x<80000?-100*(1-x/80000)-.1:rnd()*5+1})}};
