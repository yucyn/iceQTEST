import {profile,skillsFor,names,radar} from './ability.js';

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
  const frontier=Math.max(4,...session.tasks.map(t=>bank[t.idx].order));
  const pool=bank.map((b,idx)=>({b,idx,prior:past.filter(t=>t.idx===idx)})).filter(x=>matches(x.b)&&x.b.rank<=session.rank&&(x.prior.length||x.b.order<=frontier));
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
export function weeklyUI({certification,data,bank,save,request,offline,start}){
 data.weeks??={};
 const root=document.querySelector('#weekGuide'),find=s=>root.querySelector(s);
 let current,cal,busy=false;
 const yearly=document.querySelector('#yearReport')?yearUI({data,bank,request,save,offline}):()=>{};
 const quarterly=certification&&document.querySelector('#quarterReport')?quarterUI({certification,data,bank,request,save,offline}):()=>{};
 const monthly=monthUI({data,bank,request,save,offline});
 const reports=reportUI({data,bank,request,save,offline});
 function refresh(){
  cal=calendar();
  if(!data.weeks[cal.key]){
   data.weeks[cal.key]=buildWeek(data,bank,cal,data.weeks[cal.prior]);save();
  }
  current=data.weeks[cal.key];applyMonth(data,bank,cal,current,save);applyQuarter(data,bank,cal,current,save);applyYear(data,bank,cal,current,save);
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
  find('progress').value=count;reports();monthly();quarterly();yearly();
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
   head.textContent='週'+'一二三四五六日'[i]+'　'+day.slice(5)+'　'+names[w.schedule[i]]+(w.yearDays?.[day]?' · 年度目標':'')+(w.quarterDays?.[day]?' · 季目標':'')+(today?' · 今天':'');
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

const monthOf=d=>dateKey(new Date(d)).slice(0,7);
const offsetMonth=(key,n)=>{const d=new Date(key+'-01T12:00:00');d.setMonth(d.getMonth()+n);return monthOf(d)};
const examText=tests=>tests.map((s,i)=>['入門','基礎','進階'][i]+(s.length?(s.reduce((a,b)=>a+b,0)/s.length).toFixed(1)+'分×'+s.length:'未測')).join(' · ');
const completion=x=>x.days?Math.round(100*x.done/x.days)+'%（'+x.done+'/'+x.days+'）':'無任務紀錄';
export function monthStats(data,bank,key,today=dateKey(new Date())){
 const history=data.history.filter(r=>monthOf(r.date)===key);
 const exams=data.exams.filter(r=>monthOf(r.date)===key);
 const groups=new Map();
 for(let d=new Date(key+'-01T12:00:00');monthOf(d)===key&&dateKey(d)<=today;d=shift(d,1)){
  const k=calendar(d).key;
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(dateKey(d));
 }
 const weeks=Array.from(groups,([k,list])=>{
  const completed=data.weeks[k]?.done;
  return {...reportStats({history,exams,weeks:data.weeks},bank,k),range:list[0].slice(5)+' ～ '+list.at(-1).slice(5),
    days:completed?list.length:0,done:list.filter(day=>completed?.[day]).length};
 });
 const sum=f=>weeks.reduce((n,w)=>n+f(w),0);
 const axes=names.map((name,i)=>{
  const count=sum(w=>w.axes[i].count),hits=sum(w=>w.axes[i].hits);
  return {name,i,count,hits,pct:count?Math.round(100*hits/count):null,low:sum(w=>Number(w.axes[i].count>=3&&w.axes[i].pct<70))};
 });
 return {key,weeks,axes,days:sum(w=>w.days),done:sum(w=>w.done),tests:[0,1,2].map(i=>weeks.flatMap(w=>w.tests[i]))};
}
export function monthPlan(stats){
 const choices=stats.axes.filter(x=>x.count>=3).sort((a,b)=>b.low-a.low||a.pct-b.pct||b.count-a.count);
 const first=choices[0]?.i??2,second=choices[1]?.i??(first===2?3:2);
 return [first,second,first,second];
}
function applyMonth(data,bank,cal,w,save){
 const key=cal.today.slice(0,7);
 if(w.monthApplied===key)return;
 const stats=monthStats(data,bank,offsetMonth(key,-1));
 if(!stats.axes.some(x=>x.count)&&!stats.days)return;
 const plan=monthPlan(stats);
 cal.days.forEach((day,i)=>{
  const d=Number(day.slice(-2));
  if(day.startsWith(key)&&!w.done[day]&&day!==data.active?.day&&[1,4].includes((d-1)%7+1)){
   w.schedule[i]=plan[Math.min(3,Math.floor((d-1)/7))];
  }
 });
 w.monthApplied=key;delete w.advice;save();
}
function monthUI({data,bank,request,save,offline}){
 const root=document.querySelector('#monthReport'),pick=root.querySelector('select'),body=root.querySelector('article');
 let token=0,pending='';
 function draw(){
  if(!root.open)return;
  const key=pick.value,now=monthOf(Date.now()),current=key===now;
  const series=[-2,-1,0].map(n=>monthStats(data,bank,offsetMonth(key,n)));
  const m=series[2],plan=monthPlan(m);
  const repeat=m.axes.filter(x=>x.low>=2).map(x=>x.name+' '+x.low+' 週').join('、')||'尚未發現';
  const trend=m.axes.map((x,i)=>x.name+'　'+series.map(s=>{const a=s.axes[i];return a.count?a.pct+'% ('+a.hits+'/'+a.count+')':'未測'}).join(' → '));
  const timeline=series.map(s=>s.key+'　'+examText(s.tests)+'　任務 '+completion(s));
  const phases=['停格預判','換位置觀察','重練錯題','複測驗收'];
  const schedule=plan.map((i,j)=>['1–7 日','8–14 日','15–21 日','22 日至月底'][j]+'　'+names[i]+' · '+phases[j]);
  const scene=['每月成果｜'+(current?'本月進行中，勿評完成率下降':'已結算'),'依月份先後，首次答對率（答對/總題數）',...trend,...timeline,'反覆弱項：'+repeat,'次月：'+schedule.join('、')].join('。');
  body.replaceChildren();
  function line(t,tag='div',parent=body){
   const el=document.createElement(tag);el.textContent=t;el.style.margin='7px 0';parent.append(el);return el;
  }
  line('近三個月 · '+series[0].key+' → '+series[1].key+' → '+key+(current?'（進行中）':''),'h4');
  const chart=line('');chart.innerHTML=radar(m.axes);
  line('選定月份首次答對率 · 以下由舊到新（答對／題數）','small');
  trend.forEach(t=>line(t));
  line('測驗平均（滿分 5 分）× 次數與任務完成率','h4');
  timeline.forEach(t=>line(t));
  line('只計有週計畫且已到期的日期，含今天。跨月週按日期拆分。','small');
  line('反覆弱項 · '+repeat,'h4');
  line('同項每週至少 3 題、首次答對率低於 70%，月內出現兩週才列入。','small');
  line('AI 教練月評','h4');
  const out=line('');out.setAttribute('aria-live','polite');
  line(offsetMonth(key,1)+' 個人訓練計畫'+(current?'（暫排）':''),'h4');
  schedule.forEach(t=>line(t));
  line('每月 1、4、8、11、15、18、22、25、29 日（若有）優先安排該項，其餘依週計畫。階段測驗與補強優先。','small');
  line('每週明細 · 點開看雷達圖','h4');
  for(const w of m.weeks){
   const box=line('','details');line(w.range+'　'+completion(w),'summary',box);
   line('','div',box).innerHTML=radar(w.axes);line(examText(w.tests),'div',box);
  }
  const enough=m.axes.some(x=>x.count>=3);
  const fallback=enough?'先練'+names[plan[0]]+'，記下預判錯誤的位置，月底再做同類題，比較首次答對率。':'資料不足，先練傳球接應和無球走位。每項累積三題再評估。';
  const cache=data.monthReviews?.[key];
  if(cache?.scene===scene){out.textContent=cache.answer;return}
  out.textContent=fallback;
  if(!enough||offline())return;
  if(pending===scene)return;
  const id=++token;pending=scene;
  out.textContent='正在整理月報…';
  request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({scene,question:'分析三個月趨勢和下月練法'}),signal:AbortSignal.timeout(23000)})
  .then(r=>r.json()).then(({answer})=>{
   if(!answer)throw Error();
   if(id!==token)return;
   data.monthReviews??={};data.monthReviews[key]={scene,answer};save();
   if(pick.value===key)draw();
  }).catch(()=>{out.textContent=fallback}).finally(()=>{if(id===token)pending=''});
 }
 pick.onchange=draw;root.ontoggle=draw;
 return ()=>{
  const old=pick.value,now=monthOf(Date.now()),keys=new Set([now]);
  for(const r of [...data.history,...data.exams])if(r.date)keys.add(monthOf(r.date));
  for(const k of Object.keys(data.weeks))for(const day of calendar(new Date(k+'T12:00:00')).days)if(day.slice(0,7)<=now)keys.add(day.slice(0,7));
  pick.replaceChildren(...[...keys].sort().reverse().map(k=>new Option(k,k)));
  if(root.open&&keys.has(old))pick.value=old;
  draw();
 };
}

