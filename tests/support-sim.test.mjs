import {readFileSync} from 'node:fs';
import {COURSES,activateLesson} from '../dist/lesson.js';
import {position,puck,ROLE_IDS} from '../dist/engine.js';
import assert from 'node:assert/strict';
const simulateSupport=Function(readFileSync('dist/support-sim.js','utf8')+';return simulateSupport')();
let runs=0;
for(const c of COURSES)for(const s of c.cases){
 const l=activateLesson(c.id,s.id),model={players:[...ROLE_IDS,...Object.keys(l.opponents)].map(id=>({id,label:id,opp:id.startsWith('O')})),defend:()=>l.direction==='defend'};
 const xy=p=>[p.x*.6,p.y*340/600],at=(p,t)=>xy(position(p.id,t)),ball=t=>xy(puck(t));
 for(const player of model.players.filter(p=>!p.opp)){
 const end=Math.min(l.duration,3),original=u=>at(player,end*u),alternate=u=>original(0).map((x,i)=>x+(i?260-x:400-x)*u);
 for(const enabled of [true,false]){
 const sim=simulateSupport({model,player,start:0,end,at,ball,original,alternate,enabled});
 assert.ok(sim.key>=0&&sim.key<=1);
 for(const frame of sim.frames)for(const p of model.players){
 assert.ok(frame.after[p.id].every(Number.isFinite));
 if(!enabled&&p!==player)assert.deepEqual(frame.before[p.id],frame.after[p.id]);
 }
 assert.deepEqual(sim.frames[0].before,sim.frames[0].after);
 runs++;
 }
 }
}
console.log('PASS',runs);

