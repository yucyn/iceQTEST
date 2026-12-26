import {profile,skillsFor,names} from './ability.js';

const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const shift=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
export function calendar(now=new Date()){
 const first=shift(now,-((now.getDay()+6)%7));
 return {today:dateKey(now),key:dateKey(first),prior:dateKey(shift(first,-7)),days:Array.from({length:7},(_,i)=>dateKey(shift(first,i)))};
}
const tally=week=>Object.values(week?.done||{}).flatMap(d=>d.results);
const forSkill=(week,i)=>tally(week).filter(r=>r.tags.includes(i));
const percent=rows=>rows.length?Math.round(rows.filter(r=>r.ok).length*100/rows.length):null;
const label=i=>names[i];
export function buildWeek(data,bank,cal,previous){
 const p=profile(data,bank);
 const exams=data.exams,latest=exams.at(-1);
 const same=exams.filter(e=>e.rank===latest?.rank).slice(-3);
 const evidence=p.axes.map(a=>{
  const test=same.flatMap(e=>e.tasks).filter(t=>skillsFor(bank[t.idx]).includes(a.i));
  const errors=test.filter(t=>!t.ok).length;
  return {...a,priority:(a.count?100-a.pct:24)+errors*12+(latest?.tasks.some(t=>!t.ok&&skillsFor(bank[t.idx]).includes(a.i))?20:0)};
 });
 const old=previous?.focus;
 let reason='',repeat=false,improved=false;
 if(previous){
  const rows=forSkill(previous,old),score=percent(rows),base=previous.baseline[old];
  reason='上週完成 '+Object.keys(previous.done).length+' 天。'+label(old)+' ';
  if(rows.length<3){
   reason+='只有 '+rows.length+' 題，先複習再評估。';evidence[old].priority+=30;
  }else{
   reason+=(base==null?'首次答對率 '+score+'%':'從 '+base+'% 到 '+score+'%')+'（'+rows.length+' 題）。';
   improved=score>=80&&(base==null||score>=base);
   repeat=score<70||base!=null&&score<base;
   if(improved){evidence[old].priority-=55;reason+='已達八成，減少重複，保留複習。'}
   else if(repeat){evidence[old].priority+=100;reason+='增加同類情境練習。'}
   else reason+='繼續換位練習。';
  }
 }
 const order=evidence.slice().sort((a,b)=>b.priority-a.priority||a.count-b.count||a.i-b.i).map(a=>a.i);
 if(!p.total&&!previous)order.splice(0,5,2,3,1,4,0);
 const [focus,b,c,d,e]=order;
 const schedule=[focus,b,c,focus,d,e,focus];
 if(repeat&&old===focus)schedule[4]=focus;
 if(previous&&!schedule.includes(old))schedule[5]=old;
 const trend=same.map(t=>t.score).join(' → ');
 const rationale=(reason||(!p.total?'首次練習，先建立接應和走位基礎。':p.info))+(trend?' 最近同階段測驗 '+trend+' 分。':'');
 return {key:cal.key,focus,baseline:p.axes.map(a=>a.pct),schedule,reason:rationale,done:{},summary:p.summary};
}
export function completeWeek(data,run,bank){
 const week=data.weeks?.[run.week];
 if(!week||!run.day||week.done[run.day])return;
 const results=run.tasks.map(t=>({tags:skillsFor(bank[t.idx]),ok:typeof t.ok==='boolean'?t.ok:!t.miss}));
 week.done[run.day]={results,title:run.type||run.tasks.map(t=>bank[t.idx].label).join('、'),when:Date.now()};
 delete week.advice;
}
export function weeklyTask(session,bank,week,day,data){
 if(!day||week.done[day])return session;
 session.day=day;session.week=week.key;
 if(session.type)return session;
 const i=week.schedule[calendar(new Date(day+'T12:00:00')).days.indexOf(day)];
 const matches=b=>skillsFor(b).includes(i);
 let at=session.tasks.findIndex(t=>matches(bank[t.idx]));
 if(at<0){
  const past=data.history.slice(-30);
  const pool=bank.map((b,idx)=>({b,idx,prior:past.filter(t=>t.idx===idx)})).filter(x=>matches(x.b)&&x.b.rank<=session.rank);
  const weight=x=>(x.prior.at(-1)?.ok===false?-40:0)+x.prior.length*4+(session.rank-x.b.rank)*2;
  const choice=pool.sort((a,b)=>weight(a)-weight(b))[0];
  if(choice){
   const {b,idx,prior}=choice;
   const id=b.focus||(prior.at(-1)?.ok===false?prior.at(-1).id:null)||Object.keys(b.l.roles).find(id=>b.l.roles[id].prediction===b.l.practiceIntro)||Object.keys(b.l.roles)[0];
   at=session.tasks.findLastIndex(t=>!t.weak&&!t.focusSkill);
   if(at<0)at=2;
   session.tasks[at]={idx,n:b.n,id,uid:b.uid,weak:prior.at(-1)?.ok===false};
  }
 }
 if(at>=0)session.tasks[at].focusSkill=names[i];
 return session;
}
export function weeklyUI({data,bank,save,request,offline,start}){
 data.weeks??={};
 const root=document.querySelector('#weekGuide'),find=s=>root.querySelector(s);
 let current,cal,busy=false;
 function refresh(){
  cal=calendar();
  if(!data.weeks[cal.key]){
   data.weeks[cal.key]=buildWeek(data,bank,cal,data.weeks[cal.prior]);save();
  }
  current=data.weeks[cal.key];
  return current;
 }
 function assign(session,day){
  const w=refresh();
  return weeklyTask(session,bank,w,day||cal.today,data);
 }
 function overview(w){
  const rows=forSkill(w,w.focus);
  return '主攻'+names[w.focus]+' · 本週 '+rows.filter(r=>r.ok).length+'/'+rows.length+' 題首次答對'+(rows.length?'':'（待練習）');
 }
 async function coach(){
  const w=refresh();
  if(busy||offline()||w.advice||data.active)return;
  busy=true;find('.wkAdvice').textContent='教練正在整理本週練法…';
  const count=Object.keys(w.done).length;
  try{
   const scene='每週計畫｜'+w.reason+overview(w)+'。近期判讀：'+profile(data,bank).summary+'。週一到週日：'+w.schedule.map(label).join('、')+'。已完成 '+count+' 天。';
   const res=await request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({scene,question:'依照本週任務，說明每天的練習方法和驗收重點。'}),signal:AbortSignal.timeout(18000)});
   const {answer}=await res.json();if(!res.ok||!answer)throw Error();
   if(count===Object.keys(w.done).length){w.advice=answer;save()}
  }catch{}finally{busy=false;find('.wkAdvice').textContent=current.advice||'先照下方任務練習，完成後再查看教練建議。'}
 }
 root.ontoggle=()=>{if(root.open)coach()};
 function render(session){
  const w=refresh(),count=Object.keys(w.done).length;
  find('summary').textContent='每週計畫與每日任務　'+count+' / 7 天';
  find('progress').value=count;
  find('.wkRange').textContent=cal.days[0]+' 至 '+cal.days[6];
  find('.wkFocus').textContent=overview(w);
  find('.wkReason').textContent=w.reason;
  find('.wkAdvice').textContent=w.advice||(offline()?'使用本機排課。':'');
  const archive=find('.wkHistory');
  archive.replaceChildren();
  for(const past of Object.values(data.weeks).filter(x=>x.key!==cal.key).sort((a,b)=>b.key.localeCompare(a.key))){
   const entry=document.createElement('p'),rows=forSkill(past,past.focus);
   entry.textContent=past.key+' · 完成 '+Object.keys(past.done).length+'/7 天 · '+label(past.focus)+' '+(rows.length?rows.filter(x=>x.ok).length+'/'+rows.length+' 題答對':'無作答紀錄');
   archive.append(entry);
  }
  archive.parentElement.hidden=!archive.childElementCount;
  const wrap=find('.wkDays');wrap.replaceChildren();
  cal.days.forEach((day,i)=>{
   const done=w.done[day],today=cal.today===day,active=data.active?.day===day;
   const row=document.createElement('div');
   row.style.cssText='padding:10px 8px;border-top:1px solid #d0e4e4;'+(today?'background:#dbf4e8;border-radius:8px;':'');
   const head=document.createElement('b');
   head.textContent='週'+'一二三四五六日'[i]+'　'+day.slice(5)+'　'+names[w.schedule[i]]+(today?' · 今天':'');
   const detail=document.createElement('div');
   detail.textContent=done?'✓ 完成 · 首次答對 '+done.results.filter(x=>x.ok).length+'/'+done.results.length+' · '+done.title:
    active?'已完成 '+data.active.i+'/'+data.active.tasks.length+' 題':
    today&&session.day===day?session.type||session.tasks.map(t=>bank[t.idx].label).join('、'):
    ['找出射門空間','先守住內側','選擇接應角度','拉開與持球者的距離','換手後判斷回防方向'][w.schedule[i]]+' · 3 段';
   row.append(head,detail);
   if(!done&&day<=cal.today&&(!data.active||active)){
    const button=document.createElement('button');
    button.textContent=active?'繼續任務':today?'開始今日任務':'補做任務';
    button.onclick=()=>start(day);
    row.append(button);
   }
   wrap.append(row);
  });
  if(root.open&&!data.active)coach();
 }
 return {render,assign};
}
