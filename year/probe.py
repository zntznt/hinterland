# Instrument isolated Fleet snapshot only. Never edit the working engine.
from pathlib import Path
import sys
root=Path('year/raw/probe')
assert (root/'.git').is_dir()
def edit(path,old,new):
 p=root/path
 s=p.read_text();assert s.count(old)==1
 p.write_text(s.replace(old,new))
edit('src/world/lem.mjs','of [[nx,ny,1,nx],[ny,nx,nx,1]]','of (process.argv[3]==="flip"?[[ny,nx,nx,1],[nx,ny,1,nx]]:[[nx,ny,1,nx],[ny,nx,nx,1]])')
edit('src/world/land.mjs','even(h, (i, j)', 'const raw=h.slice(); even(h, (i, j)')
edit('src/world/land.mjs','// mud creeps down','for(let i=0;i<N;i++)spread.change[i]+=h[i]-raw[i]; // mud creeps down')
edit('src/world/land.mjs','spread.ledger = ledger;', 'spread.ledger = ledger;spread.change=F64(N);')
edit('src/world/land.mjs','{h, run, rise, lem, bent, dt}', '{h, run, rise, lem, bent, dt,change:spread.change}')
p=root/'year/grow.mjs'
p.write_text(p.read_text().split("if(batch==='list')")[0]+"""
if(!arg){
 fs.mkdirSync('fleet-results',{recursive:true});
 await Promise.all(['normal','flip'].map(id=>new Promise(resolve=>{
 spawn(process.execPath,['year/grow.mjs',batch,id],{stdio:'inherit'}).once('exit',code=>{if(code)process.exitCode=1;resolve()});
 })));
}else{
 const {seed,place,setting}=spec(84004);
 let g,I,up;
 const result=[];
 const inspect=(k,d)=>{
  if(!k){
   g=d.g;I=[];up=new Float64Array(g.N);
   for(let i=0;i<g.N;i++)if(g.X[i]/604>265&&g.X[i]/604<345&&g.Y[i]/604>25&&g.Y[i]/604<115)I.push(i);
   result.push([g.nx,I,I.map(i=>d.h[i])]);return;
  }
  for(const i of I)up[i]+=d.rise[i];
  if(k%100===0||k===760)result.push([k,...[d.h,d.change,up].map(a=>I.map(i=>a[i]))]);
 };
 growLand(seed,place,setting,{log:console.log,inspect});
 fs.writeFileSync('fleet-results/probe-'+arg+'.json.gz',gzipSync(JSON.stringify(result)));
}
""")
