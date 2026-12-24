import {COURSES,storageKey} from './lesson.js';
import {readProgress} from './engine.js';

const key='courtIQ.daily.v1';
import './intro-plays.js';
const levels=['入門','基礎','進階'];
const basics=['籃球與冰球','三角形進攻','防守補位','攻守轉換','走位測驗'];
const topics=[...COURSES.map(c=>c.title),...basics];
function stage(l,n){
 const tag=l.eyebrow||'';
 if(/^初階/.test(tag))return 0;
 if(/^中階/.test(tag))return 1;
 if(/^進階/.test(tag))return 2;
 return [0,1,0,0,1,1,2,2,0,1,1][n]??1;
}
const main=COURSES.flatMap((course,n)=>course.cases.map(s=>({
 l:s.lesson,n,label:s.label,uid:course.id+'/'+s.id,rank:stage(s.lesson,n)
})));
// Keep the original 17 indices intact for sessions saved before stable IDs.
const legacy=main.filter(x=>x.n<8&&!(x.n===5&&x.l.caseId==='practice-009'));
const bank=[...legacy,...main.filter(x=>!legacy.includes(x))];
for(const [i,k] of [0,1,2,3,1,2,0].entries()){
 const play=JSON.parse(JSON.stringify(globalThis.iceIntroPlays[k]).replaceAll('紅隊','對方').replaceAll('藍隊','我方')),focus=['A','C','B','C'][k];
 const paths=play.paths.map(path=>[0,1,2,3].map(j=>[j*2,path[j*2]*1000/600,path[j*2+1]*600/340]));
 const roles={},opponents={};
 paths.slice(0,-1).forEach((points,j)=>{
  if(j>=(k===0?2:3)){opponents['O'+j]=points;return}
  const id='ABC'[j];
  roles[id]={points,name:id+' 號',watch:play.intro,job:play.cue,risk:play.error,
   why:play.quiz?.[4]||play.intro,prediction:play.quiz?.[0]||'對方攔下球後，C 要回到哪裡？',tasks:play.tips};
 });
 const l={roles,opponents,checkpoint:2,predictionTime:6,duration:6,
  phases:play.tips.map((body,j)=>({body,start:j*2,end:j*2+2})),puckSegments:[{kind:'path',points:paths.at(-1)}]};
 bank.push({l,n:COURSES.length+Math.min(i,4),uid:'intro/'+i,label:play.title,rank:0,focus,quiz:i>=4?play.quiz:null});
}
const byUID=new Map(bank.map((b,i)=>[b.uid,i]));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function at(path,t){
 const j=path.findIndex(p=>p[0]>=t),b=path[j<0?path.length-1:j],a=path[j>0?j-1:0];
 const u=j<=0?1:(t-a[0])/(b[0]-a[0]);
 return {x:a[1]+u*(b[1]-a[1]),y:a[2]+u*(b[2]-a[2])};
}
const point=(l,id,t)=>at(l.roles[id]?.points||l.opponents[id],t);
function puck(l,t){
 const s=l.puckSegments.find(p=>p.start<=t&&p.end>t)||l.puckSegments.at(-1);
 if(s.kind==='path')return at(s.points,t);
 if(s.kind==='hold')return s.point;
 if(s.kind==='follow')return point(l,s.role,t);
 const a=s.fromPoint||point(l,s.fromRole,s.start),b=point(l,s.toRole,s.end);
 const u=(t-s.start)/(s.end-s.start);
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};
}
function assess(history){
 const stages=levels.map(()=>({total:0,passed:0,weak:0,recent:[]}));
 const choices=bank.map(({l,n,rank,uid,focus},idx)=>{
  let saved=readProgress(null);
  if(!focus)try{saved=readProgress(localStorage.getItem(storageKey(l)))}catch{}
  const past=history.filter(h=>h.idx===idx);
  const candidates=(focus?[focus]:Object.keys(l.roles)).map(id=>{
   const r=l.roles[id],h=past.filter(x=>x.id===id),p=saved.predictions[id];
   const ok=h.length?h.at(-1).ok:p?distance(p,point(l,id,l.predictionTime))<=55:null;
   const primary=r.prediction===l.practiceIntro||r.prediction?.startsWith(l.practiceIntro+' ');
   const motion=distance(point(l,id,l.checkpoint),point(l,id,l.predictionTime));
   return {idx,n,uid,id,weak:ok===false,done:ok===true,visits:h.length,priority:(primary?0:2)+(motion<18?5:0)+(saved.viewed.includes(id)?1:0)+h.length*10};
  });
  const weak=candidates.some(c=>c.weak),passed=!weak&&candidates.some(c=>c.done);
  const s=stages[rank];s.total++;if(weak)s.weak++;if(passed)s.passed++;
  return {idx,n,rank,candidates,weak,passed,visits:past.length,order:focus?idx-bank.length:n};
 });
 for(const [rank,s] of stages.entries()){
  s.recent=history.filter(r=>bank[r.idx].rank===rank).slice(-6);
  s.right=s.recent.filter(h=>h.ok).length;
  s.complete=s.passed===s.total&&s.weak===0&&(!s.recent.length||s.right*3>=s.recent.length*2);
 }
 const next=stages.findIndex(s=>!s.complete);
 return {choices,stages,rank:next<0?2:next,complete:next<0};
}
function plan(history,level,selected=''){
 const a=assess(history),chosen=bank[byUID.get(selected)];
 const rank=chosen?.rank??(level==='自動'?a.rank:levels.indexOf(level));
 const eligible=a.choices.filter(o=>o.rank===rank||a.complete&&level==='自動'&&!chosen);
 const tasks=[];
 const pick=o=>{
  if(!o||tasks.length===3||tasks.some(x=>x.idx===o.idx))return;
  const score=c=>(c.weak?-100:0)+c.priority+(tasks.some(x=>x.id===c.id)?1:0);
  tasks.push(o.candidates.sort((x,y)=>score(x)-score(y))[0]);
 };
 if(chosen)pick(a.choices[byUID.get(selected)]);
 const reviews=eligible.filter(o=>o.weak).sort((a,b)=>a.visits-b.visits||a.order-b.order);
 pick(reviews[0]);
 const fresh=eligible.filter(o=>!o.weak&&!o.passed).sort((a,b)=>a.order-b.order);
 for(const o of fresh)if(!tasks.some(t=>t.n===o.n))pick(o);
 for(const o of [...fresh,...reviews,...eligible.sort((a,b)=>a.visits-b.visits||a.order-b.order)])pick(o);
 return {tasks,rank,level:levels[rank],i:0};
}
export function mountDaily(pause,request,offline){
 const launch=document.querySelector('#dailyLaunch');
 const dialog=document.createElement('dialog');
 dialog.id='dailyGuide';dialog.setAttribute('aria-label','AI 教練自主帶課');
 document.body.append(dialog);
 dialog.innerHTML=`<div class="dgBody">
 <div class="dgTop"><b>AI 教練 · 今日訓練</b><button class="dgClose">稍後繼續</button></div>
 <div class="dgMeter"></div><small class="dgMeta"></small><h2></h2>
 <div class="dgLesson"><svg viewBox="0 0 1000 600" aria-label="走位教學冰場"></svg>
 <small>橘色是你　綠色是隊友　灰色是對手　黑點是球</small>
 <div class="dgRow"><button class="dgPlay">暫停</button><button class="dgAgain">重播這段</button><button class="dgSlow">慢放</button></div></div>
 <div class="dgText" aria-live="polite"></div><div class="dgChoices"></div>
 <div class="dgHint" aria-live="polite"></div><button class="dgNext"></button>
 <small class="dgSave"></small></div>`;
 const $=s=>dialog.querySelector(s),board=$('svg'),text=$('.dgText'),choices=$('.dgChoices'),next=$('.dgNext'),hint=$('.dgHint');
 let data={history:[]},run,task,l,role,id,t,frame,mode,rate,prev,playing,answers,wrong,retry,seq=0;
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(old?.history))data=old;
 }catch{}
 const picker=document.querySelector('#dailyPick');
 const resolve=item=>{
  const idx=item.uid?byUID.get(item.uid):item.idx,b=bank[idx];
  return b&&Object.hasOwn(b.l.roles,item.id)?{...item,idx,uid:b.uid,n:b.n}:null;
 };
 data.history=data.history.map(resolve).filter(Boolean);
 if(data.active){
  const tasks=data.active.tasks?.map(resolve);
  if(tasks?.length===3&&tasks.every(Boolean)&&[0,1,2].includes(data.active.i))data.active.tasks=tasks;
  else delete data.active;
 }
 const describe=b=>(b.focus?'初學':b.l.number)+' · '+topics[b.n]+(b.label&&b.label!==topics[b.n]?' / '+b.label:'');
 function roadmap(){
  const a=assess(data.history),auto=levels[a.rank];
  const container=document.querySelector('#dailyStages');
  container.replaceChildren();
  for(const [rank,s] of a.stages.entries()){
   const row=document.createElement('div');
   row.style.margin='10px 0';
   row.textContent=levels[rank]+'　'+s.passed+'/'+s.total+' 情境通過　'+(s.complete?'已達標':s.weak?'待複習 '+s.weak+' 題':s.recent.length?'最近答對 '+s.right+'/'+s.recent.length:s.passed?'繼續練習':'尚未練習');
   container.append(row);
  }
  const prev=picker.value;
  picker.replaceChildren(new Option('由教練安排 · '+(a.complete?'全課鞏固':auto),''));
  for(const [rank,title] of levels.entries()){
   const group=document.createElement('optgroup');group.label=title;
   for(const x of a.choices.filter(x=>x.rank===rank).sort((a,b)=>a.order-b.order)){
    const b=bank[x.idx];group.append(new Option((x.weak?'複習 · ':x.passed?'✓ ':'')+describe(b),b.uid));
   }
   picker.append(group);
  }
  picker.value=prev;picker.disabled=!!data.active;
  return a;
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{$('.dgSave').textContent='無法儲存，進度只在本頁保留。'}
 }
 function status(){
  const a=roadmap();
  document.querySelector('#dailyLevel').disabled=!!data.active;
  launch.textContent=data.active?'繼續今日訓練':'開始今日訓練';
  document.querySelector('#dailyStatus').textContent=data.active?'已完成 '+data.active.i+' / 3 段':(data.last||'每次 3 段')+' · '+(a.complete?'全課鞏固':'建議'+levels[a.rank])+' · '+main.length+' 個情境＋5 個初學單元';
 }
 status();
 function stop(){cancelAnimationFrame(frame);playing=false;$('.dgPlay').textContent='播放'}
 dialog.onclose=()=>{stop();seq++;status()};
 $('.dgClose').onclick=()=>dialog.close();
 function paint(){
  let art='<rect x="5" y="5" width="990" height="590" rx="105" fill="#f4fcff" stroke="#97b8c4" stroke-width="9"/><path d="M320 9V591M680 9V591" stroke="#abd5ee" stroke-width="9"/><path d="M500 7V593M80 254H48V346H80ZM920 254H952V346H920Z" fill="none" stroke="#e69999" stroke-width="6"/><circle cx="500" cy="300" r="82" fill="none" stroke="#bfd6e4" stroke-width="5"/>';
  const dot=(p,label,color,r=31)=>{art+='<circle cx="'+p.x+'" cy="'+p.y+'" r="'+r+'" fill="'+color+'" stroke="white" stroke-width="5"/><text x="'+p.x+'" y="'+(p.y+10)+'" fill="white" text-anchor="middle" font-size="30" font-weight="bold">'+label+'</text>'};
  const trace=(end,color)=>{
   const pts=[];for(let x=0;x<end;x+=.09){const p=point(l,id,x);pts.push(p.x+','+p.y)}
   const p=point(l,id,end);pts.push(p.x+','+p.y);
   art+='<polyline points="'+pts.join(' ')+'" stroke="'+color+'" fill="none" stroke-width="10" stroke-linecap="round"/>';
  };
  if(mode==='demo'||mode==='feedback')trace(l.predictionTime,'#9ad9ca');
  trace(t,'#f6a24f');
  for(const name of Object.keys(l.opponents))dot(point(l,name,t),name.replace(/^O/,''),'#70818c',26);
  for(const name of Object.keys(l.roles))if(name!==id)dot(point(l,name,t),name,'#006e70');
  dot(point(l,id,t),id,'#c84e11',39);dot(puck(l,t),'','#102330',15);
  if(mode==='ask'&&!bank[task.idx].quiz)answers.forEach((p,i)=>dot(p,'123'[i],'#3344a1',39));
  if(['demo','feedback'].includes(mode)){
   if(wrong&&!bank[task.idx].quiz)dot(wrong,'×','#b72544',36);
   const p=point(l,id,l.predictionTime);
   art+='<circle cx="'+p.x+'" cy="'+p.y+'" r="47" fill="none" stroke="#00865d" stroke-width="10" stroke-dasharray="15 6"/>';
  }
  board.innerHTML=art;
  if(mode==='ask'&&!bank[task.idx].quiz)Array.from(board.children).slice(-6).forEach((el,i)=>{
   el.style.cursor='pointer';el.onclick=()=>choices.children[Math.floor(i/2)]?.click();
  });
 }
 function play(){
  stop();playing=true;prev=performance.now();$('.dgPlay').textContent='暫停';
  const step=now=>{
   if(!playing)return;
   const end=mode==='intro'?l.checkpoint:l.predictionTime;
   t=Math.min(end,t+Math.min(100,now-prev)/1000*rate);prev=now;
   paint();
   if(mode==='intro'){
    const k=l.phases.findIndex(p=>p.start<=t&&p.end>t);
    text.textContent='看橘色的'+role.name+'。'+(role.tasks?.[k]||l.phases[k]?.body||role.watch);
   }
   if(t>=end){stop();if(mode==='intro')ask();else feedback();return}
   frame=requestAnimationFrame(step);
  };
  frame=requestAnimationFrame(step);
 }
 async function coach(scene){
  const token=++seq;
  hint.textContent='';
  if(offline()){hint.textContent='目前使用本機教材。';return}
  try{
   const res=await request({method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:AbortSignal.timeout(15000),body:JSON.stringify({question:'請帶我練習這一段。',scene:('自主帶課｜'+scene).slice(0,850)})});
   if(!res.ok)throw Error();
   const {answer}=await res.json();
   if(token===seq&&answer)hint.textContent='AI 教練｜'+answer;
  }catch{if(token===seq)hint.textContent='AI 暫時無法連線，繼續使用本機教材。'}
 }
 function start(){
  stop();task=run.tasks[run.i];l=bank[task.idx].l;id=task.id;role=l.roles[id];
  rate=[.72,.9,1][run.rank];retry=!!task.miss;wrong=null;
  $('.dgSlow').textContent='慢放';$('.dgLesson').hidden=false;
  $('.dgMeta').textContent=run.level+' · 第 '+(run.i+1)+' / 3 段 · '+(task.weak?'弱點複習':task.done?'鞏固練習':'新練習');
  $('.dgMeter').style.setProperty('--done',run.i*100/3+'%');
  $('h2').textContent=describe(bank[task.idx])+' · '+role.name;
  coach('觀察提示，不能說出下一步或答案。程度'+run.level+'，主題'+topics[task.n]+'，角色'+role.name+'，觀察重點'+role.watch+'，第一階段'+l.phases[0].body);
  intro();
 }
 function intro(){
  if(retry){seq++;hint.textContent='重看一次，注意隊友和球之間的空間。'}
  mode='intro';t=0;wrong=null;next.hidden=true;choices.replaceChildren();$('.dgPlay').disabled=false;
  dialog.scrollTop=0;paint();play();
 }
 function ask(){
  mode='ask';t=l.checkpoint;$('.dgPlay').disabled=true;next.hidden=true;
  const goal=point(l,id,l.predictionTime);
  const distract=[];
  for(const [x,y] of [[195,160],[500,450],[790,320],[275,425],[720,145],[500,175],[145,300],[810,450]]){
   const p={x,y};
   if(distance(p,goal)<185||distance(p,point(l,id,t))<100||distract.some(q=>distance(q,p)<160))continue;
   distract.push(p);
  }
  answers=distract.slice(0,2);
  answers.splice(Math.floor(Math.random()*3),0,goal);
  text.textContent=(retry?'再試一次。':'換你判斷。')+role.prediction+' 示範中會滑到哪個圈？';
  const quiz=bank[task.idx].quiz;
  if(quiz){text.textContent=quiz[0];answers=[0,1].map(i=>i===quiz[3]?goal:point(l,id,t))}
  choices.replaceChildren();
  answers.forEach((p,i)=>{
   const b=document.createElement('button');b.textContent=quiz?quiz[i+1]:'123'[i]+' · '+(p.x<340?'左':p.x>660?'右':'中')+(p.y<245?'上':p.y>355?'下':'側');
   b.onclick=()=>{
    if(mode!=='ask')return;
    const ok=p===goal;
    if(!ok){task.miss=true;save()}
    wrong=ok?null:p;
    choices.replaceChildren();mode='demo';$('.dgPlay').disabled=false;
    text.textContent=(ok?'答對了！看橘色球員怎麼滑進綠圈。':quiz?'看示範怎麼配合，再試一次。':'紅叉是你選的位置，綠圈是示範位置。看橘色球員的路線。')+' '+role.job;
    if(!retry)coach((ok?'答對，補充配合要點':'答錯，解釋正確走位的原因')+'。'+topics[task.n]+'，'+role.name+'，任務'+role.job+'，教材'+role.why+'，常見風險'+role.risk);
    if(retry)hint.textContent=role.watch;
    paint();play();
   };
   choices.append(b);
  });
  paint();
 }
 function feedback(){
  mode='feedback';$('.dgPlay').disabled=true;
  text.textContent=(wrong?'你的選點與示範不同。':'完成！')+role.why+(wrong?' '+role.risk:'');
  next.hidden=false;next.textContent=wrong?'重練這一題':run.i===2?'看今日分析':'下一段';
  next.onclick=()=>{
   if(wrong){retry=true;intro();return}
   const row={uid:bank[task.idx].uid,idx:task.idx,n:task.n,id,ok:!task.miss,date:Date.now()};
   data.history.push(row);run.i++;
   if(run.i<3){save();start()}else finish();
  };
 }
 function finish(){
  stop();mode='summary';$('.dgLesson').hidden=true;$('.dgMeter').style.setProperty('--done','100%');
  const rows=data.history.slice(-3),score=rows.filter(r=>r.ok).length;
  const missed=rows.filter(r=>!r.ok).map(r=>topics[r.n]+'的'+bank[r.idx].l.roles[r.id].name);
  const recent=data.history.slice(-12),weak=topics.map((topic,n)=>({topic,miss:recent.filter(r=>r.n===n&&!r.ok).length})).sort((a,b)=>b.miss-a.miss)[0];
  $('.dgMeta').textContent='今日訓練完成 · '+run.level;
  $('h2').textContent='首次答對 '+score+' / 3';
  text.textContent=(missed.length?'已重練成功：'+missed.join('、')+'。':'三段都一次答對。')+(weak.miss?'最近 '+recent.length+' 題中，「'+weak.topic+'」有 '+weak.miss+' 題需要重練。':'接著可以換位置練習。');
  choices.replaceChildren();
  for(const r of rows){
   const item=document.createElement('p');item.textContent=(r.ok?'一次答對 · ':'重練完成 · ')+topics[r.n]+'　'+bank[r.idx].l.roles[r.id].job;
   choices.append(item);
  }
  coach('課後分析，根據下列紀錄給下一次具體練習方法。'+text.textContent+choices.textContent);
  data.last='上次首次答對 '+score+'/3 · '+(missed.length?'下次優先複習 '+missed[0]:'繼續換位挑戰');
  const after=assess(data.history);
  const upcoming=plan(data.history,'自動');
  const note=document.createElement('p');
  note.textContent=(after.complete?'全階段達標，接著換位鞏固。':after.rank>run.rank?'已晉級'+levels[after.rank]+'。':'自動排課 · '+levels[after.rank]+'。')+'下輪安排：'+upcoming.tasks.map(x=>(x.weak?'複習 ':'')+topics[x.n]).join('、');
  choices.append(note);
  document.querySelector('#dailyLevel').value='自動';picker.value='';
  delete data.active;save();status();dialog.scrollTop=0;
  next.textContent='完成並返回';next.onclick=()=>dialog.close();$('.dgClose').textContent='關閉';
 }
 $('.dgPlay').onclick=()=>playing?stop():play();
 $('.dgSlow').onclick=()=>{rate=rate===.45?1:.45;$('.dgSlow').textContent=rate===.45?'正常速度':'慢放'};
 $('.dgAgain').onclick=()=>{if(wrong)retry=true;intro()};
 launch.onclick=()=>{
  pause();run=data.active||plan(data.history,document.querySelector('#dailyLevel').value,picker.value);
  data.active=run;save();status();dialog.showModal();$('.dgClose').textContent='稍後繼續';start();
 };
}

export {bank,plan,assess,puck,point};
