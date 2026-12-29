import assert from 'node:assert/strict';
import {bank,point,decision,marker,puck,freezeFeedback} from '../dist/daily.js';
import {singleRun,decisionPoints,comparison,region} from '../dist/freeze.js';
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
  const d=decision(b,id);
  assert.ok(d.prompt.trim()&&d.why.trim()&&l.roles[id].job.trim());
  assert.deepEqual(d.goal,point(l,id,l.predictionTime));
  assert.equal(new Set([d.goal,...opts].map(region)).size,3,b.uid+id);
  for(const t of [0,l.checkpoint,l.predictionTime,l.duration]){
   const used=[{...point(l,id,t),r:39}];
   const ball=marker(puck(l,t),15,used);
   assert.ok(Math.hypot(Math.max(0,Math.abs(ball.x-500)-350),Math.max(0,Math.abs(ball.y-300)-140))<=89);
   for(const name of [...Object.keys(l.opponents),...Object.keys(l.roles)])if(name!==id)marker(point(l,name,t),38,used);
   for(const p of [d.goal,...opts])marker(p,39,used);
   assert.ok(used.every(p=>Number.isFinite(p.x+p.y)));
  }
  assert.equal(opts.length,2,b.uid+id);
  for(const o of opts)for(const t of [l.checkpoint,l.predictionTime,l.duration]){
   assert.doesNotMatch(comparison(b,id,t,o,point),/NaN|undefined/);
  }
 }
}
console.log('PASS freeze prompts, sources and alternate positions',codes.size,bank.length);

{
 const unit=bank.find(b=>b.guide.code==='35');
 const info=decision(unit,'LD');
 assert.match(info.why,/左後衛自己不要直衝底角/);
 assert.doesNotMatch(freezeFeedback(info,unit.l.roles.LD,{grade:'clear',feedback:'避免對手直衝底角'},'1','1'),/避免對手直衝底角/);
}
