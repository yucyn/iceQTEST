// Both branches use identical rink units, action timing and contact rules.
function simulatePossession({frames,players,start,end,initial,reference,branch,action='auto',aim='auto',skills={},keeper='標準',pace='一般'}){
 const n=frames.length-1,dt=(end-start)/n;
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const mix=(a,b,u)=>a.map((x,j)=>x+(b[j]-x)*u);
 const bound=([x,y])=>[Math.max(15,Math.min(585,x)),Math.max(18,Math.min(322,y))];
 const lane=(p,a,b)=>{
  const u=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/Math.max(1,dist(a,b)**2)));
  return dist(p,mix(a,b,u));
 };
 const events=[],path=[],shots=[];
 const profile=p=>skills[p.id]||'均衡';
 const power=p=>({輕推:420,一般:650,強射:900}[pace]||650)*(profile(p)==='重砲'?1.22:profile(p)==='入門'?.82:1);
 let pos=initial.slice(),owner=null,flight=null,done=false,acted=false,ready=0,contact=0,lastTouch=null;
 let i=0,dispossessed=null,challenger=null;
 const where=p=>frames[i][branch][p.id];
 const label=p=>p.opp&&!p.label.startsWith('紅')&&!p.label.startsWith('對方')?'對方'+p.label:p.label;
 const nearest=(list,point)=>list.slice().sort((a,b)=>dist(where(a),point)-dist(where(b),point))[0];
 const record=(kind,text)=>events.push({kind,text,i,t:(start+i*dt).toFixed(1)});
 function take(p,kind,text){
  owner=p;flight=null;contact=0;pos=where(p);lastTouch=p;
  ready=i+Math.ceil(.35/dt);record(kind,text);
 }
 function launch(p,to,type,receiver){
  flight={p,to,type,receiver,from:pos,first:i,steps:Math.max(2,Math.ceil(dist(pos,to)/(dt*(type==='shot'?power(p):430))))};
  owner=null;lastTouch=p;
 }
 function decide(){
  const p=owner,goal=p.opp?51:549,dir=p.opp?-1:1;
  const foes=players.filter(q=>q.opp!==p.opp);
  const mates=players.filter(q=>q!==p&&q.opp===p.opp);
  const pressure=Math.min(...foes.map(q=>dist(where(q),pos)));
  const range=(goal-pos[0])*dir;
  const canShoot=range>0;
  const shoot=canShoot&&((!acted&&action==='shot')||((action==='auto'||acted||!mates.length)&&range<230));
  if(shoot){
   const side=aim==='上角'?-1:aim==='下角'?1:pos[1]<170?1:-1;
   const angle=Math.abs(pos[1]-170)/Math.max(20,range);
   const error=(profile(p)==="精準"?.45:profile(p)==="入門"?1.35:1)*((pressure<43?11:0)+(angle>1.2?14:0)+(range>335?10:0))+(profile(p)==="重砲"?3:profile(p)==="入門"?5:0);
   const y=170+side*((aim==='正中'?0:19)+error);
   record('shot',label(p)+'射門'+(pressure<43?'（受到壓迫）':angle>1.2?'（角度小）':''));
   launch(p,[goal,y],'shot');
   const plan=keeperPlan(pos,flight.to,power(p),keeper,i,flight.steps,dt);
   plan.shooter=label(p);plan.profile=profile(p);plan.pace=pace;plan.speed=Math.round(power(p));
   plan.last=i+flight.steps;plan.status='途中';
   flight.plan=plan;shots.push(plan);acted=true;return;
  }
  if(acted||!mates.length){ready=n+1;return}
  const options=mates.map(q=>{
   const dest=where(q);
   const gap=Math.min(100,...foes.map(d=>lane(where(d),pos,dest)));
   const advance=dir*(dest[0]-pos[0]);
   return {q,gap,score:gap+advance*.23-dist(pos,dest)*.13-(dist(pos,dest)<35?80:0)};
  }).sort((a,b)=>b.score-a.score);
  const best=options[0],forward=options.slice().sort((a,b)=>dir*(where(b.q)[0]-where(a.q)[0]))[0];
  const redirect=best!==forward&&forward.gap<26;
  record(redirect?'redirect':'pass',label(p)+(redirect?'前方被封，改傳':'傳給')+label(best.q));
  launch(p,where(best.q),'pass',best.q);acted=true;
 }
 function advance(){
  const f=flight,old=pos;
  const u=Math.min(1,(i-f.first)/f.steps);
  pos=mix(f.from,f.to,u);
  const foes=players.filter(q=>q.opp!==f.p.opp);
  const hit=foes.filter(q=>lane(where(q),old,pos)<(f.type==='shot'?17:22)+(profile(q)==='防守型'?4:0))
   .sort((a,b)=>dist(where(a),old)-dist(where(b),old))[0];
  if(hit&&f.type!=='loose'){
   if(f.type==='pass'&&lane(where(hit),old,pos)<14){
    take(hit,'intercept',label(hit)+'截下傳球');return;
   }
   const block=f.type==='shot';
   if(block){f.plan.status='封堵';f.plan.last=i}
   record(block?'block':'deflect',label(hit)+(block?'封住射門，球彈開':'碰到傳球，球改向'));
   launch(hit,bound([pos[0]+(block?-1:1)*Math.sign(f.to[0]-f.from[0])*42,pos[1]+(pos[1]<where(hit)[1]?-55:55)]),'loose');
   return;
  }
  if(u<1)return;
  flight=null;
  if(f.type==='shot'){
   const g=f.plan;g.status=g.outcome;
   if(g.miss)record('miss','射偏，球從門柱外滑過');
   else if(g.saved){pos=[g.x,g.cross];record('save','守門員'+g.action+'（撲救成功）')}
   else record('goal',label(f.p)+'射向'+g.lane+'（進球）');
   done=true;return;
  }
  const q=nearest(players,pos);
  if(q&&dist(where(q),pos)<34)take(q,'receive',label(q)+'接到球');
  else record('loose','球滑入空檔，等待爭搶');
 }
 for(i=0;i<=n;i++){
  if(!done){
   if(flight)advance();
   else if(!owner){
    if(!lastTouch&&reference)pos=reference(start+i*dt);
    const p=nearest(players,pos);
    if(p&&dist(where(p),pos)<36)take(p,'control',label(p)+'控球');
   }else{
    pos=where(owner);
    const q=nearest(players.filter(p=>p.opp!==owner.opp),pos);
    if(dispossessed&&dist(where(dispossessed),pos)>40)dispossessed=null;
    if(challenger!==q)contact=0;
    challenger=q;
    contact=q&&q!==dispossessed&&dist(where(q),pos)<(profile(q)==='防守型'?32:26)?contact+dt:0;
    if(q&&contact>=(profile(q)==='防守型'?.13:.20)&&(i>=ready||profile(q)==='防守型')){
     dispossessed=owner;take(q,'steal',label(q)+'從'+label(owner)+'手上搶斷');acted=false;
    }else if(i>=Math.max(ready,Math.round(n*.42)))decide();
   }
  }
  path.push(pos.slice());
 }
 if(!done&&flight){i=n;record('pending',flight.type==='shot'?'射門仍在途中':'球仍在移動')}
 if(!events.length){i=n;record('loose','未有人控球')}
 return {events,path,shots,summary:events.map(e=>e.t+'秒'+e.text).join('，')};
}
// Illustrative rink units, not calibrated to a league or a real player.
function keeperPlan(from,to,speed,level,first,steps,dt){
 const sign=to[0]>300?-1:1;
 const range=Math.abs(to[0]-from[0]);
 const depth=Math.min(13,range*.24);
 const angle=Math.atan2(from[1]-170,range);
 const startY=170+Math.sin(angle)*(level==='敏捷'?18:level==='入門'?9:14);
 const cross=to[1]+(from[1]-to[1])*depth/range;
 const delay=level==='敏捷'?.11:level==='入門'?.29:.20;
 const slide=level==='敏捷'?104:level==='入門'?53:74;
 const seconds=Math.hypot(to[0]-from[0],to[1]-from[1])/speed*(1-depth/range);
 const window=Math.max(0,seconds-delay);
 const delta=cross-startY,side=Math.sign(delta);
 const reach=Math.min(12,slide*window);
 const stretch=Math.min(8,window*44);
 const move=Math.min(reach,Math.abs(delta));
 const span=10+stretch;
 const miss=Math.abs(to[1]-170)>27;
 const saved=!miss&&Math.abs(delta)<=move+span;
 const sideName=side<0?'上':'下';
 const action=window===0?'原位封角':Math.abs(delta)<7?'正面蝶式封擋':Math.abs(delta)>19?'向'+sideName+'側伸腿撲救':'向'+sideName+'側橫移擋球';
 const outcome=miss?'射偏':saved?'撲救成功':'進球';
 const angleText=Math.abs(angle)<.22?'正面':from[1]<170?'上側斜角':'下側斜角';
 const reason=miss?'落點在門柱外':saved?(Math.abs(delta)<=10?'原站位已擋住球路': '有時間橫移，伸出的護具碰到球'):
  window===0?'球在門將起動前就到了':window<.12?'反應後剩下的橫移時間太短':'落點超過橫移和伸腿範圍';
 const lane=to[1]<165?'上側':to[1]>175?'下側':'中間';
 const description=angleText+'射向'+lane+'，'+level+'門將'+action+'。'+reason+'，'+outcome+'。';
 return {first,steps,sign,x:to[0]+sign*depth,startY,cross,seconds,delay,side,move,stretch,saved,miss,action,reason,description,angleText,lane,outcome,
  fraction:1-depth/range};
}

