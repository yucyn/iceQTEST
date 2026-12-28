import assert from 'node:assert/strict';
import {bank,point} from '../dist/daily.js';
import {singleRun,decisionPoints,comparison} from '../dist/freeze.js';
import {facts,checks} from '../dist/evidence.js';
const codes=new Set(bank.map(b=>b.guide.code));
assert.equal(codes.size,45);
for(const code of codes){
 const r=singleRun(bank,code);
 for(const task of r.tasks){
  const b=bank[task.idx];
  assert.ok(b.l.roles[task.id]);
  assert.equal(b.guide.code,code);
  assert.ok(facts[checks[code].ids[0]]);
 }
}
for(const b of bank){
 const {l}=b;
 assert.ok(l.checkpoint>0&&l.checkpoint<l.predictionTime&&l.predictionTime<=l.duration);
 for(const id of b.focus?[b.focus]:Object.keys(l.roles)){
  const opts=decisionPoints(l,id,point);
  assert.equal(opts.length,2,b.uid+id);
  for(const o of opts)for(const t of [l.checkpoint,l.predictionTime,l.duration]){
   assert.doesNotMatch(comparison(b,id,t,o,point),/NaN|undefined/);
  }
 }
}
console.log('PASS freeze prompts, sources and alternate positions',codes.size,bank.length);
