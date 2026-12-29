import fs from 'fs'; import zlib from 'zlib';
const D=process.argv[2];
function png(f){const b=fs.readFileSync(f);let p=8,w,h,ct,id=[];while(p<b.length){const n=b.readUInt32BE(p),t=b.toString('ascii',p+4,p+8),d=b.subarray(p+8,p+8+n);if(t=='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9]}if(t=='IDAT')id.push(d);p+=12+n}
 const bp=ct==6?4:3,r=zlib.inflateSync(Buffer.concat(id)),o=new Uint8Array(w*h*bp),s=w*bp;
 for(let y=0;y<h;y++){const f=r[y*(s+1)];for(let x=0;x<s;x++){const a=x>=bp?o[y*s+x-bp]:0,u=y?o[(y-1)*s+x]:0,c=x>=bp&&y?o[(y-1)*s+x-bp]:0;let q=0;if(f==1)q=a;else if(f==2)q=u;else if(f==3)q=(a+u)>>1;else if(f==4){const z=a+u-c,A=Math.abs(z-a),B=Math.abs(z-u),C=Math.abs(z-c);q=A<=B&&A<=C?a:B<=C?u:c}o[y*s+x]=r[y*(s+1)+1+x]+q}}
 return{o,bp}}
const X0=131,Y0=89,W=5*256,H=3*256,Z=new Float32Array(W*H);
for(let x=0;x<5;x++)for(let y=0;y<3;y++){const{o,bp}=png(`${D}/${X0+x}-${Y0+y}.png`);for(let j=0;j<256;j++)for(let i=0;i<256;i++){const k=(j*256+i)*bp;Z[(y*256+j)*W+x*256+i]=o[k]*256+o[k+1]+o[k+2]/256-32768}}
const lat=y=>Math.atan(Math.sinh(Math.PI*(1-2*(Y0*256+y)/65536)))*180/Math.PI;
const res=y=>156543.034/256*Math.cos(lat(y)*Math.PI/180);
const px=(lo,la)=>{const x=(lo+180)/360*65536-X0*256,r=la*Math.PI/180,y=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*65536-Y0*256;return[Math.round(x),Math.round(y)]};
const L={Q188:'de',Q150:'fr',Q652:'it',Q1366643:'de'};// others: all Romansh varieties
const m=new Map();for(const l of fs.readFileSync(D+'/ch.csv','utf8').trim().split('\n').slice(1)){const[a,c,q]=l.trim().split(',');const g=c.match(/Point\(([\d.]+) ([\d.]+)\)/);if(!g)continue;const e=m.get(a)||{lo:+g[1],la:+g[2],s:new Set()};e.s.add(L[q.split('/').pop()]||'rm');m.set(a,e)}
let P=[...m.values()].filter(e=>e.s.size==1).map(e=>({...e,l:[...e.s][0]}));
for(const e of P)[e.x,e.y]=px(e.lo,e.la);
P=P.filter(e=>e.x>0&&e.y>0&&e.x<W&&e.y<H);
const cnt={};P.forEach(e=>cnt[e.l]=(cnt[e.l]||0)+1);console.log('communes with one language',P.length,cnt,'z test',Z[P[0].y*W+P[0].x]|0);
// Naismith hours: 5 km/h, 1 m up = 8 m along; mean of both directions
const N=W*H;function dij(s){const d=new Float32Array(N).fill(1e9);const hp=[[0,s]];d[s]=0;const K=[],V=[];let n=0;
 const push=(k,v)=>{let i=n++;while(i){const p=(i-1)>>1;if(K[p]<=k)break;K[i]=K[p];V[i]=V[p];i=p}K[i]=k;V[i]=v};
 const pop=()=>{const v=V[0],k=K[0];n--;if(n){const kk=K[n],vv=V[n];let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&K[c+1]<K[c])c++;if(K[c]>=kk)break;K[i]=K[c];V[i]=V[c];i=c}K[i]=kk;V[i]=vv}return[k,v]};
 push(0,s);while(n){const[k,v]=pop();if(k>d[v])continue;if(k>30)break;const x=v%W,y=(v/W)|0,r=res(y)/1000;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;const u=Y*W+X,c=(r*(a&&b?1.4142:1)+4*Math.abs(Z[u]-Z[v])/1000)/5;if(k+c<d[u]){d[u]=k+c;push(k+c,u)}}}return d}
