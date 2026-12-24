// Both branches use identical rink units, action timing and contact rules.
function simulatePossession({frames,players,start,end,initial,reference,branch,action='auto',aim='auto',skills={},keeper='標準',pace='一般',loft='貼冰',rebound=null,outlet="自動",drill=null}){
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
  owner=p;flight=null;contact=0;lastTouch=p;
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
   record('shot',label(p)+'打'+loft+'射門'+(pressure<43?'（受到壓迫）':angle>1.2?'（角度小）':''));
   launch(p,[goal,y],'shot');
   const plan=keeperPlan(pos,flight.to,power(p),keeper,i,flight.steps,dt,loft,error*1.3);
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
  const hit=foes.filter(q=>{
   if(f.type==='shot'){
    const defender=where(q);
    const along=Math.min(u,Math.max((i-f.first-1)/f.steps,dist(f.from,defender)/Math.max(.01,dist(f.from,f.to))));
    if(puckHeight(f.plan,along)>(profile(q)==='防守型'?94:73))return false;
   }
   return lane(where(q),old,pos)<(f.type==='shot'?17:22)+(profile(q)==='防守型'?4:0)})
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
   if(g.miss)record('miss','射偏，'+g.reason);
   else if(g.saved){pos=[g.x,g.cross];record('save','守門員'+g.action+'（'+g.gear+'撲救成功）')}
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
    pos=mix(pos,where(owner),Math.min(1,dt*290/Math.max(1,dist(pos,where(owner)))));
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
 const run={events,path,shots};
 if(rebound)playRebound(run,{frames,branch,players,start,dt,keeper,skills,rebound,outlet,drill});
 run.summary=events.map(e=>e.t+'秒'+e.text).join('，');
 return run;
}
// Illustrative rink units, not calibrated to a league or a real player.
// Vertical motion in cm. Aim is the intended height at the goal line.
function puckHeight(g,u){
 if(!g.height)return 0;
 const t=Math.max(0,Math.min(1,u));
 return g.height*t+490*g.flightTime*g.flightTime*t*(1-t);
}
function keeperPlan(from,to,speed,level,first,steps,dt,loft='貼冰',liftError=0,recovery=null){
 const sign=to[0]>300?-1:1;
 const range=Math.max(.001,Math.abs(to[0]-from[0]));
 const depth=Math.min(13,range*.24),fraction=1-depth/range;
 const angle=Math.atan2(from[1]-170,range);
 const readyY=170+Math.sin(angle)*(level==='敏捷'?18:level==='入門'?9:14);
 const startY=recovery?readyY+(recovery.y-readyY)*Math.max(0,1-recovery.elapsed/1.3):readyY;
 const cross=to[1]+(from[1]-to[1])*depth/range;
 const delay=(level==='敏捷'?.11:level==='入門'?.29:.20)+(recovery?Math.max(0,.17-.16*recovery.elapsed):0);
 const slide=level==='敏捷'?104:level==='入門'?53:74;
 const flightTime=Math.hypot(to[0]-from[0],to[1]-from[1])/speed;
 const height=({貼冰:0,低球:18,半高球:65,高球:103}[loft]||0)+(loft==='高球'?liftError:0);
 const z=puckHeight({height,flightTime},fraction);
 const seconds=flightTime*fraction,window=Math.max(0,seconds-delay);
 const delta=cross-startY,side=Math.sign(delta);
 const reach=Math.min(12,slide*window);
 const stretch=Math.min(8,window*44);
 const move=Math.abs(to[1]-170)>27||height>122?0:Math.min(reach,Math.abs(delta),z>37?Math.max(0,Math.abs(delta)-10):12);
 const high=z>37;
 const glove=side*sign<0;
 const hand=glove?'手套':'擋板';
 const handRange=Math.min(23,10+window*(glove?70:62));
 const handHeight=Math.min(129,83+window*205);
 const gap=Math.abs(delta)-move;
 const body=gap<=6&&z<=117;
 const miss=Math.abs(to[1]-170)>27||height>122;
 const saved=!miss&&(high?(body||(gap<=handRange&&z<=handHeight)):gap<=10+stretch);
 const sideName=side<0?'上':'下';
 const action=miss?'守住門柱':high?(body?'胸前封擋':(window?'伸出':'原位舉起')+hand):
  window===0?'原位封角':Math.abs(delta)<7?'正面蝶式封擋':Math.abs(delta)>19?'向'+sideName+'側伸腿撲救':'向'+sideName+'側橫移擋球';
 const gear=high?(body?'胸甲':hand):'護腿';
 const outcome=miss?'射偏':saved?'撲救成功':'進球';
 const angleText=Math.abs(angle)<.22?'正面':from[1]<170?'上側斜角':'下側斜角';
 const reason=miss?(height>122?'球高過橫樑':'球滑出門柱外'):saved?
  (body&&high?'球落在胸甲範圍':high?hand+'趕上了球的高度和方向':Math.abs(delta)<=10?'護腿已封住低處':'橫移後護腿碰到球'):
  high&&z>handHeight?'球高過'+hand+'能到的位置':window===0?'門將還來不及移動':'落點超過'+gear+'的橫向範圍';
 const lane=to[1]<165?'上側':to[1]>175?'下側':'中間';
 const description=angleText+'朝畫面'+lane+'打'+loft+'，到門將面前時離冰約'+Math.round(z)+'公分。'+level+'門將'+action+'，'+reason+'，'+outcome+'。';
 return {first,steps,sign,x:to[0]+sign*depth,startY,cross,seconds,delay,side,move,stretch,saved,miss,action,reason,description,angleText,lane,outcome,
  fraction,height,flightTime,z,loft,gear,high,handRange,handHeight,fromY:from[1],toY:to[1]};
}
// Top-down goalie. The stick, leg pads, gloves and mask share the collision plane.
function drawKeeper(g,frame){
 const {first,steps,seconds,delay,startY,side,move,stretch,x,sign}=g;
 const u=Math.max(0,Math.min(1,(frame-first)/steps/g.fraction));
 const k=seconds>delay?Math.max(0,(seconds*u-delay)/(seconds-delay)):0;
 const y=startY+side*move*k;
 const drop=g.high||g.miss?0:Math.min(1,k*2);
 const pad=s=>{
  const arm=g.high&&!g.miss&&side===s?7+Math.min(g.handRange-7,Math.abs(g.cross-g.startY))*k:7+drop*2;
  const extent=9+drop+(!g.high&&!g.miss&&side===s?stretch*k:0);
  return '<path d="M-4 '+(s*2)+' L'+(-8+drop*7)+' '+(s*extent)+'" stroke="#23394d" stroke-width="7"/>'+
   '<path d="M-4 '+(s*2)+' L'+(-8+drop*7)+' '+(s*extent)+'" stroke="white" stroke-width="5"/>'+
   '<path d="M2 '+(s*4)+' L7 '+(s*arm)+'" stroke="#284b6d" stroke-width="4"/>'+
   '<circle cx="7" cy="'+(s*arm)+'" r="'+(s===-sign?3.4:2.7)+'" fill="#f8f6dd" stroke="#283649"/>';
 };
 return '<g class="keeper" transform="translate('+x+' '+y+') scale('+sign+' 1)" stroke-linecap="round">'+
  '<ellipse rx="8" ry="10" fill="#335d77" stroke="white"/>'+pad(-1)+pad(1)+
  '<path d="M7 7 L11 -3 L12 -7" stroke="#293949" stroke-width="1.6" fill="none"/>'+
  '<circle cx="'+(4-drop*2)+'" r="5.4" fill="#ffce57" stroke="#243943"/><path d="M5 -4V4 M7 -3V3 M4 0H9" stroke="#524325" stroke-width=".8"/></g>';
}
function shotExplanation(g){
 if(!g)return '本段沒有射門';
 if(g.status==='封堵')return g.shooter+'的'+g.loft+'射門先被球員封堵，門將沒有接觸球。';
 if(g.status==='途中')return '球仍在飛行，尚未判定結果。';
 return g.shooter+'（'+g.profile+'）'+(g.pace==='一般'?'一般球速':g.pace)+'，'+g.description+'球到門前約 '+g.seconds.toFixed(2)+' 秒，門將反應設定 '+g.delay.toFixed(2)+' 秒。';
}


