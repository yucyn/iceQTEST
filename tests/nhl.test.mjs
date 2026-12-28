import assert from 'node:assert/strict';
import {cases,choose,xy} from '../dist/nhl.js';
import {route} from '../dist/curriculum.js';
import {games} from '../dist/evidence.js';
for(const {code} of route)assert.ok(choose([{code}])?.c.codes.includes(code),code);
for(const c of cases){
 assert.ok(games[c.game-1]&&c.video.includes('/video/')&&c.article.startsWith('https://www.nhl.com/'));
 for(const k of ['P',c.focus,'A','B','C','D','E','G'])if(c[k])for(let t=0;t<=4;t+=.025){
  const [x,y]=xy(c[k],t);assert.ok(x>=0&&x<=600&&y>=0&&y<=300);
 }
}
assert.equal(choose([{code:'B5'},{code:'05',miss:true}]).code,'05');
console.log('PASS NHL',route.length,cases.length);