export function quarterKey(month){
 return offsetMonth(month,-((Number(month.slice(5))-1)%3));
}
const quarterLabel=k=>k.slice(0,4)+' 年第 '+(1+(Number(k.slice(5))-1)/3)+' 季';
export function quarterStats(data,bank,key){
 const months=[0,1,2].map(i=>monthStats(data,bank,offsetMonth(key,i)));
 const sum=f=>months.reduce((v,m)=>v+f(m),0);
 const axes=names.map((name,i)=>{
  const hits=sum(m=>m.axes[i].hits),count=sum(m=>m.axes[i].count);
  return {name,i,hits,count,pct:count?Math.round(100*hits/count):null,low:sum(m=>m.axes[i].low)};
 });
 const tests=[0,1,2].map(i=>months.flatMap(m=>m.tests[i]));
 const order=axes.filter(a=>a.count>=3).sort((a,b)=>b.low-a.low||a.pct-b.pct||b.count-a.count);
 const first=order[0]?.i??2,second=order[1]?.i??(first===2?3:2);
 return {months,axes,tests,days:sum(m=>m.days),done:sum(m=>m.done),plan:[first,second,first]};
}
function applyQuarter(data,bank,cal,w,save){
 const key=quarterKey(cal.today.slice(0,7));
 if(w.quarterApplied===key)return;
 const stats=quarterStats(data,bank,offsetMonth(key,-3));
 w.quarterApplied=key;
 if(stats.days||stats.axes.some(a=>a.count)){
  cal.days.forEach((day,i)=>{
   const month=day.slice(0,7);
   if(quarterKey(month)!==key||w.done[day]||day===data.active?.day||![2,9,16,23].includes(Number(day.slice(-2))))return;
   w.schedule[i]=stats.plan[(Number(month.slice(5))-1)%3];
   (w.quarterDays??={})[day]=true;
   delete w.advice;
  });
 }
 save();
}
function quarterUI({data,bank,save,offline,request,certification}){
 const root=document.querySelector('#quarterReport'),pick=root.querySelector('select'),body=root.querySelector('article');
 const pending=new Set();
 function draw(){
  if(!root.open)return;
  const key=pick.value,end=offsetMonth(key,3),current=key===quarterKey(monthOf(Date.now()));
  const q=quarterStats(data,bank,key);
  const before=k=>certification({history:data.history.filter(x=>monthOf(x.date)<k),exams:data.exams.filter(x=>monthOf(x.date)<k)});
  const start=before(key),finish=before(end),levels=['入門','基礎','進階'];
  const level=a=>a.complete?'全階段通過':levels[a.rank];
  const stage=finish.stages[finish.rank];
  const verdict=level(start)+' → '+level(finish)+'。'+(finish.complete?'進階已通過，持續鞏固。':(finish.rank>start.rank?'已晉級。':'')+
   (stage.last?'目前階段最近一次 '+stage.last.score+'/5，補強後再測。':stage.ready?'已可參加階段測驗。':'先完成目前階段課程，再參加測驗。'));
  const enough=q.axes.some(a=>a.count>=3);
  const trend=q.axes.map(a=>a.name+'　'+q.months.map(m=>{
   const x=m.axes[a.i];return x.count?x.pct+'%':'—';
  }).join(' → ')+'　季 '+a.hits+'/'+a.count);
  const summary=q.months.map(m=>m.key+'　'+(m.key>monthOf(Date.now())?'尚未開始':examText(m.tests)+'　完成 '+completion(m)));
  const plan=q.plan.map((i,j)=>{
   const x=q.axes[i],goal=x.count>=3?Math.min(100,Math.max(70,x.pct+5)):70;
   return offsetMonth(end,j)+'　'+names[i]+' · '+['停格預判','換位判讀','回顧複測'][j]+'，至少 5 題，首次答對率達 '+goal+'%';
  });
  const scene=['每季成果｜'+quarterLabel(key)+(current?'進行中':'已結束'),verdict,...trend,...summary,...plan].join('。');
  body.replaceChildren();
  function line(t,tag='div',parent=body){
   const el=document.createElement(tag);el.textContent=t;el.style.margin='8px 0';parent.append(el);return el;
  }
  line('晉級評估'+(current?' · 截至今天':''),'h4');
  line(verdict).style.cssText='padding:12px;background:#d9f3e9;border-radius:10px;font-weight:bold';
  line('依各階段最近一次測驗，5 題答對 4 題即可通過。季報沿用自主帶課的進度。','small');
  line('本季任務 '+completion(q)+' · 已到期且有排課的日期','b');
  line(examText(q.tests)+'（平均分 × 次數）');
  const chart=line('');chart.innerHTML=radar(q.axes);
  line('三個月首次答對率 · 季累計答對／總題數','h4');
  line(q.months.map(m=>m.key).join(' → ')+'　— 代表未測','small');
  trend.forEach(t=>line(t));
  q.months.forEach((m,i)=>{
   const box=line('','details');line(summary[i],'summary',box);
   if(m.key<=monthOf(Date.now()))line('','div',box).innerHTML=radar(m.axes);
  });
  line('AI 教練季評','h4');
  const out=line('');out.setAttribute('aria-live','polite');
  line(quarterLabel(end)+' 訓練目標'+(current?'（暫排）':''),'h4');
  plan.forEach(t=>line(t));
  line('每月 2、9、16、23 日自動安排對應課程。其餘日期沿用月計畫與週計畫，階段測驗和錯題補強優先。','small');
  const fallback=enough?'下季先練'+names[q.plan[0]]+'，每次先預判再看動畫，最後用同類情境複測。':'資料不足，先累積每項至少三題，再判斷強弱。';
  const cache=data.quarterReviews?.[key];
  out.textContent=cache?.scene===scene?cache.answer:fallback;
  if(!enough||offline()||cache?.scene===scene||pending.has(scene))return;
  pending.add(scene);out.textContent='正在整理季報…';
  request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({scene,question:'依照晉級判定和三月趨勢提供下季練習指導'}),signal:AbortSignal.timeout(23000)})
   .then(r=>r.json()).then(({answer})=>{
    if(!answer)throw Error();
    data.quarterReviews??={};data.quarterReviews[key]={scene,answer};save();
    if(pick.value===key)draw();
   }).catch(()=>{out.textContent=fallback}).finally(()=>pending.delete(scene));
 }
 root.ontoggle=draw;pick.onchange=draw;
 return ()=>{
  const old=pick.value,keys=new Set(Array.from(document.querySelector('#monthReport select').options,o=>quarterKey(o.value)));
  pick.replaceChildren(...[...keys].map(k=>new Option(quarterLabel(k),k)));
  if(root.open&&keys.has(old))pick.value=old;
  draw();
 };
}

