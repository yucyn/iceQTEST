'use strict';
const $ = s => document.querySelector(s);
const units = ['籃球與冰球','三角形進攻','防守補位','攻守轉換','走位測驗'];
// Four snapshots per play, two seconds apart. Last track is the ball or puck.
const plays = [
 {
  title:'傳球後，往哪裡走？', cue:'傳了就走，切進空檔。',
  intro:'看 A 把球傳給 B，再繞過紅隊 1 號接回傳。切換球場，比較同一個傳切動作。',
  faq:['冰球也能像籃球一樣空切嗎？','可以。先看防守者的位置，提前轉向，讓接球時仍有滑行空間。持球隊友也要看得到你的球桿。'],
  tips:['A 先傳給右下方的 B。','看 A 從防守者上方繞過。','B 把球送到 A 前方。'],
  error:'A 傳球後停住，紅隊 1 號封住回傳路線，B 只能自己帶球。',
  paths:[
   [140,160,210,99,330,78,453,139],[265,268,300,260,340,252,375,243],
   [292,171,311,166,324,182,362,192],[158,172,317,273,357,265,470,152]],
  bad:{0:[140,160],2:[292,171,231,215],3:[158,172,317,273,357,265,392,256]},
  quiz:['A 傳球給 B，防守者往下靠。A 該怎麼做？','留在原地等回傳','從上方空檔切入',1,'防守者往下移，上方就有空間讓 A 繞到他身後。']
 },
 {
  title:'給持球者兩條傳球路線',cue:'一人拉寬，一人接應。',
  intro:'盯著 C 看。當 A 往前帶球，C 可以往下拉開，讓三人保持不同的傳球角度。',
  faq:['離持球者越近越好嗎？','太近時，一名防守者就能同時干擾兩人。保持能接到短傳的距離，並確認傳球線上沒有對方球桿。'],
  tips:['A 帶球，觀察 B 和 C 的距離。','C 拉開後，A 把球傳給 C。','C 轉傳給往門前移動的 B。'],
  error:'B 和 C 都靠向 A，三個人擠在一起，A 也失去往前傳的選擇。',
  paths:[[112,140,200,115,259,96,323,90],[305,131,369,113,416,116,479,164],
   [201,225,282,273,331,259,386,240],[130,153,218,128,349,272,497,177]],
  bad:{1:[305,131,246,128,301,103,366,101],2:[201,225,218,176,289,159,343,153],3:[130,153,218,128,277,109,341,103]},
  quiz:['A 正在往前帶球，B 已在前方。C 要去哪裡接應？','往下方拉開角度','跟到 A 身旁',0,'拉開後，A 可以選擇往前傳給 B，或斜傳給 C。']
 },
 {
  title:'誰上前，誰守門前？',cue:'一人壓，兩人補，中間不能空。',
  intro:'左邊是藍隊球門。A 去壓迫持球者，B 留在球門與 2 號之間，C 照顧遠側。',
  faq:['沒搶到球也算守得好嗎？','算。把持球者逼到外側，同時擋住往中路的傳球，就能減少對方在門前出手的機會。'],
  tips:['A 從內側靠近紅隊 1 號。','B 隨著 2 號後退，保持在球門這一側。','C 也跟著 3 號移動，避免遠側漏人。'],
  error:'B 也跑去追球，2 號在門前無人防守，直接接到橫傳。',
  paths:[[314,114,270,96,213,95,166,98],[190,179,157,175,131,171,104,167],
   [258,246,224,236,192,230,159,222],[411,76,319,57,253,51,194,54],
   [292,175,242,169,207,162,163,161],[373,275,323,270,279,263,238,252],
   [393,89,301,70,235,64,176,67]],
  bad:{1:[190,179,233,123,203,54,148,58],6:[393,89,301,70,235,64,145,174]},
  quiz:['A 已經上前壓迫 1 號。B 應該守哪裡？','跟 A 一起追球','留在 2 號與左側球門之間',1,'A 已經在壓迫持球者。B 守住門前，就能干擾 2 號接球。']
 },
 {
  title:'掉球後，立刻換方向',cue:'最近的人施壓，其他人收中間。',
  intro:'藍隊向右進攻。留意第 2 秒紅隊攔到球時，B 和 C 怎麼改變方向。',
  faq:['掉球後每個人都要回到門前嗎？','最近的人可以先拖慢對手。其他人往回滑，先保護中路，再確認各自要守的人。'],
  tips:['A 想傳給 B，紅隊 1 號切入傳球線。','球權換手！A 就近施壓，B 和 C 轉身。','C 先回到中路，B 跟回來照顧 2 號。'],
  error:'B 和 C 繼續往右進攻，紅隊 2 號接球後，左側只剩大片空間。',
  paths:[[278,98,344,94,300,91,227,103],[472,218,480,201,370,220,230,222],
   [244,258,290,248,192,188,110,165],[424,73,395,130,338,123,271,117],
   [375,280,346,259,278,211,179,187],[296,111,377,143,320,136,161,200]],
  bad:{1:[472,218,480,201,505,194,516,180],2:[244,258,290,248,376,232,448,236]}
 }
];
let unit=0,round=0,wrong=false,court=false,trails=true,locked=false;
let elapsed=0,frame=0,last=0,score=0,attempted=false;
const quizOrder=[1,2,0];
const play=()=>plays[unit===4?quizOrder[round]:unit];
const setPressed=(el,state)=>el.setAttribute('aria-pressed',state);
function point(path,t){
 const i=Math.min(Math.floor(t),2), f=t-i;
 const at=n=>[path[Math.min(2*n,path.length-2)],path[Math.min(2*n,path.length-2)+1]];
 return at(i).map((v,j)=>v+(at(i+1)[j]-v)*f);
}
const rink='<rect x="10" y="10" width="580" height="320" rx="76" fill="#f4fbff" stroke="#97b8c5" stroke-width="5"/><path d="M300 12V328" stroke="#e7a8ad" stroke-width="4"/><circle cx="300" cy="170" r="47" fill="none" stroke="#a5cadc" stroke-width="3"/>';
function draw(){
 recommend(beginnerQuestions());
 const p=play(), t=elapsed/2000;
 const paths=p.paths.map((path,i)=>wrong&&p.bad[i]||path);
 let out=court?'<rect x="10" y="10" width="580" height="320" fill="#ffe4bc" stroke="#b97b43" stroke-width="4"/><path d="M300 10V330" stroke="white" stroke-width="3"/>':rink;
 for(const x of [0,600]){
  out+='<g transform="translate('+x+' 0) scale('+(x?-1:1)+' 1)">'+(court?
   '<rect x="10" y="113" width="130" height="114" fill="#f8cc93" stroke="white" stroke-width="3"/><circle cx="46" cy="170" r="12" fill="none" stroke="#c54e14" stroke-width="5"/>':
   '<path d="M198 13V327" stroke="#a0c2e6" stroke-width="5"/><path d="M55 20V320" stroke="#e6abb2"/><path d="M55 137a33 33 0 0 1 0 66" fill="#b9dfef"/><path d="M55 145H32V195H55Z" fill="white" stroke="#c4545a" stroke-width="4"/>')+'</g>';
 }
 const pos=paths.map(path=>point(path,t));
 if(unit===1||unit===4&&round===0)out+='<polygon points="'+pos.slice(0,3).join(' ')+'" fill="#138b8b15" stroke="#268982" stroke-dasharray="6 6" stroke-width="2"/>';
 if(trails)paths.forEach((path,i)=>{
  const pts=[0,1,2].filter(n=>n<t).map(n=>point(path,n)).concat([pos[i]]);
  out+='<polyline points="'+pts.join(' ')+'" stroke="'+(i===paths.length-1?'#151f27':i<(p===plays[0]?2:3)?'#488ed4':'#d47c72')+'" stroke-width="3" stroke-dasharray="6 5" fill="none"/>';
 });
 out+='<g class="beginnerTokens">';
 pos.forEach(([x,y],i)=>{
  const blue=p===plays[0]?2:3;
  out+='<g transform="translate('+x+' '+y+')">'+(i===paths.length-1?
   '<circle r="'+(court?10:7)+'" fill="'+(court?'#f59522':'#111e27')+'" stroke="#16232a" stroke-width="2"/>':
   '<circle r="19" fill="'+(i<blue?'#1668ad':'#bd4245')+'" stroke="white" stroke-width="3"/><text y="7" text-anchor="middle" font-size="21" font-weight="bold" fill="white">'+(i<blue?'ABC'[i]:i-blue+1)+'</text>')+'</g>';
 });
 $('svg').innerHTML=out+'</g>';coachMap.sync();if(locked)coachMap.compare.reset();else coachMap.compare.sync();
 $('input').value=elapsed;
 $('#time').textContent=(elapsed/1000).toFixed(1)+' / 6 秒';
 $('#note').textContent=locked?'先選答案，再看動畫。':wrong?p.error:p.tips[Math.min(2,Math.floor(t))];
}
function pause(){
 cancelAnimationFrame(frame); frame=0; $('#play').textContent=elapsed>=6000?'重播':'播放';
}
function tick(now){
 elapsed=Math.min(6000,elapsed+(now-last)*Number($('select').value));
 last=now; draw();
 if(elapsed>=6000)pause();else frame=requestAnimationFrame(tick);
}
function start(){
 pause(); if(elapsed>=6000)elapsed=0;
 last=performance.now(); $('#play').textContent='暫停';frame=requestAnimationFrame(tick);
}
function demo(isWrong,run=true){
 pause();elapsed=0;wrong=isWrong;
 setPressed($('#good'),!locked&&!wrong);setPressed($('#bad'),!locked&&wrong);
 for(const el of document.querySelectorAll('#play,#reset,input,#good,#bad'))el.disabled=locked;
 draw();if(run)start();
}
$('#play').onclick=()=>frame?pause():start();
$('#reset').onclick=()=>demo(wrong,false);
$('#good').onclick=()=>demo(false);
$('#bad').onclick=()=>demo(true);
$('#trail').onclick=()=>{trails=!trails;setPressed($('#trail'),trails);draw()};
$('input').oninput=e=>{elapsed=Number(e.target.value);pause();draw()};
function button(label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b;
}
function lesson(n,r=0){
 clearCoach();unit=n;round=r;court=false;locked=n===4;attempted=false;
 if(n!==4||!r)score=0;
 const p=play(), choices=$('#choices'),next=$('#next'), answer=$('#answer');
 [...$('nav').children].forEach((b,i)=>setPressed(b,i===unit));
 $('nav').children[n].scrollIntoView({block:'nearest',inline:'nearest'});
 choices.replaceChildren();answer.textContent='';
 $('#step').textContent=locked?'走位測驗　'+(r+1)+' / 3':'單元 0'+(unit+1)+'　／　教練口訣';
 $('h2').textContent=locked?'你會怎麼走？':p.title;
 $('#prompt').textContent=locked?p.quiz[0]:p.intro;
 $('details').open=false;$('details').hidden=next.hidden=locked;
 $('#question').textContent=p.faq[0];$('#why').textContent=p.faq[1];
 next.textContent='下一單元　'+units[n+1]+' →';next.onclick=()=>lesson(n+1);
 if(n===0){
  const swap=button('切換到籃球場',()=>{
   court=!court;swap.textContent=court?'切換到冰球場':'切換到籃球場';draw();
  });choices.append(swap);
 }
 if(!locked)answer.textContent='「'+p.cue+'」';
 else [0,1].forEach(i=>{
  const b=button(p.quiz[i+1],()=>{
   if(i!==p.quiz[3]){
    attempted=true;b.disabled=true;answer.textContent='再試一次。'+p.error;
    locked=false;demo(true);return;
   }
   if(!attempted)score++;
   locked=false;choices.replaceChildren();
   answer.textContent='答對了！'+p.quiz[4]+(r===2?'　首次答對 '+score+' / 3 題。':'');
   next.hidden=$('details').hidden=false;
   next.textContent=r===2?'再測一次 ↻':'下一題 →';
   next.onclick=()=>lesson(4,(r+1)%3);demo(false);
  });choices.append(b);
 });
 demo(false,false);
}
units.forEach((name,i)=>$('nav').append(button('0'+(i+1)+'　'+name,()=>lesson(i))));


