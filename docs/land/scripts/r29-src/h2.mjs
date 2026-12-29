import{history}from'./hist.mjs';import{show}from'./s.mjs';
const w=process.argv[2];const at=(R,i,j)=>{const t=R.T.find(a=>Math.floor(a.x/8.05)===i&&Math.floor(a.y/8.05)===j);return t?Math.round(t.P):0};
if(w==='a'){show('all at once',history({atOnce:1,iters:150}));show('repeat seed1',history({}))}
if(w==='b')for(const s of[1,2])show('t0=3 seed'+s,history({t0:3,seed:s}));
if(w==='c')show('cs6.04',history({cs:6.04}));
if(w==='d'){const R=history({seed:1}),b=R.T[0],i=Math.floor(b.x/8.05),j=Math.floor(b.y/8.05);const B=history({seed:1,bomb:{yr:1900,i:j*60+i,k:.5}});show('bomb',B);console.log('nx',R.nx,'before',Math.round(b.P),'after halving services 1900, 1910:',at(B,i,j));
 const c=history({seed:1,noX:1})}
if(w==='e'){for(const[i,j]of[[40,12],[45,25],[35,30]]){const R=history({seed:1}),B=history({seed:1,shock:{i,j,n:500,until:1870}});let a=0,b=0;console.log('site',i,j,'1910 size without early portage jobs',at(R,i,j),'with (gone since 1880)',at(B,i,j))}}
if(w==='f'){show('one port 94k',history({port:[59,19]}));show('one port, t0=3',history({port:[59,19],t0:3}))}
if(w==='g')for(const d of[1.5,3])show('dS '+d,history({dS:d}));
