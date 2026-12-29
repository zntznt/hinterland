// ages 0-4,5-9..80-84,85+ (18). England death rates by age 1891-95, mean of sexes (Newsholme p103)
const mid=[57.05,4.5,2.6,4.0,5.1,6.95,6.95,11.25,11.25,17.55,17.55,33.05,33.05,67.35,67.35,143,143,277].map(v=>v/1000);
const surv=th=>{ // L(x) person-years, survivors
  let l=1,L=[],e=0;for(let i=0;i<18;i++){const m=mid[i]*th;let n;if(i==17){L.push(l/m);e+=l/m;break}
    const a=i?2.5:1.4,q=Math.min(.99,5*m/(1+(5-a)*m));n=l*(1-q);const y=(l-n)/m;L.push(y);e+=y;l=n}return{L,e}};
const theta=e0=>{let a=.1,b=6;for(let i=0;i<50;i++){const c=(a+b)/2;surv(c).e>e0?a=c:b=c}return a};
console.log('e0 of standard',surv(1).e.toFixed(1));
const CBR={1840:48.3,1850:43.3,1860:41.4,1870:38.3,1880:35.2,1890:31.5,1900:30.1,1910:29.2},E0={1840:39.5,1850:39.5,1860:43.6,1870:45.2,1880:40.5,1890:46.8,1900:51.8,1910:54.6};
const it=(T,y)=>{const a=Math.floor(y/10)*10,b=Math.min(1910,a+10);return T[a]+(T[b]-T[a])*(y-a)/10};
const AG=[.06,.06,.06,.17,.22,.19,.13,.05,.03,.01,.01,.005,.005,0,0,0,0,0]; // ~3/4 aged 16-40 (HW)
const FAM=[.13,.12,.10,.11,.13,.12,.09,.07,.05,.03,.02,.015,.01,.005,0,0,0,0]; // families: settlers = US age mix-ish
const norm=a=>{const s=a.reduce((x,y)=>x+y);return a.map(v=>v/s)};
export function run({P0,y0,Lstar,c,cout=c,step=5,ages=AG,stock='S'}){
  let ag=norm(FAM).map(v=>v*P0),S=P0,out=[];
  for(let y=y0;y<=1910;y+=step){
    const P=ag.reduce((a,b)=>a+b,0);const u=ag[0]+ag[1]+ag[2];out.push([y,Math.round(P),+(u/P).toFixed(3),+(S/P).toFixed(2)]);
    if(y>=1910)break;
    const ym=y+step/2,sv=surv(theta(it(E0,ym)));
    // within-step yearly migration on aggregate
    let p=P,s=S,mig=0;const n=it(CBR,ym)/1000,d=ag.reduce((a,b,i)=>a+b*mid[i]*theta(it(E0,ym)),0)/P;
    for(let k=0;k<step*10;k++){const g=1-p/Lstar(y);const M=.1*(g>0?c*(stock=='S'?s:p)*g:cout*p*g);mig+=M;s+=Math.max(0,M)-s*d*.1+Math.min(0,M)*s/p;p+=p*(n-d)*.1+M}
    const B=n*(P+p)/2*step,nx=Array(18).fill(0);
    nx[0]=B*sv.L[0]/5;for(let i=0;i<17;i++)nx[i+1]+=ag[i]*(i==16?sv.L[17]/(sv.L[16]+sv.L[17]):sv.L[i+1]/sv.L[i]);nx[17]+=ag[17]*Math.exp(-step*mid[17]);
    const w=norm(ages);ag=nx.map((v,i)=>Math.max(0,v+mig*w[i]));S=s;
  }return out}
const R={Iowa:{1840:43112,1850:192214,1860:674913,1870:1194020,1880:1624615,1890:1912297,1900:2231853,1910:2224771},Kansas:{1860:107206,1870:364399,1880:996096,1890:1428108,1900:1470495,1910:1690949},Nebraska:{1860:28841,1870:122993,1880:452402,1890:1062656,1900:1066300,1910:1192214}};
const LS={Iowa:2.16e6,Kansas:1.691e6,Nebraska:1.192e6};
for(const [nm,r] of Object.entries(R))for(const c of[.02,.079,.127])for(const stock of['S','P']){
  const ys=Object.keys(r).map(Number),o=run({P0:r[ys[0]],y0:ys[0],Lstar:()=>LS[nm],c,stock});
  let e=0,k=0;const line=ys.map(y=>{const m=o.find(v=>v[0]==y);if(y>ys[0]){e+=Math.log(m[1]/r[y])**2;k++}return (m[1]/1000).toFixed(0)+'/'+(r[y]/1000).toFixed(0)});
  console.log(nm,'c',c,stock,line.join('  '),'rms ln',Math.sqrt(e/k).toFixed(2),'1910 <15',o.at(-1)[2],'born outside',o.at(-1)[3])}
console.log('--- checks');
for(const [t,o] of [['step5',{}],['step1?',{step:1}],['settler ages',{ages:FAM}],['c=0 natural only',{c:0}],['net .079',{c:.079}]]){
 const res=Object.keys(R).map(nm=>{const r=R[nm],y0=+Object.keys(r)[0];const x=run({P0:r[y0],y0,Lstar:()=>LS[nm],c:.127,...(t=='step1?'?{}:o)}).at(-1);return nm+' '+x.slice(1).join(' ')});console.log(t,res.join(' | '))}
// delayed-L* : Iowa 1850 start with S=P
for(const y of[1850,1860]){const o=run({P0:R.Iowa[y],y0:y,Lstar:()=>2.16e6,c:.127});console.log('Iowa from',y,o.filter(v=>v[0]%10==0).map(v=>v[0]+':'+(v[1]/1e3).toFixed(0)).join(' '))}
// L* 20% lower/higher
for(const f of[.8,1.2]){const o=run({P0:43112,y0:1840,Lstar:()=>2.16e6*f,c:.127});console.log('L*x',f,o.filter(v=>v[0]%10==0).map(v=>(v[1]/1e3).toFixed(0)).join(' '))}
