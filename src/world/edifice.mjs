// Grosse 2014, report 45 sample, empirical bounds above the base, not ASL.
export const heightMax=2670,volumeMax=780e9;
export function buildCone(g,x,y,top,R,exposed,placed){
 // For z=H(1-r/R)^1.5 the volume is 2 pi H R² / (2.5*3.5).
 // Scale radius and height together, preserving aspect and random stream.
 const scale=Math.min(1,heightMax/top,Math.cbrt(volumeMax*8.75/(2*Math.PI*top*R*R)));
 top*=scale;R*=scale;
 const cells=[];
 let volume=0,limit=1;
 for(let i=0;i<g.N;i++){
   const d=Math.hypot(g.X[i]-x,g.Y[i]-y)/R;
   if(d>=1)continue;
   const z=top*(1-d)**1.5;
   const base=(exposed?.(i)??0)+(placed.get(i)??0);
   limit=Math.min(limit,Math.max(0,heightMax-base)/z);
   volume+=z*g.dx*g.dx;
   cells.push([i,z]);
 }
 if(volume>volumeMax)limit=Math.min(limit,volumeMax/volume);
 for(const [i,z] of cells)if(limit>0)placed.set(i,(placed.get(i)??0)+limit*z);
 return {top:top*limit,volume:volume*limit,scale,limit};
}
