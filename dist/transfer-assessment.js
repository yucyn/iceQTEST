import {scenes} from './transfer-rink.js';
import {byCode} from './curriculum.js';
import {variation} from './decision-practice.js';
import {hintFor} from './coach-talk.js';
const catalog=[];
for(const row of `B1|1 號可能跟你一起堵住 A 的傳球路線|1 號一回頭，就可能重新跟上你
B2|1 號可能一伸桿就擋住你和 A 兩個接球點|1 號貼著 A，球傳到那邊可能被碰走
B3|2 號可能在門前沒人守，接到球就能射|1 號可能直接從中間帶到你家門前
B4|只追著 1 號跑，中間可能沒人擋他攻門|A 可能找不到人接應，搶回來的球又丟了
B5|照上一邊的方向走，可能剛好撞上 1 號的防線|只記得原來的路，可能把球送到 1 號移過去的桿尖
26|你往外傳時，兩邊可能都沒人接|C 身邊如果沒人接短傳，就可能得冒險傳遠
12|球推太遠，1 號可能比你先碰到球|球離你越遠，1 號伸桿越容易碰走它
15|球留在追兵那一邊，1 號可能從側面把球撥走|只顧著擋 1 號，可能錯過 A 沒人盯的時候
31|球如果跑到場邊，1 號可能搶先碰到|多碰一次球，可能給 1 號時間靠近
04|1 號還跟著 A，傳過去可能被攔|你如果突然停下來，1 號可能追上你
22|B 擋住視線時，A 可能看不清你要在哪裡接球|A 看得到你，球卻可能被中間的 1 號碰走
17|你過了三角形，球卻可能打在障礙上|再多繞一圈，1 號可能來得及擋住射門
23|門將已靠近這個門角，硬射可能打在他身上|1 號可能攔下你傳回 A 的球
06|只看 2 號手上的球，可能漏掉切向門前的 1 號|如果你退得太偏，1 號可能從中間切進來
05|橫著傳給 A，可能被 1 號的球桿攔下|只盯著靠過來的 1 號，可能錯過另一邊的 A
13|1 號沒移桿，球可能正好撞上他的桿子|等 1 號把桿子收回來，剛空出的路就可能又被堵住
14|你退得比 1 號快，他可能多出時間瞄準球門|你退得太慢，1 號可能從旁邊超過你
36|你繼續照舊方向滑，和 1 號的距離就會拉大|只跟著球晃，可能被一直往前的 1 號甩開
10|你和 A 都看球，2 號可能在另一側輕鬆接球|1 號繞出來時，靠他那邊的門角可能沒人擋
11|大家都去角落，2 號可能在外面沒人盯|你還背對 A，他可能找不到人傳第一球
03|1 號就在 A 旁邊，可能搶走這一傳|1 號正靠近 B，球送到門後可能被搶
01|大家先往前跑，落在中間的球可能被對方拿走|你跑到 1 號身後，A 可能找不到短傳的目標
02|1 號可能把你堵在場邊，讓你沒地方帶球|1 號就在你和 A 之間，回傳可能被攔
28|A 還沒轉過來，球可能從他身邊滑過去|等太久，1 號可能追上來碰掉球
30|A 還沒到，1 號可能先把留下的球拿走|你留在 A 身邊，兩個人可能擠在一起
27|球比 A 晚進區，這次進攻可能越位|照原路往場邊走，可能碰上 1 號
19|你剛繞過球門，可能就碰到等在出口的 2 號|繞得太開，1 號可能抄近路追上你
29|球彈得慢，你可能滑過接球的位置|球彈得快，等在原地可能來不及碰球
16|球打出去，可能剛好被 1 號的桿子擋住|拖得太久，1 號可能把桿子伸回射門路上
18|球在腳後面，勉強出手可能打偏或失去平衡|多停一下，1 號可能有時間補到球門前
09|你和 A 都擠在門前，B 就少了一個傳球方向|你擋在 B 前面，可能碰到他射出的球
25|A 往原來的位置傳，1 號的桿尖可能碰到球|沒讓 A 看出你準備好了，可能錯過這次傳球
37|球已被壓住，繼續揮桿可能打到門將|球還在外面，猶豫一下可能被對手先清走
38|A 的橫傳可能先碰到 1 號的桿子|等球到才準備，1 號可能已經回來封住你
32|球越過桿子後可能來不及落下，A 會很難接|把球挑高反而可能讓 A 更難接穩
21|如果 A 沒搶到球，你們後面可能沒人守|沒注意到 B 留在後面，可能錯過幫 A 接下一傳的機會
33|A 還沒拿穩，你衝上去可能讓後面沒人接應|3 號可能攔下 A 原本想傳回來的球
08|球往門後送，可能先被 1 號拿走|一直留在同一側，可能錯過另一邊的 A
34|1 號若攔下橫傳，就可能直接反攻|球留在擁擠的一邊，可能被兩名對手一起逼搶
07|你也追進去，1 號過掉 A 後可能一路帶回中間|如果你和 A 堵同一條路，另一邊的 2 號可能接到球
35|你往前撲，C 可能還趕不回來守中間|等 1 號拿穩球，再靠近就更難干擾他
39|繼續從後面追，可能來不及擋 1 號傳給 2 號|只看 1 號帶球，2 號可能在另一邊接到橫傳
40|太早靠向 2 號，1 號可能直接從中間過去|等 2 號接穩才靠近，他可能已經有時間往前帶
24|你和 A 靠得太近，B 可能看不清兩個接球點|你站在 B 和球門之間，可能擋住他的射門
20|你一離開中間，2 號可能就沒人管|1 號如果重新控穩球，你就少了一次干擾他的機會`.split('\n')){
 const [code,...risk]=row.split('|');
 scenes.get(code).forEach(({cue},i)=>{
  const item=variation(byCode.get(code),!!i);
  catalog.push({...item,code,variant:!!i,cue,risk:risk[i]+'。',hint:hintFor(code,i)});
 });
}
export function findTransfer(scene){
 if(!/^(課中提問｜作答前|走位理由｜)/.test(scene))return;
 return catalog.find(x=>scene.includes('情境：'+x.q)&&scene.includes(x.cue));
}
export function observe(x,q,previous){
 if(!x||q.length>65||/傷|頭暈|痛|規則|比分|比賽|NHL|統計|數據|機率|醫療|急救/i.test(q))return;
 const risk=/風險|沒注意|沒看到|忽略|漏看|會漏|會有什麼後果|有什麼危險/.test(q);
 const detail=/觀察|看什麼|注意什麼|看哪|注意哪|哪個細節|先看誰|看不懂/.test(q);
 if(!risk&&!detail||/如果.*(?:我去|我往|我傳|我射|改走)|幾號|[1-5]\s*號/.test(q))return;
 const items=risk?[x.risk,x.hint,x.cue]:[x.cue,x.hint,x.risk];
 return items.find(s=>!previous.includes(s));
}
// Recognise a complete cause/action pair in either order. Match the whole
// statement so an extra negation or a contradictory ending cannot be dropped.
const compact=s=>s.replace(/[\s、，。！,.!]/gu,'')
 .replace(/(對手|防守者|1號)(只看球沒看我|沒看到我|沒看我|失去對我的視線)/g,'對手失去對你的視線')
 .replace(/切進空檔(接球|要球)/g,'切進空檔亮桿')
 .replace(/隊友已經|隊友已/g,'隊友已').replace(/空位/g,'空檔');
