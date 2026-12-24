function mountComparison(log,read,pause,main){
 const root=document.createElement('div');
 root.className='compareRink';
 log.after(root);
 root.innerHTML=`<button type="button" class="tryRoute">如果這樣走會怎樣？　試畫走位</button>
 <details class="studentPanel" style="margin:10px 0;padding:12px;border-radius:12px;background:#eff7fc;color:#163852;overflow-wrap:anywhere">
 <summary style="cursor:pointer;font-weight:bold">學員登入與雲端同步</summary>
 <div class="guestBox">
 <p>用私人登入碼跨裝置同步 10 球成績與訓練計畫。沒有帳號也能在本機練習。</p>
 <label>私人登入碼<input class="studentCode" type="password" autocomplete="off" spellcheck="false" maxlength="64" style="box-sizing:border-box;width:100%;padding:10px;font-size:16px" placeholder="貼上另一台裝置的登入碼"></label>
 <button type="button" class="studentLogin">登入</button> <button type="button" class="studentJoin">建立學員帳號</button>
 </div>
 <div class="memberBox" hidden>
 <strong class="studentID"></strong>
 <div class="codeBox" hidden><p>請保存到密碼管理員。知道此碼即可讀寫成績，請勿分享。遺失後無法找回。</p>
 <code class="newCode" style="word-break:break-all;user-select:all"></code><br>
 <button type="button" class="copyCode">複製登入碼</button> <button type="button" class="hideCode">已保存，隱藏</button></div>
 <div><button type="button" class="syncNow">立即同步</button> <button type="button" class="revealCode">查看登入碼</button> <button type="button" class="studentLogout">登出</button></div>
 <details class="importBox"><summary>匯入本機訪客成績</summary><p class="importInfo"></p><button type="button" class="importTen">確認匯入此帳號</button></details>
 <small>重新整理或關閉頁面後需重新登入。共用裝置請先登出。</small>
 </div>
 <button type="button" class="studentHistory">查看歷次成績與趨勢</button><div class="syncMsg" role="status" style="margin-top:8px"></div></details>
 <div class="compareBody" hidden>
 <div class="compareRow"><strong>走位對照</strong><button type="button" class="dismiss">關閉</button></div>
 <div class="compareRow"><button type="button" class="chain" aria-pressed="true">連鎖反應</button><button type="button" class="solo" aria-pressed="false">只改一人</button></div>
 <div class="compareRow"><label>球員 <select aria-label="對照球員"></select></label><b class="clock"></b></div>
 <div class="compareRow"><b style="color:#005f68">━━ 原本走位</b><b style="color:#ae391d">┅┅ 假設走位</b></div>
 <div class="compareRow"><select aria-label="持球者選擇" class="action"><option value="auto">自動判斷</option><option value="pass">優先傳球</option><option value="shot">嘗試射門</option></select><select class="aim" aria-label="射門方向"><option value="auto">自動瞄準</option><option value="上角">畫面上側</option><option>正中</option><option value="下角">畫面下側</option></select></div>
 <div class="compareRow"><label>射門高度 <select class="loft"><option>貼冰</option><option>低球</option><option>半高球</option><option>高球</option></select></label><button type="button" class="switchHeight">比較高低球</button></div>
 <div class="compareRow"><label>反彈 <select class="bounce"><option>自動</option><option>往上側</option><option>正前方</option><option>往下側</option></select></label><button type="button" class="drill">練習補射</button></div>
 <small>自動模式下，手套和胸甲會收住球。指定方向只在撲救成功後生效。練習補射會改用正中低球。</small>
 <div class="compareRow"><label>守方得球後 <select class="outlet"><option value="自動">自動選線</option><option>沿邊</option><option>中路</option><option>解圍</option></select></label><button type="button" class="rushDrill">練習反攻</button><button type="button" class="battleDrill">練習門前混戰</button><button type="button" class="drawDrill">練習防守區爭球</button><button type="button" class="duelOpen">挑戰 AI 中鋒</button></div>
 <div class="duelPanel" hidden style="background:#eff7fc;padding:10px;border-radius:14px">
 <div class="compareRow"><strong>你是攻方中鋒</strong><label>AI 難度 <select class="duelLevel"><option>入門</option><option selected>標準</option><option>進階</option></select></label><button type="button" class="duelClose">離開對戰</button></div>
 <strong class="tenProgress" hidden aria-live="polite"></strong>
 <div class="duelIce"></div>
 <div class="duelCue" role="status" style="padding:10px;text-align:center;color:white;font-weight:bold;border-radius:8px"></div>
 <div style="display:flex;gap:8px;margin:10px 0"><button type="button" style="flex:1;min-height:60px;touch-action:manipulation" data-pull="往身後">往身後</button><button type="button" style="flex:1;min-height:60px;touch-action:manipulation" data-pull="往邊線">往邊線</button></div>
 <button type="button" class="tenStart">連續 10 球挑戰</button>
 <div class="tenControls" hidden><button type="button" class="tenPause">暫停</button> <button type="button" class="tenEnd">結束本輪</button></div>
 <button type="button" class="duelStart">開始對戰</button> <small>看到綠色「落球」就點方向下桿。限時 1.6 秒。</small>
 <button type="button" class="lastTen" hidden>歷次成績與趨勢</button>
 <div class="tenReport" hidden style="margin:12px 0;padding:12px;background:white;border-radius:12px;line-height:1.65;color:#163852">
 <label>歷次成績 <select class="tenPick" style="display:block;width:100%;min-width:0;max-width:100%"></select></label>
 <strong>10 球成績</strong> <small class="tenTitle"></small>
 <div class="tenSummary" style="white-space:pre-line;font-weight:600"></div>
 <small>提前和超時算敗，平均反應與方向勝率只計落球後有效出手。訪客成績保存在本機，登入後的新成績同步至學員帳號。</small>
 <div class="saveWarning"></div><p class="tenTip"></p><strong class="plotHeading"></strong><p class="tenDelta"></p>
 <div class="tenPlots"></div><small>橫軸為同難度輪次。缺少有效出手時留空。可從上方選取更早的紀錄。</small>
 <h4>AI 教練訓練計畫</h4><p class="tenAnalysis" style="white-space:pre-line" aria-live="polite"></p><div class="tenSchedule" style="white-space:pre-line;margin-bottom:10px"></div><button type="button" class="planTen">重新分析此輪</button>
 <details><summary>逐球紀錄</summary><div class="tenRows" style="white-space:pre-line;font-variant-numeric:tabular-nums"></div></details>
 </div>
 <div class="duelFeedback" hidden><p class="duelResult"></p><button type="button" class="duelReplay">重看這球</button> <button type="button" class="duelReview">請 AI 教練分析</button></div></div>
 <details class="ability"><summary>球員能力與球速</summary>
 <div class="compareRow"><label>設定球員 <select class="who"></select></label><select aria-label="球員能力" class="skill"><option>均衡</option><option>入門</option><option>精準</option><option>重砲</option><option>防守型</option></select></div>
 <small>入門球速較慢、偏差較大。精準型降低偏差，重砲型加快球速但容易偏，防守型更容易搶斷和封堵。</small>
 <div class="compareRow"><label>球速 <select class="pace"><option>一般</option><option>輕推</option><option>強射</option></select></label><label>門將 <select class="keeperLevel"><option>標準</option><option>入門</option><option>敏捷</option></select></label></div>
 <small>能力是本次演練的教學設定，兩邊門將共用同一等級。上、下指畫面方向。</small></details>
 <svg viewBox="0 0 600 340" role="img" aria-label="點選冰場改變橘色路線的目的地"></svg>
 <div class="compareRow"><small>白球＝原走位　黑球＝假設走位</small><button type="button" class="replay">播放</button><button type="button" class="slow">慢放</button><button type="button" class="stay">留在原地</button></div>
 <div class="secondPlay" hidden><strong>門前爭球</strong><div class="raceNote"></div><button type="button" class="raceReplay">慢播反彈</button> <button type="button" class="raceAsk">問教練怎麼補位</button></div>
 <div class="goalReview" hidden><div class="compareRow"><strong>門前特寫</strong><button type="button" class="saveReplay">慢播撲救</button></div><div class="compareRow"><button type="button" class="watchOld">原走位</button><button type="button" class="watchNew">假設走位</button></div><div class="compareRow"><strong>射手視角</strong><b class="altitude"></b></div><svg class="front" viewBox="0 0 400 216" role="img" aria-label="球門正面，左邊是擋板側，右邊是手套側"></svg><small>正面看球門，左邊是擋板、右邊是手套。橘線是冰球軌跡。</small><svg class="closeUp" role="img" aria-label="門前射門與守門員撲救特寫"></svg><div class="whySave"></div></div>
 <div class="breakout" hidden><strong>攻守轉換</strong><div class="compareRow"><label>進區後 <select class="numbers"><option>二打一</option><option>三打二</option><option>只練出區</option></select></label><label>守方 <select class="mark"><option>封傳球線</option><option>逼持球者</option></select></label><label>持球者 <select class="finish"><option>傳球</option><option>自己射門</option><option>等接應</option></select></label></div>
 <div class="compareRow"><label>後方守將 <select class="chase"><option>一般回追</option><option>全速回追</option><option>不回追</option></select></label></div>
 <div class="compareRow"><label>陣地戰 <select class="zone"><option>沿邊傳球</option><option>繞球門後方</option><option>弱側接應</option><option>門前掩護</option><option>拉高回傳</option></select></label><button type="button" class="zoneDrill">練習陣地戰</button></div>
 <div class="netControls" hidden><div class="compareRow"><label>門前球員 <select class="tipMode"><option>近身改向</option><option>遠角改向</option><option>只掩護</option><option>讓開視線</option></select></label><label>防守卡位 <select class="boxMode"><option>追球</option><option>守住內側</option></select></label></div>
 <div class="drawTools" hidden><strong>防守區爭球</strong>
 <div class="compareRow"><label>爭球點 <select class="drawDot"><option>上側</option><option>下側</option></select></label><label>壓球後 <select class="drawPlay"><option>能力對決</option><optgroup label="指定勝方練習"><option>守方沿邊出區</option><option>守方中路短傳</option><option>攻方回傳藍線</option><option>攻方側翼快射</option></optgroup><option>停在壓球</option></select></label></div>
 <div class="matchSettings"><small>先碰球不一定拿到球。調整雙方條件，再看誰先到落點。</small>
 <div class="matchTeam"><strong>攻方</strong><div class="compareRow"><label>中鋒 <select aria-label="攻方中鋒"><option>依球員能力</option><option>入門</option><option>均衡</option><option>熟練</option></select></label><label>下桿 <select aria-label="攻方下桿"><option>準時</option><option>偏早</option><option>偏晚</option></select></label><label>撥球 <select aria-label="攻方撥球"><option>往身後</option><option>往邊線</option></select></label><label>隊友反應 <select aria-label="攻方隊友反應"><option>一般</option><option>快</option><option>慢</option></select></label></div></div><div class="matchTeam"><strong>守方</strong><div class="compareRow"><label>中鋒 <select aria-label="守方中鋒"><option>依球員能力</option><option>入門</option><option>均衡</option><option>熟練</option></select></label><label>下桿 <select aria-label="守方下桿"><option>準時</option><option>偏早</option><option selected>偏晚</option></select></label><label>撥球 <select aria-label="守方撥球"><option>往身後</option><option>往邊線</option></select></label><label>隊友反應 <select aria-label="守方隊友反應"><option>一般</option><option>快</option><option>慢</option></select></label></div></div>
 <div class="drawCause"></div></div>
 <div class="drawActions"><button type="button" class="drawPause">看站位</button> <button type="button" class="drawReplay">重播爭球</button> <button type="button" class="drawAsk">問教練爭球技巧</button><div class="drawNote"></div></div></div>
 <div class="battleTools" hidden><div class="compareRow"><label>補射被擋後 <select class="battleMode"><option>自動</option><option>連續補射</option><option>防守解圍</option><option>門將壓球</option></select></label></div>
 <button type="button" class="battleReplay">慢放混戰</button> <button type="button" class="battleAsk">問教練怎麼解危</button></div>
 <button type="button" class="netReplay">慢放門前</button> <button type="button" class="netAsk">問教練門前技巧</button></div>
 <div class="zoneTools" hidden><button type="button" class="zoneReplay">重播陣地戰</button> <button type="button" class="zoneAsk">問教練怎麼拉開防守</button></div>
 <div class="oddTools" hidden><button type="button" class="oddReplay">重播進區</button> <button type="button" class="oddAsk">問教練怎麼選</button></div><div class="outletNote"></div><button type="button" class="rushReplay">重播出區</button> <button type="button" class="rushAsk">問教練怎麼傳</button></div>
 <div class="eventList"></div><small class="keyLegend">空心球是原走位，黑球是假設走位。點事件可暫停查看。藍圈是隊友接應空間，紅圈是對手空檔。細線連到原站位。</small>
 <button type="button" class="keyFrame">看關鍵畫面</button>
 <p class="insight"></p><div class="reaction"></div><small>點冰場改終點。球權由距離與接觸時間判定，傳球看路線，射門看角度、壓迫與封堵。冰球依拋物線飛行，門將依角度、球速和離冰高度選擇護具。兩種結果均為教學模擬。</small>
 <button type="button" class="sendRoute">問教練這條路線</button></div>`;
 const find=s=>root.querySelector(s),body=find('.compareBody'),svg=find('svg'),role=find('select'),go=find('.replay');
 const form=log.closest('form'),input=form.querySelector('textarea'),send=form.querySelector('[type=submit],#send');
 const overlay=document.createElementNS('http://www.w3.org/2000/svg','g');
 overlay.setAttribute('pointer-events','none');
 overlay.setAttribute('aria-hidden','true');
 let simulation,chain=true,baseline,scenario;
 let ticks=60,slowRace=false;
 let savedView,skills={},watchNew=true,slowShot=false;
 const selected=()=>watchNew?scenario:baseline;
 function configLoft(g){
  if(!g||g.status==='途中')return '';
  if(g.second)return '';
  const alt=g===scenario.shots.at(-1)?'after':'before';
  const other=simulatePossession({...currentConfig,branch:alt,loft:['貼冰','低球'].includes(g.loft)?'高球':'低球'}).shots[0];
  return other?' 同走位改打'+other.loft+'：'+(other.status==='封堵'?'先被球員擋下':other.status)+'。':'';
 }
 let currentConfig;
 function review(){
  const run=selected(),g=run.shots.at(-1);
  const race=run.scramble;
  const rush=run.breakout;
  find(".breakout").hidden=!rush;
  find('.drawTools').hidden=!rush?.net?.freeze;
  find('.drawActions').hidden=!rush?.draw;
  find('.matchSettings').hidden=!rush?.draw?.cause;
  find('.drawCause').textContent=rush?.draw?.cause||'';
  if(rush?.draw)find('.drawNote').textContent=run.events.filter(e=>e.i>=rush.draw.start).map(e=>e.text).join(' → ')+'。'+rush.draw.tip;
  find('.battleTools').hidden=!rush?.net?.battle;
  find('.netControls').hidden=!rush?.net;
  find('.zoneTools').hidden=!rush?.set;
  find('.oddTools').hidden=!rush?.entry;
  if(rush)find(".outletNote").textContent=(watchNew?"假設走位":"原走位")+" · "+run.events.filter(e=>e.i>=rush.start&&(!rush.draw||e.i<rush.draw.start)).map(e=>e.text).join(" → ")+"。"+rush.reason;
  find('.secondPlay').hidden=!race;
  if(race)find('.raceNote').textContent=(watchNew?'假設走位':'原走位')+' · '+run.events.filter(e=>e.i>=race.first&&(!rush||e.i<=rush.start)&&e.kind!=='save').map(e=>e.text).join(' → ');
  find('.goalReview').hidden=!g;
  if(!g)return;
  find('.watchOld').disabled=!baseline.shots.length;
  find('.watchNew').disabled=!scenario.shots.length;
  find('.watchNew').setAttribute('aria-pressed',String(watchNew));
  find('.watchOld').setAttribute('aria-pressed',String(!watchNew));
  const choice=configLoft(g);
  find('.whySave').textContent=shotExplanation(g)+choice;
  find('.saveReplay').textContent=g.status==='封堵'?'慢播封堵':'慢播射門';
 }
 function slowReplay(){
  const run=selected(),g=run.shots.at(-1);if(!g)return;
  stop();progress=Math.max(0,(g.first-3)/(run.path.length-1));slowShot=true;runAnimation();
 }
 function drawGoal(run,idx,zoom){
  const shot=run.shots.filter(g=>g.first<=idx).at(-1)||run.shots[0];
  let visual='';
  for(const sign of [1,-1]){
   const g=shot?.sign===sign&&!(idx>=run.breakout?.draw?.start&&shot.first<run.breakout.draw.start)?shot:{first:0,steps:1,seconds:0,delay:1,startY:170,side:0,move:0,stretch:0,x:sign>0?64:536,sign,fraction:1};
   visual+=drawKeeper(g,Math.min(idx,g.last??idx));
  }
  if(zoom&&shot){
   const between=run.scramble&&idx>run.scramble.first&&(!shot.second||idx<shot.first||run.breakout?.net?.bounce!=null&&idx>run.breakout.net.bounce&&shot.saved&&idx>shot.last);
   find('.front').hidden=!!between;
   find('.front').style.display=between?'none':'block';
   const front=frontView(shot,idx);
   find('.front').innerHTML=front.svg;
   find('.altitude').textContent=between?(run.breakout?.draw?.start<=idx?'防守區爭球':run.breakout?.net?.battle<=idx?'門前混戰':run.breakout&&idx>=run.breakout.start?'攻守轉換':'反彈後 · 門前爭球'):idx<shot.first?shot.loft+' · 準備出手':(idx<shot.last?'離冰 ':shot.status==='封堵'?'封堵時 ':shot.saved?'撲救時 ':'門線處 ')+front.height+' 公分';
   const view=find('.closeUp'),left=shot.sign>0;
   const from=Math.max(0,Math.min(run.path.length-1,Math.floor(idx))),a=run.path[from],b=run.path[Math.min(from+1,run.path.length-1)],pt=lerp(a,b,idx-from);
   const blocked=shot.status==='封堵';
   const cx=between?pt[0]:blocked?run.path[shot.last][0]:left?84:516,cy=between?pt[1]:blocked?run.path[shot.last][1]:170;
   view.setAttribute('viewBox',[cx-77,cy-40,154,80].join(' '));
 
   const net='<rect x="'+(left?30:549)+'" y="143" width="21" height="54" fill="#fff" stroke="#b93a48" stroke-width="2"/>';
   const [x,y]=run.path[shot.last>run.path.length-1?run.path.length-1:shot.last];
   const race=run.scramble;
   const people=between?model.players.filter(p=>!p.opp||!model.hideOpp).map(p=>{
    const [px,py]=race.spots[Math.min(from,race.spots.length-1)][p.id];
    return '<circle cx="'+px+'" cy="'+py+'" r="9" fill="'+(p.opp?'#a33254':'#326598')+'"/><text x="'+px+'" y="'+(py+3)+'" text-anchor="middle" font-size="8" fill="white">'+p.id.replace(/^O/,'')+'</text>';
   }).join(''):'';
   view.innerHTML=net+visual+people+(blocked?'<circle cx="'+x+'" cy="'+y+'" r="12" fill="none" stroke="#bd5135" stroke-dasharray="3 2"/>':'')+
   '<circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="3.6" stroke="white" stroke-width="1" fill="#102431"/>';
  }
  return visual;
 }
 let model,player,start,end,target,origin,kind,progress=0,speed=1,raf=0,last,manual=false,context='',result='';
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const at=(p,t)=>{const [x,y]=p.at(t);return [x*600/model.w,y*340/model.h]};
 const ball=t=>at({at:model.ball},t);
 const spot=p=>rinkSpot(...p);
 function stop(){slowRace=false;slowShot=false;cancelAnimationFrame(raf);raf=0;go.textContent=progress>=1?'重播':'播放'}
 function close(){leaveTen();cancelRound();panel.hidden=true;stop();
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
  const time=start+(end-start)*progress*ticks/60;
  function token([x,y],label,color,r=15){
   return '<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="'+color+'" stroke="white" stroke-width="3"/><text fill="white" text-anchor="middle" font-size="17" font-weight="700" y="6">'+label+'</text></g>';
  }
  let out=base+drawGoal(scenario,progress*(scenario.path.length-1),watchNew);if(!watchNew)drawGoal(baseline,progress*(baseline.path.length-1),true);
  const i=Math.round(progress*ticks),u=Math.min(1,i/60);
  const frame={...simulation.frame(u)};
  const focusRace=selected().scramble&&i>=selected().scramble.first;
  if(focusRace&&!watchNew)out=base+drawGoal(baseline,i,false);
  for(const run of [baseline,scenario]){
   const race=run.scramble;
   if(!race||i<race.first)continue;
   frame[run===baseline?'before':'after']=race.spots[Math.min(i,race.spots.length-1)];
   frame.space=frame.danger=null;
   if(run===selected()){
    const rush=run.breakout;
    if(rush&&i>=rush.start){
     const [px,py]=run.path[i],face=rush.draw;
     if(i>=face?.start){
      const [fx,fy]=face.dot;
      out+='<circle cx="'+fx+'" cy="'+fy+'" r="53" fill="none" stroke="#d89090" stroke-width="3"/><circle cx="'+fx+'" cy="'+fy+'" r="6" fill="#be3942"/>';
      if(i<=face.drop+3)out+='<text x="300" y="38" font-size="20" text-anchor="middle" fill="#164863">'+(i<face.drop?'停表後重新站位':'落球')+'</text>';
     }
     out+='<circle cx="'+px+'" cy="'+py+'" r="25" fill="#ffc34e42" stroke="#c28d18" stroke-width="3"/>';
     if(face?.sticks&&i>=face.drop-3&&i<face.control){
      for(const {id,frame:f} of face.sticks){
       if(i>f+3)continue;
       const start=race.spots[face.drop][id],end=lerp(start,face.dot,Math.max(.25,1-Math.abs(i-f)*.23));
       out+='<line x1="'+start[0]+'" y1="'+start[1]+'" x2="'+end[0]+'" y2="'+end[1]+'" stroke="#935121" stroke-width="6" stroke-linecap="round"/>';
      }
     }
     if(face?.dest&&i>=face.hit&&i<=face.control){
      out+='<circle cx="'+face.dest[0]+'" cy="'+face.dest[1]+'" r="21" stroke="#b85f00" stroke-width="3" stroke-dasharray="5 4" fill="#ffcd4838"/>';
     }
     const pass=rush.cross;
     if(pass&&i>=pass.first&&i<=pass.last)out+='<polyline points="'+pass.origin+' '+pass.target+'" stroke="#9053a6" stroke-width="5" stroke-dasharray="8 6" fill="none"/>';
     if(rush.dest&&i<=(rush.exit??rush.loss??ticks))out+='<polyline points="'+(rush.from||run.path[rush.start])+' '+rush.dest+'" stroke="#9053a6" stroke-width="5" stroke-dasharray="8 6" fill="none"/>';
     for(const id of i>=face?.start?model.players.map(p=>p.id):rush.roles||[]){
      const pts=race.spots.slice(Math.max(i-14,i>=face?.start?face.start:rush.start),i+1).map(row=>row[id]);
      if(pts.length>1)out+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+(model.players.find(p=>p.id===id).opp?'#b03052':'#1378b3')+'" stroke-width="4"/>';
     }
     continue;
    }
    const [x,y]=race.target;
    out+='<circle cx="'+x+'" cy="'+y+'" r="28" fill="#f8c04844" stroke="#996110" stroke-width="3" stroke-dasharray="6 4"/>';
    for(const id of race.roles){
     const pts=race.spots.slice(race.first,i+1).map(row=>row[id]);
     if(pts.length>1)out+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#7c428c" stroke-width="3" stroke-dasharray="4 4"/>';
    }
   }
  }
  for(const [event,color] of [[frame.space,'#0073d9'],[frame.danger,'#ca2745']]){
   if(!event||event.p.opp&&model.hideOpp)continue;
   out+='<circle cx="'+event.pt[0]+'" cy="'+event.pt[1]+'" r="39" fill="'+color+'" fill-opacity=".15" stroke="'+color+'" stroke-width="3"/>';
  }
  for(const p of model.players){
   if(p===player||p.opp&&model.hideOpp)continue;
   if(focusRace)continue;
   const pos=frame.after[p.id],old=frame.before[p.id];
   if(distance(pos,old)<9)continue;
   const color=p.opp?'#b32446':'#1768bc';
   out+='<circle cx="'+old[0]+'" cy="'+old[1]+'" r="12" fill="none" stroke="'+color+'" stroke-dasharray="4 3" stroke-width="2"/><polyline points="'+old+' '+pos+'" stroke="'+color+'" stroke-width="3"/>';
  }
  for(const p of model.players){
   if(p===player||p.opp&&model.hideOpp)continue;
   out+=token((focusRace&&!watchNew?frame.before:frame.after)[p.id],p.id.replace(/^O/,''),p.opp?'#a33254':'#326598');
  }
  const a=frame.before[player.id],b=frame.after[player.id];
  const overlap=model.players.some(p=>p!==player&&!(p.opp&&model.hideOpp)&&distance(frame.after[p.id],a)<34);
  if(focusRace)out+=token(watchNew?b:a,player.id,watchNew?'#c64c19':'#006974',19);
  else out+=overlap?'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="23" stroke="#006974" stroke-width="4" fill="none"/>':token(a,player.id,'#006974',20);
  if(!focusRace)out+=distance(a,b)<22?'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="24" stroke="#c64c19" stroke-width="5" fill="none" stroke-dasharray="7 4"/>':token(b,player.id,'#c64c19',20);

  for(const run of [baseline,scenario]){
   if(focusRace&&run!==selected())continue;
   const alt=run===scenario,color=alt?'#161a27':'#00717a';
   let [x,y]=run.path[i];
   const net=run.breakout?.net;
   if(net&&focusRace&&i>=net.start-5){
    if(i>=net.freeze&&!(i>=run.breakout.draw?.start)){
     const [hx,hy]=net.hand;
     const t=Math.min(1,(i-net.freeze+1)/3);
     out+='<line x1="'+hx+'" y1="'+hy+'" x2="'+x+'" y2="'+y+'" stroke="#284a6b" stroke-width="7"/><circle cx="'+(hx+(x-hx)*t)+'" cy="'+(hy+(y-hy)*t)+'" r="12" fill="#f9fbff" stroke="#284a6b" stroke-width="4"/>';
    }
    if(net.blade&&i<=net.contact+1){
     const stick=frame[alt?'after':'before'][net.id];
     out+='<polyline points="'+stick+' '+net.blade+'" stroke="#ffbc29" stroke-width="6" stroke-linecap="round"/>';
    }
    if(i>=net.start&&i<=(net.bounce??ticks))out+='<text x="300" y="38" text-anchor="middle" font-size="19" font-weight="bold" fill="#833910">'+(net.screen?'門將視線受阻':'門將看清出手')+'</text>';
   }
   const touch=run.events.filter(e=>e.i<=i).at(-1);
   const caption=({drawWin:'撥球',drawTake:'接球',drawMove:'拉開接應',drawShot:'低射',drawPass:'出區傳球',drawExit:'控球出區',scrum:'搶落點',repeat:'再補射',boxout:'內側卡位',relief:'沿邊解圍',freeze:'壓球停表',tip:'球桿改向',netRace:'搶反彈球',putback:'補射',secure:'守方控球',shape:'拉開接應',shift:'防守補位',wrap:'繞門後',screen:'門前掩護',control:'控球',block:'封堵',receive:'接球',save:'撲救',deflect:'改向',intercept:'攔截',steal:'搶斷',protect:'沿邊護球',cycle:'回傳',resetShot:'找射門線',keep:'保有球權',pursue:'回追',finish:'射門',rushSave:'撲救',rushGoal:'進球',blocked:'封堵'})[touch?.kind];
   if(run===selected()&&caption&&i-touch.i<13){
    const lx=Math.min(544,Math.max(56,x)),ly=y<54?y+44:y-32;
    out+='<rect x="'+(lx-51)+'" y="'+(ly-19)+'" width="102" height="28" rx="8" fill="#103e53"/><text x="'+lx+'" y="'+(ly+2)+'" text-anchor="middle" font-size="19" fill="white">'+caption+'</text>';
   }
   const carrier=model.players.find(p=>distance(frame[alt?'after':'before'][p.id],[x,y])<19);
   if(carrier&&(!net||i<net.start)){
    const gap=distance(frame[alt?'after':'before'][carrier.id],[x,y]);
    y=Math.min(334,y+19-gap);
   }
      const face=run.breakout?.draw;
   if(i>=net?.freeze+2&&!(i>=face?.drop))continue;
   const tail=run.path.slice(Math.max(i>=face?.start?face.start:0,i-9),i+1);if(carrier&&!net)tail.length=0;
   if(tail.length)out+='<polyline points="'+tail.join(' ')+'" stroke="'+color+'" stroke-width="3" fill="none" opacity=".75"/>';
   out+='<circle cx="'+x+'" cy="'+y+'" r="'+(alt?7:10)+'" fill="'+(alt?color:'white')+'" stroke="'+(alt?'white':color)+'" stroke-width="2"/>';
  }
  if(focusRace&&selected().breakout&&i>=selected().breakout.start){
   out=base.slice(0,base.indexOf('<polyline'))+out.slice(base.length);
  }
  for(const btn of root.querySelectorAll('[data-tick]'))btn.classList.toggle('reached',Number(btn.dataset.tick)<=i);
  svg.innerHTML=out;if(!panel.hidden)mirror.innerHTML=out;
  if(model.w===1000&&main.getAttribute('viewBox')!=='0 0 1000 600'){
   savedView=main.getAttribute('viewBox');main.setAttribute('viewBox','0 0 1000 600');
  }
  if(!overlay.isConnected){
   main.classList.add('comparing');main.append(overlay);
   overlay.setAttribute('transform','scale('+model.w/600+' '+model.h/340+')');
  }
  overlay.innerHTML=out.slice(base.indexOf('<polyline'))+
   '<rect x="180" y="5" width="240" height="29" rx="12" fill="white" opacity=".94"/><text x="204" y="26" fill="#005f68" font-size="18" font-weight="bold">━━ 原本</text><text x="310" y="26" fill="#ae391d" font-size="18" font-weight="bold">┅┅ 假設</text>';
  find('.clock').textContent=time.toFixed(1)+' / '+(start+(end-start)*ticks/60).toFixed(1)+' 秒';
 }
 function tick(now){
  progress=Math.min(1,progress+Math.max(0,Math.min(now-last,100))*(slowShot ? .17 : slowRace ? .42 : speed)*60/ticks/3200);last=now;paint();
  if(progress>=1||(slowShot&&!selected().breakout?.net&&progress*ticks>=selected().shots.at(-1).last+2))stop();else raf=requestAnimationFrame(tick);
 }
 function run(){slowRace=false;slowShot=false;runAnimation()}
 function runAnimation(){
  cancelAnimationFrame(raf);if(progress>=1)progress=0;last=performance.now();go.textContent='暫停';raf=requestAnimationFrame(tick);
 }
 function route(point,label,auto=true){
  cancelRound();if(!playingDuel){leaveTen();panel.hidden=true;}stop();progress=0;kind=label;
  target=point.map((v,i)=>Math.max(26,Math.min(i?314:574,v)));
  if(target[1]<45||target[1]>295)target[0]=Math.max(55,Math.min(545,target[0]));
  if(label==='留在原地')target=origin;
  const path=Array.from({length:41},(_,i)=>original(i/40).join(',')).join(' ');
  base='<rect x="4" y="4" width="592" height="332" rx="56" fill="#f5fbff" stroke="#9dbcc6" stroke-width="6"/><path d="M200 8V332M400 8V332" stroke="#bbd6e9" stroke-width="5"/><path d="M300 8V332" stroke="#edbdb8" stroke-width="3"/><circle cx="300" cy="170" r="48" fill="none" stroke="#aacbdc" stroke-width="3"/><path d="M51 143H30V197H51ZM549 143H570V197H549Z" fill="white" stroke="#bf534f" stroke-width="4"/>'+
   '<polyline points="'+path+'" stroke="#00717a" stroke-width="7" fill="none"/><polyline points="'+origin+' '+target+'" stroke="#d04a19" stroke-width="6" stroke-dasharray="12 7" fill="none"/>'+
   '<circle cx="'+target[0]+'" cy="'+target[1]+'" r="23" stroke="#d04a19" stroke-width="3" fill="none"/>';
  simulation=simulateSupport({model,player,start,end,at,ball,original,alternate,enabled:chain});
  const [attack,defense]=Array.from(root.querySelectorAll('.matchTeam'),row=>{
   const [level,time,dir,react]=Array.from(row.querySelectorAll('select'),el=>el.value);
   return {level,time,dir,react};
  });
  const drill=find('.numbers').value==='只練出區'?null:{duel:playingDuel,attack,defense,draw:find('.drawPlay').value,dot:find('.drawDot').value,battle:find('.battleMode').value,tip:find('.tipMode').value,box:find('.boxMode').value,zone:find('.zone').value,chase:find('.chase').value,size:find('.numbers').value,mark:find('.mark').value,play:find('.finish').value};
  const config={skills,drill,outlet:find('.outlet').value,rebound:find('.bounce').value,loft:find('.loft').value,pace:find('.pace').value,keeper:find('.keeperLevel').value,frames:simulation.frames,players:model.players,start,end,initial:ball(start),reference:ball,action:find('.action').value,aim:find('.aim').value};
  currentConfig=config;baseline=simulatePossession({...config,branch:'before'});
  scenario=simulatePossession({...config,branch:'after'});
  ticks=Math.max(60,scenario.path.length-1,baseline.path.length-1);
  for(const run of [baseline,scenario]){
   while(run.path.length<=ticks)run.path.push(run.path.at(-1));
  }
  watchNew=!!scenario.shots.length;review();
  find('.sendRoute').textContent='問教練最新模擬結果';
  const list=find('.eventList');list.replaceChildren();
  for(const run of [baseline,scenario]){
   const row=document.createElement('div'),title=document.createElement('b');
   title.textContent=run===baseline?'原走位':'假設走位';row.append(title);
   for(const event of run.events){
    const btn=document.createElement('button');btn.type='button';btn.dataset.tick=event.i;
    btn.textContent=event.t+' 秒 '+event.text;
    btn.onclick=()=>{stop();if(run.shots.length){watchNew=run===scenario;review()}progress=event.i/(run.path.length-1);paint();stop()};
    row.append(btn);
   }
   list.append(row);
  }
  const finish=scenario.scramble?scenario.scramble.spots.at(-1)[player.id]:original(1),puck=scenario.path.at(-1);
  const near=distance(target,puck)-distance(finish,baseline.path.at(-1));
  const teammates=model.players.filter(p=>!p.opp&&p!==player);
  const crowded=teammates.find(p=>distance(simulation.frame(1).after[p.id],target)<54&&distance(at(p,end),finish)>65);
  const diff=distance(finish,target);
  const direction=Math.abs(target[0]-finish[0])>Math.abs(target[1]-finish[1])?(target[0]>finish[0]?'右':'左'):(target[1]>finish[1]?'下':'上');
  result=diff<16?'兩條路線的終點接近。試著改點另一個空檔。':
   '結束時比原本更靠畫面'+direction+'方，'+(near<-18?'離球更近。':near>18?'離球更遠。':'離球的距離差不多。')+
   (crowded?'也更靠近'+crowded.label+'，留意兩人是否擠在一起。':'');
  if(scenario.scramble)result='第一次撲救後，觀察誰先到反彈區。';
  context=player.label+'從'+spot(origin)+'出發，原本到'+spot(finish)+'，假設改成'+kind+'（'+spot(target)+'）。'+result;
  if(!scenario.scramble&&!baseline.scramble)context+='門將分析【'+shotExplanation(scenario.shots.at(-1))+(scenario.shots.length?configLoft(scenario.shots.at(-1)):'')+'】原路線【'+shotExplanation(baseline.shots.at(-1))+'】';
  context+='說明焦點：'+(watchNew?'假設走位':'原走位')+'。反彈設定：'+find('.bounce').value+'。持球選擇：'+find('.action').selectedOptions[0].textContent+'。瞄準：'+find('.aim').selectedOptions[0].textContent+'。原走位模擬：'+baseline.summary+'。假設走位模擬：'+scenario.summary+'。';
  context+=(chain?'連鎖反應模擬。':'只改一人。')+simulation.explain;
  find('.reaction').textContent=scenario.scramble?'金色圈是預估反彈區，紫線是攻守球員的移動。':simulation.explain;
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
  find('.loft').value=question.match(/半高球|高球|低球|貼冰/)?.[0]||'貼冰';
  find('.aim').value=question.match(/上角|正中|下角/)?.[0]||'auto';
  find('.action').value=/射門|射球|高球|低球|貼冰/.test(question)?'shot':/傳球|改傳/.test(question)?'pass':'auto';if(model.blind){close();return}
  if(/反攻|快攻|出區|回防|補射|反彈|門前爭球/.test(question)){
   find('.action').value='shot';find('.aim').value='正中';find('.loft').value='低球';
  }
  start=Math.min(model.t,Math.max(0,model.end-1.5));end=Math.min(model.end,start+3);
  const own=model.players.filter(p=>!p.opp);
  role.replaceChildren(...own.map(p=>new Option(p.label,p.id)));
  role.value=(own.find(p=>p.match.test(question))||own.find(p=>p.id===model.role)||own[0]).id;
  skills={};find('.who').replaceChildren(...model.players.map(p=>new Option(p.label,p.id)));
  find('.who').value=role.value;find('.skill').value='均衡';
  body.hidden=false;choose(question);
 }
 function prepare(question){
  if(read().blind)return null;
  const loft=question.match(/半高球|高球|低球|貼冰/)?.[0];
  if(model&&loft&&/改|換|試/.test(question)&&!/高低球/.test(question)){find('.loft').value=loft;find('.action').value='shot';manual=true;route(target,kind)}
  const selectedBattle=()=>model&&selected().breakout?.net?.battle;
  const selection=question.match(/沿邊|中路|解圍|自動選線/)?.[0];
  if(selection&&!(model&&selected().breakout?.draw&&/爭球|出區|藍線/.test(question))&&!(selectedBattle()&&selection==='解圍'&&!question.includes('出區'))&&/改傳|改走|改用|選擇|換成|傳向|試試|如果.*傳/.test(question)){
   find('.outlet').value=selection==='自動選線'?'自動':selection;
   if(model&&selected().breakout){manual=true;route(target,kind)}
  }
  const follow=model&&/成功|失敗|下桿|先碰|反應|能力|站位|落球|藍線|撥球|混戰|壓球|搶球|解危|卡位|改向|桿面|視線|門前|沿邊|弱側|繞球門|掩護|回追|陣地戰|護球|球權|二打一|三打二|進區|拖延|反攻|出區|回防|快攻|怎麼傳|反彈|爭球|補射|解圍|手套|護腿|擋板|離冰|高低球|半高球|高球|低球|高度|空檔|風險|補位|連鎖|反應|隊友|對手|接應|射門|射偏|進球|搶斷|傳球|改傳|撲救/.test(question)&&!/如果|改走|假設|假如/.test(question);
  if(!(model&&(follow||manual||/這樣|這條|這個走法/.test(question)))&&!/如果|假如|假設|改走|改成|這樣走|換條路|試走|模擬射門|模擬傳球|模擬搶斷|反攻|快攻|出區|回防|反彈|爭球|補射|高球|低球|貼冰/.test(question)){close();return null}
  if(!model||(!follow&&!manual&&!/這樣|這條|這個走法/.test(question)))open(question);
  manual=false;
  const active=model,info=context.replace(/說明焦點：[^。]+/, '說明焦點：'+(watchNew?'假設走位':'原走位'));find('.sendRoute').textContent='再問教練這個結果';
  if(selected().breakout){
   const br=selected().breakout;
   if(br.draw&&(/成功|失敗|能力|時機|下桿|反應|先碰|爭球|落球|撥球|站位|出區|藍線|側翼|球權|接應/.test(question)||progress*ticks>=br.draw.start&&!/混戰|補射|壓球/.test(question))){
    const drawText=(watchNew?'假設走位':'原走位')+'｜'+find('.drawNote').textContent+(br.draw.cause||'');
    return {scene:'攻守轉換｜'+drawText+'｜',hint:drawText,replay(){if(model===active&&selected().breakout===br)replayDraw()}};
   }
   const text=(watchNew?'假設走位':'原走位')+'｜'+selected().events.filter(e=>e.i>=(br.net?.battle?br.net.start:br.start)&&(!br.draw||e.i<br.draw.start)).map(e=>e.text).join('，')+'。'+br.reason;
   return {scene:'攻守轉換｜'+text+'｜',hint:text,replay(){if(model===active&&selected().breakout===br)br.net?.battle?replayBattle():br.net?replayNet():br.set?replayZone():br.entry?replayEntry():replayRush()}};
  }
  if(selected().scramble&&/反彈|補射|補位|爭球|解圍|球彈/.test(question)){
   const only=(watchNew?'假設走位':'原走位')+'｜'+selected().summary;
   return {scene:'門前爭球｜'+only+'｜',hint:only,replay(){if(model===active&&selected().scramble&&only.endsWith(selected().summary)){stop();progress=Math.max(0,(selected().scramble.first-4)/ticks);slowRace=true;runAnimation()}}};
  }
  return {scene:'走位對照 '+start.toFixed(1)+'至'+(start+(end-start)*ticks/60).toFixed(1)+'秒。'+info+'優先比較兩組球權和出手事件，若結果相同也要說明。依實際事件解釋搶斷、改傳或射門原因與風險。不要加上未發生的事件。以假設語氣說明，沒有對手就不要假造。',hint:info,
   replay(){if(model===active&&context.replace(/說明焦點：[^。]+/,'')===info.replace(/說明焦點：[^。]+/,'')){progress=0;run()}}};
 }
 function mode(value){
  chain=value;manual=true;
  find('.chain').setAttribute('aria-pressed',String(chain));
  find('.solo').setAttribute('aria-pressed',String(!chain));
  route(target,kind);
 }
 find('.who').onchange=()=>find('.skill').value=skills[find('.who').value]||'均衡';
 find('.skill').onchange=()=>{skills[find('.who').value]=find('.skill').value;manual=true;route(target,kind)};
 function replayRush(){
  stop();progress=Math.max(0,(selected().breakout.start-6)/ticks);runAnimation();
 }
 function replayEntry(){
  stop();progress=Math.max(0,(selected().breakout.entry-4)/ticks);slowRace=true;runAnimation();
 }
 let round=null,playingDuel=false;
 const panel=find('.duelPanel'),cue=find('.duelCue'),resultBox=find('.duelResult');
 const pads=Array.from(panel.querySelectorAll('[data-pull]'));
 const mirror=svg.cloneNode(false);
 mirror.removeAttribute('id');mirror.style.cssText='width:100%;height:auto;display:block;pointer-events:none';
 panel.querySelector('.duelIce').append(mirror);
 const key='courtIQ.faceoff.ten.v1';
 let series=null,nextBall=0,paused=false;
 const progressLine=find('.tenProgress'),report=find('.tenReport');
 const activeTen=()=>series&&series.rows.length<10;
 const valid=row=>row.dir&&row.ms>=0;
 function stats(rows){
  const timed=rows.filter(valid);
  const wins=group=>group.filter(row=>row.won).length;
  const rate=group=>group.length?wins(group)+'/'+group.length+'（'+Math.round(wins(group)*100/group.length)+'%）':'尚無有效出手';
  const back=timed.filter(row=>row.dir==='往身後'),wing=timed.filter(row=>row.dir==='往邊線');
  const mean=timed.length?Math.round(timed.reduce((s,r)=>s+r.ms,0)/timed.length)+' 毫秒':'尚無有效出手';
  const early=rows.filter(r=>r.dir&&r.ms<0).length,late=rows.filter(r=>!r.dir).length;
  const slower=timed.filter(r=>r.ms>r.aiMs).length;
  const text='爭球勝率 '+rate(rows)+' · 平均反應 '+mean+'\n往身後 '+rate(back)+'\n往邊線 '+rate(wing)+'\n提前 '+early+' 球 · 超時 '+late+' 球 · 比 AI 慢 '+slower+' 球';
  let tip='兩個方向交替練習，盡量維持穩定的下桿節奏。';
  if(early+late>=3)tip=early>=late?'先練穩定性。手指停在按鈕上方，看到綠色才按，下一輪把提前下桿降到一球以內。':'先選好方向再等落球。下一輪先用入門難度，目標是每球都在時限內出手。';
  else if(Math.min(back.length,wing.length)<2)tip='兩個方向的樣本不足。下一輪各試五球，再比較勝率。';
  else if(slower>timed.length/2)tip='這輪超過半數有效出手比 AI 慢。先看好接應位置，落球時只做點按動作。';
  else if(wins(back)*wing.length!==wins(wing)*back.length)tip='本輪'+(wins(back)*wing.length<wins(wing)*back.length?'往身後':'往邊線')+'的勝率較低。先練這個方向五球，觀察隊友有沒有先到橘圈。';
  const pct=g=>g.length?Math.round(wins(g)*100/g.length):null;
  return {text,tip,metrics:[timed.length?parseInt(mean,10):null,pct(rows),pct(back),pct(wing),back.length,wing.length,early,late]};
 }
 const prefix='courtIQ.faceoff.history.v2.';
 const records=new Map(),pending=new Set();
 let viewDate=0;
 let learner=null,cloudBusy=false,guestRows=[],epoch=0;
 const cloudPanel=find('.studentPanel'),status=find('.syncMsg'),secret=find('.studentCode');
 const cloudButtons=()=>cloudPanel.querySelectorAll('button');
 const failCloud=err=>{status.textContent=err.message==='401'?'登入碼不正確，請重新輸入。':err.message==='429'?'同步次數較多，請稍等一分鐘後再試。':'雲端連線失敗。'+(learner?'未同步紀錄會留在本機等待重試。':'請稍後重試。');cloudPanel.open=true};
 async function cloud(action,account,body={}){
  const headers={'Content-Type':'application/json'};
  if(account)headers.Authorization='Bearer '+account.code;
  const response=await log.requestCoach({method:'POST',headers,credentials:'omit',signal:AbortSignal.timeout(18000),body:JSON.stringify({student:action,...body})});
  if(!response.ok)throw Error(String(response.status));
  return response.json();
 }
 function switchHistory(){
  series=null;progressLine.hidden=true;find('.duelFeedback').hidden=true;
  epoch++;records.clear();pending.clear();viewDate=0;report.hidden=true;
  find('.tenPick').replaceChildren();find('.tenPlots').replaceChildren();
  for(const label of ['tenAnalysis','tenSummary','tenRows','tenTip','tenSchedule','tenDelta','tenTitle','plotHeading','saveWarning'])find('.'+label).textContent='';
  find('.guestBox').hidden=!!learner;find('.memberBox').hidden=!learner;
  find('.studentID').textContent=learner?'學員 '+learner.id.slice(0,8):'';
  cloudPanel.querySelector('summary').textContent=learner?'雲端同步 · '+learner.id.slice(0,8):'學員登入與雲端同步';
  find('.lastTen').hidden=true;find('.codeBox').hidden=true;find('.newCode').textContent='';secret.value='';
  if(!learner)loadHistory();
 }
 async function exclusive(task){
  if(cloudBusy)return;
  if(activeTen()||round){status.textContent='請先完成或結束目前挑戰。';return}
  cloudBusy=true;
  for(const b of cloudButtons())b.disabled=true;
  find('.tenStart').disabled=true;find('.duelStart').disabled=true;
  try{await task()}catch(err){failCloud(err)}
  finally{cloudBusy=false;for(const b of cloudButtons())b.disabled=false;lockRound(false)}
 }
 function reveal(){
  find('.newCode').textContent=learner.code.match(/.{5}/g).join('-');
  find('.codeBox').hidden=false;
 }
 find('.hideCode').onclick=()=>{find('.newCode').textContent='';find('.codeBox').hidden=true};
 find('.revealCode').onclick=reveal;
 find('.copyCode').onclick=async()=>{
  try{await navigator.clipboard.writeText(find('.newCode').textContent);status.textContent='已複製，請妥善保存。'}
  catch{status.textContent='請長按上方登入碼複製。'}
 };
 function readQueue(user){
  try{
   for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(k?.startsWith(user.prefix)){
     const set=JSON.parse(localStorage.getItem(k));if(set?.rows?.length===10&&!user.outbox.has(set.date))user.outbox.set(set.date,set);
    }
   }
  }catch{}
 }
 function upload(user){
  if(user.sending)return user.sending;
  user.sending=(async()=>{
   while(user.outbox.size){
    const batch=Array.from(user.outbox.values()).slice(0,3);
    await cloud('save',user,{rows:batch});
    for(const set of batch)if(user.outbox.get(set.date)===set){
     user.outbox.delete(set.date);
     try{localStorage.removeItem(user.prefix+set.date)}catch{}
    }
   }
   if(learner===user)status.textContent='已同步 '+records.size+' 輪 · '+new Date().toLocaleTimeString('zh-TW');
  })().finally(()=>{user.sending=null});
  return user.sending;
 }
 function enqueue(set,user){
  const copy=JSON.parse(JSON.stringify(set));
  user.outbox.set(set.date,copy);
  try{localStorage.setItem(user.prefix+set.date,JSON.stringify(copy))}catch{find('.saveWarning').textContent='本機無法暫存，請等同步完成再離開。'}
  status.textContent='正在儲存至雲端…';
  upload(user).catch(e=>{if(learner===user)failCloud(e)});
 }
 async function download(user){
  let cursor=0;
  do{
   const page=await cloud('list',user,{cursor});
   for(const item of page.items)if(!user.outbox.has(item.date)&&!pending.has(item.date))remember(item);
   if(!page.more)break;
   cursor=page.items.at(-1).date;
  }while(true);
  find('.lastTen').hidden=!records.size;
  if(viewDate&&records.has(viewDate)&&!report.hidden)showReport(records.get(viewDate));
  status.textContent='已同步 '+records.size+' 輪 · '+new Date().toLocaleTimeString('zh-TW');
 }
 async function refresh(){
  if(!learner)return;
  status.textContent='正在同步…';readQueue(learner);
  await upload(learner);await download(learner);
 }
 async function signIn(create){
  const code=secret.value.replace(/[\s-]/g,'').toLowerCase();
  if(!create&&!/^[0-9a-f]{40}$/.test(code))throw Error('401');
  status.textContent='連線中…';
  const result=await cloud(create?'create':'list',create?null:{code});
  loadHistory();guestRows=historyList();
  learner={code:result.code||code,id:result.id,prefix:'courtIQ.pending.'+result.id+'.',outbox:new Map()};
  switchHistory();
  find('.importBox').hidden=!guestRows.length;find('.importBox').open=false;
  find('.importInfo').textContent='本機共有 '+guestRows.length+' 輪訪客紀錄。請確認都屬於你再匯入。本機原始紀錄會保留。';
  if(create)reveal();
  for(const item of result.items||[])remember(item);
  readQueue(learner);for(const item of learner.outbox.values())remember(item);
  find('.lastTen').hidden=!records.size;
  if(result.more||learner.outbox.size)await refresh();
  else status.textContent='已登入 · 雲端 '+records.size+' 輪';
 }
 find('.studentJoin').onclick=()=>exclusive(()=>signIn(true));
 find('.studentLogin').onclick=()=>exclusive(()=>signIn(false));
 secret.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();find('.studentLogin').click()}};
 find('.syncNow').onclick=()=>exclusive(refresh);
 find('.importTen').onclick=()=>exclusive(async()=>{
  for(let i=0;i<guestRows.length;i+=3)await cloud('import',learner,{rows:guestRows.slice(i,i+3)});
  await refresh();find('.importBox').open=false;
 });
 find('.studentLogout').onclick=()=>exclusive(async()=>{
  if(!find('.codeBox').hidden&&!confirm('已保存私人登入碼嗎？登出後需要這組碼才能再登入。'))return;
  const waiting=learner.outbox.size;
  learner=null;guestRows=[];switchHistory();
  status.textContent=waiting?'已登出。請在此裝置重新登入以補傳未同步紀錄。':'已登出，現在顯示本機訪客成績。';
 });
 window.addEventListener('online',()=>{if(learner&&learner.outbox.size)exclusive(refresh)});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&learner&&!activeTen()&&!round)exclusive(refresh)});
 function remember(set){
  if(!Number.isSafeInteger(set?.date)||!['入門','標準','進階'].includes(set.skill)||!Array.isArray(set.rows)||set.rows.length!==10)return;
  if(set.rows.every(r=>r&&Number.isFinite(r.ms)&&r.ms>=-1&&r.ms<=1600&&typeof r.won==='boolean'&&[null,'往身後','往邊線'].includes(r.dir)))records.set(set.date,set);
 }
 function loadHistory(){
  if(learner)return;
  try{
   for(let i=0;i<localStorage.length;i++){
    const id=localStorage.key(i);
    if(id?.startsWith(prefix)||id===key){
     try{const set=JSON.parse(localStorage.getItem(id));if(!records.has(set.date)||id!==key&&!pending.has(set.date))remember(set)}catch{}
    }
   }
  }catch{}
  const old=Array.from(records.values());
  for(const set of old)try{if(!localStorage.getItem(prefix+set.date))localStorage.setItem(prefix+set.date,JSON.stringify(set))}catch{}
  find('.lastTen').hidden=!records.size;
 }
 const historyList=()=>Array.from(records.values()).sort((a,b)=>a.date-b.date);
 function saveTen(set){
  remember(set);find('.lastTen').hidden=false;
  if(learner){enqueue(set,learner);return}
  try{localStorage.setItem(prefix+set.date,JSON.stringify(set))}
  catch{find('.saveWarning').textContent='本機儲存空間不足或無法寫入，新紀錄暫存於本頁。'}
 }
 function trendData(set){
  return historyList().filter(r=>r.skill===set.skill&&r.date<=set.date).map(r=>stats(r.rows).metrics);
 }
 function changeText(list){
  if(list.length===1)return '這是此難度第一輪，完成下一輪後即可比較。';
  const a=list.at(-2),b=list.at(-1);
  const delta=(i,title)=>{
   if(a[i]==null||b[i]==null)return title+'無法比較';
   const d=b[i]-a[i];
   return title+(!d?'持平':(i===0?(d<0?'快':'慢'):(d>0?'升':'降'))+Math.abs(d)+(i?' 個百分點':' 毫秒'));
  };
  return '比同難度上一輪　'+['反應','勝率','往身後','往邊線'].map((v,i)=>delta(i,v)).join(' · ');
 }
 function showHistory(set){
  viewDate=set.date;
  const history=historyList(),picker=find('.tenPick'),all=trendData(set),data=all.slice(-8);
  picker.replaceChildren(...history.reverse().map(r=>new Option(r.skill+' '+new Date(r.date).toLocaleString('zh-TW'),String(r.date))));
  picker.value=String(set.date);
  find('.tenDelta').textContent=changeText(all);
  find('.plotHeading').textContent=set.skill+' · 第 '+(all.length-data.length+1)+' 至 '+all.length+' 輪';
  const plots=find('.tenPlots');plots.replaceChildren();
  const colors=['#006e82','#075bc0','#00755d','#ae4600'];
  for(const [title,cols] of [['平均反應時間（毫秒，越低越快）',[0]],['爭球勝率（%）',[1]],['撥球成功率（%）',[2,3]]]){
   const section=document.createElement('section');
   const scale=cols[0]===0?Math.max(100,Math.ceil(Math.max(...data.map(r=>r[0]||0))/100)*100):100;
   const x=i=>data.length===1?158:42+i*230/(data.length-1);
   const y=v=>89-76*v/scale;
   let graph='',legend='';
   for(const v of [0,scale/2,scale])graph+='<path d="M38 '+y(v)+' H278" stroke="#dae5eb"/><text x="34" y="'+(y(v)+4)+'" text-anchor="end">'+v+'</text>';
   data.forEach((_,j)=>graph+='<text x="'+x(j)+'" y="109" text-anchor="middle">'+(all.length-data.length+j+1)+'</text>');
   for(const col of cols){
    const c=colors[col],last=data.at(-1)[col];
    legend+='<span style="color:'+c+'">'+['平均','勝率','● 身後','◆ 邊線'][col]+' '+(last==null?'—':last+(col?'%':' ms'))+'</span>　';
    data.forEach((r,i)=>{
     const v=r[col];if(v==null)return;
     const px=x(i),py=y(v);
     if(i&&data[i-1][col]!=null)graph+='<line x1="'+x(i-1)+'" y1="'+y(data[i-1][col])+'" x2="'+px+'" y2="'+py+'" stroke="'+c+'" stroke-width="2.5" '+(col===3?'stroke-dasharray="5 4"':'')+'/>';
     graph+=col===3?'<path d="M'+px+' '+(py-5)+'l5 5 -5 5 -5 -5Z" fill="white" stroke="'+c+'" stroke-width="2"/>':'<circle cx="'+px+'" cy="'+py+'" r="4" fill="'+c+'"/>';
    });
   }
   section.innerHTML='<b>'+title+'</b><br>'+legend+'<svg style="cursor:default" viewBox="0 0 288 118" role="img" aria-label="'+title+' '+data.map(r=>cols.map(i=>r[i]??"缺值").join("/")).join("、")+'" font-size="12" fill="#486177">'+graph+'</svg>';
   plots.append(section);
  }
  find('.planTen').disabled=pending.has(set.date);
 }
 find('.tenPick').onchange=e=>showReport(records.get(Number(e.target.value)));
 find('.planTen').onclick=()=>analyze(records.get(viewDate));
 function showReport(set){
  showHistory(set);
  const {text,tip}=stats(set.rows);
  report.hidden=false;
  find('.tenTitle').textContent=set.skill+' · '+new Date(set.date).toLocaleString('zh-TW');
  find('.tenSummary').textContent=text;
  find('.tenTip').textContent=tip;find('.tenSchedule').textContent=training(trendData(set));
  find('.tenAnalysis').textContent=pending.has(set.date)?'分析中…':set.plan||set.analysis||'點選重新分析取得訓練計畫。';
  find('.tenRows').textContent=set.rows.map((r,i)=>(i+1)+'　'+(r.dir||'未下桿')+'　'+(!r.dir?'超時':r.ms<0?'提前':r.ms+' ms')+'　'+(r.won?'勝':'敗')).join('\n');
 }
 function training(all){
  const [ms,win,back,wing,b,w,early,late]=all.at(-1);
  if(early+late>=3||ms==null)return '第 1 輪｜先往身後 5 球，再往邊線 5 球。每球先選方向，等綠色才點。目標至少 8 球有效。\n第 2 輪｜兩個方向交替 10 球，目標提前與超時合計不超過 1 球。';
  if(Math.min(b,w)<2)return '第 1 輪｜往身後、往邊線各 5 球，兩側各完成至少 4 次有效下桿。\n第 2 輪｜交替方向 10 球，比較兩側各 5 球的勝率，先找出需要加練的一側。';
  const side=back<wing?'往身後':'往邊線',other=back<wing?'往邊線':'往身後';
  if(back!==wing)return '第 1 輪｜'+side+'練 6 球，'+other+'練 4 球。重看橘圈，目標是較弱方向至少贏 '+Math.min(6,Math.floor(Math.min(back,wing)*.06)+1)+' 球。\n第 2 輪｜交替方向 10 球，兩側各 5 球，目標合計拿下 '+Math.min(10,win/10+1)+' 球。';
  return '第 1 輪｜兩側各 5 球，等綠色才下桿，目標平均反應不超過 '+ms+' 毫秒。\n第 2 輪｜交替方向 10 球，目標至少取得 '+Math.min(10,win/10+1)+' 次球權。';
 }
 async function analyze(set){
  if(!set||pending.has(set.date))return;
  const version=epoch;
  pending.add(set.date);find('.planTen').disabled=true;
  find('.tenAnalysis').textContent='AI 教練分析中…';
  const all=trendData(set);
  const context='同難度累積 '+all.length+' 輪。'+changeText(all)+'。最近最多八輪由舊到新，每列為平均毫秒、勝率%、身後%、邊線%、身後次數、邊線次數、提前、超時。缺值不代表零。'+JSON.stringify(all.slice(-8));
  const {text,tip}=stats(set.rows);
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),22000);
  try{
   const res=await log.requestCoach({credentials:'omit',method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({question:'請根據這輪反應和兩個方向的表現，給我一個具體的冰球爭球改善練習。',scene:'十球趨勢｜'+set.skill+'\n'+context+'\n'+text+'\n本機觀察：'+tip})});
   if(!res.ok)throw Error();
   const {answer}=await res.json();if(!answer)throw Error();
   if(epoch!==version)return;
   set.plan='AI 教練｜'+answer;
   saveTen(set);
  }catch{if(epoch===version&&viewDate===set.date)find('.tenAnalysis').textContent='暫時無法取得新計畫，可稍後重試。'+(set.plan||set.analysis||tip);return}
  finally{clearTimeout(timer);if(epoch===version){pending.delete(set.date);if(viewDate===set.date)find('.planTen').disabled=false}}
  if(viewDate===set.date)find('.tenAnalysis').textContent=set.plan;
 }
 function pauseTen(){
  clearTimeout(nextBall);nextBall=0;
  if(!activeTen())return;
  paused=true;cancelRound();lockRound(false);
  find('.tenPause').textContent='繼續挑戰';
  cue.textContent='已暫停 · 完成 '+series.rows.length+' / 10';
 }
 function leaveTen(){
  if(!series)return;pauseTen();series=null;paused=false;report.hidden=true;
  find('.tenControls').hidden=true;progressLine.hidden=true;
  find('.duelStart').hidden=false;find('.tenStart').hidden=false;
  lockRound(false);
 }
 function playTen(){
  if(!activeTen()||panel.hidden||paused)return;
  if(document.hidden){pauseTen();return}
  const rows=series.rows;
  progressLine.textContent='第 '+(rows.length+1)+' / 10 球　'+rows.filter(r=>r.won).length+' 勝';
  find('.duelStart').onclick();
 }
 function recordTen(row){
  const set=series;set.rows.push(row);
  const n=set.rows.length;
  progressLine.textContent=n+' / 10 球　'+set.rows.filter(r=>r.won).length+' 勝　'+(!row.dir?'超時':row.ms<0?'提前':row.ms+' ms')+' · '+(row.dir||'未下桿');
  find('.duelFeedback').hidden=true;
  if(n<10){
   cue.textContent+=(row.ms<0?' · 太早':!row.dir?' · 超時':'')+'，下一球準備';
   nextBall=setTimeout(playTen,1850);return;
  }
  set.date=Date.now();saveTen(set);showReport(set);
  find('.tenControls').hidden=true;lockRound(false);
  find('.tenStart').hidden=false;find('.duelStart').hidden=false;
  find('.tenStart').textContent='再挑戰 10 球';
  find('.tenAnalysis').textContent='AI 教練分析中…';
  analyze(set);
 }
 find('.tenStart').onclick=()=>{
  if(round||activeTen()||cloudBusy)return;
  series={skill:find('.duelLevel').value,rows:[]};paused=false;
  find('.tenStart').hidden=true;find('.duelStart').hidden=true;
  find('.tenControls').hidden=false;progressLine.hidden=false;
  find('.tenPause').textContent='暫停';report.hidden=true;
  playTen();
 };
 find('.tenPause').onclick=()=>{
  if(!paused){pauseTen();return}
  paused=false;find('.tenPause').textContent='暫停';playTen();
 };
 find('.tenEnd').onclick=()=>{leaveTen();showDuel()};
 find('.studentHistory').onclick=()=>{
  if(activeTen()||round||cloudBusy)return;
  loadHistory();
  if(!records.size){status.textContent='還沒有成績，完成一輪 10 球挑戰就會出現在這裡。';return}
  if(body.hidden)find('.tryRoute').click();
  if(panel.hidden)find('.duelOpen').click();
  find('.lastTen').click();
 };
 find('.lastTen').onclick=()=>{
  loadHistory();
  const last=historyList().at(-1);
  if(last){showReport(last);report.scrollIntoView({block:'start'})}
 };
 loadHistory();
 function lockRound(active){
  for(const b of pads)b.disabled=!active;
  find('.duelLevel').disabled=!!(active||activeTen());find('.tenStart').disabled=active;find('.lastTen').disabled=!!(active||activeTen());
  find('.duelStart').disabled=active;
 }
 function cancelRound(){
  if(!round)return;
  cancelAnimationFrame(round.frame);round=null;lockRound(false);
  cue.textContent='已暫停，請重新開始';
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(activeTen())pauseTen();else cancelRound()}});
 function showDuel(){
  const d=selected()?.breakout?.draw;
  if(!d)return;
  stop();panel.hidden=false;
  find('.duelFeedback').hidden=true;
  progress=d.start/ticks;paint();
  cue.textContent='等落球，再點方向';
  cue.style.background='#143852';
  panel.scrollIntoView({block:'center'});
 }
 find('.duelOpen').onclick=()=>{
  find('.drawPlay').value='能力對決';find('.drawDrill').click();
  showDuel();
 };
 find('.duelClose').onclick=()=>{leaveTen();cancelRound();panel.hidden=true};
 find('.duelStart').onclick=()=>{
  if(round||cloudBusy)return;
  report.hidden=true;if(!activeTen())progressLine.hidden=true;
  showDuel();
  const skill=find('.duelLevel').value;
  const aiMs=Math.round(({入門:465,標準:315,進階:218}[skill])+Math.random()*90-45);
  const state=round={due:performance.now()+1100+Math.random()*1900,aiMs,skill,dir:Math.random()<.5?'往身後':'往邊線'};
  lockRound(true);
  cue.textContent='準備…先別動';
  const check=()=>{
   if(round!==state)return;
   const now=performance.now();
   if(!state.drop&&now>=state.due){
    state.drop=now;
    cue.style.background='#06775e';cue.textContent='● 落球！點方向';
    progress=selected().breakout.draw.drop/ticks;paint();
   }
   if(state.drop&&now-state.drop>=1600){strike(null);return}
   state.frame=requestAnimationFrame(check);
  };
  state.frame=requestAnimationFrame(check);
 };
 function strike(dir){
  if(!round)return;
  const s=round;if(s.drop&&performance.now()-s.drop>=1600)dir=null;
  const ms=!dir?1600:s.drop?Math.round(performance.now()-s.drop):-1;
  cancelAnimationFrame(s.frame);round=null;lockRound(false);
  const timing=!dir?'未下桿':ms<0?'提前下桿':'落球後 '+ms+' 毫秒';
  const old=!watchNew;
  playingDuel={dir,ms,aiMs:s.aiMs,skill:s.skill,aiDir:s.dir,timing};
  manual=true;route(target,kind,false);playingDuel=false;
  if(old&&baseline.breakout?.draw){watchNew=false;review()}
  const draw=selected().breakout.draw;
  panel.hidden=false;
  cue.textContent=draw.atk?'我方取得球權':'AI 取得球權';
  cue.style.background=draw.atk?'#06775e':'#854222';
  resultBox.textContent=draw.feedback;
  find('.duelFeedback').hidden=false;
  find('.duelStart').textContent='再戰一球';
  progress=draw.drop/ticks;slowRace=true;runAnimation();
  if(activeTen())recordTen({dir,ms,aiMs:s.aiMs,won:draw.atk});
 }
 for(const b of pads){
  b.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();strike(b.dataset.pull)}};
  b.onclick=()=>strike(b.dataset.pull);
 }
 find('.duelReview').onclick=()=>find('.drawAsk').click();
 find('.duelReplay').onclick=()=>replayDraw();
 lockRound(false);
 function replayDraw(){
  stop();progress=selected().breakout.draw.start/ticks;slowRace=true;runAnimation();
 }
 find('.drawReplay').onclick=replayDraw;
 find('.drawPause').onclick=()=>{stop();progress=selected().breakout.draw.start/ticks;paint();go.textContent='播放'};
 find('.drawAsk').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='這次防守區爭球為什麼成功或失敗？誰先碰球、誰拿到球，雙方接著怎麼配合？';form.requestSubmit();input.value=draft;
 };
 find('.drawDrill').onclick=()=>{
  find('.zone').value='門前掩護';find('.tipMode').value='近身改向';find('.boxMode').value='追球';
  find('.keeperLevel').value='標準';find('.battleMode').value='門將壓球';
  if(find('.drawPlay').value==='停在壓球')find('.drawPlay').value='能力對決';
  find('.zoneDrill').click();
  if(selected().breakout?.draw)replayDraw();
  else find('.reaction').textContent='這次沒有壓球停表，請到第 01 課第 0 秒練習爭球。';
 };
 for(const sel of ['.drawDot','.drawPlay'])find(sel).onchange=()=>{
  find('.chase').onchange();
  if(selected().breakout?.draw)replayDraw();
  else if(selected().breakout?.net?.battle)replayBattle();
 };
 function replayBattle(){
  stop();progress=Math.max(0,(selected().breakout.net.battle-6)/ticks);slowShot=true;runAnimation();
 }
 for(const el of root.querySelectorAll('.matchTeam select'))el.onchange=()=>find('.drawPlay').onchange();
 find('.battleReplay').onclick=replayBattle;
 find('.battleDrill').onclick=()=>{
  find('.zone').value='門前掩護';find('.tipMode').value='近身改向';find('.boxMode').value='追球';
  find('.keeperLevel').value='標準';find('.battleMode').value='連續補射';
  find('.zoneDrill').click();
  if(selected().breakout?.net?.battle)replayBattle();
  else find('.reaction').textContent='這次沒有補射被擋的機會，請到第 01 課第 0 秒試試。';
 };
 find('.battleMode').onchange=()=>{
  find('.chase').onchange();
  if(selected().breakout?.net?.battle)replayBattle();
 };
 find('.battleAsk').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='這次門前混戰，怎麼搶球、卡位和化解危機？';form.requestSubmit();input.value=draft;
 };
 function replayNet(){
  stop();progress=Math.max(0,(selected().breakout.net.start-10)/ticks);slowShot=true;runAnimation();
 }
 find('.netReplay').onclick=replayNet;
 find('.netAsk').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='這球門前站哪裡？球桿怎麼改向？門將看得到嗎？防守怎麼卡位避免補射？';form.requestSubmit();input.value=draft;
 };
 for(const sel of ['.tipMode','.boxMode'])find(sel).onchange=()=>{
  find('.chase').onchange();
  if(selected().breakout?.net)replayNet();
 };
 function replayZone(){
  stop();progress=Math.max(0,(selected().breakout.set-3)/ticks);slowRace=true;runAnimation();
 }
 find('.zoneReplay').onclick=replayZone;
 find('.zoneAsk').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='這次陣地戰怎麼靠傳球和走位拉開防守？誰補位，何時有射門空間？';form.requestSubmit();input.value=draft;
 };
 find('.zoneDrill').onclick=()=>{
  find('.chase').value='全速回追';find('.finish').value='等接應';find('.outlet').value='自動';
  if(find('.numbers').value==='只練出區')find('.numbers').value='二打一';
  find('.rushDrill').click();
  if(selected().breakout?.set)replayZone();
  else find('.reaction').textContent='這次未能進區追平人數，請到第 01 課第 0 秒練習。';
 };
 find('.zone').onchange=()=>{
  if(!selected().breakout?.set){find('.zoneDrill').click();return}
  find('.chase').onchange();
  if(selected().breakout?.set)replayZone();
 };
 for(const selector of ['.chase','.numbers','.mark','.finish'])find(selector).onchange=()=>{
  const old=!watchNew;
  manual=true;route(target,kind);
  if(old&&baseline.breakout){watchNew=false;review()}
  if(selected().breakout?.entry)replayEntry();
  else if(selected().breakout)replayRush();
 };
 find('.oddReplay').onclick=replayEntry;
 find('.oddAsk').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value=selected().breakout?.set?'回追後變成陣地戰，如何保住球權、重新創造射門機會？':'快攻進區後，看防守者站位，何時該傳球、自己射門或等接應？';form.requestSubmit();input.value=draft;
 };
 find('.rushReplay').onclick=replayRush;
 find('.rushAsk').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='守方得球後為什麼這樣傳？隊友怎麼接應，對手怎麼回防？';form.requestSubmit();input.value=draft;
 };
 find('.outlet').onchange=()=>{
  const original=!watchNew;
  manual=true;route(target,kind);
  if(original&&baseline.breakout){watchNew=false;review()}
  if(selected().breakout)replayRush();
 };
 find('.rushDrill').onclick=()=>{
  find('.drill').click();
  if(!scenario.breakout&&baseline.breakout){watchNew=false;review()}
  if(selected().breakout)replayRush();
  else find('.reaction').textContent='這次守方沒有搶到反彈球。可換反彈方向，或到第 01 課從第 0 秒練習反攻。';
 };
 find('.raceReplay').onclick=()=>{
  stop();progress=Math.max(0,(selected().scramble.first-4)/ticks);slowRace=true;runAnimation();
 };
 find('.raceAsk').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='球彈向哪裡？誰先搶到？請解說補射機會和防守補位。';form.requestSubmit();input.value=draft;
 };
 find('.bounce').onchange=()=>{manual=true;route(target,kind)};
 find('.drill').onclick=()=>{
  find('.action').value='shot';find('.aim').value='正中';find('.loft').value='低球';
  manual=true;route(target,kind);
 };
 find('.saveReplay').onclick=slowReplay;
 find('.watchOld').onclick=()=>{watchNew=false;review();slowReplay()};
 find('.watchNew').onclick=()=>{watchNew=true;review();slowReplay()};
 function changeHeight(){
  manual=true;find('.action').value='shot';route(target,kind);
 }
 find('.loft').onchange=changeHeight;
 find('.switchHeight').onclick=()=>{find('.loft').value=['貼冰','低球'].includes(find('.loft').value)?'高球':'低球';changeHeight()};
 for(const selector of ['.action','.aim','.pace','.keeperLevel'])find(selector).onchange=()=>{manual=true;route(target,kind)};
 find('.chain').onclick=()=>mode(true);
 find('.solo').onclick=()=>mode(false);
 find('.keyFrame').onclick=()=>{stop();progress=simulation.key*60/ticks;paint();stop()};
 find('.tryRoute').onclick=()=>{open('');manual=true;body.scrollIntoView({block:'nearest'})};
 find('.dismiss').onclick=close;
 role.onchange=()=>{find('.who').value=role.value;find('.who').onchange();choose('');manual=true};
 find('.stay').onclick=()=>{route(origin,'留在原地');manual=true};
 go.onclick=()=>raf?stop():run();
 find('.slow').onclick=e=>{speed=speed===1?.5:1;e.currentTarget.textContent=speed===1?'慢放':'正常速度';if(!raf)run()};
 svg.onclick=e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  route([pt.x,pt.y],'自選終點');manual=true;
 };
 find('.sendRoute').onclick=()=>{
  if(send.disabled)return;
  manual=true;const draft=input.value;input.value='如果'+player.label+'這樣走，兩種結果為什麼不同？請解釋射門高度、護具與進球或撲救原因。';form.requestSubmit();input.value=draft;
 };
 return {prepare,reset,sync};
}
