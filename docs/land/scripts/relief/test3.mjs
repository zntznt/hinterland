import {run} from './lem.mjs';
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const Kf=0.00366e-6,G=1,n=2.3,rm=1.035; const K0=(L,R)=>Kf*L*R**rm*(1+G); // field K holds E=K ks^n, so the model K is (1+G) larger
const stat=a=>{a=[...a].sort((x,y)=>x-y);return `med ${a[a.length>>1]|0} p90 ${a[(a.length*.9)|0]|0} max ${a[a.length-1]|0}`};
console.log('TAIWAN 5 mm/yr, belt 90 km, runoff 1.8 m/yr (real top 3952)');
for(const L of [.57,.76,.86])for(const dx of [3000,1500]){const nx=Math.round(150000/dx),ny=Math.round(200000/dx);seed=2;const inb=i=>{const x=(i%nx)*dx;return x>30000&&x<120000};
 const z=Float64Array.from({length:nx*ny},(_,i)=>inb(i)?rnd()*5+1:-1e5);
 const r=run({nx,ny,dx,dt:2e4,steps:300,z,n,G,K:()=>K0(L,1.8),U:i=>inb(i)?5e-3:0});console.log(' L',L,'dx',dx,stat(r.h.filter((v,i)=>inb(i))))}
console.log('RIFT: floor 36 km wide sinking, shoulders 70 km tilted away, 45 Myr, granite L .286, basin fill L 1.71');
for(const dx of [3000,1500])for(const G1 of [1]){const nx=Math.round(180000/dx),ny=Math.round(300000/dx);seed=5;const T=45e6,dt=1e5;
 const w=i=>Math.abs((i%nx)*dx-90000);const u=i=>{const d=w(i);return d<18000?-3000/T:2500/T*Math.max(0,1-(d-18000)/70000)};
 const z=Float64Array.from({length:nx*ny},()=>rnd()*5+1);
 const r=run({nx,ny,dx,dt,steps:450,sea:-1e9,z,n,G,open:(x,y)=>y===0||x===0||x===nx-1,K:i=>K0(w(i)<18000?1.71:.286,.8),U:i=>{const y=(i/nx)|0,x=i%nx;return(y===0||x===0||x===nx-1)?0:u(i)}});
 const fl=[],sh=[];r.h.forEach((v,i)=>{const d=w(i),y=((i/nx)|0)*dx;if(y>60000&&y<280000){if(d<15000)fl.push(v);if(d>20000&&d<45000)sh.push(v)}});
 console.log(' dx',dx,'floor',stat(fl),'| shoulder',stat(sh),'(Black Forest top 1493, plain c. 100-250)');}
const mk=(dx,f)=>{const nx=Math.round(483000/dx),ny=Math.round(302000/dx);seed=4;return{nx,ny,z:Float64Array.from({length:nx*ny},(_,i)=>{const x=(i%nx)*dx;return x<3*dx?-1e5:x<80000?-100*(1-x/80000)-.1:rnd()*5+1})}};
console.log('SLOW LAND 54 m/Myr for 80 Myr');{const dx=3000,{nx,ny,z}=mk(dx);const r=run({nx,ny,dx,dt:2e5,steps:400,z,n,G,K:()=>K0(1,.3),U:i=>(i%nx)*dx>=80000?5.4e-5:0});console.log(' ',stat(r.h.filter((v,i)=>(i%nx)*dx>=80000)))}
console.log('TABLELAND n 2.3: 1000 m in 10 Myr, 200 m beds, 1.5 km cells');
for(const [name,a,b] of [['beds x2 (Ecuador index)',.67,1.33],['beds x20',.3,6],['one rock',.95,.95]])for(const T of [10,20,40]){const dx=1500,{nx,ny,z}=mk(dx),dt=1e5,uu=1e-4,inb=i=>(i%nx)*dx>=80000,bed=(h,t)=>Math.max(0,Math.min(4,((Math.min(1000,uu*(t+1)*dt)-h)/200)|0));
 const t0=performance.now();const r=run({nx,ny,dx,dt,steps:T*10,z,n,G,K:(i,h,t)=>K0(bed(h,t)%2?b:a,.3),U:(i,t)=>inb(i)&&t*dt<1e7?uu:0});
 const S=[0,0],C=[0,0];let c=0,high=0;for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=y*nx+x;if(!inb(i)||r.h[i]>990)continue;const b=r.rec[i];if(b===i)continue;const k=bed(r.h[i],1e6)%2;const s=(r.h[i]-r.h[b])/dx;S[k]+=s;C[k]++}
 for(let i=0;i<nx*ny;i++)if(inb(i)){c++;if(r.h[i]>750)high++}
 console.log(' ',name,T,'Myr',stat(r.h.filter((v,i)=>inb(i))),'| above 750 m',(100*high/c).toFixed(0)+'%','| slope on strong/weak beds',(1000*S[0]/C[0]).toFixed(1),(1000*S[1]/C[1]).toFixed(1),'m/km | s',((performance.now()-t0)/1000).toFixed(1))}
