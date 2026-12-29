import assert from 'node:assert/strict';
import {ledger} from './supply-ledger.mjs';
// 20 enters a lake, 16 leaves. A slide adds 8 before 6 settles.
// Between 10 and 16 of the 18 reaching the next lake has been counted.
// Uniform mixing gives 12. An internal lake link adds no new crossing.
const book=ledger(5);
for(let step=1;step<=2;step++) {
  book.visit(0,1,false,0,0,10,0,20,-10);
  book.visit(1,2,true,0,20,0,0,16,4);
  book.visit(2,3,false,0,16,0,8,18,6);
  book.visit(3,4,true,0,18,0,0,15,3);
  book.visit(4,-1,true,15,15,2,1,18,0);
  const expected={gross:41,repeat:12,minRepeat:10,maxRepeat:16,links:38,river:10,slide:7,edge:12};
  for(const [key,value] of Object.entries(expected)) assert.equal(book.result()[key],step*value);
}
// A confluence combines two unmixed tributaries, one already counted.
const merge=ledger(3);
merge.visit(0,2,true,0,0,5,0,5,0);
merge.visit(1,2,false,0,0,0,0,3,-3);
merge.visit(2,-1,true,5,8,0,0,8,0);
assert.deepEqual(merge.result(),{gross:8,repeat:0,minRepeat:0,maxRepeat:0,links:3,river:3,slide:0,edge:5});
console.log('Sediment mixing bounds, confluence and repeated steps passed.');
