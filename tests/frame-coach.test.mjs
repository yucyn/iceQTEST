import assert from 'node:assert/strict';
import {bank,decision,frameCues,freezeFeedback} from '../dist/daily.js';
import worker from '../worker/index.js';

const questions=['現在跟冰球各在哪裡？我要觀察什麼？','怎麼看隊友和我的距離？','該先注意誰？'];
const prompts=new Set();let count=0;
for(const b of bank){
 const {l}=b;
 const {follow}=decision(b,b.focus||l.defaultRole||'C');
 assert.ok(follow?.endsWith('？'),b.uid);
 assert.ok(!prompts.has(follow),b.uid);prompts.add(follow);
 for(const id of b.focus?[b.focus]:Object.keys(l.roles)){
  const role=l.roles[id],info=decision(b,id);
  const cues=frameCues(l,id,l.checkpoint);
  for(const c of Object.values(cues)){
   assert.ok(c.length<=180&&!/undefined|NaN/.test(c),c);
  }
  assert.ok(cues.position.includes(role.name)&&cues.position.includes('冰球'));
  if(!Object.keys(l.opponents).length)assert.ok(cues.pressure.includes('沒有畫出對手'));
  for(const reason of ['因為有空間。','我是猜的。','這樣比較好。']){
   const reply=freezeFeedback(info,role,{grade:'clear',feedback:'讚',focus:'space'},'A','A',reason,cues);
   assert.ok(reply.includes('？')&&!reply.includes('讚'));
  }
  const wrong=freezeFeedback(info,role,{grade:'clear',feedback:'讚'},'A','B','大家都要追著球跑',cues);
  assert.ok(wrong.includes('A')&&wrong.includes('B')&&wrong.includes('漏掉')&&!wrong.includes('讚'));
  count++;
 }
}
console.log('PASS',count,'role cue and feedback checks');
const cues=frameCues(bank[0].l,'C',3);
const ask=async(question,cue)=>{
 let calls=0;
 const request=new Request('https://example.invalid/',{method:'POST',headers:{Origin:'https://court-iq-ice.vercel.app','Content-Type':'application/json'},body:JSON.stringify({scene:'課中提問｜作答前，球員正在爭球，畫面上有隊友和對手。',question,frame:{code:'01',cues}})});
 const res=await worker.fetch(request,{LIMIT:{limit:async()=>({success:true})},AI:{run:async()=>{calls++;return {response:{cue}}}}});
 return {...await res.json(),calls};
};
for(const [i,cue] of ['position','gap','watch'].entries()){
 const r=await ask(questions[i],cue);
 assert.equal(r.calls,1);assert.equal(r.answer,cues[cue]);assert.ok(r.hint);
}
assert.equal((await ask('我看不懂這一刻，左翼該先注意誰？','gap')).answer,cues.watch);
assert.equal((await ask('NHL 最新比分是多少？','gap')).calls,0);
assert.equal((await ask('隊友受傷頭暈該觀察什麼？','gap')).calls,0);
console.log('PASS observation routing, unknown and out-of-scope questions');

for(const s of ['教練我應該先看誰','教練，我現在要看誰？','這邊我應該先注意誰','請問我應該注意誰'])assert.equal((await ask(s,'gap')).answer,cues.watch,s);