// Shooter's view. Mirror the lateral axis for shots at the left net.
function frontView(g,frame){
 const limit=g.status==='封堵'?(g.last-g.first)/g.steps:g.saved?g.fraction:1;
 const u=Math.min(limit,Math.max(0,(frame-g.first)/g.steps));
 const t=Math.min(1,u/g.fraction),k=g.seconds>g.delay?Math.max(0,(t*g.seconds-g.delay)/(g.seconds-g.delay)):0;
 const xOf=y=>200-g.sign*(y-170)*4;
 const cx=xOf(g.startY+g.side*g.move*k);
 const z=puckHeight(g,u);
 const drop=g.high||g.miss?0:Math.min(1,2*k);
 const at=v=>[xOf(g.fromY+(g.toY-g.fromY)*v),184-puckHeight(g,v)*1.15];
 const [x,y]=at(u),face=67+drop*28;
 const hit=g.status==='撲救成功'&&u>=g.fraction;
 const glow=hit?'#f5af29':'#fafcfa';
 function limb(d){
  const active=g.high&&!g.miss&&g.gear===(d>0?'手套':'擋板');
  const reach=active?Math.min(g.handRange*4,Math.abs(xOf(g.cross)-xOf(g.startY+g.side*g.move))):43;
  const hx=d*(43+(reach-43)*k);
  const hy=active?103+(184-Math.min(g.handHeight,g.z)*1.15-103)*k:105+drop*23;
  const leg=d*(24+drop*11+(!g.high&&d===-g.side*g.sign?g.stretch*4*k:0));
  const hand=active?glow:'#fafcfa';
  return `<path d="M${d*15} 128 L${d*23} 149 L${leg} 174" stroke="#15394f" stroke-width="22" fill="none"/>
   <path d="M${d*13} ${142+drop*21} L${leg} 173" stroke="#203c51" stroke-width="26"/>
   <path d="M${d*13} ${142+drop*21} L${leg} 173" stroke="${g.gear==='護腿'?glow:'#fff'}" stroke-width="21"/>
   <path d="M${d*13} ${142+drop*21} L${leg} 173" stroke="#75b5bd" stroke-width="5" stroke-dasharray="4 6"/>
   <path d="M${d*20} ${face+21} L${d*34} ${face+41} L${hx} ${hy}" fill="none" stroke="#164d62" stroke-width="18"/>
   <g transform="translate(${hx} ${hy})" stroke="#143346" stroke-width="2.4">${d>0?
    '<path d="M-14 6 Q-20 -18 0 -18 Q21 -18 15 2 L5 16 L-10 13Z" fill="'+hand+'"/><path d="M-6 -9L9 6M8 -9L-6 6" stroke="#29817e"/>':
    '<path d="M0 0 L17 '+(179-hy)+' h32" fill="none" stroke-width="5"/><rect x="-13" y="-18" width="26" height="36" rx="4" fill="'+hand+'"/><path d="M-8 -8H8M-8 8H8" stroke="#29817e"/>'}</g>`;
 }
 const path=Array.from({length:21},(_,i)=>at(Math.max(0,u-.36*(1-i/20))).join(',')).join(' ');
 const svg=`<rect width="400" height="216" fill="#e8f4f7"/><rect x="92" y="44" width="216" height="140" fill="#fff"/>
 <path d="${Array.from({length:17},(_,i)=>'M'+(104+i*12)+' 44v140').join('')+Array.from({length:11},(_,i)=>'M92 '+(56+i*12)+'h216').join('')}" stroke="#d3e0e4"/>
 <path d="M92 184V44H308V184" fill="none" stroke="#c14341" stroke-width="7" stroke-linejoin="round"/>
 <path d="M0 186H400" stroke="#a6cdd6" stroke-width="3"/>
 <g fill="#315568" font-size="17" font-weight="700" text-anchor="middle"><text x="98" y="25">擋板側</text><text x="302" y="25">手套側</text></g>
 <g transform="translate(${cx} 0)" stroke-linecap="round">
 <ellipse cy="183" rx="66" ry="7" fill="#20464c24"/>
 <path d="M-25 ${face+16}H25L21 141H-21Z" fill="${g.gear==='胸甲'&&hit?glow:'#166176'}" stroke="#163752" stroke-width="3"/>
 <path d="M-21 ${face+37}h42" stroke="#94e4d3" stroke-width="8"/>
 ${limb(-1)}${limb(1)}
 <g transform="translate(0 ${face})"><rect x="-16" y="-18" width="32" height="38" rx="12" fill="#f7c15c" stroke="#19354c" stroke-width="3"/><rect x="-12" y="-5" width="24" height="18" rx="6" fill="#203747"/><path d="M-6 -4V12M0 -4V12M6 -4V12M-11 3H11M-10 8H10" stroke="white" stroke-width="1.4"/></g></g>
 ${frame>=g.first?'<ellipse cx="'+x+'" cy="185" rx="11" ry="3" fill="#13262b38"/><polyline points="'+path+'" fill="none" stroke="#e17327" stroke-width="4" stroke-dasharray="6 4"/><circle cx="'+x+'" cy="'+y+'" r="7" stroke="white" stroke-width="2" fill="#101f28"/>':''}
 `;
 return {svg,height:Math.round(z)};
}


