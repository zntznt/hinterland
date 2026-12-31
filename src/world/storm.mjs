// Campforts et al. 2020, eqs 4,5,13,14 and table 4 ST-SPM 7.
// Integrate over inverse-gamma daily flow; no observations in this module.
// The effective coefficient multiplies Q(m3/year)^.45 * slope.
const sec=31557600,k=1.01,a=k+1,g=.75,threshold=14.21**1.5;
const forcing=1000**1.5/3.7/sec**.45,rate=1.86e-14*sec*forcing;
// Compute lower incomplete gamma by its convergent series, saturating
// only past floating-point precision. Gamma constants via math.gamma.
const ga=1.0042691097034209,gb=0.9043971178109177;
function lower(s,x,full){
 if(x>48)return full;
 let term=1/s,sum=term;
 for(let j=1;j<256;j++){
  term*=x/(s+j);sum+=term;
  if(term<=Number.EPSILON*sum)break;
 }
 return sum*Math.exp(s*Math.log(x)-x);
}
function fraction(r){
 const x=k*r**(1/g);
 return (k**g*lower(a-g,x,gb)-lower(a,x,ga)/r)/ga;
}
// Log-spaced interpolation of the dimensionless efficiency. Exact tails.
const steps=1024,lo=-24,hi=8;
const table=Float64Array.from({length:(hi-lo)*steps+1},(_,i)=>fraction(Math.exp(lo+i/steps)));
export function stormFactor(weak,power){
 const r=weak*power*forcing/threshold;
 if(!(r>0))return 0;
 const v=(Math.log(r)-lo)*steps,i=Math.floor(v);
 return rate*weak*(i<0||i+1>=table.length?fraction(r):table[i]+(v-i)*(table[i+1]-table[i]));
}
