// money: US dollars of about 1906-1910; tonne, km
const LB=0.45359, TON=0.907185, MI=1.609344, CY=0.764555, FT=0.3048;
const r=x=>+x.toPrecision(3);
// 1 animal wagon, Baker eq 3 with driver and animals split
function wagon({mu,g=0,n=2,W=1200*LB/1000,t=0.10,horse=.75,driver=1.5,tare=0.25,km=32,back=0}){
  const pull=(t-g)*n*W; if(pull<=0) return Infinity;
  const gross=pull/(mu+g), net=gross*(1-tare); return {net,cost:(n*horse+driver)/(net*km/2*(1+back))};}
console.log('USDA wheat: observed load 3323 lb, 19c/ton-mile');
let w=wagon({mu:.05}); console.log('model load lb',r(w.net/LB*1000),'c/ton-mile',r(w.cost*100*TON*MI),'$/tkm',r(w.cost));
for(const [s,mu] of [['muddy',.1],['earth',.05],['macadam',.02]]) for(const g of [0,.02,.04,.06,.08]) {const q=wagon({mu,g}); console.log(s,g,'net t',r(q.net),'$/tkm',r(q.cost));}
// Idaho ore road 85 miles, 12 animals 2 men
let i=wagon({mu:.05,n:12,driver:4}); console.log('Idaho no back load $/short ton',r(i.cost*85*MI*TON),' full back',r(i.cost*85*MI*TON/2),'(seen 10-12)');
// pack train: 50 pack, 15 riding, 14 men
for(const [l,km] of [[250,36],[250,20],[200,20]]) {const c=65*.45+14*2; console.log('pack',l,km,'$/tkm empty back',r(c/(50*l*LB/1000*km/2)),'full back',r(c/(50*l*LB/1000*km)));}
// Uganda
console.log('Uganda porter $/tkm',r(60*4.8665/1.016/(584*MI)),'pounds per 60 lb load',r(60/ (2240/60)), 'pence/day over 39 days out + 39 back', r(60/(2240/60)*240/78));
// rail
function rail(g,{Wd=53,E=107,ad=.225,res=6,ctm=1.489}={}){const T=Wd*2000*ad, gross=T/(res+2000*g)-E; const net=gross*2/3; const tareBack=gross/3; return {gross,net,oneway:ctm*2/net,balanced:ctm/net};}
for(const g of [.004,.005,.01,.015,.02,.025,.03,.04]){const q=rail(g); console.log('rail',g,'gross',r(q.gross),'net',r(q.net),'c/ton-mile balanced',r(q.balanced*100),'one way',r(q.oneway*100),'$/tkm bal',r(q.balanced/TON/MI),'one way',r(q.oneway/TON/MI));}
console.log('US observed opex c/ton-mile',r(148.9/380),'$/tkm',r(1.489/380/TON/MI),'revenue .753c =',r(.00753/TON/MI));
// ocean fit s/tonne vs km
const D=[['NAtl',3050,2.25],['SRuss',3450,2+2/12],['PacAm',13500,8+1/12],['Can',2770,2+8/12],['Arg',6250,4+10/12],['India',6270,4],['Austral',12000,6+5/12],['NRuss',1250,1.5],['Ger',420,1.5],['Fra',500,1.25],['Rum',3350,2.5],['AusHun',3100,1.75]];
const pts=D.map(d=>[d[1]*1.852,d[2]/ (480*LB/1000)*.24333]); const n=pts.length,mx=pts.reduce((a,p)=>a+p[0],0)/n,my=pts.reduce((a,p)=>a+p[1],0)/n;
const b=pts.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/pts.reduce((a,p)=>a+(p[0]-mx)**2,0), a=my-b*mx, ss=pts.reduce((s,p)=>s+(p[1]-a-b*p[0])**2,0), st=pts.reduce((s,p)=>s+(p[1]-my)**2,0);
console.log('ocean $/t =',r(a),'+',b.toExponential(2),'*km R2',r(1-ss/st));
// earthwork: ground minus grade normal sd s; width bw, side slope ss; half paid (cut makes fill)
const vol=(s,bw=5.5,ss=1.5)=>.5*(bw*.798*s+ss*s*s)*1000; const inv=v=>{let lo=0,hi=30;for(let k=0;k<60;k++){const m=(lo+hi)/2; vol(m)<v?lo=m:hi=m;}return lo;};
for(const [nme,cy,usd,tot] of [['Georgia',4000,360,3440],['Penn logging',11000,5027,9094],['Fairhaven easy',12900,4013,22565],['GN main rugged',26000,11343,44412],['Wash&GN mountain',32500,14558,36519]]) {const m3=cy*CY/MI; console.log(nme,'m3/km',r(m3),'sd m',r(inv(m3)),'grading $/km',r(usd/MI),'$/m3',r(usd/cy/CY),'total $/km',r(tot/MI),'non grading',r((tot-usd)/MI));}
// cut vs tunnel
const cutm=(h,ss,c)=>(5.5*h+ss*h*h)*c; for(const t of [148,570]) for(const ss of [.25,1]){let h=0;while(cutm(h,ss,1.37)<t)h+=.1;console.log('tunnel $/m',t,'slope',ss,'breakeven depth m',r(h));}
// bridge
for(const L of [15,30,60,100]){const f=L/FT; const W=(650+7*f); const sup=W*.0363/FT; console.log('span m',L,'steel $/m',r(sup),'pier pair cost that makes it best $',r(7*f*.0363*f));}
// Fixed + variable railway: annual $/km
const rc=(K,i,u,Q,cv)=>(K*i+u)/Q+cv; for(const Q of [1e4,5e4,2e5,1e6]) console.log('Q t/yr',Q,'cheap line 8000$/km',r(rc(8000,.05,300,Q,.004)),'mid 22700',r(rc(22700,.05,600,Q,.004)));
// goods: price where cost eats all
for(const [g,p] of [['coal at 3$/ton',3/TON],['corn',.07/.096*22.046],['wheat',.09/.072*22.046],['tobacco',.10/.012*22.046],['cotton',.16/.014*22.046],['wool',.44/.027*22.046]]) console.log(g,'$/t',r(p),'km: porter',r(p/.306),'wagon',r(p/.13),'rail',r(p/.00516),'ocean',r((p-a)/b));
// steam wagon
for(const e of [0,1]) console.log('steam wagon $/tkm back',e,r((8.25/240*4.8665/MI)*2/(1+e)/(5*1.016)),' with 3t trailer',r((10.5/240*4.8665/MI)*2/(1+e)/(8*1.016)));
console.log('traction Idaho $/tkm',r(3/(85*MI*TON)),'motor bus $/km',r(9.5/240*4.8665/MI));
console.log('DE rail coal, avg; canal freight, full $/tkm',[2.49,3.55,1.9].map(x=>r(x*.00238)),r(1.74/200));
console.log('ropeway capital $/km',r(1e4/MI),'Mexico op $/cord',400/660,'telegraph $/km',r(90.53/MI),r(120.7/MI),'macadam $/km',r(7112/MI),'upkeep',r(100/MI),r(200/MI),'earth',r(42.5/MI));
console.log('Uganda $/km',r(9500*4.8665/MI));
