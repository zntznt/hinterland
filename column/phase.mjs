import {stream} from '../src/world/rng.mjs';
const rate=age=>2000*stream(2103,'event coast-arc-'+age).logn(69e-6,1.23);
for(const age of [90,71])console.log(age,rate(age),'mm/yr');
console.log('original',38*rate(90),'km nominal');
console.log('split',19*(rate(90)+rate(71)),'km nominal');
