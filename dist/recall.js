// Progress is indexed by tactical cue, independent of the course and its saved role.
const groups=[
 ['讀取傳球線','B1 B2 04 22 28 30 29 32 25 38','return covered challenge wall reverse pressure'],
 ['出手前找空間','17 23 05 16 18 09 37','lane challenge covered return shot rebound'],
 ['內線防守與交接','B3 06 14 36 10 11 39 40 20','cut carry inside front-covered far-post-handoff'],
 ['球權轉換與後援','B4 B5 26 03 01 02 21 33 34 07 35 24 08','layer outlet wide pressure reverse guard'],
 ['受壓時控球與擺脫','12 15 31 13 27 19','covered lane return open pressure reverse']
];
export const conceptFor=code=>groups.findIndex(([,codes])=>codes.split(' ').includes(code));
export const conceptName=i=>groups[i][0];
// Use a different player perspective on a real animated branch, then test the decision.
const scenarios=`return|give-and-go/return|C|守方轉頭看左翼，你剛傳完球。下一步呢|移出防守者身後，亮桿接回傳|留在剛才傳球的位置|守方視線離開我，移動能打開新傳線|傳完球就不需要再動
covered|give-and-go/covered|LW|中鋒被人貼著切入，你拿球。怎麼處理|先護球再找空側出口|照原定路線塞給中鋒|跟防者仍在回傳路線上|只要中鋒切入就一定能接球
challenge|two-on-one/challenge|RW|唯一後衛靠向左翼，你在另一側。怎麼幫他|在遠側亮桿，跟著持球人前進|靠過去和持球人走同一條線|後衛上搶讓出遠側接球角度|兩人距離越近越能拉開防守
lane|two-on-one/lane|LW|後衛留在兩名前鋒之間，你帶球有射線。怎麼辦|保留自己出手的角度|直接橫傳穿過後衛球桿|橫傳被封，但眼前還能射門|二打一必須先傳球
wall|zone-breakout/wall|LD|同側隊友沒人盯，門後有追兵。第一傳往哪裡|交給同側邊鋒|帶向門後追兵|同側接球線清楚，可避開壓力|出區第一傳一定要換邊
reverse|zone-breakout/reverse|C|邊鋒被貼住，後衛準備反向出球。中鋒怎麼接應|低位跟著球移動，保留短傳|提前離開防區等長傳|壓力迫使後衛換邊，仍需要近端出口|隊友換邊就不需要中間接應
pressure|post-up-regroup/pressure|C|邊鋒剛接球就被上搶，你能幫什麼忙|滑到內側提供短傳|往同一側板牆擠過去|上搶壓縮邊路，內側有短傳空間|拿球的人受壓時大家應該靠牆
open|post-up-regroup/open|LW|對方收在中間，你沿牆前方沒有阻擋。怎麼走|沿外側控球前進|硬切進人群|守方內收留下空的邊路|拿球就要立刻切中
cut|defensive-side/cut|LD|對方傳出後立即切向門前，你原本在他內側。先顧誰|跟住無球切入者|只跟新持球者走|原持球人還能接回傳攻門|傳完球的人不再是威脅
carry|defensive-side/carry|C|對手繼續沿牆帶，後衛已在跟。中鋒怎麼補|退在內側保護中路|追到牆邊重複盯人|外側有人守，中路仍可能被切入|兩人追同一人最能守住中路
inside|defensive-side/practice-009|RD|另一名後衛在近側封住內切，你在遠側。留意哪裡|遠柱與橫傳路線|跟到近側一起撲球|弱側仍有人可能接球|球在牆邊就不用管門前
front-covered|center-net-front/front-covered|C|後衛已跟著對手到門後，你還要追過去嗎|接管門前的無球對手|一起追往門後|隊友已管球，門前缺人盯防|兩人都跟球才不會漏人
far-post-handoff|center-net-front/far-post-handoff|RD|對方繞往遠柱，中鋒已接管門前人。你守哪裡|移到遠柱出口接手|和中鋒一起貼住門前人|繞出來的持球者能直接威脅遠柱|門前有人就不用看出口
layer|two-on-one/lane|C|兩名前鋒在前，後衛堵住橫傳，你是第二波。怎麼支援|稍後跟進，保留回做點|直接超過兩名前鋒|前線受阻時球後仍需接應|支援必須滑到球前面
outlet|give-and-go/covered|LD|前方回傳被封，左翼仍在控球。你在後方怎麼幫忙|保留後方能接回傳的角度|衝進中鋒已被盯住的路線|持球者需要安全的第二個出口|只要向前衝就有後援
wide|give-and-go/return|RW|左側兩人正在配合，對手已經向那邊靠攏。遠側怎麼走|拉開寬度等待轉移|也靠向左側拿球|遠側寬度能提供另一條傳線|所有人聚在球旁才有配合
guard|zone-breakout/wall|RW|後衛傳向同側，對方往球側靠攏。另一邊的你怎麼接應|留出另一側推進通道|直接貼到第一接球者身後|守方向球移動時，另一側仍需要出口|第一傳成功就可以放棄另一側
shot|practice-029/practice-029|RW|守方撲向持球者，遠側可以接射。何時亮桿|球傳來前先準備|球停在腳下再準備|射門窗會隨門將橫移縮小|等球停穩才知道要站哪裡
rebound|practice-028/practice-028|LW|對手封近側，遠側隊友準備搶第二拍。看哪裡|看低射遠側是否有空間|不看封線就射向人群|遠側有隊友準備處理反彈|每次低射都保證有反彈`.split('\n').map(line=>{
 const [key,uid,id,q,yes,no,why,other]=line.split('|');
 return {key,uid,id,q,yes,no,why,other};
});
export const situation=key=>scenarios.find(s=>s.key===key);
export function localDay(now=Date.now(),add=0){
 const d=new Date(now);d.setDate(d.getDate()+add);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function recallDue(data,bank,rank,now=Date.now()){
 const records=Object.entries(data.concepts||{}).filter(([i,r])=>groups[i]&&r.next&&r.next<=localDay(now)).sort((a,b)=>a[1].next.localeCompare(b[1].next));
 for(const [i,r] of records){
  const pool=groups[i][2].split(' ').map(situation).filter(s=>s.id!==r.id&&s.uid!==r.uid&&bank.some(b=>b.uid===s.uid&&b.rank<=rank));
  const picks=pool.filter(s=>!r.recent.includes(s.key));
  const preferred=[['RW','C'],['LW','LD'],['C','RD']][r.reason]||[];
  const s=picks.find(s=>preferred.includes(s.id))||picks[0]||pool[0];
  if(s)return {group:+i,key:s.key,uid:s.uid,id:s.id,reason:r.reason,round:r.streak+1};
 }
}
export function remember(data,bank,task,c,now=Date.now()){
 const b=bank[task.idx],code=b.guide.code;
 const i=task.recall?.group??conceptFor(code);
 if(i<0)return;
 data.concepts??={};
 const r=data.concepts[i]??={errors:0,streak:0,recent:[],log:[]};
 const mistake=!!(c.failed||!c.action||!c.explanation);
 const pass=!mistake&&!c.usedChoices&&!c.missedMotion&&c.grade==='clear';
 if(!task.recall&&!mistake)return;
 if(!task.recall&&r.streak>=2){r.streak=0;r.errors=0}
 if(mistake){
  const focus=c.firstAttempt?.focus||c.focus;
  r.errors++;r.reason=focus==='timing'?1:focus==='space'?0:focus==='pressure'?2:c.reason??2;r.streak=0;
 }
 r.uid=b.uid;r.id=task.id;
 if(task.recall){
  r.recent=[...r.recent,task.recall.key].slice(-2);
  if(pass)r.streak++;
  else if(!c.usedChoices||mistake||c.missedMotion)r.streak=0;
  r.next=r.streak>=2?null:localDay(now,pass?7:mistake?2:3);
 }else if(r.errors>=2){
  const candidate=localDay(now,3);
  if(!r.next||candidate<r.next)r.next=candidate;
 }
 if(r.streak>=2)r.completed=now;
 r.log=[...r.log,{day:localDay(now),code,id:task.id,uid:b.uid,focus:c.firstAttempt?.focus||c.focus,reason:c.reason,review:task.recall?.key,pass,mistake}].slice(-16);
 if(r.next||task.recall){
  c.recallNote=r.next?conceptName(i)+' · '+r.next+' 起換位置複習。':conceptName(i)+' · 已在兩次跨日情境中通過。';
 }
}

export function restoreConcepts(data,bank){
 if(data.concepts)return;
 data.concepts={};
 for(const [code,c] of Object.entries(data.checks||{}).sort((a,b)=>a[1].when-b[1].when)){
  if(!c.due||!c.when)continue;
  const idx=bank.findIndex(x=>x.guide?.code===code);
  if(idx<0)continue;
  const b=bank[idx];
  remember(data,bank,{idx,id:b.focus||b.l.defaultRole},{...c,failed:!!c.firstAttempt},c.when);
 }
}
