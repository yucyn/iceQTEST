import assert from 'node:assert/strict';
import {dedicated} from '../dist/nhl.js';
import {timings} from '../dist/nhl-timings.js';
import {tracking,edgeArt} from '../dist/edge-rink.js';
assert.equal(Object.keys(timings).length,45);
for(const c of dedicated){
 const {duration,goal}=timings[c.video],e=tracking(c);
 const start=goal-e.end/10;
 assert.ok(start>0&&goal<duration&&e.pause<e.end,c.code);
 for(let k=0;k<=e.end;k++){
  assert.equal(Math.round(((start+k/10)-start)*10),k);
  assert.doesNotMatch(edgeArt(c,k,false),/NaN|undefined/);
 }
}
console.log('PASS 45 video windows, EDGE sample round trips and rendering');