// Continue the saved shot on its own timeline, without changing course frames.
function playRebound(run,{frames,branch,players,start,dt,keeper,skills,rebound,outlet,drill}){
 const shot=run.shots.at(-1);
 if(!shot||shot.status!=='撲救成功')return;
 const first=shot.last,from=run.path[first],sign=shot.sign;
 const record=(kind,text,i)=>run.events.push({kind,text,i,t:(start+i*dt).toFixed(1)});
 if(rebound==='自動'&&(shot.gear==='手套'||shot.gear==='胸甲')){
  record('held','門將收住球，沒有補射',first);return;
 }
 const side=rebound==='往上側'?-1:rebound==='往下側'?1:rebound==='正前方'?0:
  Math.abs(shot.cross-170)<4?0:Math.sign(shot.cross-170);
 const strength=Math.min(132,Math.max(64,shot.speed*.14))*(shot.gear==='擋板'?1.1:1);
 const goal=[sign>0?51:549,170];
 const target=[from[0]+sign*strength*(side ? .73 : 1),from[1]+side*strength*.72];
 const direction=side<0?'畫面上側':side>0?'畫面下側':'門前中央';
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
 const name=p=>p.opp&&!p.label.startsWith('紅')&&!p.label.startsWith('對方')?'對方'+p.label:p.label;
 let spots=frames[first][branch];
 const speed=p=>skills[p.id]==='入門'?95:skills[p.id]==='防守型'?142:122;
 const rank=team=>players.filter(p=>p.opp===team).sort((a,b)=>dist(spots[a.id],target)/speed(a)-dist(spots[b.id],target)/speed(b));
 const [attacker,back]=rank(sign>0),[defender,cover]=rank(sign<0);
 const chase=[attacker,defender].filter(Boolean);
 const roles=new Map(chase.map(p=>[p,target]));
 if(cover)roles.set(cover,mix(goal,target,.36));
 if(back)roles.set(back,[goal[0]+sign*73,170-(side||1)*55]);
 const r=run.scramble={first,target,direction,spots:[],roles:[...roles.keys()].map(p=>p.id)};
 record('rebound',(rebound==='自動'?shot.gear:'指定練習')+'反彈到'+direction,first);
 const detail=[name(attacker)+'搶補射',defender&&name(defender)+'爭球',cover&&name(cover)+'守門前',back&&name(back)+'到另一側接應'].filter(Boolean).join('、');
 record('race',detail,first+1);
 run.path.length=first+1;r.spots[first]=spots;
 const push=pt=>{run.path.push(pt);r.spots[run.path.length-1]=spots};
 const ticks=seconds=>Math.max(1,Math.ceil(seconds/dt));
 let winner,point=from;
 for(let j=1;j<=ticks(3.6);j++){
  const u=Math.min(1,j*dt/.65);
  point=mix(from,target,u*(2-u));
  const next={...spots};
  for(const [p,dest] of roles){
   if(j*dt<(skills[p.id]==='防守型' ? .10 : .18))continue;
   const a=spots[p.id],aim=chase.includes(p)?mix(point,target,.45):dest;
   next[p.id]=mix(a,aim,Math.min(1,speed(p)*dt/Math.max(.1,dist(a,aim))));
  }
  spots=next;push(point);
  if(j*dt<.16)continue;
  const order=chase.slice().sort((a,b)=>dist(spots[a.id],point)-dist(spots[b.id],point));
  if(dist(spots[order[0].id],point)<=21){
   winner=order[0];break;
  }
 }
 const reached=run.path.length-1;
 r.pickup=reached;
 if(!winner){record('loose','還沒有人控制反彈球',reached);return}
 if(winner===defender){
  // Work in attacking coordinates so either team can break out.
  const X=x=>sign>0?x:600-x;
  const own=players.filter(p=>p.opp===winner.opp&&p!==winner);
  const rivals=players.filter(p=>p.opp!==winner.opp);
  const initial=point.slice();
  const rankLane=(a,b,c)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1];
   const u=Math.min(1,Math.max(0,((c[0]-a[0])*dx+(c[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
   return dist(mix(a,b,u),c);
  };
  const nearest=(fn)=>Math.min(170,...rivals.map(p=>fn(spots[p.id])));
  const lanes=[];
  for(const mate of own){
   const here=spots[mate.id];
   for(const y of [50,290,170]){
    const dest=[X(Math.min(360,Math.max(233,X(here[0])+28))),y];
    const travel=dist(here,dest)/speed(mate);
    const gap=nearest(q=>rankLane(initial,dest,q)),space=nearest(q=>dist(q,dest));
    const score=Math.min(55,gap)*1.8+Math.min(70,space)-travel*48-dist(initial,dest)*.09;
    lanes.push({mate,dest,score,travel,gap,space,type:y===170?'中路':'沿邊',side:y===170?'中路':y<170?'上側邊線':'下側邊線'});
   }
  }
  lanes.sort((a,b)=>b.score-a.score);
  const pick=lanes.find(l=>l.travel<1.75&&(outlet==='自動'||l.type===outlet));
  const timeline={start:reached,choice:outlet,owner:name(winner)};
  run.breakout=timeline;
  const at=()=>run.path.length-1;
  const event=(kind,msg)=>record(kind,msg,at());
  const move=(p,dest,rate=1)=>{
   const a=spots[p.id],s=speed(p)*rate*dt;
   return mix(a,dest,Math.min(1,s/Math.max(.01,dist(a,dest))));
  };
  event('turnover',name(winner)+'先搶到，轉守為攻');
  if(!pick||outlet==='解圍'||outlet==='自動'&&pick.gap<12){
   const out=[X(252),point[1]<170?23:317];
   event('clear',name(winner)+(outlet==='解圍'?'選擇解圍':!pick?'沒有及時接應，側邊解圍':'傳球線被封，側邊解圍'));
   for(let j=1;j<=ticks(.65);j++)push(mix(point,out,j/ticks(.65)));
   timeline.reason='往側邊解圍，沒有隊友控球接應，不算快攻。';
   return;
  }
  const {mate,dest,side:lane}=pick;
  const support=own.filter(p=>p!==mate).sort((a,b)=>X(spots[b.id][0])-X(spots[a.id][0]))[0];
  const retreat=rivals.slice().sort((a,b)=>X(spots[b.id][0])-X(spots[a.id][0]));
  const safety=retreat[0],press=retreat.slice(1).sort((a,b)=>dist(spots[a.id],point)-dist(spots[b.id],point))[0];
  const chaser=drill?.chase&&drill.chase!=='不回追'?retreat.find(p=>p!==safety&&(drill.size!=='三打二'||p!==press)):null;
  const wing=dest[1]<=170?258:82;
  timeline.receiver=name(mate);timeline.dest=dest;timeline.lane=lane;
  timeline.reason=pick.gap<25?'出球線靠近對手，有攔截風險。':pick.space<50?'傳球線有空間，但接球點附近有人盯防。':'出球線和接球點都有空間。';
  timeline.roles=[winner,mate,support,safety,press].filter(Boolean).map(p=>p.id);
  const release=Math.max(.32,pick.travel-dist(initial,dest)/340+.1);
  const left=[X(Math.max(52,Math.min(181,X(initial[0])+28))),initial[1]];
  const update=phase=>{
   const next={...spots};
   const carrier=phase===2?spots[mate.id]:point;
   const lead=X(carrier[0]);
   for(const p of own){
    const goal=p===mate?(phase===2?[X(472),dest[1]*.6+68]:dest):p===support?[X(Math.min(lead+90,lead>=400?426:382)),wing]:[X(Math.max(94,lead-85)),p.id.includes('L')?94:238];
    next[p.id]=move(p,goal,p===mate?1.12:.94);
   }
   next[winner.id]=move(winner,phase===0?left:[X(Math.max(92,lead-95)),170],.82);
   for(const [idx,p] of retreat.entries()){
    const goal=p===safety?[X(Math.min(508,Math.max(334,lead+92))),170]:
     p===press?(phase===0?carrier:[X(Math.min(485,lead+18)),carrier[1]]):
     [X(Math.min(468,Math.max(262,lead+47+idx*9))),idx%2?225:115];
    if(drill&&support&&safety&&(drill.size!=='三打二'||press&&own.length>=2)&&phase===2&&p!==safety&&(p!==press||drill.size==='二打一')){
     next[p.id]=p===chaser?move(p,[X(Math.min(lead-34,drill.chase==='全速回追'?363:311)),dest[1]*.55+76],1.1):move(p,[X(295-idx*28),idx%2?268:72]);continue;
    }
    next[p.id]=move(p,goal,p===press ? .94 : 1.05);
   }
   spots=next;
  };
  for(let j=1;j<=ticks(release);j++){
   update(0);point=mix(initial,spots[winner.id],Math.min(1,j/ticks(.18)));push(point);
  }
  timeline.pass=at();timeline.from=point;
  event('outlet',name(winner)+'傳向'+lane+'的'+name(mate));
  const flight=ticks(dist(point,dest)/360),source=point;
  for(let j=1;j<=flight;j++){
   update(1);
   const last=point;point=mix(source,dest,j/flight);push(point);
   const hit=rivals.find(p=>rankLane(last,point,spots[p.id])<(skills[p.id]==='防守型'?21:16));
   if(hit){
    timeline.loss=at();event('cut',name(hit)+'攔截，反攻中斷');
    timeline.reason='出球時'+name(hit)+'滑進傳球線。先看對手能否碰到球，再選另一條線。';
    push(spots[hit.id]);return;
   }
  }
  if(dist(point,spots[mate.id])>26){event('loose','接應未到，球權未定');timeline.reason='隊友沒趕上，應等接應到位再傳。';return}
  timeline.exit=at();event('exit',name(mate)+'接球出區，往'+(sign>0?'右':'左')+'快攻');
  if(support)event('support',name(support)+'在另一側接應');
  if(safety)event('backcheck',name(safety)+'回防守中路'+(press?'、'+name(press)+'追持球者':''));
  for(let j=1;j<=ticks(2.2);j++){
   update(2);point=spots[mate.id];push(point);
   if(X(point[0])>=413)break;
  }
  event('rush',X(point[0])>=400?name(mate)+'帶球進入進攻區':name(mate)+'在中區推進');
  if(!drill||X(point[0])<400)return;
  const three=drill.size==='三打二';
  const trail=three&&[winner,...own].filter(p=>p!==mate&&p!==support)
   .sort((a,b)=>dist(spots[a.id],point)-dist(spots[b.id],point))[0];
  if(!support||!safety||three&&(!trail||!press)){
   timeline.reason+='本課人數不足，請切換人數或到第 01 課練習。';return;
  }
  const close=drill.mark==='逼持球者', hold=drill.play==='等接應';
  const defenders=three?[safety,press]:[safety];
  const side=point[1]>170?1:-1;
  const active=[mate,support,...defenders,...(three?[trail]:[])];
  timeline.roles=[...new Set([...timeline.roles,...active.map(p=>p.id)])];
  timeline.entry=at();
  event('entry',drill.size+'：'+name(safety)+drill.mark+(three?'，'+name(press)+'守另一側，'+name(trail)+'跟進中路':''));
  const carry=[X(463),170+side*61],far=[X(493),170-side*64],slot=[X(438),170];
  const coverPoint=[X(432),170+side*40];
  if(chaser){
   timeline.roles=[...new Set([...timeline.roles,chaser.id])];
   event('pursue',name(chaser)+'從後方'+drill.chase);
  }else if(drill.chase&&drill.chase!=='不回追')event('short','本課沒有多餘的防守者可回追');
  const skate=(waiting=false)=>{
   const next={...spots};
   next[mate.id]=move(mate,waiting?[X(451),170+side*92]:carry);
   next[support.id]=move(support,far);
   if(three){
    next[trail.id]=move(trail,slot,.88);
    next[press.id]=move(press,[X(508),170-side*44]);
   }
   if(chaser)next[chaser.id]=move(chaser,coverPoint,drill.chase==='全速回追'?1.46:1);
   next[safety.id]=move(safety,close?[X(490),170+side*49]:[X(478),170],waiting?1.2:1);
   spots=next;
  };
  const advance=wait=>{
   for(let j=0;j<ticks(wait?.68:.64);j++){skate(wait);point=spots[mate.id];push(point)}
  };
  advance(false);
  if(hold){event('delay',name(mate)+'往外側減速，等'+name(trail||support)+'接應');advance(true)}
  const pass=hold||drill.play==='傳球';
  let shooter=mate;
  timeline.reason=close?'防守者逼近持球者，先看另一側的傳球線。':'防守者站在兩人之間，橫傳容易被截，先看自己和球門之間有沒有人。';
  timeline.reason+=hold?'往外滑能等隊友跟上，也讓守方有時間補位。':'隊友還沒就位時，可以往外側減速等接應。';
  if(chaser&&dist(spots[chaser.id],coverPoint)<17){
   defenders.push(chaser);
   timeline.set=at();
   event('even',name(chaser)+'回追到位，'+(three?'三打三':'二打二')+'轉陣地戰');
   if(drill.zone&&drill.zone!=='拉高回傳'){
    const zone=timeline.zone=drill.zone;
    const wrap=zone==='繞球門後方',weak=zone==='弱側接應',screen=zone==='門前掩護';
    const loc=(x,y)=>[X(x),170+side*y];
    const receiver=weak||wrap?support:trail||support;
    const extra=three?(receiver===support?trail:support):null;
    const target=wrap?loc(480,-75):weak?loc(446,-98):screen?loc(408,53):loc(407,128);
    const wall=wrap?loc(525,111):weak?loc(449,120):loc(516,130);
    const why={
     '沿邊傳球':'沿邊往回傳，把追球的人帶離中路。接球後斜滑進來，先看防守者的球桿能不能碰到射門。',
     '繞球門後方':'持球者繞到門後，迫使防守轉身。隊友在另一側離開門柱一點，留出接球快射的空間。',
     '弱側接應':'弱側就是離球較遠的那側。等防守靠向球，再看中間能不能傳過去，接球者趁補位前往內滑。',
     '門前掩護':'傳球後滑到門前，讓門將較晚看見出手。站在球門區外，不碰門將，出手前讓開冰球路線。'
    };
    timeline.reason=why[zone];
    event('shape',zone+'：'+name(mate)+'沿邊帶球，'+name(receiver)+(weak?'拉到弱側':wrap?'在另一側接應':'拉開接應'));
    let carrier=wall,lead=target,check=loc(481,85),guard=loc(510,35),cover=loc(484,-40);
    const step=()=>{
     const next={...spots};
     for(const [p,d] of [[mate,carrier],[receiver,lead],[chaser,check],[safety,guard],[extra,loc(402,0)],[three&&press,cover]]){
      if(p)next[p.id]=move(p,d);
     }
     spots=next;
    };
    const glide=(who,seconds)=>{
     for(let j=0;j<ticks(seconds);j++){step();point=spots[who.id];push(point)}
    };
    event('shift',name(chaser)+'跟向邊線，'+name(safety)+'補門前'+(three?'，'+name(press)+'守弱側':''));
    glide(mate,Math.max(1.2,dist(spots[receiver.id],target)/speed(receiver),dist(point,wall)/speed(mate)));
    if(wrap){
     event('wrap',name(mate)+'繞過門後，'+name(safety)+'換守另一側門柱');
     for(const end of [loc(583,69),loc(583,-69),loc(542,-99)]){
      carrier=end;
      if((end[1]-170)*side<0){guard=loc(518,-29);check=loc(522,51);cover=loc(461,-22)}
      glide(mate,dist(point,end)/speed(mate));
     }
    }
    if(weak){guard=loc(504,47);check=loc(487,103);cover=loc(481,-64)}
    const origin=point,n=ticks(dist(origin,target)/355);
    timeline.cross={first:at(),last:at()+n,origin,target};
    event('cycle',name(mate)+(weak?'橫傳弱側給':wrap?'從門側傳給':screen?'回傳給':'沿邊傳給')+name(receiver));
    for(let j=1;j<=n;j++){
     step();
     const prev=point;point=mix(origin,target,j/n);push(point);
     const hit=defenders.find(p=>rankLane(prev,point,spots[p.id])<15);
     if(hit){event('steal',name(hit)+'補位攔截');timeline.reason+='這次守方先碰到球，下次先護球等路線打開。';return}
    }
    shooter=receiver;
    event('receive',name(receiver)+'接球');
    lead=wrap?loc(483,-64):weak?loc(458,-61):screen?loc(424,18):loc(440,61);
    check=weak?loc(454,42):loc(481,77);
    guard=screen?loc(488,44):wrap?loc(519,close?43:15):weak?loc(505,29):loc(511,close?-13:15);
    cover=weak?loc(482,close?-15:-44):wrap?loc(451,-48):loc(471,-51);
    if(screen){
     carrier=loc(507,5);
     event('screen',name(mate)+'到門前掩護，'+name(safety)+'跟進卡位');
     glide(shooter,1.36);
     timeline.screen=rankLane(point,loc(536,0),spots[mate.id])<13;
     if(drill.tip){
      carrier=loc(507,drill.tip.includes('改向')?14:38);
      guard=drill.box==='守住內側'?loc(513,48):loc(472,79);
      if(drill.tip==='讓開視線')timeline.screen=false;
     }else carrier=loc(511,34);
     glide(shooter,.26);
    }else{
     event('resetShot',name(receiver)+'往內滑，'+name(three&&weak?press:safety)+'補射門線');
     glide(shooter,wrap?.22:weak?.39:.75);
    }
   }else{
   const high=trail||support,wall=[X(478),170+side*125],top=[X(407),170-side*31];
   timeline.reason='人數已追平，先沿邊護球，把防守帶向邊線。接應者往藍線方向拉開，接回傳後先看門前的射門線。';
   event('protect',name(mate)+'往邊線護球，'+name(high)+'拉高接應');
   const rotate=()=>{
    const next={...spots};
    next[mate.id]=move(mate,wall);
    next[high.id]=move(high,top);
    next[chaser.id]=move(chaser,[X(481),170+side*72]);
    next[safety.id]=move(safety,[X(494),170+side*(close?81:21)]);
    if(three){
     next[support.id]=move(support,[X(515),170-side*63]);
     next[press.id]=move(press,[X(491),170-side*52]);
    }
    spots=next;
   };
   for(let j=0;j<ticks(1.18);j++){rotate();point=spots[mate.id];push(point)}
   const origin=point,n=ticks(dist(origin,top)/360);
   if(defenders.some(p=>rankLane(origin,top,spots[p.id])<17)||dist(spots[high.id],top)>22){
    event('keep','回傳路線還沒打開，沿邊保有球權');return;
   }
   timeline.cross={first:at(),last:at()+n,origin,target:top};
   event('cycle',name(mate)+'回傳給'+name(high));
   for(let j=1;j<=n;j++){rotate();point=mix(origin,top,j/n);push(point)}
   shooter=high;
   event('resetShot',name(high)+'接到回傳，往中間滑找射門線');
   for(let j=0;j<ticks(.37);j++){
    spots={...spots,[high.id]:move(high,[X(443),170-side*20])};
    point=spots[high.id];push(point);
   }
   if(defenders.some(p=>rankLane(point,[X(549),170+side*19],spots[p.id])<16)){
    event('keep','射門線被擋住，繼續控球等空檔');return;
   }
   }
  }else if(pass){
   const receiver=hold&&three?trail:support;
   const origin=point,target=receiver===trail?slot:far,n=ticks(dist(origin,target)/365);
   timeline.cross={first:at(),last:at()+n,origin,target};
   event('feed',name(mate)+'傳給'+name(receiver));
   for(let j=1;j<=n;j++){
    skate(hold);
    const prev=point;point=mix(origin,target,j/n);push(point);
    const hit=defenders.find(p=>rankLane(prev,point,spots[p.id])<19);
    if(hit){event('steal',name(hit)+'攔截傳球');push(spots[hit.id]);return}
   }
   if(dist(spots[receiver.id],point)>23){event('miss','接應未到，傳球落空');return}
   shooter=receiver;
   event('receive',name(shooter)+'接球');
  }
  const power=skills[shooter.id]==='重砲'?805:skills[shooter.id]==='入門'?470:605;
  if(timeline.zone==='門前掩護'&&drill.tip){
   const loc=(x,y)=>[X(x),170+side*y];
   const tip=drill.tip.includes('改向'),box=drill.box==='守住內側';
   const net=timeline.net={start:at(),id:mate.id,guard:safety.id,screen:timeline.screen,tip};
   const blade=loc(507,-5),corner=drill.tip==='遠角改向';
   const speedIn=power*.8;
   event('finish',name(shooter)+'低射，門將'+(timeline.screen?'視線受阻，較晚看見球':'看清出手，提前封角'));
   timeline.reason='門前站在球門區外，球桿貼冰。守方先佔球員和球門之間的位置，再找落點。';
   if(tip){
    const n=Math.max(3,ticks(dist(point,blade)/speedIn));
    for(let j=1;j<=n;j++)push(mix(point,blade,j/n));
    point=blade;net.contact=at();net.blade=blade;
    event('tip',name(mate)+'用桿面'+drill.tip+'，門將要重新判斷方向');
    timeline.reason+='用桿面小幅改變角度，不用大力揮桿。';
   }
   const shootNet=(p,target,v,recovery,second)=>{
    const steps=Math.max(3,ticks(dist(point,target)/v));
    const g=keeperPlan(point,target,v,keeper,at(),steps,dt,'低球',0,recovery);
    Object.assign(g,{second:true,rush:true,shooter:name(p),profile:skills[p.id]||'均衡',pace:second?'門前補射':drill.tip,speed:Math.round(v),last:at()+steps,status:g.outcome});
    run.shots.push(g);
    const end=g.saved?[g.x,g.cross]:target;
    for(let j=1;j<=steps;j++)push(mix(point,end,j/steps));
    point=end;
    event(g.saved?'rushSave':'rushGoal',g.saved?'門將用護腿擋下'+(second?'補射':tip?'改向球':'低射'):name(p)+(second?'補射':tip?'改向射門':'射門')+'進球');
    return g;
   };
   const g=shootNet(tip?mate:shooter,loc(549,tip?(corner?23:9):-11),tip?speedIn*.68:speedIn,
    timeline.screen?{y:170,elapsed:0}:{y:170-side*5,elapsed:.9},false);
   if(!g.saved)return;
   net.bounce=at();
   const loose=loc(488,tip?35:-33),origin=point;
   const landing=ticks(.36);
   const inside=loc(508,tip?29:-27);
   event('netRace',name(safety)+(box?'先卡住內側':'往球追，讓出內側')+'，'+name(mate)+'找反彈球');
   for(let j=1;j<=ticks(1.25);j++){
    point=mix(origin,loose,Math.min(1,j/landing));
    const protect=box&&j<=landing;
    spots={...spots,[mate.id]:move(mate,protect?loc(483,8):loose,box?.72:1),
     [safety.id]:move(safety,protect?inside:loose,box?1.12:.62)};
    push(point);
    if(j<landing)continue;
    const gap=dist(spots[mate.id],point),d=dist(spots[safety.id],point);
    if(Math.min(d,gap)>16)continue;
    if(d<=gap||box&&d<17){
     event('secure',name(safety)+'先控制反彈球，沒有補射');return;
    }
    event('putback',name(mate)+'搶到反彈球，趁門將還沒回正補射');
    for(let k=0;k<ticks(.16);k++)push(point);
    function faceOff(){
     const choice=drill.draw;
     if(!choice||choice==='停在壓球')return;
     const live=choice==='能力對決';
     let atk=choice.startsWith('攻方'),wide=choice.includes('沿邊'),quick=choice.includes('快射');
     const flank=drill.dot==='上側'?-1:drill.dot==='下側'?1:point[1]<170?-1:1;
     const P=(x,y)=>[X(x),170+flank*y];
     const order=list=>list.slice().sort((a,b)=>{
      const rank=p=>/中鋒|^O?C$/.test(p.label)?0:/後衛/.test(p.label)?2:1;
      return rank(a)-rank(b);
     });
     const A=order([winner,...own]),D=order(rivals);
     const ac=A[0],dc=D[0],aw=A[1],dw=D[1],ad=A.at(-1),dd=D.at(-1);
     const dot=P(482,83);
     const draw=timeline.draw={start:at()+1,dot,choice,atk};
     const lineup=(team,coords)=>team.forEach((p,k)=>spots[p.id]=P(...coords[k===team.length-1?4:k]));
     spots={...spots};
     lineup(A,[[462,83],[435,136],[423,-28],[420,-116],[413,49]]);
     lineup(D,[[502,83],[534,136],[491,-52],[520,-104],[519,17]]);
     point=dot;
     const wait=t=>{for(let i=0;i<ticks(t);i++)push(point)};
     wait(.05);
     event('lineup','防守區爭球（'+(flank<0?'上側':'下側')+(live?'能力對決）':'指定練習）'+choice)+'，'+name(ac)+'和'+name(dc)+'對位，'+name(aw)+'靠邊，'+name(dd)+'守門前');
     wait(1.12);
     draw.drop=at();
     event('drop','落球，雙方下桿');
     if(!live)wait(.16);
     const skate=(n,targets,from,to,holder)=>{
      for(let j=1;j<=n;j++){
       const next={...spots};
       for(const [p,goal] of targets)next[p.id]=move(p,goal);
       spots=next;
       point=holder?spots[holder.id]:mix(from,to,j/n);
       push(point);
      }
     };
     const passTo=(who,targets,kind,msg)=>{
      const end=spots[who.id];
      event(kind,msg);
      skate(ticks(dist(point,end)/285),targets,point,end);
      event('drawTake',name(who)+'接到球');
     };
     if(live){
      // Compare stick arrival first, then race the two support players to the loose puck.
      const prepare=(p,c)=>{
       const level=c.level==='依球員能力'?(skills[p.id]||'均衡'):c.level;
       const reach=({入門:.24,精準:.08,熟練:.08,防守型:.12}[level]??.16);
       const touch=reach+({偏早:.19,準時:0,偏晚:.26}[c.time]);
       return {...c,p,level,touch,delay:({快:.04,一般:.21,慢:.51}[c.react])};
      };
      const duel=drill.duel;
      const a=prepare(ac,drill.attack),d=prepare(dc,drill.defense);
      if(duel){
       a.dir=duel.dir||'往身後';d.dir=duel.aiDir;
       a.touch=duel.ms<0||!duel.dir?1.6:duel.ms/1000;
       d.touch=duel.aiMs/1000;
       a.delay=d.delay=.21;
       a.react=d.react='一般';
      }
      const tied=Math.abs(a.touch-d.touch)<.001,first=a.touch<d.touch?a:d;
      const wing=tied?a.dir===d.dir&&a.dir==='往邊線':first.dir==='往邊線';
      const pull=tied?0:Math.min(22,10+Math.abs(a.touch-d.touch)*40)*(first===a?-1:1);
      const dest=P((wing?484:467)+pull,wing?133:33);
      const left=wing?aw:ad,right=wing?dw:dd;
      const eta=(p,c)=>c.delay+dist(spots[p.id],dest)/speed(p);
      const ta=eta(left,a),td=eta(right,d);
      atk=ta<td;
      quick=wide=wing;
      const holder=atk?left:right,loser=atk?right:left;
      const lead=atk?'攻方':'守方';
      const route=wing?'往邊線':tied?'往內側':first.dir;
      const touch=tied?'兩邊同時碰球':(first===a?'攻方':'守方')+name(first.p).replace(/^對方/,'')+'先碰球';
      const timing=c=>c.time==='偏早'?'偏早，得重新調整桿面':c.time;
      const detail='攻方'+a.level+'、下桿'+timing(a)+'、隊友反應'+a.react+'，守方'+d.level+'、下桿'+timing(d)+'、隊友反應'+d.react;
      const overturned=!tied&&atk!==(first===a);
      const why=overturned?'先碰球的一方沒能控住球。':'';
      draw.cause=detail+'。'+(tied?'雙方下桿速度相同，改看接應位置。':a.time===d.time?'中鋒能力讓下桿速度有差距。':a.level===d.level?'下桿時機決定先後。':'能力和下桿時機一起影響先後。')+touch+'，球'+route+'。'+why+name(holder).replace(/^對方/,'')+(a.delay===d.delay?'到落點所需的滑行時間較短':(atk?a:d).delay<(atk?d:a).delay?'起步較快':'雖然起步較慢，但路線較短')+'，'+lead+'取得球權。';
      if(duel){
       const yourTurn=duel.dir?duel.timing+'，選'+duel.dir:'超時未下桿';
       const firstTip=tied?'雙方同時碰到球。':first===a?'你先碰到球。':'AI 先碰到球。';
       const tip=!duel.dir?'先選好方向，看到綠色就點。':duel.ms<0?'你提前動桿，這次判定錯過落球。下次等綠色訊號出現。':overturned?'先碰到球的一方沒先到落點。看橘圈，找離球近的隊友。':first===d&&!tied?'下次先看隊友站位，落球時直接點方向，縮短反應時間。':atk?'下桿時機抓得好。下一球換個方向，觀察哪位隊友先到。':'接應者離落點較遠，換另一個方向試試。';
       draw.feedback='真人對戰：你'+yourTurn+'。AI（'+duel.skill+'）'+duel.aiMs+' 毫秒，選'+duel.aiDir+'。'+firstTip+name(holder)+'先到落點，'+(atk?'攻方取得球權。':'守方取得球權。')+tip;
       draw.cause=draw.feedback;
      }
      Object.assign(draw,{sticks:[[ac.id,a.touch],[dc.id,d.touch]].map(([id,t])=>({id,frame:draw.drop+ticks(t)})),atk,first:tied?null:first.p.id,holder:holder.id,overturned,dest,ta,td});
      wait(Math.min(a.touch,d.touch));
      draw.hit=at();
      event('drawWin',touch+'，球'+route);
      const flight=ticks(dist(dot,dest)/290),count=Math.max(flight,ticks(Math.min(ta,td)));
      const stopAt=mix(dest,spots[loser.id],Math.min(1,30/dist(dest,spots[loser.id])));
      for(let j=1;j<=count;j++){
       const next={...spots};
       for(const [p,c] of [[left,a],[right,d]]){
        const elapsed=Math.max(0,j*dt-c.delay);
        const goal=p===holder?dest:stopAt;
        const base=r.spots[draw.hit][p.id];
        next[p.id]=mix(base,goal,Math.min(1,speed(p)*elapsed/Math.max(.01,dist(base,goal))));
       }
       spots=next;point=mix(dot,dest,Math.min(1,j/flight));push(point);
      }
      draw.control=at();
      event('drawTake',name(holder)+'先到，'+lead+'取得球權');
      wait(.18);
      if(!atk&&wing)passTo(dd,[[ac,P(466,87)],[dc,P(443,67)]],'drawPass',name(dw)+'回傳給'+name(dd)+'再拉開');
     }
     if(atk){
      const rec=quick?aw:ad;
      if(!live)passTo(rec,[[dc,P(493,53)],[dw,P(499,126)]],'drawWin',name(ac)+'把球撥給'+name(rec));
      const targets=[[ac,P(492,11)],[dc,P(468,66)],[dd,P(515,25)],[dw,P(460,113)],[rec,quick?P(466,77):P(416,-20)]];
      if(!quick)targets.push([aw,P(490,135)]);
      event('drawMove',name(ac)+'切向門前，'+name(dd)+'守住內側，'+name(rec)+(quick?'從邊線切入快射':'沿藍線橫移找射門線'));
      skate(ticks(.76),targets,null,null,rec);
      const aim=P(549,quick?-19:18),steps=Math.max(3,ticks(dist(point,aim)/510));
      const g=keeperPlan(point,aim,510,keeper,at(),steps,dt,'低球');
      Object.assign(g,{second:true,shooter:name(rec),profile:skills[rec.id]||'均衡',pace:'爭球後射門',speed:510,last:at()+steps,status:g.outcome});
      run.shots.push(g);
      event('drawShot',name(rec)+'低射');
      const origin=point;
      for(let j=1;j<=steps;j++){
       const prev=point;point=mix(origin,g.saved?[g.x,g.cross]:aim,j/steps);push(point);
       const hit=D.find(p=>rankLane(prev,point,spots[p.id])<15);
       if(hit){g.status='封堵';g.last=at();event('blocked',name(hit)+'封堵射門');break}
       if(j===steps)event(g.saved?'rushSave':'rushGoal',g.saved?'門將擋下低射':name(rec)+'射門進球');
      }
      draw.tip='落球前先約好撥球方向。'+(quick?'邊線隊友先準備好球桿，拿球後趁守方還沒站穩切入。':'接球者沿藍線橫移，讓追防者換角度。')+'門前有人擋住球路時可以再傳。';
     }else{
      if(!live)passTo(dd,[[ac,P(473,63)],[dc,P(464,95)]],'drawWin',name(dc)+'往回撥給'+name(dd));
      const rec=wide?dw:dc;
      const targets=[[dd,P(529,43)],[dc,wide?P(438,28):P(427,6)],[dw,P(437,139)],[ac,P(488,94)],[aw,P(443,99)]];
      event('drawMove',name(ac)+'上前逼搶，'+name(dw)+'拉向邊線，'+name(dc)+'回到中路接應');
      skate(ticks(1.14),targets,null,null,dd);
      passTo(rec,[[ac,P(496,91)],[ad,P(390,63)]],'drawPass',name(dd)+(wide?'往邊線傳給':'短傳中路給')+name(rec));
      skate(ticks(.88),[[rec,P(352,wide?119:9)],[ad,P(361,62)],[ac,P(419,79)]],null,null,rec);
      event('drawExit',name(rec)+'控球越過藍線，防守出區');
      draw.tip='先把球撥向身後的隊友，再拉開兩個接應點。'+(wide?'中路有人追時，沿邊傳能避開門前危險區。':'先看中路有沒有對手的球桿，通道打開再短傳，否則走邊線。');
     }
    }
    let last=shootNet(mate,loc(549,tip?-18:18),510,{y:g.startY+g.side*g.move,elapsed:(at()-g.last)*dt},true);
    if(!last.saved)return;
    const mode=drill.battle||'自動';
    net.battle=at();
    event('battle','門前混戰'+(mode==='自動'?'': '（指定練習：'+mode+'）'));
    timeline.reason='先看球離門將多遠。進攻者找落點，防守者守住內側，另一人準備沿邊解圍。';
    for(let turn=0;turn<3;turn++){
     const origin=point,hand=last.startY+last.side*last.move;
     const cover=mode==='門將壓球'||turn===2||mode==='自動'&&(turn>0||Math.abs(last.cross-hand)<4);
     const clear=mode==='防守解圍';
     const dest=cover?[X(527),hand]:clear?loc(466,66):mode==='連續補射'?loc(495,turn?2:24):loc(493,Math.sign(last.cross-170)*side*24);
     const span=ticks(cover?.24:Math.max(.25,dist(origin,dest)/215));
     const attackers=[mate,shooter],guards=[safety,chaser];
     const closest=list=>list.slice().sort((a,b)=>dist(spots[a.id],dest)/speed(a)-dist(spots[b.id],dest)/speed(b))[0];
     const forward=closest(attackers),def=closest(guards);
     const back=guards.find(p=>p!==def),other=attackers.find(p=>p!==forward);
     event('scrum',cover?'球留在門將身前':name(forward)+'搶落點，'+name(def)+'回身爭球，'+name(back)+'補門前');
     for(let t=1;t<=span+ticks(1);t++){
      point=mix(origin,dest,Math.min(1,t/span));
      spots={...spots,
       [forward.id]:move(forward,cover?loc(495,28):dest,clear?.65:1),
       [other.id]:move(other,loc(452,-44),.85),
       [def.id]:move(def,cover?loc(505,-17):dest,mode==='連續補射'?.62:1),
       [back.id]:move(back,loc(502,53),.9)};
      push(point);
      if(t<span)continue;
      if(cover){
       net.freeze=at();net.hand=[last.x,hand];
       event('freeze','門將用手套壓住冰球，停止爭搶');
       for(let k=0;k<ticks(.65);k++)push(point);
       faceOff();
       return;
      }
      const a=dist(spots[forward.id],point),d=dist(spots[def.id],point);
      if(Math.min(a,d)>17)continue;
      if(d<=a){
       event('boxout',name(def)+'先卡住內側，控制冰球');
       const lane=loc(333,point[1]>170?140:-140);
       for(let k=0;k<ticks(.22);k++)push(point);
       event('relief',name(def)+'沿邊解圍，球離開防守區');
       const start=point;
       for(let k=1;k<=ticks(.64);k++)push(mix(start,lane,k/ticks(.64)));
       return;
      }
      event('repeat',name(forward)+'先碰到球，第'+(turn+2)+'次補射');
      for(let k=0;k<ticks(.1);k++)push(point);
      last=shootNet(forward,loc(549,turn?5:-7),475,{y:hand,elapsed:(at()-last.last)*dt},true);
      if(!last.saved)return;
      break;
     }
    }
    return;
   }
   event('loose','反彈球仍在爭搶中');return;
  }
  const aim=[X(549),170-(Math.sign(point[1]-170)||side)*19];
  const n=Math.max(2,ticks(dist(point,aim)/power));
  const g=keeperPlan(point,aim,power,keeper,at(),n,dt,'低球',0,timeline.screen?{y:170,elapsed:.28}:pass&&!timeline.set?{y:170+side*13,elapsed:(at()-timeline.cross.first)*dt}:null);
  Object.assign(g,{second:true,rush:true,shooter:name(shooter),profile:skills[shooter.id]||'均衡',pace:timeline.set?'陣地戰':'快攻',speed:power,last:at()+n,status:g.outcome});
  run.shots.push(g);
  event('finish',name(shooter)+(timeline.set?'拉開後射門':pass?'接球快射':'自己射門'));
  for(let j=1;j<=n;j++){
   const pt=mix(point,aim,j/n);
   const hit=defenders.find(p=>rankLane(run.path.at(-1),pt,spots[p.id])<16);
   if(hit){push(pt);g.status='封堵';g.last=at();event('blocked',name(hit)+'封堵射門');return}
   push(j===n&&g.saved?[g.x,g.cross]:pt);
  }
  event(g.saved?'rushSave':'rushGoal',g.saved?'門將用'+g.gear+'擋下射門':name(shooter)+'射門進球');
  return;
 }
 record('recover',name(winner)+'先搶到反彈球',reached);
 const wait=ticks(skills[winner.id]==='入門' ? .38 : .19);
 for(let j=1;j<=wait;j++){
  if(defender){
   const d=spots[defender.id];
   spots={...spots,[defender.id]:mix(d,point,Math.min(1,speed(defender)*dt/Math.max(.1,dist(d,point))))};
  }
  push(point);
 }
 const at=run.path.length-1;
 if(defender&&dist(spots[defender.id],point)<14){
  record('deny',name(defender)+'回追破壞補射',at);return;
 }
 const to=[goal[0],170-(side||1)*18];
 const power=skills[winner.id]==='重砲'?805:skills[winner.id]==='入門'?470:605;
 const steps=Math.max(2,ticks(dist(point,to)/power));
 const g=keeperPlan(point,to,power,keeper,at,steps,dt,'低球',0,
  {y:shot.startY+shot.side*shot.move,elapsed:(at-first)*dt});
 Object.assign(g,{shooter:name(winner),profile:skills[winner.id]||'均衡',pace:'二次補射',speed:power,last:at+steps,status:g.outcome,second:true});
 run.shots.push(g);record('second',g.shooter+'近門補射',at);
 for(let j=1;j<=steps;j++){
  const pt=mix(point,to,j/steps);
  const hit=players.find(p=>p.opp!==winner.opp&&dist(spots[p.id],pt)<15);
  if(hit){
   push(pt);g.status='封堵';g.last=at+j;record('block',name(hit)+'補位封堵補射',at+j);return;
  }
  push(j===steps&&g.saved?[g.x,g.cross]:pt);
 }
 record(g.saved?'secondSave':'secondGoal',g.saved?'門將用護腿擋下補射':g.shooter+'補射進球',g.last);
}

