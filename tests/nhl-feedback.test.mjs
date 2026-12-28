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

const misconception={grade:'wrong',feedback:'再想一想'};
const base={number:10,scene:'門前接應',choice:'側翼',why:'兩人錯開。'};
for(const [reason,fix] of [
 ['兩個接應都擠在一起讓對手封不到',/橫移/],
 ['直接傳向對方桿面就不會失去球權',/角度/],
 ['都追去角落就不怕漏人',/內側/]
]){
 const r=reviewReason({...base,reason},misconception);
 assert.match(r.feedback,fix);
 const praised={grade:'clear',feedback:'對，先看守方的位置。'};
 assert.deepEqual(reviewReason({...base,reason:'不要'+reason},praised),praised);
}
assert.equal(reviewReason({...base,reason:'不要全部追球，門前才能有人'},misconception),misconception);
