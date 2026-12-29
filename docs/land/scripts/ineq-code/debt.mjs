// tenant debt test, Dougherty County, Georgia. No fitted value.
const price={1890:8.6,1891:7.3,1892:8.4,1893:7.5,1894:5.9,1895:8.2,1896:7.3,1897:5.6,1898:4.9,1899:7.6,1900:9.3,1901:8.1,1902:8.2,1903:12.2,1904:8.7,1905:10.9,1906:10.0,1909:14.3,1910:14.7,1911:9.7};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
const FOOD=12*(30*.065+1.10), FOODcr=12*(30*.10+2.00), SHARE=.51;
function run({rentLb=800,rentShare=.25,mark=FOODcr/FOOD,sig=.41,seed=.15,from=1898,to=1898,carry=0,n=16000,perm=0,food=SHARE}){
  const mean=rentLb/rentShare,r=rng(7);const debt=new Float64Array(n);const fixed=Array.from({length:n},()=>gauss(r));let out;
  for(let y=from;y<=to;y++){const p=price[y]/100;if(!p)continue;let d=0,dv=0,pf=0,pv=0,net=0;
    for(let i=0;i<n;i++){const z=Math.sqrt(perm)*fixed[i]+Math.sqrt(1-perm)*gauss(r);
      const lb=mean*Math.exp(sig*z-sig*sig/2);
      const inc=lb*p*(1+seed)-rentLb*p-FOOD/food*mark-debt[i]*(1+carry);net+=inc;
      debt[i]=Math.max(0,-inc); if(inc<0){d++;dv-=inc}else{pf++;pv+=inc}}
    out={y,inDebt:(100*d/n).toFixed(0)+'%',avgDebt:(dv/Math.max(d,1)).toFixed(0),avgGain:(pv/Math.max(pf,1)).toFixed(0),mean:(net/n).toFixed(0)};}
  return out}
console.log('food cash',FOOD,'credit',FOODcr,'markup',FOODcr/FOOD,'budget cash',FOOD/SHARE,'credit',FOODcr/SHARE);
console.log('REAL 1898: 58% in debt, 17% zero, 25% gain; avg debt 80, avg gain 21; mean',(1600-14000)/300);
const s=(l,o)=>console.log(l,JSON.stringify(run(o)));
s('1898 store credit',{});for(const q of[.2,.3])s('  rent share '+q,{rentShare:q});for(const q of[.3,.5])s('  sigma '+q,{sig:q});s('  food share .40',{food:.40});s('  food share .60',{food:.60});
s('1898 cash price',{mark:1});s('1898 at 8%',{mark:1.08});s('1898 at 18%',{mark:1.18});
for(const y of[1896,1899,1903,1909,1911]){s(y+' store',{from:y,to:y});s(y+' 8%',{from:y,to:y,mark:1.08})}
for(const perm of[0,.5]){s('carry 1890-98 0% perm '+perm,{from:1890,perm});s('carry 1890-98 store rate perm '+perm,{from:1890,carry:.64,perm});s('carry 1890-98 all at 8% perm '+perm,{from:1890,carry:.08,mark:1.08,perm})}
// break-even price for the mean household
for(const m of[1,1.08,1.18,1.64]){console.log('breakeven c/lb, markup',m,(100*FOOD/SHARE*m/(3200*1.15-800)).toFixed(1))}
// contracts: gap between tenure classes at same crop value; and timing
let t=performance.now();for(let k=0;k<4;k++)run({n:16000,from:1890,to:1911});console.log('ms for 16000 households x ~80 years',(performance.now()-t).toFixed(0));
for(const n of[500,2000,8000,32000])s('n='+n,{n});
// Long-Ferrie: sons of unskilled fathers
const M={'Britain 1851-81':[9,54,21,386,395],'US 1850-80':[27,3,35,40,24],'US 1880-1900':[29,22,43,95,79]};
for(const k in M){const t=M[k].reduce((a,b)=>a+b);console.log(k,'n',t,'stay',(100*M[k][4]/t).toFixed(0),'white collar',(100*(M[k][0]+M[k][1])/t).toFixed(0),'farmer',(100*M[k][2]/t).toFixed(0))}
const W={'Britain':[[20,15,1,19,6],[19,49,7,124,26]],'US 1880-1900':[[86,51,22,51,32],[13,11,5,10,2]]};
for(const k in W){let a=0,b=0;for(const c of W[k]){a+=c[0]+c[1];b+=c.reduce((x,y)=>x+y)}console.log(k,'white-collar sons of white-collar fathers',(100*a/b).toFixed(0),'n',b)}
// r-g against top 1% wealth share about 1910
const D={GBR:[6.32,1.88,68.5],FRA:[5.71,1.62,54.1],SWE:[7.57,2.46,63.3],DEU:[6.70,2.75,51.9],USA:[8.03,3.86,35.5],DNK:[6.81,2.62,32.2],ITA:[6.19,1.61,44.5],JPN:[14.14,2.41,46.1],AUS:[10.05,3.38,41.3],NOR:[4.43,2.17,56.6]};
const cor=(x,y)=>{const m=a=>a.reduce((p,q)=>p+q)/a.length,a=m(x),b=m(y);let u=0,v=0,w=0;x.forEach((q,i)=>{u+=(q-a)*(y[i]-b);v+=(q-a)**2;w+=(y[i]-b)**2});return u/Math.sqrt(v*w)};
const V=Object.values(D);console.log('corr(r-g, top1)',cor(V.map(v=>v[0]-v[1]),V.map(v=>v[2])).toFixed(2),'no JPN',cor(V.filter(v=>v[0]<14).map(v=>v[0]-v[1]),V.filter(v=>v[0]<14).map(v=>v[2])).toFixed(2),'corr(g,top1)',cor(V.map(v=>v[1]),V.map(v=>v[2])).toFixed(2));
// max Gini
for(const a of[1,1.5,2,2.2,3,5])console.log('alpha',a,'Gmax',(100*(a-1)/a*(1)).toFixed(0));
