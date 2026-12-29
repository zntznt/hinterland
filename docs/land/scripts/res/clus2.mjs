let s=1912;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const W=483,H=302;
// Soneira-Peebles tree: 2 children per ball, ratio 2^(1/D); D=1.17 above 15 km, 0.83 below (2 minus Carlson's exponents)
function tree(x,y,r,out){if(x<-r||x>W+r||y<-r||y>H+r)return;if(r<.5){if(x>=0&&x<W&&y>=0&&y<H)out.push([x,y]);return}
 const D=r>15?1.17:.83,q=r/2**(1/D);for(let i=0;i<2;i++){const a=R()*2*Math.PI,d=(r)*Math.sqrt(R());tree(x+d*Math.cos(a),y+d*Math.sin(a),q,out)}}
function field(){const o=[];let k=0;while(o.length<1&&k++<50)tree(W/2+(R()-.5)*W,H/2+(R()-.5)*H,1000,o);return o}
const edges=[1,2,4,8,15,30,60,120],C=Array(7).fill(0),A=Array(7).fill(0);const t0=Date.now();let n=0;const cnt=[];
for(let k=0;k<1500;k++){const P=field();n+=P.length;cnt.push(P.length);const wt=1;for(const a of P){if(a[0]<120||a[0]>W-120||a[1]<120||a[1]>H-120)continue;for(let i=0;i<7;i++)A[i]+=Math.PI*(edges[i+1]**2-edges[i]**2);for(const b of P){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);for(let i=0;i<7;i++)if(d>=edges[i]&&d<edges[i+1])C[i]++}}}
const D=C.map((c,i)=>c/A[i]);const mid=i=>Math.log(Math.sqrt(edges[i]*edges[i+1]));
console.log(D.map(x=>+x.toFixed(5)));
const law=[0,1,2,3,4,5,6].map(i=>{const m=Math.sqrt(edges[i]*edges[i+1]);return i<4?.46*m**-1.17:.08*m**-.83});console.log(law.map(x=>+x.toFixed(5)));
console.log('slope 1-15',(Math.log(D[3]/D[0]))/(mid(3)-mid(0)),'slope 15-120',Math.log(D[6]/D[4])/(mid(6)-mid(4)),'mean pts',n/1500,'ms',(Date.now()-t0)/1500);cnt.sort((a,b)=>a-b);console.log(cnt[150],cnt[750],cnt[1350]);
