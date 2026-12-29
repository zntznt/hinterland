// open radial city: income groups bid for land; housing supply Cobb-Douglas through one measured house
export function solve(o){
  const {N,groups,house,rent,lam,Re,shape=1,net=0.6,wall=null,dr=0.025*Math.max(.3,Math.sqrt(o.N/3e4))}=o; // km, shillings/week
  const eps=(1-lam)/lam, pStar=house.cost*rent/52/house.rooms, Hs=house.rooms/house.plot*1e4; // s per room-week, rooms/ha net
  const H=p=>Hs*(p/pStar)**eps;
  // fringe: land part of housing revenue = weekly rent of land+streets per ha net
  const pe=(Re*rent/52/(lam*Hs)*pStar**eps)**(1/(1+eps));
  const T=(g,r)=>{const wage=g.y/g.hrs*o.v; const walk=6*2*o.det*r/5*wage; let t=walk;
    if(o.tram){t=Math.min(walk,6*(2*o.tram.fare)+6*wage*(2*r*o.det/o.tram.kmh+2*o.tram.access));}
    return t*g.workers;};
  const R=60, n=Math.round(R/dr);
  const run=p0=>{const pop=groups.map(()=>0),prof=[];let re=0;
    for(let i=0;i<n;i++){const r=(i+.5)*dr; if(wall&&r>wall)break; let b=-1,bp=0;
      groups.forEach((g,k)=>{const x=1-T(g,r)/g.y; if(x<=0)return; const p=p0[k]*x**(1/g.beta); if(p>bp){bp=p;b=k;}});
      if(b<0||(!wall&&bp<pe)) { if(r>re+0.4*Math.sqrt(N/3e4)) break; continue;} re=r+dr/2;
      const g=groups[b],rooms=g.beta*(g.y-T(g,r))/bp, d=H(bp)/rooms*g.hh*net; // persons per gross ha
      const a=2*Math.PI*shape*r*dr*100; pop[b]+=d*a; prof.push([r,d,b,bp,rooms,H(bp)]);}
    return {pop,prof,re};};
  let p0=groups.map(()=>pe*1.0001);
  for(let sweep=0;sweep<8;sweep++){const old=p0.slice();
    groups.forEach((g,k)=>{let lo=0,hi=5;for(let j=0;j<14;j++){const z=(lo+hi)/2;p0[k]=pe*Math.exp(z);(run(p0).pop[k]<N*g.share)?lo=z:hi=z;}});
    if(p0.every((p,k)=>Math.abs(p/old[k]-1)<2e-3))break;}
  const s=run(p0);let area=0;s.prof.forEach(q=>area+=2*Math.PI*shape*q[0]*dr*100);
  // log-linear fit
  let sx=0,sy=0,sxx=0,sxy=0,m=0;s.prof.forEach(q=>{const w=q[0],y=Math.log(q[1]);m+=w;sx+=w*q[0];sy+=w*y;sxx+=w*q[0]**2;sxy+=w*q[0]*y;});
  const b=(m*sxy-sx*sy)/(m*sxx-sx*sx);
  return {area,density:s.pop.reduce((a,b)=>a+b)/area,re:s.re,grad:-b,D0:Math.exp((sy-b*sx)/m),pStar,pe,prof:s.prof,pop:s.pop};
}
