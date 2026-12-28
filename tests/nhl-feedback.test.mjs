import assert from 'node:assert/strict';
import {reviewReason} from '../dist/nhl-feedback.js';
import {dedicated} from '../dist/nhl.js';
import {tracking} from '../dist/edge-rink.js';
for(const c of dedicated){
 const ctx={choice:c.a,number:tracking(c).number,scene:c.why,why:c.why,theme:c.theme};
 for(const reason of [c.a,'因為有空間。','我是猜的','感覺比較好','不知道']){
  const r=reviewReason({...ctx,reason},{grade:'clear',feedback:'對'});
  assert.equal(r.grade,'partial');
  assert.match(r.feedback,/？/);
  assert.ok(!r.feedback.includes(c.a));
 }
 const full={...ctx,reason:c.why};
 assert.equal(reviewReason(full,null),null);
 for(const grade of ['wrong','clear']){
  const r={grade,feedback:'再看守方的桿面。'};
  assert.deepEqual(reviewReason(full,r),r);
  assert.ok(!reviewReason(full,{grade,feedback:'你說對了球速。'}).feedback.includes('球速'));
 }
}
console.log('PASS NHL feedback checks across 45 courses');