let seed=7;const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
const S=[...P].sort(()=>rnd()-.5).slice(0,150);const pairs=[];
for(const a of S){const d=dij(a.y*W+a.x);for(const b of P){if(a===b)continue;const la=(a.la+b.la)/2*Math.PI/180,km=Math.hypot((a.lo-b.lo)*111.32*Math.cos(la),(a.la-b.la)*110.57),h=d[b.y*W+b.x];if(km<=100&&h<1e8)pairs.push([km,h,a.l==b.l?1:0,a,b])}}
console.log('pairs under 100 km',pairs.length,'same',pairs.filter(p=>p[2]).length/pairs.length);
function auc(f,ps){const s=ps.map(p=>[f(p),p[2]]).sort((a,b)=>a[0]-b[0]);let r=0,n1=0;s.forEach((e,i)=>{if(e[1]){r+=i+1;n1++}});const n0=s.length-n1;return 1-(r-n1*(n1+1)/2)/(n1*n0)}
function logit(fs_,ps){const k=fs_.length+1;let w=Array(k).fill(0);const Xs=ps.map(p=>[1,...fs_.map(f=>f(p))]);let ll;for(let it=0;it<25;it++){const g=Array(k).fill(0),Hh=[...Array(k)].map(()=>Array(k).fill(0));ll=0;ps.forEach((p,i)=>{const x=Xs[i],z=x.reduce((s,v,j)=>s+v*w[j],0),q=1/(1+Math.exp(-z));ll+=p[2]?Math.log(q+1e-12):Math.log(1-q+1e-12);for(let a=0;a<k;a++){g[a]+=(p[2]-q)*x[a];for(let b=0;b<k;b++)Hh[a][b]+=q*(1-q)*x[a]*x[b]}});
 const A=Hh.map((r,i)=>[...r,g[i]]);for(let i=0;i<k;i++){for(let j=0;j<k;j++)if(j!=i){const f=A[j][i]/A[i][i];for(let c=i;c<=k;c++)A[j][c]-=f*A[i][c]}}w=w.map((v,i)=>v+A[i][k]/A[i][i])}
 const m=ps.reduce((s,p)=>s+p[2],0)/ps.length,l0=ps.length*(m*Math.log(m)+(1-m)*Math.log(1-m));return{w:w.map(v=>+v.toFixed(4)),R2:+(1-ll/l0).toFixed(3)}}
const km=p=>p[0],hr=p=>p[1],rep=(n,ps)=>console.log(n,ps.length,'AUC km',auc(km,ps).toFixed(3),'AUC h',auc(hr,ps).toFixed(3),'logit km',JSON.stringify(logit([km],ps)),'h',JSON.stringify(logit([hr],ps)),'both',JSON.stringify(logit([km,hr],ps)));
rep('all',pairs);
rep('de/fr only',pairs.filter(p=>/de|fr/.test(p[3].l)&&/de|fr/.test(p[4].l)));
rep('de/it only',pairs.filter(p=>/de|it/.test(p[3].l)&&/de|it/.test(p[4].l)));
rep('de/rm only',pairs.filter(p=>/de|rm/.test(p[3].l)&&/de|rm/.test(p[4].l)));
for(const[lo,hi]of[[0,10],[10,20],[20,40],[40,60],[60,100]]){const q=pairs.filter(p=>p[0]>=lo&&p[0]<hi),me=f=>{const a=q.filter(f).map(p=>p[1]/p[0]*5).sort((a,b)=>a-b);return a.length+' detour '+(a[a.length>>1]||0).toFixed(2)};
 console.log(lo,hi,'same share',(q.filter(p=>p[2]).length/q.length).toFixed(2),'same',me(p=>p[2]),'| de-fr',me(p=>!p[2]&&/de|fr/.test(p[3].l)&&/de|fr/.test(p[4].l)),'| de-it',me(p=>!p[2]&&/de|it/.test(p[3].l)&&/de|it/.test(p[4].l)),'| de-rm',me(p=>!p[2]&&/de|rm/.test(p[3].l)&&/de|rm/.test(p[4].l)))}
console.log('--- within distance bands: AUC of hours for same language');
for(const[nm,re]of[['de/fr',/de|fr/],['de/it',/de|it/],['all',/./]])for(const[lo,hi]of[[10,20],[20,40],[40,60]]){const q=pairs.filter(p=>p[0]>=lo&&p[0]<hi&&re.test(p[3].l)&&re.test(p[4].l));const dn=q.filter(p=>!p[2]).length;if(dn<30)continue;
 const bs=[];for(let b=0;b<60;b++){const w=new Map();for(let i=0;i<S.length;i++){const s=S[(rnd()*S.length)|0];w.set(s,(w.get(s)||0)+1)}const r=[];for(const p of q){const n=w.get(p[3])||0;for(let i=0;i<n;i++)r.push(p)}const v=auc(hr,r);if(v===v)bs.push(v)}bs.sort((a,b)=>a-b);
 console.log(nm,lo,hi,'pairs',q.length,'different',dn,'AUC',auc(hr,q).toFixed(3),'95%',bs[1].toFixed(2),bs[58].toFixed(2))}
// at what hours is a pair 50% same?
