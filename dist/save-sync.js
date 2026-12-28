// Approximate broadcast offsets in seconds, aligned to the first save and rebound.
export const offsets=[10.6,9.8,8.75];
export function pair(root,i,e,url,show,stop){
 const q=s=>root.querySelector(s),slider=q('input'),start=offsets[i];
 const controls=document.createElement('div');
 controls.innerHTML='<div style="display:flex;gap:4px"><button class="light prev" aria-label="前一筆">−0.1</button><button class="toggle">播放</button><button class="light nextTick" aria-label="後一筆">+0.1</button><button class="light speed">0.5×</button></div><small class="hint"></small><small>每步一筆 EDGE（0.1 秒），非影片單幀。依轉播畫面估時，接觸瞬間可能有誤差。</small>';
 slider.after(controls);
 for(const b of controls.querySelectorAll('button'))b.style.cssText='padding:5px 1px;text-align:center;margin:2px 0';
 const box=document.createElement('div');
 q('svg').before(box);
 box.innerHTML='<button class="loadMovie">同步看 NHL 影片與動畫</button><small class="msg"></small>';
 const toggle=q('.toggle'),msg=q('.msg'),load=q('.loadMovie'),hint=q('.hint');
 const notes=[
 ['看 2 號出手，回頭找跟進的 55 號。','Lyon 的手套碰到球，球沒有停住。','看黑點離開門將，守方要回看 55 號。','55 號搶先補進。誰能先封住他的桿面？'],
 ['7 號在側翼，24 號已經靠近門前。','Allen 用擋板攔下腕射。','球回到門前，近側守方要留意 24 號。','24 號補進。少打一人時，別全追向側翼。'],
 ['17 號靠近球門，另一側的 95 號也能出桿。','Wolf 右護腿擋球。門前遮擋，觸球點不明。','球往另一側移動，守方要看住 95 號。','95 號補進。看他與門將之間的空間。']
 ][i];
 let media,iframe,raf,waiting,t=0,rate=.5,running=false,dead=false;
 function render(n){
  t=Math.min(e.end,Math.max(0,n));show(t);
  hint.textContent='教練提醒｜'+notes[t<e.s?0:t<e.s+2?1:t<e.r?2:3];
 }
 function pause(){
  stop();running=false;cancelAnimationFrame(raf);media?.pause();toggle.textContent='播放';
 }
 function seek(n){
  pause();render(n);
  if(media)media.currentTime=start+t/10;
 }
 function play(){
  if(t>=e.end-.01)seek(0);
  const zero=performance.now(),from=t;
  running=true;toggle.textContent='暫停';
  const tick=now=>{
   if(!running||dead)return;
   if(!media||(!media.seeking&&media.readyState>=2))render(media?(media.currentTime-start)*10:from+(now-zero)*rate/100);
   if(t>=e.end){seek(e.end);return}
   raf=requestAnimationFrame(tick);
  };
  if(media){
   media.playbackRate=rate;
   media.play().catch(()=>{if(running){pause();msg.textContent='影片播放受限，請再按播放或開啟下方官方影片。'}});
  }
  raf=requestAnimationFrame(tick);
 }
 slider.oninput=()=>seek(+slider.value);
 q('.prev').onclick=()=>seek(Math.round(t)-1);
 q('.nextTick').onclick=()=>seek(Math.round(t)+1);
 toggle.onclick=()=>running?pause():play();
 q('.speed').onclick=ev=>{
  const resume=running;pause();rate=rate===.5 ? .25 : rate===.25 ? 1 : .5;ev.currentTarget.textContent=rate+'×';if(resume)play();
 };
 q('.slow').onclick=()=>{rate=.5;q('.speed').textContent='0.5×';seek(0);play()};
 load.onclick=()=>{
  pause();load.hidden=true;msg.textContent='正在載入 NHL 官方播放器…';
  iframe=document.createElement('iframe');
  iframe.title='NHL 官方比賽影片';iframe.allow='autoplay; fullscreen';
  iframe.style.cssText='display:block;border:0;width:100%;aspect-ratio:16/9;height:auto;background:black';
  iframe.srcdoc='<style>body{margin:0}video-js{display:block;width:100%!important;height:100vh!important}</style><video-js data-embed="default" data-account="6415718365001" data-player="default" data-video-id="'+url.split('-').pop()+'" playsinline muted controls></video-js><script src="https://players.brightcove.net/6415718365001/default_default/index.min.js"></script>';
  box.prepend(iframe);
  let tries=0,started=false;
  waiting=setInterval(()=>{
   if(dead)return;
   const v=iframe.contentDocument?.querySelector('video');
   const player=iframe.contentWindow?.videojs?.getAllPlayers?.()[0];
   if(v&&player?.mediainfo?.id&&!started){started=true;v.playsInline=true;player.muted(true);player.play()?.catch(()=>{if(!media&&!dead)msg.textContent='請輕觸影片啟動播放器。'})}
   if(v&&v.readyState>=1&&Math.abs(v.duration-[42.77,44.58,19.55][i])<.35){
    clearInterval(waiting);player?.controls(false);media=v;seek(0);
    msg.textContent='影片與 EDGE 約略同步 · 按播放開始';
    media.addEventListener('play',()=>{if(!running&&!dead){media.pause();seek(t)}});
    media.addEventListener('pause',()=>{if(running&&media.paused)pause()});
    return;
   }
   if(++tries>=180){
    clearInterval(waiting);iframe.remove();load.hidden=false;
    msg.textContent='無法確認影片版本或連線。現在只播放 EDGE，可重試或開啟下方官方影片。';
   }
  },150);
 };
 render(0);
 return ()=>{dead=true;clearInterval(waiting);pause();iframe?.remove()};
}