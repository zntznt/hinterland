// two languages, conformity copying (Burridge p(m)=m^b/sum; with status s as in Abrams-Strogatz)
const C=6,NX=80,NY=12;
function run({b=1.31,s=.5,sig=6.8,belt=0,dens=1,gens=30,x0=34}){ // belt: extra crossing cost, dens: density in belt
 const inB=x=>x>=38&&x<=43,pos=[0];for(let x=1;x<NX;x++)pos[x]=pos[x-1]+C*(1+(inB(x)?belt:0));
 const rho=x=>inB(x)?dens:1;let f=[...Array(NX)].map((_,x)=>x<x0?1:0);const tr=[];
 // uniform north-south, so one dimension is exact
 const front=()=>f.reduce((a,v)=>a+v,0)*C;const w=()=>{let a,b_;for(let x=1;x<NX;x++){if(f[x-1]>=.9&&f[x]<.9)a=pos[x-1]+(pos[x]-pos[x-1])*(f[x-1]-.9)/(f[x-1]-f[x]);if(f[x-1]>=.1&&f[x]<.1)b_=pos[x-1]+(pos[x]-pos[x-1])*(f[x-1]-.1)/(f[x-1]-f[x])}return b_-a};
 for(let g=0;g<=gens;g++){if(g%20==0)tr.push(Math.round(front()));f=f.map((_,x)=>{let n=0,d=0;for(let X=0;X<NX;X++){const k=rho(X)*Math.exp(-((pos[x]-pos[X])**2)/2/sig/sig);n+=k*f[X];d+=k}const m=n/d,A=s*m**b,B=(1-s)*(1-m)**b;return A/(A+B)})}
 return{'front km at gens every 20':tr,width10_90_km:Math.round(w())}}
for(const sig of[6.8,16])for(const b of[1.1,1.31])console.log('flat sig',sig,'b',b,JSON.stringify(run({sig,b,gens:30,x0:40})));
for(const s of[.52,.55])console.log('status',s,JSON.stringify(run({s})));
for(const o of[{belt:1},{belt:3},{dens:.1},{belt:1,dens:.1},{belt:3,dens:.1}])console.log('status .55, 36 km belt',JSON.stringify(o),JSON.stringify(run({s:.55,...o,gens:80})));
