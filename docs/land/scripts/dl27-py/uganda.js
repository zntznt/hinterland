// Uganda line: 584 mi; ruling 1:50; earth volume for mountain sd 3.3 m, unit cost .58; 
for (const [n,K] of [['light nongrading 9400-grading(3000/mi)',(15100-3000)/1.609],['GN nongrading',20500]]) for(const V of [12400,15400]) console.log(n,V,Math.round(K+V*.58),'seen 28700');
