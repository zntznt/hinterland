const fs=require('fs');const D=JSON.parse(fs.readFileSync(__dirname+'/../pop/iowa.json'));
const arg=Object.fromEntries(process.argv.slice(2).map(s=>s.split('=')));const A=(k,d)=>arg[k]!==undefined?+arg[k]:d;
const H=A('cell',6),LAM=A('lam',0),K0=A('K',14000),CART=A('cart',.13),FORE=A('fore',0),EQ=A('eq',1),MCAND=A('m',8),THR=A('through',1),STEP=A('step',1),QUIET=A('q',0),HAUL=A('haul',1e9);
const bond={};for(const l of fs.readFileSync(__dirname+'/../pop/bond.csv','utf8').split('\n').slice(1)){const[y,v]=l.split(',');if(!v)continue;const k=+y.slice(0,4);(bond[k]=bond[k]||[]).push(+v)}
const by=y=>{const b=bond[Math.min(1912,Math.max(1857,y))];return b.reduce((a,c)=>a+c)/b.length};
const hurdle=y=>EQ?(by(y)+Math.max(7.4,by(y)))/200:by(y)/100;
const interp=(t,y)=>{const k=Object.keys(t).map(Number).sort((a,b)=>a-b);if(y<=k[0])return t[k[0]];for(let i=1;i<k.length;i++)if(y<=k[i])return t[k[i-1]]+(t[k[i]]-t[k[i-1]])*(y-k[i-1])/(k[i]-k[i-1]);return t[k[k.length-1]]};
const perHead={1878:16.08,1881:16.98,1884:19.46,1900:23.74,1910:36.3};
const RAILC=.0052;
let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of D.counties)for(const[x,y]of c[1]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
const W=Math.ceil((x1-x0)/H)+1,HH=Math.ceil((y1-y0)/H)+1,N=W*HH;const cx=i=>x0+(i%W+.5)*H,cy=i=>y0+((i/W|0)+.5)*H;
const inP=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const cty=new Int16Array(N).fill(-1);for(let i=0;i<N;i++)for(let k=0;k<D.counties.length;k++)if(inP(D.counties[k][1],cx(i),cy(i))){cty[i]=k;break}
const nearC=(x,y)=>{let b=-1,m=1e9;for(let i=0;i<N;i++)if(cty[i]>=0){const d=Math.hypot(cx(i)-x,cy(i)-y);if(d<m){m=d;b=i}}return b};
const popD=[];const pc=D.places.map(p=>nearC(p[1],p[2]));const cc=new Int32Array(99);for(let i=0;i<N;i++)if(cty[i]>=0)cc[cty[i]]++;
for(let t=0;t<7;t++){const y=1850+10*t,a=new Float64Array(N),town=new Float64Array(99);D.places.forEach((p,k)=>{const v=p[3][y]||0;a[pc[k]]+=v;town[cty[pc[k]]]+=v});for(let i=0;i<N;i++)if(cty[i]>=0){const c=cty[i];a[i]+=Math.max(0,D.counties[c][2][t]-town[c])/cc[c]}popD.push(a)}
const popAt=y=>{const t=Math.min(5.999,Math.max(0,(y-1850)/10)),k=t|0,f=t-k,a=new Float64Array(N);for(let i=0;i<N;i++)a[i]=popD[k][i]*(1-f)+popD[k+1][i]*f;return a};
const pcell=n=>pc[D.places.findIndex(p=>p[0]==n)];
const GD=[['Dubuque',1856],['Clinton',1856],['Davenport',1856],['Burlington',1856],['McGregor',1858],['Keokuk',1858],['Fort Madison',1889]];
const CH=[691,508];const gates=GD.map(([n,y])=>({n,y,c:pcell(n)})).filter(g=>g.c>=0);for(const g of gates)g.km=1.1*Math.hypot(cx(g.c)-CH[0],cy(g.c)-CH[1]);
const WEST=pcell('Council Bluffs');const neb={1868:80e3,1870:123e3,1880:452e3,1890:1063e3,1900:1066e3,1910:1192e3};
const DX=[1,1,0,-1,-1,-1,0,1],DY=[0,1,1,1,0,-1,-1,-1];const nb=new Int32Array(N*8).fill(-1),dl=DX.map((d,k)=>H*Math.hypot(d,DY[k]));
for(let i=0;i<N;i++)if(cty[i]>=0)for(let k=0;k<8;k++){const a=i%W+DX[k],b=(i/W|0)+DY[k];if(a<0||b<0||a>=W||b>=HH)continue;const j=b*W+a;if(cty[j]>=0)nb[i*8+k]=j}
const rail=new Int16Array(N*8),deg=new Uint8Array(N);let ncomp=0;const born=new Int16Array(N);let totkm=0;
const M=2*N,hk=new Float64Array(M*12),hv=new Int32Array(M*12);let hn=0;
function push(k,v){let i=hn++;while(i){const p=(i-1)>>1;if(hk[p]<=k)break;hk[i]=hk[p];hv[i]=hv[p];i=p}hk[i]=k;hv[i]=v}
function pop(){const v=hv[0],k=hk[--hn],w=hv[hn];let i=0;for(;;){let c=2*i+1;if(c>=hn)break;if(c+1<hn&&hk[c+1]<hk[c])c++;if(hk[c]>=k)break;hk[i]=hk[c];hv[i]=hv[c];i=c}hk[i]=k;hv[i]=w;return v}
const T=new Float64Array(M),par=new Int32Array(M),pe=new Int32Array(M),done=new Uint8Array(M),ord=new Int32Array(M);let no=0;
const LOAD=.55;let year=1856,P,ph,fr;let nCalls=0;
function field(){hn=0;no=0;T.fill(1e18);done.fill(0);par.fill(-1);for(const g of gates)if(year>=g.y){const o=g.km*RAILC;T[N+g.c]=o;push(o,N+g.c);if(o+LOAD<T[g.c]){T[g.c]=o+LOAD;push(o+LOAD,g.c)}}
 while(hn){const k=hk[0],v=pop();if(done[v])continue;done[v]=1;ord[no++]=v;const isR=v>=N,c=isR?v-N:v;if(isR){if(k+LOAD<T[c]){T[c]=k+LOAD;par[c]=v;push(T[c],c)}for(let d=0;d<8;d++)if(rail[c*8+d]){const u=N+nb[c*8+d],t=k+dl[d]*RAILC;if(t<T[u]-1e-12){T[u]=t;par[u]=v;pe[u]=c*8+d;push(t,u)}}}else for(let d=0;d<8;d++){const u=nb[c*8+d];if(u<0)continue;const t=k+dl[d]*CART;if(t<T[u]-1e-12){T[u]=t;par[u]=v;push(t,u)}}}}
const fl=new Float64Array(M),cartk=new Float64Array(N),stn=new Int32Array(N),hd=new Float64Array(M);
const PRICE=28;let landGain=0;const edgeRev=new Float64Array(N*8);
const OPMIN=580,OPR=.66;
function evaluate(out){nCalls++;field();fl.fill(0);hd.fill(0);edgeRev.fill(0);landGain=0;
 for(let q=0;q<no;q++){const v=ord[q];if(v>=N)continue;const p=par[v];if(p<0){cartk[v]=0;stn[v]=-1}else if(p>=N){cartk[v]=0;stn[v]=v}else{const dx=Math.abs(v%W-p%W)+Math.abs((v/W|0)-(p/W|0));cartk[v]=cartk[p]+(dx==2?H*Math.SQRT2:H);stn[v]=stn[p]}
  const s=Math.max(0,1-(cartk[v]*CART)/PRICE);const pp=P[v]*s;landGain+=P[v]*fr/RAILC*PRICE*s*s/2;if(stn[v]>=0){fl[N+stn[v]]+=pp;hd[N+stn[v]]+=pp}}
 for(let q=no-1;q>=0;q--){const v=ord[q];if(HAUL<1e8||v<N||par[v]<0)continue;fl[par[v]]+=fl[v];edgeRev[pe[v]]+=fl[v]*fr*dl[pe[v]&7]}
 for(let q=0;q<no;q++){const v=ord[q];if(v<N||!hd[v])continue;const h=hd[v];let left=52,u=v;while(left>0&&par[u]>=0){const L=dl[pe[u]&7],m=Math.min(L,left);edgeRev[pe[u]]+=h*ph*m/52;left-=m;u=par[u]}
  if(HAUL<1e8){left=HAUL;u=v;while(left>0&&par[u]>=0){const L=dl[pe[u]&7],m=Math.min(L,left);edgeRev[pe[u]]+=h*fr*m;left-=m;u=par[u]}}}
 if(THR&&year>=1867&&WEST>=0&&deg[WEST]){const cs=new Set();for(let d=0;d<8;d++)if(rail[WEST*8+d])cs.add(rail[WEST*8+d]);const R=[];for(const c of cs){const r=thr(c);if(r)R.push(r)}
  if(!R.length){const r=thr(0);if(r)R.push(r)}if(R.length){const mn=Math.min(...R.map(r=>r.km)),ok=R.filter(r=>r.km<=1.15*mn);const q=interp(neb,year+FORE)*fr/ok.length;for(const r of ok)for(const e of r.e)edgeRev[e]+=q*dl[e&7]}}
 const cr=new Float64Array(ncomp+2);let sys=0;for(let i=0;i<N;i++)if(deg[i])for(let d=0;d<4;d++){const e=i*8+d,c=rail[e];if(!c)continue;const r=edgeRev[e]+edgeRev[nb[e]*8+d+4],L=dl[d];const net=r-Math.max(OPMIN*L,OPR*r);cr[c]+=net;sys+=net;if(out)out.push([i,nb[e],c,r/L])}
 return {cr,sys,land:landGain}}
const t2=new Float64Array(N),p2=new Int32Array(N),e2=new Int32Array(N);
function thr(c){hn=0;t2.fill(1e18);t2[WEST]=0;push(0,WEST);const G=new Map(gates.filter(g=>year>=g.y).map(g=>[g.c,g.km]));let best=1e18,b=-1;while(hn){const k=hk[0],v=pop();if(k>t2[v])continue;if(k>=best)break;if(G.has(v)&&k+G.get(v)<best){best=k+G.get(v);b=v}for(let d=0;d<8;d++){const r=rail[v*8+d];if(r&&(!c||r==c)){const u=nb[v*8+d],t=k+dl[d];if(t<t2[u]){t2[u]=t;p2[u]=v;e2[u]=v*8+d;push(t,u)}}}}if(b<0)return null;const e=[];for(let v=b;v!=WEST;v=p2[v])e.push(e2[v]);return{km:best,e}}
function lay(path,c){for(let k=1;k<path.length;k++){const a=path[k-1],b=path[k];for(let d=0;d<8;d++)if(nb[a*8+d]==b&&!rail[a*8+d]){rail[a*8+d]=c;rail[b*8+(d+4)%8]=c;deg[a]++;deg[b]++}}}
function plen(p){let s=0;for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k];const q=Math.abs(a%W-b%W)+Math.abs((a/W|0)-(b/W|0));s+=q==2?H*Math.SQRT2:H}return s}
const tw=new Float64Array(N),tp=new Int32Array(N),ta=new Float64Array(N),tb=new Float64Array(N);
const lineLog=[];
let V=null;
function values(){V=new Float64Array(N);const v=V;const G=gates.filter(g=>year>=g.y);const hl=y=>{let m=1e9,h=0;for(const q of G){const d=1.1*Math.hypot(cx(y)-cx(q.c),cy(y)-cy(q.c));if(d+q.km<m){m=d+q.km;h=d}}return Math.min(h,HAUL)};
 for(let y=0;y<N;y++){if(cty[y]<0||!P[y])continue;const s=deg[y]?H*.6:Math.min(cartk[y]||1e9,60);const r=Math.min(s,24);const val=P[y]*(ph+fr*hl(y))*(deg[y]?.5:1);const R=Math.floor(r/H);for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const d=Math.hypot(a,b)*H;if(d>=r)continue;const X=y%W+a,Y=(y/W|0)+b;if(X<0||Y<0||X>=W||Y>=HH)continue;const c=Y*W+X;if(cty[c]>=0)v[c]+=val*(1-d*CART/PRICE)/Math.max(1,2*Math.sqrt(Math.max(0,r*r-d*d))/H)}}}
