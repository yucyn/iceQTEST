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
 for(let i=0;i<=l.duration*40;i++){
  const t=i/40;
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
