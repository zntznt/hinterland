import {past} from '../src/world/settings.mjs';
import fs from 'node:fs';
const e=(id,type,start,end,strike,trace=id)=>({id,type,start,end,strike,trace});
export const histories=[
 [
  e('fold-west','collision',93,80,-45,'mexican'),
  e('cordillera','arc',90,40,-22.5),
  e('fold-middle','collision',75,64,-45,'mexican'),
  e('fold-east','collision',55,43,-45,'mexican'),
  e('ignimbrite','arc',32,28,-22.5),
  e('oligocene-extension','rift',30,27,0),
  e('occidental','arc',24,20,-22.5),
  e('first-extension','rift',24,20,0),
  e('second-extension','rift',20,11,-22.5,'basin-range'),
  e('andesitic','arc',20,10,-90),
  e('regional-extension','rift',12,6,-22.5,'basin-range'),
  e('mafic','arc',11,7,-90),
  e('silicic','arc',7.5,3,-90),
  e('intra-arc','rift',7.5,0,90),
  e('transverse','arc',3,0,-90)
 ],
 [
  e('initial-convergence','collision',50,40,90,'interior'),
  e('vanj','arc',42,36,90),
  e('thickening','collision',37,20,90,'interior'),
  e('pamir','collision',25,0,90),
  e('unroofing','rift',22,12,90,'interior'),
  e('renewed-shortening','collision',12,0,90,'interior'),
  e('muztaghata','rift',11,8,0),
  e('kongur','rift',7,0,0)
 ],
 [
  e('early-opening','rift',44,30,22.5,'backarc'),
  e('spreading','rift',24,15,22.5,'backarc'),
  e('renewal','rift',21,18,22.5,'fossa'),
  e('opening','rift',18,14,22.5,'fossa'),
  e('inversion','collision',15,0,22.5,'fossa'),
  e('rift-basalt','arc',15,12,22.5),
  e('felsic','arc',13.5,8,22.5),
  e('backbone','collision',12,6.5,0,'ou'),
  e('calderas','arc',8,1.7,22.5),
  e('late-compression','collision',6.5,0,0,'ou'),
  e('island-arc','arc',1.7,0,22.5)
 ]
];
export function scale(table,age){
 const t=Math.max(0,age/1e6);
 const j=table.findIndex(([k])=>k>=t);
 if(j<0)throw Error('outside sediment record');
 if(!j)return table[0].slice(1);
 const a=table[j-1],b=table[j],f=(t-a[0])/(b[0]-a[0]);
 return [1,2].map(i=>a[i]+(b[i]-a[i])*f);
}
export function scenario(seed,version){
 const group=Math.floor((seed-11)/2),events=histories[group];
 const plan={seed,events,legacyWidth:['base','river'].includes(version),minimumYears:events[0].start*1e6};
 const place=['ws','or','nz'][group];
 const setting=(r,n,p)=>{
  const S=past(r,n,p,plan);
  if(['river','both'].includes(version)){
   const table=JSON.parse(fs.readFileSync('trial/flux.json'));
   S.outside={records:JSON.parse(fs.readFileSync('trial/donors.json'))[seed].record[3],relative:age=>scale(table,age)};
  }
  return S;
 };
 return {place,setting};
}
