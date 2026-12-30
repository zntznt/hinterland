from pathlib import Path
import subprocess
p=Path('ranges/raw/trace')
p.mkdir(exist_ok=True)
subprocess.run('git archive d522646 src/world shores/grow.mjs trial/donors.json|tar -x -C '+str(p),shell=True,check=True)
f=p/'shores/grow.mjs'
s=f.read_text().replace('Array.from({length:18},(_,i)=>2101+i)','[2110,2107,2118]')
s=s.replace(' const w=growLand',""" globalThis.events=[];
 const w=growLand""")
s=s.replace(" fs.writeFileSync('fleet-results/'+seed+'.json'", """ const save=(name,a)=>fs.writeFileSync('fleet-results/'+seed+name+'.gz',gzipSync(Buffer.from(raster(f.g,a,800,500,SHEET.w,SHEET.h).buffer)));
 for(const [k,v] of Object.entries({lava:f.L.lava,loose:f.L.loose,lake:f.lem.lake,depth:f.lem.fill.map((v,i)=>Math.max(0,v-f.h[i])),worn:f.worn,run:f.run,gate:f.gate}))save(k,v);
 for(const name of ['lake','river','marine']){
  const a=new Float64Array(f.g.N);
  f.L.columns.forEach((col,i)=>{if(col)for(let j=2;j<col.length;j+=3)if(col[j-1]===name)a[i]+=col[j]});
  save(name,a);
 }
 fs.writeFileSync('fleet-results/'+seed+'events.json',JSON.stringify(globalThis.events));
 fs.writeFileSync('fleet-results/'+seed+'.json'""")
f.write_text(s)
f=p/'src/world/settings.mjs'
s=f.read_text().replace('if (p) cone(r, p, h, lava, g, sparse);','if(p){globalThis.time=(years-next)/1e6;cone(r,p,h,lava,g,sparse);}')
i=s.index('  for (let i',s.index('function cone('))
f.write_text(s[:i]+'  globalThis.events.push([globalThis.time,x0,y0,top,R,g.dx]);\n'+s[i:])
