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