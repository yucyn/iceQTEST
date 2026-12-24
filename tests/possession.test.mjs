import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const run=Function(readFileSync('dist/possession.js','utf8')+';return simulatePossession')();
function check(points,action,aim,expected){
 const players=Object.keys(points).map(id=>({id,label:id,opp:id.startsWith('O')}));
 const frames=Array.from({length:61},()=>({before:points,after:points}));
 const config={frames,players,start:0,end:3,initial:points.A,action,aim};
 const a=run({...config,branch:'before'}),b=run({...config,branch:'after'});
 assert.deepEqual(a,b);assert.equal(a.path.length,61);
 assert.ok(a.events.some(x=>x.kind===expected),a.summary+' expected '+expected);
 console.log(expected,a.summary);
}
check({A:[380,170],O:[390,170]},'shot','auto','steal');
check({A:[130,170],B:[310,170],O:[220,170]},'pass','auto','intercept');
check({A:[130,170],B:[310,170],O:[220,188]},'pass','auto','deflect');
check({A:[130,170],B:[310,170],C:[260,40],O:[220,170]},'pass','auto','redirect');
check({A:[380,170],O:[460,170]},'shot','auto','block');
check({A:[380,170]},'shot','正中','save');
check({A:[380,170]},'shot','上角','goal');
check({A:[380,170],O:[380,205]},'shot','下角','miss');