function completePair(x,q){
 const reason=compact(x.why),action=compact(x.yes),answer=compact(q);
 const strip=s=>s.replace(/^(?:那|所以|因此|這時候|這時)?(?:我才會|我會|我想要|我要|我應該|我就|我選擇|我選|我|應該|可以|要)?/,'');
 const first=answer.replace(/^(?:因為|我看到|我發現|我注意到)/,'');
 if(first.startsWith(reason)&&[action,'就'+action].includes(strip(first.slice(reason.length))))return true;
 const split=answer.split(/因為|理由是/);
 return split.length===2&&strip(split[0])===action&&split[1]===reason;
}
export function assess(x,scene,question,grade){
 if(!x||!scene.includes('建議：'+x.yes+'。依據：'+x.why+'。'))return;
 const wrong=scene.endsWith('學員選：'+x.no);
 if(!wrong&&!scene.endsWith('學員選：'+x.yes))return;
 const vague=/^(?:因為|我覺得|我想|這樣|好像|應該|可能|就是|感覺|比較|會|更|很|就|看起來)*(?:好|好一點|安全|有空間|不知道|猜的|不確定|有空檔|可以)[吧啊啦]?$/.test(question.replace(/[\s，。！？,.?!]/g,''));
 if(wrong)return {grade:'wrong',feedback:x.risk};
 // This lesson asks for the consequence, not a verbatim cause/action sentence.
 // Require an entire, consistent statement; unknown or contradictory text is never auto-passed.
 const q=compact(question).replace(/[？?！!；;：:]/g,'');
 const pureReason=q===compact(x.why);
 const laneLoss=x.code==='26'&&!x.variant&&(
  /^(?:因為|我看到|我覺得)?(?:只剩|只剩下|剩下|剩|只有|只剩有)(?:一條|一個)?(?:往|向|走)?(?:中間|中路|中央)(?:的)?(?:方向|路線|傳球路線|傳線|出口|通道)$/.test(q) ||
  /^(?:因為|我看到)?(?:兩邊|兩側|外側|兩翼|左右兩側|左右)(?:都)?(?:沒有|沒了|缺少|失去|少了|沒有人)(?:可以)?(?:人接球|接球點|接應點|傳球出口|傳球路線|接應|接球|出口|傳球點)$/.test(q) ||
  /^(?:因為)?(?:兩翼|兩邊|兩側)(?:都)?(?:往|靠向|靠到|擠到|擠在)(?:中路|中間|中央)(?:所以|導致|讓)?(?:外側|兩側|兩邊)(?:就|都)?(?:沒有|沒了|缺少|失去)(?:接球點|接應|傳球出口|出口|傳線)$/.test(q)
 );
 if(completePair(x,question)||pureReason||laneLoss)grade='clear';
 if(vague||compact(question)===compact(x.yes)||grade==='partial')return {grade:'partial',feedback:x.hint};
 if(!grade)return {grade:'partial',unassessed:true,feedback:x.hint};
 if(grade==='wrong')return {grade,feedback:'位置選對了，原因再想想。'+x.risk};
 return {grade,feedback:'你抓到重點了！'+x.why+'。'};
}

// Same conservative lesson logic runs on the worker and in-browser on transport failures.
export function localAssessment(code,variant,question,selected){
 const x=catalog.find(item=>item.code===code&&item.variant===!!variant);
 if(!x)return;
 const scene='走位理由｜建議：'+x.yes+'。依據：'+x.why+'。學員選：'+selected;
 const result=assess(x,scene,question,null);
 return result&&{...result,source:'lesson',focus:code==='26'?'space':'pressure'};
}
