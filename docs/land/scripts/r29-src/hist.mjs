import{run,show,rng}from'./s.mjs';
const POP=[[1850,192214],[1860,674913],[1870,1194020],[1880,1624615],[1890,1911896],[1900,2231853],[1910,2224771]];
const EST=[[27712,0],[136289,311704],[57198,640793],[23544,764408],[10964,782298],[8116,1258639],[2905,1006457],[1223,837473],[540,1013274]];
const up=7678578/6615046,nE=EST.reduce((a,b)=>a+b[0],0);
export function history(o={}){const cs=o.cs??8.05,seed=o.seed??1,W=483,H=302,nx=Math.round(W/cs),ny=Math.round(H/cs),N=nx*ny,r=rng(seed*7919),X=new Float64Array(N);
 const steps=o.atOnce?[POP[6]]:POP;let prev=null,R,done=0;
 for(const[yr,pop]of steps){const s=Math.min(1,pop/2224771),x0=W*(1-s);
  const farmW=x=>x>=x0?1:0;
  // export jobs of the decade: plants drawn from the measured size table, landing in proportion to town size
  let want=(o.exp??94088)*s;const base=R?R.T:null;
  const T=new Float64Array(N);if(R)for(let i=0;i<N;i++){T[i]=X[i];for(const a of R.n)T[i]+=a[i]}else for(let i=0;i<N;i++)T[i]=(i%nx+.5)*cs>=x0?1:0;
  if(R)for(let i=0;i<N;i++){const x=(i%nx+.5)*cs;if(!T[i]&&x>=x0&&x<R.x0)T[i]=1}
  if(o.port){X[o.port[1]*nx+o.port[0]]=want;done=want}
  while(done<want){let q=r()*nE,k=0;while(q>=EST[k][0]){q-=EST[k][0];k++}const l=Math.max(1,EST[k][1]/EST[k][0]*up);
   let S=0;for(let i=0;i<N;i++)S+=T[i];let z=r()*S,i=0;while(i<N-1&&(z-=T[i])>0)i++;X[i]+=l;T[i]+=l*(o.mult??0);done+=l}
  const Xe=Float64Array.from(X);if(o.shock&&yr<=o.shock.until)Xe[o.shock.j*nx+o.shock.i]+=o.shock.n;
  let start=null;const p={cs,seed,noise:o.noise??.15,farm:354499*s,farmW,Xa:Xe,exit:.2,iters:o.iters??80,O:[],dS:o.dS??2,t0:o.t0??0};
  if(R){const px=R.x0,C=R.C;start=R.n.map((a,k)=>{const b=Float64Array.from(a);for(let i=0;i<N;i++){const x=(i%nx+.5)*cs;if(x>=x0&&x<px)b[i]+=C[k].share*p.farm/(N*s)*2;if(Xe[i]>0&&!b[i])b[i]=C[k].share*Xe[i]}return b})}
  if(o.bomb&&yr===o.bomb.yr)start.forEach(a=>{a[o.bomb.i]*=o.bomb.k});
  const R2=run({...p,start});R2.x0=x0;R=R2;if(o.log)show(yr+'',R)}
 R.X=X;R.nx=nx;return R}