// Capture the same interpolated positions as the SVG at submission time.
const coachForm=$('#coach'), ask=$('#ask'), log=$('#chat');
let conversation=0, previous='';
function clearCoach(){
 coachMap.compare.reset();coachMap.clear();recommend.clear();conversation++;previous='';log.replaceChildren();ask.value='';
 $('#send').disabled=false;
}
$('#clear').onclick=clearCoach;
ask.onfocus=pause;
const coachEndpoint='https://courtiq-ice-coach.courtiq-ice-lab.workers.dev';
if(!coachEndpoint){
 $('#localOnly').checked=true;
 $('#localOnly').disabled=true;
 $('#privacy').textContent='Cloudflare AI 尚未啟用，目前使用本機教材。';
}
$('#localOnly').onchange=()=>{recommend.clear();
 previous='';
 $('#privacy').hidden=$('#localOnly').checked;
};
function line(label,value){
 const item=document.createElement('p');
 const title=document.createElement('strong');
 title.textContent=label;
 item.append(title,document.createElement('br'),value);
 log.append(item);return item;
}
coachForm.onsubmit=async event=>{
 event.preventDefault();
 const question=ask.value.trim();
 if(!question||$('#send').disabled)return;
 pause();
 const trial=coachMap.compare.prepare(question);
 const explain=text=>trial?trial.replay():coachMap.show(text,question);
 const fallback=trial?.hint||localTip(question,play(),locked,wrong,elapsed);
 const id=conversation,p=play(),blue=p===plays[0]?2:3;
 const positions=p.paths.map((path,i)=>{
  const name=i===p.paths.length-1?'球':i<blue?'藍'+'ABC'[i]:'紅'+(i-blue+1);
  return name+'在'+rinkSpot(...point(wrong&&p.bad[i]||path,elapsed/2000));
 });
 const label=(court?'籃球':'冰球')+' · '+(elapsed/1000).toFixed(1)+' 秒 · '+(locked?'預判':wrong?'錯誤示範':'正確示範');
 const scene=[p.title,label,positions.join(' '),locked?p.quiz[0]+' 未答':$('#note').textContent,
  locked?'':wrong?p.error:p.intro].join('｜');
 coachMap.clear();line(label,question);
 if($('#localOnly').checked||!coachEndpoint){
  line($('#localOnly').checked?'本機教材':'本機教材（AI 尚未連線）',fallback);explain(fallback);
  ask.value='';previous='';log.scrollTop=log.scrollHeight;return;
 }
 const reply=line('AI 教練','正在看這一球…');
 $('#send').disabled=true;ask.value='';
 try{
  const response=await log.requestCoach({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({question,scene:trial?(trial.scene+'｜'+scene).slice(0,850):scene,previous}),signal:AbortSignal.timeout(23000)});
  if(id!==conversation)return;
  if(response.status===429)throw new Error('limit');
  if(!response.ok)throw new Error();
  const {answer,followups}=await response.json();
  if(id!==conversation)return;
  if(!answer)throw new Error();
  reply.firstChild.textContent='AI 教練 · Cloudflare';
  reply.lastChild.textContent=answer;recommend.follow(answer,followups,question);explain(answer);
  previous=(label+' 問：'+question+' 答：'+answer).slice(0,700);
 }catch(e){
  if(id!==conversation)return;
  recommend.clear();reply.firstChild.textContent='本機教材提示（AI 暫時無法使用）';
  reply.lastChild.textContent=fallback;explain(fallback);
  previous='';
 }finally{
  if(id===conversation){$('#send').disabled=false;log.scrollTop=log.scrollHeight}
 }
};


