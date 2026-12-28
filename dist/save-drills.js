import {clips} from './goalie.js';
export const saves=[
 ['洛杉磯國王','2024-02-10',2023020816,416,'16:29','Fiala','反手',-85,5,'11.2','射手在門前近距離反手出桿，守方擠在門口。','留一人看射手的桿面，另一人守門前','兩人一起繞到射手背後','反手離門很近。守方從背後繞過去，可能來不及阻止第二次出桿。','手套能補上身體側面的空間，若接穩也能避免反彈。'],
 ['波士頓棕熊','2024-03-05',2023020981,397,'18:33','Marchand','腕射',81,-17,'9.3','油人少一人，射手在側面準備腕射，門前還有人。','近側伸桿封射線，另一人看門前','兩名守方都離開門前逼向側翼','少打一人時，兩人都追側翼會讓門前接應者無人看管。','橫移來不及用身體擋住時，持桿手的擋板能延伸覆蓋範圍。'],
 ['紐約遊騎兵','2023-10-26',2023020110,517,'19:08','Chytil','近門改向',-76,-9,'7.0','傳球橫過門前，接應者的桿面已在冰上。','遠側守住接應者內側，桿面封傳球線','遠側放掉接應者，滑去追傳球的人','橫傳能讓門將必須換邊。先守住接應者和球門之間，才有機會攔下改向。','橫移時伸展護腿能封住貼冰空間，仍要提防球從上方越過。']
];
const limits='只有官方射門事件點。未取得這一球的 EDGE 逐格軌跡，門將、守方和球路為教學示意。球高、反彈落點及實際防守分工未核實。';
export function drillArt(i,reveal){
 const [,,,,,,,x,y]=saves[i],sx=160-Math.sign(x)*y*6,sy=33+(89-Math.abs(x))*6;
 const dot=(x,y,c,l)=>'<g transform="translate('+x+' '+y+')"><circle r="12" fill="'+c+'"/><text text-anchor="middle" y="5" font-size="13" fill="white">'+l+'</text></g>';
 const side=Math.sign(sx-160);
 return '<svg viewBox="0 0 320 166" style="width:100%;display:block;background:#eff8fb;border-radius:12px" role="img" aria-label="球門朝上，橘點為出手位置，其他為示意"><path d="M142 33V14H178V33" fill="white" stroke="#c44437" stroke-width="3"/><path d="M124 33a36 36 0 0 0 72 0Z" fill="#bbdfef"/><path d="M0 33H320" stroke="#d89393"/>'+
 dot(160,44,'#19599b','門')+dot(160-side*31,73,'#506677','守')+dot(i===0?199:sx-side*34,i===0?100:i===1?73:91,'#506677','守')+
 (reveal?'<path d="M'+sx+' '+sy+' L'+(160+side*13)+' 47" stroke="#aa5316" stroke-width="3" stroke-dasharray="5 3"/><circle cx="'+(160+side*13)+'" cy="47" r="4"/>':'')+
 dot(sx,sy,'#bd470e','射')+'<text x="160" y="151" text-anchor="middle" font-size="13" fill="#16475a">'+(reveal?'虛線為可能球路 · 非追蹤':'橘色為出手點 · 藍灰為示意')+'</text></svg>';
}
export function runDrill(el,i,{request,offline,data,save}){
 const [team,date,id,event,time,who,kind,x,y,at,cue,best,other,why,use]=saves[i];
 const [actual,slug,fact,tip]=clips[i];
 const title=date+' 對'+team+' · 第一節 '+time;
 const root=el.querySelector('.drill');
 let prediction,def,ac;
 const draw=html=>{root.innerHTML=html;el.scrollTop=0};
 const start='<small>門將挑戰 '+(i+1)+' / 3 · '+title+'</small>';
 const button=(s,k)=>'<button class="light" data-pick="'+k+'">'+s+'</button>';
 const choices=(arr,fn)=>{
  const box=root.querySelector('.picks');
  box.innerHTML=arr.map((s,k)=>button(s,k)).join('');
  box.onclick=e=>{if(e.target.dataset.pick!=null)fn(arr[e.target.dataset.pick])};
 };
 const frozen=start+drillArt(i,false)+'<small>走位與球路為動畫示意 · 停格 對照原片約 '+at+' 秒，未取得本球 EDGE 軌跡</small><p>'+cue+'</p>';
 function play(reveal){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const svg=root.querySelector('svg'),[goal,near,far,shot]=svg.querySelectorAll('g');
  const side=-Math.sign(x*y);
  const move=(node,dx,dy,duration)=>node.animate([{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],{duration,easing:'ease-out'});
  if(!reveal){
   move(shot,[26,32,15][i],[57,38,21][i],1450);
   move(goal,-side*14,0,1400);move(near,-side*24,20,1250);
   move(far,side*16,25,1350);
   const puck=document.createElementNS(svg.namespaceURI,'circle');
   const sx=160-Math.sign(x)*y*6,sy=33+(89-Math.abs(x))*6;
   puck.setAttribute('cx',sx-side*11);puck.setAttribute('cy',sy-5);puck.setAttribute('r',3);svg.append(puck);
   move(puck,[26,32,134][i],[57,38,0][i],1450);
  }else{
   move(svg.querySelector(':scope > circle'), -Math.sign(x)*y*6-side*13,33+(89-Math.abs(x))*6-47,880);
   move(goal,-side*12,0,880);
  }
 }
 function first(){
  draw(frozen+'<strong>你預判 Skinner 會用哪裡擋球？</strong><div class="picks"></div><small>先猜，再看原片。單看出手點無法確定答案。</small>');
  play(false);
  const picks=root.querySelector('.picks');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   picks.hidden=true;setTimeout(()=>picks.hidden=false,1460);
  }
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
  const result=who+' 的'+kind+'被 Skinner 用'+actual+'擋下。';
  const video='https://www.nhl.com/video/'+slug;
  const fallback='本機教練｜'+tip+' '+why;
  draw(start+drillArt(i,true)+'<strong>'+(prediction===actual?'撲救預判相符':'你猜'+prediction+'，實際是'+actual)+'</strong><p>'+result+'</p><a target="_blank" rel="noopener noreferrer" href="'+video+'">看官方影片 · 約 '+at+' 秒 ↗</a><small>'+fact+'</small><p>教練判讀｜'+use+'</p><p>你的補位：'+def+'。'+(def===best?'符合練習目標。':'試試看：'+best+'。')+why+'</p><p class="advice" role="status"></p><small>'+limits+'</small><details><summary>查核比賽紀錄</summary><a class="light" target="_blank" rel="noopener noreferrer" href="https://api-web.nhle.com/v1/gamecenter/'+id+'/play-by-play">NHL 第 '+event+' 號事件 · '+kind+' ↗</a></details><button class="next">'+(i===2?'再練第一球':'下一球')+'</button><button class="retry light">重練這球</button>');
  play(true);const advice=root.querySelector('.advice');
  advice.textContent=offline()?fallback:'AI 教練正在對照你的判讀…';
  root.querySelector('.next').onclick=()=>location.hash='nhl-stop'+((i+1)%3+1);
  root.querySelector('.retry').onclick=()=>{ac?.abort();first()};
  const rec={event,id,prediction,def,matched:prediction===actual,cover:def===best,date:Date.now()};
  data.saveDrills=[...(data.saveDrills||[]),rec].slice(-100);save();
  if(offline())return;
  const scene='走位理由｜門將挑戰。'+title+'。'+cue+' 實際結果：'+result+fact+' 教學建議：'+use+best+'。'+why+' 學員預判：'+prediction+'，補位：'+def+'。'+limits+'請對照兩項選擇，解釋原因。防守建議屬推演，別把猜錯護具當觀念錯誤。';
  const current=ac=new AbortController(),timer=setTimeout(()=>current.abort(),14500);
  try{
   const res=await request({method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},signal:ac.signal,body:JSON.stringify({scene,question:prediction+'，'+def+'。'+reason})});
   const r=await res.json();
   advice.textContent=res.ok&&r.feedback?'AI 教練｜'+r.feedback:fallback;
  }catch{advice.textContent=fallback}finally{clearTimeout(timer)}
 }
 first();
 return ()=>{ac?.abort()};
}
