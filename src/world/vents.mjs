// Poisson thinning on the padded rectangle. For a curved band the expected
// accepted exposure is its actual area divided by the full cross-strike width.
export function ventClock(r,begin,end,width,height,band,gap,inside){
 const wait=1.5e6*gap*band/(width*height);
 const interval=()=>-Math.log1p(-r.u())*wait;
 let next=begin+interval();
 return (until,emit)=>{
  for(;next<Math.min(until,end);next+=interval()){
   const x=r.u()*width,y=r.u()*height;
   if(inside(x,y))emit(x,y,next);
  }
 };
}
