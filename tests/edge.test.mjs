import assert from 'node:assert/strict';
import {cases,dedicated} from '../dist/nhl.js';
import {tracking,position,defense,edgeArt} from '../dist/edge-rink.js';
assert.equal(cases.filter(tracking).length,51);
assert.ok(dedicated.every(c=>tracking(c)?.event===c.event));
for(const c of cases){
 const e=tracking(c);if(!e){assert.equal(c.game,1);continue}
 assert.ok(e.note&&e.pause<e.releaseAt&&e.releaseAt<e.end);
 const puck=e.players.find(x=>x[0]==='p'),a=e.players.find(x=>x[0]==='a');
 if(!a)assert.equal(c.code,'21');
 else assert.equal(a[1],e.number);
 const [x,y]=position(puck,e.releaseAt);
 assert.ok(Math.hypot(x-e.spot[0],y-e.spot[1])<23,c.code+' orientation');
 assert.doesNotMatch(defense(e),/NaN|Infinity|undefined/);
 for(let t=0;t<=e.end;t+=.5)assert.doesNotMatch(edgeArt(c,t,t>e.pause),/NaN|Infinity|undefined/);
}
console.log('PASS 51 EDGE clips, scorer, event coordinate alignment, gaps, fallback and interpolated frames');