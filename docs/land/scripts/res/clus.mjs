let s=1912;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const W=483,H=302;
// mass of neighbours in each ring, Carlson 1991
const g=(c,p,a,b)=>2*Math.PI*c/(2-p)*(b**(2-p)-a**(2-p));
const m1=g(.46,1.17,1,15),m2=g(.08,.83,15,1000);console.log('neighbours 1-15 km',m1,'15-1000',m2);
const rad=()=>{const u=R()*(m1+m2);const f=(p,a,b,v)=>(a**(2-p)+v*(b**(2-p)-a**(2-p)))**(1/(2-p));return u<m1?f(1.17,1,15,u/m1):f(.83,15,1000,(u-m1)/m2)};
function field(N){const P=[[R()*W,R()*H]];while(P.length<N){const q=P[R()*P.length|0],r=rad(),t=R()*6.283185;const x=q[0]+r*Math.cos(t),y=q[1]+r*Math.sin(t);if(x>=0&&x<W&&y>=0&&y<H)P.push([x,y])}return P}
const t0=Date.now();const edges=[1,2,4,8,15,30,60,120],C=Array(7).fill(0),A=Array(7).fill(0);let runs=40,N=500;
for(let k=0;k<runs;k++){const P=field(N);for(const a of P){if(a[0]<60||a[0]>W-60||a[1]<60||a[1]>H-60)continue;for(let i=0;i<7;i++){if(edges[i+1]<=60)A[i]+=Math.PI*(edges[i+1]**2-edges[i]**2)}for(const b of P){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);for(let i=0;i<7;i++)if(d>=edges[i]&&d<edges[i+1])C[i]++}}}
const D=C.map((c,i)=>A[i]?c/A[i]:0);console.log(D.slice(0,6));
const sl=(i,j)=>Math.log(D[j]/D[i])/Math.log(Math.sqrt(edges[j]*edges[j+1])/Math.sqrt(edges[i]*edges[i+1]));
console.log('slope near',sl(0,3),'far',sl(4,5),'background',N/W/H,'ms per field+count',(Date.now()-t0)/runs);
