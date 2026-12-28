import assert from 'node:assert/strict';
import {dedicated,cases,choose,xy} from '../dist/nhl.js';
import {route} from '../dist/curriculum.js';
import {games} from '../dist/evidence.js';
for(const {code} of route)assert.ok(choose([{code}])?.c.codes.includes(code),code);
for(const c of cases){
 assert.ok((c.matchTitle||games[c.game-1])&&c.video.includes('/video/')&&c.article.startsWith('https://www.nhl.com/'));
 for(const k of ['P',c.focus,'A','B','C','D','E','G'])if(c[k])for(let t=0;t<=4;t+=.025){
  const [x,y]=xy(c[k],t);assert.ok(x>=0&&x<=600&&y>=0&&y<=300);
 }
}
assert.equal(choose([{code:'B5'},{code:'05',miss:true}]).code,'05');

assert.equal(dedicated.length,45);
assert.equal(new Set(dedicated.map(c=>c.id+'-'+c.event)).size,45);
assert.equal(new Set(dedicated.map(c=>c.video)).size,45);
for(const {code} of route){
 const {c}=choose([{code}]);
 assert.equal(c.code,code);
 assert.ok(c.name&&c.time&&c.sog.every(Number.isInteger)&&c.at.every(Number.isInteger));
 assert.ok(c.report.endsWith('GS'+String(c.id).slice(-6)+'.HTM'));
 const replay=choose([{code}],[{video:c.video,code,same:false,focus:'timing'}]);
 assert.notEqual(replay.c.video,c.video);
 assert.ok(replay.weak);
}
assert.equal(choose([{code:'01'},{code:'14'}],[],{'14':{due:1,grade:'wrong'}}).code,'14');

for(const c of dedicated){
 assert.match(c.video,/\d{10,}$/);
 assert.ok(!JSON.stringify(c).includes('undefined'));
 assert.equal(xy(c.A,3)[0],Math.round(300+250*c.x/89));
 assert.equal(xy(c.A,3)[1],Math.round(150-2.8*c.y));
 assert.ok(c.at.every((n,i)=>n<=c.score[i]));
}
console.log('PASS NHL dedicated, total, games',dedicated.length,cases.length,new Set(dedicated.map(c=>c.id)).size);
