import fs from 'node:fs';
import {climateAt,workspace,balance,seasons} from '../src/world/seasons.mjs';
import {coast} from '../src/world/coastal.mjs';
import {SHEET,fromCoarse} from '../src/world/land.mjs';
import {atmosphere} from '../src/world/transect.mjs';
import {makeLem} from '../src/world/lem.mjs';
import {thirst} from '../src/world/climate.mjs';
const table=p=>JSON.parse(fs.readFileSync('src/world/'+p+'.json'));
const lib=table('coasts'),inputs=table('supply-weather');
const read=p=>new Float32Array(fs.readFileSync('../31-rain/rain/raw/'+p).buffer);
const raw=p=>fs.readFileSync('year/raw/'+p,'latin1').split(/\r?\n/);
const data={};
for(const key of ['jp','mx','or']){
 const rec=lib.find(r=>r.key===key),{place}=coast(83000,lib,{weather:rec});
 const shore=Number(fs.readFileSync('climates/coasts.csv','utf8').split('\n').find(x=>x.startsWith(key+',')).split(',')[3]);
 const rain=atmosphere(inputs[key],x=>x-SHEET.w/4)(read(key+'.actual'));
 const pos=(lat,lon)=>[(lon-shore)*(key==='or'?1:-1)*111320*Math.cos(place.lat*Math.PI/180)+SHEET.w/4,(place.lat-lat)*111320+SHEET.h/2];
 if(key!=='or'){
  for(const id of key==='jp'?['Mito_47629','Nagano_47610']:['Veracruz_76692','Xalapa_76687']){
   const table=raw(id+'.csv').map(r=>r.split(',')).filter(r=>r[0]===id.split('_')[1]);
   const coord=s=>{const [a,b,c,d]=s.split('|');return (+a+b/60+c/3600)*(d==='W'?-1:1);};
   const lat=coord(table[0][1]),lon=coord(table[0][2]),z=Number(table[0][3]);
   const [x,y]=pos(lat,lon);
   const pred=climateAt(workspace(),place,(x-SHEET.w/4)/1000,z,lat,m=>fromCoarse(rain[m],x,y));
   const col=k=>table.find(r=>r[1]===String(k)&&r[2]!=='NOY').slice(4,16).map(Number);
   const obs=workspace();obs.precip.set(col(1));obs.temp.set(col(5));
   const hi=col(3),lo=col(4);
   for(let m=0;m<12;m++)obs.pet[m]=thirst(obs.temp[m],hi[m]-lo[m],lat,m);
   balance(obs);
   data[id]={key,z,lat,lon,obs,pred};
  }
 }else{
  const nx=800,ny=500,dx=604,N=nx*ny,h=read('or.h');
  const gate=Uint8Array.from({length:N},(_,i)=>+(i<nx||i>=N-nx||i%nx===0||i%nx===nx-1));
  const far=Float32Array.from({length:8*N},(_,i)=>dx*(i%8<4?1:Math.SQRT2));
  const lem=makeLem({nx,ny,dx,gate,far});lem.route(h,0,null,gate);
  const [x,y]=pos(44.3859538,-123.831778);
  const X=i=>(i%nx+.5)*dx,Y=i=>((i/nx|0)+.5)*dx;
  let best=-1,diff=Infinity,target=334*1609.344**2;
  for(let i=0;i<N;i++)if(!lem.wet[i]&&Math.hypot(X(i)-x,Y(i)-y)<=9000&&Math.abs(lem.A[i]-target)<diff){
   best=i;diff=Math.abs(lem.A[i]-target);
  }
  if(best<0)throw Error('no gauge cell');
  const series=seasons({place,lem,h,dx,km:i=>(X(i)-120800)/1000,latitude:i=>place.lat+(151000-Y(i))/111320,precip:(m,i)=>fromCoarse(rain[m],X(i),Y(i))});
  data.gauge={area:lem.A[best]/1e6,target:target/1e6,offset:Math.hypot(X(best)-x,Y(best)-y),pred:series.months.map(m=>m.flow[best])};
 }
}
fs.writeFileSync('year/raw/stations.json',JSON.stringify(data,(_,a)=>ArrayBuffer.isView(a)?[...a]:a));
