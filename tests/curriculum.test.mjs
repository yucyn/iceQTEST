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
// Additional free-practice drills have no guided assessment yet.
for(let i=1;i<=40;i++){
 const code=String(i).padStart(2,'0');
 assert.ok(byCode.has(code)&&COURSES.some(c=>c.number===code)&&bank.some(b=>b.guide.code===code),code);
}
for(const item of route)assert.ok(bank.some(b=>b.guide.code===item.code),item.code);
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
import {remember,recallDue,localDay,conceptFor,situation,restoreConcepts} from '../dist/recall.js';
import {weeklyTask,calendar,buildWeek} from '../dist/weekly.js';
{
 const at=d=>new Date(2026,11,29+d,12).getTime();
 const clear={action:true,explanation:true,grade:'clear'};
 for(const lesson of route){
  const idx=bank.findIndex(b=>b.guide.code===lesson.code),b=bank[idx];
  const data={history:[],exams:[]},task={idx,id:b.focus||b.l.defaultRole};
  const fail=()=>({failed:true,action:true,explanation:false,reason:0,grade:'wrong'});
  assert.ok(conceptFor(lesson.code)>=0);
  remember(data,bank,task,fail(),at(0));
  assert.equal(recallDue(data,bank,b.rank,at(5)),undefined);
  remember(data,bank,task,fail(),at(1));
  assert.equal(recallDue(data,bank,b.rank,at(3)),undefined);
  const first=recallDue(data,bank,b.rank,at(4));
  assert.notEqual(first.uid,b.uid);assert.notEqual(first.id,task.id);
  const session=scheduleReview(nextSession({history:[],exams:[]}),bank,{recall:first});
  const cal=calendar(new Date(at(4)));
  weeklyTask(session,bank,buildWeek(data,bank,cal),cal.today,data);
  assert.ok(session.tasks[0].recall);
  assert.equal(new Set(session.tasks.map(t=>t.idx)).size,3);
  remember(data,bank,session.tasks[0],{...clear},at(4));
  assert.equal(recallDue(data,bank,b.rank,at(10)),undefined);
  const second=recallDue(data,bank,b.rank,at(11));
  assert.notEqual(second.id,first.id);assert.notEqual(second.uid,first.uid);
  assert.notEqual(situation(second.key).q,situation(first.key).q);
  const next=scheduleReview(nextSession({history:[],exams:[]}),bank,{recall:second}).tasks[0];
  const copy=structuredClone(data);
  remember(copy,bank,next,{...clear,usedChoices:true},at(11));
  assert.ok(recallDue(copy,bank,b.rank,at(14)));
  remember(data,bank,next,{...clear},at(11));
  assert.equal(recallDue(data,bank,b.rank,at(19)),undefined);
  remember(copy,bank,next,fail(),at(14));
  assert.equal(copy.concepts[first.group].next,localDay(at(16)));
 }
 console.log('PASS 45 cross-role reviews, calendar rollover, retry and two independent verifications');
}