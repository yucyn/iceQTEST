import assert from 'node:assert/strict';
import {dedicated} from '../dist/nhl.js';
import {timings,startTime} from '../dist/nhl-timings.js';
import {tracking,edgeArt,position} from '../dist/edge-rink.js';
assert.equal(Object.keys(timings).length,45);
for(const c of dedicated){
 const {duration,goal}=timings[c.video],e=tracking(c);
 const clock=timings[c.video], start=startTime(clock);
 assert.equal(clock.code,c.code);
 assert.equal(e.pause,clock.pause);
 assert.ok(e.pause>=0&&e.pause<e.releaseAt&&e.releaseAt<clock.goalAt&&clock.goalAt<=e.end);
 assert.ok(start+e.end/10<duration);
 assert.ok(Math.abs(start+clock.goalAt/10-goal)<1e-6);
 const [x,y]=position(e.players.find(r=>r[0]==='p'),clock.goalAt);
 assert.ok(Math.abs(x-567)<9&&Math.abs(y-127.5)<14,c.code+' goal area '+[x,y]);
 assert.ok(start>0&&goal<duration&&e.pause<e.end,c.code);
 for(let k=0;k<=e.end;k++){
  assert.equal(Math.round(((start+k/10)-start)*10),k);
  assert.doesNotMatch(edgeArt(c,k,false),/NaN|undefined/);
 }
}
console.log('PASS 45 video windows, EDGE sample round trips and rendering');