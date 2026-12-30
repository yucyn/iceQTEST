import assert from 'node:assert/strict';
import {bank,decision,freezeFeedback,frameCues} from '../dist/daily.js';
import {hintFor,analogy,nextHint} from '../dist/coach-talk.js';
import {variation} from '../dist/decision-practice.js';
const units=new Map(bank.map(b=>[b.guide.code,b.guide])), tips=new Set();
for(const [code,g] of units)for(const variant of [false,true]){
 const v=variation(g,variant),h=hintFor(code,variant);
 assert.ok(h?.endsWith('？')&&!h.includes(v.yes),code);
 tips.add(h);
 const seen=[],pool=[h,analogy(code),'先看哪裡？'];
 assert.equal(nextHint(seen,pool),h);
 assert.notEqual(nextHint(seen,pool),h);
}
assert.equal(tips.size,90);
for(const b of bank){
 const l=b.l,id=b.focus||l.defaultRole||'C',d=decision(b,id),r=l.roles[id],c=frameCues(l,id,l.checkpoint);
 const check=(choice,grade,why)=>freezeFeedback(d,r,{grade,feedback:'模型評語'},choice,'示範',why,c);
 assert.match(check('其他','wrong','大家都要追著球跑'),/漏掉/);
 assert.match(check('示範','partial','猜的'),/？/);
 if(d.code==='B3'){
  assert.match(check('示範','partial','阻擋一條路'),/傳給誰/);
  assert.match(analogy(d.code),/籃下/);
  assert.match(variation(b.guide,false).other,/直衝/);
 }
}
assert.equal(bank.length,63);
console.log('PASS 90 hints and 63 feedback scenarios');
