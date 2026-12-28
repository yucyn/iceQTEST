import {games,gameLine,gameLink} from './evidence.js';
import {byCode} from './curriculum.js';
const links=[
 [
  "https://www.nhl.com/video/bobrovsky-blanks-oilers-6354654889112",
  "https://www.nhl.com/oilers/news/live-coverage-oilers-at-panthers-game-1-06-08-24"
 ],
 [
  "https://www.nhl.com/video/recap-panthers-at-oilers-6-13-24-6354976753112",
  "https://www.nhl.com/news/florida-panthers-edmonton-oilers-game-3-recap-june-13"
 ],
 [
  "https://www.nhl.com/oilers/video/fla-edm-janmark-scores-goal-against-sergei-bobrovsky-6355108127112",
  "https://www.nhl.com/oilers/news/live-coverage-oilers-vs-panthers-game-4-06-15-24"
 ],
 [
  "https://www.nhl.com/oilers/video/edm-fla-brown-scores-goal-against-sergei-bobrovsky-6355259999112",
  "https://www.nhl.com/news/edmonton-oilers-florida-panthers-game-5-recap-june-18"
 ],
 [
  "https://www.nhl.com/video/recap-oilers-at-panthers-6-18-24-6355266756112",
  "https://www.nhl.com/news/edmonton-oilers-florida-panthers-stanley-cup-final-game-5-instant-reaction"
 ],
 [
  "https://www.nhl.com/video/recap-oilers-at-panthers-6-24-24-6355637309112",
  "https://www.nhl.com/news/edmonton-oilers-florida-panthers-game-7-recap-june-24"
 ],
 [
  "https://www.nhl.com/oilers/video/edm-fla-janmark-scores-goal-against-sergei-bobrovsky-6355632586112",
  "https://www.nhl.com/oilers/news/live-coverage-oilers-at-panthers-game-7-06-24-24"
 ]
];
// Schematic keyframes: lead-in, freeze, decision, execution, outcome. Not tracking data.
export const cases=[
 {game:1,time:'第一節剩 5:36',film:'撲救集錦',theme:'單刀封角',codes:'06 14 16 17 36 37',
 ask:'Henrique 單刀逼近。你是守門員，預判他低射時怎麼移動？',a:'跟著球調整，伸護腿封低角',b:'先往另一側移動，放掉近側',
 result:'Bobrovsky 用左護腿擋下 Henrique 的單刀。這場他擋下 32 次射正。',why:'先看球離開桿面的方向。護腿封住下方後，射手原本看到的空隙就縮小了。',other:'太早往另一側移，可能讓持球者看見空隙。',
 who:'守門員',focus:'G',alt:[531,120],G:[533,151,526,150,520,154,520,160,520,169],A:[405,130,447,143,465,155,481,161,491,168],D:[350,122,380,118,401,128,414,137,428,144],P:[415,135,458,148,476,160,494,166,520,169]},
 {game:3,time:'第二節 15:31',film:'全場精華',theme:'沿牆搶回反攻',codes:'02 03 11 13 15 19 21 27 33',
 ask:'美洲豹剛在防區板牆邊贏下球權。B 是 Barkov，看到前面只剩一名守方，下一步呢？',a:'向前拉開，接長傳形成二打一',b:'回到持球者身旁接短傳',
 result:'Reinhart 長傳找到 Barkov，和 Rodrigues 形成二打一，由 Barkov 射進，比分變成 4 比 1。',why:'板邊隊友已控制住球，前方又有接球線，拉開才能把回追者留在身後。',other:'短傳能保球，但可能讓對方有時間回防。',
 who:'B',focus:'B',alt:[155,85],A:[95,48,130,52,170,60,221,81,270,92],B:[186,113,226,104,334,97,428,102,492,116],C:[205,220,247,214,325,224,403,219,468,207],D:[262,161,312,163,373,151,451,154,497,158],P:[106,54,141,58,343,102,440,105,550,152]},
 {game:4,time:'第一節 3:11',film:'進球片段',theme:'少打多的門前接應',codes:'B1 B3 04 05 10 23 28 38',
 ask:'油人少打一人反攻。Brown 帶到門側，你是跟進的 B（Janmark），去哪裡等球？',a:'滑向門前，準備接回傳',b:'跟到 Brown 後方同一側',
 result:'Brown 把球送回門前，Janmark 跟進反手射進，油人少打一人先得分。',why:'持球者已吸引門側注意，第二人錯開方向，讓回傳能直接變成射門。',other:'兩人走同一條路，門前就可能沒人接回傳。',
 who:'B',focus:'B',alt:[478,61],A:[365,69,430,75,494,81,546,101,568,110],B:[318,216,403,214,468,191,500,178,512,169],D:[395,150,452,143,489,125,518,118,534,108],P:[376,74,441,80,505,86,507,173,550,160]},
 {game:5,time:'第一節 5:30',film:'進球片段',theme:'藍線攔截',codes:'B4 07 20 35 39 40',
 ask:'少打一人的 Brown 看見對方要在藍線橫傳。你預判他往哪裡滑？',a:'切入傳線，搶先追鬆球',b:'退回門前，先保護低位',
 result:'Brown 破壞 Montour 傳給 Barkov 的橫傳，搶到中區鬆球，單刀得分。',why:'看到橫傳已離桿、自己能先碰球，才有機會轉守為攻。先破壞傳球，再確定球權。',other:'退守能保護門前，但也讓對方有時間接穩再組織。',
 who:'A',focus:'A',alt:[91,156],A:[120,187,159,152,207,138,400,135,487,137],D:[189,65,187,63,192,81,245,91,306,95],E:[187,250,189,232,192,208,260,186,335,170],P:[183,74,185,110,218,138,411,139,550,147]},
 {game:5,time:'第二節 11:54',film:'全場精華',theme:'強打吸引防守',codes:'B2 09 12 18 22 24 25 30 32',
 ask:'McDavid 持球穿過守方。你是 B（Perry），怎麼保留最後一傳？',a:'錯開防守，留在門側準備接射',b:'往持球者身旁靠，準備接管',
 result:'McDavid 突破後才把球交給 Perry，Perry 強打得分，油人以 4 比 1 領先。',why:'持球者繼續推進能吸引防守。接應者保持不同角度，最後一傳就有機會越過防守。',other:'提前靠攏容易把防守者也帶向持球者。',
 who:'B',focus:'B',alt:[444,120],A:[397,93,440,98,476,123,509,129,535,116],B:[405,217,446,210,479,201,510,185,521,176],D:[439,131,459,140,467,155,483,151,497,139],E:[481,93,491,108,498,104,511,105,518,111],P:[407,98,451,103,486,129,520,182,550,148]},
 {game:7,time:'第一節 4:27',film:'全場精華',theme:'門後傳出再切入',codes:'08 29 34 37',
 ask:'A（Verhaeghe）已從門後把球給板牆的 B。下一個能威脅球門的位置在哪？',a:'從門側繞回門前，準備改向',b:'留在門後，等同側回傳',
 result:'Rodrigues 從左側把球射向門前，Verhaeghe 伸桿改向，替美洲豹先得分。',why:'球送到外側後，傳球者換到門前，可以碰到射來的球。這球發生在強打結束後。',other:'留在門後仍有循環出口，但碰不到這條射線。',
 who:'A',focus:'A',alt:[578,151],A:[578,174,576,107,533,86,503,129,508,137],B:[430,65,436,61,446,65,450,66,454,69],D:[498,201,505,190,492,177,486,163,489,155],P:[578,179,570,93,451,71,503,129,550,157]},
 {game:7,time:'第一節 6:44',film:'進球片段',theme:'長傳打身後',codes:'B5 01 26 31 33',
 ask:'Ceci 在後方控球，B（Janmark）前方有縱向傳線。怎麼利用空間？',a:'把握進區時機，向前接長傳',b:'橫向靠近後衛要短傳',
 result:'Ceci 長傳讓 Janmark 形成單刀，追成 1 比 1。油人最後仍以 1 比 2 落敗。',why:'無球者先找能接到球的方向，再掌握過藍線的時機。一次快攻成功不代表能贏下整場。',other:'橫移可保留短傳，但會縮小身後接球的空間。',
 who:'B',focus:'B',alt:[183,99],A:[86,88,130,97,169,94,215,111,296,118],B:[210,216,267,198,363,181,452,165,499,153],D:[272,135,302,125,342,122,396,134,441,138],P:[97,93,141,102,376,178,463,161,550,150]}
].map((x,i)=>({...x,video:links[i][0],article:links[i][1],codes:x.codes.split(' ')}));
const bridge={
 "10": "從防守角度看，誰該接手門前的人？",
 "11": "邊鋒從防守轉為出區接應時，先看哪裡？",
 "12": "觀察持球者和防守者的空間如何縮小。",
 "13": "防守者轉向時，哪一側打開了？",
 "14": "從守門員視角看防守間距消失的後果。",
 "15": "搶回球權後，何時能從保球轉為送球？",
 "16": "改變出手角度時，守門員怎麼跟？",
 "17": "越過最後一道防線，射手看得到哪裡？",
 "18": "球到之前，接應者能先準備什麼？",
 "19": "回收球後先找出口，這次從板邊開始。",
 "20": "少防多先守傳線，何時值得搶出？",
 "21": "從二打二換成二打一，還需要誰跟進？",
 "22": "如何讓持球者看見接球目標？",
 "23": "門側角度很小，下一個傳球點在哪？",
 "24": "中路與門側接應如何錯開？",
 "25": "接球前先找防守桿，再找出手位置。",
 "26": "觀察中路和側翼之間的縱向傳線。",
 "27": "過藍線前，要先確認哪一個空檔？",
 "28": "比較雙人移動傳接和快攻跟進的到達時間。",
 "29": "換成門後直接出球，哪裡能接下一傳？",
 "30": "若不交叉留球，第二人還能去哪裡？",
 "31": "接長傳前先想，來球偏了要往哪裡接回？",
 "32": "先看能不能平傳，不預設必須挑傳。",
 "33": "先看第一傳是否穩定，再判斷後援。",
 "34": "高位出球後，門前還能做什麼？",
 "35": "換到對手視角，壓上失去傳線會怎樣？",
 "36": "進攻者內切時，防守該保留哪個角度？",
 "37": "比較門前改向與守門員的視線。",
 "38": "如何跟持球者錯開，保留門前接應？",
 "39": "如果被攔，回追者該先守哪條路？",
 "40": "套用封中路的概念，這球不假設特定陣型。",
 "B1": "傳出後，第二個人怎麼跟上門前？",
 "B2": "看持球者、接應點與防守者的三角關係。",
 "B3": "換成守方，誰要看住跟進的人？",
 "B4": "找出斷球變成反攻的那一刻。",
 "B5": "停格後先猜誰會接到球。",
 "01": "比較中區重整與直接向前送球的時機。",
 "02": "板邊有壓力時，向前的出口在哪？",
 "03": "從防區往外看，誰能接第一傳？",
 "04": "觀察送出球後的下一個接應角度。",
 "05": "二打一時，後衛顧得到兩條路嗎？",
 "06": "內線一旦被突破，誰要守住球門？",
 "07": "把封出口的概念用在藍線橫傳。",
 "08": "從門後送出後，下一個威脅點在哪？",
 "09": "分清門前接射與外側持球的任務。"
};
export function choose(rows,history=[]){
 const choices=rows.flatMap(({code,miss})=>cases.filter(c=>c.codes.includes(code)).map(c=>({code,c,score:(miss?3:0)-history.slice(-4).filter(h=>h.video===c.video&&h.time===c.time).length*4})));
 return choices.sort((a,b)=>b.score-a.score)[0];
}
export function xy(track,t){
 const i=Math.min(3,Math.floor(t)),f=t-i;
 return [0,1].map(k=>track[2*i+k]*(1-f)+track[2*i+2+k]*f);
}
function draw(svg,c,t,alt){
 let s='<rect width="600" height="300" rx="52" fill="#f1fafc" stroke="#92bcc8" stroke-width="7"/><path d="M200 3V297M390 3V297" stroke="#aed3eb" stroke-width="6"/><path d="M300 3V297M550 4V296M50 4V296" stroke="#efbaba" stroke-width="3"/><path d="M550 130H568V170H550Z M50 130H32V170H50Z" fill="white" stroke="#bc4848" stroke-width="4"/>';
 const path=(pts,color,dash='')=>'<polyline fill="none" points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="'+color+'" stroke-width="5" stroke-dasharray="'+dash+'"/>';
 const track=c[c.focus],points=Array.from({length:Math.floor(t)+1},(_,i)=>xy(track,i));points.push(xy(track,t));
 s+=path(points,'#ec8b36');
 if(t>1&&alt){
  const p=xy([...xy(track,1),...c.alt],Math.min(1,t-1));
  s+=path([xy(track,1),p],'#be3059','9 6')+'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="16" fill="none" stroke="#be3059" stroke-width="4"/>';
 }
 if(t>1)s+=path([...Array.from({length:Math.floor(t)},(_,i)=>xy(c.P,i+1)),xy(c.P,t)],'#40505d','4 5');
 for(const id of ['G','D','E','C','B','A','P']){
  if(!c[id]&&id!=='G')continue;
  const [x,y]=c[id]?xy(c[id],t):[533,150];
  const color=id==='P'?'#101926':id===c.focus?'#cb520e':('DEG'.includes(id)?'#606e86':'#007d78');
  s+='<g transform="translate('+x+','+y+')"><circle r="'+(id==='P'?7:16)+'" fill="'+color+'" stroke="white" stroke-width="2"/>'+(id==='P'?'':'<text y="6" fill="white" text-anchor="middle" font-size="17" font-weight="bold">'+id+'</text>')+'</g>';
 }
 svg.innerHTML=s;
}
export function mountNHL({request,offline,data,save}){
 const el=document.createElement('dialog');el.id='nhlChallenge';
 el.setAttribute('aria-label','NHL 實戰挑戰');
 el.style.cssText='width:min(94vw,540px);padding:16px;max-height:92dvh;border:0;border-radius:18px;color:#123d40;line-height:1.55;overflow:auto;box-sizing:border-box';
 document.body.append(el);
 el.innerHTML=`<style>
 #nhlChallenge::backdrop{background:#092f39bb}
 #nhlChallenge button,#nhlChallenge textarea,#nhlChallenge a{display:block;box-sizing:border-box;font:inherit;min-height:44px;border-radius:10px;padding:10px;width:100%;margin:7px 0;white-space:normal;height:auto;text-align:left}
 #nhlChallenge button,#nhlChallenge a{background:#006961;color:white;border:none;font-weight:700;text-decoration:none}
 #nhlChallenge textarea{border:1px solid #88aaa9;font-size:16px}
 #nhlChallenge small{display:block;font-size:13px}
 #nhlChallenge p{margin:8px 0}
 #nhlChallenge [hidden]{display:none!important}
 #nhlChallenge .light{background:#ecf5f3;color:#185556}
 </style>
 <div style="display:flex;align-items:center;justify-content:space-between"><strong>NHL 實戰挑戰</strong><button class="light close" style="width:auto">關閉</button></div>
 <small class="meta"></small><p class="linkage"></p>
 <svg viewBox="0 0 600 300" role="img" aria-label="往右進攻的戰術示意" style="display:block;width:100%"></svg>
 <small class="legend"></small><p class="prompt" aria-live="polite"></p>
 <div class="options"></div>
 <form hidden><textarea required maxlength="240" placeholder="我看到…所以…" aria-label="走位理由"></textarea>
 <small class="privacy"></small><button>送出理由，看實戰對照</button></form>
 <div class="review" hidden><p class="actual"></p><p class="explain"></p><p class="coach" role="status"></p>
 <button class="again light">重播戰術對照</button>
 <a class="film" target="_blank" rel="noopener noreferrer"></a>
 <small class="stats"></small><a class="report light" target="_blank" rel="noopener noreferrer">NHL 官方數據表 ↗</a>
 <a class="article light" target="_blank" rel="noopener noreferrer">比賽事件紀錄 ↗</a><button class="done">完成挑戰</button></div>
 <button class="restart light">重看開場</button>`;
 const $=s=>el.querySelector(s),put=(s,v)=>$(s).textContent=v;
 let frame,ctrl,version=0;
 const close=()=>el.close();
 $('.close').onclick=$('.done').onclick=close;
 el.onclose=()=>{if(el.open)return;version++;ctrl?.abort();cancelAnimationFrame(frame);if(location.hash.startsWith('#nhl'))history.replaceState(null,'',location.pathname+location.search);};
 function open(rows){
  if(el.open)return;
  const match=choose(rows,data.nhl);if(!match)return;
  const {c,code}=match,g=byCode.get(code);
  const token=++version;
  let choice;
  el.showModal();el.scrollTop=0;
  put('.meta','2024 史丹利盃決賽 · 第 '+c.game+' 戰 · '+c.time);
  put('.linkage',code+' 延伸判讀 · '+bridge[code]);
  put('.legend','戰術示意，非追蹤座標。橘色是你，黑點是球，進攻往右。');
  put('.privacy',offline()?'本機對照，不上傳理由。':'理由送至 Cloudflare 分析，請勿填寫個資。');
  $('.review').hidden=true;$('.restart').hidden=false;
  const animate=(reveal,finish)=>{
   cancelAnimationFrame(frame);
   const start=performance.now(),end=reveal?4:1;
   function step(now){
    if(!el.open||version!==token)return;
    const t=Math.min(end,(reveal?1:0)+(now-start)/(reveal?1400:2300));
    draw($('svg'),c,t,reveal&&choice===c.b);
    if(t<end)frame=requestAnimationFrame(step);else finish?.();
   }
   step(start);
  };
  function intro(){
   $('.options').replaceChildren();$('form').hidden=true;
   put('.prompt','觀察橘色的'+c.who+'，想想下一步。');
   animate(false,()=>{
    put('.prompt','停格 · '+c.ask);
    for(const a of Math.random()<.5?[c.a,c.b]:[c.b,c.a]){
     const btn=document.createElement('button');btn.textContent=a;$('.options').append(btn);
     btn.onclick=()=>{
      choice=a;$('.options').replaceChildren();put('.prompt','你選「'+a+'」。哪個線索讓你這樣判斷？');$('form').hidden=false;$('textarea').value='';
     };
    }
   });
  }
  $('.restart').onclick=intro;intro();
  $('form').onsubmit=async e=>{
   e.preventDefault();const reason=$('textarea').value.trim();
   if(!reason||!choice||$('form').hidden)return;
   $('form').hidden=$('.restart').hidden=true;el.scrollTop=0;
   const same=choice===c.a;
   put('.prompt',same?'預判和實戰一致，觀察出手時機。':'橘線是實戰走法，紅色虛線是你的選擇示意。');
   put('.actual',c.result);
   put('.explain','教練解說 · '+c.why+(same?'':c.other)+' 這是單次比賽案例，其他走法的結果無法確定。');
   put('.stats','全場數據 · '+gameLine(games[c.game-1])+' 上方時間為比賽鐘，非影片進度。');
   $('.film').href=c.video;put('.film','看 NHL 官方'+c.film+' ↗');
   $('.report').href=gameLink(c.game);$('.article').href=c.article;
   const fallback='本機複習 · '+g.cue+'。回看你寫的理由「'+reason+'」，有提到對手或隊友的位置嗎？';
   put('.coach',offline()?fallback:'AI 教練正在看你的理由…');
   $('.again').onclick=()=>{el.scrollTop=0;animate(true)};
   animate(true,()=>{$('.review').hidden=false});
   data.nhl=[...(data.nhl||[]),{code,video:c.video,time:c.time,same,date:Date.now()}].slice(-100);save();
   if(offline())return;
   const ac=ctrl=new AbortController(),timer=setTimeout(()=>ac.abort(),14500);
   const scene='走位理由｜'+bridge[code]+' NHL 2024 決賽第'+c.game+'戰。情境：'+c.ask+'。建議：'+c.a+'。實際結果：'+c.result+'。依據：'+c.why+'。替代選擇：'+c.other+'學員選：'+choice+'。對照實戰評論判讀，不要把不同選擇直接判錯。';
   try{
    const r=await request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},signal:ac.signal,body:JSON.stringify({scene,question:reason})});
    const result=await r.json();
    if(token===version)put('.coach',r.ok&&result.feedback?'AI 教練 · '+result.feedback:fallback);
   }catch{if(token===version)put('.coach',fallback)}finally{clearTimeout(timer)}
  };
 }
 const direct=()=>{const m=location.hash.match(/^#nhl(?:-(B[1-5]|\d\d))?$/);if(m)open([{code:m[1]||'05'}])};
 window.addEventListener('hashchange',direct);queueMicrotask(direct);
 return open;
}
