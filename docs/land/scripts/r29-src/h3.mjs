import{history}from'./hist.mjs';import{show}from'./s.mjs';import fs from'fs';
const slope=v=>{const a=v.filter(x=>x>=2500).map((x,i)=>[Math.log(x),Math.log(i+.5)]);const n=a.length,mx=a.reduce((s,q)=>s+q[0],0)/n,my=a.reduce((s,q)=>s+q[1],0)/n;return a.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0)/a.reduce((s,q)=>s+(q[0]-mx)**2,0)};
console.log('real slope',slope(JSON.parse(fs.readFileSync('dl/ia1910.json'))).toFixed(2));
for(let s=1;s<=12;s++){const t=Date.now(),R=history({cs:12.08,seed:s});show('cs12 seed'+s,R);console.log('  slope',slope(R.T.map(a=>a.P)).toFixed(2),'urban2500+',(R.T.filter(a=>a.P>=2500).reduce((q,a)=>q+a.P,0)/R.pop*100).toFixed(1)+'%',(Date.now()-t)/1000)}
