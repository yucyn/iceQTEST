import assert from 'node:assert/strict';
import {saves,drillArt} from '../dist/save-drills.js';
import {tracks} from '../dist/save-tracks.js';
import {rink} from '../dist/save-drills.js';
assert.deepEqual(tracks.map(s=>s.event),[809,788,211]);
for(let i=0;i<3;i++){
 assert.ok(!drillArt(i,false).includes(saves[i][5]));
 const e=tracks[i];
 assert.ok(e.p<e.s&&e.s<e.r&&e.r<e.end);
 for(const k of ['s','a','p','g','d'])assert.ok(e.rows.some(r=>r[0]===k));
 for(const [k,n,pts] of e.rows)assert.equal(pts.length,e.end+1);
 for(let t=0;t<=e.end;t+=.25)assert.doesNotMatch(rink(i,t),/NaN|undefined/);
 assert.ok(e.rows.find(r=>r[0]==='p')[2][e.end][0]>=189*12);
 assert.doesNotMatch(drillArt(i,true),/NaN|undefined/);
}