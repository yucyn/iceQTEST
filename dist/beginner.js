'use strict';
const $ = s => document.querySelector(s);
const originalDetails=$('details');
const units = ['籃球與冰球','三角形進攻','防守補位','攻守轉換','停格判讀'];
// Four snapshots per play, two seconds apart. Last track is the ball or puck.
const plays=globalThis.iceIntroPlays;
let unit=0,round=0,wrong=false,court=false,trails=true,locked=false;
let elapsed=0,frame=0,last=0;
const baseIndex=p=>p.base??plays.indexOf(p);
const play=()=>unit===4?globalThis.iceReadClips[round]:plays[unit];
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
 if(unit===4&&!locked){
  const [a,b]=[[0,2],[1,4],[0,1]][round];
  out+='<line x1="'+pos[a][0]+'" y1="'+pos[a][1]+'" x2="'+pos[b][0]+'" y2="'+pos[b][1]+'" stroke="'+(wrong?'#ba3929':'#00856c')+'" stroke-width="4" stroke-dasharray="6 4"/>';
 }
 if(unit===1||unit===4&&!locked&&round===0)out+='<polygon points="'+pos.slice(0,3).join(' ')+'" fill="#138b8b15" stroke="#268982" stroke-dasharray="6 6" stroke-width="2"/>';
 if(trails)paths.forEach((path,i)=>{
  const pts=[0,1,2].filter(n=>n<t).map(n=>point(path,n)).concat([pos[i]]);
  out+='<polyline points="'+pts.join(' ')+'" stroke="'+(i===paths.length-1?'#151f27':i<(baseIndex(p)===0?2:3)?'#488ed4':'#d47c72')+'" stroke-width="3" stroke-dasharray="6 5" fill="none"/>';
 });
 out+='<g class="beginnerTokens">';
 pos.forEach(([x,y],i)=>{
  const blue=baseIndex(p)===0?2:3;
  out+='<g transform="translate('+x+' '+y+')">'+(i===paths.length-1?
   '<circle r="'+(court?10:7)+'" fill="'+(court?'#f59522':'#111e27')+'" stroke="#16232a" stroke-width="2"/>':
   '<circle r="19" fill="'+(i<blue?'#1668ad':'#bd4245')+'" stroke="white" stroke-width="3"/><text y="7" text-anchor="middle" font-size="21" font-weight="bold" fill="white">'+(i<blue?'ABC'[i]:i-blue+1)+'</text>')+'</g>';
 });
 $('svg').innerHTML=out+'</g>';coachMap.sync();if(locked)coachMap.compare.reset();else coachMap.compare.sync();
 $('input').value=elapsed;
 $('#time').textContent=(elapsed/1000).toFixed(1)+' / 6 秒';
 $('#note').textContent=locked?(elapsed<2000?play().tips[0]:'畫面暫停。說說你看到了什麼，再選下一步。'):wrong?p.error:p.tips[Math.min(2,Math.floor(t))];
}
function pause(){
 cancelAnimationFrame(frame); frame=0; $('#play').textContent=elapsed>=6000?'重播':'播放';
}
function tick(now){
 elapsed=Math.min(locked?2000:6000,elapsed+(now-last)*Number($('select').value));
 last=now; draw();
 if(locked&&elapsed>=2000){pause();$('#choices').hidden=false;$('#prompt').textContent=play().quiz[0]}else if(elapsed>=6000)pause();else frame=requestAnimationFrame(tick);
}
function start(){
 pause(); if(elapsed>=6000)elapsed=0;
 last=performance.now(); $('#play').textContent='暫停';frame=requestAnimationFrame(tick);
}
function demo(isWrong,run=true){
 pause();elapsed=unit===4&&run&&!locked?2000:0;wrong=isWrong;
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
 import('./curriculum.js').then(({byCode,lessonCard})=>{
  if(unit!==n)return;let box=$('#selfStudy');if(!box){box=document.createElement('div');box.id='selfStudy';$('#note').after(box)}
  lessonCard(box,byCode.get('B'+(n+1)));
 });
 clearCoach();unit=n;round=r;court=false;locked=n===4;

 const p=play(), choices=$('#choices'),next=$('#next'), answer=$('#answer');
 [...$('nav').children].forEach((b,i)=>setPressed(b,i===unit));
 $('nav').children[n].scrollIntoView({block:'nearest',inline:'nearest'});
 choices.replaceChildren();answer.textContent='';
 $('#step').textContent=locked?'停格判讀　'+(r+1)+' / 3':'單元 0'+(unit+1)+'　／　教練口訣';
 $('h2').textContent=locked?'你會怎麼走？':p.title;
 $('#prompt').textContent=locked?p.quiz[0]:p.intro;
 originalDetails.open=false;originalDetails.hidden=next.hidden=locked;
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
    b.disabled=true;answer.textContent='看錯誤示範，再選一次。'+p.error;
    locked=false;demo(true);return;
   }

   locked=false;choices.replaceChildren();
   answer.textContent='看示範對照你的判斷。'+p.quiz[4]+(r===2?'　三段都看完了。換個防守位置，你還會這樣選嗎？':'');
   next.hidden=originalDetails.hidden=false;
   next.textContent=r===2?'再練一次 ↻':'下一題 →';
   next.onclick=()=>lesson(4,(r+1)%3);demo(false);
  });choices.append(b);
 });
 let quick=$('#freezeIntro');
 if(!quick){quick=document.createElement('a');quick.id='freezeIntro';quick.textContent='跟教練停格判讀 · 說出理由';quick.style.cssText='display:block;color:#00645f;padding:10px 0';$('#step').before(quick)}
 quick.href='./#freeze-B'+(n+1);
 choices.hidden=locked;
 if(locked)$('#prompt').textContent='先看兩秒，停格後猜下一步。';
 demo(false,locked);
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
const pauseForQuestion=()=>{if(!locked)pause()};
ask.onfocus=pauseForQuestion;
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
 pauseForQuestion();
 const trial=coachMap.compare.prepare(question);
 const explain=text=>trial?trial.replay():coachMap.show(text,question);
 const fallback=trial?.hint||localTip(question,play(),locked,wrong,elapsed);
 const id=conversation,p=play(),blue=baseIndex(p)===0?2:3;
 const positions=p.paths.map((path,i)=>{
  const name=i===p.paths.length-1?'球':i<blue?'藍'+'ABC'[i]:'紅'+(i-blue+1);
  return name+'在'+rinkSpot(...point(wrong&&p.bad[i]||path,elapsed/2000));
 });
 const label=(court?'籃球':'冰球')+' · '+(elapsed/1000).toFixed(1)+' 秒 · '+(locked?'預判':wrong?'錯誤示範':'正確示範');
 const scene=[p.title,label,positions.join(' '),locked?p.quiz[0]+' 未答':$('#note').textContent,
  locked?'':wrong?p.error:p.intro].join('｜');
 coachMap.clear();line(label,question);
 if($('#localOnly').checked||!coachEndpoint){
  const {lookup,cite}=await import('./evidence.js');const ref=lookup(question,scene);const value=ref.answer||fallback;const row=line('本機教材',value);cite(row,ref.sources,'本機教材，未即時連線。');if(!ref.unknown)explain(value);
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
  const {answer,followups,sources,basis,unknown}=await response.json();
  if(id!==conversation)return;
  if(!answer)throw new Error();
  reply.firstChild.textContent='AI 教練 · Cloudflare';
  reply.lastChild.textContent=answer;
   import('./evidence.js').then(({cite})=>cite(reply,sources,basis));
   if(unknown)recommend.clear();else{recommend.follow(answer,followups,question);if(!sources?.some(r=>r.label.startsWith('NHL')))explain(answer)}
  previous=(label+' 問：'+question+' 答：'+answer).slice(0,700);
 }catch(e){
  if(id!==conversation)return;
  recommend.clear();reply.firstChild.textContent='本機教材提示（AI 暫時無法使用）';
  reply.lastChild.textContent='暫時無法查證這一題，請查看本課說明。';
  previous='';
 }finally{
  if(id===conversation){$('#send').disabled=false;log.scrollTop=log.scrollHeight}
 }
};


