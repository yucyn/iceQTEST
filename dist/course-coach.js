import {mountDaily} from './daily.js';
import {COURSES,LESSON} from './lesson.js';
import {ROLE_IDS,getPhase,position,puck,sample} from './engine.js';

const endpoint='https://courtiq-ice-coach.courtiq-ice-lab.workers.dev';
const predicting=s=>s.mode==='predict'&&!s.revealed;
export function snapshot(s){
 const l=LESSON,r=l.roles[s.role],t=s.t,p=getPhase(t),blind=predicting(s);
 const c=COURSES.find(x=>x.id===l.id).cases.find(x=>x.id===l.caseId);
 const label=l.number+' · '+c.label+' · '+s.role+' '+r.name+' · '+t.toFixed(1)+' 秒';
 const xy=({x,y})=>'在'+rinkSpot(x*.6,y*340/600);
 const before=position(s.role,Math.max(0,t-1)),now=position(s.role,t);
 const dx=now.x-before.x,dy=now.y-before.y;
 const movement=Math.hypot(dx,dy)<5?'位置變化不大':'往畫面'+(Math.abs(dx)>Math.abs(dy)?(dx>0?'右':'左'):(dy>0?'下':'上'))+'方滑';
 const frame=time=>[
  '球'+xy(puck(time)),
  '我方'+ROLE_IDS.map(id=>LESSON.roles[id].name+xy(position(id,time))).join(' '),
  '對手'+Object.entries(l.opponents).filter(([id])=>!l.inactiveOpponents?.includes(id)).map(([id,points])=>(LESSON.roles[id.slice(1)]?.name||id)+xy(sample(points,time))).join(' ')
 ].join(' ');
 const goal=l.direction==='defend'?'對方向左進攻':'己方向右進攻';
 const hint=blind?'先找球，再看你和最近的對手之間有哪些空間。'+(r.prediction||''):
 [r.tasks?.[l.phases.indexOf(p)]||p.cue||p.body,r.job,r.why].filter(Boolean).join(' ');
 const scene=[
  '原課程，己方青綠、關注球員珊瑚色、對手灰色。'+goal+'。'+l.title,label,
  blind?'預判未答，只提示觀察方法，不揭露下一步。':'階段 '+p.title,
  '現在 '+frame(t),t>0?'關注球員'+movement:'',
  t>0?'前'+Math.min(1,t).toFixed(1)+'秒 '+frame(Math.max(0,t-1)):'',
  blind?'':hint+' 觀察 '+r.watch+' 風險 '+r.risk
 ].join('｜').slice(0,850);
 return {label,scene,hint};
}

