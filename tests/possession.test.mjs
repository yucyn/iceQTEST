import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const run=Function(readFileSync('dist/possession.js','utf8')+';return simulatePossession')();
function check(points,action,aim,expected){
 const players=Object.keys(points).map(id=>({id,label:id,opp:id.startsWith('O')}));
 const frames=Array.from({length:61},()=>({before:points,after:points}));
 const config={frames,players,start:0,end:3,initial:points.A,action,aim};
 const a=run({...config,branch:'before'}),b=run({...config,branch:'after'});
 assert.deepEqual(a,b);assert.equal(a.path.length,61);
 assert.ok(a.events.some(x=>x.kind===expected),a.summary+' expected '+expected);
 console.log(expected,a.summary);
}
check({A:[380,170],O:[390,170]},'shot','auto','steal');
check({A:[130,170],B:[310,170],O:[220,170]},'pass','auto','intercept');
check({A:[130,170],B:[310,170],O:[220,188]},'pass','auto','deflect');
check({A:[130,170],B:[310,170],C:[260,40],O:[220,170]},'pass','auto','redirect');
check({A:[380,170],O:[460,170]},'shot','auto','block');
check({A:[380,170]},'shot','正中','save');
check({A:[380,170]},'shot','上角','goal');
check({A:[380,170],O:[380,205]},'shot','下角','miss');
function shot(keeper,pace,aim='上角',skill='均衡',y=170){
 const pos={A:[380,y]};
 const frames=Array.from({length:61},()=>({before:pos,after:pos}));
 return run({frames,players:[{id:'A',label:'A'}],start:0,end:3,initial:pos.A,action:'shot',branch:'after',keeper,pace,aim,skills:{A:skill}}).shots[0]
}
assert.equal(shot('敏捷','一般').status,'撲救成功');
assert.equal(shot('入門','一般').status,'進球');
assert.equal(shot('標準','輕推').status,'撲救成功');
assert.equal(shot('標準','強射').status,'進球');
assert.ok(shot('標準','一般','上角','重砲').seconds<shot('標準','一般').seconds);
assert.notEqual(shot('敏捷','一般','下角').action,shot('敏捷','一般','上角').action);
assert.equal(shot('標準','輕推','正中').action,'正面蝶式封擋');
assert.notEqual(shot('標準','輕推','上角','均衡',60).startY,170);
console.log('PASS: shot speed, shooter power, reaction, direction, butterfly and angle');
const {keeperPlan,puckHeight,frontView}=Function(readFileSync('dist/possession.js','utf8')+';return {keeperPlan,puckHeight,frontView}')();
for(const right of [true,false])for(const aim of [151,189])for(const loft of ['貼冰','低球','半高球','高球']){
 const g=keeperPlan([right?380:220,170],[right?549:51,aim],420,'敏捷',0,10,.05,loft);
 assert.equal(puckHeight(g,0),0);
 assert.equal(puckHeight(g,1),g.height);
 assert.equal(g.saved,true);
 assert.equal(g.gear,['貼冰','低球'].includes(loft)?'護腿':(aim>170)===right?'手套':'擋板');
 for(let i=0;i<=10;i++)assert.doesNotMatch(frontView({...g,status:g.outcome},i).svg,/NaN|undefined/);
}
const plan=(loft,extra=0)=>keeperPlan([380,170],[549,189],650,'標準',0,6,.05,loft,extra);
assert.equal(plan('高球',25).miss,true);
assert.equal(plan('高球').saved,false);
assert.equal(plan('低球').z<plan('高球').z,true);
const heightTrial=loft=>{
 const pos={A:[190,170],O:[465,170]};
 return run({frames:Array.from({length:61},()=>({before:pos,after:pos})),players:[{id:'A',label:'A'},{id:'O',label:'O',opp:true}],start:0,end:3,initial:pos.A,action:'shot',aim:'正中',branch:'after',loft});
};
assert.ok(heightTrial('低球').events.some(e=>e.kind==='block'));
assert.ok(!heightTrial('高球').events.some(e=>e.kind==='block'));
console.log('PASS: loft, crossbar, mirrored glove/blocker, pads, high shot clears lane');
function reboundTest(points,dir='自動',loft='低球',aim='正中',outlet='自動'){
 const players=Object.keys(points).map(id=>({id,label:id,opp:id.startsWith('O')}));
 const frames=Array.from({length:61},()=>({before:points,after:points}));
 const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim,loft,pace:'輕推',keeper:'敏捷',rebound:dir,outlet});
 assert.ok(r.path.every(p=>p.every(Number.isFinite)));
 assert.ok(r.events.every((e,i)=>e.i<r.path.length&&(!i||e.i>=r.events[i-1].i)));
 console.log(dir,r.summary);
 return r;
}
const attack={A:[320,170],B:[440,92],C:[440,248]};
const up=reboundTest(attack,'往上側'),down=reboundTest(attack,'往下側');
assert.match(up.summary,/B先搶到/);assert.match(down.summary,/C先搶到/);
assert.equal(up.shots.length,2);
assert.match(reboundTest({...attack,OD:[488,209],OC:[498,248]},'往下側','低球','正中','解圍').summary,/解圍/);
assert.match(reboundTest(attack,'自動','高球','下角').summary,/收住球/);
assert.match(reboundTest(attack,'自動','低球').summary,/反彈到門前中央/);
for(const reverse of [false,true]){
 const points={A:[320,170],B:[280,65],C:[300,275],OD:[470,220],OC:[375,51],OR:[370,256]};
 if(reverse)for(const pt of Object.values(points))pt[0]=600-pt[0];
 const players=Object.keys(points).map(id=>({id,label:id,opp:id.startsWith('O')!==reverse}));
 const frames=Array.from({length:61},()=>({before:points,after:points}));
 for(const outlet of ['自動','沿邊','中路','解圍']){
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'敏捷',rebound:'往下側',outlet});
  assert.ok(r.breakout);
  assert.equal(r.path.length,r.scramble.spots.length);
  assert.ok(r.path.every(pt=>pt.every(Number.isFinite)));
  assert.ok(r.events.every((e,i)=>e.i<r.path.length&&(!i||e.i>=r.events[i-1].i)));
  console.log(reverse,outlet,r.events.filter(e=>e.i>=r.breakout.start).map(e=>e.kind));
  if(outlet==='解圍')assert.equal(r.events.at(-1).kind,'clear');
  if(outlet==='中路')assert.equal(r.events.at(-1).kind,'cut');
  if(outlet==='沿邊'||outlet==='自動')assert.ok(r.events.some(e=>e.kind==='backcheck')&&r.events.at(-1).kind==='rush');
  if(r.breakout.exit)assert.ok(reverse?r.path.at(-1)[0]>=400:r.path.at(-1)[0]<=200);
 }

 for(const size of ['二打一','三打二'])for(const mark of ['封傳球線','逼持球者'])for(const play of ['傳球','自己射門','等接應']){
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'敏捷',rebound:'往下側',outlet:'沿邊',drill:{size,mark,play}});
  assert.ok(r.breakout.entry);
  assert.equal(r.path.length,r.scramble.spots.length);
  assert.ok(r.path.every(pt=>pt.every(Number.isFinite)));
  assert.equal(r.events.some(e=>e.kind==='delay'),play==='等接應');
  assert.equal(!!r.breakout.cross,play!=='自己射門');
  if(play==='傳球'&&mark==='封傳球線')assert.equal(r.events.at(-1).kind,'steal');
  if(play==='自己射門'&&mark==='逼持球者')assert.equal(r.events.at(-1).kind,'blocked');
  if(play==='傳球'&&mark==='逼持球者')assert.ok(r.events.some(e=>e.kind==='receive'));
  console.log(reverse,size,mark,play,r.events.at(-1).text);
 }

 for(const size of ['二打一','三打二'])for(const chase of ['一般回追','全速回追','不回追'])for(const play of ['自己射門','等接應']){
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'敏捷',rebound:'往下側',outlet:'沿邊',drill:{size,mark:'逼持球者',play,chase}});
  const caught=chase==='全速回追'||chase==='一般回追'&&play==='等接應';
  assert.equal(!!r.breakout.set,caught);
  assert.equal(r.events.some(e=>e.kind==='cycle'),caught);
  if(caught)assert.ok(r.events.some(e=>e.kind==='resetShot'));
  assert.equal(r.path.length,r.scramble.spots.length);
  assert.ok(r.path.every(pt=>pt.every(Number.isFinite)));
 }

 for(const size of ['二打一','三打二'])for(const zone of ['沿邊傳球','繞球門後方','弱側接應','門前掩護'])for(const mark of ['封傳球線','逼持球者']){
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'敏捷',rebound:'往下側',outlet:'沿邊',drill:{size,mark,play:'等接應',chase:'全速回追',zone}});
  assert.equal(r.breakout.zone,zone);
  assert.equal(r.path.length,r.scramble.spots.length);
  assert.ok(r.path.every(pt=>pt.every(Number.isFinite)));
  assert.ok(r.events.some(e=>e.kind==='shift'));
  assert.ok(r.events.some(e=>e.kind==='finish'));
  if(zone==='門前掩護')assert.ok(r.breakout.screen);
  if(zone==='繞球門後方'){
   const path=r.path.slice(r.breakout.set,r.breakout.cross.first+1).map(([x,y])=>[reverse?x:600-x,y]);
   assert.ok(path.some(([x,y])=>x>570&&Math.abs(y-170)<20));
   assert.ok(path.every(([x,y])=>x<549||x>570||Math.abs(y-170)>27));
  }
 }

 for(const size of ['二打一','三打二'])for(const tip of ['近身改向','遠角改向','只掩護','讓開視線'])for(const box of ['守住內側','追球']){
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'標準',rebound:'往下側',outlet:'沿邊',drill:{size,mark:'逼持球者',play:'等接應',chase:'全速回追',zone:'門前掩護',tip,box}});
  assert.equal(r.path.length,r.scramble.spots.length);
  assert.ok(r.path.every(pt=>pt.every(Number.isFinite)));
  const net=r.breakout.net;
  assert.equal(net.screen,tip!=='讓開視線');
  assert.equal(!!net.contact,tip.includes('改向'));
  if(net.contact)assert.deepEqual(r.path[net.contact],net.blade);
  if(tip==='遠角改向')assert.ok(!net.bounce&&r.events.at(-1).kind==='rushGoal');
  else {
   assert.ok(net.bounce);
   assert.equal(r.events.some(e=>e.kind==='putback'),box==='追球');
   assert.equal(r.events.at(-1).kind==='secure',box==='守住內側');
  }
 }

 for(const size of ['二打一','三打二'])for(const battle of ['自動','連續補射','防守解圍','門將壓球']){
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'標準',rebound:'往下側',outlet:'沿邊',drill:{size,mark:'逼持球者',play:'等接應',chase:'全速回追',zone:'門前掩護',tip:'近身改向',box:'追球',battle}});
  assert.equal(r.path.length,r.scramble.spots.length);
  assert.ok(r.path.every(pt=>pt.every(Number.isFinite)));
  const net=r.breakout.net;
  assert.ok(net.battle);
  const end=r.events.at(-1).kind;
  if(battle==='連續補射')assert.equal(r.events.filter(e=>e.kind==='repeat').length,2);
  if(battle==='防守解圍')assert.equal(end,'relief');
  if(battle==='門將壓球'||battle==='連續補射')assert.equal(end,'freeze');
  if(end==='freeze')assert.ok(r.path.slice(net.freeze).every(pt=>pt===r.path[net.freeze]));
  assert.ok(['rushGoal','relief','freeze'].includes(end));
 }

 for(const dot of ['上側','下側'])for(const draw of ['攻方回傳藍線','攻方側翼快射','守方沿邊出區','守方中路短傳']){
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'標準',rebound:'往下側',outlet:'沿邊',drill:{size:'三打二',mark:'逼持球者',play:'等接應',chase:'全速回追',zone:'門前掩護',tip:'近身改向',box:'追球',battle:'門將壓球',draw,dot}});
  const d=r.breakout.draw;
  assert.ok(d.start>r.breakout.net.freeze&&d.drop>d.start);
  assert.equal(d.dot[1]<170,dot==='上側');
  assert.equal(r.path.length,r.scramble.spots.length);
  assert.ok(r.path.every(pt=>pt.every(Number.isFinite)));
  assert.equal(r.events.at(-1).kind==='drawExit',draw.startsWith('守方'));
  assert.equal(r.events.some(e=>e.kind==='drawShot'),draw.startsWith('攻方'));
  console.log(draw,r.events.at(-1).text);
 }

 const contest=(a={},d={},duel=null)=>{
  const base={level:'均衡',time:'準時',dir:'往身後',react:'一般'};
  const r=run({frames,players,start:0,end:3,initial:points.A,action:'shot',branch:'after',aim:'正中',loft:'低球',pace:'輕推',keeper:'標準',rebound:'往下側',outlet:'沿邊',drill:{size:'三打二',mark:'逼持球者',play:'等接應',chase:'全速回追',zone:'門前掩護',tip:'近身改向',box:'追球',battle:'門將壓球',draw:'能力對決',duel,dot:'下側',attack:{...base,...a},defense:{...base,...d}}});
  const f=r.breakout.draw;
  assert.ok(f.hit>=f.drop&&f.control>f.hit);
  assert.deepEqual(r.path[f.control],r.scramble.spots[f.control][f.holder]);
  assert.equal(r.events.some(e=>e.kind==='drawShot'),f.atk);
  assert.equal(r.events.at(-1).kind==='drawExit',!f.atk);
  console.log(f.cause);
  return f;
 };
 assert.ok(contest({level:'熟練'}).atk);
 assert.ok(!contest({level:'入門'}).atk);
 assert.ok(!contest({time:'偏早'}).atk);
 assert.ok(!contest({time:'偏晚'}).atk);
 assert.ok(contest({},{time:'偏晚'}).atk);
 assert.ok(contest({react:'慢'},{time:'偏晚',react:'快'}).overturned);
 assert.ok(contest({dir:'往邊線'},{time:'偏晚'}).dest[1]>260);
 assert.equal(contest().first,null);
 for(const ms of [-1,120,550,1600])for(const dir of ['往邊線','往身後']){
  const result=contest({},{},{ms,dir:ms===1600?null:dir,aiMs:320,aiDir:'往邊線',timing:'測試',skill:'標準'});
  assert.equal(result.atk,ms===120);
  assert.ok(result.feedback.includes('真人對戰'));
  if(ms===120)assert.equal(result.dest[1]>260,dir==='往邊線');
 }
}
