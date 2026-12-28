import {reviewReason} from './nhl-feedback.js';
import {pair,sampleIndex} from './save-sync.js';
import {timings,startTime} from './nhl-timings.js';
import {runDrill} from './save-drills.js';
import {prepareSave,detail,closeup,saveGuide} from './goalie.js';
import {tracking,edgeArt,defense} from './edge-rink.js';
import {events} from './nhl-events.js';
import {games,gameLine,gameLink} from './evidence.js';
import {byCode} from './curriculum.js';
const links=[
 ["https://www.nhl.com/video/edm-fla-tkachuk-scores-ppg-against-stuart-skinner-6374210556112","https://www.nhl.com/scores/htmlreports/20242025/PL030414.HTM"],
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
const originals=[
 {game:4,year:2025,time:'第 1 節 16:54–16:56',film:'撲救與補射',theme:'撲救後的第二點',codes:'06 14 16 17 36 37',savePlay:true,
 id:'2024030414',event:394,report:'https://www.nhl.com/scores/htmlreports/20242025/GS030414.HTM',score:[5,4],sog:[35,40],
 ask:'13 號 Reinhart 準備射門。守門員 Skinner 擋下第一球之後，下一個危險在哪裡？',
 a:'門側的 19 號可能先碰到反彈球',b:'球會留在門將身前，可先原地壓球',
 result:'16:54，Skinner 擋下 Reinhart 的腕射。16:56，Tkachuk 從門側補射，讓美洲豹以 2 比 0 領先。',
 why:'第一球擋住後，球仍往門側移動。守門員要找回球的位置，隊友則要留意第二名射手的桿面。',
 other:'只有在球仍在可控制範圍內時，才有機會原地壓球。',
 who:'守門員',focus:'G',alt:[545,153]},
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
].map((x,i)=>({...x,edgeKey:['44b','33e','34a','35a','35e','37a','37b'][i],video:links[i][0],article:links[i][1],codes:x.codes.split(' ')}));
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
// Only the scoring location is an event coordinate. Other positions are teaching diagrams.
const families=['B1 B2 04 08 22 25 28 30 32 38','B3 06 10 11 14 36 39 40','B4 01 02 03 07 19 20 21 26 27 33 35','B5 05 12 13 15 16 17 23','09 18 24 29 31 34 37'].map(v=>v.split(' '));
const names={wrist:'腕射',snap:'快射',slap:'大力擊射',backhand:'反手射門','tip-in':'桿面改向',deflected:'折射'};
const labels={EDM:'油人',FLA:'美洲豹'};
const side=y=>y<132?'上側':y>168?'下側':'中路';
function makeCase(v){
 const {code,ask,why,style,period,x,y}=v;
 const X=Math.round(300+250*x/89),Y=Math.round(150-2.8*y);
 const dir=Y>150?1:-1;
 const rush=style==='rush',wide=style==='wing'||style==='high',tip=style==='tip',loose=style==='rebound',solo=style==='solo';
 const wall=150+dir*98,deep=150-dir*74;
 const start=rush?[257,150+dir*54]:[Math.max(404,X-(wide?26:69)),wide?wall:deep];
 const freeze=rush?[353,150+dir*30]:[Math.max(408,X-43),Math.round((start[1]*2+Y)/3)];
 const pre=[Math.round((freeze[0]+X)/2),Math.round((freeze[1]+Y)/2)];
 const A=[...start,...freeze,...pre,X,Y,Math.min(X+10,536),Y];
 const B=rush?[290,deep,363,deep,423,deep,470,deep,495,deep]:[416,wall,439,wall,458,wall,470,wall,479,wall];
 const D=rush?[312,150,380,139,427,149,446,150-dir*38,455,150-dir*38]:[475,150,482,150,490,150-dir*22,493,150-dir*44,501,150-dir*45];
 const P=solo?[...start,...freeze,...pre,X,Y,550,150]:loose?[465,deep,507,150-dir*16,Math.round((X+507)/2),Y,X,Y,550,150]:[...B.slice(0,4),Math.round((B[2]+X)/2),Math.round((B[3]+Y)/2),X,Y,550,150];
 const alt=wide?[515,150]:[410,wall];
 // Derive both the prompt and the review from the same event location.
 const lowAngle=x>=75&&Math.abs(y)>15;
 const zone=side(Y)+(lowAngle?'門側小角度':X>=511?'門前':X<463?'外圍':'得分圈附近');
 const a=lowAngle?'在'+zone+'出手':X>=511?'靠向門前'+side(Y):'在'+zone+(X<463?'找射線':'出手');
 const b=wide?'繼續靠向門前中央':'留在'+side(wall)+'外圍';
 const time=(period<=3?'第 '+period+' 節':'延長第 '+(period-3)+' 節')+' '+v.time;
 const result=labels[v.team]+' '+v.name+' 從'+zone+'以'+names[v.type]+'得分。'+(v.assists.length?'助攻 · '+v.assists.join('、')+'。':'官方未列助攻。');
 const prior=v.prior?'前一事件 · '+v.prior+'。':'';
 return {...v,time,theme:style,film:'進球片段',who:'A',focus:'A',codes:[code],a,b,result,why,
  ask:prior+ask+' 預判橘色 A 的最後出手點。',
  other:wide?'再往門前移動，可能錯過當下的射線。':'留在外圍可以接應，但離球門更遠。',
  alt,A,B,D,P,article:'https://www.nhl.com/scores/htmlreports/'+v.season+'/PL'+String(v.id).slice(-6)+'.HTM',
  report:'https://www.nhl.com/scores/htmlreports/'+v.season+'/GS'+String(v.id).slice(-6)+'.HTM'};
}
export const dedicated=events.map(makeCase);
export const cases=[...dedicated,...originals];
export function choose(rows,history=[],checks={}){
 const ranked=rows.map(({code,miss})=>{
  const w=checks[code]||{},recent=history.filter(h=>h.code===code).slice(-3);
  const last=recent.at(-1);
  const score=(miss?6:0)+(w.due?3:0)+(w.grade==='wrong'?2:w.grade==='partial'?1:0)+
   recent.filter(h=>!h.same||h.grade==='wrong'||h.grade==='partial').length*2-(history.at(-1)?.code===code?1:0);
  return {code,score,seen:!!last,weak:!!(miss||w.due||last&&(last.grade==='wrong'||last.grade==='partial'||!last.same)),reason:w.reason,focus:last?.focus};
 }).filter(r=>byCode.has(r.code)).sort((a,b)=>b.score-a.score);
 const r=ranked[0];if(!r)return;
 const primary=dedicated.find(c=>c.code===r.code);
 if(!r.seen)return {...r,c:primary};
 const family=families.find(f=>f.includes(r.code));
 const pool=cases.filter(c=>c.codes.includes(r.code)||r.weak&&c.code&&family.includes(c.code));
 const weight=c=>{
  const idx=history.findLastIndex(h=>h.video===c.video);
  const timing=r.focus==='timing'||r.reason===1;
  const fits=timing?['rebound','rush','tip'].includes(c.theme):['side','pass','wing'].includes(c.theme);
  return (idx<0?100:Math.min(60,history.length-idx)*4)+(fits&&r.weak?3:0)+(c===primary?2:c.codes.includes(r.code)?1:0);
 };
 return {...r,c:pool.sort((a,b)=>weight(b)-weight(a))[0]};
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
 if(c.code&&t>=3){
  const [x,y]=xy(c.A,3);
  s+='<circle cx="'+x+'" cy="'+y+'" r="22" stroke="#ac4213" stroke-width="4" fill="none" stroke-dasharray="5 4"/>';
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
 <div class="drill" hidden></div><div class="standard"><small class="meta"></small><p class="linkage"></p>
 <svg viewBox="0 0 600 300" role="img" aria-label="往右進攻的戰術示意" style="display:block;width:100%"></svg>
 <input class="scrub" type="range" min="0" step="1" aria-label="逐格檢查 NHL 追蹤" style="width:100%;height:28px;accent-color:#006961" hidden><small class="legend"></small><div class="saveSteps" hidden></div><p class="prompt" aria-live="polite"></p>
 <div class="options"></div>
 <form hidden><textarea required maxlength="240" placeholder="我看到…所以…" aria-label="走位理由"></textarea>
 <small class="privacy"></small><button>送出理由，看實戰對照</button></form>
 <div class="review" hidden><p class="actual"></p><p class="readout"></p><details class="method"><summary>追蹤來源與限制</summary><small class="limits"></small><a class="source light" target="_blank" rel="noopener noreferrer">NHL Gamecenter · EDGE 回放 ↗</a></details><p class="explain"></p><p class="coach" role="status"></p>
 <button class="again light">重播戰術對照</button>
 <a class="film" target="_blank" rel="noopener noreferrer"></a>
 <small class="stats"></small><a class="report light" target="_blank" rel="noopener noreferrer">NHL 官方數據表 ↗</a>
 <a class="article light" target="_blank" rel="noopener noreferrer">比賽事件紀錄 ↗</a><button class="done">完成挑戰</button></div>
 <button class="restart light">重看開場</button></div>`;
 const $=s=>el.querySelector(s),put=(s,v)=>$(s).textContent=v;
 let movie,stopDrill,frame,ctrl,version=0;
 const close=()=>el.close();
 $('.close').onclick=$('.done').onclick=close;
 el.onclose=()=>{if(el.open)return;movie?.();movie=null;stopDrill?.();version++;ctrl?.abort();cancelAnimationFrame(frame);if(location.hash.startsWith('#nhl'))history.replaceState(null,'',location.pathname+location.search);};
 function open(rows,direct=false){
  if(el.open)return;
  $('.standard').hidden=false;$('.drill').hidden=true;const match=direct==='save'?{c:originals[0],code:'37'}:direct?choose(rows):choose(rows,data.nhl,data.checks);if(!match)return;
  const {c,code}=match,g=byCode.get(c.code||code);
  const token=++version;
  let choice;
  el.showModal();el.scrollTop=0;
  const title=c.matchTitle||((c.year||2024)+' 史丹利盃決賽 · 第 '+c.game+' 戰');
  const opponent=c.matchTitle?'鴨隊':'美洲豹';
  put('.meta',title+' · '+c.time);
  put('.linkage',c.savePlay?'撲救判讀 · 第一球之後，誰能先碰到球？':code+(match.weak?' 補強':' 實戰')+' · '+(c.code&&c.code!==code?'換情境 '+c.code+' · ':'')+(c.code==='19'?'觀察快攻時守方如何封住中路':c.code?byCode.get(c.code).cue:bridge[code]));
  const edge=tracking(c),missing=edge&&!edge.players.some(r=>r[0]==='a');
  const svg=$('.standard svg'),scrub=$('.scrub');
  scrub.hidden=true;
  const panel=$('.saveSteps');
  panel.hidden=true;
  if(c.savePlay)prepareSave(panel,scrub);
  function paint(f,reveal){
   const zoom=c.savePlay&&reveal&&f>=33;
   svg.setAttribute('viewBox',zoom?'480 85 120 98':'0 0 600 255');
   svg.innerHTML=zoom?closeup(edge,f):edgeArt(c,f,reveal&&choice===c.b);
   if(c.savePlay&&reveal)put('.moment',detail(edge,f));
  }
  if(edge){
   scrub.max=edge.end;
   scrub.oninput=()=>{cancelAnimationFrame(frame);paint(Number(scrub.value),true)};
  }
  svg.setAttribute('viewBox',edge?'0 0 600 255':'0 0 600 300');
  $('.method').hidden=!edge;$('.method').open=false;
  put('.legend',c.savePlay?'NHL EDGE · 雙圈 74 號是門將，綠色 13 號先射，橘色 19 號在門側。黑線是球路。':edge?'NHL EDGE · '+edge.team+' 往右攻。'+(missing?'缺 '+edge.number+' 號射手軌跡，僅標出手點。':'橘色 '+edge.number+' 號，綠色隊友，灰色守方。')+'黑線是球路，取樣點之間以動畫補足。'+(edge.lost?'缺幀處不連線。':''):'教學示意 · 此撲救無逐幀追蹤，所有位置及路線均為推演。');
  if(edge){
   $('.source').href=edge.url;
   put('.limits',(c.savePlay?'第一射與補射都有事件紀錄，門將觸球時刻由冰球位置估算，沒有手套或護腿的個別座標。':'')+'在官方賽事頁選同一節次與時間的 EDGE | Goal Visualizer。追蹤約每秒 10 筆，統一往右進攻。短線顯示近期移動，雙圈是守門員。拖動時間軸可逐格看，紫色點線連接停格時距射手最近、兩個時點皆有資料的守方非門將。停格與出手時刻為估算，橘圈是官方事件點。追蹤可能含換人中的球員。球線不代表已確認每次觸球、傳球意圖或球的高度。防守目的與紅色假設均未核實。');
  }
  put('.readout',edge?'官方影片說明／賽報 · '+edge.note+'。'+defense(edge):'本球只有影片及賽事紀錄可核對。');
  put('.privacy',offline()?'本機對照，不上傳理由。':'理由送至 Cloudflare 分析，請勿填寫個資。');
  $('.review').hidden=true;$('.restart').hidden=false;
  const animate=(reveal,finish)=>{
   cancelAnimationFrame(frame);
   const start=performance.now(),end=reveal?4:1;
   function step(now){
    if(!el.open||version!==token)return;
    const t=Math.min(end,(reveal?1:0)+Math.max(0,now-start)/(reveal?1500:2800));
    if(edge){
     const f=reveal?edge.pause+(edge.end-edge.pause)*(t-1)/3:edge.pause*t;
     scrub.value=Math.round(f);
     paint(Math.min(edge.end,f),reveal);
    }else draw(svg,c,t,reveal&&choice===c.b);
    if(t<end)frame=requestAnimationFrame(step);else finish?.();
   }
   step(start);
  };
  let revealed=false;
  function intro(){
   $('.options').replaceChildren();$('form').hidden=true;
   put('.prompt',c.savePlay?'看 74 號門將和身旁的 19 號。':missing?'觀察冰球與防守者，預判出手區。':edge?'看 '+edge.number+' 號與守方的距離，想想下一步。':'觀察橘色的'+c.who+'，想想下一步。');
   animate(false,freeze);
  }
  function freeze(){
    if(revealed||choice)return;
    $(".options").replaceChildren();
    put('.prompt','停格 · '+(edge?c.ask.replace('橘色 A',edge.number+' 號').replace(/\b[AB]\b/,edge.number+' 號'):c.ask));
    for(const a of Math.random()<.5?[c.a,c.b]:[c.b,c.a]){
     const btn=document.createElement('button');btn.textContent=a;$('.options').append(btn);
     btn.onclick=()=>{
      movie?.hold();choice=a;$('.options').replaceChildren();put('.prompt','你選「'+a+'」。哪個線索讓你這樣判斷？');$('form').hidden=false;$('textarea').value='';
     };
    }
  }
  const clock=timings[c.video];
  if(clock&&edge){
   put('.limits','本堂對照「'+clock.action+'」。'+clock.caveat+' '+$('.limits').textContent);
   movie=pair($('.standard'),null,edge,c.video,t=>{
    scrub.value=sampleIndex(t,revealed?edge.end:edge.pause);paint(t,revealed);
   },()=>cancelAnimationFrame(frame),{
    start:startTime(clock),duration:clock.duration,clock,
    notes:['觀察 '+edge.number+' 號與防守者的距離。',c.a,c.why],
    begin(){if(!choice&&!revealed){$('.options').replaceChildren();put('.prompt','看球與防守者，停格後預判。')}},
    freeze
   });
  }
  $('.restart').onclick=()=>{choice=null;$('form').hidden=true;if(!movie?.restart())intro()};intro();
  $('form').onsubmit=async e=>{
   e.preventDefault();const reason=$('textarea').value.trim();
   if(!reason||!choice||$('form').hidden)return;
   $('form').hidden=$('.restart').hidden=true;el.scrollTop=0;
   const same=choice===c.a;
   if(c.savePlay)put('.legend','門前放大 · 藍線第一射、金線反彈、紅線補射。分段為估算，拖動看 EDGE 取樣，非影片幀。');
   put('.prompt',c.savePlay?'教練提醒｜'+saveGuide+'':edge?(same?'預判符合實戰。':'紅色為你的假設，未經追蹤驗證。')+(missing?'射手軌跡缺失，請看黑色球線與橘圈。':'比較橘色走位與灰色防守反應。'):'路線為示意，請對照官方撲救影片。');
   put('.actual',c.result+(c.at?' 此球後油人 '+c.at[0]+' 比 '+c.at[1]+' '+opponent+'。':''));
   put('.explain','戰術判讀（推論） · '+c.why+(same?'':c.other)+' 這是單次比賽案例，其他走法的結果無法確定。');
   put('.stats','全場數據 · '+(c.score?'油人對'+opponent+'，終場 '+c.score.join(' 比 ')+'，射正 '+c.sog.join(' 比 ')+'。':gameLine(games[c.game-1]))+' 時間為節內比賽時間，非影片進度。');
   $('.film').href=c.video;put('.film','看 NHL 官方'+c.film+' ↗');
   $('.report').href=c.report||gameLink(c.game);$('.article').href=c.article;
   const context={choice,reason,number:edge?.number,why:c.why,theme:c.theme};
   const local=clock&&reviewReason(context,null);
   const fallback=local?'本機複習 · '+local.feedback:'本機複習 · '+(clock?.action||g.cue)+'。回看你寫的理由「'+reason+'」，有提到對手或隊友的位置嗎？';
   $('.coach').dataset.grade=local?.grade||'';put('.coach',offline()?fallback:'AI 教練正在看你的理由…');
   revealed=true;
   $('.again').onclick=()=>{el.scrollTop=0;if(movie)movie.review();else animate(true)};
   if(movie){$('.review').hidden=false;scrub.hidden=false;movie.review()}else
   animate(true,()=>{$('.review').hidden=false;scrub.hidden=!edge;panel.hidden=!c.savePlay});
   const record={code,video:c.video,time:c.time,same,date:Date.now()};data.nhl=[...(data.nhl||[]),record].slice(-100);save();
   if(local){record.grade=local.grade;record.focus=local.focus;save()}
   if(offline())return;
   const ac=ctrl=new AbortController(),timer=setTimeout(()=>ac.abort(),14500);
   const scene='走位理由｜課程'+(c.code||code)+'：'+(clock?.action||g.cue)+'。'+(match.weak?'請針對之前的弱點，提醒觀察'+(match.focus||['防守與空間','傳球時機','位置'][match.reason]||'空間')+'。':'')+' NHL '+title+'。情境：'+c.ask+'。建議：'+c.a+'。實際結果：'+c.result+'。'+(edge?edge.note+'。'+defense(edge):'沒有球員追蹤資料。')+(clock?'只評論本球可見的動作。'+clock.caveat+'勿宣稱精準幀或意圖。':'')+(c.savePlay?saveGuide:'')+'不要推斷未核實的動作與意圖。依據：'+c.why+'。替代選擇：'+c.other+'學員選：'+choice+'。選項符合結果也可能理由不足。只肯定學員明說的線索，不補造球速、意圖或未提到的判斷。若理由錯誤，先說錯在哪裡，再教他怎麼改。上、下是動畫方向，左右依進攻方向。不要把條件省略成絕對禁令，不要把推論當實際動作。';
   try{
    const r=await request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},signal:ac.signal,body:JSON.stringify({scene,question:reason})});
    const raw=await r.json();
    const result=clock?reviewReason({...context,scene},raw):raw;
    if(r.ok&&result?.grade){record.grade=result.grade;record.focus=result.focus;save()}
    if(token===version&&r.ok&&result?.grade)$('.coach').dataset.grade=result.grade;
    if(token===version)put('.coach',r.ok&&result?.feedback?'AI 教練 · '+result.feedback:fallback);
   }catch{if(token===version)put('.coach',fallback)}finally{clearTimeout(timer)}
  };
 }
 const direct=()=>{
  const stop=location.hash.match(/^#nhl-stop([123])$/);
  if(stop){
   movie?.();movie=null;version++;cancelAnimationFrame(frame);ctrl?.abort();stopDrill?.();
   $('.standard').hidden=true;$('.drill').hidden=false;
   if(!el.open)el.showModal();
   stopDrill=runDrill(el,Number(stop[1])-1,{request,offline,data,save});
   return;
  }
  if(el.open&&!$('.drill').hidden){stopDrill?.();el.close()}
  if(location.hash==='#nhl-save')return open([],'save');const m=location.hash.match(/^#nhl(?:-(B[1-5]|\d\d))?$/);if(m)open([{code:m[1]||'05'}],true)};
 window.addEventListener('hashchange',direct);queueMicrotask(direct);
 return open;
}
