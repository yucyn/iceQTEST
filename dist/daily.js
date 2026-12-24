import {COURSES,storageKey} from './lesson.js';
import {readProgress} from './engine.js';

const key='courtIQ.daily.v1';
const topics=['爭球接應','中區重組','防守出區','傳後移動','二打一','防守補位','前場逼搶','門後輪轉'];
const roles=['C','LW','RW','LD','RD'];
const bank=COURSES.slice(0,8).flatMap((course,n)=>course.cases.slice(0,n===5?2:3).map(s=>({l:s.lesson,n,label:s.label})));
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
function plan(history,level){
 const options=[];
 let tried=0,good=0;
 for(const [idx,{l,n}] of bank.entries()){
  let saved=readProgress(null);
  try{saved=readProgress(localStorage.getItem(storageKey(l)))}catch{}
  for(const id of roles){
   const p=saved.predictions[id],correct=p&&distance(p,point(l,id,l.predictionTime))<=55;
   if(p){tried++;if(correct)good++}
   const prior=history.filter(h=>h.idx===idx&&h.id===id);
   const weak=prior.length?!prior.at(-1).ok:p&&!correct;
   const done=prior.length||correct;
   options.push({idx,n,id,weak:!!weak,done:!!done,visits:prior.length,viewed:saved.viewed.includes(id)});
  }
 }
 const recent=history.slice(-9);
 tried+=recent.length;good+=recent.filter(h=>h.ok).length;
 const rank=level==='自動'?tried>=6&&good/tried>=.8?2:tried>=3&&good/tried>=.5?1:0:['入門','基礎','進階'].indexOf(level);
 const order=[[0,2,3,1,5,4,6,7],[3,4,5,2,1,6,7,0],[6,7,5,4,2,1,3,0]][rank];
 const score=o=>(o.weak?-1000:o.done?500:0)+o.visits*12+order.indexOf(o.n)*5+(o.viewed?2:0)+roles.indexOf(o.id);
 options.sort((a,b)=>score(a)-score(b));
 const tasks=[];
 for(const o of options){
  if(tasks.some(x=>x.n===o.n))continue;
  const alt=options.find(x=>x.n===o.n&&!x.done&&!tasks.some(y=>x.id===y.id));
  tasks.push(o.weak||!alt?o:alt);
  if(tasks.length===3)break;
 }
 return {tasks,rank,level:['入門','基礎','進階'][rank],i:0};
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
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{$('.dgSave').textContent='無法儲存，進度只在本頁保留。'}
 }
 function status(){
  document.querySelector('#dailyLevel').disabled=!!data.active;
  launch.textContent=data.active?'繼續今日訓練':'開始今日訓練';
  document.querySelector('#dailyStatus').textContent=data.active?'已完成 '+data.active.i+' / 3 段':data.last||'3 段動畫 · 走位提問 · 錯誤重練';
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
  for(const name of Object.keys(l.opponents))dot(point(l,name,t),'','#70818c',26);
  for(const name of roles)if(name!==id)dot(point(l,name,t),name,'#006e70');
  dot(point(l,id,t),id,'#c84e11',39);dot(puck(l,t),'','#102330',15);
  if(mode==='ask')answers.forEach((p,i)=>dot(p,'ABC'[i],'#3344a1',39));
  if(['demo','feedback'].includes(mode)){
   if(wrong)dot(wrong,'×','#b72544',36);
   const p=point(l,id,l.predictionTime);
   art+='<circle cx="'+p.x+'" cy="'+p.y+'" r="47" fill="none" stroke="#00865d" stroke-width="10" stroke-dasharray="15 6"/>';
  }
  board.innerHTML=art;
  if(mode==='ask')Array.from(board.children).slice(-6).forEach((el,i)=>{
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
  $('h2').textContent=topics[task.n]+' · '+role.name;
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
  choices.replaceChildren();
  answers.forEach((p,i)=>{
   const b=document.createElement('button');b.textContent='ABC'[i]+' · '+(p.x<340?'左':p.x>660?'右':'中')+(p.y<245?'上':p.y>355?'下':'側');
   b.onclick=()=>{
    if(mode!=='ask')return;
    const ok=p===goal;
    if(!ok){task.miss=true;save()}
    wrong=ok?null:p;
    choices.replaceChildren();mode='demo';$('.dgPlay').disabled=false;
    text.textContent=(ok?'答對了！看橘色球員怎麼滑進綠圈。':'紅叉是你選的位置，綠圈是示範位置。看橘色球員的路線。')+' '+role.job;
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
   const row={idx:task.idx,n:task.n,id,ok:!task.miss,date:Date.now()};
   data.history.push(row);data.history=data.history.slice(-180);run.i++;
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
  delete data.active;save();status();dialog.scrollTop=0;
  next.textContent='完成並返回';next.onclick=()=>dialog.close();$('.dgClose').textContent='關閉';
 }
 $('.dgPlay').onclick=()=>playing?stop():play();
 $('.dgSlow').onclick=()=>{rate=rate===.45?1:.45;$('.dgSlow').textContent=rate===.45?'正常速度':'慢放'};
 $('.dgAgain').onclick=()=>{if(wrong)retry=true;intro()};
 launch.onclick=()=>{
  pause();run=data.active||plan(data.history,document.querySelector('#dailyLevel').value);
  data.active=run;save();status();dialog.showModal();$('.dgClose').textContent='稍後繼續';start();
 };
}
