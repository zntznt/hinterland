import {past} from '../src/world/settings.mjs';
export function design(seed,seq) {
 const [place,events]=seed<=12?['ws',[
  {id:'occidental',type:'arc',start:24,end:20,strike:-22.5},
  {id:'transverse',type:'arc',start:20,end:0,strike:-90,main:true}
 ]]:seed<=14?['or',[
  {id:'pamir',type:'collision',start:25,end:0,strike:90,main:true},
  {id:'kongur',type:'rift',start:7,end:0,strike:0}
 ]]:['nz',[
  {id:'opening',type:'rift',start:18,end:14,strike:22.5,trace:'fossa'},
  {id:'inversion',type:'collision',start:15,end:0,strike:22.5,trace:'fossa',main:true}
 ]];
 const plan={seed,legacyWidth:true,events:events.filter(e=>seq||e.main)};
 return {place,plan,setting:(r,n,p)=>past(r,n,p,plan)};
}
