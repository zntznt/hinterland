import {run} from './lem.mjs';
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const Kb=.07e-6; // m/yr with ks^1.63
const stat=a=>{a=[...a].sort((x,y)=>x-y);return{med:a[a.length>>1]|0,p90:a[(a.length*.9)|0]|0,max:a[a.length-1]|0}};
// timing, whole sheet
for(const dx of [3000,1500,1000,600]){const nx=Math.round(483000/dx),ny=Math.round(302000/dx);seed=1;const z=Float64Array.from({length:nx*ny},(_,i)=>(i%nx)*dx<60000?-60:rnd()*5+1);
 const T=performance.now();const steps=dx<1000?20:100;run({nx,ny,dx,dt:1e5,steps,z,K:()=>Kb,U:i=>(i%nx)*dx>60000?5e-5:0});console.log('dx',dx,'cells',nx*ny,'steps',steps,'ms/step',((performance.now()-T)/steps).toFixed(1))}
// Taiwan-like: belt 90 km wide, 5 mm/yr, sea both sides
for(const [n,K,L] of [[1.63,.07e-6,.6],[1,null,.6]])for(const dx of [3000,1500]){const nx=Math.round(150000/dx),ny=Math.round(200000/dx);seed=2;const inb=i=>{const x=(i%nx)*dx;return x>30000&&x<120000};
 const z=Float64Array.from({length:nx*ny},(_,i)=>inb(i)?rnd()*5+1:-4000);
 const k=n===1?1.33e-6*L:K*L;const r=run({nx,ny,dx,dt:2e4,steps:300,z,n,G:1,K:()=>k,U:i=>inb(i)?5e-3:0});console.log('belt 5mm/yr n',n,'dx',dx,stat(r.h.filter((v,i)=>inb(i))))}
// median craton 0.054 mm/yr
{const dx=3000,nx=161,ny=101;seed=3;const inb=i=>(i%nx)*dx>90000;const z=Float64Array.from({length:nx*ny},(_,i)=>inb(i)?rnd()*5+1:-60);
 const r=run({nx,ny,dx,dt:2e5,steps:400,z,K:()=>Kb,U:i=>inb(i)?5.4e-5:0});console.log('slow land 54 m/Myr',stat(r.h.filter((v,i)=>inb(i)&&v>0)))}
// layered tableland: weak/strong beds, 1.5 km uplift in 5 Myr or 30 Myr, no uplift gradient
for(const [name,Ls] of [['layered',[.86+.28,3.14,1.14,3.14,1.14]],['one weak rock',[2.2,2.2,2.2,2.2,2.2]]])for(const T of [10,60]){const dx=3000,nx=161,ny=101;seed=4;const inb=i=>(i%nx)*dx>90000;
 const z=Float64Array.from({length:nx*ny},(_,i)=>inb(i)?rnd()*5+1:-60);let up=0;const dt=1e5;
 const u=1000/1e7;const r=run({nx,ny,dx,dt,steps:T*10,z,K:(i,h,t)=>{const depth=Math.max(0,Math.min(1000,u*(t+1)*dt)-h);return Kb*Ls[Math.min(4,(depth/200)|0)]},U:(i,t)=>inb(i)&&t*dt<1e7?u:0});
 const a=[];let flat=0,steep=0,c=0;for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=y*nx+x;if(!inb(i)||r.h[i]<=0)continue;c++;a.push(r.h[i]);let lo=1e9,hi=-1e9;for(const j of [i,i+1,i-1,i+nx,i-nx]){lo=Math.min(lo,r.h[j]);hi=Math.max(hi,r.h[j])}if(hi-lo<60&&r.h[i]>400)flat++;if(hi-lo>250)steep++}
 console.log(name,T,'Myr after start',stat(a),'high and flat',(flat/c*100).toFixed(0)+'%','drop >250 m',(steep/c*100).toFixed(1)+'%','sediment km3',(r.sedSea/1e9)|0,'new land km2',[...r.h].filter((v,i)=>!inb(i)&&v>0).length*9)}
