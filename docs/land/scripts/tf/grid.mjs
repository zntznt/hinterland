// 120 towns: walking-time field (25 m cells, Naismith 8:1, one river with a bridge) then fill cheapest cells by decade
import {solve} from './townfast.mjs';
class Heap{constructor(){this.a=[]}push(k,v){const a=this.a;a.push([k,v]);let i=a.length-1;while(i&&a[(i-1)>>1][0]>a[i][0]){const j=(i-1)>>1;[a[i],a[j]]=[a[j],a[i]];i=j}}pop(){const a=this.a,t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=a[i][0])break;[a[i],a[c]]=[a[c],a[i]];i=c}}return t}get n(){return this.a.length}}
let t0=performance.now(),tot=0,out=[];
for(let k=1;k<=120;k++){const N=90000/k, ha=N/200, cell=Math.max(25,Math.sqrt(ha*1e4/4000)), W=Math.ceil(3*Math.sqrt(ha*1e4)/cell)+9;
 const slope=(k%5)*.03, river=k%3===0; const h=(x,y)=>slope*cell*Math.max(0,x-W/2);
 const D=new Float64Array(W*W).fill(1e9),H=new Heap(),c=(W>>1)*W+(W>>1);D[c]=0;H.push(0,c);
 while(H.n){const [d,i]=H.pop();if(d>D[i])continue;const x=i%W,y=(i-x)/W;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=W)continue;
  if(river&&(Y===(W>>1)+6)&&X!==(W>>1))continue; const s=cell*Math.hypot(a,b)+8*Math.abs(h(X,Y)-h(x,y))/1;const j=Y*W+X;if(d+s<D[j]){D[j]=d+s;H.push(d+s,j)}}}
 const ord=[...D.keys()].filter(i=>D[i]<1e9).sort((a,b)=>D[a]-D[b]||a-b); const need=Math.round(ha*1e4/cell**2); const set=ord.slice(0,need);
 let mx=0,my=0;for(const i of set){mx=Math.max(mx,Math.abs(i%W-(W>>1)));my=Math.max(my,Math.abs(((i/W)|0)-(W>>1)))} if(k<=6)out.push([k,Math.round(N),'slope',slope,'river',river,'half-widths m',Math.round(mx*cell),Math.round(my*cell)].join(' ')); tot+=set.length;}
console.log(out.join('\n'));console.log('cells',tot,'ms',performance.now()-t0);