export function mountCoach(state,pause){
 const panel=document.createElement('details');
 panel.id='courseCoach';
 panel.innerHTML=`
 <summary>問 AI 教練　<span></span></summary>
 <form>
  <div role="log" aria-live="polite"></div>
  <textarea aria-label="詢問目前位置的走位" rows="2" maxlength="300" required placeholder="例如：我現在該靠近持球者，還是拉開？"></textarea>
  <label><input type="checkbox"> 只用本機教材，不上傳問題</label>
  <small>送出會暫停動畫。AI 模式會把問題、上一輪問答和走位資料傳給 Cloudflare。請勿填寫個資。回答僅供參考。</small>
  <button type="button">清除對話</button> <button class="primary" type="submit">送出提問</button>
 </form>`;
 document.querySelector('.playback').after(panel);
 const find=q=>panel.querySelector(q);
 const ask=find('textarea'),log=find('div'),local=find('input'),send=find('[type=submit]');
 const recommend=mountQuickQuestions(find('form'),pause);

 log.requestCoach=options=>fetch(endpoint,options);
 mountDaily(pause,log.requestCoach,()=>local.checked||document.getElementById('dailyOffline').checked);
 const map=mountCoachMap(document.getElementById('rink'),log,()=>{
  const l=LESSON;
  const players=[...ROLE_IDS,...Object.keys(l.opponents).filter(id=>!l.inactiveOpponents?.includes(id))].map(id=>{
   const opp=id.startsWith('O'),role=opp?({OL:'LW',OR:'RW',ODL:'LD',ODR:'RD'}[id]||id.slice(1)):id;
   const name=l.roles[role]?.name||role;
   const prefix='(?:對方|對手|敵方|對面)(?:的)?';
   const pattern='(?:'+name+'|(?<![A-Z])'+role+'(?![A-Z]))';
   return {id,opp,label:(opp?'對方':'')+name,match:new RegExp(opp?prefix+pattern+'|(?<![A-Z])'+id+'(?![A-Z])':'(?<!'+prefix+')'+pattern),
    at:t=>{const {x,y}=position(id,t);return [x,y]}};
  });
  return {w:1000,h:600,defend:()=>l.direction==='defend',ball:t=>{const {x,y}=puck(t);return [x,y]},t:state.t,end:l.duration,key:[l.id,l.caseId,state.role,predicting(state)].join('/'),players,role:state.role,hideOpp:!state.opponents,blind:predicting(state),playing:state.playing};
 },pause);
 let lastTick='';
 let key='',previous='',active;
 function reset(){
  map.compare.reset();map.clear();recommend.clear();active?.abort();active=null;previous='';log.replaceChildren();ask.value='';send.disabled=false;
 }
 function sync(){
  const k=[LESSON.id,LESSON.caseId,state.role,predicting(state)].join('/');
  if(k!==key){reset();key=k}
  map.sync();if(predicting(state))map.compare.reset();else map.compare.sync();
  const tick=k+'|'+Math.floor(state.t*5)+'|'+getPhase(state.t).title;
  if(tick!==lastTick||!state.playing){lastTick=tick;recommend(suggestions(state))}
  const text=LESSON.number+' · '+state.role+' '+LESSON.roles[state.role].name+' · '+state.t.toFixed(1)+' 秒';
  if(find('span').textContent!==text)find('span').textContent=text;
 }
 function line(title,text){
  const item=document.createElement('p'),head=document.createElement('strong');
  head.textContent=title;item.append(head,document.createElement('br'),text);
  log.append(item);log.scrollTop=log.scrollHeight;return item;
 }
 find('form > button[type=button]').onclick=reset;
 local.onchange=()=>{recommend.clear();previous='';active?.abort()};
 panel.ontoggle=()=>{if(panel.open)pause()};
 ask.onfocus=pause;
 find('form').onsubmit=async e=>{
  e.preventDefault();pause();sync();
  const question=ask.value.trim();
  if(!question||send.disabled)return;
  const trial=map.compare.prepare(question);
  const {label,scene,hint}=snapshot(state);
  const explain=text=>trial?trial.replay():map.show(text,question);
  map.clear();line(label,question);ask.value='';
  if(local.checked){const {lookup,cite}=await import('./evidence.js');const ref=lookup(question,scene);const value=ref.answer||trial?.hint||hint;const row=line('本機教材',value);cite(row,ref.sources,'本機教材與已收錄資料，未即時連線。');if(!ref.unknown)explain(value);return}
  const reply=line('AI 教練','正在看這一球…');
  const request=new AbortController();active=request;send.disabled=true;
  const timer=setTimeout(()=>request.abort(),23000);
  try{
   const response=await log.requestCoach({method:'POST',credentials:'omit',signal:request.signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({scene:trial?(trial.scene+'｜'+scene).slice(0,850):scene,question,previous})});
   if(!response.ok)throw Error();
   const {answer,followups,sources,basis,unknown}=await response.json();
   if(!answer)throw Error();
   if(active!==request)return;
   reply.lastChild.textContent=answer;
   import('./evidence.js').then(({cite})=>cite(reply,sources,basis));
   if(unknown)recommend.clear();else{recommend.follow(answer,followups,question);if(!sources?.some(r=>r.label.startsWith('NHL')))explain(answer)}
   previous=(label+' 問：'+question+' 答：'+answer).slice(0,700);
  }catch{
   if(active!==request)return;
   recommend.clear();reply.firstChild.textContent='本機教材（AI 暫時無法使用）';reply.lastChild.textContent='暫時無法查證這一題。可先查看本課的走位提示。';previous='';
  }finally{
   clearTimeout(timer);
   if(active===request){active=null;send.disabled=false;log.scrollTop=log.scrollHeight}
  }
 };
 sync();return sync;
}

export function suggestions(s){
 const t=s.t,id=s.role,name=LESSON.roles[id].name;
 if(predicting(s))return [name+'做預判前先看誰？','怎麼看出哪條傳球路線被封住？','不說答案，給我一個觀察提示好嗎？'];
 const a=position(id,Math.max(0,t-1)),b=position(id,t),ball=puck(t);
 const dx=b.x-a.x,dy=b.y-a.y;
 const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'右':'左'):(dy>0?'下':'上');
 const dist=Math.hypot(b.x-ball.x,b.y-ball.y);
 const movement=t<0.1?name+'為什麼從這裡起步？':
  Math.hypot(dx,dy)<5?name+'留在這裡有什麼用？':name+'剛才為什麼往畫面'+dir+'方滑？';
 return [movement,dist<50?'球就在附近，'+name+'要先看哪裡？':
  LESSON.direction==='defend'?name+'該靠近球還是守住空間？':name+'怎麼滑才方便隊友傳球？',
  '「'+getPhase(t).title+'」這一步最容易犯什麼錯？'];
}
