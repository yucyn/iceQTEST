function mountComparison(log,read,pause,main){
 const root=document.createElement('div');
 root.className='compareRink';
 log.after(root);
 root.innerHTML=`<button type="button" class="tryRoute">如果這樣走會怎樣？　試畫走位</button>
 <div class="compareBody" hidden>
 <div class="compareRow"><strong>走位對照</strong><button type="button" class="dismiss">關閉</button></div>
 <div class="compareRow"><button type="button" class="chain" aria-pressed="true">連鎖反應</button><button type="button" class="solo" aria-pressed="false">只改一人</button></div>
 <div class="compareRow"><label>球員 <select aria-label="對照球員"></select></label><b class="clock"></b></div>
 <div class="compareRow"><b style="color:#005f68">━━ 原本走位</b><b style="color:#ae391d">┅┅ 假設走位</b></div>
 <div class="compareRow"><select aria-label="持球者選擇" class="action"><option value="auto">自動判斷</option><option value="pass">優先傳球</option><option value="shot">嘗試射門</option></select><select class="aim" aria-label="射門方向"><option value="auto">自動瞄準</option><option>上角</option><option>正中</option><option>下角</option></select></div>
 <svg viewBox="0 0 600 340" role="img" aria-label="點選冰場改變橘色路線的目的地"></svg>
 <div class="compareRow"><button type="button" class="replay">播放</button><button type="button" class="slow">慢放</button><button type="button" class="stay">留在原地</button></div>
 <div class="eventList"></div><small class="keyLegend">空心球是原走位，黑球是假設走位。點事件可暫停查看。藍圈是隊友接應空間，紅圈是對手空檔。細線連到原站位。</small>
 <button type="button" class="keyFrame">看關鍵畫面</button>
 <p class="insight"></p><div class="reaction"></div><small>點冰場改終點。球權由距離與接觸時間判定，傳球看路線，射門看角度、壓迫與封堵。守門員只守門中央。兩種結果均為教學模擬。</small>
 <button type="button" class="sendRoute">問教練這條路線</button></div>`;
 const find=s=>root.querySelector(s),body=find('.compareBody'),svg=find('svg'),role=find('select'),go=find('.replay');
 const form=log.closest('form'),input=form.querySelector('textarea'),send=form.querySelector('[type=submit],#send');
 const overlay=document.createElementNS('http://www.w3.org/2000/svg','g');
 overlay.setAttribute('pointer-events','none');
 overlay.setAttribute('aria-hidden','true');
 let simulation,chain=true,baseline,scenario;
 let savedView;
 let model,player,start,end,target,origin,kind,progress=0,speed=1,raf=0,last,manual=false,context='',result='';
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const at=(p,t)=>{const [x,y]=p.at(t);return [x*600/model.w,y*340/model.h]};
 const ball=t=>at({at:model.ball},t);
 const spot=p=>rinkSpot(...p);
 function stop(){cancelAnimationFrame(raf);raf=0;go.textContent=progress>=1?'重播':'播放'}
 function close(){stop();
  if(savedView&&main.getAttribute('viewBox')==='0 0 1000 600')main.setAttribute('viewBox',savedView);
  savedView=null;overlay.remove();main.classList.remove("comparing");body.hidden=true;model=null;manual=false}
 function sync(){
  if(!model&&!root.hidden)return;
  const f=read();root.hidden=f.blind;
  if(model&&model.w===1000&&main.getAttribute('viewBox')!=='0 0 1000 600'){savedView=null;close();return}
  if(model&&(model.key!==f.key||Math.abs(f.t-model.t)>.01||f.playing))close();else if(model&&!overlay.isConnected)paint();
 }
 function reset(){
  close();root.hidden=read().blind;
 }
 const lerp=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
 const original=u=>at(player,start+(end-start)*u);
 const alternate=u=>lerp(origin,target,u*u*(3-2*u));
 let base;
 function paint(){
  const time=start+(end-start)*progress;
  function token([x,y],label,color,r=15){
   return '<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="'+color+'" stroke="white" stroke-width="3"/><text fill="white" text-anchor="middle" font-size="17" font-weight="700" y="6">'+label+'</text></g>';
  }
  let out=base+'<path d="M56 157v26M544 157v26" stroke="#525b70" stroke-width="9" stroke-linecap="round"/>';
  const frame=simulation.frame(progress);
  for(const [event,color] of [[frame.space,'#0073d9'],[frame.danger,'#ca2745']]){
   if(!event||event.p.opp&&model.hideOpp)continue;
   out+='<circle cx="'+event.pt[0]+'" cy="'+event.pt[1]+'" r="39" fill="'+color+'" fill-opacity=".15" stroke="'+color+'" stroke-width="3"/>';
  }
  for(const p of model.players){
   if(p===player||p.opp&&model.hideOpp)continue;
   const pos=frame.after[p.id],old=frame.before[p.id];
   if(distance(pos,old)<9)continue;
   const color=p.opp?'#b32446':'#1768bc';
   out+='<circle cx="'+old[0]+'" cy="'+old[1]+'" r="12" fill="none" stroke="'+color+'" stroke-dasharray="4 3" stroke-width="2"/><polyline points="'+old+' '+pos+'" stroke="'+color+'" stroke-width="3"/>';
  }
  for(const p of model.players){
   if(p===player||p.opp&&model.hideOpp)continue;
   out+=token(frame.after[p.id],p.id.replace(/^O/,''),p.opp?'#a33254':'#326598');
  }
  const a=original(progress),b=alternate(progress);
  const overlap=model.players.some(p=>p!==player&&!(p.opp&&model.hideOpp)&&distance(frame.after[p.id],a)<34);
  out+=overlap?'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="23" stroke="#006974" stroke-width="4" fill="none"/>':token(a,player.id,'#006974',20);
  out+=distance(a,b)<22?'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="24" stroke="#c64c19" stroke-width="5" fill="none" stroke-dasharray="7 4"/>':token(b,player.id,'#c64c19',20);
  const i=Math.round(progress*(scenario.path.length-1));
  for(const run of [baseline,scenario]){
   const alt=run===scenario,color=alt?'#161a27':'#00717a';
   let [x,y]=run.path[i];
   if(model.players.some(p=>distance(frame[alt?'after':'before'][p.id],[x,y])<5)){x+=x>550?-15:15;y+=y>300?-12:12}
   const tail=run.path.slice(Math.max(0,i-9),i+1);
   out+='<polyline points="'+tail.join(' ')+'" stroke="'+color+'" stroke-width="3" fill="none" opacity=".75"/>';
   out+='<circle cx="'+x+'" cy="'+y+'" r="'+(alt?7:10)+'" fill="'+(alt?color:'white')+'" stroke="'+(alt?'white':color)+'" stroke-width="2"/>';
  }
  for(const btn of root.querySelectorAll('[data-tick]'))btn.classList.toggle('reached',Number(btn.dataset.tick)<=i);
  svg.innerHTML=out;
  if(model.w===1000&&main.getAttribute('viewBox')!=='0 0 1000 600'){
   savedView=main.getAttribute('viewBox');main.setAttribute('viewBox','0 0 1000 600');
  }
  if(!overlay.isConnected){
   main.classList.add('comparing');main.append(overlay);
   overlay.setAttribute('transform','scale('+model.w/600+' '+model.h/340+')');
  }
  overlay.innerHTML=out.slice(base.indexOf('<polyline'))+
   '<rect x="180" y="5" width="240" height="29" rx="12" fill="white" opacity=".94"/><text x="204" y="26" fill="#005f68" font-size="18" font-weight="bold">━━ 原本</text><text x="310" y="26" fill="#ae391d" font-size="18" font-weight="bold">┅┅ 假設</text>';
  find('.clock').textContent=time.toFixed(1)+' / '+end.toFixed(1)+' 秒';
 }
 function tick(now){
  progress=Math.min(1,progress+Math.min(now-last,100)*speed/3200);last=now;paint();
  if(progress>=1)stop();else raf=requestAnimationFrame(tick);
 }
 function run(){
  stop();if(progress>=1)progress=0;last=performance.now();go.textContent='暫停';raf=requestAnimationFrame(tick);
 }
 function route(point,label,auto=true){
  stop();progress=0;kind=label;
  target=point.map((v,i)=>Math.max(26,Math.min(i?314:574,v)));
  if(target[1]<45||target[1]>295)target[0]=Math.max(55,Math.min(545,target[0]));
  if(label==='留在原地')target=origin;
  const path=Array.from({length:41},(_,i)=>original(i/40).join(',')).join(' ');
  base='<rect x="4" y="4" width="592" height="332" rx="56" fill="#f5fbff" stroke="#9dbcc6" stroke-width="6"/><path d="M200 8V332M400 8V332" stroke="#bbd6e9" stroke-width="5"/><path d="M300 8V332" stroke="#edbdb8" stroke-width="3"/><circle cx="300" cy="170" r="48" fill="none" stroke="#aacbdc" stroke-width="3"/><path d="M51 143H30V197H51ZM549 143H570V197H549Z" fill="white" stroke="#bf534f" stroke-width="4"/>'+
   '<polyline points="'+path+'" stroke="#00717a" stroke-width="7" fill="none"/><polyline points="'+origin+' '+target+'" stroke="#d04a19" stroke-width="6" stroke-dasharray="12 7" fill="none"/>'+
   '<circle cx="'+target[0]+'" cy="'+target[1]+'" r="23" stroke="#d04a19" stroke-width="3" fill="none"/>';
  simulation=simulateSupport({model,player,start,end,at,ball,original,alternate,enabled:chain});
  const config={frames:simulation.frames,players:model.players,start,end,initial:ball(start),reference:ball,action:find('.action').value,aim:find('.aim').value};
  baseline=simulatePossession({...config,branch:'before'});
  scenario=simulatePossession({...config,branch:'after'});
  find('.sendRoute').textContent='問教練最新模擬結果';
  const list=find('.eventList');list.replaceChildren();
  for(const run of [baseline,scenario]){
   const row=document.createElement('div'),title=document.createElement('b');
   title.textContent=run===baseline?'原走位':'假設走位';row.append(title);
   for(const event of run.events){
    const btn=document.createElement('button');btn.type='button';btn.dataset.tick=event.i;
    btn.textContent=event.t+' 秒 '+event.text;
    btn.onclick=()=>{stop();progress=event.i/(run.path.length-1);paint();stop()};
    row.append(btn);
   }
   list.append(row);
  }
  const finish=original(1),puck=scenario.path.at(-1);
  const near=distance(target,puck)-distance(finish,baseline.path.at(-1));
  const teammates=model.players.filter(p=>!p.opp&&p!==player);
  const crowded=teammates.find(p=>distance(simulation.frame(1).after[p.id],target)<54&&distance(at(p,end),finish)>65);
  const diff=distance(finish,target);
  const direction=Math.abs(target[0]-finish[0])>Math.abs(target[1]-finish[1])?(target[0]>finish[0]?'右':'左'):(target[1]>finish[1]?'下':'上');
  result=diff<16?'兩條路線的終點接近。試著改點另一個空檔。':
   '結束時比原本更靠畫面'+direction+'方，'+(near<-18?'離球更近。':near>18?'離球更遠。':'離球的距離差不多。')+
   (crowded?'也更靠近'+crowded.label+'，留意兩人是否擠在一起。':'');
  context=player.label+'從'+spot(origin)+'出發，原本到'+spot(finish)+'，假設改成'+kind+'（'+spot(target)+'）。'+result;
  context+='持球選擇：'+find('.action').selectedOptions[0].textContent+'。瞄準：'+find('.aim').selectedOptions[0].textContent+'。原走位模擬：'+baseline.summary+'。假設走位模擬：'+scenario.summary+'。';
  context+=(chain?'連鎖反應模擬。':'只改一人。')+simulation.explain;
  find('.reaction').textContent=simulation.explain;
  find('.insight').textContent=player.label+' · '+kind+'。'+result;
  paint();if(auto)run();
 }
 function choose(question){
  player=model.players.find(p=>p.id===role.value);
  origin=original(0);
  const [x,y]=origin;
  if(/原地|不動|不跑|不滑|停住/.test(question))return route(origin,'留在原地');
  if(/不追|不搶/.test(question))return route(origin,'留在原地');
  if(/追球|搶球|跟球|靠近球|撲向球/.test(question))return route(ball(start),'滑向起點時的球');
  if(/門前|球門/.test(question)&&!/離開|不守/.test(question))return route([/右|對方|進攻/.test(question)?490:110,170],'往門前');
  if(/中間|中路|中央/.test(question))return route([x+(x>300?-80:80),170],'往中路');
  const d=question.match(/(?:往|向|走|滑到|去)(?:畫面)?(左上|左下|右上|右下|左|右|上|下|前|後)/)?.[1];
  if(d)return route([x+(/右|前/.test(d)?130:/左|後/.test(d)?-130:0),y+(d.includes('上')?-105:d.includes('下')?105:0)],'往'+d+'滑');
  const finish=original(1);
  route([x+(x>300?-50:50),finish[1]>170?85:255],'範例：改走另一側');
 }
 function open(question){
  pause();model=read();
  find('.aim').value=question.match(/上角|正中|下角/)?.[0]||'auto';
  find('.action').value=/射門|射球/.test(question)?'shot':/傳球|改傳/.test(question)?'pass':'auto';if(model.blind){close();return}
  start=Math.min(model.t,Math.max(0,model.end-1.5));end=Math.min(model.end,start+3);
  const own=model.players.filter(p=>!p.opp);
  role.replaceChildren(...own.map(p=>new Option(p.label,p.id)));
  role.value=(own.find(p=>p.match.test(question))||own.find(p=>p.id===model.role)||own[0]).id;
  body.hidden=false;choose(question);
 }
 function prepare(question){
  if(read().blind)return null;
  const follow=model&&/空檔|風險|補位|連鎖|反應|隊友|對手|接應|射門|射偏|進球|搶斷|傳球|改傳|撲救/.test(question)&&!/如果|改走|假設|假如/.test(question);
  if(!(model&&(follow||manual||/這樣|這條|這個走法/.test(question)))&&!/如果|假如|假設|改走|改成|這樣走|換條路|試走|模擬射門|模擬傳球|模擬搶斷/.test(question)){close();return null}
  if(!model||(!follow&&!manual&&!/這樣|這條|這個走法/.test(question)))open(question);
  manual=false;
  const active=model,info=context;find('.sendRoute').textContent='再問教練這個結果';
  return {scene:'走位對照 '+start.toFixed(1)+'至'+end.toFixed(1)+'秒。'+info+'優先比較兩組球權和出手事件，若結果相同也要說明。依實際事件解釋搶斷、改傳或射門原因與風險。不要加上未發生的事件。以假設語氣說明，沒有對手就不要假造。',hint:info,
   replay(){if(model===active&&context===info){progress=0;run()}}};
 }
 function mode(value){
  chain=value;manual=true;
  find('.chain').setAttribute('aria-pressed',String(chain));
  find('.solo').setAttribute('aria-pressed',String(!chain));
  route(target,kind);
 }
 for(const selector of ['.action','.aim'])find(selector).onchange=()=>{manual=true;route(target,kind)};
 find('.chain').onclick=()=>mode(true);
 find('.solo').onclick=()=>mode(false);
 find('.keyFrame').onclick=()=>{stop();progress=simulation.key;paint();stop()};
 find('.tryRoute').onclick=()=>{open('');manual=true;body.scrollIntoView({block:'nearest'})};
 find('.dismiss').onclick=close;
 role.onchange=()=>{choose('');manual=true};
 find('.stay').onclick=()=>{route(origin,'留在原地');manual=true};
 go.onclick=()=>raf?stop():run();
 find('.slow').onclick=e=>{speed=speed===1?.5:1;e.currentTarget.textContent=speed===1?'慢放':'正常速度';if(!raf)run()};
 svg.onclick=e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  route([pt.x,pt.y],'自選終點');manual=true;
 };
 find('.sendRoute').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='如果'+player.label+'這樣走，球權和出手機會跟原本有什麼不同？為什麼？';form.requestSubmit();input.value=draft;
 };
 return {prepare,reset,sync};
}
