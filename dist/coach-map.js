function mountCoachMap(svg,log,read,pause){
 const panel=document.createElement('div');
 panel.className='coachMap';panel.hidden=true;log.after(panel);
 panel.innerHTML='<div><strong>教練圖解</strong><button type="button">隱藏標示</button></div><div class="mapBody"><div class="mapChips"></div><div class="mapView"></div><small></small></div>';
 const compare=mountComparison(log,read,pause,svg);
 const toggle=panel.querySelector('button'),body=panel.querySelector('.mapBody'),chips=panel.querySelector('.mapChips');
 let chosen=[],zoneList=[],focus='',layer=null,last='',key='';
 const zones=[
  [/左(?:側|邊)?(?:球門|門前)|自家門前|己方門前/,'左側門前',.14,.5,.09,.16],
  [/右(?:側|邊)?(?:球門|門前)|對方門前/,'右側門前',.86,.5,.09,.16],
  [/中路|中間|中央|中線/,'中路',.5,.5,.33,.12],
  [/左上/,'左上方',.2,.23,.14,.14],[/左下/,'左下方',.2,.77,.14,.14],
  [/右上/,'右上方',.8,.23,.14,.14],[/右下/,'右下方',.8,.77,.14,.14],
  [/上方|上側|偏上/,'上方',.5,.19,.32,.1],[/下方|下側|偏下/,'下方',.5,.81,.32,.1],
  [/左側|左方|左邊/,'左側',.2,.5,.13,.29],[/右側|右方|右邊/,'右側',.8,.5,.13,.29]
 ];
 function remove(){layer?.remove();layer=null}
 function clear(){remove();panel.hidden=true;chosen=[];focus='';last='';key=''}
 function show(answer,question){
  clear();
  const f=read(),text=answer+' '+question;
  key=f.key;
  chosen=f.players.filter(p=>p.match.test(text));
  if(!chosen.length)chosen=f.players.filter(p=>p.id===f.role);
  zoneList=zones.filter(([re])=>re.test(answer.replace(/往(?:畫面)?[左右上下]方滑/g,''))).slice(0,2);
  if(!zoneList.some(z=>z[1].includes('門前'))&&/球門|門前|禁區/.test(answer)){
   const own=/守住|防守|保護|自己|我方|自家|回防/.test(answer);
   zoneList=[zones[own?0:1],...zoneList.slice(0,1)];
  }
  if(!zoneList.length&&chosen.length){
   const [x,y]=chosen[0].at(f.t);
   zoneList=[[null,chosen[0].label+'附近',x/f.w,y/f.h,.105,.13,true]];
  }
  panel.hidden=false;body.hidden=false;toggle.textContent='隱藏標示';
  chips.replaceChildren();
  for(const p of (chosen.length>1?[{id:'',label:'全部'},...chosen]:chosen)){
   const b=document.createElement('button');b.type='button';b.textContent=p.label;b.dataset.player=p.id;
   b.onclick=()=>{focus=p.id;last='';sync()};chips.append(b);
  }
  sync();
 }
 function sync(){
  if(panel.hidden||body.hidden)return;
  const f=read();
  if(f.key!==key){clear();return}
  const {w,h,t,end,blind}=f;
  const stamp=t.toFixed(3)+focus+f.hideOpp;
  if(last===stamp&&layer?.isConnected)return;
  last=stamp;remove();
  const scale=w/600,rad=w===600?26:29;
  const marked=f.players.filter(p=>chosen.some(c=>c.id===p.id)&&(!focus||focus===p.id));
  for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.player===(focus|| (chosen.length===1?chosen[0].id:''))));
  let shapes='',past=false,next=false; const bounds=[];
  for(const [,name,cx,cy,rx,ry,track] of zoneList){
   const [x,y]=track?marked[0].at(t).map((v,i)=>v/(i?h:w)):[cx,cy];
   bounds.push([x*w,y*h]);
   shapes+='<ellipse cx="'+x*w+'" cy="'+y*h+'" rx="'+rx*w+'" ry="'+ry*h+'" fill="#a78bfa" fill-opacity=".24" stroke="#7040bd" stroke-width="'+2*scale+'" stroke-dasharray="8 6"/>';
  }
  for(const p of marked){
   if(p.opp&&f.hideOpp)continue;
   const [x,y]=p.at(t);
   for(const future of (blind?[false]:[false,true])){
    const a=future?t:Math.max(0,t-2),b=future?Math.min(t+2,end):t;
    const pts=Array.from({length:25},(_,i)=>p.at(a+(b-a)*i/24));
    bounds.push(...pts);
    if(!pts.some(([u,v])=>Math.hypot(u-x,v-y)>rad))continue;
    if(future)next=true;else past=true;
    const color=future?'#b83409':'#005f65';
    const path=' points="'+pts.join(' ')+'" fill="none" stroke-linejoin="round"';
    shapes+='<polyline'+path+' stroke="white" stroke-width="'+8*scale+'"/><polyline'+path+' stroke="'+color+'" stroke-width="'+5*scale+'" '+(future?'stroke-dasharray="10 6"':'')+'/>';
    const [u,v]=pts.at(-1),prior=pts.slice().reverse().find(([i,j])=>Math.hypot(u-i,v-j)>5);
    if(future&&prior)shapes+='<path d="M-14 -8L0 0L-14 8" stroke="'+color+'" fill="none" stroke-width="5" transform="translate('+u+' '+v+') rotate('+Math.atan2(v-prior[1],u-prior[0])*180/Math.PI+') scale('+scale+')"/>';
   }
   shapes+='<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="none" stroke="#80540a" stroke-width="9"/><circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="none" stroke="#ffce32" stroke-width="6"/>';
  }
  layer=document.createElementNS('http://www.w3.org/2000/svg','g');
  layer.setAttribute('class','coachOverlay');layer.setAttribute('pointer-events','none');layer.setAttribute('aria-hidden','true');
  layer.innerHTML=shapes;
  svg.insertBefore(layer,svg.querySelector('#opponents,.beginnerTokens'));
  if(f.playing&&panel.querySelector('.mapView svg')&&Math.abs(t-(panel.lastTime??-1))<.125)return;
  panel.lastTime=t;
  const mini=svg.cloneNode(true);
  const fit=(axis,size,min)=>{
   const coords=bounds.map(p=>p[axis]);
   const lo=Math.min(...coords),hi=Math.max(...coords);
   const span=Math.min(size,Math.max(min,hi-lo+125));
   return [Math.max(0,Math.min(size-span,(lo+hi-span)/2)),span];
  };
  const [left,width]=fit(0,w,w===600?600:480),[top,height]=fit(1,h,h===340?340:320);
  mini.querySelectorAll('#trails,#future,#connections').forEach(el=>el.remove());
  mini.removeAttribute('id');mini.removeAttribute('tabindex');mini.setAttribute('viewBox',[left,top,width,height].join(' '));
  mini.setAttribute('aria-label','教練圖解 '+marked.map(p=>p.label).join('、'));
  mini.querySelectorAll('[id],[tabindex]').forEach(el=>{el.removeAttribute('id');el.removeAttribute('tabindex');el.removeAttribute('role');el.removeAttribute('data-role')});
  mini.querySelectorAll('text').forEach(el=>{if(el.textContent.length<4)el.style.fontSize=w===600?'22px':'24px'});
  panel.querySelector('.mapView').replaceChildren(mini);
  panel.querySelector('strong').textContent='教練圖解 · '+t.toFixed(1)+' 秒';
  panel.querySelector('small').textContent='金圈是球員，紫色是'+(zoneList.map(z=>z[6]?marked[0].label+'附近':z[1]).join('、')||'提示區')+'。'+(past?'綠實線是剛滑過的路。':'')+(next?'橘虛線是接下來兩秒內的示範。':'')+(f.hideOpp&&marked.some(p=>p.opp)?'開啟對手顯示即可看到對方球員。':'');
 }
 toggle.onclick=()=>{body.hidden=!body.hidden;toggle.textContent=body.hidden?'顯示標示':'隱藏標示';if(body.hidden)remove();else sync()};
 return {clear,show,sync,compare};
}