function candidates(i,srcs,who,theta,mc){const v=V;
 const cost=(K0*i+OPMIN);hn=0;tw.fill(1e18);tp.fill(-1);const isS=new Uint8Array(N);for(const c of srcs){isS[c]=1;tw[c]=0;ta[c]=deg[c]?0:v[c];tb[c]=0;push(0,c)}
 while(hn){const k=hk[0],c=pop();if(k>tw[c])continue;for(let d=0;d<8;d++){const u=nb[c*8+d];if(u<0||isS[u]||rail[c*8+d])continue;const L=dl[d];const t=k+Math.max(.1*cost*L,cost*L-theta*v[u]);if(t<tw[u]){tw[u]=t;tp[u]=c;ta[u]=ta[c]+v[u];tb[u]=tb[c]+L*cost;push(t,u)}}}
 const L=[];for(let c=0;c<N;c++)if(tp[c]>=0&&tb[c]>0)L.push([ta[c]/tb[c],c]);L.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
 const pick=[];for(const[s,c]of L){if(pick.length>=mc)break;if(pick.some(q=>Math.hypot(cx(q[1])-cx(c),cy(q[1])-cy(c))<18))continue;pick.push([s,c])}
 // and the best line of each longer class, since long lines gather haul
 for(const mn of[60,120,240]){let b=null;for(const[s,c]of L)if(tb[c]>=mn*cost){b=[s,c];break}if(b)pick.push(b)}
 return pick.map(([s,c])=>{const p=[c];while(tp[p[p.length-1]]>=0)p.push(tp[p[p.length-1]]);p.reverse();return{p,who}})}
