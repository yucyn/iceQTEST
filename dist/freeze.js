// One-off practice uses the same clips as daily sessions, without replacing the active plan.
export function singleRun(bank,code,uid){
 const all=bank.map((b,idx)=>({...b,idx})).filter(b=>b.guide.code===code);
 if(!all.length)return;
 const clips=code==='B5'?all:[all.find(b=>b.uid===uid)||all[0]];
 return {single:true,level:'停格判讀',rank:1,i:0,tasks:clips.map(b=>({
  uid:b.uid,idx:b.idx,n:b.n,id:b.focus||b.l.defaultRole||'C'
 }))};
}
export function region(p){
 return (p.x<340?'左':p.x>660?'右':'中')+(p.y<245?'上':p.y>355?'下':'側');
}
export function decisionPoints(l,id,point){
 const a=point(l,id,l.checkpoint),goal=point(l,id,l.predictionTime);
 const options=[];
 const append=(x,y)=>{
  if([goal,...options].some(p=>region(p)===region({x,y})))return;
  if(x<115||x>885||y<102||y>498||Math.hypot(x-goal.x,y-goal.y)<145||
    options.some(p=>Math.hypot(x-p.x,y-p.y)<145))return;
  options.push({x,y});
 };
 append(a.x,a.y);
 for(const r of [170,245,350])for(const [x,y] of [[0,1],[0,-1],[1,0],[-1,0],[.8,.7],[-.8,-.7]])append(a.x+r*x,a.y+r*y);
 for(const x of [220,465,715])for(const y of [145,430])append(x,y);
 return options.slice(0,2);
}
export function comparison(b,id,t,wrong,point){
 if(!wrong)return '';
 const {l}=b;
 const start=point(l,id,l.checkpoint);
 const fraction=Math.max(0,Math.min(1,(t-l.checkpoint)/(l.predictionTime-l.checkpoint)));
 let x=start.x+(wrong.x-start.x)*fraction,y=start.y+(wrong.y-start.y)*fraction;
 let bend='';
 if(start.x>885||start.x<115){
  const edge=start.x>885?848:152,side=start.y<300?242:358;
  const pts=[start,{x:start.x,y:side},{x:edge,y:side},wrong];
  const i=Math.min(2,Math.floor(fraction*3)),u=fraction*3-i;
  x=pts[i].x*(1-u)+pts[i+1].x*u;y=pts[i].y*(1-u)+pts[i+1].y*u;
  bend=pts.slice(1,i+1).map(p=>p.x+','+p.y+' ').join('');
 }
 if(b.quiz){
  const clip=globalThis.iceReadClips[Number(b.uid.split('/')[1])-4];
  const alt=clip.bad['ABC'.indexOf(id)];
  const i=Math.min(2,Math.floor(t/2)),u=t/2-i;
  x=(alt[i*2]*(1-u)+alt[i*2+2]*u)*1000/600;
  y=(alt[i*2+1]*(1-u)+alt[i*2+3]*u)*600/340;
 }
 return '<polyline fill="none" points="'+start.x+','+start.y+' '+bend+x+','+y+'" stroke="#ae3547" stroke-width="7" stroke-dasharray="12 10"/><circle cx="'+x+'" cy="'+y+'" r="34" fill="#fff5" stroke="#ae3547" stroke-width="8"/>';
}
