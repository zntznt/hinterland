// uplift + stream power with deposition (direct linear solver after Hergarten 2020, own algebra), lagged slope for n>1
export function run(o){
 const {nx,ny,dx,dt,steps,U,z,K,G=1,th=.45,n=1.63,sea=0}=o,N=nx*ny,s=dx*dx;
 const h=z.slice(),f=new Float64Array(N),ord=new Int32Array(N),rec=new Int32Array(N),A=new Float64Array(N),len=new Float64Array(N);
 const P=new Float64Array(N),R=new Float64Array(N),F=new Float64Array(N),D=new Float64Array(N),a0=new Float64Array(N),X=new Float64Array(N),Kl=new Float64Array(N).fill(-1);
 const done=new Uint8Array(N),par=new Int32Array(N),heap=new Int32Array(N+1);let hn=0;
 const push=i=>{let c=hn++;while(c){const p=(c-1)>>1;if(f[heap[p]]<=f[i])break;heap[c]=heap[p];c=p}heap[c]=i};
 const pop=()=>{const t=heap[0],i=heap[--hn];let c=0;for(;;){let k=2*c+1;if(k>=hn)break;if(k+1<hn&&f[heap[k+1]]<f[heap[k]])k++;if(f[heap[k]]>=f[i])break;heap[c]=heap[k];c=k}heap[c]=i;return t};
 const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];let sedSea=0,ero=0,upl=0;
 for(let t=0;t<steps;t++){
  done.fill(0);hn=0;let m=0;
  for(let i=0;i<N;i++)if(h[i]<=sea||(o.open&&o.open(i%nx,(i/nx)|0))){f[i]=h[i]<=sea?sea:h[i];par[i]=i;done[i]=1;push(i)}
  while(hn){const i=pop(),x=i%nx,y=(i/nx)|0;ord[m++]=i;for(let k=0;k<8;k++){const a=x+DX[k],b=y+DY[k];if(a<0||b<0||a>=nx||b>=ny)continue;const j=b*nx+a;if(done[j])continue;done[j]=1;f[j]=Math.max(h[j],f[i]+1e-6);par[j]=i;push(j)}}
  for(let q=0;q<m;q++){const i=ord[q],x=i%nx,y=(i/nx)|0;let b=par[i],l=dx;if(b!==i){let S=-1;for(let k=0;k<8;k++){const c=x+DX[k],e=y+DY[k];if(c<0||e<0||c>=nx||e>=ny)continue;const j=e*nx+c,L=k<4?dx:dx*Math.SQRT2,v=(f[i]-f[j])/L;if(v>S){S=v;b=j;l=L}}}rec[i]=b;len[i]=l;A[i]=s;P[i]=0;R[i]=0}
  for(let q=m-1;q>=0;q--){const i=ord[q];if(rec[i]!==i)A[rec[i]]+=A[i]}
  const land=[];
  for(let q=m-1;q>=0;q--){const i=ord[q],b=rec[i],u=U(i,t,h);upl+=h[i]>sea?u*s*dt:0;
   if(b===i){ // sea or open edge: flux leaves the solver here
     sedSea+=0;D[i]=-1;if(h[i]<=sea&&P[i]>0)land.push(i);X[i]=0;continue}
   let q0,q1;
   if(f[i]>h[i]+1e-3){const room=(f[i]-h[i])*s/dt,dep=Math.min(P[i],room);D[i]=-2;a0[i]=u*dt+dep*dt/s;q0=Math.max(0,P[i]-dep);q1=0}
   else{const Am=A[i]**th,S=(h[i]-Math.max(h[b],f[b]))/len[i];let ke=K(i,h[i],t)*Math.pow(Math.max(Am*Math.max(S,1e-7),1e-3),n-1);
    if(Kl[i]>0)ke=Math.sqrt(ke*Kl[i]);Kl[i]=ke;
    F[i]=ke*Am/len[i];const g=G/A[i];D[i]=1/dt+F[i]-g*(R[i]-s/dt);const hb=Math.max(h[b],rec[b]===b?sea:h[b]);a0[i]=u-F[i]*(h[i]-hb)+g*(P[i]+s*u);
    q0=P[i]+s*u+(R[i]-s/dt)*a0[i]/D[i];q1=(R[i]-s/dt)*F[i]/D[i]}
   P[b]+=q0;R[b]+=q1;F[i]=D[i]===-2?0:F[i];}
  // P at sea nodes = sediment volume rate delivered
  for(let q=0;q<m;q++){const i=ord[q],b=rec[i];if(b===i)continue;X[i]=D[i]===-2?a0[i]:(a0[i]+F[i]*(D[b]===-1?0:X[b]))/D[i]}
  for(let q=0;q<m;q++){const i=ord[q];if(rec[i]!==i)h[i]+=X[i];else h[i]+=U(i,t,h)*dt*(h[i]<=sea?1:0)}
  // marine: fill nearest water to sea level
  for(const i of land){let V=P[i]*dt;sedSea+=V;const seen=new Set([i]),Q=[i];for(let q=0;q<Q.length&&V>0;q++){const j=Q[q];if(h[j]<sea){const v=Math.min(V,(sea+.5-h[j])*s);h[j]+=v/s;V-=v}const x=j%nx,y=(j/nx)|0;for(let k=0;k<4;k++){const a=x+DX[k],b=y+DY[k];if(a<0||b<0||a>=nx||b>=ny)continue;const e=b*nx+a;if(!seen.has(e)&&h[e]<sea+1){seen.add(e);Q.push(e)}}if(Q.length>4000)break}}
  if(o.after)o.after(h,t);
 }
 return {h,A,rec,f,sedSea,ord}}
