from pathlib import Path
import subprocess
d=Path('shores/raw/probe');d.mkdir(exist_ok=True)
subprocess.run('git archive 7f325a3 src/world margin/grow.mjs trial/donors.json | tar -x -C '+str(d),shell=True,check=True)
f=d/'src/world/settings.mjs'
f.write_text(f.read_text().replace('xs = r.between(.1, .42) * wide','xs = (process.env.CASE==="shore" ? .52-r.between(.1,.42) : r.between(.1,.42)) * wide').replace('H.heave * raw','(process.env.CASE==="swell"? -1:1)*H.heave * raw'))
f=d/'margin/grow.mjs'
s=f.read_text().replace('2101,2102,2103,2104,2105,2106','2103,2105').replace('for(const seed of seeds)execFileSync','for(const seed of seeds)for(const CASE of ["base","shore","swell"])execFileSync').replace("{stdio:'inherit'}","{stdio:'inherit',env:{...process.env,CASE}}").replace('setting,{log','setting,{dx:3020,log').replace('finish(w,604','finish(w,3020')
f.write_text(s[:s.index(' const z=raster')]+""" const z=Float32Array.from(raster(f.g,f.h,160,100,SHEET.w,SHEET.h));
 assert(z.length===16000&&z.every(Number.isFinite));
 fs.writeFileSync('fleet-results/'+seed+process.env.CASE+'.h',Buffer.from(z.buffer));
}
""")
