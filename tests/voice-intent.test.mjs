import assert from 'node:assert/strict';
import {spokenText,voiceDecision} from '../dist/voice-intent.js';
const labels=['1 · 右上','2 · 中上','3 · 左下'];
const test=(transcript,confidence=.9,others=[])=>voiceDecision([{transcript,confidence},...others],labels);
for(const [s,i] of [['我选第2个',1],['我选一号',0],['第三個',2],['我選擇第三個',2],['右上方',0]]){
 assert.equal(test(s).index,i);assert.ok(!test(s).confirm);
}
for(const [s,i] of [['落選第二個',1],['過選1號',0],['落選三好',2],['的一個',0],['的三個',2]]){
 assert.equal(test(s).index,i);assert.ok(test(s).confirm);
}
for(const s of ['我選一號還是二號','我选一号还是2号','我選一號嗎','我選一號？','獲選好','我選四號','笑臉水災比我',''])assert.ok(test(s).retry,s);
assert.ok(test('我選二號',.32).retry);
assert.ok(test('我選二號',0).confirm);
assert.ok(test('我選二號',.64).confirm);
assert.ok(test('我選二號',.89,[{transcript:'我選一號'}]).retry);
assert.ok(!test('我選二號',.89,[{transcript:'我选第2个'}]).confirm);
assert.equal(test('拿我的').confirmText,'那我呢？');
assert.equal(test('我选第一个因为要跟队友拉开距离').reason,'因為要跟隊友拉開距離');
assert.equal(spokenText('教练我应该先看谁'),'教練我應該先看誰');
assert.equal(spokenText('因为我看到对有拉开了'),'因為我看到隊友拉開了');
console.log('PASS zh-TW transcript and confirmation tests');
