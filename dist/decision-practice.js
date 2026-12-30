import {recallDue,conceptFor} from './recall.js';
// Alternate cases are deliberately keyed by stable curriculum code.
export const variants=new Map(`B1|傳完球後，守方轉頭看球，門前沒人跟你。怎麼做|切進空檔亮桿|原地等球回來|對手失去對你的視線|傳完球必須直線前進
B2|兩條接應線已分開，但近端隊友被貼住。先找誰|遠端線路清楚的隊友|最近的隊友|防守桿碰不到那條傳線|距離越遠一定越好
B3|隊友還沒趕回來，對方只有一人，正帶球從中間直衝你家球門。你要先守哪裡|站在拿球的對手和自家球門之間|留在遠側邊線|沒人去守帶球直衝的對手|邊線永遠不需要管
B4|我方剛搶回球，你在遠側無人看守。先做什麼|拉出能接第一傳的角度|繼續退到自家門後|球權已經換回來|每次換手都要往後退
B5|攻擊方向沒變，但防守桿從中間移到邊路。重新看哪裡|剛才被封的中路|照上一題繼續走邊路|可用通道會跟著防守移動|中路永遠最安全
26|兩翼已經分開，中間沒有人接短傳。中鋒去哪裡|留在中路錯開深度|貼到左翼身邊|中間缺少連接兩邊的人|三個前鋒要排成直線
12|球在身體外側，對方突然伸桿逼近。下一拍呢|把球收近護住|再向外推遠|球離身太遠難及時變向|控球時球越近越好
15|停穩護住球後，追兵繞到背後，前方隊友空了。接著呢|抬頭確認傳線再出球|一直背對隊友|壓力改變後有了出口|停下後不能再帶球
31|偏球已慢下來，球桿能直接碰到。要先碰腳嗎|直接用桿接管|特地踢到另一隻腳|可省去一次多餘觸球|腳下的球一定不能接
04|你已甩開盯人，持球隊友能看見你的桿面。怎麼配合|保持移動準備接回傳|滑到防守者身後遮住自己|回傳線已經打開|傳球後必須接回同一顆球
22|你已亮桿，防守者卻轉身堵在傳球線上。接著呢|再橫移拉出新角度|站著舉高球桿|看得到人不代表球能通過|舉桿就能迫使對手退開
17|球已繞出障礙，門前射線清楚。還要多繞一圈嗎|穩住後把握出手機會|再繞回障礙後|出手線已經打開|繞得越遠角度一定越大
23|回傳點被封，門將移開近柱，近側有空間。先看哪裡|重新評估近柱射線|仍回傳穿過對手|守門員的位置已改變|窄角一定要傳
06|對手沿牆推進，隊友已守住門前。你在持球側怎麼退|守內側並跟著調整距離|直接轉身只看球門|仍要限制持球者內切|隊友回防後可以不看球
05|唯一後衛貼上持球人，遠側隊友亮桿且中間暢通。怎麼辦|把球送到遠側隊友前方|繼續向後衛身上帶|後衛放開了橫傳路線|二打一只能橫傳
13|假動作使對手的桿移到正手側，另一側空了。怎麼辦|反手帶到空側|繼續撞向桿尖|防守者重心和球桿已偏向一側|反手一定比正手快
14|攻方加速直攻，正在縮短和你的距離。你怎麼調整|倒滑跟速守住內側|停住等他靠近|要避免被速度甩開|要盡量離球越遠越好
36|對手假裝折返，髖部仍沿牆向前。該怎麼守|維持內側跟滑|立刻往反方向衝|對手還沒真正換方向|防守只要看肩膀
10|守方已有人接管門前，持球者從近柱繞出。近側守將先顧哪裡|封住繞柱到門前的通道|跟遠柱隊友站一起|近柱出現直接攻門路線|門後持球者永遠沒有威脅
11|後衛剛搶回球，高位傳線暢通。邊鋒先做什麼|轉身亮桿接第一傳|仍背對球守著對手|球權已改變|邊鋒只能留在高位
03|同側邊鋒無人逼近，門後反而有人追。第一傳怎麼選|先用同側出口|固定繞門換邊|近端有清楚的傳球線|出區一定要先過門後
01|爭球乾淨回到後衛，中鋒前方有人封路。怎麼幫忙|回繞成為短傳點|直接離開後衛視線|後衛需要下一個出口|贏了爭球就不會再失球
02|邊鋒接球後前方空，回做線被封。怎麼走|沿空側推進|勉強往後回傳|壓力來自後方|重新組織必須回傳
28|下一人已面向你亮桿，追兵正靠近。何時傳|趁通道還在就送出|等追兵堵住才傳|接球者已準備好|只要到了預定位置就得傳
30|後手隊友已叫球並接穩。原持球人接著呢|離開交叉點拉開角度|轉身再搶同一顆球|球權已交接|留球後兩人應該一起跟球
27|隊友還在藍線外，防守者先堵外側，中間空了。先看哪條路|中路能否控球通過|照原計畫硬走外側|防守移動改變了進區線|只要沒越位就必須走中路
19|追兵緊跟，另一側出口沒人。怎麼利用球網|貼近球網轉向空側|繞大圈滑回追兵面前|球網讓追兵需要繞路|門後能永久避開壓力
29|球打到底板後彈得較快，快要越過接球點。怎麼辦|提前移到球的行進線|回到原本慢球落點|接應時間跟球速有關|打板後速度一定相同
16|斜拉後防守桿已落後，射門線清楚。下一步呢|抬頭確認目標後出手|再拉回被封的一側|短暫射門窗已出現|做完假動作就必須傳
18|球正好進入接射區，桿面已準備好。如何利用時間|順勢直接出手|多停一拍再調整同一角度|接球前已做好準備|任何來球都能直接射
09|高位準備直接接射，門前隊友已站好。第二位前鋒去哪|拉開到射線外接第二拍|堵在高位射手前面|保留出手線也保留接應|門前越多人越有利
25|防守桿移到另一側，你已能看見傳球者。先做什麼|在空側亮桿準備接球|移回防守桿後方|接球線已打開|離球門越近一定越好
37|球從護腿彈向你這側，門將還沒控制住。先做什麼|移向鬆球找補射角度|轉身準備爭球|冰球依然可以爭取|射門後一定會停表
38|守方往持球人靠，遠側射線清楚。接應者何時準備|球傳出前先亮桿|等球停在腳邊再轉身|門將橫移的時間有限|所有橫傳都要大力揮桿
32|防守者收桿，隊友面前有一條暢通冰面。怎麼傳|優先平傳到桿面|仍刻意挑高|平傳已可直接接管|越高越容易接
21|邊鋒已控穩，另一名隊友留在球後。後衛能做什麼|錯開角度加入下一傳|擠到持球人的同一條線|後方已有保護|出區後兩人要排成一列
33|三名追兵有一人退到中路堵回傳。後衛怎麼改|留在可回做的後方位置|照原路直插被堵的中路|回傳通道已改變|深追人數不影響出口
08|門後通道空了，高位有人保護。低位怎麼配合|反向送到另一側接應者|三人同時追進角落|能把球移出壓力側|門後傳球一定安全
34|對手全壓到牆邊，遠側藍線暢通。先看哪裡|遠側高位接應點|持續往人群塞球|守方集中在一側|爭球回撥一定要直接射
07|第一人已堵住中間出口，第二人該看哪裡|門後或另一側出口|貼著第一人追同一點|第一人已處理一條路線|前壓只要比誰快
35|第三前鋒已補高位，對手沿牆接球不穩。後衛怎麼辦|從內向外縮短距離|和補位者一起退到底線|有後援也有施壓時機|後衛任何時候都該壓上
39|你已回到中路，對手正準備橫傳。先做什麼|封住前方接球線|轉身追剛才漏掉的人|眼前的傳線威脅更直接|失位後只能追原來的人
40|球已離桿傳向牆邊，中鋒封住回傳。近側翼怎麼動|向牆邊接球者靠近|仍停在原位看球|傳球已觸發夾擊條件|第一人永遠單獨追球
24|守方縮在門前，高位隊友有清楚射線。中路怎麼幫|錯開射線保留短傳點|退到射手正前方|既能接球又不擋出手|中路球員只能站在射線上
20|側牆漏接，隊友已補住中路。最近的人可以怎麼做|靠近鬆球限制對手|四個人一起追到牆邊|有人補位才有施壓空間|一人出壓就要全員跟上`.split('\n').map(line=>{
 const [code,q,yes,no,why,misconception]=line.split('|');
 return [code,{q,yes,no,why,misconception}];
}));
export const reasons=['只注意球，漏看其他人','沒看出該何時移動','不確定，靠猜的'];
export const prompts=['先找防守者和能接球的隊友，再看球。','先看變化前後的差別，再決定何時動。','先排除一個選項，想想這樣走會漏掉哪條線。'];
export function dueUnit(data,bank,rank){
 const recall=recallDue(data,bank,rank);
 if(recall)return {recall};
 const due=[];
 const seen=new Set();
 for(const b of bank){
  const code=b.guide?.code;
  if(!code||seen.has(code)||b.rank>rank)continue;
  seen.add(code);
  if(data.concepts?.[conceptFor(code)]?.next)continue;
  let local;
  try{local=JSON.parse(localStorage.getItem('courtIQ.transfer.v1.'+code))}catch{}
  const r=data.checks?.[code];
  const completed=data.concepts?.[conceptFor(code)]?.completed;
  if(completed&&r&&r.when<=completed&&r.due)continue;
  if(r?.due||local?.last===false)due.push({code,when:r?.when||0,reason:r?.reason??2});
 }
 return due.sort((a,b)=>a.when-b.when)[0];
}
export function scheduleReview(session,bank,due){
 if(!due)return session;
 if(due.recall){
  const recall=due.recall,idx=bank.findIndex(b=>b.uid===recall.uid);
  const found=session.tasks.findIndex(t=>t.idx===idx);
  if(found>=0)session.tasks.splice(found,1);else session.tasks.pop();
  session.tasks.unshift({idx,n:bank[idx].n,id:recall.id,uid:recall.uid,recall,weak:true,reviewReason:recall.reason});
  return session;
 }
 const existing=session.tasks.findIndex(t=>bank[t.idx].guide?.code===due.code);
 const idx=bank.findIndex(b=>b.guide?.code===due.code);
 if(idx<0)return session;
 const b=bank[idx],id=b.focus||b.l.defaultRole||Object.keys(b.l.roles)[0];
 const review=existing<0?{idx,id,uid:b.uid,n:b.n}:session.tasks.splice(existing,1)[0];
 if(existing<0)session.tasks.pop();
 session.tasks.unshift({...review,reviewReason:due.reason,weak:true});
 return session;
}
export function recordDecision(data,code,check,now=Date.now()){
 data.checks??={};
 const old=data.checks[code];
 const due=!!(check.failed||check.missedMotion||!check.action||!check.explanation);
 data.checks[code]={due,when:now,reason:check.reason??old?.reason??2,attempts:(old?.attempts||0)+1,
  firstAttempt:check.firstAttempt,grade:check.grade,usedChoices:!!check.usedChoices,variant:check.variant,action:check.action,explanation:check.explanation,verified:!due&&!check.usedChoices&&check.grade==="clear"};
 const key='courtIQ.transfer.v1.'+code;
 try{
  const r=JSON.parse(localStorage.getItem(key))||{};
  if(!r.tries)r.first=check.action;
  r.last=check.action&&check.explanation;r.tries=(r.tries||0)+1;
  localStorage.setItem(key,JSON.stringify(r));
 }catch{}
}

