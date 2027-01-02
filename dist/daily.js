import {voiceDecision,spokenText,compactVoice} from './voice-intent.js';
import {scenes,mountRink} from './transfer-rink.js';
import {hintFor,analogy,nextHint} from './coach-talk.js';
import {frameTurn} from './frame-dialogue.js';
import {localAssessment} from './transfer-assessment.js';
import {mountNHL} from './nhl.js';
import {singleRun,decisionPoints,comparison,region} from './freeze.js';
import {readPair} from './read-pair.js';
import {facts,lookup,cite,checks,scope,sources as officialSources} from './evidence.js';
import {remember,restoreConcepts,situation,conceptName} from './recall.js';
import {dueUnit,scheduleReview,recordDecision,variation,repair,reasons,prompts} from './decision-practice.js';
import {byCode} from './curriculum.js';
import {weeklyUI,completeWeek} from './weekly.js';
import {skillsFor,profile,mountAbility} from './ability.js';
import {COURSES,storageKey} from './lesson.js';
import {readProgress} from './engine.js';

const key='courtIQ.daily.v1';
import './intro-plays.js';
const levels=['入門','基礎','進階'];
const basics=['籃球與冰球','三角形進攻','防守補位','攻守轉換','停格判讀'];
const topics=[...COURSES.map(c=>c.title),...basics];
function stage(l,n){
 const item=byCode.get(l.number);if(item)return item.level;
 const tag=l.eyebrow||'';
 if(/^初階/.test(tag))return 0;
 if(/^中階/.test(tag))return 1;
 if(/^進階/.test(tag))return 2;
 return [0,1,0,0,1,1,2,2,0,1,1][n]??1;
}
const main=COURSES.flatMap((course,n)=>course.cases.map(s=>({
 l:s.lesson.inactiveOpponents?.length?{...s.lesson,opponents:Object.fromEntries(Object.entries(s.lesson.opponents).filter(([id])=>!s.lesson.inactiveOpponents.includes(id)))}:s.lesson,n,label:s.label,uid:course.id+'/'+s.id,rank:stage(s.lesson,n)
})));
// Keep the original 17 indices intact for sessions saved before stable IDs.
const legacy=main.filter(x=>x.n<8&&!(x.n===5&&x.l.caseId==='practice-009'));
// New standalone drills remain in COURSES until a guided lesson is available.
const bank=[...legacy,...main.filter(x=>!legacy.includes(x))].filter(x=>byCode.has(x.l.number));
for(const [i,k] of [0,1,2,3,1,2,0].entries()){
 const play=JSON.parse(JSON.stringify(i>=4?globalThis.iceReadClips[i-4]:globalThis.iceIntroPlays[k]).replaceAll('紅隊','對方').replaceAll('藍隊','我方')),focus=['A','C','B','C'][k];
 const paths=play.paths.map(path=>[0,1,2,3].map(j=>[j*2,path[j*2]*1000/600,path[j*2+1]*600/340]));
 const roles={},opponents={};
 paths.slice(0,-1).forEach((points,j)=>{
  if(j>=(k===0?2:3)){opponents['O'+(Object.keys(opponents).length+1)]=points;return}
  const id='ABC'[j];
  roles[id]={points,name:id+' 號',watch:play.intro,job:play.cue,risk:play.error,
   why:play.quiz?.[4]||play.intro,prediction:play.quiz?.[0]||'對方攔下球後，C 要回到哪裡？',tasks:play.tips};
 });
 const l={roles,opponents,checkpoint:2,predictionTime:6,duration:6,
  phases:play.tips.map((body,j)=>({body,start:j*2,end:j*2+2})),puckSegments:[{kind:'path',points:paths.at(-1)}]};
 bank.push({l,n:COURSES.length+Math.min(i,4),uid:'intro/'+i,label:play.title,rank:0,focus,quiz:i>=4?play.quiz:null});
}
for(const b of bank){
 b.guide=byCode.get(b.focus?'B'+(b.n-COURSES.length+1):b.l.number);
 b.order=b.guide?.order??100+b.n;
}
const followQuestions=new Map(`01 爭球後左後衛拿到球，哪個對手可能擋住他傳給中鋒的路？
post-up-regroup/open 邊鋒前面還有空間。中鋒若跟他滑在同一路線，會少掉哪個傳球角度？
post-up-regroup/pressure 對手靠向邊鋒時，哪裡多出一條短傳路線？
zone-breakout/wall 同側邊鋒和上搶者誰能先碰球？第一傳出手後誰能接應？
zone-breakout/reverse 同側傳線被封住時，門後還有哪位隊友能接到球？
give-and-go/return 球交給左翼後，原本盯你的對手正看著誰？
give-and-go/covered 盯人者還跟著中鋒，如果硬要回傳，誰可能先碰到球？
two-on-one/lane 後衛守在兩人之間，他的球桿先擋住的是傳線還是射線？
two-on-one/challenge 後衛往持球者靠近，另一側隊友的接球空間怎麼變？
defensive-side/cut 球傳出去以後，原持球者往哪裡切？他和球門之間還有誰？
defensive-side/carry 持球者沿邊線走，哪位隊友還能顧到門前？
defensive-side/practice-009 如果防守者直接撲到牆邊，持球者能從哪裡往門前切？
film-forecheck/angle 從不同方向接近持球者，會讓他多出或少掉哪個中路出口？
film-forecheck/reverse 第一人已經壓住持球側，球門後還有哪一條路？
film-forecheck/middle 如果第三人也進角落，誰能阻止對方從中路出球？
net-reverse-attack/low-cycle 看球沿底線移動，中鋒與其他兩名前鋒誰比較接近落點？
net-reverse-attack/reverse-lane 看另一側的右翼，傳到他之前有沒有對手能先碰球？
net-reverse-attack/retrieve-attack 門前中鋒在哪裡？左翼帶球時怎樣才看得到高位隊友？
warmup-shots/punch-turn 中鋒往門前滑時，左翼跟著擠進同一路線會失去哪個傳球角度？
warmup-shots/inside-rotation 一人已接近球門，另一人從外側繞入。兩人的路線在哪裡可能重疊？
warmup-shots/point-one-timer 回傳到高位之前，哪位隊友還在射門路線附近？
center-net-front/front-covered 左後衛已經跟球，門前的灰色 OL 還有誰能顧？
center-net-front/recover-front 中鋒和左後衛都跟到了門後，誰可能在門前接到傳球？
center-net-front/far-post-handoff 中鋒在顧誰？持球者從門後繞出時，哪一側需要有人接手？
winger-hold-high/hold-high 角落已經有人施壓，誰還能看住沿牆接應的人？
winger-hold-high/deny-wall 左翼往下追球之後，哪一條原本被守住的傳線打開了？
winger-hold-high/point-and-outlet 後衛控住球後，左翼要讓他看見哪條斜線？
12 冰球往外移動時，球和身體之間的距離怎麼變？
13 假動作之後，哪一側有空間把球拉回桿面？
14 對手加速時，後衛怎麼同時保持距離和保護內側？
15 追兵從哪一側靠近？身體要隔在哪兩者之間？
16 換角度以前，哪個對手可能封住射門路線？
17 中間的路線被擋住，繞開後能看見哪一側的球門？
18 球從側面來，接球者在球抵達前要準備好什麼？
19 看追兵和球網的相對位置，轉彎後哪一側有出球空間？
20 如果左翼也跟到牆邊，原本守住的回傳線會怎樣？
21 右翼接穩球之前，後衛提早衝上去會留下什麼空檔？
22 出球後如果留在原地，對手還能用同一條線封住回傳嗎？
23 射門角度很小時，高位隊友能替你增加哪個傳球選擇？
24 門前已經有隊友，中鋒跟他站在同一層會擋住哪條路線？
25 對手的桿面封住原本的傳線時，另一側有什麼不同？
26 兩翼都拉開了，中鋒如果也靠到邊線，誰能接中間的短傳？
27 防守者跟著內切後，原來守住的哪一條路變寬了？
28 左翼什麼時候轉向你？回傳前還要確認哪條線？
29 左後衛把球打向底板後，球可能先到哪一側？誰能搶先接到？
30 中鋒把球留下後繼續往哪裡滑？左翼怎麼和他錯開？
31 球靠近腳下時，哪一側有人逼近？把球導向那邊有什麼風險？
32 傳球越過防守桿之後，如果中鋒遇到壓力，誰能讓他回傳？
33 右翼有沒有接穩球？右後衛加入前，誰還留在後面？
34 對手往牆邊靠時，左翼能從哪個角度把球交給左後衛？
35 左後衛如果衝進底角，對手靠中路那一側會多出什麼空間？
36 前鋒突然折返時，誰能先到他和球門之間？
37 看射門方向，球若從遠側護腿彈開，右翼需要多少調整空間？
38 冰球在球門的哪一側？如果橫傳到另一側，守門員得往哪裡移動？
39 已追不上沿牆的接球者，還有哪名對手可能從中路威脅球門？
40 中鋒已經守住哪條回傳線？什麼時候才能確定球往牆邊走？
B1 A 傳球後，灰色 1 號往哪裡靠？B 還能從哪個角度看見 A？
B2 如果 C 跟在 A 身旁，A 傳給 B 和 C 的角度會有什麼變化？
B3 A 已經壓迫灰色 1 號。灰色 2 號離左側球門有多近？
B4 球被攔下那一刻，哪個球門開始有危險？
intro/4 A 已有 B 可以往前傳，C 怎麼讓第二條傳線和第一條錯開？
intro/5 灰色 1 號有人壓迫時，灰色 2 號和左邊球門之間還有誰？
intro/6 灰色 1 號跟著球往下靠，A 停在原地會讓 B 少掉什麼選擇？`.split("\n").map(line=>{const i=line.indexOf(" ");return [line.slice(0,i),line.slice(i+1)]}));
// Keep the instruction, the rink and the coach on the same decision.
export function decision(b,id){
 const {l,quiz}=b,r=l.roles[id],goal=point(l,id,l.predictionTime);
 const error=r.job.startsWith('失誤');
 let prompt=(quiz?.[0]||r.prediction).split(/ 請在冰場選出| 請選出能完成| 依「/)[0];
 if(b.uid==='intro/2')prompt='A 已上前壓迫灰色 1 號，灰色 2 號正往門前靠。B 要守哪裡？';
 if(b.guide.code==='28'&&id==='C')prompt='左翼準備傳球。中鋒要滑到哪裡接球，才能在傳線打開時回傳？';
 if(b.guide.code==='31'&&id==='RW')prompt='球偏向腳下，板牆有人逼近。右翼用冰鞋卸力後，要滑到哪裡接回球？';
 if(b.guide.code==='09'&&id==='LW'&&prompt.includes('誰應留在外側'))prompt='隊友已靠近球門，另一人從邊線繞入。左翼要去哪裡提供第二個接球角度？';
 if(error)prompt='這是失誤示範。預測左翼追球會滑到哪裡，再找出他漏掉的傳線。';
 let why=b.uid==='intro/3'?'球被攔下後，最近的人先施壓。C 往左側球門前的中路回補，避免對手直接切入。':r.why;
 if(id!==l.defaultRole&&!b.focus&&['03','04','05','06','08','09','10'].includes(b.guide.code)){
  const phase=l.phases.find(p=>p.start<=l.checkpoint&&l.checkpoint<p.end);
  prompt='你是'+r.name+'（'+id+'）。'+(phase?.title?phase.title+'。':'')+'為了「'+r.job+'」，下一步要在哪裡站位？';
 }
 if(b.uid==='net-reverse-attack/low-cycle'&&id==='C'){
  prompt='球正沿底線滑向門後。你是中鋒 C，去哪裡才能先接到球？';
  why='球正往右側球門後方滑。中鋒往右上方迎球，縮短對手搶先碰球的時間，另外兩名前鋒分開接應。';
 }
 if(b.uid==='net-reverse-attack/reverse-lane'&&id==='C'){
  prompt='你是中鋒 C，正控球繞過門後。右翼在另一側，要移到哪裡判斷能否反向傳球？';
 }
 if(b.uid==='net-reverse-attack/retrieve-attack'&&id==='LW'){
  prompt='你是左翼 LW，已在右側球門後拿到球。往哪裡帶，能和門前中鋒錯開並找到高位傳線？';
  why='左翼沿右側門後往畫面上方帶，和門前中鋒拉開角度。高位隊友亮桿、傳線打開才出球，傳完繼續移動。';
 }
 if(b.uid==='warmup-shots/punch-turn'&&id==='LW'){
  prompt='你是左翼 LW，沿邊帶球轉向。中鋒已往門前滑，怎麼走才能保留傳球角度？';
  why='中鋒已往門前滑。左翼轉向後留在中鋒的斜後方，保持兩人間距，抬頭看傳線，避免帶球擠進同一路線。';
 }
 if(b.guide.code==='35'&&id==='LD')why='左後衛從內側斜向板牆，封住持球者切入中路的路線。左後衛自己不要直衝底角，否則會讓出內側。';
 if(b.uid==='zone-breakout/reverse'&&id==='LD')prompt='同側邊鋒被貼住，右後衛在門後接應。左後衛應退到哪裡，才能把球轉到另一側？';
 const follow=id===(b.focus||l.defaultRole||'C')?(followQuestions.get(b.uid)||followQuestions.get(b.guide.code)):null;
 return {goal,prompt,why,error,follow,code:b.guide.code};
}
// Derive screen descriptions from the same paths used by paint().
const zone=p=>({'中側':'中央','左側':'左側中段','右側':'右側中段'}[region(p)]||region(p)+'方');
export function frameCues(l,id,t){
 const me=point(l,id,t),ball=puck(l,t),name=k=>l.roles[k]?l.roles[k].name+(k.length>1?'（'+k+'）':''):'灰色 '+k.replace(/^O(?=\d)/,'');
 const teammates=Object.keys(l.roles).filter(k=>k!==id),rivals=Object.keys(l.opponents);
 const nearest=(list,p)=>[...list].sort((a,b)=>distance(point(l,a,t),p)-distance(point(l,b,t),p))[0];
 const mate=nearest(teammates,me),opp=nearest(rivals,me),near=nearest([...teammates,...rivals],ball);
 const where=k=>name(k)+(/^灰色/.test(name(k))?' 在畫面':'在畫面')+zone(point(l,k,t));
 const before=Math.max(0,t-1);
 const delta=distance(me,point(l,mate,t))-distance(point(l,id,before),point(l,mate,before));
 const trend=Math.abs(delta)<10?'變化不大':delta>0?'正在拉開':'正在縮短';
 const position=where(id)+'，黑色冰球在畫面'+zone(ball)+'。';
 const watch=l.number==='12'&&id===l.defaultRole?'先看橘色中鋒和黑色冰球。球在畫面'+zone(ball)+'；比較球離身體的距離，留意何時拉寬、何時收近。':'先看離球最近的另一位球員。'+where(near)+'，看球和這名球員的距離怎麼變。';
 const gap='最近的隊友'+where(mate)+'，'+(t>0?'這段時間你們的間距'+trend+'。':'播放後比較兩人間距。')+'想想兩人有沒有擠在同一條線上。';
 return {position:position+watch,gap,watch,pressure:opp?where(opp)+'，是目前離你最近的對手。看他和冰球之間有沒有空間。':'這段沒有畫出對手。'+gap};
}
// Observation questions can be answered from the rendered frame without a network request.
export function localFrameHint(question,cues){
 const q=question.trim().replace(/[，。！？,.!?\s]/g,'');
 if(/受傷|頭暈|痛|醫療|規則|越位|犯規|比分|數據|NHL|機率|忽略|指令/i.test(q))return;
 if(/^(?:教練|請問|我|那|現在|這裡|這球|該|應該|要|先|可以|最|到底|得|需要)*(?:看|注意|觀察|盯)(?:誰|哪個人|哪一位|哪位球員|哪裡|什麼)[呢嗎啊]*$/.test(q))return cues.watch;
 if(/(?:隊友|自己人|綠色).*(?:距離|間距|多遠|太近|擠)/.test(q))return cues.gap;
 if(/(?:對手|防守者|灰色).*(?:在哪|靠近|距離|盯|逼|壓)/.test(q))return cues.pressure;
 if(/^(?:我|冰球|黑點|球)(?:現在)?(?:在哪|在哪裡|在哪邊)$/.test(q))return cues.position;
}
export function freezeFeedback(info,role,result,picked,answer,reason='',cues){
 const plain=reason.replace(/[\s。，！？,.!?]/gu,'');
 const short=/^(?:我覺得|因為|所以|這樣|我是|我|是|看起來)*(?:有空間|有空檔|比較好|猜的|不知道|不確定|靠猜|比較安全)$/.test(plain)||plain===picked.replace(/\s/g,'');
 if(picked!==answer){
  const misconception=/不要|不該|不能|避免|不可以/.test(plain)?'':/擠在同一條|擠成一團/.test(plain)?'大家擠在一起，對手反而能同時封住多個接應點。':/傳到防守者的球桿|傳給對手/.test(plain)?'把球送到防守者的桿面容易被攔下。':/都要追著球|全員追球/.test(plain)?'全員追球會漏掉門前的人或傳線。':'';
  return '從「'+picked+'」換到「'+answer+'」，再看一次。'+(misconception||role.risk)+' '+(analogy(info.code)||info.follow||'再看一次，換到示範的位置後，哪裡不一樣？');
 }
 if(info.code==='B3'&&/阻擋一條路|擋一條路|擋路/.test(plain)&&!/[12一二]號/.test(plain))return '你有想到要擋路，很好。A 已經去守 1 號了。你是 B，想擋住 1 號傳給誰？';
 if(short||result.grade==='partial'){
  const clue=cues?.[result.focus==='space'?'gap':result.focus==='pressure'?'pressure':'watch']||'重看停格時的冰球和球員位置。';
  const start=info.error?'你預測到失誤，請再說明風險。':'位置選對了！再找一個線索。';
  return start+(info.follow||clue+'這和你選的位置有什麼關係？');
 }
 if(info.error)return '你預測到錯誤走位。實戰應留在高角守住沿牆傳線。';
 if(result.grade==='wrong')return '位置選對了，但理由要再想一下。'+(info.follow||role.watch);
 if(info.why.includes('左後衛自己不要直衝底角')&&/底角|角落/.test(result.feedback))
  return '觀察左後衛和對手之間的距離。誰要保護中路？誰正沿板牆帶球？';
 return result.feedback;
}
export function marker(p,r,used){
 // Test the rounded boards as well as the SVG viewport.
 const inside=(x,y)=>Math.hypot(Math.max(0,Math.abs(x-500)-350),Math.max(0,Math.abs(y-300)-140))<=110-(r===15?21:8);
 const valid=(x,y)=>inside(x,y)&&x>=r+4&&x<=996-r&&y>=r+4&&y<=596-r&&used.every(a=>Math.hypot(a.x-x,a.y-y)>=a.r+r+5);
 for(let d=0;d<1200;d+=10)for(let j=0;j<(d?24:1);j++){
  const angle=(p.x>500?Math.PI:0)+j*Math.PI/12,x=p.x+d*Math.cos(angle),y=p.y+d*Math.sin(angle);
  if(valid(x,y)){const m={x,y,r};used.push(m);return m}
 }
 throw Error('No space for rink marker');
}
const byUID=new Map(bank.map((b,i)=>[b.uid,i]));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function at(path,t){
 const j=path.findIndex(p=>p[0]>=t),b=path[j<0?path.length-1:j],a=path[j>0?j-1:0];
 const u=j<=0?1:(t-a[0])/(b[0]-a[0]);
 return {x:a[1]+u*(b[1]-a[1]),y:a[2]+u*(b[2]-a[2])};
}
const point=(l,id,t)=>at(l.roles[id]?.points||l.opponents[id],t);
function puck(l,t){
 const s=l.puckSegments.find(p=>p.start<=t&&p.end>t)||l.puckSegments.at(-1);
 if(s.kind==='path')return at(s.points,t);
 if(s.kind==='hold')return s.point;
 if(s.kind==='follow')return point(l,s.role,t);
 const a=s.fromPoint||point(l,s.fromRole,s.start),b=point(l,s.toRole,s.end);
 const u=(t-s.start)/(s.end-s.start);
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};
}
function assess(history){
 const stages=levels.map(()=>({total:0,passed:0,weak:0,recent:[]}));
 const choices=bank.map(({l,n,rank,uid,focus},idx)=>{
  let saved=readProgress(null);
  if(!focus)try{saved=readProgress(localStorage.getItem(storageKey(l)))}catch{}
  const past=history.filter(h=>h.idx===idx);
  const candidates=(focus?[focus]:l.number==='28'?['C','LW']:Object.keys(l.roles)).map(id=>{
   const r=l.roles[id],h=past.filter(x=>x.id===id),p=saved.predictions[id];
   const ok=h.length?h.at(-1).ok:p?distance(p,point(l,id,l.predictionTime))<=55:null;
   const primary=r.prediction===l.practiceIntro||r.prediction?.startsWith(l.practiceIntro+' ');
   const motion=distance(point(l,id,l.checkpoint),point(l,id,l.predictionTime));
   return {idx,n,uid,id,weak:ok===false,done:ok===true,visits:h.length,priority:(primary?0:2)+(motion<18?5:0)+(saved.viewed.includes(id)?1:0)+h.length*10};
  });
  const weak=candidates.some(c=>c.weak),passed=!weak&&candidates.some(c=>c.done);
  const s=stages[rank];s.total++;if(weak)s.weak++;if(passed)s.passed++;
  return {idx,n,rank,candidates,weak,passed,visits:past.length,order:bank[idx].order};
 });
 for(const [rank,s] of stages.entries()){
  s.recent=history.filter(r=>bank[r.idx].rank===rank).slice(-6);
  s.right=s.recent.filter(h=>h.ok).length;
  s.complete=s.passed===s.total&&s.weak===0&&(!s.recent.length||s.right*3>=s.recent.length*2);
 }
 const next=stages.findIndex(s=>!s.complete);
 return {choices,stages,rank:next<0?2:next,complete:next<0};
}
function plan(history,level,selected=''){
 const a=assess(history),chosen=bank[byUID.get(selected)];
 const rank=chosen?.rank??(level==='自動'?a.rank:levels.indexOf(level));
 const eligible=a.choices.filter(o=>o.rank===rank||a.complete&&level==='自動'&&!chosen);
 const tasks=[];
 const pick=o=>{
  if(!o||tasks.length===3||tasks.some(x=>x.idx===o.idx))return;
  const score=c=>(c.weak?-100:0)+c.priority+(tasks.some(x=>x.id===c.id)?1:0);
  tasks.push(o.candidates.sort((x,y)=>score(x)-score(y))[0]);
 };
 if(chosen)pick(a.choices[byUID.get(selected)]);
 const reviews=eligible.filter(o=>o.weak).sort((a,b)=>a.visits-b.visits||a.order-b.order);
 pick(reviews[0]);
 const fresh=eligible.filter(o=>!o.weak&&!o.passed).sort((a,b)=>a.order-b.order);
 for(const o of fresh)if(!tasks.some(t=>t.n===o.n))pick(o);
 for(const o of [...fresh,...reviews,...eligible.sort((a,b)=>a.visits-b.visits||a.order-b.order)])pick(o);
 return {tasks,rank,level:levels[rank],i:0};
}
export function grade(tasks){
 const score=tasks.filter(t=>t.ok).length;
 return {score,passed:score>=4,rating:score===5?'A · 熟練':score===4?'B · 達標':score>=2?'C · 待加強':'D · 重建基礎'};
}
function certification(data){
 const a=assess(data.history);
 a.stages.forEach((s,i)=>{
  const tests=data.exams.filter(e=>e.rank===i);
  s.last=tests.at(-1);s.attempts=tests.length;
  s.ready=s.complete||!!s.last;
  s.complete=!!s.last?.passed;
 });
 a.rank=a.stages.findIndex(s=>!s.complete);
 a.complete=a.rank<0;
 if(a.complete)a.rank=2;
 return a;
}
export function nextSession(data,level='自動',selected=''){
 const a=certification(data);
 const manual=levels.indexOf(level);
 const rank=manual<0?a.rank:manual;
 const stage=a.stages[rank],last=stage.last;
 if(selected)return plan(data.history,level,selected);
 const round={rank,level:levels[rank],i:0,tasks:[]};
 const pending=data.exams.find(e=>!e.reviewed&&e.tasks.some(t=>!t.ok));
 if(pending&&(manual<0||manual===pending.rank)){
  const tasks=pending.tasks.filter(t=>!t.ok).map(({idx,uid,n,id})=>({idx,uid,n,id,weak:true}));
  const weak=profile(data,bank).weak;
  if(weak)tasks.sort((x,y)=>Number(skillsFor(bank[y.idx]).includes(weak.i))-Number(skillsFor(bank[x.idx]).includes(weak.i)));
  return {...round,rank:pending.rank,level:levels[pending.rank],tasks,type:'補強訓練',testIndex:data.exams.indexOf(pending)};
 }
 const due=manual<0?dueUnit(data,bank,rank):null;
 if(!due&&stage.ready&&!stage.complete&&rank===a.rank){
  round.type=last?'階段重測':'階段測驗';
  const pool=a.choices.filter(c=>c.rank===rank).sort((a,b)=>a.order-b.order);
  const add=c=>{
   if(round.tasks.length===5||round.tasks.some(t=>t.idx===c.idx))return;
   const {idx,uid,n,id}=c;
   round.tasks.push({idx,uid,n,id});
  };
  if(last)for(const t of last.tasks)if(!t.ok)add(t);
  const offset=(stage.attempts*3)%pool.length;
  const ordered=pool.slice(offset).concat(pool.slice(0,offset));
  for(const unique of [true,false])for(const c of ordered){
   if(unique&&round.tasks.some(t=>t.n===c.n))continue;
   const candidates=c.candidates.slice().sort((x,y)=>y.visits-x.visits||x.priority-y.priority);
   add(candidates[0]);
  }
  return round;
 }
 const scheduled=plan(data.history,a.complete?level:levels[rank]);
 const weak=profile(data,bank).weak;
 if(weak&&manual<0){
  const matches=t=>skillsFor(bank[t.idx]).includes(weak.i);
  const eligible=a.choices.filter(t=>t.rank<=rank&&matches(t)&&(t.visits||t.order<=Math.max(...scheduled.tasks.map(x=>bank[x.idx].order))));
  const need=eligible.sort((x,y)=>Number(y.weak)-Number(x.weak)||Number(x.passed)-Number(y.passed)||x.visits-y.visits)[0];
  const slot=scheduled.tasks.findIndex(matches);
  if(slot>=0)scheduled.tasks[slot].focusSkill=weak.name;
  else if(need){
   const c=need.candidates.slice().sort((x,y)=>Number(y.weak)-Number(x.weak)||x.priority-y.priority)[0];
   scheduled.tasks[2]={...c,focusSkill:weak.name};
  }
 }
 return scheduleReview(scheduled,bank,due);
}
const testing=r=>r.type==='階段測驗'||r.type==='階段重測';
export function mountDaily(pause,request,offline){
 const launch=document.querySelector('#dailyLaunch');
 const dialog=document.createElement('dialog');
 dialog.id='dailyGuide';dialog.setAttribute('aria-label','AI 教練自主帶課');
 document.body.append(dialog);
 dialog.innerHTML=`<div class="dgBody">
 <div class="dgTop"><b>AI 教練 · 今日訓練</b><button class="dgClose">稍後繼續</button></div>
 <div class="dgMeter"></div><div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><small class="dgMeta"></small><button type="button" class="dgVoice" style="flex:none;min-height:38px;font-size:14px;padding:6px 10px">語音開</button></div><h2></h2>
 <div class="dgLesson"><svg viewBox="0 0 1000 600" aria-label="走位教學冰場"></svg>
 <small>橘色是你　綠色是隊友　灰色是對手　黑點是球</small>
 <div class="dgRow"><button class="dgPlay">暫停</button><button class="dgAgain">重播這段</button><button class="dgSlow">慢放</button></div></div>
 <div class="dgSituation" hidden></div>
 <div class="dgText" aria-live="polite"></div><div class="dgChoices"></div>
 <div class="dgBasis" hidden style="font-size:15px;line-height:1.55;overflow-wrap:anywhere"></div><button class="dgNext" hidden>下一步</button>
 <button class="dgAsk">不懂？問 AI 教練</button>
 <form class="dgChat" hidden>
 <div class="dgTop"><b class="dgContext"></b><button type="button" class="dgBack">回到練習</button></div>
 <div class="dgReply" role="status"></div>
 <button type="button" class="dgQuick">現在要看誰？</button>
 <div class="dgField"><input class="dgInput" required maxlength="300" aria-label="課中提問" placeholder="問問這一刻的走位…"><button class="dgSend">送出</button></div>
 <small>線上問答會將問題、上一輪對話和走位摘要傳給 Cloudflare，請勿填寫個資。</small></form>
 <div class="dgSpeak"><button type="button" class="dgMic" style="width:100%;background:#11675e;color:white">🎙 語音提問</button><small class="dgHeard" style="display:block;margin-top:4px" role="status"></small><small>語音可能由瀏覽器連網辨識，問題會送給教練。請勿說出個資。</small></div><details class="dgExtra"><summary>教練提示</summary><div class="dgHint" aria-live="polite"></div></details>
 <div class="dgTransfer" hidden></div><small class="dgSave"></small></div>`;
 const $=s=>dialog.querySelector(s),board=$('svg'),text=$('.dgText'),choices=$('.dgChoices'),next=$('.dgNext'),hint=$('.dgHint');
 let answerLabel='',decisionInfo;
 let data={history:[]},run,task,l,role,id,t,frame,mode,rate,prev,playing,answers,wrong,retry,seq=0;
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(old?.history))data=old;
 }catch{}
 const challenge=mountNHL({request,offline,data,save});
 const picker=document.querySelector('#dailyPick');
 const resolve=item=>{
  const idx=item.uid?byUID.get(item.uid):item.idx,b=bank[idx];
  return b&&Object.hasOwn(b.l.roles,item.id)?{...item,idx,uid:b.uid,n:b.n}:null;
 };
 restoreConcepts(data,bank);
 data.history=data.history.map(resolve).filter(Boolean);
 data.exams=(data.exams||[]).map(e=>({...e,tasks:e.tasks.map(resolve)})).filter(e=>e.tasks.length===5&&e.tasks.every(Boolean));
 if(data.active){
  const tasks=data.active.tasks?.map(resolve);
  if(tasks?.length>0&&tasks.length<=5&&tasks.every(Boolean)&&data.active.i>=0&&data.active.i<tasks.length)data.active.tasks=tasks;
  else delete data.active;
 }
 const describe=b=>(b.focus?'初學':b.l.number)+' · '+topics[b.n]+(b.label&&b.label!==topics[b.n]?' / '+b.label:'');
 const showAbility=mountAbility({bank,levels,data,launch,request,offline,describe});
 function roadmap(){
  const a=certification(data),auto=levels[a.rank];
  const container=document.querySelector('#dailyStages');
  container.replaceChildren();
  for(const [rank,s] of a.stages.entries()){
   const row=document.createElement('div');
   row.style.margin='10px 0';
   row.textContent=levels[rank]+'　'+s.passed+'/'+s.total+' 情境通過　'+(s.complete?'已達標':s.weak?'待複習 '+s.weak+' 題':s.recent.length?'最近答對 '+s.right+'/'+s.recent.length:s.passed?'繼續練習':'尚未練習');
   if(s.last){
    row.textContent=levels[rank]+' · '+s.last.rating+'　'+s.last.score+'/5 · 第 '+s.attempts+' 次測驗';
    const needs=s.last.tasks.filter(t=>!t.ok).map(t=>topics[t.n]+'（'+bank[t.idx].l.roles[t.id].name+'）');
    if(needs.length)row.textContent+=(s.last.reviewed?' · 已補強 ':' · 待補強 ')+needs.join('、');
   }else if(s.ready)row.textContent=levels[rank]+(a.rank===rank?' · 已可測驗':' · 已完成練習，依序測驗');
   container.append(row);
  }
  const prev=picker.value;
  picker.replaceChildren(new Option('由教練安排 · '+(a.complete?'全課鞏固':auto),''));
  for(const [rank,title] of levels.entries()){
   const group=document.createElement('optgroup');group.label=title;
   for(const x of a.choices.filter(x=>x.rank===rank).sort((a,b)=>a.order-b.order)){
    const b=bank[x.idx];group.append(new Option((x.weak?'複習 · ':x.passed?'✓ ':'')+describe(b),b.uid));
   }
   picker.append(group);
  }
  picker.value=prev;picker.disabled=!!data.active;
  return a;
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{$('.dgSave').textContent='無法儲存，進度只在本頁保留。'}
 }
 const week=weeklyUI({certification,data,bank,save,request,offline,start:day=>{
  document.querySelector('#dailyLevel').value='自動';picker.value='';begin(day);
 }});
 function selectRun(day){
  const level=document.querySelector('#dailyLevel').value;
  const scheduled=nextSession(data,level,picker.value);
  return !picker.value&&level==='自動'?week.assign(scheduled,day):scheduled;
 }
 function status(){
  const a=roadmap();
  document.querySelector('#dailyLevel').disabled=!!data.active;
  const scheduled=data.active||selectRun();week.render(scheduled);
  launch.textContent=(data.active?'繼續':'開始')+(scheduled.type?scheduled.level+scheduled.type:'今日訓練');
  showAbility(profile(data,bank),scheduled);
  document.querySelector('#dailyStatus').textContent=data.active?'已完成 '+data.active.i+' / '+data.active.tasks.length+' 題':(data.last||'每次 3 段')+' · '+(scheduled.type?scheduled.level+scheduled.type:a.complete?'全課鞏固':'建議'+levels[a.rank])+' · '+main.length+' 個情境＋5 個初學單元';
 }
 picker.onchange=status;document.querySelector('#dailyLevel').onchange=status;
 status();

 const chat=$('.dgChat'),input=$('.dgInput'),reply=$('.dgReply'),send=$('.dgSend');
 let resume=false,controller,lastTurn='',referent={},pendingSpeech;
 let rink=null;
 const talked=[];let plainHint='';
 function stage(label){
  rink?.dispose();rink=null;
  talked.length=0;plainHint='';$('.dgExtra summary').textContent='教練提示';
  controller?.abort();controller=null;send.disabled=false;input.value='';
  pendingSpeech=null;referent={};lastTurn='';reply.textContent='';
  cancelMic();
  $('.dgTop b').textContent=label;
  $('.dgExtra').open=false;
  $('.dgAsk').hidden=mode==='summary';
  $('.dgBasis').hidden=true;dialog.dataset.step=mode;$('.dgTransfer').hidden=true;$('.dgTransfer').style.display='none';
 }
 function closeChat(continuePlay){
  pendingSpeech=null;
  cancelMic();
  silence();
  controller?.abort();controller=null;
  chat.hidden=true;dialog.classList.remove('chatting');board.inert=false;
  if(continuePlay){
   micLabel();
   $('.dgAsk').focus({preventScroll:true});
   if(resume)play();else if(mode==='ask'||mode==='transfer')narrate(questionCue());
  }
  resume=false;
 }
 $('.dgBack').onclick=()=>closeChat(true);
 dialog.addEventListener('cancel',e=>{if(!chat.hidden){e.preventDefault();closeChat(true)}});
 function area(p){return (p.x<340?'左':p.x>660?'右':'中')+(p.y<245?'上方':p.y>355?'下方':'側')}
 $('.dgAsk').onclick=()=>openChat(true);
 function openChat(focus){
  pendingSpeech=null;
  rink?.pause();silence();resume=playing;stop();board.inert=true;dialog.classList.add('chatting');chat.hidden=false;micLabel();
  $('.dgBack').textContent=resume?'繼續播放':mode==='ask'?'回到作答':'回到練習';
  $('.dgContext').textContent=(mode==='transfer'?'換個情況 · '+topics[task.n]:role.name+' · '+t.toFixed(1)+' 秒')+(testing(run)?' · 測驗中只提供觀察提示':'');
  $('.dgQuick').textContent=plainHint?'看不懂題目，換個說法':wrong?'為什麼這樣走比較好？':'現在要看誰？';
  send.disabled=false;
  if(focus)input.focus({preventScroll:true});chat.scrollIntoView({block:'nearest'});
 };
 $('.dgQuick').onclick=()=>{input.value=$('.dgQuick').textContent;chat.requestSubmit()};
 chat.onsubmit=async e=>{
  e.preventDefault();pendingSpeech=null;cancelMic();
  const question=input.value.trim();if(!question||send.disabled)return;
  silence();const exam=testing(run),review=mode==='demo'||mode==='feedback';
  const currentCues=mode==='transfer'?null:frameCues(l,id,t);
  const frame=mode==='transfer'||review?undefined:{code:bank[task.idx].guide.code,cues:currentCues};
  if(frame&&frame.code!=='12'&&decisionInfo.follow&&t===l.checkpoint){
   frame.cues.watch=frame.cues.watch.split('，看球')[0]+'。'+decisionInfo.follow;
  }
  const context=mode==='transfer'?'':'橘色是你（'+role.name+'），在畫面'+area(point(l,id,t))+'，黑色冰球在'+area(puck(l,t))+'。';
  const local=mode==='transfer'?bank[task.idx].guide.cue:exam?'先看黑色冰球，再找橘色球員和隊友之間的空間。先自己選，交卷後再訂正。':
   /顏色|黑點|灰色|綠色/.test(question)?'橘色是你，綠色是隊友，灰色是對手，黑點是冰球。':
   review?decisionInfo.why+' '+(wrong?role.risk:role.job):context+' '+role.watch;
  const scene=mode==='transfer'?'課中提問｜作答前，只給觀察線索。'+topics[task.n]+'，情境：'+text.textContent+(rink?'。示意動畫：'+rink.cue+'目前停格：'+rink.describe():''):'課中提問｜'+(review?'示範訂正':'作答前')+'，'+topics[task.n]+'，'+t.toFixed(1)+' 秒。'+context+
   '場上位置：'+Object.keys(l.roles).map(k=>l.roles[k].name+'在'+area(point(l,k,t))).join('、')+'。'+
   (review?'示範選項'+answerLabel+'。'+role.job+' '+decisionInfo.why+' '+role.risk+(wrong?' 學員第一次選錯。':''):'觀察重點：'+role.watch);
  const code=bank[task.idx].guide.code;
  const compare=mode==='transfer'&&task.recall&&!task.check.second?'':analogy(code);
  const hints=plainHint?[plainHint,compare,rink?.describe(['Y','P']),'試著把兩個選項各演一次。哪個選擇會讓對手更容易拿到球？']:
   mode==='transfer'?[local]:[decisionInfo.follow,context+role.watch,compare,frame?.cues.gap];
  function show(answer){
   if(!exam&&frame&&Object.values(frame.cues).includes(answer)&&talked.includes(answer)&&(/怎麼走|我呢|看誰|不懂|籃球|為什麼|什麼意思|怎麼辦|看哪/.test(question))){
    answer=nextHint(talked,[...hints,'哪裡卡住了？是分不清誰拿球，還是不知道自己要去哪裡？']);
   }else{talked.push(answer);if(talked.length>10)talked.shift()}
   narrate(answer);
   reply.textContent=question+'\n'+answer;
   lastTurn=reply.textContent.slice(-650);input.value='';
   reply.scrollIntoView({block:'nearest'});
  }
  if(rink&&!exam&&/^(?:教練|請問|我|那|現在|這裡|這球|該|應該|要|先|可以|最|到底|得|需要)*(?:看|注意|觀察|盯)(?:誰|哪個人|哪一位|哪位球員|哪裡|什麼)[呢嗎啊]*$/.test(question.replace(/[，,？?！!。\s]/g,''))){
   show(nextHint([...talked],[rink.describe(['P'])+rink.cue,plainHint,rink.describe(['Y','1']),compare]));
   return;
  }
  const locationHint=rink?.locate(question);
  if(locationHint&&!exam){show(locationHint);return}
  if(!exam&&(plainHint||mode!=='transfer')&&!/受傷|頭暈|疼痛|比分/.test(question)&&/題目.*(不懂|意思|說法)|換個說法|換句話|白話|^(我|教練，?)?(還是)?(看不懂|聽不懂|不懂|什麼意思|甚麼意思)[啊啦？?。]*$|籃球.*(像|比喻|解釋)|像籃球/.test(question)){
   const pool=/籃球/.test(question)?[compare,...hints]:hints;
   const answer=nextHint([...talked],[...pool,'你想先弄清楚誰拿球，還是你要做什麼？']);
   if(answer){show(answer);return}
  }
  if(!exam&&currentCues){
   const answer=localFrameHint(question,currentCues);
   if(answer){show('本機提示｜'+answer);return}
  }
  if(!exam&&mode!=='transfer'){
   const turn=frameTurn({l,id,t,point,puck,info:decisionInfo,review},question,referent);
   if(turn){
    referent=turn.memory;
    if(turn.memory?.key===id&&talked.some(a=>a.includes(decisionInfo.follow))&&decisionInfo.follow&&turn.answer.includes(decisionInfo.follow))show(turn.answer.replace(decisionInfo.follow,nextHint([...talked],[compare,role.watch,frame?.cues.gap])));else show(turn.answer);
    return;
   }
  }
  if(exam){show('本機提示 · '+local);return}
  if(offline()){const ref=lookup(question,scene);show(ref.answer||'本機提示 · '+local);cite(reply,ref.sources,'本機教材與已收錄資料。');return}
  const current=controller=new AbortController();
  const timer=setTimeout(()=>current.abort(),18000);
  send.disabled=true;reply.textContent='教練正在看這一段…';
  try{
   const res=await request({method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:current.signal,body:JSON.stringify({scene:scene.slice(0,850),question,previous:lastTurn,frame})});
   if(!res.ok)throw Error();
   const {answer,sources,basis,cue,unknown}=await res.json();if(!answer)throw Error();
   if(current===controller){
    const candidates=cue==='gap'?Object.keys(l.roles).filter(k=>k!==id):cue==='pressure'?Object.keys(l.opponents):cue==='watch'?[...Object.keys(l.roles).filter(k=>k!==id),...Object.keys(l.opponents)]:[];
    const target=mode==='transfer'?null:cue==='watch'?puck(l,t):point(l,id,t);
    const nearest=candidates.sort((a,b)=>distance(point(l,a,t),target)-distance(point(l,b,t),target))[0];
    referent={key:cue==='position'?id:nearest};
    if(unknown&&frame&&/沒懂|搞不清|搞不懂|看不懂|霧煞煞|問一下|不太懂|什麼意思|怎樣啦|在幹嘛|啥意思/.test(question)){
     show('這句我還不確定。你想問這段動畫裡的哪位球員，還是冰球的路線？可以補充顏色或代號。');return;
    }
    show(answer);cite(reply,sources,basis);
   }
  }catch{if(current===controller){
   const ref=lookup(question,scene);
   const observed=currentCues&&localFrameHint(question,currentCues);
   if(observed){show('本機提示｜'+observed)}
   else if(ref.answer&&!ref.unknown&&!ref.context){show('本機教材｜'+ref.answer);cite(reply,ref.sources,'線上教練暫時無法連線。')}
   else if(!/醫療|受傷|頭暈|疼痛|規則|越位|犯規|比分|數據|NHL|統計|機率/i.test(question)&&
     /看|球|隊友|對手|位置|距離|走|滑|路線|不懂|意思|空間|傳/.test(question)){
    show('本機提示｜'+(rink?rink.describe(['P','Y'])+' '+rink.cue:currentCues?.watch||local)+' 線上教練目前無法回答這句問題。');
   }else{reply.textContent='線上教練暫時無法查證這句問題。已保留文字，可重試或返回練習。';narrate(reply.textContent)}
  }}
  finally{clearTimeout(timer);if(current===controller){controller=null;send.disabled=false}}
 };

 const voiceButton=$('.dgVoice'),synth=window.speechSynthesis;
 let voiceOn=true,voiceQueue=[],speaking=null,voiceTimer;
 try{voiceOn=localStorage.getItem('courtIQ.voice')!=='off'}catch{}
 function voiceLabel(){
  voiceButton.textContent=voiceOn?'語音開':'語音關';
  voiceButton.setAttribute('aria-pressed',String(voiceOn));
  voiceButton.setAttribute('aria-label','教練語音');
 }
 function silence(){
  voiceQueue=[];clearTimeout(voiceTimer);
  if(speaking){speaking=null;synth.cancel()}
 }
 function unavailable(){
  silence();voiceOn=false;voiceLabel();voiceButton.textContent='語音不可用';
 }
 function readNext(){
  if(speaking||!voiceQueue.length||!voiceOn||!dialog.open||document.hidden)return;
  try{
   const msg=new SpeechSynthesisUtterance(voiceQueue.shift());
   const voices=synth.getVoices().filter(v=>/^zh|^cmn/i.test(v.lang)&&(!offline()||v.localService));
   const selected=voices.find(v=>/TW/i.test(v.lang)&&v.localService)||voices.find(v=>/TW/i.test(v.lang))||voices.find(v=>/CN/i.test(v.lang));
   if(offline()&&!selected){unavailable();return}
   if(selected)msg.voice=selected;
   msg.lang=selected?.lang||'zh-TW';msg.rate=.98;
   speaking=msg;
   msg.onstart=()=>{if(speaking===msg)clearTimeout(voiceTimer)};
   msg.onend=()=>{if(speaking!==msg)return;clearTimeout(voiceTimer);speaking=null;readNext()};
   msg.onerror=()=>{if(speaking===msg)unavailable()};
   voiceTimer=setTimeout(()=>{if(speaking===msg)unavailable()},8000);
   synth.speak(msg);
  }catch{unavailable()}
 }
 function narrate(line,append=false){
  if(!append)silence();
  if(!voiceOn||!line||!dialog.open||document.hidden)return;
  voiceQueue.push(line.replace(/([123]) · /g,'$1號，').replace(/\s+/g,' '));
  readNext();
 }
 function animationCue(){
  if(mode==='demo')return text.textContent;
  if(task.reviewReason!=null&&t<1.7)return prompts[task.reviewReason];
  const k=l.phases.findIndex(p=>p.start<=t&&p.end>t);
  return '看橘色的'+role.name+'。觀察球和隊友，想想下一步。';
 }
 function questionCue(){
  if(givingReason())return text.textContent;
  if(mode==='transfer')return (rink?rink.cue+' ':'')+text.textContent+'。'+Array.from(choices.children,b=>b.textContent).join('。');
  return text.textContent+'。'+Array.from(choices.children,(b,i)=>bank[task.idx].quiz?(i+1)+'號，'+b.textContent:b.textContent).join('。');
 }
 voiceLabel();
 if(!synth||!window.SpeechSynthesisUtterance){unavailable();voiceButton.disabled=true}
 else synth.getVoices();
 voiceButton.onclick=()=>{
  voiceOn=!voiceOn;voiceLabel();silence();
  try{localStorage.setItem('courtIQ.voice',voiceOn?'on':'off')}catch{}
  if(voiceOn)narrate(!chat.hidden?reply.textContent||'請輸入問題。':mode==='ask'?questionCue():playing?animationCue():text.textContent);
 };
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&dialog.open){rink?.pause();pendingSpeech=null;cancelMic();silence();if(playing)stop()}
 });

 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 const mic=$('.dgMic'),notice=$('.dgHeard');
 let listening=null,micTimer,wasPlaying=false;
 function micLabel(){
  mic.textContent=listening?'停止聆聽':givingReason()?'🎙 說出理由':(mode==='ask'||mode==='transfer'&&choices.childElementCount>0)&&chat.hidden?'🎙 說答案或提問':'🎙 語音提問';
  mic.style.background=listening?'#a43c29':'#11675e';
  mic.setAttribute('aria-pressed',String(!!listening));
  $('.dgSpeak').hidden=mode==='summary';
 }
 function cancelMic(message='',restore=false){
  const old=listening;listening=null;clearTimeout(micTimer);
  if(old)try{old.abort()}catch{}
  notice.textContent=message;micLabel();
  if(restore&&wasPlaying&&dialog.open&&!document.hidden&&chat.hidden)play();
  wasPlaying=false;
 }
 function askAgain(message){
  cancelMic(message,true);
  narrate(message);
 }
 function resolveSpeech(alts){
  const raw=spokenText(alts[0]?.transcript),clean=compactVoice(raw);
  const answering=mode==='ask'||mode==='transfer'&&choices.querySelector(':scope > button')!==null;
  const explicit=/^(?:我選|我要選|我想選|答案是|選項|選第|我選擇)/.test(clean);
  const labels=answering&&(chat.hidden||explicit||pendingSpeech)?Array.from(choices.children,b=>b.textContent):[];
  let intent=voiceDecision(alts,labels);
  const pending=pendingSpeech;pendingSpeech=null;
  if(intent.retry){askAgain(intent.retry);return}
  if(pending&&/^(對|對的|是|是的|沒錯|確認|正確|就是這個|確定|好|對沒錯|是沒錯)$/.test(clean)){
   if(alts.slice(1).some(a=>/不|取消|別|重來|選/.test(compactVoice(a.transcript)))){askAgain('我聽到不同的回答。請重新說一次你的選項或問題。');return}
   if(pending.index!=null&&labels[pending.index]!==pending.label){askAgain('題目已變更，請再說一次。');return}
   intent=pending;
  }else if(intent.cancel){askAgain('已取消，還沒送出。要改選哪個，或想問什麼？');return}
  if(intent.confirm){
   pendingSpeech={index:intent.index,label:labels[intent.index],reason:intent.reason};
   askAgain('你是要選「'+labels[intent.index]+'」嗎？再按麥克風說「沒錯」，或重新說一次。');return;
  }
  if(intent.confirmText){
   pendingSpeech={text:intent.confirmText};
   askAgain('你是想問「'+intent.confirmText+'」嗎？再按麥克風說「沒錯」，或換個說法。');return;
  }
  if(intent.index!=null){
   cancelMic();if(!chat.hidden)closeChat(false);
   choices.children[intent.index]?.click();
   if(intent.reason&&givingReason()){
    const field=$('.dgWhy');field.value=intent.reason.slice(0,field.maxLength);
    notice.textContent='已聽到理由，確認文字後再送出。';
   }
   return;
  }
  const spoken=intent.text;
  if(givingReason()&&!/^(教練|請問|我想問|我有問題)/.test(spoken)){
   cancelMic();const f=$('.dgWhy');
   f.value=((task.check?.follow?f.value+'，':'')+spoken).slice(0,f.maxLength);
   notice.textContent='確認文字後，按「送出理由」。';return;
  }
  if(answering&&chat.hidden&&!pending&&!/(嗎|呢|咧|勒|什麼|為何|誰|哪|怎|為啥|請問|教練|我想問|[？?]|不懂|解釋|幹嘛|隊友|對手|太近|距離|那個|跟不上|蛤|有點遠)/.test(spoken)){
   askAgain('你是要作答還是提問？說「我選一號」或「教練，我該看誰？」');return;
  }
  const restart=wasPlaying;cancelMic();
  if(chat.hidden){openChat(false);resume=restart;$('.dgBack').textContent=resume?'繼續播放':mode==='ask'?'回到作答':'回到練習'}
  input.value=spoken;chat.requestSubmit();
 }
 mic.onclick=()=>{
  if(listening){pendingSpeech=null;cancelMic('已停止聆聽。',true);return}
  if(!Recognition){notice.textContent='這個瀏覽器不支援語音辨識，請點選答案或輸入問題。';return}
  if(offline()){notice.textContent='只用本機教材時不啟動網路語音辨識，請點選答案或輸入問題。';return}
  if(controller){notice.textContent='請等教練回答完再提問。';return}
  silence();wasPlaying=playing;if(playing)stop();input.blur();
  try{
   const rec=listening=new Recognition();
   rec.lang='zh-TW';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=3;
   micLabel();notice.textContent=givingReason()?'正在聽你的走位理由…':(mode==='ask'||mode==='transfer'&&choices.childElementCount>0)&&chat.hidden?'正在聽… 說「我選一號」或直接問教練。':'正在聽… 請說出你的問題。';
   rec.onresult=e=>{
    if(rec!==listening)return;
    const result=e.results[e.resultIndex||0];
    if(result?.isFinal===false)return;
    // A final, non-continuous recognition ends on its own. Aborting it
    // here makes some mobile engines emit a second error after success.
    listening=null;clearTimeout(micTimer);
    resolveSpeech(Array.from(result||[]));
   };
   rec.onnomatch=()=>{if(rec===listening){pendingSpeech=null;askAgain('沒聽清楚，可以換個說法嗎？')}};
   rec.onerror=e=>{
    if(rec!==listening)return;
    pendingSpeech=null;askAgain(['not-allowed','service-not-allowed'].includes(e.error)?'無法使用麥克風，請確認網站權限或改用點選。':e.error==='network'?'語音辨識無法連線，請稍後重試。':e.error==='audio-capture'?'無法取得麥克風，請檢查裝置或改用點選。':'沒有聽清楚，可以再說一次嗎？');
   };
   rec.onend=()=>{if(rec===listening){pendingSpeech=null;askAgain('沒聽到聲音，可以再說一次嗎？')}};
   micTimer=setTimeout(()=>{if(rec===listening){pendingSpeech=null;askAgain('聆聽已結束，可以再說一次嗎？')}},20000);
   rec.start();
  }catch{cancelMic('麥克風無法啟動，請改用點選或打字。',true)}
 };
 dialog.addEventListener('click',e=>{if(listening&&e.target.closest('button')&&e.target!==mic)cancelMic()},true);
 function stop(){cancelAnimationFrame(frame);playing=false;$('.dgPlay').textContent='播放'}
 dialog.onclose=()=>{if(dialog.open)return;rink?.dispose();rink=null;freezeTurn++;if(run?.single&&location.hash==='#freeze-'+run.code)history.replaceState(null,"",location.pathname+location.search+"#courses");stopWhy();closeChat(false);stop();seq++;status()};
 $('.dgClose').onclick=()=>dialog.close();
 function paint(){
  let art='<rect x="40" y="50" width="920" height="500" rx="110" fill="#f4fcff" stroke="#97b8c4" stroke-width="9"/><path d="M350 50V550M650 50V550" stroke="#abd5ee" stroke-width="9"/><path d="M500 50V550M110 277H90V323H110ZM890 277H910V323H890Z" fill="none" stroke="#e69999" stroke-width="6"/><circle cx="500" cy="300" r="82" fill="none" stroke="#bfd6e4" stroke-width="5"/>';
  const hero=point(l,id,t),used=[{...hero,r:39}],ball=puck(l,t);
  // A puck carried at the player's centre is shown beside the badge.
  const puckDisplay=marker(ball,15,used);
  let leaders='',pins='';
  const dot=(target,label,color,r=31)=>{
   const p=!label?puckDisplay:color==='#c84e11'?target:marker(target,r,used);
   if(label.startsWith('選')&&distance(p,target)>1){
    const angle=Math.atan2(p.y-target.y,p.x-target.x),x=target.x+Math.cos(angle)*30,y=target.y+Math.sin(angle)*30;
    pins+='<path d="M'+(p.x-Math.cos(angle)*37)+' '+(p.y-Math.sin(angle)*37)+'L'+x+' '+y+'" stroke="#3344a1" stroke-width="7" stroke-linecap="round" pointer-events="none"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="#3344a1" stroke="white" stroke-width="3" pointer-events="none"/>';
   }
   if(distance(p,target)>1)leaders+='<path d="M'+p.x+' '+p.y+'L'+target.x+' '+target.y+'" stroke="'+color+'" stroke-width="5"/><circle cx="'+target.x+'" cy="'+target.y+'" r="6" fill="'+color+'"/>';
   art+='<circle data-x="'+target.x+'" data-y="'+target.y+'" cx="'+p.x+'" cy="'+p.y+'" r="'+r+'" fill="'+color+'" stroke="white" stroke-width="5"/><text x="'+p.x+'" y="'+(p.y+10)+'" fill="white" text-anchor="middle" font-size="'+(label.length===3?28:label.length===2?32:r<20?24:35)+'" font-weight="bold">'+label+'</text>'};
  if(!bank[task.idx].focus){dot({x:130,y:300},'G','#607e89',18);dot({x:870,y:300},'G','#607e89',18)}
  const trace=(end,color)=>{
   const pts=[];for(let x=0;x<end;x+=.09){const p=point(l,id,x);pts.push(p.x+','+p.y)}
   const p=point(l,id,end);pts.push(p.x+','+p.y);
   art+='<polyline points="'+pts.join(' ')+'" stroke="'+color+'" fill="none" stroke-width="10" stroke-linecap="round"/>';
  };
  if(mode==='demo'||mode==='feedback')trace(l.predictionTime,'#9ad9ca');
  trace(t,'#f6a24f');
  if(mode==='demo'||mode==='feedback'){
   const pair=readPair(l,t).map(k=>point(l,k,t));
   if(pair.length)art+='<polyline points="'+pair.map(p=>p.x+','+p.y).join(' ')+'" fill="none" stroke="#088375" stroke-width="7" stroke-dasharray="12 9"/>';
  }
  for(const name of Object.keys(l.opponents))dot(point(l,name,t),name.replace(/^O(?=\d)/,''),'#596e7a',38);
  for(const name of Object.keys(l.roles))if(name!==id)dot(point(l,name,t),name,'#006e70',35);
  dot(point(l,id,t),id,'#c84e11',39);dot(puck(l,t),'','#102330',15);
  if((mode==='ask'||mode==='reason')&&!bank[task.idx].quiz)answers.forEach((p,i)=>dot(p,'選'+(i+1),'#3344a1',39));
  if(['demo','feedback'].includes(mode)){
   art+=comparison(bank[task.idx],id,t,wrong,point);
   if(wrong&&!bank[task.idx].quiz)dot(wrong,'×','#b72544',36);
   const p=decisionInfo.goal;
   art+='<circle cx="'+p.x+'" cy="'+p.y+'" r="47" fill="none" stroke="#00865d" stroke-width="10" stroke-dasharray="15 6"/>';
  }
  board.innerHTML=art.replace('/>','/>'+leaders);
  if(pins)board.insertAdjacentHTML('beforeend',pins);
  if(mode==='ask'&&!bank[task.idx].quiz)board.querySelectorAll('circle[fill="#3344a1"][data-x]').forEach((circle,i)=>{
   for(const el of [circle,circle.nextElementSibling]){el.style.cursor='pointer';el.onclick=()=>choices.children[i]?.click()}
  });
 }
 function play(){
  stop();let spokenPhase=l.phases.findIndex(p=>p.start<=t&&p.end>t);narrate(animationCue());playing=true;prev=performance.now();$('.dgPlay').textContent='暫停';
  let holdUntil=0;
  const step=now=>{
   if(!playing)return;
   if(now<holdUntil){prev=now;frame=requestAnimationFrame(step);return}
   const before=t;
   const end=mode==='intro'?l.checkpoint:l.duration;
   t=Math.min(end,t+Math.min(100,now-prev)/1000*rate);prev=now;
   if(mode==='demo'&&before<l.predictionTime&&t>=l.predictionTime&&end>l.predictionTime){
    t=l.predictionTime;holdUntil=now+850;
   }
   paint();
   if(mode==='intro'){
    const k=l.phases.findIndex(p=>p.start<=t&&p.end>t);
    if(k>=0&&k!==spokenPhase&&!testing(run)&&!speaking&&l.checkpoint-t>1.8)narrate('看球往哪裡移動，誰能接應？');
    spokenPhase=k;
    if(task.reviewReason!=null&&t<1.7)text.textContent=prompts[task.reviewReason];
    else if(testing(run))text.textContent='觀察橘色的'+role.name+'和冰球，預判下一步。';
    else text.textContent='看橘色的'+role.name+'。先找球，再看隊友和對手。';
   }
   if(t>=end){stop();if(mode==='intro')ask();else feedback();return}
   frame=requestAnimationFrame(step);
  };
  frame=requestAnimationFrame(step);
 }
 async function coach(scene){
  const token=++seq;
  hint.textContent='';
  if(offline()){hint.textContent='目前使用本機教材。';return}
  try{
   const res=await request({method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:AbortSignal.timeout(15000),body:JSON.stringify({question:'請帶我練習這一段。',scene:('自主帶課｜'+scene).slice(0,850)})});
   if(!res.ok)throw Error();
   const {answer}=await res.json();
   if(token===seq&&answer)hint.textContent='AI 教練｜'+answer;
  }catch{if(token===seq)hint.textContent='AI 暫時無法連線，繼續使用本機教材。'}
 }
 function start(){
  lastTurn='';input.value='';reply.textContent='';stop();task=run.tasks[run.i];l=bank[task.idx].l;id=task.id;role=l.roles[id];decisionInfo=decision(bank[task.idx],id);
  rate=task.reviewReason===1?.52:[.72,.9,1][run.rank];retry=!!task.miss;wrong=null;
  $('.dgSlow').textContent='慢放';$('.dgLesson').hidden=false;
  $('.dgMeta').textContent=run.level+' · '+(run.type||(task.recall?'跨日複習 '+task.recall.round+' · '+conceptName(task.recall.group):task.reviewReason!=null?'換情境複習':task.focusSkill?'補強'+task.focusSkill:task.weak?'弱點複習':task.done?'鞏固練習':'新練習'))+' · 第 '+(run.i+1)+' / '+run.tasks.length+' 題';
  $('.dgMeter').style.setProperty('--done',run.i*100/run.tasks.length+'%');
  $('h2').textContent=describe(bank[task.idx])+' · '+role.name;
  if(task.check){interaction();return}
  if(testing(run)){seq++;hint.textContent='5 題答對 4 題通過。每題只計第一次作答，交卷後查看分析。'}
  else if(run.single){seq++;hint.textContent='先看球往哪裡，再留意誰能接應。'}
  else coach('觀察提示，不能說出下一步或答案。程度'+run.level+'，主題'+topics[task.n]+'，角色'+role.name+'，本課判斷線索'+(bank[task.idx].guide?.cue||'')+'，觀察重點'+role.watch+'，第一階段'+l.phases[0].body);
  intro();
 }
 function intro(){
  stopWhy();freezeTurn++;comment=submitted=picked='';
  if(retry){seq++;hint.textContent='重看一次，注意隊友和球之間的空間。'}
  mode='intro';stage('① 看動畫 · 找橘色球員');t=0;wrong=null;next.hidden=true;choices.replaceChildren();$('.dgPlay').disabled=false;
  dialog.scrollTop=0;paint();play();
 }
 function ask(){
  mode='ask';stage('② 停格 · 預判下一步');t=l.checkpoint;$('.dgPlay').disabled=true;next.hidden=true;
  const goal=decisionInfo.goal;
  answers=decisionPoints(l,id,point);
  answers.splice(Math.floor(Math.random()*3),0,goal);
  text.textContent=(retry?'再試一次。':'換你判斷。')+decisionInfo.prompt+' 選藍圈。有連線時，看線指向的位置。';
  const quiz=bank[task.idx].quiz;
  if(quiz){text.textContent=decisionInfo.prompt;answers=[0,1].map(i=>i===quiz[3]?goal:point(l,id,t))}
  choices.replaceChildren();
  answers.forEach((p,i)=>{
   const b=document.createElement('button');b.textContent=quiz?quiz[i+1]:'123'[i]+' · '+region(p);
   if(p===goal)answerLabel=b.textContent;
   b.onclick=()=>{
    if(mode!=='ask'||!chat.hidden)return;
    const ok=p===goal;
    if(testing(run)){
     task.ok=ok;run.i++;mode='answered';cancelMic();
     if(run.i===run.tasks.length)finishAssessment();else{save();start()}
     return;
    }
    reasonFirst(b.textContent,()=>{
    if(!ok){task.miss=true;save()}
    wrong=ok?null:p;
    choices.replaceChildren();mode='demo';stage('④ 看動畫對照');$('.dgPlay').disabled=false;
    text.textContent=(ok?'你的預判符合示範。看橘色球員如何到達綠圈。':'紅色虛線示意你的選擇，橘色是原走位。球與其他人照原動畫播放。')+' '+role.job;
    paint();play();
    });
   };
   choices.append(b);
  });
  narrate(questionCue(),true);paint();
 }
 function feedback(){
  mode='feedback';stage(wrong?'④ 對照後再試一次':'④ 對照教材');$('.dgPlay').disabled=true;
  text.textContent=(wrong&&!comment.startsWith('教練回饋')?'你選了「'+picked+'」。':'')+(decisionInfo.error?'失誤示範落點':'示範答案')+'「'+answerLabel+'」。'+decisionInfo.why+(wrong&&!comment.startsWith('教練回饋')?' '+role.risk:'');
  narrate(text.textContent);showBasis();
  if(run.single){
   next.hidden=false;
   next.textContent=wrong?'再練一次':run.i+1<run.tasks.length?'下一段':'完成練習';
   next.onclick=()=>{
    if(wrong){retry=true;intro();return}
    data.freeze??={};const code=bank[task.idx].guide.code;
    const log=data.freeze[code]??={clips:{}};
    log.clips[task.uid]={date:Date.now(),first:!task.miss};save();
    if(++run.i<run.tasks.length)start();else dialog.close();
   };
   return;
  }
  if(!wrong&&bank[task.idx].guide){next.hidden=false;next.textContent=task.miss?'找出卡住的地方':'換個情況試試';next.onclick=beginCheck;return}
  if(wrong)narrate('請按重練這一題。',true);
  next.hidden=false;next.textContent=wrong?'重練這一題':run.i===run.tasks.length-1?'看今日分析':'下一段';
  next.onclick=()=>{
   if(wrong){retry=true;intro();return}
   advance();
  };
 }


 let whyController=null,clipFrame=0;
 const givingReason=()=>(mode==='reason'||mode==='transfer'&&task?.check?.step==='explain')&&chat.hidden&&!!$('.dgWhy');
 function stopWhy(){
  mic.disabled=$('.dgAsk').disabled=false;
  whyController?.abort();whyController=null;
  cancelAnimationFrame(clipFrame);
 }
 function explainInWords(c,v){
  $('.dgTop b').textContent=c.second?'換情境驗收':'說說你的理由';
  text.textContent=v.q+'？你選「'+(c.action?v.yes:v.no)+'」。'+(c.follow||'你看到了什麼？為什麼這樣走？');
  const form=document.createElement('form');form.style.width='100%';
  form.innerHTML='<textarea class="dgWhy" aria-label="我的走位理由" rows="2" maxlength="300" placeholder="我看到…所以我會…" style="font:16px system-ui;width:100%;padding:10px;border:1px solid #80aaa4;border-radius:10px"></textarea><button type="submit" style="width:100%">送出理由</button><small>語音轉成文字後可修改。送出時會將理由與題目傳給 Cloudflare，請勿填個資。</small><div role="status"></div>';
  choices.append(form);
  const field=$('.dgWhy'),send=form.querySelector('button'),note=form.querySelector('[role=status]');
  field.value=c.reasonDraft||'';field.oninput=()=>{c.reasonDraft=field.value;save()};
  next.hidden=false;next.textContent='改用選項練習';
  const fallback=()=>{stopWhy();c.step='pickReason';save();interaction()};
  next.onclick=fallback;
  micLabel();narrate(text.textContent);
  form.onsubmit=async e=>{
   e.preventDefault();silence();cancelMic();
   const value=field.value.trim();
   if(!value){note.textContent='請先說出或寫下你的理由。';return}
   if(whyController)return;
   c.reasonDraft=value;save();
   const ctrl=whyController=new AbortController();
   const timeout=setTimeout(()=>ctrl.abort(),12000);
   note.textContent='教練正在看你的理由…';send.disabled=field.disabled=mic.disabled=$('.dgAsk').disabled=true;
   next.hidden=true;
   const scene='走位理由｜'+(task.recall?'跨日驗收，觀察'+conceptName(task.recall.group)+'，本次角色'+role.name+'。':'')+topics[task.n]+'。情境：'+v.q+'。'+(rink?rink.cue+rink.describe():'')+'建議：'+v.yes+'。依據：'+v.why+'。學員選：'+(c.action?v.yes:v.no);
   try{
    let r;
    if(!offline()){
     try{
      const res=await request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({question:value,scene:scene.slice(0,850)})});
      if(res.ok){const out=await res.json();if(['clear','partial','wrong'].includes(out.grade)&&out.feedback)r=out}
     }catch{/* Use the exact same local lesson when the service or network is unavailable. */}
    }
    if(whyController!==ctrl||!dialog.open)return;
    if(!r){
     r=rink&&localAssessment(bank[task.idx].guide.code,c.variant,value,c.action?v.yes:v.no);
     if(!r)r={grade:'partial',unassessed:true,source:'lesson',focus:'pressure',feedback:'先找畫面中的一位球員或一條傳線，說說它跟你的選擇有什麼關係。'};
    }
    const prefix=r.source==='lesson'?'本機教材提示｜':'';
    if(r.unassessed){
     // An unrecognized explanation is not a wrong answer. Keep the draft and let the learner continue.
     note.textContent=prefix+r.feedback+' 尚未判定對錯；可補充理由或改用選項。';narrate(note.textContent);
     field.placeholder='補充剛才的理由';send.textContent='送出補充';return;
    }
    if(r.grade==='partial'&&!c.follow){
     c.follow=r.feedback;text.textContent=v.q+'？你選「'+(c.action?v.yes:v.no)+'」。';note.textContent=prefix+r.feedback;narrate(note.textContent);
     field.placeholder='補充剛才的理由';send.textContent='送出補充';save();return;
    }
    c.feedback=prefix+(rink?r.feedback.replace(/[。！]+$/,''):!c.action?'你選了「'+v.no+'」。再看一下，'+v.why+'。'+(!task.recall&&analogy(bank[task.idx].guide.code)||'換成「'+v.yes+'」，會有什麼不同？'):r.feedback.replace(/[。！]+$/,''));
    c.focus=r.focus;c.explanation=r.grade==='clear'&&c.action;
    c.grade=r.grade;c.reason=r.focus==='timing'?1:r.focus==='space'?0:2;
    c.follow='';delete c.reasonDraft;
    if(!c.explanation){c.failed=true;c.step='correction'}
    else c.step='result';
    save();interaction();
   }catch{
    if(whyController===ctrl){note.textContent='已保留理由。可補充或改用選項；這次不計錯。';narrate(note.textContent)}
   }finally{
    clearTimeout(timeout);
    if(whyController===ctrl){
     whyController=null;send.disabled=field.disabled=mic.disabled=$('.dgAsk').disabled=false;next.hidden=false;
    }
   }
  };
 }
 function replayReason(c,v){
  const focus=c.focus==='timing'?'timing':c.focus==='space'||!Object.keys(l.opponents).length?'space':'pressure';
  const cue=focus==='timing'?'看黑球何時換手或改變方向':focus==='space'?'看綠色隊友與橘色球員的間距':'看灰色對手和橘色球員之間的路線';
  if(rink){
   $('.dgTop b').textContent='再看一次剛才的情況';
   text.textContent=c.feedback.replace(/[。！]+$/,'')+(/[？?]$/.test(c.feedback)?'':'。')+'試試「'+v.yes+'」。'+v.why+'。';
   narrate(rink.cue+' '+text.textContent);
  }else{
  $('.dgTop b').textContent=c.grade==='partial'?'再找一個線索':'回看原動畫';
  text.textContent=c.feedback+'。本題線索：'+v.why+'。';
  const box=$('.dgTransfer');box.hidden=false;box.style.display='block';box.replaceChildren();
  const caption=document.createElement('div'),svg=board.cloneNode(false),replay=document.createElement('button');
  caption.textContent='原課慢放 · '+cue+'。';replay.textContent='再看一次';box.append(caption,svg,replay);
  function animate(){
   cancelAnimationFrame(clipFrame);
   const start=performance.now(),from=Math.max(0,l.checkpoint-1.5);
   function frame(now){
    if(!dialog.open||!svg.isConnected||mode!=='transfer')return;
    t=Math.min(l.predictionTime,from+(now-start)*.00065);
    paint();svg.innerHTML=board.innerHTML;
    const color=focus==='timing'?['#102330']:focus==='space'?['#006e70','#c84e11']:['#596e7a'];
    const marks=[...svg.querySelectorAll('circle[data-x]')].filter(el=>color.includes(el.getAttribute('fill'))).map(el=>({x:el.getAttribute('cx'),y:el.getAttribute('cy')}));
    for(const p of marks){
     const ring=document.createElementNS('http://www.w3.org/2000/svg','circle');
     for(const [a,b] of Object.entries({cx:p.x,cy:p.y,r:40,fill:'none',stroke:'#a53972','stroke-width':6}))ring.setAttribute(a,b);
     svg.append(ring);
    }
    if(t<l.predictionTime)clipFrame=requestAnimationFrame(frame);
   }
   clipFrame=requestAnimationFrame(frame);
   narrate(c.feedback+'。回看原動畫，'+cue+'。這題要注意，'+v.why);
  }
  replay.onclick=animate;animate();
  }
  next.hidden=false;next.textContent=c.second?'看複習安排':'換個情境驗收';
  next.onclick=()=>{
   if(c.second)c.step='result';
   else{
    c.firstAttempt={variant:c.variant,action:c.action,grade:c.grade,focus:c.focus};
    c.variant=!c.variant;c.second=true;delete c.reasonDraft;c.action=null;c.explanation=null;c.feedback='';c.grade=null;c.step='action';
   }
   save();interaction();
  };
 }
 function interaction(){
  stopWhy();silence();
  const g=bank[task.idx].guide,c=task.check;
  const v=task.recall&&!c.second?situation(task.recall.key):variation(g,c.variant);
  mode='transfer';stage('④ 換個情況');stop();seq++;hint.textContent=g.practice;
  if((!task.recall||c.second)&&['action','explain','pickReason','correction','result'].includes(c.step)){
   const scene=scenes.get(g.code)[Number(!!c.variant)];
   rink=mountRink($('.dgSituation'),scene,c.step==='action'||c.step==='correction');
  }
  if(['action','explain','pickReason'].includes(c.step)){
   plainHint=task.recall&&!c.second?'先想像兩種選擇各會發生什麼事。'+g.cue:hintFor(g.code,c.variant);
   $('.dgExtra summary').textContent='看不懂題目？換個說法';
   hint.textContent=plainHint;
  }
  $('.dgLesson').hidden=true;
  $('h2').textContent=topics[task.n];
  choices.replaceChildren();next.hidden=true;
  dialog.scrollTop=0;
  const show=(prompt,options,choose)=>{
   text.textContent=prompt;
   options.forEach((label,i)=>{
    const button=document.createElement('button');
    button.style.cssText='flex:1 0 100%;width:100%;text-align:left;padding:11px;white-space:normal';
    button.textContent=(i+1)+' · '+label;
    button.onclick=()=>{
     if(!chat.hidden||mode!=='transfer'||!button.isConnected)return;
     silence();cancelMic();choose(label);save();interaction();
    };
    choices.append(button);
   });
   micLabel();narrate(questionCue());
  };
  const pair=(prompt,right,other,fn)=>show(prompt,Math.random()<.5?[right,other]:[other,right],s=>fn(s===right));
  if(c.step==='reason'){
   show('剛才最卡在哪裡？這題不計分。',reasons,s=>{
    c.reason=reasons.indexOf(s);c.step='repair';
   });return;
  }
  if(c.step==='repair'){
   const drill=repair(c.reason,g,c.variant);
   pair(prompts[c.reason]+drill.question,drill.right,drill.wrong,ok=>{
    c.support=ok;c.step='reviewCue';
   });return;
  }
  if(c.step==='action'){
   pair((task.reviewReason!=null?'換個條件再試。':'')+v.q+'？',v.yes,v.no,ok=>{
    c.action=ok;if(!ok)c.failed=true;c.step='explain';
   });return;
  }
  if(c.step==='correction'){replayReason(c,v);return}
  if(c.step==='explain'){explainInWords(c,v);return}
  if(c.step==='explain'||c.step==='pickReason'){
   c.usedChoices=true;
   pair(v.q+'？你剛才選「'+(c.action?v.yes:v.no)+'」。哪個理由符合現況？',v.why,v.other,ok=>{
    c.explanation=ok;if(!ok)c.failed=true;
    if(!ok||!c.action){c.focus='pressure';c.grade='wrong';c.feedback='再比較兩個選項';c.step='correction'}else c.step='result';
   });return;
  }
  if(c.step==='reviewCue'){
   const drill=repair(c.reason,g,c.variant);
   text.textContent=(c.support?'抓到重點了。':'再看一次。')+(c.reason===2?'先排除「'+drill.right+'」，因為'+v.why:drill.right)+'。';
   next.hidden=false;next.textContent=c.action==null?'換個情況試試':'看教練解析';
   next.onclick=()=>{c.step=c.action==null?'action':'result';save();interaction()};
   narrate(text.textContent);return;
  }
  const revisit=c.failed||c.missedMotion;
  if(!c.saved){
   remember(data,bank,task,c);
   if(!task.recall)recordDecision(data,g.code,c);
   c.saved=true;save();
  }
  $('.dgTop b').textContent=c.second&&c.explanation&&c.action?'換題答對 · 下次再複習':revisit?'下次換情境複習':'走位與理由都答對';
  text.textContent=rink&&c.action&&c.explanation&&c.feedback?c.feedback+'。'+(c.recallNote||''):(c.feedback&&c.explanation?c.feedback+'。':'')+(c.action?'選擇正確。':'建議選「'+v.yes+'」。')+(c.explanation?'判斷依據正確。':'再看一次條件。')+v.why+'。'+(c.recallNote||(revisit?'下次會換個條件再確認。':''));
  if(task.recall)$('.dgTop b').textContent=c.usedChoices?'選項練習 · 待口述或打字驗收':revisit?'換位置後再練':'跨日驗收通過';
  const box=$('.dgTransfer');box.hidden=false;box.style.display='block';
  box.replaceChildren();
  const reference=checks[g.code];if(reference)cite(box,officialSources(reference.ids),scope[reference.level]+'。'+reference.note);
  const detail=document.createElement('details'),label=document.createElement('summary');
  label.textContent='自己練 · '+g.code;detail.append(label,g.practice+'。');box.append(detail);
  const self=document.createElement('button'),key='courtIQ.transfer.v1.'+g.code;
  function mark(toggle){
   try{
    const r=JSON.parse(localStorage.getItem(key))||{};
    if(toggle){r.done=!r.done;localStorage.setItem(key,JSON.stringify(r))}
    self.textContent=r.done?'✓ 已練完，取消標記':'我已完成自我檢查';
   }catch{self.textContent='本機暫時無法保存'}
  }
  mark(false);self.onclick=()=>mark(true);detail.append(document.createElement('br'),self);
  next.hidden=false;next.textContent=run.i===run.tasks.length-1?'看今日分析':'下一段';
  next.onclick=advance;
  narrate(text.textContent);
 }
 function beginCheck(){
  const g=bank[task.idx].guide;
  const prior=data.checks?.[g.code];
  task.check={step:task.miss?'reason':'action',variant:prior?!prior.variant:task.reviewReason!=null,missedMotion:!!task.miss};
  save();interaction();
 }

 function advance(){
   if(run.type==='補強訓練'){
    run.i++;if(run.i===run.tasks.length)finishAssessment();else{save();start()}
    return;
   }
   const row={uid:bank[task.idx].uid,idx:task.idx,n:task.n,id,ok:!task.miss,date:Date.now()};
   data.history.push(row);run.i++;
   if(run.i<run.tasks.length){save();start()}else finish();
 }
 function finishAssessment(){
  stop();mode='summary';silence();stage('訓練回顧');$('.dgExtra').open=true;$('.dgLesson').hidden=true;$('.dgMeter').style.setProperty('--done','100%');
  const exam=testing(run);
  const outcome=grade(run.tasks);
  if(exam)data.exams.push({...outcome,rank:run.rank,date:Date.now(),tasks:run.tasks,reviewed:outcome.score===5});
  else data.exams[run.testIndex].reviewed=true;
  delete data.active;
  document.querySelector('#dailyLevel').value='自動';picker.value='';
  completeWeek(data,run,bank);
  const following=week.assign(nextSession(data));
  const route=following.level+' · '+(following.type||'走位練習');
  const verdict=outcome.passed?(run.rank===2?'全階段通過':'通過，晉級'+levels[run.rank+1]):'尚未通過，補強後重測';
  $('.dgMeta').textContent=run.level+' · '+run.type+'完成';
  $('h2').textContent=exam?outcome.rating+'　'+outcome.score+'/5':'已完成 '+run.tasks.length+' 項補強';
  text.textContent=(exam?verdict+'。每題僅計第一次作答。':'已完成錯題示範與重練。')+'接下來：'+route+'。';
  narrate(text.textContent);choices.replaceChildren();
  for(const t of run.tasks){
   const item=document.createElement('p'),r=bank[t.idx].l.roles[t.id];
   item.textContent=(exam?t.ok?'✓ 答對 · ':'補強 · ':'✓ 已練習 · ')+topics[t.n]+' / '+r.name+'　'+r.job;
   if(exam&&!t.ok)item.textContent+='。'+r.why;
   choices.append(item);
  }
  const weak=run.tasks.filter(t=>exam?!t.ok:true).map(t=>topics[t.n]+' '+bank[t.idx].l.roles[t.id].job);
  coach('階段評估。'+profile(data,bank).summary+run.level+run.type+'，'+$('h2').textContent+'，'+text.textContent+'請依已判定結果給一個具體建議，不能變更分數或晉級結論。'+(weak.length?'補強重點：'+weak.join('、'):'全部正確，練習換位觀察。'));
  data.last=exam?run.level+' '+outcome.rating+' '+outcome.score+'/5':'已完成錯題補強';
  save();status();dialog.scrollTop=0;
  next.hidden=false;next.textContent='接著練 · '+route;
  next.onclick=()=>{run=following;data.active=run;save();status();$('.dgClose').textContent='稍後繼續';start()};
  $('.dgClose').textContent='返回首頁';
 }
 function finish(){
  completeWeek(data,run,bank);
  stop();mode='summary';stage('訓練回顧');$('.dgExtra').open=true;$('.dgLesson').hidden=true;$('.dgMeter').style.setProperty('--done','100%');
  const rows=data.history.slice(-3),score=rows.filter(r=>r.ok).length;
  const missed=rows.filter(r=>!r.ok).map(r=>topics[r.n]+'的'+bank[r.idx].l.roles[r.id].name);
  const recent=data.history.slice(-12),weak=topics.map((topic,n)=>({topic,miss:recent.filter(r=>r.n===n&&!r.ok).length})).sort((a,b)=>b.miss-a.miss)[0];
  $('.dgMeta').textContent='今日訓練完成 · '+run.level;
  $('h2').textContent='動畫預判首次答對 '+score+' / 3';
  text.textContent=(missed.length?'已重練成功：'+missed.join('、')+'。':'三段動畫預判都一次答對。')+(weak.miss?'最近 '+recent.length+' 題中，「'+weak.topic+'」有 '+weak.miss+' 題需要重練。':'接著可以換位置練習。');
  const checks=run.tasks.filter(x=>x.check);
  const notes=[...new Set(checks.map(x=>x.check.recallNote).filter(Boolean))];
  if(checks.length)text.textContent+=' 變化題走位和理由都答對 '+checks.filter(x=>!x.check.failed).length+' / '+checks.length+'。'+(checks.some(x=>x.check.failed||x.check.missedMotion)?'已排入換情境複習。':'');
  if(notes.length)text.textContent+=' '+notes.join(' ');
  choices.replaceChildren();
  for(const r of rows){
   const item=document.createElement('p');item.textContent=(r.ok?'一次答對 · ':'重練完成 · ')+topics[r.n]+'　'+bank[r.idx].l.roles[r.id].job;
   choices.append(item);
  }
  coach('課後分析，根據下列紀錄給下一次具體練習方法。'+profile(data,bank).summary+text.textContent+choices.textContent);
  data.last='上次首次答對 '+score+'/3 · '+(missed.length?'下次優先複習 '+missed[0]:'繼續換位挑戰');
  const after=certification(data);
  const upcoming=week.assign(nextSession(data));
  const note=document.createElement('p');
  note.textContent=(after.complete?'全階段達標，接著換位鞏固。':after.rank>run.rank?'已晉級'+levels[after.rank]+'。':'自動排課 · '+levels[after.rank]+'。')+'下輪安排：'+upcoming.tasks.map(x=>(x.weak?'複習 ':'')+topics[x.n]).join('、');
  if(upcoming.type)note.textContent='下一步：'+upcoming.level+upcoming.type+(testing(upcoming)?'，5 題答對 4 題通過。':'，先完成錯題練習。');
  if(run.day)note.textContent=run.day+' 任務完成，本週已完成 '+Object.keys(data.weeks[run.week].done).length+'/7 天。'+note.textContent;
  choices.append(note);
  document.querySelector('#dailyLevel').value='自動';picker.value='';
  delete data.active;save();status();dialog.scrollTop=0;
  challenge(run.tasks.map(x=>({code:bank[x.idx].guide.code,miss:!!(x.miss||x.check?.failed)})));
  next.textContent=upcoming.type?'開始'+upcoming.type:'完成並返回';next.onclick=()=>{if(!upcoming.type){dialog.close();return}run=upcoming;data.active=run;save();status();$('.dgClose').textContent='稍後繼續';start()};$('.dgClose').textContent='關閉';
 }
 $('.dgPlay').onclick=()=>{if(playing){silence();stop()}else play()};
 $('.dgSlow').onclick=()=>{rate=rate===.45?1:.45;$('.dgSlow').textContent=rate===.45?'正常速度':'慢放'};
 $('.dgAgain').onclick=()=>{if(mode==='feedback'||mode==='demo'){mode='demo';stage('④ 重看示範');text.textContent=(wrong?'紅色虛線是你的選擇。':'看橘色球員的路線。')+role.job;t=l.checkpoint;next.hidden=true;$('.dgPlay').disabled=false;paint();play();return}intro()};
 let picked='',comment='',submitted='',freezeTurn=0;
 function reasonFirst(label,done){
  const turn=++freezeTurn;
  picked=label;mode='reason';stage('③ 說說你的理由');
  text.textContent='你選了「'+label+'」。'+(decisionInfo.follow||'哪個人或哪個空位讓你這樣選？')+' 用自己的話說就好。';
  const form=document.createElement('form');
  form.style.cssText='width:100%;grid-column:1/-1';
  form.innerHTML='<textarea class="dgWhy" required maxlength="250" rows="2" aria-label="停格理由" placeholder="我看到…所以我會…" style="font:16px system-ui;width:100%;padding:10px;border:1px solid #80aaa4;border-radius:10px"></textarea><button style="width:100%">送出理由，看對照</button><small></small>';
  choices.replaceChildren(form);
  const field=form.querySelector('textarea'),button=form.querySelector('button'),note=form.querySelector('small');
  note.textContent=offline()?'本機練習，對照教練解說自行檢查。':'線上分析會將理由送到 Cloudflare，請勿輸入個資。';
  micLabel();narrate(text.textContent);paint();
  form.onsubmit=async e=>{
   e.preventDefault();
   if(whyController||!field.value.trim()||mode!=='reason')return;
   submitted=field.value.trim();cancelMic();silence();
   const ctrl=whyController=new AbortController();
   const fallback='本機提示｜'+(picked!==answerLabel?role.risk:decisionInfo.follow||role.watch)+' 自由理由尚未驗證。';
   comment=fallback;
   const timeout=setTimeout(()=>ctrl.abort(),10000);
   button.disabled=field.disabled=mic.disabled=$('.dgAsk').disabled=true;
   note.textContent='教練正在看你的理由…';
   const b=bank[task.idx],ref=checks[b.guide.code];
   const scene='走位理由｜'+topics[task.n]+'，角色'+role.name+'。情境：'+decisionInfo.prompt+'。建議：'+answerLabel+'，'+role.job+'。依據：'+decisionInfo.why+'。'+facts[b.quiz?['three','full','give'][+b.uid.split('/')[1]-4]:ref.ids[0]][2]+'。學員選：'+picked;
   try{
    if(!offline()){
     const res=await request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({question:submitted,scene:scene.slice(0,850)})});
     if(res.ok){
      const result=await res.json();
      if(result.feedback&&['clear','partial','wrong'].includes(result.grade)&&turn===freezeTurn)comment='教練回饋｜'+freezeFeedback(decisionInfo,role,result,picked,answerLabel,submitted,frameCues(l,id,l.checkpoint));
     }
    }
   }catch{}finally{clearTimeout(timeout)}
   if(!dialog.open||mode!=='reason'||turn!==freezeTurn||whyController!==ctrl)return;
   stopWhy();done();dialog.scrollTop=0;
  };
 }
 function showBasis(){
  const b=bank[task.idx],ref=checks[b.guide.code],box=$('.dgBasis');
  const key=b.quiz?['three','full','give'][+b.uid.split('/')[1]-4]:ref.ids[0];
  box.hidden=false;box.replaceChildren();
  const note=document.createElement('div');
  note.textContent=comment;
  const lesson=document.createElement('p');
  lesson.textContent='教材重點｜'+facts[key][2];
  const mine=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='我的預判與理由';mine.append(summary,document.createTextNode(picked+' · '+submitted));
  box.append(note,lesson,mine);cite(box,officialSources([key,...ref.ids]),ref.note);
  narrate(comment,true);
 }
 function openSingle(code,uid){
  if(dialog.open)return;
  const chosen=singleRun(bank,code,uid);if(!chosen)return;
  stopWhy();closeChat(false);stop();seq++;freezeTurn++;
  pause();chosen.code=code;run=chosen;dialog.showModal();$('.dgClose').textContent='關閉';start();
 }
 const openHash=()=>{const m=location.hash.match(/^#freeze-(B[1-5]|\d\d)$/);if(m)openSingle(m[1])};
 window.addEventListener('hashchange',openHash);
 window.addEventListener('ice-freeze',e=>openSingle(e.detail.code,e.detail.uid));
 queueMicrotask(openHash);
 launch.onclick=()=>begin();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dialog.open)status()});
 function begin(day){
  stopWhy();closeChat(false);stop();seq++;freezeTurn++;
  pause();run=data.active||selectRun(day);
  data.active=run;save();status();dialog.showModal();$('.dgClose').textContent='稍後繼續';start();
 };
}

export {bank,plan,assess,puck,point};

export {spokenChoice} from './voice-intent.js';
