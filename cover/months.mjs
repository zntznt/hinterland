import fs from 'node:fs';
import {early} from '../src/world/era.mjs';
import {coast} from '../src/world/coastal.mjs';
import {fromCoarse} from '../src/world/land.mjs';
import {seaLevelTemp,lapse} from '../src/world/climate.mjs';
import library from '../src/world/coasts.json' with {type:'json'};
const root='cover/raw/',n=166*266;
for(const file of fs.readdirSync(root).filter(p=>p.startsWith('all-')&&p.endsWith('.json'))){
 const {seed,east,shift}=JSON.parse(fs.readFileSync(root+file));
 const place=early(coast(seed,library).place);
 const read=k=>new Float32Array(fs.readFileSync(root+'all-'+seed+'.'+k).buffer);
 const rain=read('rain'),h=read('h'),layers=read('layers');
 const P=Array.from({length:12},(_,m)=>rain.subarray(m*65536,(m+1)*65536));
 const a=new Float32Array(24*n);
 for(let i=0;i<n;i++){
  const x=i%266*3+1,y=(i/266|0)*3+1;
  const z=Math.max(0,h[800*y+x]),km=layers[2*n+i];
  for(let m=0;m<12;m++){
   a[m*n+i]=seaLevelTemp(place,km,m)-lapse(place,m)*z/1000;
   a[(12+m)*n+i]=fromCoarse(P[m],((east?799-x:x)+.5)*604+shift,(y+.5)*604);
  }
 }
 fs.writeFileSync(root+seed+'.climate',Buffer.from(a.buffer));
}
