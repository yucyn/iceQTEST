import assert from 'node:assert/strict';
import {bank,decision,point,puck} from '../dist/daily.js';
import {frameTurn} from '../dist/frame-dialogue.js';
const phrases=['欸他幹嘛跑那邊啊？','那個咧？','他怎麼跑去那啦？','他在幹嘛','啊那邊那個呢','蛤？','我看不懂啦','他為啥往那邊跑'];
for(const b of bank){
 const l=b.l,id=b.focus||l.defaultRole||'C',info=decision(b,id);
 const talk=(q,prior)=>frameTurn({l,id,info,t:l.checkpoint,point,puck},q,prior);
 for(const q of ['教練我聽不懂','聽不太懂','為什麼他不傳','你說誰','我是說他旁邊那個','那我可以直接衝嗎','我該怎麼走','這邊是幹嘛'])assert.ok(talk(q)?.answer.includes('？'),q);
 for(const q of phrases)assert.ok(talk(q)?.answer.includes('？'),q);
 for(const q of ["我跟隊友是不是黏太近啦？","這邊我先盯誰比較好啊？","誰在逼我啊？","我跟綠色的會不會擠在一起？","眼睛好忙喔，先瞄誰？","對手有人貼我嗎？","隊友跟我離太遠了嗎？","這邊要先顧誰啦？","灰色有誰壓上來嗎？"])assert.equal(talk(q,{key:id}),undefined,q);
 assert.ok(talk('為什麼他不傳？',{key:id}).memory.group.every(k=>k!==id));
 const color=talk('我是說綠色那個啦',talk(phrases[0]).memory);
 const mates=Object.keys(l.roles).filter(k=>k!==id);
 assert.ok(mates.length===1?color.memory.key===mates[0]:color.memory.group?.length===mates.length,b.uid);
 for(const k of mates){
  const named=talk(k+'啦',color.memory);
  assert.equal(named.memory.key,k);
  assert.ok(talk('我跟他有點遠欸',named.memory).answer.includes('距離'));
  assert.notEqual(talk('那他咧？',named.memory).answer,named.answer);
  assert.equal(talk('那他咧？',named.memory).memory.key,k);
  assert.equal(talk('為什麼啊？',named.memory).memory.key,k);
  assert.ok(talk('那我咧？',named.memory).answer.includes(info.follow));
 }
 assert.equal(talk('我頭暈該怎麼辦'),undefined);
 assert.equal(talk('NHL今年誰最強'),undefined);
 assert.ok(talk('灰色那個呢'));
 assert.ok(talk('那個99號呢').answer.includes('沒有'));
}
console.log('PASS 63 conversations, follow-ups, unknown identities and topic changes');
