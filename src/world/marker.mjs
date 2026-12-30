// Find observed depth on the ocean connected to the frame boundary. Use
// actual grid edges so that a zero-level marker can sit between wet and dry.
export function matchMarker(g,h,w,hgt,range,target,distance){
 const {nx,ny,N,X,Y}=g,sea=new Uint8Array(N),queue=new Int32Array(N);
 let n=0;
 const add=i=>{if(!sea[i]&&h[i]<=0){sea[i]=1;queue[n++]=i;}};
 for(let i=0;i<N;i++)if(i<nx||i>=N-nx||i%nx===0||i%nx===nx-1)add(i);
 for(let j=0;j<n;j++){
  const i=queue[j];
  if(i%nx)add(i-1);
  if(i%nx<nx-1)add(i+1);
  if(i>=nx)add(i-nx);
  if(i<N-nx)add(i+nx);
 }
 let best=Infinity,anchor=null;
 function offer(i,j,z){
  const f=i===j?0:(z-h[i])/(h[j]-h[i]);
  const x=X[i]+f*(X[j]-X[i]),y=Y[i]+f*(Y[j]-Y[i]);
  if(x<0||y<0||x>w||y>hgt)return;
  const d=distance(x,y);
  if(d<best){best=d;anchor={x,y,start:z,i,j,f};}
 }
 for(let k=0;k<n;k++){
  const i=queue[k];
  if(h[i]>=range[0]&&h[i]<=range[1]&&range[0]!==range[1])offer(i,i,h[i]);
  if(h[i]>target)continue;
  for(const j of [i-1,i+1,i-nx,i+nx]){
   if(j<0||j>=N||Math.abs(i%nx-j%nx)>1||h[j]<=target)continue;
   offer(i,j,target);
  }
 }
 return anchor;
}
