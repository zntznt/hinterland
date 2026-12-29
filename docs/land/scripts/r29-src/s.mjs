// Open-region settlement model: K activities, free entry, integer-scale exit, gravity demand
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const US=38167336;
const lines=[[919987],[247387,190010,165452,157966],[133988,122149,84976],[71191,64504,64166,60832],[39997,34795,34382],[20734,16613,11652]];
export function classes(o){const Sshare=1-(12659203+964824+7678578)/US, tot=lines.flat().reduce((a,b)=>a+b),staff=Sshare*US/tot;
 const C=lines.map(g=>({t:'S',d:o.dS,share:g.reduce((a,b)=>a+b)*staff/US,l:g.length*staff*(o.scale??1)}));
 const F=[[136289,311704],[57198,640793],[23544,764408],[10964,782298],[8116,1258639],[2905,1006457],[1223,837473],[540,1013274]],up=7678578/6615046;
 for(const[e,w]of F)C.push({t:'M',d:o.dM,share:w*up/US,l:w/e*up*(o.scale??1)});return C}
export const D={W:483,H:302,cs:4.83,dS:2,dM:.9,eps:.045,sig:4.8,part:.3714,farm:354499,noise:.15,seed:1,yF:1,X:[],iters:600,exit:.05,
 O:[{x:733,y:140,P:2185283},{x:513,y:562,P:687029},{x:270,y:-165,P:516152},{x:120,y:462,P:330712},{x:-5,y:190,P:124096},{x:1900,y:140,P:25e6,R:390}]};
