const fs=require('fs');const D=JSON.parse(fs.readFileSync(__dirname+'/../pop/iowa.json'));
const off={1861:1054,1865:1363,1870:4317,1875:6196,1880:8009,1884:11666,1890:13545,1900:14782,1911:15700};
function rank(a){const o=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]);const r=[];for(let i=0;i<o.length;){let j=i;while(j<o.length&&o[j][0]==o[i][0])j++;for(let k=i;k<j;k++)r[o[k][1]]=(i+j-1)/2;i=j}return r}
function cor(a,b){const n=a.length,ma=a.reduce((x,y)=>x+y)/n,mb=b.reduce((x,y)=>x+y)/n;let s=0,p=0,q=0;for(let i=0;i<n;i++){s+=(a[i]-ma)*(b[i]-mb);p+=(a[i]-ma)**2;q+=(b[i]-mb)**2}return s/Math.sqrt(p*q)}
for(const tag of process.argv.slice(2)){const O=JSON.parse(fs.readFileSync(__dirname+'/../out_'+tag+'.json'));const{W,HH,H,x0,y0,N,cty}=O;const cx=i=>x0+(i%W+.5)*H,cy=i=>y0+((i/W|0)+.5)*H;
 const realBy=yr=>{const f=new Uint8Array(N),km=new Float64Array(99);for(const[y,ex,nm,L]of D.rail)if(y<=yr)for(let k=1;k<L.length;k++){const[a,b]=L[k-1],[c,d]=L[k],l=Math.hypot(c-a,d-b),n=Math.ceil(l/1)||1;for(let q=0;q<=n;q++){const i=Math.floor((a+(c-a)*q/n-x0)/H),j=Math.floor((b+(d-b)*q/n-y0)/H),z=j*W+i;if(cty[z]>=0){f[z]=1;km[cty[z]]+=l/(n+1)}}}return{f,km}};
 const within=(A,B,r)=>{let n=0,h=0;const R=Math.ceil(r/H);for(let i=0;i<N;i++)if(A[i]){n++;let ok=0;for(let a=-R;a<=R&&!ok;a++)for(let b=-R;b<=R;b++){const X=i%W+a,Y=(i/W|0)+b;if(X>=0&&Y>=0&&X<W&&Y<HH&&Math.hypot(a,b)*H<=r&&B[Y*W+X]){ok=1;break}}h+=ok}return h/n};
 const land=cty.map(c=>c>=0?1:0);const res={tag};
 for(const y of[1872,1911]){const R=realBy(y),tot=R.km.reduce((a,b)=>a+b);
  // model at the same length
  let my=1911;if(y<1911)for(const k in O.hist)if(O.hist[k]>=tot){my=+k;break}
  const Mf=O.born.map(b=>b&&b<=my?1:0),r=H*1.01;const Mm=Mf.slice();for(let i=0;i<N;i++)Mm[i]=0;
  // chance: share of all land that near; mirrored model
  let mir=[],mk=0;for(const m of[i=>(i/W|0)*W+(W-1-i%W),i=>(HH-1-(i/W|0))*W+i%W]){const B=new Uint8Array(N);for(let i=0;i<N;i++)if(Mf[i]&&land[m(i)])B[m(i)]=1;mir.push(within(B,R.f,r))}
  const mkm=new Float64Array(99);for(const[a,b,c]of O.ed)if(Math.max(O.born[a],O.born[b])<=my){const l=Math.hypot(cx(a)-cx(b),cy(a)-cy(b))/2;mkm[cty[a]]+=l;mkm[cty[b]]+=l}
  const ar=new Float64Array(99);cty.forEach(c=>{if(c>=0)ar[c]+=H*H});const dR=[...R.km].map((v,i)=>v/ar[i]),dM=[...mkm].map((v,i)=>v/ar[i]);
  const pl=[];D.places.forEach((p,k)=>{const v=p[3][y==1872?1870:1910]||0;if(v)pl.push([v,O.pc[k]])});const near=(B,c)=>{const t=new Uint8Array(N);t[c]=1;return within(t,B,H*.9)};
  const sv=mn=>{const q=pl.filter(p=>p[0]>=mn);let a=0,b=0,ab=0;for(const[v,c]of q){const m=near(Mf,c),z=near(R.f,c);a+=m;b+=z;ab+=m&&z}return[q.length,b,a,ab]};
  res[y]={realKm:tot|0,modelYear:my,modelKm:O.hist[my],modelNearReal:+within(Mf,R.f,r).toFixed(2),realNearModel:+within(R.f,Mf,r).toFixed(2),chance:+within(land,R.f,r).toFixed(2),mirror:mir.map(x=>+x.toFixed(2)),countyCor:+cor(dR,dM).toFixed(2),countyRank:+cor(rank(dR),rank(dM)).toFixed(2),'towns>=1000 [n,real,model,both]':sv(1000),'>=2500':sv(2500)}}
 // date of first service
 const rb=new Int16Array(N);for(const y of[1911,1903,1898,1893,1889,1881,1877,1872,1868,1863,1861,1858,1856]){const f=realBy(y).f;for(let i=0;i<N;i++)if(f[i])rb[i]=y}
 const a=[],b=[];D.places.forEach((p,k)=>{if((p[3][1910]||0)>=1000){const c=O.pc[k];if(rb[c]&&O.born[c]){a.push(rb[c]);b.push(O.born[c])}}});res.dateRank=[a.length,+cor(rank(a),rank(b)).toFixed(2)];
 res.lenMAPE=Object.entries(off).map(([y,v])=>[y,+(O.hist[y]/v).toFixed(2)]).join(' ');const E=O.ed.map(e=>e[3]*1.609).sort((x,y)=>x-y);res.revPerMile=[.1,.5,.9].map(q=>E[E.length*q|0]|0);res.degree3=(()=>{const g={};for(const[a,b]of O.ed){g[a]=(g[a]||0)+1;g[b]=(g[b]||0)+1}const v=Object.values(g);return{junctions:v.filter(x=>x>2).length,ends:v.filter(x=>x==1).length}})();
 console.log(JSON.stringify(res,null,0).replace(/("18|"19|"date|"len)/g,'\n  $1'))}
