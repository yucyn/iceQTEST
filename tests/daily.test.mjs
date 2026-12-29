import {byCode} from '../dist/curriculum.js';
import assert from 'node:assert/strict';
import {grade,nextSession,bank,plan,assess,puck,point} from '../dist/daily.js';
import {COURSES,activateLesson} from '../dist/lesson.js';
import {puck as original} from '../dist/engine.js';
assert.equal(bank.length,COURSES.filter(c=>byCode.has(c.number)).reduce((count,c)=>count+c.cases.length,0)+7);
assert.equal(new Set(bank.map(x=>x.uid)).size,bank.length);
assert.deepEqual(Object.keys(bank.find(b=>b.uid==='intro/2').l.opponents),['O1','O2','O3']);
assert.equal(bank[12].l.number,'07');
assert.equal(bank[16].l.number,'08');
for(const [idx,b] of bank.entries()){
 const {l}=b;
 assert.equal(plan([],'自動',b.uid).tasks[0].idx,idx);
 if(!b.focus)activateLesson(l.id,l.caseId);
 for(let t=0;t<=l.predictionTime;t+=.1){
  const p=puck(l,t);
  assert.ok(Number.isFinite(p.x+p.y),b.uid);
  if(!b.focus)assert.ok(Math.hypot(p.x-original(t).x,p.y-original(t).y)<.01,b.uid);
  for(const id of Object.keys(l.roles)){
   const q=point(l,id,t);
   assert.ok(Number.isFinite(q.x+q.y)&&l.roles[id].why&&l.roles[id].prediction,b.uid);
  }
 }
}
const history=[],seen=new Set();
for(let i=0;i<60&&!assess(history).complete;i++){
 const run=plan(history,'自動');seen.add(run.rank);
 assert.equal(run.tasks.length,3);
 assert.equal(new Set(run.tasks.map(x=>x.idx)).size,3);
 if(i===1)assert.ok(run.tasks[0].weak&&run.tasks[0].idx===history[0].idx);
 for(const task of run.tasks)history.push({...task,ok:history.length>0});
}
assert.equal(seen.size,3);
assert.ok(assess(history).complete);
assert.equal(new Set(history.map(r=>r.uid)).size,bank.length);
console.log('PASS',bank.length,assess(history).stages.map(s=>s.total),history.length/3);

const student={history,exams:[]};
for(let i=0;i<=5;i++){
 const result=grade(Array.from({length:5},(_,j)=>({ok:j<i})));
 assert.equal(result.passed,i>=4);
 assert.equal(result.rating[0],'DDCCBA'[i]);
}
for(const rank of [0,1,2]){
 const session=nextSession(student);
 assert.equal(session.type,'階段測驗');
 assert.equal(session.rank,rank);
 assert.equal(new Set(session.tasks.map(t=>t.uid)).size,5);
 const tasks=session.tasks.map((t,i)=>({...t,ok:i>=2}));
 student.exams.push({tasks,rank,...grade(tasks)});
 const retry=nextSession(student);
 assert.equal(retry.type,'補強訓練');
 assert.deepEqual(retry.tasks.map(x=>x.uid),tasks.slice(0,2).map(x=>x.uid));
 student.exams.at(-1).reviewed=true;
 const retest=nextSession(student);
 assert.equal(retest.type,'階段重測');
 assert.deepEqual(retest.tasks.slice(0,2).map(x=>x.uid),retry.tasks.map(x=>x.uid));
 const passed=retest.tasks.map(t=>({...t,ok:true}));
 student.exams.push({rank,tasks:passed,...grade(passed),reviewed:true});
}
assert.equal(nextSession(student).type,undefined);
console.log('PASS grades, targeted reviews, retest and promotion through all levels');

import {profile,skillsFor} from '../dist/ability.js';
assert.ok(profile({history:[],exams:[]},bank).axes.every(a=>a.pct===null));
const trial={history:[{idx:0,id:'C',ok:true,date:1},{idx:0,id:'C',ok:true,date:2}],exams:[]};
for(const item of bank)assert.ok(skillsFor(item).every(i=>i>=0&&i<=4));
const def=bank.findIndex(b=>b.uid==='intro/2');
trial.history.push({idx:def,id:'B',ok:false,date:3},{idx:def,id:'B',ok:false,date:4});
assert.equal(profile(trial,bank).axes[1].pct,0);
assert.equal(profile(trial,bank).axes[2].pct,100);
assert.ok(nextSession(trial).tasks.some(t=>t.focusSkill==='防守'));
assert.equal(profile(student,bank).total,30);
console.log('PASS radar, sample window and targeted scheduling');

