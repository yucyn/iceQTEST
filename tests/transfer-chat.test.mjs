import worker from '../worker/index.js';
import assert from 'node:assert/strict';
import {findTransfer,observe,assess} from '../worker/transfer.js';
import {scenes} from '../dist/transfer-rink.js';
import {byCode} from '../dist/curriculum.js';
import {variation} from '../dist/decision-practice.js';
let n=0;
for(const [code,pair] of scenes)for(const [i,{cue,tracks}] of pair.entries()){
 const v=variation(byCode.get(code),!!i);
 const scene='走位理由｜情境：'+v.q+'。'+cue+'建議：'+v.yes+'。依據：'+v.why+'。學員選：';
 const x=findTransfer(scene);assert.equal(x.code,code);
 const a=observe(x,'我要先觀察什麼？',''),b=observe(x,'沒注意會有什麼風險？',a);
 assert.equal(a,cue);assert.notEqual(b,a);assert.equal(b,x.risk);
 assert(!observe(x,'受傷風險？',a));
 for(const [,letter,num] of (x.hint+x.risk).matchAll(/([A-D])|(\d) 號/g))assert(tracks[letter||num],code);
 for(const [choice,why,grade,want] of [[v.no,'不管','clear','wrong'],[v.yes,'我覺得這樣比較好。','clear','partial'],[v.yes,v.why,'clear','clear']]){
  const out=assess(x,scene+choice,why,grade);
  assert.equal(out.grade,want);assert(out.feedback);
 }
 const judge=(text,model='partial')=>assess(x,scene+v.yes,text,model).grade;
 assert.equal(judge(v.yes,'clear'),'partial');
 assert.equal(judge('我會'+v.yes+'，因為'+v.why),'clear',code);
 assert.equal(judge(v.why+'，所以我不會'+v.yes,'wrong'),'wrong');
 assert.equal(judge('因為'+v.why+'，所以我會'+v.yes+'，但我其實不知道'),'partial');
 if(code==='B1'&&i)assert.equal(judge('對手沒看我，所以我切進空檔接球。'),'clear');
 const run=async(question,selected,AI)=>worker.fetch(new Request('https://example.invalid/',{
  method:'POST',headers:{'Content-Type':'application/json',Origin:'https://court-iq-ice.vercel.app'},
  body:JSON.stringify({question,scene:scene+selected})}),{AI,LIMIT:{limit:async()=>({success:true})}});
 const model={run:async(_,input)=>{
  const data=JSON.parse(input.messages[1].content);
  assert.equal(data.畫面,cue);assert.equal(data.原因,v.why);
  return {response:{grade:'partial',focus:'space'}};
 }};
 const offline={run:async()=>{throw Error('temporarily offline')}};
 const full=await (await run('我看到'+v.why+'，所以我會'+v.yes,v.yes,model)).json();
 assert.equal(full.source,'model');assert.equal(full.grade,'clear');
 const missing=await (await run('我覺得比較好',v.yes,offline)).json();
 assert.equal(missing.source,'lesson');assert.equal(missing.grade,'partial');
 const unknown=await (await run('這個角度可能也有機會',v.yes,offline)).json();
 assert.equal(unknown.grade,'partial');assert.equal(unknown.unassessed,true);assert.equal(unknown.source,'lesson');
 n++;
}
assert.equal(n,90);console.log('PASS 90 grounded follow-ups and 270 grade renderings');
