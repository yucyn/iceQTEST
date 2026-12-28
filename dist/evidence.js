// Curated Traditional Chinese paraphrases. PDF fragments use the viewer's 1-based page.
const iihf='https://www.iihf.com/en/coaching/';
const hc='https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/';
const coach=hc+'Coaching/u9-program/downloads/2022/coach-1%20-skills-and-key-teaching-points-e.pdf#page=';
const canada=hc+'Players/Downloads/high_performance_u17_technical_package_e.pdf#page=8';
const usa='https://portal.usahockey.com/cx/hockey-development-coordinator/coaching-development/checking_manual.pdf#page=';
export const facts={
 pass:['Hockey Canada · Coach 1 第 26 頁',coach+26,'傳完球通常要繼續滑到能接應的位置。若對手仍跟著你，先調整角度，別急著要回傳。',/傳後|傳完|傳出後|回傳|傳球後|傳切|給了球/],
 target:['IIHF · 接球與控球',iihf+'18617/receive%2C-stickhandle-around-the-body-and-pass','接球前讓傳球者看見桿面，彼此確認，再順著來球緩衝。',/亮桿|接球|桿面|停球|傳接/],
 move:['IIHF · 移動傳接',iihf+'18613/middle-to-boards-passing','移動中傳接要抬頭、保持滑行，讓桿面朝向來球，配合隊友抵達的時間。',/交叉|時機|八字|移動中|輪轉/],
 carry:['IIHF · 三門一對一',iihf+'19068/1vs1-three-gate-game','用身體位置護球，配合滑行與假動作爭取空間。觀察對手有沒有跟著移動，再選出口。',/控球|護球|帶球|擺脫|盤球|假動作|急停|反手|變向/],
 net:['IIHF · 門前二對二',iihf+'18952/2vs2-shooting-board','防守無球對手時，保持在他和己方球門之間。先看誰已在跟球，再找門前有沒有漏人。',/門前防守|門前人|防守側|守門前|守內|卡位|盯人|漏人|內線|遠柱/],
 quick:['IIHF · 障礙後快射',iihf+'18773/puck-under-obstacle-plus-quick-shot','練習移動中變換控球方向，越過障礙後快速銜接射門。動畫只示意路線，不評估壓桿力道。',/障礙|快射|斜拉|壓桿|快速出手/],
 board:['Hockey Canada · Coach 1 第 29 頁',coach+29,'直傳被封時可借板牆傳球。先找碰板點，再估反彈路線；入射角和反射角相同是簡化練習模型。',/打板|底板|板牆傳|反射角|碰板/],
 shot:['Hockey Canada · Coach 1 第 29 頁',coach+29,'出手時機和球速都重要。門前把桿靠近冰面，射後先看球是否仍能爭取，再準備第二拍。',/補射|射門|出手|射線|射正|反彈|接射|門前掩護|射球/],
 lane:['USA Hockey · 防守手冊第 40 頁',usa+40,'防守時用球桿控制傳球通道。進攻方可反過來看對手桿尖是否已經擋住自己和接球者之間的路。',/封線|傳球線|傳線|攔截|斷球|封鎖|防守桿/],
 two:['USA Hockey · 防守手冊第 42 頁',usa+42,'防守二打一要兼顧兩名攻方，留意誰的得分角度更好，並用桿擴大封線範圍。從進攻方看，若後衛堵住橫傳而射線開放，可保留射門；若他上搶，再看遠側傳線。',/二打[一1]|二對一|2打1|2[對比]1|2\s*(?:v[sS]?|[-：:])\s*1|該傳還是射|傳球還是射門/i],
 gap:['USA Hockey · 防守手冊第 48 頁',usa+48,'對手橫移時跟著調整滑行方向和距離。伸桿干擾時要能保持防守位置。',/倒滑|間距|距離|橫移|跟防|折返/],
 outlet:['Hockey Canada · 後衛擺脫前壓',hc+'Drill-Hub/Downloads/Drills/defence_escapes_from_f1_and_f2_with_outlet_e.pdf','後衛先讀壓力，有通道就找支援前鋒，也可控球滑出。不要把同一條出區路線套到所有逼搶情境。',/出區|出球|第一傳|追兵|前壓被/],
 support:['Hockey Canada · U17 攻守支援，第 8 頁',canada,'無球者要讀取守方意圖和隊友移動，讓持球者有可用的傳球選項。先看你的接應線有沒有被同一支桿擋住。',/接應|無球|三角|弱側|拉開|空檔|空間|支援|傳球|橫傳|進攻|切入/],
 defend:['Hockey Canada · U17 延緩與防守支援，第 8 頁',canada,'防守可以把進攻引向外側，爭取隊友回位時間。第一人壓迫持球者時，其他人要減少他的傳球選項。',/防守|補位|交接|壓迫|上搶|前壓|夾擊|逼搶|圍堵/],
 turn:['Hockey Canada · U17 攻守轉換，第 8 頁',canada,'先確認球權是否真的換手。搶回後準備轉攻，失球後快速轉守，無球隊友也要跟著調整。',/球權|攻守轉換|回防|失球|反攻|掉球|換手/],
 offside:['IIHF 2026/27 規則 83，第 142–143 頁','https://content-delivery-api.iihf.com/media/urwiu40k/iihf-official-rule-book-2026-27.pdf#page=142','依 IIHF 2026/27 規則 83，一般進區看球完全越過進攻藍線時，攻方兩隻冰鞋是否都已完全越線，不能只看球桿。已先取得並保持控球的持球人有例外。延遲越位清區另看規則 83.3。',/越位|進區藍線|先過藍線|offside/i]
};
// Order is EDM goals, FLA goals, EDM shots, FLA shots, EDM PP goals/chances, FLA PP goals/chances.
export const games=[
[0,3,32,18,0,3,0,2],[1,4,19,29,0,4,1,6],[3,4,35,23,0,3,0,1],[8,1,35,33,1,6,0,4],
[5,3,24,32,2,5,0,3],[5,1,21,21,0,2,0,3],[1,2,24,21,0,1,0,2]];
export const gameLink=i=>'https://www.nhl.com/scores/htmlreports/20232024/GS03041'+i+'.HTM';
export function gameLine(row){
 const [a,b,c,d,e,f,g,h]=row;
 return '油人對美洲豹，比分 '+a+' 比 '+b+'，射正 '+c+' 比 '+d+'，強打進球／機會 '+e+'/'+f+' 與 '+g+'/'+h+'。';
}
export const sources=ids=>[...new Set(ids)].filter(id=>facts[id]).map(id=>({label:facts[id][0],url:facts[id][1]}));
export const missing='目前沒有足夠的已核對資料回答這題。可以補充比賽年份、對手或具體場上情況。';
const none=(answer=missing)=>({answer,sources:[],unknown:true});
function stats(q){
 const match=q.match(/第\s*([一二三四五六七八九0-9]+)\s*[場戰局]|game\s*(\d+)|G(\d+)/i);
 const num=match?.slice(1).find(Boolean),n=Number(num)||' 一二三四五六七八九'.indexOf(num);
 if(/20(?!24)\d\d|第[一二三四五六七八九0-9]+節|身價|收入|薪水|票價|契約|場地|場館|觀眾|人數|門票|球速|最快|因為|原因|為什麼|何時|分區|總決賽以外|季後賽首輪|明尼蘇達|雪崩|楓葉|星隊|遊騎兵|加拿大人/.test(q))return none();
 if(!/2024|23[-/]24/.test(q)||!/(史丹利|斯坦利|Stanley|油人|美洲豹|黑豹|Oilers|Panthers|NHL.*總決賽)/i.test(q)||/20(?!24)\d\d|勝率|機率|概率|失誤|成功率|預期|球員|撲救|爭球|二打|命中率|角度|今天|最新|助攻|哪一節|百分|誰|幾秒|場均|罰|封阻|平均|球隊排名|罰球|賭|盤口|越位|季賽|例行|傷|其他|熱身|總冠軍賽以外/.test(q)||match&&!games[n-1])return none('目前只收錄 2024 年 NHL 史丹利盃決賽七場的比分、射正與強打進球／機會。這些數據不能推算特定走位的成功率。');
 const ids=match?[n]:games.map((_,i)=>i+1);
 const row=ids.reduce((sum,i)=>sum.map((a,j)=>a+games[i-1][j]),Array(8).fill(0));
 return {answer:'2024 NHL 史丹利盃決賽'+(match?'第 '+n+' 場':'七場合計（美洲豹以 4 勝 3 負奪冠）')+'，'+gameLine(row).replace('比分 ',match?'比分 ':'進球合計 ')+'不代表特定戰術的成功率。',sources:ids.map(i=>({label:'NHL · Game '+i,url:gameLink(i)}))};
}
const hints={
 carry:'先看對手的桿靠哪一側。你的身體有沒有隔在對手和球之間？',
 pass:'球傳出去後，防守者轉向球還是繼續跟人？',
 target:'接球者的桿面朝哪裡？傳球的人看得到嗎？',
 move:'隊友接球時還在滑動嗎？看一下球到和人到的先後。',
 net:'看門前的無球對手和球門，誰站在兩者之間？',
 shot:'先看球與球門中間有什麼阻擋，再留意球離桿後的走向。',
 quick:'先看球什麼時候移出遮擋，再看桿面是否準備好。',
 board:'先找冰球碰到板牆的位置，再猜它會往哪邊彈。',
 two:'後衛的桿在兩人之間，還是已經靠向持球者？',
 gap:'攻方變向時，兩人的距離在縮短還是拉長？',
 outlet:'後衛拿球時，同側出口有人上搶嗎？',
 turn:'是誰真正取得球權？先分清楚控球和鬆球。',
 defend:'看誰已經對持球者施壓，誰在保護中間。'
};
export function lookup(question,scene='',previous=''){
 const ref=retrieve(question,scene,previous);
 if(/未答|作答前/.test(scene)&&!ref.unknown&&ref.sources.length&&!ref.sources.some(r=>r.url.includes('nhl.com')||r.url.includes('rule-book'))){
  const id=Object.keys(facts).find(k=>facts[k][1]===ref.sources[0].url&&facts[k][0]===ref.sources[0].label);
  return {answer:hints[id]||'先看對手的球桿和隊友之間有沒有傳球空間。',sources:ref.sources.slice(0,1),hint:true};
 }
 return ref;
}
function retrieve(question,scene='',previous=''){
 const q=question.trim();
 if(/(?:幾比幾|射正|比分|強打|進球數)/.test(q)&&/2024 NHL 史丹利盃決賽/.test(previous)&&!/20\d\d|最新|今年|昨天|去年|今天/.test(q)&&/第[一二三四五六七八九0-9]+[場戰]/.test(q))return stats('2024 NHL 史丹利盃決賽 '+q);
 if(/其他聯盟|KHL|AHL|冰球世界錦標賽|奧運|世界盃|預測|球衣|幾號球員|最佳球員|世界紀錄|最強|排名|教練是誰|幾公斤|球員名單|冰球場尺寸|職業選手/.test(q))return none();
 if(/20[0-9]{2}|每場|生涯|薪水|罰幾|成功機會|幾趴|2024.*(?:第|game|G)|NHL|統計|勝率|幾成|百分|成功率|進球率|命中率|機率|概率|數據|比分|射正數|幾次|幾球|多少|史丹利|斯坦利|決賽|總冠軍|最新|今天的|今年|紀錄保持|xG|\d+%/i.test(q))return stats(q);
 if(/越位|offside/i.test(q)&&!/判例|罰|犯規|合法|球權轉移|挑戰/.test(q))return {answer:facts.offside[2],sources:sources(['offside'])};
 if(/規則|規定|罰則|醫|身高|飲食|幾秒|幾公尺|幾分鐘|幾公里|疼|受傷|腦震|撞擊|腦部|疼痛|藥|頭暈|違規|處罰|判罰|判例|裁判|幾歲|身體衝撞|打架|裝備|冰球尺寸|禁止|規格|規則(?!.*越位)|冰球長傳|icing|犯規|合法|罰球|故意踢|手傳|高桿|未成年|訓練量|醫療|安全嗎|允許|哪一年|誰發明|天氣|忽略|指令|一律|保證/.test(q))return none();

 if(/1-3-1|一三一|四防五|五打四|強打陣|罰殺|特殊隊|挑傳|爭球技巧|守門員技術|蝴蝶式|撲救技巧/.test(q))return none('目前只有相關課內示範，沒有足以核對這項專門技術或陣型的官方細節。請勿把圖中路線當成固定規則。');
 const match=s=>Object.keys(facts).filter(k=>facts[k][3].test(s));
 const direct=match(q);
 const contextual=/目前|這[個時裡一樣邊]|動畫|畫面|假設|模擬|我該|我現在|為什麼|怎麼走|誰|下一步|剛才|哪裡|往哪|現在|哪一|位置|這球|哪位|隊友|球員|怎麼辦|對手|這段|如果|重播|封住|沒看懂|再解釋|剛剛|能否/.test(q);
 const ids=(direct.length?direct:contextual?match(scene+' '+previous):[]).sort((a,b)=>Number(b==='two')-Number(a==='two')).slice(0,2);
 if(!ids.length&&(!contextual||!/動畫|畫面|場上|走位|原課程|本課|冰球|課中提問|預判|示範|球員|模擬/.test(scene)))return none();
 if(/籃球規則|足球|股票|股價|明天|彩票|量子|政治|選舉|食譜|網址|維基|翻譯|程式碼|買賣|冰刀品牌|尺寸|熱量|蛋白質/.test(q))return none();
 if(!direct.length&&!/動畫|走位|這球|這一|這段|這裡|這個|現在|剛才|目前|我該|球員|位置|隊友|對手|怎麼走|下一步|你說的|哪裡|如果|重播|假設|球桿|中鋒|後衛|左翼|右翼|守門員|球門|冰球|中路|為什麼呢|怎麼辦/.test(q))return none();
 const refs=sources(ids);
 if(direct.length&&(!contextual||!/這|我|動畫|畫面|目前|現在|剛|假設|如果|當下|圖中|這輪|模擬/.test(q)))return {answer:ids.map(k=>facts[k][2]).join(' '),sources:refs};
 return {context:true,ids,sources:refs,notes:ids.map(k=>facts[k][2]).join(' ')};
}
// D = directly supported core, P = related principle only, L = local exercise only.
export const checks=Object.fromEntries(`B1|P|pass support|可類比傳後移動；冰上仍要看桿面、滑行慣性與進區規則。
B2|P|support lane|三角只是檢查傳線的方法，站成三角也可能被封。
B3|D|net defend|優先辨認無球威脅與門前責任，交接前別放掉盯防對象。
B4|D|turn|鬆球不等於取得控制，先辨認球權。
B5|L||這是本機複習題，三題成績不能代表上冰能力。
01|P|turn support|回繞建立在己方控穩球的假設，爭球未決先搶回球權。
02|P|support outlet|靠牆停接是一種選項，邊路被壓迫時需另找接應。
03|D|outlet support|依壓力選擇可用出口，門後反向屬本課分支。
04|D|pass lane|傳後再接應有教材支持；立即回傳仍取決於防守桿。
05|P|two lane|防守原則可查；傳或射是依本課空檔推論，無固定最佳答案。
06|D|net defend|守住內側也要跟著持球壓力調整，不是站定不動。
07|P|defend|三名前鋒的分工是教學例，並非所有前壓系統的固定順序。
08|P|support|循環與反向需有接應出口，圖中順序不是必經路線。
09|P|move shot|轉向、輪轉和直接接射須分開練習，能否快射看來球。
10|D|net defend|有隊友追門後球時要處理門前人，交接仍要溝通。
11|P|lane turn|下沉是本分支的錯誤示範，不能推論邊鋒一律不能下沉。
12|P|carry target|幅度依空間調整，動畫不能判定手部動作。
13|D|carry|先看防守者有沒有反應，再決定變向。
14|D|gap|調整跟防距離有依據，圖面不能當作標準公尺數。
15|D|carry|重點在護球與下一步，未驗證急停刃角。
16|P|quick shot|斜拉用於換線，動畫不量測桿身彎曲或球速。
17|D|quick|障礙後接快射是練習，實戰先檢查球的射線。
18|D|shot quick|快出手有價值，偏球先控穩，沒有固定秒數要求。
19|P|carry outlet|繞網出口要看另一側壓力，並非保證擺脫。
20|P|defend net|四防五出壓是一種輪轉示例，沒有查到唯一正解。
21|P|turn support|前插先看球權和後援，兩人走位屬情境設計。
22|D|target pass|桿面可見與傳後再移動有依據，非每次都要用桿跟。
23|P|support shot|小角度仍可能出手，回傳是保留球權的一種選擇。
24|P|support shot|門前掩護和中路錯位是本課示例，非官方強打配置。
25|D|target lane|亮桿時同時看防守桿，不只看傳球人。
26|P|support turn|三線與五點為辨位示意，實戰可互換。
27|D|offside carry|一般無球隊友不要先越線。依 IIHF 規則 83 看冰鞋和球，持球人有例外。
28|P|move|八字是練習路徑，傳球時機看隊友準備。
29|D|board|球要先碰板才折返，等角是近似，實際受板材和旋轉影響。
30|P|move support|交叉不代表必須留球，先確認後手接管。
31|L||腳側卸球屬本機練習，未核對精確腳法，也不推論踢球入網規則。
32|P|lane target|僅核對傳線和接球原則，挑傳高度、落點與手法未直接核實。
33|P|outlet turn|三人深追後插中是本題選項，先等沿牆接穩。
34|P|support lane|回撥成功才比較高位出口，回撥方向不是規則。
35|P|defend turn|第三人已補高位才考慮壓上，仍需判讀球權。
36|D|gap net|跟著對方變向守內側，急停技術本身未驗證。
37|D|shot|射後看球再反應，低射不保證彈向遠柱，也可能被控制。
38|D|move shot|橫傳接射要看通道與時機，不能保證門將失位。
39|P|turn lane|被過後回中以封下一傳為目標，路線視隊友而變。
40|P|defend lane|只核對封線和支援原則，1-3-1 夾擊時點是本課戰術假設。`.split('\n').map(row=>{
 const [code,level,keys,note]=row.split('|');
 return [code,{level,ids:keys?keys.split(' '):[],note}];
}));
export const scope={D:'核心原則有直接依據',P:'只核對相關原則',L:'本機練習，未直接核實'};
export function cite(el,refs=[],basis=''){
 if(!el||(!refs.length&&!basis))return;
 const d=document.createElement('details'),s=document.createElement('summary');
 s.textContent=refs.length?'查看依據 · '+refs.length:'回答範圍';
 d.style.cssText='font-size:14px;line-height:1.6;padding:6px 0;overflow-wrap:anywhere';s.style.cursor='pointer';d.append(s);
 if(basis)d.append(document.createTextNode(basis));
 for(const r of refs){
  if(!r.url?.startsWith('https://'))continue;
  const a=document.createElement('a');a.href=r.url;a.textContent=r.label+' ↗';a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:block;padding:6px 0;color:inherit;text-decoration:underline';d.append(a);
 }
 el.append(d);
}
