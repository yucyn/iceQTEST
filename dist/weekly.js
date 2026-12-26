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
 const reports=reportUI({data,bank,request,save,offline});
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
  find('progress').value=count;reports();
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

// Group by local Monday. Keep missing observations distinct from failed attempts.
export function reportStats(data,bank,key){
 const inWeek=r=>calendar(new Date(r.date)).key===key;
 const tests=data.exams.filter(inWeek);
 const rows=data.history.filter(inWeek).concat(tests.flatMap(e=>e.tasks));
 const done=data.weeks[key]?.done;
 return {days:done?Object.keys(done).length:null,
  tests:[0,1,2].map(i=>tests.filter(e=>e.rank===i).map(e=>e.score)),
  axes:names.map((name,i)=>{
   const items=rows.filter(t=>skillsFor(bank[t.idx]).includes(i));
   return {name,count:items.length,pct:percent(items),hits:items.filter(t=>t.ok).length};
  })};
}
function reportUI({data,bank,save,request,offline}){
 const panel=document.querySelector('#weekReport'),pick=panel.querySelector('select'),body=panel.querySelector('article');
 const point=(i,r)=>[155+Math.sin(i*Math.PI*2/5)*r,126-Math.cos(i*Math.PI*2/5)*r];
 const polygon=r=>names.map((_,i)=>point(i,r)).join(' ');
 const fmt=a=>a.count?a.pct+'% ('+a.hits+'/'+a.count+')':'未測';
 const rate=n=>n==null?'無紀錄':Math.round(n*100/7)+'% ('+n+'/7)';
 const tips=['射門前先看守門員有沒有封住近柱','回防時先守住對手和球門之間','停格找出兩條不穿過對手的傳球線','傳球後滑到隊友看得見的空檔','失去球權時先找最近的回防路線'];
 let pending='';
 function draw(){
  if(!panel.open)return;
  const key=pick.value,prior=calendar(new Date(key+'T12:00:00')).prior;
  const [a,b]=[prior,key].map(k=>reportStats(data,bank,k));
  const rows=names.map((n,i)=>{
   const x=a.axes[i],y=b.axes[i],d=y.pct-x.pct;
   const change=Math.min(x.count,y.count)<3?'樣本不足':d===0?'持平':(d>0?'+':'')+d+' 個百分點';
   return n+'　'+fmt(x)+' → '+fmt(y)+'　'+change;
  });
  const tests=b.tests.map((scores,i)=>{
   const mean=s=>s.length?(s.reduce((v,n)=>v+n,0)/s.length).toFixed(1)+' 分（'+s.length+' 次）':'未測';
   return ['入門','基礎','進階'][i]+'　'+mean(a.tests[i])+' → '+mean(scores);
  });
  const task='任務完成率　'+rate(a.days)+' → '+rate(b.days);
  const weak=b.axes.filter(x=>x.count).sort((x,y)=>x.pct-y.pct||y.count-x.count)[0];
  const focus=weak?names.indexOf(weak.name):data.weeks[key]?.focus??2;
  const next='下週建議先練'+names[focus]+'。'+tips[focus]+'，再播放動畫核對，累積至少三題。';
  let svg=[25,50,75,100].map(r=>'<polygon points="'+polygon(r)+'" fill="none" stroke="#bed4d6"/>').join('');
  names.forEach((n,i)=>{
   const [x,y]=point(i,118);
   svg+='<path d="M155 126 L'+point(i,100)+'" stroke="#bed4d6"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="14">'+n+'</text>';
  });
  [a,b].forEach(({axes},j)=>{
   const c=j?'#00695e':'#a85715';
   if(axes.every(x=>x.count))svg+='<polygon points="'+axes.map((x,i)=>point(i,x.pct)).join(' ')+'" stroke="'+c+'" stroke-width="2" stroke-dasharray="'+(j?'none':'5 3')+'" fill="'+c+'" fill-opacity=".08"/>';
   axes.forEach((x,i)=>{
    if(!x.count)return;
    const [cx,cy]=point(i,x.pct);
    svg+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(j?3:6)+'" stroke="'+c+'" stroke-width="2" fill="'+(j?c:'none')+'"/>';
   });
  });
  const ongoing=key===calendar().key?'（本週進行中）':'';
  body.innerHTML='<b style="color:#a85715">○ 前週 '+prior+'</b><br><b style="color:#00695e">● 選定週 '+key+ongoing+'</b><svg viewBox="0 0 310 242" style="display:block;width:100%;max-width:360px;margin:auto" role="img" aria-label="兩週能力比較"></svg><small>每週首次答對率（答對／題數）。五項都有紀錄才連線，兩週各滿三題才判讀變化。</small><div class="stats"></div><h4>AI 教練回顧</h4><div aria-live="polite" class="review"></div>';
  body.querySelector('svg').innerHTML=svg;
  for(const line of [...rows,'階段測驗平均（滿分 5 分）',...tests,task]){
   const el=document.createElement('div');el.style.cssText='padding:7px 0;border-bottom:1px solid #d1e4e2;font-size:14px';el.textContent=line;body.querySelector('.stats').append(el);
  }
  const out=body.querySelector('.review');
  const scene=['每週成果｜前週 → 選定週'+ongoing,...rows,...tests,task,next].join('。');
  const cached=data.weeks[key]?.report;
  if(cached?.scene===scene){out.textContent=cached.answer;return}
  const fallback=rows.filter(r=>!r.endsWith('樣本不足')).join('。')||'兩週的可比較題數還不夠，先累積紀錄。';
  out.textContent=fallback+' '+next;
  if(offline()||!weak||pending===scene)return;
  pending=scene;
  out.textContent='正在分析兩週成果…';
  request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({scene,question:'分析兩週成果並提供下週練法'}),signal:AbortSignal.timeout(22000)})
   .then(r=>r.json()).then(({answer})=>{
    if(!answer)throw Error();
    if(data.weeks[key]){data.weeks[key].report={scene,answer};save()}
    if(pick.value===key)body.querySelector('.review').textContent=answer;
   }).catch(()=>{out.textContent=fallback+' '+next}).finally(()=>{if(pending===scene)pending=''});
 }
 pick.onchange=draw;panel.ontoggle=draw;
 return ()=>{
  const selected=pick.value;
  const keys=new Set(Object.keys(data.weeks));
  for(const r of [...data.history,...data.exams])if(r.date)keys.add(calendar(new Date(r.date)).key);
  pick.replaceChildren(...[...keys].sort().reverse().map(k=>new Option(k+' 起的一週',k)));
  if(keys.has(selected)&&panel.open)pick.value=selected;
  draw();
 };
}
