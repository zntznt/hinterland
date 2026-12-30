import {bottomsetShare} from './bottomsets.mjs';
// Unit-speed Eikonal distance inside a connected pool, in cell widths.
// Fast marching with a decrease-key heap. Include the diagonal path
// bound so pools joined only across corners retain their D8 connectivity.
export function sections(nx,ny,down){
 const N=nx*ny, pos=new Int32Array(N), heap=new Int32Array(N+1);
 const dist=new Float64Array(N), out=new Float64Array(N);
 const seen=new Uint8Array(N), queue=new Int32Array(N);
 let count=0;
 function push(i,t){
  dist[i]=t;
  let k=pos[i]>0?pos[i]:++count;
  while(k>1&&dist[heap[k>>1]]>t){
   heap[k]=heap[k>>1];pos[heap[k]]=k;k>>=1;
  }
  heap[k]=i;pos[i]=k;
 }
 function pop(){
  const i=heap[1],last=heap[count--];pos[i]=-2;
  if(count){
   let k=1;
   while(2*k<=count){
    let j=2*k;
    if(j<count&&dist[heap[j+1]]<dist[heap[j]])j++;
    if(dist[last]<=dist[heap[j]])break;
    heap[k]=heap[j];pos[heap[k]]=k;k=j;
   }
   heap[k]=last;pos[last]=k;
  }
  return i;
 }
 const accepted=i=>pos[i]===-2?dist[i]:Infinity;
 function march(cells){
  for(const i of cells){pos[i]=-1;dist[i]=Infinity;out[i]=0;}
  for(const i of cells)if(!pos[down[i]]||down[i]===i)push(i,0);
  let reached=0;
  while(count){
   const i=pop(),x=i%nx;
   reached++;
   for(let y=i-nx;y<=i+nx;y+=nx)for(let k=-1;k<=1;k++){
    const b=y+k,u=x+k;
    if(u<0||u>=nx||!pos[b]||pos[b]===-2)continue;
    let t=dist[i]+(k&&y!==i?Math.SQRT2:1);
    if(!k||y===i){
     const a=Math.min(u?accepted(b-1):Infinity,u<nx-1?accepted(b+1):Infinity);
     const v=Math.min(accepted(b-nx),accepted(b+nx));
     if(Math.abs(a-v)<1)t=Math.min(t,(a+v+Math.sqrt(2-(a-v)**2))/2);
    }
    if(t<dist[b])push(b,t);
   }
  }
  if(reached!==cells.length)throw Error('Pool must drain');
 }
 // A cell contributes to the two adjacent transverse sections with
 // weights summing to one. Split capacity and incoming sediment alike.
 return function spread(cells,total,depth,h,d){
  march(cells);
  for(const start of cells)for(let offset=0;offset<=1;offset++){
   const band=Math.floor(dist[start])+offset;
   if(seen[start]&(1<<offset)||Math.abs(dist[start]-band)>=1)continue;
   seen[start]|=1<<offset;
   let mass=0,room=0,size=1;
   queue[0]=start;
   for(let j=0;j<size;j++){
    const i=queue[j],x=i%nx,w=1-Math.abs(dist[i]-band);
    mass+=w*d[i];room+=w*depth[i];
    for(let y=i-nx;y<=i+nx;y+=nx)for(let k=-1;k<=1;k++){
     const b=y+k;
     if(x+k<0||x+k>=nx||pos[b]!==-2||Math.abs(dist[b]-band)>=1)continue;
     const bit=1<<(band-Math.floor(dist[b]));
     if(seen[b]&bit)continue;
     seen[b]|=bit;queue[size++]=b;
    }
   }
   const f=room?(1-bottomsetShare)*mass/room:0;
   for(let j=0;j<size;j++){
    const i=queue[j];out[i]+=(1-Math.abs(dist[i]-band))*depth[i]*f;
   }
  }
  let remaining=0;
  for(const i of cells)remaining+=depth[i]-out[i];
  const f=bottomsetShare*total/remaining;
  for(const i of cells){
   pos[i]=seen[i]=0;d[i]=out[i]+f*(depth[i]-out[i]);
  }
 };
}
