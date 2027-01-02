import fs from 'node:fs';
import assert from 'node:assert/strict';
import {decode,sampler} from '../src/world/years.mjs';
const keys=JSON.parse(fs.readFileSync('src/world/coasts.json')).map(r=>r.key);
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
const q=(a,p)=>{
 const s=a.slice().sort((x,y)=>x-y),i=p*(s.length-1),f=i%1;
 return s[Math.floor(i)]*(1-f)+s[Math.ceil(i)]*f;
};
const rows=['key,period,model,measure,actual,p05,p50,p95'];
for(const key of keys){
 const {n,land,P,T}=decode(JSON.parse(fs.readFileSync('src/world/years/'+key+'.json')));
 assert.equal(n,124);
 const totals=Array.from({length:n},(_,y)=>{
  let p=0,t=0;
  for(let i=0;i<480;i++)if(land[i%40]){
   p+=P[480*y+i];t+=T[480*y+i];
  }
  const area=land.reduce((a,b)=>a+b);
  return {p:p/area,t:t/(12*area)};
 });
 for(const [period,train,obs] of [['recent',totals.slice(0,100),totals.slice(100)],['century',totals.slice(100),totals.slice(0,100)],['descriptive',totals,totals.slice(0,100)]]){
  const base=train.map(r=>r.p),dry=q(base,.2),wet=q(base,.8),typical=mean(base),warm=mean(train.map(r=>r.t));
  function score(a){
   const runs=[];let len=0;
   for(const {p} of a){
    if(p<dry)len++;
    else if(len){runs.push(len);len=0;}
   }
   if(len)runs.push(len);
   return {dry:a.filter(r=>r.p<dry).length/a.length,wet:a.filter(r=>r.p>wet).length/a.length,duration:runs.length?mean(runs):0,longest:Math.max(0,...runs),worst:Math.min(...a.map(r=>r.p))/typical,temperature:mean(a.map(r=>r.t))-warm};
  }
  const actual=score(obs);
  for(const model of ['blocks','independent']){
   const sims=Array.from({length:1000},(_,i)=>{
    const draw=sampler(i+1,train.length,model==='blocks'?undefined:1);
    return score(obs.map((_,j)=>train[draw(j)]));
   });
   for(const m in actual){
    const xs=sims.map(r=>r[m]);
    rows.push([key,period,model,m,actual[m],...[.05,.5,.95].map(p=>q(xs,p))].join(','));
   }
  }
 }
}
fs.writeFileSync('years/validation.csv',rows.join('\n')+'\n');