log.requestCoach=options=>fetch(coachEndpoint,options);
 const coachMap=mountCoachMap($('svg'),log,()=>{
 const p=play(),blue=baseIndex(p)===0?2:3;
 const players=p.paths.slice(0,-1).map((path,i)=>{
  const opp=i>=blue,id=opp?String(i-blue+1):'ABC'[i];
  return {id,opp,label:opp?'紅 '+id+' 號':'藍 '+id,match:new RegExp(opp?'(?:紅隊|紅)? *'+id+' *號|紅隊 *'+id:'(?<![A-Za-z])'+id+'(?![A-Za-z])'),
   at:t=>point(wrong&&p.bad[i]||path,t/2)};
 });
 return {w:600,h:340,defend:t=>baseIndex(p)===2||(p===plays[3]&&t>=2),ball:t=>point(wrong&&p.bad[p.paths.length-1]||p.paths.at(-1),t/2),t:elapsed/1000,end:6,key:[unit,round,wrong,court,locked].join('/'),players,role:'A',blind:locked,playing:!!frame};
},pauseForQuestion);
const recommend=mountQuickQuestions(coachForm,pauseForQuestion);
lesson(/^#unit-[1-5]$/.test(location.hash)?Number(location.hash.at(-1))-1:0);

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
  return guide[baseIndex(p)];
 }
 return '這題沒有對應的本機解說。'+p.faq[0]+' '+p.faq[1];
}

function beginnerQuestions(){
 const i=baseIndex(play()),step=Math.min(2,Math.floor(elapsed/2000));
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
