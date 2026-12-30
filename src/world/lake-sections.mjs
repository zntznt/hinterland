import {bottomsetShare} from './bottomsets.mjs';
// Transverse sections approximated by equal D8 distance to a pool exit.
// Compute distance in water, with no transfers across a dry divide.
// A dry headland can split one distance band into separate sections.
export function sections(nx,ny,down){
 const group=new Int32Array(nx*ny),queue=new Int32Array(nx*ny),band=new Int32Array(nx*ny);
 return function spread(cells,total,depth,h,d){
  let n=0;
  for(const i of cells)group[i]=-1;
  for(const i of cells)if(group[down[i]]===0 || down[i]===i){
    group[i]=1;queue[n++]=i;
  }
  if(!n)throw Error('Pool must have outlet');
  for(let j=0;j<n;j++){
   const i=queue[j], x=i%nx;
   for(let y=i-nx;y<=i+nx;y+=nx)for(let k=-1;k<=1;k++){
    const b=y+k;
    if(x+k>=0&&x+k<nx&&group[b]===-1){
     group[b]=group[i]+1;queue[n++]=b;
    }
   }
  }
  if(n!==cells.length)throw Error('Disconnected pool');
  let remaining=0;
  for(const start of cells){
   const distance=group[start];
   if(!distance)continue;
   let mass=0,room=0,size=1;
   band[0]=start;group[start]=0;
   for(let j=0;j<size;j++){
    const i=band[j],x=i%nx;
    mass+=d[i];room+=depth[i];
    for(let y=i-nx;y<=i+nx;y+=nx)for(let k=-1;k<=1;k++){
     const b=y+k;
     if(x+k>=0 && x+k<nx && group[b]===distance){
      group[b]=0;band[size++]=b;
     }
    }
   }
   const f=room?(1-bottomsetShare)*mass/room:0;
   for(let j=0;j<size;j++){
    const i=band[j];d[i]=depth[i]*f;remaining+=depth[i]-d[i];
   }
  }
  const f=bottomsetShare*total/remaining;
  for(const i of cells){
    group[i]=0;d[i]+=f*(depth[i]-d[i]);
  }
 };
}