log.requestCoach=options=>fetch(coachEndpoint,options);
 const coachMap=mountCoachMap($('svg'),log,()=>{
 const p=play(),blue=p===plays[0]?2:3;
 const players=p.paths.slice(0,-1).map((path,i)=>{
  const opp=i>=blue,id=opp?String(i-blue+1):'ABC'[i];
  return {id,opp,label:opp?'紅 '+id+' 號':'藍 '+id,match:new RegExp(opp?'(?:紅隊|紅)? *'+id+' *號|紅隊 *'+id:'(?<![A-Za-z])'+id+'(?![A-Za-z])'),
   at:t=>point(wrong&&p.bad[i]||path,t/2)};
 });
 return {w:600,h:340,defend:t=>p===plays[2]||(p===plays[3]&&t>=2),ball:t=>point(wrong&&p.bad[p.paths.length-1]||p.paths.at(-1),t/2),t:elapsed/1000,end:6,key:[unit,round,wrong,court,locked].join('/'),players,role:'A',blind:locked,playing:!!frame};
},pause);
const recommend=mountQuickQuestions(coachForm,pause);
lesson(0);

function localTip(q,p,hidden,isBad,at){
 if(hidden)return '先看持球者，再找誰能移動到沒人守的位置。防守時，看看通往左邊球門的路有沒有人擋。';
 if(/重播|慢動作|太快|看不清/.test(q))return '把速度改成 ½ 倍，再按歸零、播放。先只看一名球員的路線。';
 if(/誰.*(拿球|持球|有球)|球在哪/.test(q)){
  if(at%2000>0)return '看黑色小圓點（籃球場是橘色）。球可能還在傳球途中，拖曳時間軸到下一個整數偶數秒，看看誰接到球。';
  return '看球旁邊的字母或號碼。藍隊用字母，紅隊用數字。'+p.tips[Math.min(2,at/2000)];
 }
 if(isBad)return p.error+' 試著改成這樣：'+p.cue;
 if(/為什麼|怎麼|哪|誰|如何|原因|然後|接著|如果|可以|該|[ABC]|傳球|補位|防守|回防|空切|走位|隊友|追球|進攻|拉開/i.test(q)){
  const guide=[
   /B|接球的人/.test(q)?'B 先接球，等 A 繞過紅隊 1 號再回傳。太早傳，球可能被攔下。':'A 往畫面上方滑，是為了繞開紅隊 1 號。就像籃球傳球後切入，讓 B 有空間把球傳回來。',
   /B/.test(q)?'B 往右側球門靠近，準備接 C 的傳球。若也回頭找 A，門前就沒人接球了。':'C 往下拉開，讓 A 有兩個方向能傳。就像三個人站在三角形的三個角，對手比較難一次擋住兩條路。',
   /C|遠側/.test(q)?'C 要留意遠側的 3 號。只顧著看球，3 號就可能從另一邊溜到門前。':'A 已經去逼持球者了。B 留在 2 號和左邊球門之間，才能擋住門前接球的機會。',
   /A|施壓/.test(q)?'第 2 秒紅隊搶到球。A 離球近，先拖慢對方，讓隊友有時間回防。':'第 2 秒紅隊攔到球，進攻方向反過來了。C 先往左守中間，B 跟回去看住 2 號。'
  ];
  return guide[plays.indexOf(p)];
 }
 return '這題沒有對應的本機解說。'+p.faq[0]+' '+p.faq[1];
}

