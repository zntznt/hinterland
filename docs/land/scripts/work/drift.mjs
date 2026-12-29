// 483x302 km, 12 km cells. Words copied from the contact kernel, replaced at Swadesh's rate.
const NX=40,NY=25,N=NX*NY,C=12.1,V=100,T=25;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function run({years,sig,ridge=0,entries=1,seed=1,state=0,n=30,ret=.86}){const R=rng(seed);
 // ridge: a north-south mountain belt 5 cells wide costing `ridge` times more to cross
 const cost=x=>(x>=18&&x<=22)?1+ridge:1;const pos=[0];for(let x=1;x<NX;x++)pos[x]=pos[x-1]+C*(cost(x)+cost(x-1))/2;
 const ker=[];const D=(i,j)=>Math.hypot(pos[i%NX]-pos[j%NX],((i/NX|0)-(j/NX|0))*C);
 // variance per axis sig^2: cell kernel integrated by sampling a 3x3..5x5 neighbourhood
 for(let i=0;i<N;i++){const a=[];let s=0;const x=i%NX,y=i/NX|0;for(let X=Math.max(0,x-3);X<=Math.min(NX-1,x+3);X++)for(let Y=Math.max(0,y-3);Y<=Math.min(NY-1,y+3);Y++){const j=Y*NX+X,g=Math.exp(-(D(i,j)**2)/(2*sig*sig));if(g>1e-6||i==j){s+=g;a.push([j,s])}}for(const e of a)e[1]/=s;ker.push(a)}
 let nx=1e6;const mu=1-Math.pow(ret,T/1000);
 let A=[];for(let i=0;i<N;i++){const e=entries==1?0:((i%NX)<20?0:1);A.push(Int32Array.from({length:V},(_,v)=>e*1000+v))}
 const cap=12*NX+20>N?0:12*NX+10;
 for(let t=0;t<years/T;t++){const B=A.map(a=>new Int32Array(V));for(let i=0;i<N;i++)for(let v=0;v<V;v++){let u=R();if(u<mu/1&&R()<1){B[i][v]=nx++;continue}
   if(state&&R()<state){B[i][v]=A[cap][v];continue}
   const q=R(),k=ker[i];let a=0;while(k[a][1]<q)a++;B[i][v]=A[k[a][0]][v]}A=B}
 const sim=(i,j)=>{let s=0;for(let v=0;v<V;v++)s+=A[i][v]==A[j][v];return s/V};
 const mid=12*NX;const f=[1,2,4,8,16,30].map(d=>{let s=0,n=0;for(let y=0;y<NY;y++)for(let x=0;x+d<NX;x++){s+=sim(y*NX+x,y*NX+x+d);n++}return +(s/n).toFixed(2)});
 let cross=0,wit=0;for(let y=0;y<NY;y++){cross+=sim(y*NX+16,y*NX+24)/NY;wit+=(sim(y*NX+4,y*NX+12)+sim(y*NX+28,y*NX+36))/2/NY}
 return{f,cross:+cross.toFixed(2),wit:+wit.toFixed(2)}}
const t0=Date.now();
for(const[n,o]of Object.entries({
 'young 500 y, flat':{years:500,sig:8},'1000 y, flat':{years:1000,sig:8},'2000 y, flat':{years:2000,sig:8},'4000 y, flat':{years:4000,sig:8},'8000 y, flat':{years:8000,sig:8},
 '4000 y, sig 16':{years:4000,sig:16},'4000 y, ridge x4':{years:4000,sig:8,ridge:3},'2 peoples 1000 y flat':{years:1000,sig:8,entries:2},'2 peoples 1000 y ridge':{years:1000,sig:8,entries:2,ridge:3},'4000 y, 5% from capital':{years:4000,sig:8,state:.05},'4000 y, 1% from capital':{years:4000,sig:8,state:.01}})){const r=run(o);console.log(n.padEnd(26),'shared words at 12,24,48,97,194,363 km',JSON.stringify(r.f),'97 km across belt',r.cross,'same side',r.wit)}
console.log('ms',Date.now()-t0);
