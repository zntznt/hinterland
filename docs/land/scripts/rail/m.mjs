import fs from 'fs';const S=JSON.parse(fs.readFileSync('st.json'));
const H=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const SC={lat:-37.8183,lon:144.9525};
const L=S.filter(s=>s.co&&s.d&&/Southern Cross|Spencer/.test(s.d)).map(s=>({t:s.t.replace(' railway station',''),km:+(s.d.match(/\d+(\.\d+)?/)||[])[0],co:s.co,y:+(s.o?.match(/1[89]\d\d|20\d\d/)||[])[0],line:s.line})).filter(s=>s.km>20);
for(const s of L){s.d=H(SC,s.co);s.r=s.km/s.d}
L.sort((a,b)=>a.km-b.km);console.log(L.length);for(const s of L.filter(s=>s.km>60))console.log(s.t,s.km,s.d.toFixed(0),s.r.toFixed(2),s.y,(s.line||'').replace(/<[^>]*>|\{\{rcb\|/g,'').slice(0,70));
