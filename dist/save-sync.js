// Approximate broadcast offsets in seconds, aligned to the first save and rebound.
export const offsets=[10.6,9.8,8.75];
// Rounded samples are useful during playback, but reserve the final tick for the actual stop.
export function sampleIndex(t,end){
 return t>=end?end:Math.min(end-1,Math.max(0,Math.round(t)));
}
export function pair(root,i,e,url,show,stop,lesson){
 const q=s=>root.querySelector(s),slider=q('input');
 let start=lesson?.start??offsets[i],limit=lesson?e.pause:e.end;
 const controls=document.createElement('div');
 controls.innerHTML='<div style="display:flex;gap:4px"><button class="light prev" aria-label="前一筆">−0.1</button><button class="toggle">播放</button><button class="light nextTick" aria-label="後一筆">+0.1</button><button class="light speed">0.5×</button></div><small class="hint"></small><small>每步一筆 EDGE（0.1 秒），非影片單幀。依轉播畫面估時，接觸瞬間可能有誤差。</small>';
 slider.after(controls);
 for(const b of controls.querySelectorAll('button'))b.style.cssText='padding:5px 1px;text-align:center;margin:2px 0';
 const box=document.createElement('div');
 q('svg').before(box);
 box.innerHTML='<button class="loadMovie">同步看 NHL 影片與動畫</button><small class="msg"></small>';
 const toggle=q('.toggle'),msg=q('.msg'),load=q('.loadMovie'),hint=q('.hint');
 const notes=lesson?.notes||[
 ['看 2 號出手，回頭找跟進的 55 號。','Lyon 的手套碰到球，球沒有停住。','看黑點離開門將，守方要回看 55 號。','55 號搶先補進。誰能先封住他的桿面？'],
 ['7 號在側翼，24 號已經靠近門前。','Allen 用擋板攔下腕射。','球回到門前，近側守方要留意 24 號。','24 號補進。少打一人時，別全追向側翼。'],
 ['17 號靠近球門，另一側的 95 號也能出桿。','Wolf 右護腿擋球。門前遮擋，觸球點不明。','球往另一側移動，守方要看住 95 號。','95 號補進。看他與門將之間的空間。']
 ][i];
 let media,iframe,raf,waiting,t=0,rate=.5,running=false,dead=false;
 function render(n){
  t=Math.min(limit,Math.max(0,n));show(t);
  if(lesson&&limit===e.end){
   const phase=t<=e.pause?'停格判讀':t<lesson.clock.releaseAt?'走位':t<lesson.clock.goalAt?'射門附近':'進球附近';
   lesson.label.textContent=phase+' · 影片約 '+(start+t/10).toFixed(1)+' 秒';
  }
  hint.textContent='教練提醒｜'+notes[lesson?(t<=e.pause?0:t<e.releaseAt?1:2):t<e.s?0:t<e.s+2?1:t<e.r?2:3];
 }
 function pause(){
  stop();running=false;cancelAnimationFrame(raf);media?.pause();toggle.textContent='播放';
 }
 function seek(n){
  pause();render(n);
  if(media)media.currentTime=start+t/10;
 }
 function play(){
  if(t>=limit-.01)seek(0);
  const zero=performance.now(),from=t;
  running=true;toggle.textContent='暫停';
  const tick=now=>{
   if(!running||dead)return;
   if(!media||(!media.seeking&&media.readyState>=2)){
    const next=media?(media.currentTime-start)*10:from+(now-zero)*rate/100;
    if(next>=limit)pause();
    render(next);
   }
   if(t>=limit){
    seek(limit);
    if(lesson&&limit===e.pause){
     const ask=()=>{
      if(dead||running||limit!==e.pause)return;
      if(media&&Math.abs(media.currentTime-start-limit/10)>.12)msg.textContent='影片定位有落差，請以 EDGE 停格判讀。';
      lesson.freeze();
     };
     if(media?.seeking){
      const timer=setTimeout(()=>{media?.removeEventListener('seeked',done);ask()},2000);
      const done=()=>{clearTimeout(timer);ask()};
      media.addEventListener('seeked',done,{once:true});
     }else ask();
    }
    return;
   }
   raf=requestAnimationFrame(tick);
  };
  if(media){
   media.playbackRate=rate;
   media.play().catch(()=>{if(running){pause();if(lesson&&limit===e.pause){seek(limit);lesson.freeze()}msg.textContent='影片播放受限，請再按播放或開啟下方官方影片。'}});
  }
  raf=requestAnimationFrame(tick);
 }
 slider.oninput=()=>seek(+slider.value);
 q('.prev').onclick=()=>seek(sampleIndex(t,limit)-1);
 q('.nextTick').onclick=()=>seek(sampleIndex(t,limit)+1);
 toggle.onclick=()=>running?pause():play();
 q('.speed').onclick=ev=>{
  const resume=running;pause();rate=rate===.5 ? .25 : rate===.25 ? 1 : .5;ev.currentTarget.textContent=rate+'×';if(resume)play();
 };
 if(!lesson)q('.slow').onclick=()=>{rate=.5;q('.speed').textContent='0.5×';seek(0);play()};
 load.onclick=()=>{
  pause();lesson?.begin();load.hidden=true;msg.textContent='正在載入 NHL 官方播放器…';
  iframe=document.createElement('iframe');
  iframe.title='NHL 官方比賽影片';iframe.allow='autoplay; fullscreen';
  iframe.style.cssText='display:block;border:0;width:100%;aspect-ratio:16/9;height:auto;background:black';
  iframe.srcdoc='<style>body{margin:0}video-js{display:block;width:100%!important;height:100vh!important}</style><video-js data-embed="default" data-account="6415718365001" data-player="default" data-video-id="'+url.split('-').pop()+'" playsinline muted controls></video-js><script src="https://players.brightcove.net/6415718365001/default_default/index.min.js"></script>';
  box.prepend(iframe);if(lesson){iframe.style.visibility='hidden';iframe.style.pointerEvents='none'}
  let tries=0,started=false;
  waiting=setInterval(()=>{
   if(dead)return;
   const v=iframe.contentDocument?.querySelector('video');
   const player=iframe.contentWindow?.videojs?.getAllPlayers?.()[0];
   if(v&&player?.mediainfo?.id&&!started){started=true;v.playsInline=true;player.muted(true);player.play()?.catch(()=>{if(!media&&!dead&&!lesson)msg.textContent='請輕觸影片啟動播放器。'})}
   if(v&&v.readyState>=1&&(lesson?String(player?.mediainfo?.id)===url.split('-').pop()&&Math.abs(v.duration-lesson.duration)<.45:Math.abs(v.duration-[42.77,44.58,19.55][i])<.35)){
    clearInterval(waiting);player?.controls(false);media=v;seek(0);
    msg.textContent='影片與 EDGE 約略同步 · 按播放開始';
    media.addEventListener('play',()=>{if(!running&&!dead){media.pause();seek(t)}});
    media.addEventListener('pause',()=>{if(running&&media.paused)pause()});
    if(lesson){
     msg.textContent='依轉播畫面估時 · 非官方逐幀對時';
     const ready=()=>{
      if(dead)return;
      clearTimeout(loadTimer);iframe.style.visibility='visible';controls.hidden=false;
      if(limit===e.pause)lesson.begin();
      play();
     };
     const loadTimer=setTimeout(()=>{if(dead)return;media.removeEventListener('seeked',ready);pause();media=null;iframe.remove();load.hidden=false;msg.textContent='影片定位逾時，已切回 EDGE。';if(limit===e.pause){seek(limit);lesson.freeze()}},12000);
     media.addEventListener('seeked',ready,{once:true});
     if(!media.seeking){media.removeEventListener('seeked',ready);ready()}
    }
    return;
   }
   if(++tries>=180){
    clearInterval(waiting);iframe.remove();load.hidden=false;if(lesson&&limit===e.pause){seek(limit);lesson.freeze()}
    msg.textContent='無法確認影片版本或連線。現在只播放 EDGE，可重試或開啟下方官方影片。';
   }
  },150);
 };
 render(0);
 const dispose=()=>{dead=true;clearInterval(waiting);pause();iframe?.remove();controls.remove();box.remove()};
 if(lesson){
  controls.hidden=true;
  load.textContent='同步看 NHL 影片與動畫';
  const label=lesson.label=document.createElement('small');
  controls.prepend(label);
  const fine=document.createElement('details');
  fine.innerHTML='<summary>對時依據與微調</summary><div style="display:flex"><button class="light">早 0.1 秒</button><button class="light">晚 0.1 秒</button></div><small></small>';
  controls.append(fine);
  const explain=document.createElement('small');
  explain.textContent=lesson.clock.action+'。'+lesson.clock.caveat+' 以轉播動作及 EDGE 球路估時，保留原始取樣間隔。';
  fine.querySelector('summary').after(explain);
  fine.hidden=true;lesson.fine=fine;fine.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
   start=Math.max(.1,Math.min(lesson.start+2,Math.max(lesson.start-2,start+(j ? .1 : -.1))));
   seek(t);fine.lastElementChild.textContent='影片起點約 '+start.toFixed(1)+' 秒';
  });
  dispose.restart=()=>{if(!media)return false;lesson.begin();seek(0);play();return true};
  dispose.review=()=>{
   limit=e.end;controls.hidden=false;lesson.fine.hidden=false;
   rate=.5;q('.speed').textContent='0.5×';
   seek(Math.max(0,e.pause-5));play();
  };
  dispose.hold=pause;
 }
 return dispose;
}