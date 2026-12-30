// Curated Traditional Chinese paraphrases. PDF fragments use the viewer's 1-based page.
const iihf='https://www.iihf.com/en/coaching/';
const hc='https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/';
const coach=hc+'Coaching/u9-program/downloads/2022/coach-1%20-skills-and-key-teaching-points-e.pdf#page=';
const canada=hc+'Players/Downloads/high_performance_u17_technical_package_e.pdf#page=8';
const usa='https://portal.usahockey.com/cx/hockey-development-coordinator/coaching-development/checking_manual.pdf#page=';
export const facts={
 freeze:['USA Hockey · 觀賽時預判下一步','https://www.usahockey.com/news_article/show/1100100-qanda-what-young-players-can-learn-from-watching-games','在接球前先暫停，找持球者、接應者和防守者。說出下一步和理由，再播放比較。若對手移動，你的選擇會改變嗎？',/停格|走位測驗|預判下一步|B5/i],
 exchange:['IIHF · 中路與側牆移動傳接',iihf+'18613/middle-to-boards-passing','一人從中路無球滑向側牆，另一人從底角帶球切向中間。兩人持續往球門滑行，桿面貼冰朝向來球，互傳後由最後接球者射門。',/八字|雙人移動傳接|中路與側牆|第 ?28 ?堂|移動傳接|底角切入/],
 scanCase:['NHL · 全明星賽追蹤分析','https://www.nhl.com/news/nhl-puck-player-tracking-system-trial-run-at-all-star-game-304264280','防守者擠到同側時，另一名攻方滑向門前。做走位測驗時，除看球以外，試著指出誰在保護球門。',/走位測驗|防守擠/i],
 rebuild:['Hockey Canada 第 14 頁 · 中區重整','https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Players/Downloads/2020/developing-defence-overview-e.pdf#page=14','後衛先讀壓力和接應。橫傳給搭檔後留在下方支援，往前傳出才跟上。爭球還沒控穩就先支援搶球。',/中區重整|爭球重組|中鋒回繞/i],
 regame:['NHL · 加拿大人對土狼','https://www.nhl.com/news/montreal-canadiens-arizona-coyotes-game-recap-338964628','霍夫曼談到中區重新集結時，要帶著速度和球權一起推進。先看持球者能否把球送到移動中的隊友。',/中區集結/i],
 boardRead:['NHL · 教練室 · 邊牆處理','https://www.nhl.com/news/coaches-room-wall-play-essential-in-todays-hockey','邊鋒靠牆接球前先看壓力。沿牆暢通可以向前，後衛封住板邊時，護住球再看中鋒的回接線，別往被封的中路硬傳。',/靠牆接|沿牆接|邊牆|post.?up/i],
 boardCase:['NHL · 油人對鴨隊','https://www.nhl.com/oilers/news/game-recap-ducks-6-oilers-5-02-25-26','油人曾沿板牆穿過中區讓 Roslovic 單刀。本課只在沿牆通道可用時選這條線。',/沿牆推進/i],
 low:['NHL · 國王對鴨隊','https://www.nhl.com/kings/news/12-27-25-final-kings-6-ducks-1','Kopitar 沿牆把球交給門後的 Kempe。先看下一個接球者在哪，再決定沿牆送球或保留球權。',/低位循環|沿牆循環/i],
 finish:['NHL · 金騎士對狂野','https://www.nhl.com/wild/news/minnesota-wild-vegas-golden-knights-game-5-recap-april-29-x5379','Stone 在藍線內接傳直接射門，球穿過門前掩護。高位先準備桿面，來球偏了就先停穩。',/高位接射|直接接射|一拍射門/i],
 rotate:['Hockey Canada 第 19 頁 · 進攻區輪轉與接射','https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Players/Downloads/2020/developing-defence-overview-e.pdf#page=19','後衛可練習往低位輪轉、和門後前鋒換位或從不同角度接射。練習時讓搭檔留在不同深度，別一起壓低。',/低位輪轉|門後反向|高位輪轉/i],
 cover:['NHL · Byfield 談邊鋒防守','https://www.nhl.com/news/topic/catching-up-with/quinton-byfield-in-good-spot-with-playoffs-approaching-for-los-angeles-kings','邊鋒要兼顧中路與高位對手。本題隊友已跟到牆邊，先守可封回傳的位置。門前漏人時要重新判斷。',/邊鋒防守|高位回傳|邊鋒下沉/i],
 exit:['Hockey Canada 第 12 頁 · 後衛回收球','https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Players/Downloads/2020/developing-defence-overview-e.pdf#page=12','撿球前回頭看追兵，拿球時找支援。若門後另一側已被封，先保球再換出口，別盲目繞到底。',/門後出球|繞網|繞門|後衛撿球/i],
 wheel:['NHL · 油人對國王 · 第四戰','https://www.nhl.com/oilers/news/game-recap-oilers-5-kings-4-ot-game-4-343828188','Bouchard 在自家門後停下，選左側出球給 Hyman。門後可以先看清楚再傳，不必每次都繞完整圈。',/門後停|門後出球/i],
 pkWall:['NHL · 教練分析 · 飛人對首都','https://www.nhl.com/news/flyers-face-capitals-in-game-5-280417468','飛人少防多時，高位前鋒從上方把持球者引向底線，讓回傳藍線更難。先守住內側，低位有人接手再交接。',/四防五|少防多|罰殺/i],
 second:['Hockey Canada 第 15 頁 · 第二波跟進','https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Players/Downloads/2020/developing-defence-overview-e.pdf#page=15','先確認己方控穩。兩名後衛錯開，一人跟進、一人留後。若回追者已守住內側，別硬插到前鋒前面。',/後衛前插|後衛跟進|後衛加入|二打二|第二波/i],
 rushCase:['NHL · 黑鷹對海怪','https://www.nhl.com/news/recap-blackhawks-take-fourth-straight-4-2-over-kraken-328055122','黑鷹從門後送到板邊，轉往另一側，再找到遠柱跟進的後衛 Jones。先看誰能接穩，跟進者再找不同通道。',/出區跟進|沿牆出區/i],
 drive:['NHL · 海怪對星隊 · 第五戰','https://www.nhl.com/kraken/news/final-buzzer-seattle-kraken-at-dallas-stars-game-5-344331690','Kartye 從中路攻門吸引防守，替 Larsson 留出空間。中路接應者也能不碰球就幫助隊友，兩翼別一起擠進去。',/三線|分線|中路推進/i],
 weave:['IIHF · 移動中傳接','https://www.iihf.com/en/coaching/18608/passing-and-stick-handling-while-moving','滑行中變換方向仍要抬頭看隊友。舊版固定八字路徑未取得直接依據，新版改練兩人移動傳接。',/八字|交叉點/i],
 combo:['NHL · 首都對紅翼','https://www.nhl.com/capitals/news/caps-tangle-over-wild-card-with-wings','首都曾由五人連續配合跨越全場得分。可觀察多人傳接節奏，不能用這一球證明固定八字路線最好。',/多人連傳/i],
 pointDraw:['NHL · 軍刀對國王','https://www.nhl.com/kings/news/1-29-26-final-kings-1-sabres-4','軍刀贏得進攻區爭球，送到右側高位直接射門。本課先把球留在藍線內，再觀察上搶方向，傳線被封就保球。',/進攻區爭球|爭球回撥/i],
 layers:['NHL · 海怪解析國王中區防線','https://www.nhl.com/kraken/news/3-game-essentials-seattle-kraken-at-los-angeles-kings-apr-3','中區 1-3-1 由一人先引導，中間三人橫向守通道，最後一人接應穿過防線的球。球確實到了邊牆才靠過去，別因假傳就全擠到同一側。',/中區陷阱|1-3-1|一三一|中區攔截/i],
 give:['Hockey Canada U9 · 第 17 課','https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Coaching/u9-program/downloads/2020/u9-practice-plan-17-e.pdf#page=1','傳切是傳球後再移動接應。練習時看回傳線，若被跟住，先移到隊友看得見的位置。',/傳切|給了就走/i],
 tri:['NHL · 金騎士 · 三角傳球','https://www.nhl.com/goldenknights/news/topic/game-recaps/golden-knights-suffer-shootout-defeat-to-sharks-on-saturday','鯊魚隊曾以三人三角傳球得分。練習時從球往兩位隊友各看一條線，別只看三人的外形。',/三角/i],
 read:['USA Hockey · 球場判讀','https://www.usahockey.com/news_article/show/1296361-hockey-sense-why-it-s-important-and-how-to-develop-young-players','用接近比賽的情境練觀察與選擇。換一名防守者的位置，再說一次為什麼要改變決定。一次答對不能證明上冰能力。',/走位測驗|球場判讀/i],
 regroup:['NHL · 油人 · 中區重整','https://www.nhl.com/oilers/news/game-recap-oilers-5-wild-3-01-15-25','油人在中區重整後，把球送到門前得分區。練習時先確認控球，再找前方接應，爭球未決時別急著散開。',/中區重整|中區重組/i],
 wall:['NHL · 雪崩 · 邊牆處理','https://www.nhl.com/avalanche/news/catching-up-with-logan-o-connor-338082464','邊牆接球時先看對方後衛是否壓下來。受壓時可考慮把球撥出區，別只等在原地。',/靠牆接|邊牆|Post-Up/i],
 rush:['NHL · 海怪影片分析 · 二打一','https://www.nhl.com/kraken/news/topic/analytics-with-alison/kraken-film-room-shane-wright-apr-2','二打一先看後衛選擇堵射線還是傳線，再看自己的球在正手還是反手。若要先調整才能射，空檔可能已經變小。',/二打一|二對一/i],
 press:['NHL · 雪崩 · 前場逼搶分工','https://www.nhl.com/avalanche/news/parker-kelly-story','雪崩這套前壓中，第一人搶球或引導方向，第二人到可能出球處，第三人失去球權時保護後方，控穩後才加入形成三角。',/前壓|前場逼搶|F[123]/i],
 cycle:['NHL · 海怪影片分析 · 循環','https://www.nhl.com/kraken/news/kraken-film-room-ryker-evans-mar-23','海怪用快速循環讓守方持續調整。練習時先看下一位接球者能否先到，沒出口就別盲目反向送球。',/低位循環|反向循環/i],
 timer:['Hockey Canada · 射門進程第 27 頁','https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Players/Downloads/2018/2018-19-shooting-scoring-pathway-e.pdf#page=27','直接接射是來球時直接出手。課堂可先分開練接傳和出手，來球偏離可控區時先接穩。',/直接接射|一拍射門/i],
 wing:['NHL · 海怪 · 位置分工','https://www.nhl.com/kraken/news/hockey-positions-explained-323011708','邊鋒也有防守任務。這堂先看高位對手是否空了，再決定是否下沉幫忙。',/邊鋒防守/i],
 width:['Hockey Canada · 第 42 頁','https://cdn.hockeycanada.ca/hockey-canada/Exclusive/return-to-hockey/downloads/HC_RTH_SeasonalStructure_ENG.pdf#page=42','滑行中交替練小幅和大幅控球。練習時先縮小幅度，能控制下一下再試著拉寬。',/寬窄|窄寬|控球幅度/i],
 drag:['NHL · 加拿大人 · Caufield 談射門','https://www.nhl.com/canadiens/news/cole-caufield-the-ultimate-student-of-the-game-319286112','出手前稍微拉動球可以改變射門角度。觀察球和防守桿的相對位置，別把拉得遠當作目的。',/斜拉|拉球射門/i],
 escape:['NHL · 軍刀 · 門後出球','https://www.nhl.com/sabres/news/buffalo-sabres-ramsus-dahlin-500th-game-oral-history-tage-thompson','達林在門後拿球，遇壓後回轉短傳。練習時先找出口，另一側有人封堵就不必繞到底。',/門後出球|繞網|繞門/i],
 kill:['NHL · 海怪分析 · 少防多','https://www.nhl.com/kraken/news/analytics-with-alison-inside-the-new-look-penalty-kill-337693186','少防多可以先阻礙對方控球進區，取得球後找清球路線。課內側牆出壓要看中路有沒有隊友保護。',/四防五|罰殺/i],
 pair:['NHL · 颶風 · 二打二進區','https://www.nhl.com/hurricanes/news/topic/game-coverage/recap-ehlers-heroics-help-canes-take-game-2','颶風曾在二打二進區後穿越中路。這是比賽個例，進區練習仍要先看藍線和守方的距離。',/二打二/i],
 angle:['NHL · 魔鬼 · 小角度選擇','https://www.nhl.com/devils/news/graves-tally-with-1-4-left-lifts-devils-341055228','魔鬼球員曾放棄小角度射門，傳給後方跟進者。先看接應者能否直接處理球，回傳線被封就別硬送。',/小角度/i],
 power:['NHL · 魔鬼 · 強打配置','https://www.nhl.com/devils/news/devils-notebook-9-21-24','魔鬼隊曾把中路接應和門前分給不同球員。練習時兩人錯開深度，讓持球者看見短傳出口。',/強打中路|五打四|門前分工/i],
 skate:['Hockey Canada · 第 48 頁','https://cdn.hockeycanada.ca/hockey-canada/Exclusive/return-to-hockey/downloads/HC_RTH_SeasonalStructure_ENG.pdf#page=48','來球偏到身後，可先用冰鞋把球導回球桿。先看哪邊沒人逼近，能直接用桿接住就不必多碰一次腳。',/冰鞋接|冰鞋內側|腳接球|偏球|冰鞋卸/i],
 sauce:['Hockey Canada · 第 47 頁','https://cdn.hockeycanada.ca/hockey-canada/Exclusive/return-to-hockey/downloads/HC_RTH_SeasonalStructure_ENG.pdf#page=47','可在移動中練反手挑傳。本課先看平傳是否被封，再找隊友前方的落冰空間，沒有落點就換線。教材沒有指定固定高度。',/挑傳|越桿/i],
 drop:['NHL · 加人 · 留球給後手','https://www.nhl.com/canucks/news/canucks-roll-over-blackhawks-with-balanced-attack-in-6-2-victory','加人快攻時曾把球留給後方跟進者射門。練習時先確認後手已到位，留球後讓開他的路。',/留球|交叉接管/i],
 join:['NHL · 海怪 · 後衛跟進','https://www.nhl.com/kraken/news/kraken-reward-will-borgen-with-new-two-year-contract-plus-add-forward--345278866','後衛也能加入快攻。練習時先確認隊友接穩、有人照顧後方，再決定是否前插。',/後衛加入|後衛前插|後衛跟進/i],
 draw:['NHL · 颶風 · 爭球回撥','https://www.nhl.com/hurricanes/news/svechnikov-scores-three-in-win-over-montreal','颶風曾贏得爭球，回撥到高位再轉送隊友射門。先看球是否確實回到己方，再找第二傳。',/爭球回撥|進攻區爭球/i],
 pinch:['NHL 教練室 · 後衛壓上','https://www.nhl.com/news/coaches-room-hurricanes-lightning-finding-success-without-top-defenseman','後衛沿牆壓上可嘗試把球留在進攻區。先看第三名前鋒能否守住高位，若後方無人就準備回撤。',/壓上|補高位/i],
 track:['NHL · 魔鬼 · 回追封線','https://www.nhl.com/devils/news/game-story-2025020268','魔鬼隊曾有球員回追時伸桿封門前傳線。被過後先看門前威脅，選能切斷下一傳的角度。',/回追|被過/i],
 trap:['NHL · 棕熊 · 中區攔截','https://www.nhl.com/bruins/news/need-to-know-preview-boston-bruins-vs-detroit-red-wings-287500344','渥太華曾使用中區 1-3-1 拖慢對手進區。這堂用前一、中三、後一辨認層次，不能從陣型推定何時必須夾擊。',/中區陷阱|中區攔截|1-3-1|一三一/i],
 full:['IIHF · 全場攻守轉換','https://www.iihf.com/en/coaching/18958/5vs5-offence','變換球權時，進攻方後衛可加入快攻，另一隊前鋒要回追。防守先保持在對手和己方球門之間，準備攔截傳球。',/全場轉換|回追補位/i],
 three:['IIHF · A-15 第 53 頁','https://blob.iihf.com/iihf-media/iihfmvc/media/downloads/sport%20files/learn%20to%20play/080210-ltp-practice-manual-level-a.pdf#page=53','三人可以先站成三角練傳接，再加入防守者觀察兩條傳線是否暢通。加防守者是本課變化。',/三角傳接/i],
 pass:['Hockey Canada · Coach 1 第 26 頁',coach+26,'傳完球通常要繼續滑到能接應的位置。若對手仍跟著你，先調整角度，別急著要回傳。',/傳後|傳完|傳出後|回傳|傳球後|傳切|給了球/],
 target:['IIHF · 接球與控球',iihf+'18617/receive%2C-stickhandle-around-the-body-and-pass','接球前讓傳球者看見桿面，彼此確認，再順著來球緩衝。',/亮桿|接球|桿面|停球|傳接/],
 move:['IIHF · 移動傳接',iihf+'18613/middle-to-boards-passing','移動中傳接要抬頭、保持滑行，讓桿面朝向來球，配合隊友抵達的時間。',/交叉|時機|八字|移動中|輪轉/],
 carry:['IIHF · 三門一對一',iihf+'19068/1vs1-three-gate-game','用身體位置護球，配合滑行與假動作爭取空間。觀察對手有沒有跟著移動，再選出口。',/控球|護球|帶球|擺脫|盤球|假動作|急停|反手(?:護球|帶球)|變向/],
 net:['Hockey Canada · 防守區門前卡位，PDF 第 23 頁',hc+'Players/Downloads/2018/2018-19-developing-hockey-defencemen-e.pdf#page=23','防守無球對手時，保持在他和己方球門之間。先看誰已在跟球，再找門前有沒有漏人。',/門前防守|門前人|防守側|守門前|守內|卡位|盯人|漏人|內線|遠柱/],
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
 freeze:'停下來看看球快到誰的桿面，另一人在哪裡？',
 exchange:'觀察隊友的速度和桿面，他還能往前滑嗎？',
 rebuild:'看球是否已經穩穩回到己方桿面，誰還在後面支援？',
 boardRead:'接球前先找上搶者。沿牆和內側各有多少空間？',
 pkWall:'注意第一位防守者的角度，還有誰能接手？',
 layers:'看守方分幾層，對手已經傳出還是只做假動作？',
 pointDraw:'看球、藍線與上搶者，哪條路還能傳？',
 second:'兩名後衛誰在球後？持球者已經控制住球了嗎？',
 weave:'接球時你還看得到下一位隊友嗎？',
 skate:'球在腳下哪一側？附近哪邊有空間讓桿面跟上？',
 sauce:'先看冰面傳線，再看桿後方有多少落冰空間。',
 drag:'球拉動前後，防守桿遮住的角度有變嗎？',
 pinch:'後衛離開藍線後，誰能先保護中路？',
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
 if(/未答|作答前/.test(scene)&&!ref.unknown&&ref.sources.length&&!ref.sources.some(r=>r.url.includes('nhl.com/scores/')||r.url.includes('rule-book'))){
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

 if(/(?:強打|進攻).*(?:1-3-1|一三一)|(?:1-3-1|一三一).*(?:強打|進攻陣)|強打陣|特殊隊|挑傳.*(?:公分|角度|高度數值)|爭球技巧|守門員技術|蝴蝶式|撲救技巧/.test(q))return none('目前只有相關課內示範，沒有足以核對這項專門技術或陣型的官方細節。請勿把圖中路線當成固定規則。');
 const match=s=>Object.keys(facts).filter(k=>facts[k][3].test(s));
 const direct=match(q);
 if(direct.includes('exchange')&&direct.includes('move'))direct.splice(direct.indexOf('move'),1);
 // Keep the focused lesson ahead of older general examples on the same subject.
 for(const [focus,older] of Object.entries({layers:'trap',pointDraw:'draw',second:'join',cover:'wing',boardRead:'wall',exit:'escape',pkWall:'kill',rebuild:'regroup',low:'cycle'}))
  if(direct.includes(focus)&&direct.includes(older))direct.splice(direct.indexOf(older),1);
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
export const checks=Object.fromEntries(`B1|D|give pass|核對傳後移動和再接應。籃球比喻不適用於進區規則。
B2|D|three tri lane|三角傳接有練習和實戰例。若兩條線都被封，換角度才有用。
B3|D|net defend|優先辨認無球威脅與門前責任，交接前別放掉盯防對象。
B4|D|turn|鬆球不等於取得控制，先辨認球權。
B5|D|freeze read three give full|依觀賽停格預判法改編。先猜、說理由，再對照動畫。三段為本站情境，不提供官方能力評級。
01|D|rebuild regame turn|核對先控球、讀壓力再重整。爭球回撥後的弧線是本課選項。
02|D|boardRead boardCase rebuild|核對沿牆推進和中鋒回接兩種選項。先讀上搶，停接時間不固定。
03|D|outlet support|依壓力選擇可用出口，門後反向屬本課分支。
04|D|pass lane|傳後再接應有教材支持；立即回傳仍取決於防守桿。
05|D|rush two|讀後衛封線與自己出手條件。即使射線開放，也要看能否及時調整桿面。
06|D|net defend|守住內側也要跟著持球壓力調整，不是站定不動。
07|D|press defend|核對第一人引導、第二人支援和第三人保護。分工依到達順序和球權改變。
08|D|rotate low cycle|核對低位循環與門後換位。出口被封時別照圖反傳。
09|D|rotate timer finish|高位直接接射有教材與比賽例。轉向及輪流入場是本站練法。
10|D|net defend|有隊友追門後球時要處理門前人，交接仍要溝通。
11|D|cover scanCase boardRead|邊鋒兼顧中路和高位。下沉分支示範重複追球時留下的傳線。
12|D|width carry|可核對移動中寬窄交替。幅度依可控距離調整，動畫不評量手部技術。
13|D|carry|先看防守者有沒有反應，再決定變向。
14|D|gap|調整跟防距離有依據，圖面不能當作標準公尺數。
15|D|carry|重點在護球與下一步，未驗證急停刃角。
16|D|drag quick|拉球能換出手角度。若仍被封就換選項，動畫無法測量壓桿力量。
17|D|quick|障礙後接快射是練習，實戰先檢查球的射線。
18|D|shot quick|快出手有價值，偏球先控穩，沒有固定秒數要求。
19|D|exit wheel escape|核對回頭觀察與門後選出口。停、繞或回傳看追兵方向。
20|D|pkWall defend|核對從上往下引導、限制回傳。交接要等低位隊友就位。
21|D|second rushCase pair offside|核對控穩後後衛錯位跟進。案例與本課二打二人數、路徑不同。
22|D|target pass|桿面可見與傳後再移動有依據，非每次都要用桿跟。
23|D|angle pass|小角度改傳後援有實例。高位被封時，不能硬套回傳路線。
24|D|power support|核對中路和門前分工。動畫從已進區開始，兩人錯位的距離依防守調整。
25|D|target lane|亮桿時同時看防守桿，不只看傳球人。
26|D|drive full rushCase offside|核對中路牽制與外側支援。三條通道用來辨位，球員可換線。
27|D|offside carry|一般無球隊友不要先越線。依 IIHF 規則 83 看冰鞋和球，持球人有例外。
28|D|exchange weave|採用 IIHF 中路與側牆雙人移動傳接，最後接球者射門。球員代號、時間及回傳點為本站示意。
29|D|board|球要先碰板才折返，等角是近似，實際受板材和旋轉影響。
30|D|drop move offside|可核對留給後手出手。後手未到先保球，原持球者讓路時也要看藍線。
31|D|skate target|可核對偏球從冰鞋轉回桿面。圖中只表示導球方向，不判定腳踝角度或踢球入網。
32|D|sauce lane offside|可核對移動反手挑傳。落點是情境判讀，俯視圖不顯示球的高度。
33|D|second rushCase full|核對第二波插上與搭檔留後。追兵有三人不代表中路一定開放。
34|D|pointDraw draw rotate offside|核對爭球回撥後的高位接射。留在藍線內，先看封線者再決定第二傳。
35|D|pinch press|核對沿牆壓上與第三人高位保護。即使有人補位也要判斷能否先碰到球。
36|D|gap net|跟著對方變向守內側，急停技術本身未驗證。
37|D|shot|射後看球再反應，低射不保證彈向遠柱，也可能被控制。
38|D|move shot|橫傳接射要看通道與時機，不能保證門將失位。
39|D|full track lane|核對回追時守內線、準備截傳。優先保護門前，不必追著球走相同路線。
40|D|layers trap lane|核對中區一、三、一的防守分層。沿牆夾擊時間屬課堂情境。`.split('\n').map(row=>{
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