export function run(o={}){const p={...D,...o},C=classes(p).filter(c=>c.t==='S'),K=C.length,g0=p.sig-1,pow=Math.pow;
 const nx=Math.round(p.W/p.cs),ny=Math.round(p.H/p.cs),N=nx*ny,r=rng(p.seed),x=i=>(i%nx+.5)*p.cs,y=i=>((i/nx|0)+.5)*p.cs;
 const wv=[...Array(24)].map(()=>{const a=r()*6.283,k=6.283/(20+r()*180);return[k*Math.cos(a),k*Math.sin(a),r()*6.283]});
 const f0=Float64Array.from({length:N},(_,i)=>Math.max(p.farmW?0:.05,1+p.noise*Math.sqrt(2/24)*wv.reduce((s,w)=>s+Math.sin(w[0]*x(i)+w[1]*y(i)+w[2]),0))*(p.farmW?p.farmW(x(i),y(i)):1));
 const fs=f0.reduce((a,b)=>a+b,0),F=f0.map(v=>v/fs*p.farm),X=p.Xa?Float64Array.from(p.Xa):new Float64Array(N);
 const cell=(a,b)=>Math.min(ny-1,b/p.cs|0)*nx+Math.min(nx-1,a/p.cs|0);for(const e of p.X)X[cell(e.x,e.y)]+=e.n;
 const d0=p.term??255;const zeta=P=>.03+.05*Math.log(Math.max(P,1000)/1e5)/Math.log(120),adv=P=>pow(Math.max(P,50),(p.eps-zeta(P))*g0);
 const rad=P=>Math.max(.1,.66*.0056*Math.sqrt(P));
 const n=C.map((c,k)=>p.start?Float64Array.from(p.start[k]):Float64Array.from({length:N},(_,i)=>c.share*(F[i]*2+X[i])));
 if(p.fav)for(const s of p.fav){const i=cell(s.x,s.y);for(const a of n)a[i]*=s.k}
 const kern=[p.dS,p.dM].map(d=>{const t=new Float64Array(nx*ny);for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){const q=Math.hypot(a,b)*p.cs;t[b*nx+a]=pow((q||.3826*p.cs)+(d===p.dM?d0:(p.t0??0)),-d)}return t});
 // inversion: outside productivities that make every outside node break even without the region
 const inv=p.O.map(()=>1);{const O=p.O,ph=O.map((a,i)=>O.map((b,j)=>pow(d0+(i===j?(a.R?.3826*a.R:rad(a.P)):Math.hypot(a.x-b.x,a.y-b.y)),-p.dM)));
  for(let q=0;q<4000;q++){const Dn=O.map((_,i)=>O.reduce((s,b,j)=>s+b.P*inv[j]*ph[i][j],0));O.forEach((a,j)=>{const R=inv[j]*O.reduce((s,b,i)=>s+b.P*ph[i][j]/Dn[i],0);inv[j]/=pow(R,.5)});const g=inv[O.length-1];for(let j=0;j<O.length;j++)inv[j]/=g}}
 const ref=p.O.length?adv(p.refP??4.2e4)/1:1;for(let j=0;j<inv.length;j++)inv[j]*=ref;
 let ch=1,it=0;
 for(;it<p.iters&&(ch>2e-5||it<20);it++){
  const T=new Float64Array(N);for(let i=0;i<N;i++){T[i]=X[i];for(const a of n)T[i]+=a[i]}
  const town=[];for(let i=0;i<N;i++)if(T[i]>0)town.push(i);const A=town.length,Pj=town.map(i=>T[i]/p.part),Aj=Pj.map(adv),rin=Pj.map(rad);
  ch=0;let tot=0;
  for(let k=0;k<K;k++){const c=C[k],nk=n[k],S=c.t==='S',kt=kern[S?0:1],ac=[];for(let a=0;a<A;a++)if(nk[town[a]]>0)ac.push(a);const m=ac.length;if(!m)continue;
   const jx=Int32Array.from(ac,a=>town[a]%nx),jy=Int32Array.from(ac,a=>town[a]/nx|0),mass=Float64Array.from(ac,a=>nk[town[a]]*Aj[a]),R=new Float64Array(m),w=new Float64Array(m);
   const out=S?[]:p.O.map(o=>c.share/.2012*o.P*7678578/42e6*inv[p.O.indexOf(o)]);
   const src=(ex,ey,qx,qy,E,intr,self)=>{let d=0;for(let a=0;a<m;a++){let v;if(qx>=0){const u=Math.abs(qx-jx[a]),z=Math.abs(qy-jy[a]);v=(intr&&!u&&!z)?pow(intr+(S?(p.t0??0):d0),-c.d):kt[z*nx+u]}else v=pow(d0+Math.hypot(ex-(jx[a]+.5)*p.cs,ey-(jy[a]+.5)*p.cs),-c.d);v*=mass[a];w[a]=v;d+=v}
     out.forEach((M,q)=>{const o=p.O[q];d+=M*pow(q===self?(d0+(o.R?.3826*o.R:rad(o.P))):d0+Math.hypot(ex-o.x,ey-o.y),-c.d)});const f=E/d;for(let a=0;a<m;a++)R[a]+=w[a]*f};
   for(let i=0;i<N;i++)src(x(i),y(i),i%nx,i/nx|0,c.share*(F[i]*p.yF),0,-1);
   for(let a=0;a<A;a++){const i=town[a];src(x(i),y(i),i%nx,i/nx|0,c.share*T[i],rin[a],-1)}
   if(!S)p.O.forEach((o,q)=>src(o.x,o.y,-1,-1,c.share/.2012*o.P*7678578/42e6,0,q));
   const low=[];for(let a=0;a<m;a++){const i=town[ac[a]],v=nk[i],u=v*pow(R[a]/v,.7);ch+=Math.abs(u-v);tot+=u;nk[i]=u;if(u<c.l)low.push([u,i])}
   if(it>10&&low.length){low.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const q=Math.max(1,Math.ceil(low.length*p.exit));for(let z=0;z<q;z++){nk[low[z][1]]=0}ch+=1e9}
  }ch/=tot}
 const T=[];let L=0,M=0;for(let i=0;i<N;i++){let t=X[i],m=0;n.forEach((a,k)=>{t+=a[i];if(C[k].t==='M')m+=a[i]});L+=t+F[i];M+=m;if(t>0)T.push({x:x(i),y:y(i),P:t/p.part,m:m/t})}
 T.sort((a,b)=>b.P-a.P);return{T,pop:L/p.part,M,it,ch,n,F,C}}
export const show=(name,R)=>{const c=t=>R.T.filter(a=>a.P>=t).length;console.log(name.padEnd(22),'pop',(R.pop/1e6).toFixed(3),'M',Math.round(R.M),'it',R.it,'|25k',c(25e3),'8k',c(8e3),'2.5k',c(2500),'1k',c(1e3),'500',c(500),'all',R.T.length,'| top',R.T.slice(0,6).map(a=>(a.P/1000).toFixed(1)).join(' '))}
