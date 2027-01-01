// The inherited coordinate labels sides and contours. Its derivative need
// not be one. Sample its zero crossing on a triangulation at map resolution,
// then query the nearest point of any segment, including around reentrants.
// Origin on a marker puts its exact coordinate on a triangulation vertex.
export function metricLine(label,x0,y0,radius,step=604,level=label(x0,y0)){
 const n=Math.ceil(radius/step),width=2*n+1;

 let prev=new Float64Array(width),row=new Float64Array(width);
 const pieces=[];
 function triangle(x,y,a,b,c,dx,dy){
  // Vertex B at (x+dx,y), C at (x,y+dy).
  const ab=(a<0)!==(b<0),ac=(a<0)!==(c<0);
  if(!ab&&!ac)return;
  const t=ab?a/(a-b):0,u=ac?a/(a-c):0,v=ab===ac?0:b/(b-c);
  const ax=x+dx*(ab?t:1-v),ay=y+dy*(ab?0:v);
  const bx=x+dx*(ac?0:1-v),by=y+dy*(ac?u:v);
  const X=bx-ax,Y=by-ay;
  if(X||Y)pieces.push({ax,ay,bx,by,X,Y,l2:X*X+Y*Y});
 }
 for(let j=-n;j<=n;j++){
  const y=y0+j*step;
  for(let i=0;i<width;i++){
   const x=x0+(i-n)*step;
   const a=row[i]=label(x,y)-level;
   if(!i||j===-n)continue;
   const b=row[i-1],c=prev[i],d=prev[i-1];
   if((a<0)===(b<0)&&(a<0)===(c<0)&&(a<0)===(d<0))continue;
   triangle(x,y,a,b,c,-step,-step);
   triangle(x-step,y-step,d,c,b,step,step);
  }
  [prev,row]=[row,prev];
 }
 if(!pieces.length)throw Error('Empty margin contour');
 function tree(parts){
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
  for(const p of parts){
   l=Math.min(l,p.ax,p.bx);r=Math.max(r,p.ax,p.bx);
   b=Math.min(b,p.ay,p.by);t=Math.max(t,p.ay,p.by);
  }
  if(parts.length<=8)return {l,r,b,t,parts};
  const k=r-l>t-b?'ax':'ay',mid=parts.length>>1;
  parts.sort((a,b)=>a[k]-b[k]);
  return {l,r,b,t,left:tree(parts.slice(0,mid)),right:tree(parts.slice(mid))};
 }
 const root=tree(pieces);
 function lower(node,x,y){
  const a=Math.max(0,node.l-x,x-node.r),b=Math.max(0,node.b-y,y-node.t);
  return a*a+b*b;
 }
 function visit(node,x,y,best){
  if(node.parts){
   for(const p of node.parts){
    const dx=x-p.ax,dy=y-p.ay;
    const f=Math.max(0,Math.min(1,(dx*p.X+dy*p.Y)/p.l2));
    const a=dx-f*p.X,b=dy-f*p.Y;
    best=Math.min(best,a*a+b*b);
   }
  }else{
   const a=lower(node.left,x,y),b=lower(node.right,x,y);
   if(Math.min(a,b)<best)best=visit(a<b?node.left:node.right,x,y,best);
   if(Math.max(a,b)<best)best=visit(a<b?node.right:node.left,x,y,best);
  }
  return best;
 }
 return (x,y)=>Math.sqrt(visit(root,x,y,Infinity));
}