export function yearStats(data,bank,year){
 const quarters=['01','04','07','10'].map(m=>quarterStats(data,bank,year+'-'+m));
 const sum=f=>quarters.reduce((n,q)=>n+f(q),0);
 const axes=names.map((name,i)=>{
  const hits=sum(q=>q.axes[i].hits),count=sum(q=>q.axes[i].count);
  const samples=quarters.map(q=>q.axes[i]).filter(a=>a.count>=5);
  const low=samples.filter(a=>a.pct<70).length;
  const delta=samples.length>=2?samples.at(-1).pct-samples[0].pct:null;
  return {name,i,count,hits,pct:count?Math.round(100*hits/count):null,low,delta};
 });
 const order=axes.filter(a=>a.count>=5).sort((a,b)=>b.low-a.low||a.pct-b.pct||b.count-a.count);
 const first=order[0]?.i??2,second=order[1]?.i??(first===2?3:2);
 const plan=[first,second,order[2]?.i??[4,0,1].find(i=>i!==first&&i!==second),first];
 const tests=[0,1,2].map(i=>quarters.flatMap(q=>q.tests[i]));
 const passed=[false,false,false],changes=[],levels=['入門','基礎','進階','全階段通過'];
 const level=()=>levels[passed.filter((x,i)=>passed.slice(0,i+1).every(Boolean)).length];
 for(const e of [...data.exams].sort((a,b)=>a.date-b.date)){
  const day=dateKey(new Date(e.date));
  if(+day.slice(0,4)>year)break;
  const from=level();passed[e.rank]=!!e.passed;
  if(+day.slice(0,4)===year&&from!==level())changes.push(day.slice(5)+'　'+from+' → '+level()+'（'+e.score+'/5）');
 }
 return {quarters,axes,changes,level:level(),plan,tests,days:sum(q=>q.days),done:sum(q=>q.done)};
}
export function applyYear(data,bank,cal,w,save){
 const year=Number(cal.today.slice(0,4));
 if(w.yearApplied===year)return;
 const targets=cal.days.filter(day=>day.startsWith(year+'-')&&['03','17'].includes(day.slice(-2)));
 if(!targets.length)return;
 const stats=yearStats(data,bank,year-1);
 if(stats.days||stats.axes.some(a=>a.count)){
  for(const day of targets){
   if(w.done[day]||data.active?.day===day)continue;
   w.schedule[cal.days.indexOf(day)]=stats.plan[Math.floor((Number(day.slice(5,7))-1)/3)];
   (w.yearDays??={})[day]=true;delete w.advice;
  }
 }
 w.yearApplied=year;save();
}
function yearUI({data,bank,save,offline,request}){
 const root=document.querySelector('#yearReport'),pick=root.querySelector('select'),body=root.querySelector('article');
 const pending=new Set();
 function draw(){
  if(!root.open)return;
  const year=Number(pick.value),a=yearStats(data,bank,year),current=year===new Date().getFullYear();
  const weak=a.axes.filter(x=>x.low>=2).map(x=>x.name+' '+x.low+' 季').join('、')||'尚未發現';
  const trend=a.axes.map(x=>x.name+'　'+a.quarters.map(q=>q.axes[x.i].pct==null?'—':q.axes[x.i].pct+'%').join(' → ')+'　'+(x.delta==null?'資料不足':(x.delta>0?'+':'')+x.delta+' 個百分點'));
  const summary=a.quarters.map((q,i)=>'第 '+(i+1)+' 季　'+(q.months[0].key>monthOf(Date.now())?'尚未開始':completion(q)+' · '+examText(q.tests)));
  const plan=a.plan.map((i,j)=>{
   const x=a.axes[i],goal=x.count>=5?Math.min(100,Math.max(70,x.pct+(j===3?10:5))):70;
   return '第 '+(j+1)+' 季　'+names[i]+' · '+['停格預判','換位練習','情境配合','重測主項'][j]+'，至少 10 題，首次答對率達 '+goal+'%';
  });
  const scene=['年度成果｜'+year+(current?'進行中':'已結束')+'，階段 '+a.level+'，階段變動 '+a.changes.length+' 次',...trend,...summary,'長期弱點 '+weak].join('。');
  body.replaceChildren();
  function line(t,tag='div',parent=body){
   const el=document.createElement(tag);el.textContent=t;el.style.margin='8px 0';parent.append(el);return el;
  }
  line(year+' 年'+(current?' · 截至今日':' · 全年回顧'),'h4');
  line('訓練完成率 '+completion(a)+' · '+a.level).style.cssText='background:#d9f3e9;padding:12px;border-radius:10px;font-weight:bold';
  line('只計有週計畫且已到期的日期。測驗顯示平均分（滿分 5 分）× 次數。','small');
  line(examText(a.tests));
  line('晉級紀錄','h4');
  (a.changes.length?a.changes:['本年度尚無階段變動。']).forEach(t=>line(t));
  line('全年能力雷達圖','h4');
  line('').innerHTML=radar(a.axes);
  line('第一季至第四季 · 首次答對率','h4');
  trend.forEach(t=>line(t));
  line('— 表示未測。變化比較最早與最近各滿 5 題的季度。點開各季可看雷達圖。','small');
  a.quarters.forEach((q,i)=>{
   const box=line('','details');line(summary[i],'summary',box);
   if(q.months[0].key<=monthOf(Date.now()))line('','div',box).innerHTML=radar(q.axes);
  });
  line('長期弱點 · '+weak,'h4');
  line('同項至少兩季各答滿 5 題，且首次答對率都低於 70%。','small');
  line('AI 教練年評','h4');
  const out=line('');out.setAttribute('aria-live','polite');
  line((year+1)+' 年訓練目標'+(current?'（暫排）':''),'h4');
  plan.forEach(t=>line(t));
  line('每月 3、17 日依年度目標安排同程度或較基礎的課程。階段測驗和補強優先，其餘日期沿用季、月、週計畫。','small');
  const cache=data.yearReviews?.[year],enough=a.axes.some(x=>x.count>=5);
  if(enough)line('明年第一季先練'+names[a.plan[0]]+'。'+['射門前停格，找出守門員沒封住的角度。','回防時停格，確認自己是否在對手和球門之間。','接球前停格，找出兩條不穿過對手的傳球路線。','傳球後停格，預判下一個接應空檔。','球權轉換時停格，判斷誰先回防、誰壓迫持球者。'][a.plan[0]]+'再播放動畫核對。');
  const fallback=enough?'第四季用同類題複測。':'先累積每項至少五題，建立比較基準。';
  out.textContent=cache?.scene===scene?cache.answer:fallback;
  if(!enough||offline()||cache?.scene===scene||pending.has(scene))return;
  pending.add(scene);out.textContent='正在整理年報…';
  request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({scene,question:'只分析本年度趨勢與長期弱點'}),signal:AbortSignal.timeout(24000)})
   .then(r=>r.json()).then(({answer})=>{
    if(!answer)throw Error();
    data.yearReviews??={};data.yearReviews[year]={scene,answer};save();
    if(+pick.value===year)draw();
   }).catch(()=>{out.textContent=fallback}).finally(()=>pending.delete(scene));
 }
 root.ontoggle=draw;pick.onchange=draw;
 return ()=>{
  const old=pick.value,keys=new Set(Array.from(document.querySelector('#monthReport select').options,o=>o.value.slice(0,4)));
  pick.replaceChildren(...[...keys].map(k=>new Option(k+' 年',k)));
  if(root.open&&keys.has(old))pick.value=old;
  draw();
 };
}
