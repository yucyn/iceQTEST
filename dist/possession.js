// Both branches use identical rink units, action timing and contact rules.
function simulatePossession({frames,players,start,end,initial,reference,branch,action='auto',aim='auto'}){
 const n=frames.length-1,dt=(end-start)/n;
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const mix=(a,b,u)=>a.map((x,j)=>x+(b[j]-x)*u);
 const bound=([x,y])=>[Math.max(15,Math.min(585,x)),Math.max(18,Math.min(322,y))];
 const lane=(p,a,b)=>{
  const u=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/Math.max(1,dist(a,b)**2)));
  return dist(p,mix(a,b,u));
 };
 const events=[],path=[];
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
  flight={p,to,type,receiver,from:pos,first:i,steps:Math.max(2,Math.ceil(dist(pos,to)/(dt*(type==='shot'?650:430))))};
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
   const error=(pressure<43?11:0)+(angle>1.2?14:0)+(range>335?10:0);
   const y=170+side*((aim==='正中'?0:19)+error);
   record('shot',label(p)+'射門'+(pressure<43?'（受到壓迫）':angle>1.2?'（角度小）':''));
   launch(p,[goal,y],'shot');acted=true;return;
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
  const hit=foes.filter(q=>lane(where(q),old,pos)<(f.type==='shot'?17:22))
   .sort((a,b)=>dist(where(a),old)-dist(where(b),old))[0];
  if(hit&&f.type!=='loose'){
   if(f.type==='pass'&&lane(where(hit),old,pos)<14){
    take(hit,'intercept',label(hit)+'截下傳球');return;
   }
   const block=f.type==='shot';
   record(block?'block':'deflect',label(hit)+(block?'封住射門，球彈開':'碰到傳球，球改向'));
   launch(hit,bound([pos[0]+(block?-1:1)*Math.sign(f.to[0]-f.from[0])*42,pos[1]+(pos[1]<where(hit)[1]?-55:55)]),'loose');
   return;
  }
  if(u<1)return;
  flight=null;
  if(f.type==='shot'){
   const off=Math.abs(pos[1]-170);
   if(off>27)record('miss','射偏，球從門柱外滑過');
   else if(off<=13)record('save','射向門中央，守門員撲住');
   else record('goal',label(f.p)+'射入門角（進球）');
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
    contact=q&&q!==dispossessed&&dist(where(q),pos)<26?contact+dt:0;
    if(contact>=.2&&i>=ready){
     dispossessed=owner;take(q,'steal',label(q)+'從'+label(owner)+'手上搶斷');acted=false;
    }else if(i>=Math.max(ready,Math.round(n*.42)))decide();
   }
  }
  path.push(pos.slice());
 }
 if(!done&&flight){i=n;record('pending',flight.type==='shot'?'射門仍在途中':'球仍在移動')}
 if(!events.length){i=n;record('loose','未有人控球')}
 return {events,path,summary:events.map(e=>e.t+'秒'+e.text).join('，')};
}
