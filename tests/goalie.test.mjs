import assert from 'node:assert/strict';
import {cases} from '../dist/nhl.js';
import {tracking} from '../dist/edge-rink.js';
import {closeup,detail} from '../dist/goalie.js';
const e=tracking(cases.find(c=>c.savePlay));
assert.deepEqual([e.saveAt,e.releaseAt,e.end],[36,46,49]);
for(let i=33;i<=49;i+=.25){
 assert.doesNotMatch(closeup(e,i),/NaN|undefined/);
 assert.ok(detail(e,i).includes('EDGE'));
}
assert.equal(closeup(e,49).split('<polyline').length,4);