function beginnerQuestions(){
 const i=plays.indexOf(play()),step=Math.min(2,Math.floor(elapsed/2000));
 if(locked)return ['這題先看哪位球員？','怎麼看出空檔在哪？','能只給我一個提示嗎？'];
 const cues=[
 ['A 為什麼先傳給 B？','A 為什麼往上方繞？','B 該在什麼時候回傳？'],
 ['A 要怎麼找傳球路線？','C 為什麼往下拉開？','B 為什麼往門前靠？'],
 ['為什麼讓 A 先上前？','B 為什麼要跟著 2 號退？','C 為什麼要注意 3 號？'],
 ['A 傳球前要先看誰？','失去球權後 A 為什麼還要靠近球？','C 為什麼先回到中間？']
 ];
 return [wrong?['A 傳完就停會怎樣？','B 和 C 擠在一起有什麼問題？','B 跟著搶球會漏掉誰？','B 和 C 沒回防會怎樣？'][i]:cues[i][step],
  [court?'籃球空切和冰球走位哪裡相似？':'B 怎麼知道 A 準備好接球了？','C 和 A 要隔多遠？','C 怎麼兼顧球和遠側對手？','B 轉身回防要先看誰？'][i],
  wrong?'這一秒最先要改哪個動作？':'這段走位能用籃球來解釋嗎？'];
}
