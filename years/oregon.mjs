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
for(const key of ['or']){
 const rec=lib.find(r=>r.key===key),{place}=coast(83000,lib,{weather:rec});
 const shore=Number(fs.readFileSync('climates/coasts.csv','utf8').split('\n').find(x=>x.startsWith(key+',')).split(',')[3]);
 const rain=atmosphere(inputs[key],x=>x-SHEET.w/4)(read(key+'.actual'));
 const pos=(lat,lon)=>[(lon-shore)*(key==='or'?1:-1)*111320*Math.cos(place.lat*Math.PI/180)+SHEET.w/4,(place.lat-lat)*111320+SHEET.h/2];
 {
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

  const mask=new Uint8Array(N);mask[best]=1;
  for(let j=0;j<lem.count;j++){const i=lem.order[j];if(mask[lem.down[i]])mask[i]=1;}
  const a=read('or.supply'),b=read('or.obs');
  let n=0,p=0,o=0;
  for(let i=0;i<N;i++)if(mask[i]){
   n++;p+=a[i];o+=b[i];
  }
  const q=series.months.reduce((v,m,j)=>v+m.flow[best]*[31,28,31,30,31,30,31,31,30,31,30,31][j]*86400,0)*1000/lem.A[best];
  console.log({n,area:n*604**2/1e6,p:p/n,cru:o/n,runoff:q,loss:p/n-q});
 }
}
