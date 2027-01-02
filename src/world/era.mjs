import era from './era.json' with {type:'json'};
// Finished maps only. Do not mutate the coast used by the growth solver.
export function early(place){
 const e=era[place.key];
 if(!e||place.epoch==='1901-1930')return place;
 return {...place,epoch:'1901-1930',temp:place.temp.map(row=>row.map((v,m)=>v+e.shift[m]))};
}
export const eligible=key=>era[key].valid;
