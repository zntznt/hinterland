const fs=require('fs');const D=JSON.parse(fs.readFileSync(__dirname+'/../pop/iowa.json'));
// distance of each place to track by snapshot year
const seg=D.rail.concat(D.near);const dist=(x,y,yr)=>{let m=1e9;for(const[Y,,,L]of seg)if(Y<=yr)for(let k=1;k<L.length;k++){const[a,b]=L[k-1],[c,d]=L[k];if(Math.min(a,c)-m>x||Math.max(a,c)+m<x||Math.min(b,d)-m>y||Math.max(b,d)+m<y)continue;const u=c-a,v=d-b,q=u*u+v*v,t=q?Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/q)):0;m=Math.min(m,Math.hypot(a+t*u-x,b+t*v-y))}return m};
const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:null};
for(const[y,snap]of[[1860,1861],[1870,1872],[1880,1881]]){const g={on:[],off:[]};for(const p of D.places){const v=p[3][y];if(!v)continue;const d=dist(p[1],p[2],snap);const later=dist(p[1],p[2],1911);g[d<=3?'on':'off'].push({n:p[0],v,e:p[3][1910]||0,later})}
 for(const k of['on','off']){const a=g[k];console.log(y,k,a.length,'median pop',med(a.map(z=>z.v)),'sum',a.reduce((s,z)=>s+z.v,0),'->1910',a.reduce((s,z)=>s+z.e,0),'median growth',med(a.map(z=>z.e/z.v))?.toFixed(2),'shrank',a.filter(z=>z.e<z.v).length,'listed 0 in 1910',a.filter(z=>!z.e).length)}
 // same size class 200-1500
 for(const k of['on','off']){const a=g[k].filter(z=>z.v>=300&&z.v<=1500);console.log('   300-1500',k,a.length,'median growth',med(a.map(z=>z.e/z.v))?.toFixed(2),'shrank',a.filter(z=>z.e<z.v).length)}
 console.log('   off:',g.off.sort((a,b)=>b.v-a.v).slice(0,14).map(z=>`${z.n} ${z.v}>${z.e} (${z.later.toFixed(0)}km in 1911)`).join('; '))}
const c=D.counties.map(c=>c[2]);// baseline: population density alone vs real track by county
const km={1872:new Float64Array(99),1911:new Float64Array(99)};const inP=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
for(const[Y,,,L]of D.rail)for(let k=1;k<L.length;k++){const x=(L[k][0]+L[k-1][0])/2,y=(L[k][1]+L[k-1][1])/2,l=Math.hypot(L[k][0]-L[k-1][0],L[k][1]-L[k-1][1]);const i=D.counties.findIndex(c=>inP(c[1],x,y));if(i<0)continue;if(Y<=1911)km[1911][i]+=l;if(Y<=1872)km[1872][i]+=l}
const area=D.counties.map(c=>{let s=0;const P=c[1];for(let i=0,j=P.length-1;i<P.length;j=i++)s+=(P[j][0]*P[i][1]-P[i][0]*P[j][1])/2;return Math.abs(s)});
function rank(a){const o=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]);const r=[];o.forEach((q,i)=>r[q[1]]=i);return r}
function cor(a,b){const n=a.length,ma=a.reduce((x,y)=>x+y)/n,mb=b.reduce((x,y)=>x+y)/n;let s=0,p=0,q=0;for(let i=0;i<n;i++){s+=(a[i]-ma)*(b[i]-mb);p+=(a[i]-ma)**2;q+=(b[i]-mb)**2}return s/Math.sqrt(p*q)}
for(const[y,t]of[[1872,2],[1911,6]]){const d=[...km[y]].map((v,i)=>v/area[i]),p=c.map((z,i)=>z[t]/area[i]);console.log(y,'baseline pop density vs real track: cor',cor(d,p).toFixed(2),'rank',cor(rank(d),rank(p)).toFixed(2))}
// Webb table IV: group miles, miles/100sqmi, miles/10k, revenue per mile
const G=[[7622,12.30,13.63,12392],[21481,19.88,12.91,16514],[23403,18.66,24.38,9273],[11894,8.53,20.71,5250],[22672,7.57,21.05,5323],[43448,11.73,34.31,6727],[10930,2.64,66.49,5233],[23775,6.51,37.80,5363],[12233,3.74,30.78,4664],[15889,2.09,51.13,6349]];
const X=G.map(g=>Math.log(g[1]*g[3])),Y=G.map(g=>Math.log(g[1]));const b=cor(X,Y);const sd=a=>{const m=a.reduce((x,y)=>x+y)/a.length;return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length)};console.log('groups: ln(miles/area) on ln(revenue/area): slope',(b*sd(Y)/sd(X)).toFixed(2),'R2',(b*b).toFixed(2));
const Pd=G.map(g=>Math.log(g[1]/g[2]));const b2=cor(Pd,Y);console.log('on ln(pop density): slope',(b2*sd(Y)/sd(Pd)).toFixed(2),'R2',(b2*b2).toFixed(2));
