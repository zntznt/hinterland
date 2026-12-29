import assert from 'node:assert/strict';
import { settle } from './lake-events.mjs';
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' vs '+y);
const first=settle([[0,40000]],10000,10000,.5);
assert.deepEqual(first.hits,[.5]);
assert.deepEqual(first.changes,[[0,20000],[.5,20000]]);
near(first.sent,30000);
const second=settle(first.changes,12000,12000,.5);
near(second.hits[0],.85);
near(second.stored,12000);
near(second.sent,18000);
// Supply stops halfway. Space opened later cannot capture earlier throughflow.
for(const n of [1,2,3,4,8,16,64]) {
  let stored=0, sent=0;
  for(let i=0;i<n;i++) {
    const events=[[0,i<n/2?100000/n:0]];
    if(i<n/2 && i+1>n/2) events.push([n/2-i,-100000/n]);
    const room=10000+20000*i/n-stored;
    const r=settle(events,room,room+20000/n,1);
    stored+=r.stored; sent+=r.sent;
  }
  near(stored,20000); near(sent,30000);
}
const falling=settle([[0,30000]],20000,10000,1);
near(falling.hits[0],.5); near(falling.stored,15000); near(falling.sent,15000);
console.log('Chained fills, changing supply and moving capacities passed.');
// An exact solve on a fixed basin must commute with subdivision even
// when a tributary turns off and another starts after the first fill.
for(const f of [.15,.5,1]) for(const growth of [0,10000,30000]) {
  const changes=[[0,80000],[.25,-80000],[.625,35000]];
  const whole=settle(changes,9000,9000+growth,f);
  let retained=0, passed=0;
  for(let i=0;i<8;i++) {
    const rate=i<2?80000:i<5?0:35000;
    const start=9000+i*growth/8-retained;
    const part=settle([[0,rate/8]],start,start+growth/8,f);
    retained+=part.stored; passed+=part.sent;
  }
  near(whole.stored,retained); near(whole.sent,passed);
  near(whole.stored+whole.sent,33125);
}
console.log('Pulse subdivision checks passed.');
