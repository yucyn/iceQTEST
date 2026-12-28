import assert from 'node:assert/strict';
import {cases,dedicated} from '../dist/nhl.js';
import {tracking,position,defense,edgeArt} from '../dist/edge-rink.js';
assert.equal(cases.filter(tracking).length,52);
assert.ok(dedicated.every(c=>tracking(c)?.event===c.event));
for(const c of cases){
 const e=tracking(c);assert.ok(e);
 assert.ok(e.note&&e.pause<e.releaseAt&&e.releaseAt<e.end);
 const puck=e.players.find(x=>x[0]==='p'),a=e.players.find(x=>x[0]==='a');
 assert.ok(a);assert.equal(a[1],e.number);
 if(c.savePlay||c.code==='21'){
  assert.equal(e.event,c.event);assert.equal(e.lost,false);
  assert.ok(e.players.every(row=>row[3].length===e.end+1&&row[3].every(Number.isFinite)));
  assert.ok(e.players.some(row=>row[0]==='d'&&row[2]));
  if(c.savePlay){
   assert.ok(e.pause<e.saveAt&&e.saveAt<e.releaseAt);
   const goalie=e.players.find(row=>row[0]==='d'&&row[1]===74);
   const shot=position(puck,e.saveAt),block=position(goalie,e.saveAt);
   assert.ok(Math.hypot(shot[0]-block[0],shot[1]-block[1])<12);
   assert.equal(e.saveEvent,393);
  }else assert.equal(a[1],14);
 }
 const [x,y]=position(puck,e.releaseAt);
 assert.ok(Math.hypot(x-e.spot[0],y-e.spot[1])<23,c.code+' orientation');
 assert.doesNotMatch(defense(e),/NaN|Infinity|undefined/);
 for(let t=0;t<=e.end;t+=.5)assert.doesNotMatch(edgeArt(c,t,t>e.pause),/NaN|Infinity|undefined/);
}
console.log('PASS 52 EDGE clips, scorer, event coordinate alignment, gaps, save and interpolated frames');