function throughCand(){if(!THR||year<1867)return[];const r=[];const mk=srcs=>{hn=0;tw.fill(1e18);tp.fill(-1);for(const s of srcs){tw[s]=0;push(0,s)}while(hn){const k=hk[0],c=pop();if(k>tw[c])continue;if(c==WEST)break;for(let d=0;d<8;d++){const u=nb[c*8+d];if(u<0||rail[c*8+d]||(deg[u]&&u!=WEST))continue;const t=k+dl[d];if(t<tw[u]){tw[u]=t;tp[u]=c;push(t,u)}}}if(tw[WEST]>1e17)return;const p=[WEST];while(tp[p[p.length-1]]>=0)p.push(tp[p[p.length-1]]);if(p.length>1)r.push({p:p.reverse(),who:-1})};
 const cs=new Map();for(let e=0;e<N*8;e++)if(rail[e]){if(!cs.has(rail[e]))cs.set(rail[e],new Set());cs.get(rail[e]).add(e>>3)}
 for(const s of cs.values())if(!s.has(WEST)&&s.size>8)mk(s);return r}
const hist={};const t0=Date.now();let lines=0;
function setYear(){P=popAt(year+FORE);const r=interp(perHead,year);ph=r*.1953;let S=0,Pp=0;const g=gates.filter(g=>year>=g.y);for(let i=0;i<N;i++)if(P[i]){let m=1e9,h=0;for(const q of g){const d=Math.hypot(cx(i)-cx(q.c),cy(i)-cy(q.c))*1.1;if(d+q.km<m){m=d+q.km;h=d}}S+=P[i]*Math.min(h,HAUL);Pp+=P[i]}
 if(THR&&year>=1867){let m=1e9,h=0;for(const q of g){const d=1.1*Math.hypot(cx(WEST)-cx(q.c),cy(WEST)-cy(q.c));if(d+q.km<m){m=d+q.km;h=d}}S+=interp(neb,year)*h}fr=(r*.8047)*Pp/S}
