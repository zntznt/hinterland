import fs from 'fs';
export function mk(o={}){return Object.assign({W:483,H:302,cs:4.83,dS:2,dM:1,lS:.4418,lM:.2012,eps:.045,sig:4.8,cityN:null,part:.3714,farm:354499,noise:.0,seed:1,out:true,yF:1,X:[],iters:400,cut:2,hist:null,Mcut:20},o)}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function run(p){
 const nx=Math.round(p.W/p.cs),ny=Math.round(p.H/p.cs),N=nx*ny,r=rng(p.seed);
 const x=i=>(i%nx+.5)*p.cs,y=i=>((i/nx|0)+.5)*p.cs;
 // smooth drawn soil variation: sum of waves, coefficient of variation = noise
 const wv=[...Array(24)].map(()=>{const a=r()*6.283,k=6.283/(20+r()*180);return[k*Math.cos(a),k*Math.sin(a),r()*6.283]});
 const soil=Float64Array.from({length:N},(_,i)=>Math.max(.05,1+p.noise*Math.sqrt(2/24)*wv.reduce((s,w)=>s+Math.sin(w[0]*x(i)+w[1]*y(i)+w[2]),0)));
 const f0=p.farmW?Float64Array.from({length:N},(_,i)=>soil[i]*p.farmW(x(i),y(i))):soil;
 const fs_=f0.reduce((a,b)=>a+b,0);const F=f0.map(v=>v/fs_*p.farm);
 const X=new Float64Array(N);for(const e of p.X)X[Math.min(ny-1,e.y/p.cs|0)*nx+Math.min(nx-1,e.x/p.cs|0)]+=e.n;
 const O=p.out?(p.O||[{n:'Chicago',x:483+250,y:140,P:2185283},{n:'StLouis',x:483+30,y:302+260,P:687029},{n:'Twin',x:270,y:-165,P:516152},{n:'KC',x:120,y:302+160,P:248381+82331},{n:'Omaha',x:-5,y:190,P:124096}]):[];
 let nS=new Float64Array(N),nM=new Float64Array(N);
 const st=p.start||null; for(let i=0;i<N;i++){nS[i]=st?st.S[i]:F[i]*.5+X[i];nM[i]=st?st.M[i]:F[i]*.1;}
 if(p.sites) for(const s of p.sites){const i=Math.min(ny-1,s.y/p.cs|0)*nx+Math.min(nx-1,s.x/p.cs|0);nS[i]*=s.k}
 const zeta=P=>.03+.05*Math.log(Math.max(P,1000)/1e5)/Math.log(1.2e7/1e5);
 const Oin=O.map(o=>Math.max(1,.66*.0056*Math.sqrt(o.P)*1)); // km
 const MO=O.map(o=>o.P*7678578/42e6), EO=O.map((o,k)=>MO[k]);
 let it,ch=1;const pow=Math.pow,g0=p.sig-1;
 for(it=0;it<p.iters&&ch>1e-4;it++){
  const act=[];for(let i=0;i<N;i++)if(nS[i]+nM[i]>0)act.push(i);
  const A=act.length,town=act.map(i=>nS[i]+nM[i]+X[i]),AJ=town.map(t=>{const P=t/p.part;return pow(Math.max(P,1),(p.eps-zeta(P))*g0)});
  const rin=town.map(t=>Math.max(.1,.66*.0056*Math.sqrt(t/p.part)));
  const ax=act.map(x),ay=act.map(y),rS=new Float64Array(A),rM=new Float64Array(A),wS=new Float64Array(A),wM=new Float64Array(A);
  const demand=(ex,ey,EnS,EnM,self,din)=>{let dS=0,dM=0;
   for(let a=0;a<A;a++){const dx=ex-ax[a],dy=ey-ay[a];let d2=dx*dx+dy*dy;if(d2<1e-9)d2=din*din;
     const fS=p.dS===2?1/d2:pow(d2,-p.dS/2),fM=p.dM===1?1/Math.sqrt(d2):pow(d2,-p.dM/2);
     wS[a]=nS[act[a]]*fS*AJ[a];wM[a]=nM[act[a]]*fM*AJ[a];dS+=wS[a];dM+=wM[a];}
   for(let k=0;k<O.length;k++){const d=self===-1-k?Oin[k]:Math.hypot(ex-O[k].x,ey-O[k].y);dM+=MO[k]*pow(O[k].P,(p.eps-zeta(O[k].P))*g0)*pow(d,-p.dM);}
   const qS=EnS/dS,qM=EnM/dM;if(EnS)for(let a=0;a<A;a++)rS[a]+=wS[a]*qS;for(let a=0;a<A;a++)rM[a]+=wM[a]*qM;};
  const din=.3826*p.cs;
  for(let i=0;i<N;i++)demand(x(i),y(i),p.lS*F[i]*p.yF,p.lM*F[i]*p.yF,0,din);
  for(let a=0;a<A;a++)demand(ax[a],ay[a],p.lS*town[a],p.lM*town[a],0,rin[a]);
  for(let k=0;k<O.length;k++)demand(O[k].x,O[k].y,0,EO[k],-1-k,Oin[k]);
  ch=0;let tot=0;for(let a=0;a<A;a++){const i=act[a];
   const s=nS[i],m=nM[i];let s2=s?s*pow(rS[a]/s,.7):0,m2=m?m*pow(rM[a]/m,.7):0;if(it>5){if(s2<p.cut)s2=0;if(m2<p.Mcut)m2=0;}
   ch+=Math.abs(s2-s)+Math.abs(m2-m);tot+=s2+m2;nS[i]=s2;nM[i]=m2;}
  ch/=tot;}
 const T=[];let L=0;for(let i=0;i<N;i++){const t=nS[i]+nM[i]+X[i];L+=t+F[i];if(t>0)T.push({i,x:x(i),y:y(i),P:t/p.part,m:nM[i]/t})}
 T.sort((a,b)=>b.P-a.P);return{T,pop:L/p.part,it,ch,S:nS,M:nM,Ms:nM.reduce((a,b)=>a+b,0),nx,ny,F}
}
export const show=(n,R)=>{const c=t=>R.T.filter(a=>a.P>=t).length;console.log(n,'pop',Math.round(R.pop),'it',R.it,'ch',R.ch.toExponential(1),'M',Math.round(R.Ms),'| >=25k',c(25e3),'>=8k',c(8e3),'>=2.5k',c(2500),'>=1k',c(1e3),'>=500',c(500),'all',R.T.length,'| top',R.T.slice(0,5).map(a=>Math.round(a.P/100)/10).join(' '))}
