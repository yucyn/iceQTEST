import assert from 'node:assert/strict';
import {saves,drillArt} from '../dist/save-drills.js';
import {clips} from '../dist/goalie.js';
assert.deepEqual(saves.map(s=>s[3]),[416,397,517]);
for(let i=0;i<3;i++){
 assert.ok(!drillArt(i,false).includes(clips[i][0]));
 assert.ok(drillArt(i,true).includes('非追蹤'));
 assert.doesNotMatch(drillArt(i,true),/NaN|undefined/);
}