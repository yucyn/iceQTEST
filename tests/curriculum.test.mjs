import assert from 'node:assert/strict';
import {route,byCode} from '../dist/curriculum.js';
import {bank,nextSession} from '../dist/daily.js';
import {COURSES} from '../dist/lesson.js';
assert.equal(byCode.size,route.length);
assert.equal(new Set(route.map(x=>x.question)).size,route.length);
for(const x of route){
 assert.ok(x.cue&&x.gap&&x.correct&&x.trap&&x.practice);
 assert.notEqual(x.correct,x.trap);
}
for(const c of COURSES)assert.ok(byCode.has(c.number),c.title);
for(const b of bank)assert.ok(b.guide&&b.rank===b.guide.level,b.uid);
assert.deepEqual(nextSession({history:[],exams:[]}).tasks.map(t=>bank[t.idx].guide.code),['B1','B2','B3']);
for(const c of COURSES.filter(c=>['36','39','40'].includes(c.number)))assert.equal(c.cases[0].lesson.direction,'defend');
console.log('PASS curriculum',route.length,'units',bank.length,'scenarios');
import {variants,variation,repair,recordDecision,dueUnit,scheduleReview} from '../dist/decision-practice.js';
assert.equal(variants.size,45);
for(const item of route){
 const a=variation(item,false),b=variation(item,true);
 assert.ok(a.why&&b.why&&a.why!==b.why&&a.q!==b.q);
 assert.equal(new Set([0,1,2].map(i=>repair(i,item).question)).size,3);
 const data={history:[],exams:[]};
 recordDecision(data,item.code,{action:true,explanation:false,failed:true,reason:1,variant:false});
 const due=dueUnit(data,bank,2);
 assert.equal(due.code,item.code);
 const planned=scheduleReview(nextSession({history:[],exams:[]}),bank,due);
 assert.equal(planned.tasks[0].reviewReason,1);
 assert.equal(bank[planned.tasks[0].idx].guide.code,item.code);
 assert.equal(new Set(planned.tasks.map(t=>t.uid)).size,3);
 recordDecision(data,item.code,{action:true,explanation:true,variant:true});
 assert.equal(dueUnit(data,bank,2),undefined);
}
console.log('PASS 45 paired decisions, 135 repair prompts and review completion');