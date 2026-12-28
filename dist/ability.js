// Each scenario contributes to one primary and, where relevant, one supporting skill.
export const names=['進攻','防守','傳球接應','無球走位','攻守轉換'];
const tags=['24','24','42','23','03','13','14','02','03','13','13','0','0','1','0','0','0','0','42','13','41','23','02','03','03','34','04','23','24','23','2','2','42','02','13','14','03','02','41','14'];
const intro=['23','03','13','41','03','13','23'];
export function skillsFor(b){
 const code=b.focus?intro[Number(b.uid.split('/')[1])]:b.l.caseId==='point-and-outlet'?'42':tags[Number(b.l.number)-1];
 return Array.from(code||(/防守/.test(b.label)?'1':/傳|接/.test(b.label)?'2':'0'),Number);
}
export function profile(data,bank){
 const events=data.history.concat(data.exams.flatMap(e=>e.tasks.map(t=>({...t,date:e.date})))).sort((a,b)=>a.date-b.date).slice(-30);
 const axes=names.map((name,i)=>{
  const rows=events.filter(t=>skillsFor(bank[t.idx]).includes(i));
  const count=rows.length,hits=rows.filter(r=>r.ok).length;
  return {name,i,count,hits,pct:count?Math.round(100*hits/count):null};
 });
 const measured=axes.filter(x=>x.count>=2).sort((a,b)=>a.pct-b.pct||b.count-a.count);
 const weak=measured.find(x=>x.pct<100)||axes.find(x=>x.count&&x.pct===0);
 const best=measured.at(-1);
 const focus=weak?.name;
 const info=(best&&best.pct>=(weak?weak.pct+1:1)?'較穩定的是'+best.name+'（'+best.hits+'/'+best.count+'）。':'')+
  (weak?'優先補強'+focus+'（'+weak.hits+'/'+weak.count+'）。'+(weak.count<2?'僅一題，先當作複習線索。':''):events.length?'繼續累積各項判讀紀錄，暫不指定弱項。':'完成今日訓練後，就會依首次答題結果建立能力圖。');
 const summary=axes.map(a=>a.name+' '+(a.count?a.hits+'/'+a.count:'未測')).join('、')+'。'+info;
 return {axes,weak,info,summary,total:events.length};
}
const color='#006d69';
export function radar(axes){
 const pt=(i,r)=>[165+Math.sin(i*Math.PI*2/5)*r,133-Math.cos(i*Math.PI*2/5)*r];
 const poly=r=>axes.map((a,i)=>pt(i,r)).join(' ');
 let s=[25,50,75,100].map(r=>'<polygon points="'+poly(r)+'" fill="none" stroke="#c3d5da"/>').join('');
 axes.forEach((a,i)=>{
  const [x,y]=pt(i,100);
  s+='<path d="M165 133L'+x+' '+y+'" stroke="#c3d5da"/>';
 });
 if(axes.every(a=>a.count))s+='<polygon points="'+axes.map((a,i)=>pt(i,a.pct)).join(' ')+'" fill="#16b5a82c" stroke="'+color+'" stroke-width="2.5"/>';
 axes.forEach((a,i)=>{
  const [x,y]=pt(i,126),[dx,dy]=pt(i,a.pct||0);
  if(a.count)s+='<line x1="165" y1="133" x2="'+dx+'" y2="'+dy+'" stroke="'+color+'" stroke-width="3"/><circle cx="'+dx+'" cy="'+dy+'" r="4" fill="'+color+'"/>';
  s+='<text x="'+x+'" y="'+(y+6)+'">'+a.name+'</text><text x="'+x+'" y="'+(y+23)+'" fill="'+color+'">'+(a.count?a.pct+'%':'未測')+'</text>';
 });
 return '<svg viewBox="0 0 330 262" role="img" aria-label="五項能力首次答對率" font-size="14" text-anchor="middle" fill="#163e43" font-weight="600">'+s+'</svg>';
}
export function mountAbility({bank,levels,data,session,launch,request,offline,describe}){
 const panel=document.querySelector('#abilityReport'),find=s=>panel.querySelector(s);
 const pick=find('select'),plot=find('.abilityPlot'),trend=find('.examTrend'),list=find('.examList'),hint=find('.abilityAdvice');
 const button=find('.abilityAsk');
 let before=0,current,serial=0,signature='';
 function graph(){
  const all=data.exams.filter(e=>pick.value==='all'||String(e.rank)===pick.value);
  const end=all.length-before,start=Math.max(0,end-8),group=all.slice(start,end);
  find('.older').disabled=start===0;find('.newer').disabled=before===0;
  list.replaceChildren();trend.replaceChildren();
  if(!group.length){trend.textContent='完成階段測驗後，這裡會顯示每次成績。';return}
  let s='';
  for(let k=0;k<=5;k++){
   const y=123-k*21;
   s+='<text x="11" y="'+(y+4)+'">'+k+'</text><path d="M23 '+y+'H319" stroke="'+(k===4?'#b57423':'#dce7e9')+'" stroke-dasharray="'+(k===4?'5 3':'0')+'"/>';
  }
  let prev;
  group.forEach((e,i)=>{
   const x=group.length===1?165:39+i*265/(group.length-1),y=123-e.score*21;
   if(prev&&prev.rank===e.rank)s+='<line x1="'+prev.x+'" y1="'+prev.y+'" x2="'+x+'" y2="'+y+'" stroke="'+color+'" stroke-width="3"/>';
   s+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+(e.passed?color:'#bc541a')+'"/><text x="'+x+'" y="145">'+(start+i+1)+'</text>';
   prev={x,y,rank:e.rank};
   const row=document.createElement('div');
   row.textContent='第 '+(start+i+1)+' 次　'+levels[e.rank]+'　'+e.score+'/5　'+e.rating+'　'+new Date(e.date).toLocaleDateString('zh-TW');
   list.prepend(row);
  });
  trend.innerHTML='<svg viewBox="0 0 330 155" role="img" aria-label="階段測驗得分，滿分五分" fill="#284852" text-anchor="middle" font-size="12">'+s+'</svg>';
 }
 pick.onchange=()=>{before=0;graph()};
 find('.older').onclick=()=>{before+=8;graph()};
 find('.newer').onclick=()=>{before=Math.max(0,before-8);graph()};
 find('.abilityGo').onclick=()=>launch.click();
 button.onclick=async()=>{
  if(offline()){hint.textContent='已選本機教材，請參考上方的能力分析及排課。';return}
  const token=++serial;
  button.disabled=true;hint.textContent='教練正在分析…';
  try{
   const exam=data.exams.at(-1),recent=exam?data.exams.filter(e=>e.rank===exam.rank).slice(-5).map(e=>e.score):[];
   const scene='能力分析｜'+current.summary+'最近同階段測驗得分（滿分五分，由舊到新）'+(recent.join('、')||'尚無')+'。'+find('.abilityPlan').textContent.slice(0,340);
   const res=await request({method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:AbortSignal.timeout(18000),body:JSON.stringify({question:'請分析走位強弱和下一步訓練。',scene})});
   const {answer}=await res.json();if(!res.ok||!answer)throw Error();
   if(token===serial)hint.textContent='AI 教練｜'+answer;
  }catch{if(token===serial)hint.textContent='暫時無法連線，仍可按本機分析繼續練習。'}
  finally{if(token===serial)button.disabled=false}
 };
 return (p,run)=>{
  current=p;
  const sig=[p.summary,data.exams.length,run.tasks.map(t=>t.uid).join()].join('/');
  if(signature!==sig){serial++;hint.textContent='';signature=sig;before=0;button.disabled=!p.total}
  plot.innerHTML=radar(p.axes);
  find('.abilityNumbers').textContent=p.axes.map(a=>a.name+' '+(a.count?a.hits+'/'+a.count:'未測')).join('　');
  find('.abilityLocal').textContent=p.info;
  find('.abilityPlan').textContent=(data.active?'繼續':'接下來')+' · '+run.level+' '+(run.type||'走位練習')+'　'+(/階段測/.test(run.type||'')||run.type==='階段重測'?'測驗完成後優先補強錯題。':run.tasks.map(t=>describe(bank[t.idx])).join('、'));
  find('.abilityGo').textContent=launch.textContent;
  graph();
 };
}