// Top-down goalie. The stick, leg pads, gloves and mask share the collision plane.
function drawKeeper(g,frame){
 const {first,steps,seconds,delay,startY,side,move,stretch,x,sign}=g;
 const u=Math.max(0,Math.min(1,(frame-first)/steps/g.fraction));
 const k=seconds>delay?Math.max(0,(seconds*u-delay)/(seconds-delay)):0;
 const y=startY+side*move*k;
 const drop=Math.min(1,k*2);
 const pad=s=>{
  const extent=9+drop+(side===s?stretch*k:0);
  return '<path d="M-4 '+(s*2)+' L'+(-8+drop*7)+' '+(s*extent)+'" stroke="#23394d" stroke-width="7"/>'+
   '<path d="M-4 '+(s*2)+' L'+(-8+drop*7)+' '+(s*extent)+'" stroke="white" stroke-width="5"/>'+
   '<path d="M2 '+(s*4)+' L7 '+(s*(7+drop*2))+'" stroke="#284b6d" stroke-width="4"/>'+
   '<circle cx="7" cy="'+(s*(7+drop*2))+'" r="'+(s===-sign?3.4:2.7)+'" fill="#f8f6dd" stroke="#283649"/>';
 };
 return '<g class="keeper" transform="translate('+x+' '+y+') scale('+sign+' 1)" stroke-linecap="round">'+
  '<ellipse rx="8" ry="10" fill="#335d77" stroke="white"/>'+pad(-1)+pad(1)+
  '<path d="M7 7 L11 -3 L12 -7" stroke="#293949" stroke-width="1.6" fill="none"/>'+
  '<circle cx="'+(4-drop*2)+'" r="5.4" fill="#ffce57" stroke="#243943"/><path d="M5 -4V4 M7 -3V3 M4 0H9" stroke="#524325" stroke-width=".8"/></g>';
}
function shotExplanation(g){
 if(!g)return '本段沒有射門';
 if(g.status==='封堵')return g.shooter+'的射門先被球員封堵，門將沒有接觸球。';
 if(g.status==='途中')return '球仍在飛行，尚未判定結果。';
 return g.shooter+'（'+g.profile+'）'+g.pace+'，'+g.description+'球到門前約 '+g.seconds.toFixed(2)+' 秒，門將反應設定 '+g.delay.toFixed(2)+' 秒。';
}