const explanations=`防守者還跟著你，直切會把他帶到傳線上
兩條接應線重疊時，一支桿就能同時封住
門前還有另一名對手等著接球
離球遠的人有時間先保護中間
換邊後左右會變，球門和防守者才是依據
兩翼內收會讓外側缺少接球點
推遠後仍要比對手先碰到球
身體要隔在球和追兵之間
靠牆側已有人逼近，球需要留在能控制的空側
對手仍跟著切入者，回傳容易被攔
接球桿面被遮住，隊友看不清傳球目標
人過了障礙，球到球門的路仍被擋住
原本出手角度被封，後援能改變進攻方向
傳出球的人仍能在門前接回傳
後衛堵住橫傳，持球人還有射門空間
對手沒有移桿，原本的障礙還在
攻方慢下來，繼續退會讓出出手空間
對手真的改變方向，原來的路線已經失效
另一位後衛已跟住球，遠柱仍需要保護
角落已有人處理，高位可能接到回傳
同側已被貼住，門後有人接應
爭球尚未分出球權，提前離開會少人搶球
前進路線被堵，後方仍有支援
隊友還沒準備好接球，盲傳容易失去球權
後手還沒到，留球會讓對手先碰到
隊友已先進區，需要先回到藍線外
遠側出口已被第二名追兵封住
反彈速度降低，球可能到不了原本的位置
防守桿仍擋在球與球門之間
偏到腳後的球不在穩定出手範圍
門前已有隊友，第二個人可保留另一條傳線
防守桿擋住原接球點，需要繞開桿尖
守門員已控制住球，沒有可補射的鬆球
橫傳被封，改變深度能重新拉出角度
越過桿後還需要空間讓球落下
隊友還在爭球，失球時需要後援
隊友尚未控穩球，插上會失去後方支援
門後路線已經被封住，高位仍能接應
藍線橫傳被堵，失球可能直接形成反攻
第一人已被過，中間需要最後一層保護
第三前鋒還在低位，壓上會留下空檔
已追不上球，仍有機會切斷下一傳
球還沒離開中路，先向外移會漏掉中間
兩人站在同一條線會讓傳球目標重疊
對手控穩球且中路無人補位，出壓會漏人`.split('\n');
export function variation(item,alternate){
 const v=variants.get(item.code),why=explanations[item.order-1];
 return alternate?{...v,other:why}:{q:item.question,yes:item.correct,no:item.trap,why,other:v.why};
}
export function repair(reason,item,alternate=false){
 const v=variation(item,alternate);
 if(reason===0)return {question:'先把視線移開冰球。這次要檢查哪個條件？',right:item.cue,wrong:'只看持球者最後滑到哪裡'};
 if(reason===1)return {question:v.q+'？先確認哪個條件？',right:v.why,wrong:'等動畫結束再照著終點移動'};
 return {question:'先排除一個不合適的動作。'+v.q+'？哪個選項要先排除？',right:v.no,wrong:v.yes};
}