import {calendar,buildWeek,completeWeek,weeklyTask} from '../dist/weekly.js';
const cal=calendar(new Date(2026,11,31,23,59));
assert.equal(cal.key,'2026-12-28');
assert.equal(calendar(new Date(2027,0,3)).key,cal.key);
const after=calendar(new Date(2027,0,4));assert.equal(after.prior,cal.key);
const fresh={history:[],exams:[],weeks:{}};
const w=fresh.weeks[cal.key]=buildWeek(fresh,bank,cal);
assert.equal(w.schedule.length,7);
for(const [i,day] of cal.days.entries()){
 const session=weeklyTask(nextSession(fresh),bank,w,day,fresh);
 assert.ok(session.tasks.some(t=>skillsFor(bank[t.idx]).includes(w.schedule[i])));
 assert.equal(new Set(session.tasks.map(t=>t.uid)).size,3);
 completeWeek(fresh,session,bank);completeWeek(fresh,session,bank);
}
assert.equal(Object.keys(w.done).length,7);
const good=buildWeek(fresh,bank,after,w);
for(const day of Object.values(w.done))for(const r of day.results)r.ok=false;
const poor=buildWeek(fresh,bank,after,w);
assert.ok(poor.schedule.filter(v=>v===w.focus).length>good.schedule.filter(v=>v===w.focus).length);
console.log('PASS cross-year week, seven tasks, no duplicate completion and adaptive next week');

import {monthStats,monthPlan} from '../dist/weekly.js';
{
 const d={weeks:{},history:[],exams:[]};
 for(const day of ['2026-12-21','2026-12-31','2027-01-01']){
  const date=new Date(day+'T12:00:00').getTime(),k=calendar(new Date(date)).key;
  d.weeks[k]??={done:{}};d.weeks[k].done[day]={};
  for(let j=0;j<3;j++)d.history.push({idx:bank.findIndex(b=>b.l.number==="12"),date,ok:day.startsWith('2027')});
 }
 const dec=monthStats(d,bank,'2026-12','2027-01-03'),jan=monthStats(d,bank,'2027-01','2027-01-03');
 assert.equal(dec.done,2);assert.equal(dec.days,11);assert.equal(jan.days,3);assert.equal(jan.done,1);
 assert.equal(dec.axes[0].low,2);assert.equal(jan.axes[0].pct,100);assert.equal(monthPlan(dec)[0],0);
 console.log('PASS monthly split and recurring focus');
}

import {quarterStats,quarterKey} from '../dist/weekly.js';
{
 assert.equal(quarterKey('2026-12'),'2026-10');
 assert.equal(quarterKey('2027-01'),'2027-01');
 const idx=bank.findIndex(b=>b.l.number==='12');
 const history=['2025-10-15','2025-11-10','2025-12-31','2026-01-01'].map(day=>({idx,date:new Date(day+'T12:00:00').getTime(),ok:false}));
 const stats=quarterStats({history,weeks:{},exams:[{rank:0,date:history[1].date,tasks:[],score:4}]},bank,'2025-10');
 assert.equal(stats.axes[0].count,3);assert.deepEqual(stats.tests[0],[4]);assert.equal(stats.plan[0],0);
 console.log('PASS quarterly boundaries, exams and next-quarter focus');
}

import {yearStats,applyYear} from '../dist/weekly.js';
{
 const idx=bank.findIndex(b=>b.l.number==='12');
 const history=['2024-12-31','2025-01-03','2025-12-31','2026-01-01'].flatMap(day=>Array.from({length:5},(_,j)=>({idx,date:new Date(day+'T12:00:00').getTime(),ok:j<2})));
 const data={history,weeks:{},exams:[{rank:0,passed:true,date:history[6].date,score:4,tasks:[]}]};
 const y=yearStats(data,bank,2025);
 assert.equal(y.axes[0].count,10);assert.equal(y.axes[0].low,2);assert.equal(y.changes.length,1);
 assert.equal(yearStats(data,bank,2026).level,'基礎');
 const cal=calendar(new Date('2026-01-03T12:00:00')),w={schedule:Array(7).fill(3),done:{}};
 applyYear(data,bank,cal,w,()=>{});
 assert.equal(w.schedule[5],0);assert.equal(w.schedule[4],3);
 console.log('PASS annual rollover, promotion, recurring weakness and scheduling');
}

import {spokenChoice} from '../dist/daily.js';
{
 const labels=['1 · 左上','2 · 右下','3 · 中側'];
 for(const answer of ['2','二號','我選第二個','右下方','我選擇二號'])assert.equal(spokenChoice(answer,labels),1);
 for(const answer of ['一號還是二號','為什麼選二號','不知道','四號'])assert.equal(spokenChoice(answer,labels),-1);
 assert.equal(spokenChoice('第三個',['傳球','射門']),-1);
 assert.equal(spokenChoice('射門',['傳球','射門']),1);
 console.log('PASS voice choices and ambiguous replies');
}
