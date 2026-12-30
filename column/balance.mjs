// One km along strike. Distances in km, time in Myr. See INPUTS.md.
import {NUM} from '../src/world/numbers.mjs';
import assert from 'node:assert/strict';
const neutral=30, exportRate=24/1000, production=(23+30)/2;
const regions={
 mexico:{width:302,initial:neutral,depth:5,short:120*.6/.4,extend:.2*7.5,elapsed:93,active:90},
 japan:{width:483.2,initial:neutral,depth:neutral,short:23,extend:42,elapsed:130,active:130-60+46},
 andes:{width:330*.63/.37,initial:37.5,depth:37.5,short:330,extend:0,elapsed:50,active:50}
};
function height(t){
 return (t-neutral)*(NUM.mantle-NUM.crust)/(NUM.mantle-(t<neutral?NUM.water:0));
}
function budget(r,parts=1){
 const {width,initial,depth,short,extend,elapsed,active}=r;
 assert(active<=elapsed && active>=0 && width>0 && depth<=initial);
 const area={contraction:short*depth,extension:-extend*initial,
             melt:Math.min(30,production)*active,erosion:-exportRate*elapsed*width};
 let remaining=width*initial;
 for(let i=0;i<parts;i++) for(const a of Object.values(area))remaining+=a/parts;
 const thickness=remaining/width;
 assert(Math.abs(width*(thickness-initial)-Object.values(area).reduce((a,b)=>a+b))<1e-8);
 assert(area.contraction>=0 && area.extension<=0 && area.melt<=30*active && area.erosion<=0);
 return {...r,...area,thickness,height:height(thickness)};
}
assert(height(29)<0 && height(30)===0 && height(31)>0);
for(const [name,r] of Object.entries(regions)){
 const result=budget(r);
 for(const n of [2,7,38,130])assert(Math.abs(budget(r,n).thickness-result.thickness)<1e-9);
 console.log(JSON.stringify({name,...result}));
}
