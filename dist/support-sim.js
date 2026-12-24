// Scenario comparison in normalized rink units. The recorded puck is a reference.
function simulateSupport({model,player,start,end,at,ball,original,alternate,enabled}){
 const n=60,dt=(end-start)/n;
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const mix=(a,b,u)=>a.map((x,j)=>x+(b[j]-x)*u);
 const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
 const inside=([x,y])=>[clamp(x,y<52||y>288?60:26,y<52||y>288?540:574),clamp(y,26,314)];
 const own=model.players.filter(p=>!p.opp),others=own.filter(p=>p!==player);
 const opp=model.players.filter(p=>p.opp);
 const where=([x,y])=>x<165&&Math.abs(y-170)<70?'我方門前':x>435&&Math.abs(y-170)<70?'對方門前':
  (x<220?'左側':x>380?'右側':'中央')+(y<120?'偏上':y>220?'偏下':x<220||x>380?'中路':'');
 const pick=list=>list.slice().sort((a,b)=>score(a)-score(b))[0];
 function score(p){
  const pt=at(p,end);
  return dist(pt,original(1))+(dist(pt,ball(end))<26?150:0);
 }
 const support=pick(others);
 const defending=model.defend(end);
 const marker=opp.slice().sort((a,b)=>rank(a)-rank(b))[0];
 function rank(p){
  const pt=at(p,end);
  return dist(pt,defending?original(1):alternate(1))+(dist(pt,ball(end))<26?150:0);
 }
 const frames=[],peaks=new Map();
 const clearance=(team,positions,pt)=>Math.min(...team.map(p=>dist(positions[p.id],pt)));
 function assess(team,before,after,vs){
  let best=null;
  for(const p of team){
   const now=clearance(vs,after,after[p.id]),old=clearance(vs,before,before[p.id]);
   const gain=now-old;
   if(gain>12&&now>40&&(!best||gain>best.gain))best={p,pt:after[p.id],gain};
  }
  return best;
 }
 let offset=new Map(),risk,opening;
 for(let i=0;i<=n;i++){
  const u=i/n,t=start+u*(end-start),puck=ball(t),a=original(u),b=alternate(u);
  const before=Object.fromEntries(model.players.map(p=>[p.id,at(p,t)]));
  const after={...before,[player.id]:b};
  const defend=model.defend(t);
  // A delayed response keeps the initial frame identical to the recording.
  const weight=clamp((dist(a,b)-6)/90,0,1);
  for(const p of [support,marker]){
   if(!p||!enabled)continue;
   const base=before[p.id],old=offset.get(p)||[0,0];
   const delay=p===support ? .24 : .43;
   const response=weight*clamp((t-start-delay)/.4,0,1);
   let goal;
   if(p===support){
    goal=defend?mix(a,[80,170],.14):[b[0]-78,b[1]+(base[1]>b[1]?94:-94)];
   }else if(defend){
    // Attack the lane left open by the covering skater.
    const cover=support?after[support.id]:a;
    goal=[a[0]+30,a[1]+(cover[1]>a[1]?-46:46)];
   }else{
    goal=mix(b,[550,170],.22);
    if(support&&dist(after[support.id],puck)<dist(b,puck))goal=mix(goal,after[support.id],.25);
   }
   const wanted=mix(base,inside(goal),response*.85);
   for(const other of model.players){
    if(p===other||!response)continue;
    const q=after[other.id],d=dist(wanted,q);
    if(d<34&&d>.01)for(let j=0;j<2;j++)wanted[j]+=(wanted[j]-q[j])/d*(34-d)*response;
   }
   const limit=clamp((dist(base,puck)-14)/32,0,1);
   const delta=wanted.map((v,j)=>(v-base[j])*limit);
   const shift=mix(old,delta,Math.min(1,dt*5,dt*83/Math.max(.001,dist(old,delta))));
   offset.set(p,shift);
   after[p.id]=dist(shift,[0,0])<.01?base:inside(base.map((v,j)=>v+shift[j]));
   const moved=dist(base,after[p.id]);
   if(moved>8&&moved>(peaks.get(p)?.moved||0))peaks.set(p,{moved,pt:after[p.id],defend,t});
  }
  const danger=assess(opp,before,after,own),space=opp.length?assess(own,before,after,opp):null;
  if(danger&&(!risk||danger.gain>risk.gain))risk={...danger,t};
  if(space&&(!opening||space.gain>opening.gain))opening={...space,t};
  frames.push({before,after,danger,space});
 }
 const notes=[];
 for(const [p,e] of peaks){
  const move=p.opp?(e.defend?'切入':'跟防'):(e.defend?'補位':'拉開接應');
  notes.push(e.t.toFixed(1)+' 秒，'+p.label+'在'+where(e.pt)+move+'。');
 }
 const report=(e,label)=>e?label+'：'+e.t.toFixed(1)+' 秒，'+e.p.label+'在'+where(e.pt)+'，比原本離最近的防守者更遠。':'';
 const attack=report(opening,defending?'反攻空間':'接應機會'),defence=report(risk,defending?'防守風險':'丟球後的風險');
 const key=risk||opening||Array.from(peaks.values()).sort((a,b)=>b.moved-a.moved)[0];
 return {frames,peaks,key:key?(key.t-start)/(end-start):1,
  explain:(enabled?(notes.join(' ')||'走位變化小，沒有明顯跟防或補位。'):'只改一人，隊友與對手維持原路線。')+
   (attack||defence?'\n'+[attack,defence].filter(Boolean).join('\n'):opp.length?'這段沒有明顯新增的接應空間。':'這個示範沒有對手，只比較隊友的接應位置。'),
  frame:u=>frames[Math.round(u*n)]};
}
