import {position} from './edge-rink.js';

export const saveGuide='13 號第一射被擋，球彈向門側，19 號補進。教學建議：門將先找球再移向近柱，近側防守者守住內線、注意 19 號桿面，另一人保護中路。球高、觸球護具、撲救意圖未核實，不能據此判定。';
export const clips=[
 ['手套','edm-lak-skinner-with-a-great-save-6346670136112','11.2 秒門將重心低，11.4 秒上身側倒、手臂伸出，11.6 秒多人擋住畫面。NHL 確認 Skinner 飛撲，用手套擋下 Fiala 的射門。','先看接球手伸向哪裡，再看球有沒有掉出來。若能接穩，就能減少補射。'],
 ['擋板','edm-bos-skinner-with-a-great-save-6348297651112','9.3 秒射手在畫面右側，9.5 秒門將向右側倒，9.7 秒手臂伸向門柱外。NHL 確認少打一人時，Skinner 橫撲用擋板攔下 Marchand。','看持桿手如何迎球，再找球的落點。若球仍在門前，隊友要先守住補射路線。'],
 ['護腿','stuart-skinner-with-a-spectacular-goalie-save-from-edmonton-oilers-6339942889112','7.1 秒門將已降低重心，7.2 至 7.3 秒護腿貼冰向畫面左側伸展，7.4 秒隊友滑入視線。NHL 確認 Skinner 橫跨門前，伸腿擋下射門。','看護腿是否封住冰面，再看遠柱。低球被擋後，遠側守方要留意跟進的球桿。']
];
export function prepareSave(panel,slider){
 panel.innerHTML='<div style="display:flex;gap:4px;flex-wrap:wrap">'+['第一射','撲救','反彈','補射'].map((s,i)=>'<button class="light" style="flex:1;padding:6px 2px;min-height:40px" data-step="'+[34,36,42,48][i]+'">'+s+'</button>').join('')+'</div><p class="moment"></p><small>主片約 6.0 秒 13 號出手，6.1–6.2 秒 42 號遮住門將，6.7 秒門將仍貼冰，7 秒 19 號在門側。影片與 EDGE 分別計時，未精確對幀。觸球護具不明。</small><button class="practice">挑戰另外三球</button><details><summary>手套、擋板還是護腿？看 3 段官方影片</summary><p>本球無法確認觸球護具。下列是同一門將的其他比賽，秒數取自各片，動作依關鍵畫面，護具依 NHL 說明。觸球瞬間可能受遮擋，沒有套用本球 EDGE。</p>'+clips.map(([name,url,fact,tip])=>'<p><a target="_blank" rel="noopener noreferrer" href="https://www.nhl.com/video/'+url+'">'+name+' ↗</a> · '+fact+'<br>教練提醒｜'+tip+'</p>').join('')+'</details>';
 panel.querySelector('.practice').onclick=()=>location.hash='nhl-stop1';
 for(const btn of panel.querySelectorAll('[data-step]'))btn.onclick=()=>{slider.value=btn.dataset.step;slider.oninput()};
}
export function detail(e,t){
 const i=Math.round(t);
 const note=i<33?'先找 13 號和門側的 19 號，誰能接到第二球？':i<36?'13 號出手。門將先對準球與球門之間的直線，別提早往門側移。':i<39?'球靠近 74 號後轉向。先看球有沒有離開門將，不能靠俯視圖判定哪件護具碰球。':i<46?'球往畫面下方彈。門將要找球、守近柱。近側守方可從內側限制 19 號的球桿，隊友留守中路。':'19 號從門側補進。回看反彈時，若兩人都追球，誰能阻止 19 號出桿？';
 return 'EDGE 第 '+(i+1)+' 筆 · 約 '+(i/10).toFixed(1)+' 秒｜'+note;
}
export function closeup(e,t){
 const puck=e.players.find(r=>r[0]==='p');
 let art='<rect x="480" y="85" width="120" height="98" fill="#f3fbfc"/><path d="M567 85V183 M567 118H574V137H567" fill="none" stroke="#db5348"/><path d="M567 110 Q532 127 567 145Z" fill="#c4e4f9"/>';
 for(const r of e.players){
  if(r===puck)continue;
  const pt=position(r,t);if(!pt)continue;
  const color=r[2]?'#125cc1':r[0]==='a'?'#b6430e':r[0]==='b'?'#006961':'#536779';
  art+='<g transform="translate('+pt.join(' ')+')"><circle r="5" fill="'+color+'"/><text y="1.7" text-anchor="middle" font-size="5" fill="white">'+r[1]+'</text></g>';
 }
 for(const [a,b,color] of [[33,e.saveAt,'#1362cf'],[e.saveAt,e.releaseAt,'#df9200'],[e.releaseAt,e.end,'#da194c']]){
  const pts=[];
  for(let j=a;j<=Math.min(t,b);j++)pts.push(position(puck,j).join(','));
  if(t>a&&t<b&&t%1)pts.push(position(puck,t).join(','));
  if(pts.length>1)art+='<polyline fill="none" stroke="'+color+'" stroke-width="1.3" points="'+pts.join(' ')+'"/>';
 }
 const [x,y]=position(puck,t);
 return art+'<circle cx="'+x+'" cy="'+y+'" r="1.8" stroke="white" stroke-width=".5" fill="black"/>';
}
