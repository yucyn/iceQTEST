import assert from 'node:assert/strict';
import {route} from '../dist/curriculum.js';
import {scenes,at} from '../dist/transfer-rink.js';
import {variation} from '../dist/decision-practice.js';
assert.equal(scenes.size,45);
let count=0;
for(const g of route){
 const pair=scenes.get(g.code);
 assert.equal(pair.length,2);
 assert.notDeepEqual(pair[0].tracks,pair[1].tracks);
 for(const [index,{tracks,cue}] of pair.entries()){
  const id=g.code+' '+index;
  assert(variation(g,!!index).q&&cue&&tracks.Y&&tracks.P&&tracks.A&&tracks['1'],id);
  for(const [,key] of cue.matchAll(/([A-D])/g))assert(tracks[key],id);
  for(const [,key] of cue.matchAll(/(\d) 號/g))assert(tracks[key],id);
  assert(Object.values(tracks).some(path=>path.length>1),id);
  for(let i=0;i<=120;i++){
   const points=[];
   for(const [key,path] of Object.entries(tracks)){
    const [x,y]=at(path,i/120);
    assert(x>=2&&x<=98&&y>=3&&y<=53,id);
    if(key==='K')continue;
    const puck=key==='P';
    for(const gx of [13,87])assert(Math.abs(x-gx)>=(puck?2:4)||Math.abs(y-28)>=(puck?5:7),id+' goal '+key);
    for(const [k,a,b]of points)assert(Math.hypot(x-a,y-b)>=(puck||k==='P'?2.55:6.5),id+' overlap '+k+key);
    points.push([key,x,y]);
   }
  }
  count++;
 }
}
assert(!scenes.get('B3')[1].tracks['2']);
assert(scenes.get('B3')[0].tracks['2']);
assert(scenes.get('27')[0].tracks.A.at(-1)[0]>67);
assert(scenes.get('27')[1].tracks.A.at(-1)[0]<67);
console.log('PASS',count,'transfer animations at 121 samples each');
