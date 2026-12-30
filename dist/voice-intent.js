// Normalise the recognition transcript, never the original typed question.
const traditional=Object.fromEntries(Array.from('练应该谁队距离对个这边听懂么吗号选为刚说蓝绿灰红后卫锋门传线进场动错过问换时还跟护紧从压贴抢头冲里样帮简点让挡会转现带开间总觉实头请继续讲两认确没发给击侧见').map((k,i)=>[k,'練應該誰隊距離對個這邊聽懂麼嗎號選為剛說藍綠灰紅後衛鋒門傳線進場動錯過問換時還跟護緊從壓貼搶頭衝裡樣幫簡點讓擋會轉現帶開間總覺實頭請繼續講兩認確沒發給擊側見'[i]]));
export function spokenText(raw){
 return Array.from(String(raw||'').normalize('NFKC'),c=>traditional[c]||c).join('').trim()
 .replace(/^(腳連|較連|教鏈|教煉|交練)(?=我|請)/,'教練')
 .replace(/^(過|國|和)(?=現在要看誰|聽不懂|看不懂|該怎麼辦)/,'我')
 .replace(/^(過|或)(?=跟隊友)/,'我')
 .replace(/隊友是不是考太近/,'隊友是不是靠太近')
 .replace(/(對有|隊有)(?=的距離|拉開)/g,'隊友')
 .replace(/(左|右)候位/g,'$1後衛')
 .replace(/^(灰色|綠色)哪個/,'$1那個')
 .replace(/^(?:地說|縮)哪個[?？。]*$/,'你說哪個？');
}
export const compactVoice=s=>spokenText(s).replace(/[\s，。！？!?、,.]/g,'');
export function spokenChoice(raw,labels){
 const text=spokenText(raw);
 if(/[?？]|嗎|是不是|還是|不選|為什麼|為何|哪個/.test(text))return -1;
 const s=compactVoice(text).replace(/^(?:嗯|呃|那|好那|啊)/,'').replace(/^(?:我的答案是|答案是|我要選擇|我要選|我想選|我選擇|我選|選擇|選項|選|我要|回答)/,'').replace(/^(?:第|選項)/,'').replace(/[啦吧啊]$/,'');
 const m=s.match(/^([123一二三兩壹貳參])(?:號|個|項|號圈|個圈|個選項|個位置|號選項)?$/);
 if(m){
  const i=['1一壹','2二貳兩','3三參'].findIndex(x=>x.includes(m[1]));
  return i<labels.length?i:-1;
 }
 const simplify=x=>compactVoice(x.replace(/^[123] · /,'')).replace(/方$/,'');
 const matches=labels.map((x,i)=>simplify(x)===simplify(s)?i:-1).filter(i=>i>=0);
 return matches.length===1?matches[0]:-1;
}
export function voiceDecision(alts,labels){
 const {transcript,confidence}=alts[0]||{};
 const text=spokenText(transcript),s=compactVoice(text);
 if(!s||text.length>300||confidence>0&&confidence<.45)return {retry:'沒聽清楚。可以慢一點再說一次嗎？'};
 if(/^(?:不是|不要|不對|不是這個|取消|重來|重說)$/.test(s))return {cancel:true};
 const guess=s.match(/^(?:(?:落選|獲選|過選|我選|選)(?:第|的)?|的)([123一二三]|以|而)(?:號|好|個)$/);
 const pick=spokenChoice(text.split(/因為/)[0],labels);
 const possible=guess&&!/[?？]/.test(text)?spokenChoice(guess[1].replace('而','二').replace('以','一'),labels):-1;
 const index=pick>=0?pick:possible;
 if(labels.length&&index>=0){
  const conflicts=alts.slice(1).some(a=>{
   const n=spokenChoice(a.transcript,labels);
   return n>=0&&n!==index;
  });
  if(conflicts)return {retry:'聽到兩個不同的選項。你要選第幾個？請只說一個。'};
  return {index,confirm:pick<0||!confidence||confidence<.7||/吧$/.test(s),reason:text.match(/因為.+$/)?.[0]};
 }
 if(labels.length&&(/^(?:獲選|落選|過選)/.test(s)||/^(?:我選|選項|第|選|我想選|答案是|[123一二三四])/.test(s)&&!/為什麼|誰|怎麼|哪裡/.test(s)))return {retry:'你想選哪一個？請只說一個編號，例如「我選第二個」。'};
 if(/^(?:拿我的|拿我呢|那我的|拿我勒)$/.test(s))return {confirmText:'那我呢？'};
 if(/水災|納德馬|國代怎麼辦/.test(s))return {retry:'我沒聽懂。你想問自己、隊友，還是對手？請換個說法。'};
 return {text};
}
