// Counterfactuals at the first large break. Start with the corrected clock from history14.mjs.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir='study/raw/829208b/src/world/';
const code=fs.readFileSync(dir+'trial.mjs','utf8');
const mode=process.argv[2], point='p / n], into);';
assert(code.includes(point));
let src=code.replace(point,point+" console.log('external', into.list.map(i=>[i,into.A[i],into.Q[i],into.P[i]]));");
if(mode==='noMud')src=src.replace(point,point+' into.P.fill(0);');
if(['alone','rim','fine'].includes(mode))src=src.replace('if (!S.alone)', 'if (false)');
if(['rim','fine'].includes(mode))src=src.replace('inner = landward(g, L.ground.inland)','inner = F64(N)');
if(mode==='fine')src=src.replace('if (inIt(i) >= 0','if (true || inIt(i) >= 0');
fs.writeFileSync(dir+'counter.mjs',src);
if(mode==='probe'){
 const {growLand}=await import('./raw/829208b/src/world/counter.mjs');
 const {past}=await import('./raw/829208b/src/world/settings.mjs');
 growLand(14,JSON.parse(fs.readFileSync(dir+'places.json')).find(p=>p.key==='nz'),past,{stop:0});
}else{
 let s=fs.readFileSync('study/history14.mjs','utf8');
 s=s.slice(0,s.indexOf('if(['))+s.slice(s.indexOf('const imp='));
 s=s.replace("'trial':'land'","'counter':'land'").replace("'+rev+'.'+k","'+process.argv[3]+'.'+k");
 fs.writeFileSync('study/raw/replay.mjs',s.replace("import('./raw/","import('./"));
 process.argv[3]=mode;process.argv[2]='829208b';
 await import('./raw/replay.mjs');
}
