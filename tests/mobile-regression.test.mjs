import assert from 'node:assert/strict';
import {bank,point,puck,frameCues,localFrameHint,freezeFeedback,decision} from '../dist/daily.js';
import {localAssessment,findTransfer} from '../dist/transfer-assessment.js';
import {variation} from '../dist/decision-practice.js';
import {byCode} from '../dist/curriculum.js';
import {scenes} from '../dist/transfer-rink.js';
import {COURSES,activateLesson,LESSON} from '../dist/lesson.js';
import {puck as enginePuck} from '../dist/engine.js';
import worker from '../worker/index.js';

const v=variation(byCode.get('26'),false);
const cue=scenes.get('26')[0].cue;
const scene='走位理由｜五人站位、中區分線與門前威脅區。情境：'+v.q+'。'+cue+'建議：'+v.yes+'。依據：'+v.why+'。學員選：';
assert.equal(findTransfer(scene).code,'26');
const reported='只剩一條往中間的方向';
const cases=[
 [reported,v.yes,'clear'],['兩側沒有接球點',v.yes,'clear'],
 ['兩翼內收會讓外側缺少接球點',v.yes,'clear'],
 ['向外轉移的出口',v.yes,'partial'],['不知道',v.yes,'partial'],
 ['只剩一條往中間的方向，但外側還有人',v.yes,'partial'],
 ['不是只剩一條往中間的方向',v.yes,'partial'],
 ['今天想吃飯',v.yes,'partial'],[reported,v.no,'wrong']
];
for(const [reason,picked,expected] of cases){
 const out=localAssessment('26',false,reason,picked);
 assert.equal(out.grade,expected,reason);
 if(/今天想|不是只|但外側/.test(reason))assert.equal(out.unassessed,true);
}
const run=async(question,picked,AI)=>worker.fetch(new Request('https://example.invalid/',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://court-iq-ice.vercel.app'},body:JSON.stringify({question,scene:scene+picked})}),{AI,LIMIT:{limit:async()=>({success:true})}});
for(const AI of [{run:async()=>({response:{grade:'partial',focus:'space'}})},{run:async()=>{throw Error('temporarily offline')}},{run:async()=>({response:'broken json'})}]){
 const res=await run(reported,v.yes,AI);
 assert.equal(res.status,200);assert.equal((await res.json()).grade,'clear');
 const unknown=await (await run('不知道',v.yes,AI)).json();
 assert.equal(unknown.grade,'partial');
}
const exhausted={run:async()=>{throw Error('daily neuron quota exceeded')}};
assert.equal((await (await run(reported,v.yes,exhausted)).json()).grade,'clear');
assert.equal((await (await run('今天想吃飯',v.yes,exhausted)).json()).unassessed,true);
assert.equal((await (await run(reported,v.no,exhausted)).json()).grade,'wrong');
console.log('PASS: exact mobile reason, synonyms, echo, contradiction, vague, unrelated, wrong choice, model/malformed/offline/quota');

const lesson=bank.find(x=>x.guide.code==='26').l;
assert.deepEqual(lesson.puckSegments.map(s=>s.kind),['follow','pass','follow','pass','follow']);
activateLesson(lesson.id,lesson.caseId);
for(const seg of lesson.puckSegments.slice(1)){
 const a=puck(lesson,seg.start-1e-7),b=puck(lesson,seg.start);
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.001,'continuous boundary '+seg.start);
}
for(let i=0;i<=1000;i++){
 const t=i/100,p=puck(lesson,t);
 assert.deepEqual(p,enginePuck(t));
 const seg=lesson.puckSegments.find(s=>s.start<=t&&t<s.end)||lesson.puckSegments.at(-1);
 if(seg.kind==='follow')assert.deepEqual(p,point(lesson,seg.role,t));
 assert.deepEqual(puck(lesson,t),p,'replay and slow speed sample same game clock');
 if(t<7.6){
  for(const id of ['C','RW'])if(point(lesson,id,t).x>650)assert.ok(p.x>=650,'puck enters before skater');
 }
}
assert.equal(LESSON.phases[2].cue.includes('傳給進區的中鋒'),true);
console.log('PASS: lesson 26 five timed segments, continuous pass endpoints, no premature blue-line entry; 1001 replay samples');

const b=bank.find(x=>x.guide.code==='12');
assert.deepEqual(b.l.opponents,{},'waiting grey skaters must not enter isolated control drill');
assert.ok(bank.find(x=>x.guide.code==='15').l.opponents&&Object.keys(bank.find(x=>x.guide.code==='15').l.opponents).length>0,'active defenders retained');
const obs=localFrameHint('現在要看誰？',frameCues(b.l,'C',9.6));
assert.ok(obs.includes('中鋒')&&obs.includes('冰球')&&obs.includes('距離'));
assert.ok(!obs.includes('灰色'));
assert.notEqual(localFrameHint('現在要看誰？',frameCues(lesson,'C',9.6)),obs,'coach observes current lesson, not last scene');
assert.equal(localFrameHint('NHL 比分？',frameCues(b.l,'C',9.6)),undefined);
assert.ok(freezeFeedback(decision(b,'C'),b.l.roles.C,{grade:'clear',focus:'space',feedback:'答對了'},'1','1','不知道',frameCues(b.l,'C',4)).includes('再找一個線索'));
console.log('PASS: lesson 12 frame at 9.6 s, no waiting opponents, correct local observation, no claim of mastery for unknown reason');
