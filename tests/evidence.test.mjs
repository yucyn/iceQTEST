import assert from 'node:assert/strict';
import {lookup,checks,facts,games} from '../dist/evidence.js';
import {route} from '../dist/curriculum.js';
import {bank,puck,point} from '../dist/daily.js';
import worker from '../worker/index.js';
for(const item of route){
 const ref=checks[item.code];assert.ok(ref?.note);
 assert.equal(ref.ids.length===0,ref.level==='L');
 for(const id of ref.ids)assert.ok(facts[id]?.[1].startsWith('https://'));
}
for(const b of bank.filter(x=>!x.focus)){
 const l=b.l;
 let entered=false;
 for(let i=0;i<=l.duration*40;i++){
  const t=i/40;
  if(puck(l,t).x>=650)entered=true;
  if(!entered&&['16','17','18','21','22','24','26','27','30','31','32'].includes(l.number))
   for(const role of Object.keys(l.roles))assert.ok(point(l,role,t).x<=650,b.uid+' early '+role+' '+t);
  for(const id of ['puck',...Object.keys(l.roles),...Object.keys(l.opponents)]){
   const {x,y}=id==='puck'?puck(l,t):point(l,id,t);
   assert.ok(!(((x>90&&x<110)||(x>890&&x<910))&&y>277&&y<323),b.uid+' '+id+' '+t);
  }
 }
}
assert.deepEqual(games.reduce((sum,r)=>sum.map((a,i)=>a+r[i])),[23,18,190,177,3,24,1,21]);
for(const q of ['二打一傳球成功率多少？','2024 NHL總決賽第8場','2025 NHL總決賽比分','冰球受傷頭暈怎麼辦','2024 NHL總決賽誰得分？','射門最快紀錄是多少','守門員蝴蝶式怎麼練','今天的比賽誰贏？','二打一有幾成機會射進？'])assert.ok(lookup(q,'二打一').unknown,q);
for(const q of ['傳球後要移動嗎','如何護球','怎麼防守二打一','越位是什麼','2024 年 NHL 總決賽第七場比分']){
 const res=await worker.fetch(new Request('https://example.org',{method:'POST',headers:{Origin:'https://court-iq-ice.vercel.app','Content-Type':'application/json'},body:JSON.stringify({question:q,scene:'初學者'})}),{LIMIT:{limit:async()=>({success:true})}});
 assert.equal(res.status,200,q);assert.ok((await res.json()).sources.length,q);
}
console.log('PASS source coverage, NHL totals, refusals and net clearance at 40 Hz');
assert.equal(lookup('怎麼護球？','課中提問｜作答前').sources.length,1);
assert.ok(lookup('二打一怎麼打？','預判未答').hint);

for(const [q,key] of [['反手挑傳','sauce'],['冰鞋接偏球','skate'],['中區1-3-1','layers'],['後衛壓上','pinch']]){
 assert.ok(lookup(q).sources.some(r=>r.url===facts[key][1]),q);
}
assert.equal(checks.B5.level,'D');
assert.equal(checks['31'].level,'D');
assert.equal(lookup('反手挑傳怎麼練？').sources.length,1);

for(const b of bank.filter(b=>!b.focus)){
 const l=b.l;
 for(let i=0;i<=400;i++){
  const t=i/40,x=puck(l,t).x;
  if(l.number==='34')assert.ok(x>650,'faceoff stays onside');
  if(l.number==='20')assert.ok(x<350,'established power play');
  if(['21','26'].includes(l.number)&&x<650)for(const k of Object.keys(l.roles))assert.ok(point(l,k,t).x<=650);
 }
 if(l.caseId==='point-one-timer')assert.ok(puck(l,9).x>850);
}
for(const [q,k] of [['四防五','pkWall'],['中區重整','rebuild'],['八字傳球','weave'],['進攻區爭球','pointDraw']])assert.ok(lookup(q).sources.some(r=>r.url===facts[k][1]),q);

assert.equal(checks['28'].level,'D');
for(const clip of globalThis.iceReadClips){
 for(const [k,bad] of Object.entries(clip.bad))assert.deepEqual(bad.slice(0,4),clip.paths[k].slice(0,4));
}
const pair=bank.find(b=>b.l.number==='28').l;
for(const [t,k] of [[0,'LW'],[4,'LW'],[6,'C'],[8,'LW']]){
 const a=puck(pair,t), b=point(pair,k,t);
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<2);
}
for(let t=0;t<10;t+=.025){
 if(puck(pair,t).x<650)for(const k of ['C','LW'])assert.ok(point(pair,k,t).x<=650);
}
assert.ok(puck(pair,10).x>850);
assert.ok(lookup('停格判讀').sources.some(s=>s.url===facts.freeze[1]));

for(const code of ['B3','06','10','36'])assert.ok(checks[code].ids.includes('net'));
assert.match(facts.net[1],/developing-hockey-defencemen-e\.pdf#page=23$/);
