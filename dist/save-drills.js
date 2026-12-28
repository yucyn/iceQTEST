import {pair} from './save-sync.js';
import {tracks} from './save-tracks.js';
export const saves=[
 ['油人對紅翼','00:42','Bouchard','快速射門','Lyon','手套','Holloway','00:44','2 號準備射門，55 號從後方跟進。','一人干擾射門，另一人回看 55 號','兩人都追 2 號，先放掉跟進者','55 號從後方切進門前，若只盯著首射球員，就可能漏掉第二波。','手套有機會接穩球，但碰到手套不代表球已停住。','detroit-red-wings-edmonton-oilers-game-recap-february-13'],
 ['參議員對魔鬼','00:36','Tkachuk','腕射','Allen','擋板','Cozens','00:37','魔鬼少一人。7 號在側翼準備出手，24 號已到門前。','近側封射線，門前貼住 24 號的桿面','兩人都滑向側翼，留門將單獨守門前','24 號已在門前，反彈後守方很難再從側翼趕回來。','持桿手可用擋板擴大攔截範圍，球彈回門前時要立刻找球。','new-jersey-devils-ottawa-senators-game-recap-january-31-2026'],
 ['黑鷹對火焰','18:50','Foligno','腕射','Wolf','右護腿','Mikheyev','18:52','門前連續搶球，17 號靠近門將，95 號在另一側。','一人看 17 號，另一人守住 95 號內側','所有人都往 17 號靠，讓出另一側','95 號就在另一邊，守方擠向持球人會留下近距離補射空間。','護腿可以封住冰面附近，但擋下來後還得留意門柱另一側。','chicago-blackhawks-calgary-flames-game-recap-december-21']
];
const videos=["https://www.nhl.com/video/det-edm-holloway-scores-goal-against-alex-lyon-6346841090112","https://www.nhl.com/video/njd-ott-cozens-scores-ppg-against-jake-allen-6388619190112","https://www.nhl.com/video/chi-cgy-mikheyev-scores-goal-against-dustin-wolf-6366328387112"];
const limits='EDGE 約每秒 10 筆，點間以動畫補足。停格與撲救時刻為估算。護具依 NHL 賽報，沒有護具座標，球高、精確接觸點和球員意圖不明。補位是教學建議。';
const colors={s:'#b34308',a:'#006957',b:'#006957',g:'#135cbe',d:'#556475'};
export function rink(i,t){
 const e=tracks[i],puck=e.rows.find(r=>r[0]==='p')[2];
 const at=(pts,n)=>pts[Math.floor(n)].map((x,k)=>(x+(pts[Math.ceil(n)][k]-x)*(n%1))/12);
 const [x,y]=at(puck,t);
 let out='<rect width="200" height="85" fill="#eef8fa"/><path d="M189 0V85 M189 39.5h3v6h-3" fill="none" stroke="#d35d57" stroke-width=".45"/><path d="M189 36.5a6 6 0 0 0 0 12" fill="#b9ddfa"/><path d="M169 5.5a15 15 0 1 0 .01 0 M169 49.5a15 15 0 1 0 .01 0" fill="none" stroke="#f0c8c8" stroke-width=".35"/>';
 const trail=(pts,n,c,w)=>{let a=[];for(let j=Math.max(0,Math.floor(t)-n);j<t;j++)a.push(at(pts,j).join(','));a.push(at(pts,t).join(','));return '<polyline points="'+a.join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" opacity=".66" fill="none"/>'};
 for(const [k,n,pts] of e.rows){
  if(k==='p')continue;
  const [u,v]=at(pts,t),r=i===2?1.18:2;
  out+=trail(pts,5,colors[k],.4)+'<g transform="translate('+u+' '+v+')"><circle r="'+r+'" fill="'+colors[k]+'" stroke="white" stroke-width=".2"/><text y="'+r*.34+'" text-anchor="middle" fill="white" font-size="'+r+'" font-weight="bold">'+n+'</text></g>';
 }
 return out+trail(puck,12,'#25282a',.48)+'<circle r=".68" fill="black" stroke="white" stroke-width=".18" cx="'+x+'" cy="'+y+'"/>';
}
export function drillArt(i,reveal){
 const e=tracks[i];
 return '<svg viewBox="'+['135 13 65 45','140 24 60 52','164 29 34 30'][i]+'" style="display:block;width:100%" role="img" aria-label="EDGE 球員與冰球位置">'+rink(i,reveal?e.end:e.p)+'</svg><small>EDGE · 橘色首射、綠色隊友、藍色門將、灰色守方</small>'+(reveal?'<input aria-label="逐格回看撲救" type="range" style="width:100%;height:30px" min="0" max="'+e.end+'" value="0"><small class="phase"></small><button class="slow light">慢動作重播</button>':'');
}
export function runDrill(el,i,{request,offline,data,save}){
 const [team,time,who,kind,keeper,gear,scorer,goalTime,cue,best,other,why,use,article]=saves[i];
 const e=tracks[i],{id,event}=e,actual=gear.replace('右',''),video=videos[i],tip=use;
 const title=team+' · 第三節 '+time+'–'+goalTime;
 const fact='NHL 賽報確認球從'+keeper+'的'+gear+'彈出，'+scorer+' 補射得分。';
 let frame,dispose;
 const root=el.querySelector('.drill');
 let prediction,def,ac;
 const draw=html=>{dispose?.();dispose=null;cancelAnimationFrame(frame);root.innerHTML=html;el.scrollTop=0};
 const start='<small>門將挑戰 '+(i+1)+' / 3 · '+title+'</small>';
 const button=(s,k)=>'<button class="light" data-pick="'+k+'">'+s+'</button>';
 const choices=(arr,fn)=>{
  const box=root.querySelector('.picks');
  box.innerHTML=arr.map((s,k)=>button(s,k)).join('');
  box.onclick=e=>{if(e.target.dataset.pick!=null)fn(arr[e.target.dataset.pick])};
 };
 const frozen=start+drillArt(i,false)+'<small>出手前停格 · 護具無獨立追蹤，僅憑位置無法確定答案。</small><p>'+cue+'</p>';
 function play(reveal){
  cancelAnimationFrame(frame);
  const svg=root.querySelector('svg'),slider=root.querySelector('input'),picks=root.querySelector('.picks'),end=reveal?e.end:e.p;
  function show(t){
   svg.innerHTML=rink(i,t);
   if(slider){
    slider.value=Math.round(t);
    root.querySelector('.phase').textContent='第 '+(1+Math.round(t))+' / '+(e.end+1)+' 筆 · '+(t<e.p?'出手前':t<e.s?'射門':t<e.s+1?'撲救附近':t<e.r?'反彈':'補射')+'（分段估算）';
   }
  }
  function replay(){
   cancelAnimationFrame(frame);
   if(picks)picks.hidden=true;
   const start=performance.now();
   function step(now){
    const t=Math.max(0,Math.min(end,(now-start)/165));
    show(t);
    if(t<end)frame=requestAnimationFrame(step);else if(picks)picks.hidden=false;
   }
   step(start);
  }
  if(slider){dispose=pair(root,i,e,video,show,()=>cancelAnimationFrame(frame));return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)show(end);else replay();
 }
 function first(){
  draw(frozen+'<strong>你預判 '+keeper+' 會用哪裡擋球？</strong><div class="picks"></div>');
  play(false);
  choices(['手套','擋板','護腿'],v=>{prediction=v;second()});
 }
 function second(){
  draw(frozen+'<strong>你選了'+prediction+'。隊友怎麼補位？</strong><div class="picks"></div><button class="back light">重選撲救</button>');
  root.querySelector('.back').onclick=first;
  choices(Math.random()<.5?[best,other]:[other,best],v=>{
   def=v;
   draw(start+drillArt(i,false)+'<p>你選了'+prediction+'，'+def+'。</p><textarea aria-label="判讀理由" maxlength="180" placeholder="你看到什麼線索？（選填）"></textarea><small>'+(offline()?'使用本機解說':'選擇和理由會送往 Cloudflare，請勿填寫個資。')+'</small><button class="submit">查看實戰與教練解說</button><button class="back light">重選補位</button>');
   root.querySelector('.back').onclick=second;
   root.querySelector('.submit').onclick=()=>review(root.querySelector('textarea').value.trim());
  });
 }
 async function review(reason){
  const result=who+' 的'+kind+'被 '+keeper+' 用'+gear+'擋下。';

  const fallback='本機教練｜'+tip+' '+why;
  draw(start+drillArt(i,true)+'<strong>'+(prediction===actual?'撲救預判相符':'你猜'+prediction+'，實際是'+actual)+'</strong><p>'+result+'</p><a target="_blank" rel="noopener noreferrer" href="'+video+'">看 NHL 官方影片 ↗</a><small>'+fact+'</small><p>教練判讀｜'+use+'</p><p>你的補位：'+def+'。'+(def===best?'符合練習目標。':'試試看：'+best+'。')+why+'</p><p class="advice" role="status"></p><small>'+limits+'</small><details><summary>查核比賽紀錄</summary><a class="light" target="_blank" rel="noopener noreferrer" href="'+e.url+'">Gamecenter · EDGE '+goalTime+' ↗</a><a class="light" target="_blank" rel="noopener noreferrer" href="https://www.nhl.com/news/'+article+'">NHL 賽報 · 護具依據 ↗</a><a class="light" target="_blank" rel="noopener noreferrer" href="https://api-web.nhle.com/v1/gamecenter/'+id+'/play-by-play">NHL 第 '+event+' 號事件 · '+kind+' ↗</a></details><button class="next">'+(i===2?'再練第一球':'下一球')+'</button><button class="retry light">重練這球</button>');
  play(true);const advice=root.querySelector('.advice');
  advice.textContent=offline()?fallback:'AI 教練正在對照你的判讀…';
  root.querySelector('.next').onclick=()=>location.hash='nhl-stop'+((i+1)%3+1);
  root.querySelector('.retry').onclick=()=>{ac?.abort();first()};
  const rec={event,id,prediction,def,matched:prediction===actual,cover:def===best,date:Date.now()};
  data.saveDrills=[...(data.saveDrills||[]),rec].slice(-100);save();
  if(offline())return;
  const scene='走位理由｜門將挑戰。'+title+'。'+cue+' 實際結果：'+result+fact+' 教學建議：'+use+best+'。'+why+' 學員預判：'+prediction+'，補位：'+def+'。'+limits+'請對照兩項選擇，說明撲救後反彈球與補位的關係，提醒學員重看一個關鍵動作。防守建議屬推演，別把猜錯護具當觀念錯誤。';
  const current=ac=new AbortController(),timer=setTimeout(()=>current.abort(),14500);
  try{
   const res=await request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},signal:ac.signal,body:JSON.stringify({scene,question:prediction+'，'+def+'。'+reason})});
   const r=await res.json();
   advice.textContent=res.ok&&r.feedback?'AI 教練｜'+r.feedback:fallback;
  }catch{advice.textContent=fallback}finally{clearTimeout(timer)}
 }
 first();
 return ()=>{dispose?.();cancelAnimationFrame(frame);ac?.abort()};
}