const snaps={};
for(year=1856;year<=1911;year+=STEP){setYear();const i=hurdle(year);let guard=0;
 while(guard++<400){const base=evaluate();values();const net=[],own=new Map();for(let c=0;c<N;c++)if(deg[c]){net.push(c);for(let d=0;d<8;d++){const r=rail[c*8+d];if(r){if(!own.has(r))own.set(r,new Set());own.get(r).add(c)}}}
  const G=gates.filter(g=>year>=g.y).map(g=>g.c);const C=[...(net.length?candidates(i,net,-1,1,MCAND):[]),...candidates(i,G,0,1,MCAND),...throughCand()];for(const[r,s]of own)C.push(...candidates(i,s,r,1,2));let best=null;
  for(const{p:seg,who}of C){const l=plen(seg);if(!l)continue;const cap=l*K0;const nc=ncomp+1;let S;if(who==0)S=[nc];else if(who>0)S=[who];else{S=new Set([nc]);for(const c of[seg[0],seg[seg.length-1]])for(let d=0;d<8;d++)if(rail[c*8+d])S.add(rail[c*8+d])}
   const sv=rail.slice(),sd=deg.slice();
   for(const c of S){ncomp=nc;lay(seg,c);const E=evaluate();ncomp=nc-1;rail.set(sv);deg.set(sd);
    const g=E.cr[c]-(base.cr[c]||0),lg=E.land-base.land,ret=(g+LAM*lg)/cap;if(!best||ret>best.ret+1e-9)best={ret,who:c,seg,l,priv:g/cap}}}
  if(!best||best.ret<i)break;if(best.who==ncomp+1)ncomp++;lay(best.seg,best.who);for(const c of best.seg)if(!born[c])born[c]=year;totkm+=best.l;lines++;lineLog.push([year,best.l|0,best.who,+best.ret.toFixed(3)])}
 hist[year]=Math.round(totkm);if([1861,1872,1881,1893,1911].includes(year))snaps[year]=Array.from(deg,d=>d?1:0)}
year=1911;setYear();const ed=[];const fin=evaluate(ed);const secs=(Date.now()-t0)/1000;
fs.writeFileSync(__dirname+'/../out_'+(arg.tag||'x')+'.json',JSON.stringify({W,HH,H,x0,y0,N,cty:[...cty],born:[...born],snaps,hist,ed,pc,lineLog,secs}));
console.log(JSON.stringify({args:arg,secs,evals:nCalls,lines,ncomp,cells:cty.filter(c=>c>=0).length,km:Object.fromEntries(Object.entries(hist).filter(([y])=>[1861,1865,1870,1875,1880,1884,1890,1900,1911].includes(+y))),gates:QUIET?0:gates.map(g=>[g.n,g.km|0]),sysNet:fin.sys/(totkm*K0)}));
