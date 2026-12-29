// ID LE ksn runoff E(m/Myr); Campforts 2020 table 2, without 10, 22 (outliers I drop: tiny, one with 96% error, one with ksn 0.04)
const d=`1.44 41.78 .55 53;.34 187.79 .87 88;1.43 60.45 .54 95;1.61 80.96 .58 105;1.45 48.96 .55 50;1.43 35.97 .56 30;1.54 96.36 .53 142;1.69 69.19 .44 222;.57 184.21 1.33 163;.55 176.77 1.31 179;1.13 142.61 .6 229;.69 192.24 1.11 318;.6 236.09 1.51 219;.52 231.77 1.16 216;.6 210.28 1.51 399;1.43 55.32 .53 77;1.43 48.87 .53 26.5;1.44 53.96 .53 61;.64 105.63 .55 30;1.42 45.55 .52 28;.56 110.46 .78 72;.5 147.45 .89 118;.29 57.09 .72 10;.58 70.42 .74 30;1.3 43.63 .68 88;.9 86.62 .53 3.4;.33 142.87 1.13 125;.33 151.34 1.06 57`.split(';').map(s=>s.split(' ').map(Number));
for(const [n,m] of [[2.3,.45*2.3],[2.6,0],[1,0],[1,.45],[1.28,0],[1.63,0],[1.63,.45*1.63],[2.3,0]]){
 const r=d.map(([L,k,R,E])=>Math.log(E/(L*k**n*R**m))), mu=r.reduce((a,b)=>a+b)/r.length, sd=Math.sqrt(r.reduce((a,b)=>a+(b-mu)**2,0)/r.length);
 const K=Math.exp(mu); // ks needed for 54, 367 and 5000 m/Myr at L=1,R=1
 console.log('n',n,'runoff exp',m.toFixed(2),'K(m/Myr)',K.toPrecision(3),'scatter x/',Math.exp(sd).toFixed(2),'ks for 54,367,5000:',[54,367,5000].map(E=>((E/K)**(1/n)).toFixed(0)).join(' '));
}
