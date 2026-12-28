// A confirmed misconception needs a visible cause and a concrete alternative.
// These topics choose a teaching cue only after the model judges the reasoning.
function repair(text){
 if(/(別|不要|不該|不能|避免|不應|不會|沒有必要).{0,10}(擠|疊|追|傳|放掉)/.test(text))return null;
 if(/(門前|漏人|補射|遠柱|弱側)/.test(text)&&/(追|不看|不管|放掉|不用|忽略)/.test(text))
  return {focus:'pressure',feedback:'全員追球會漏掉門前的接應者。讓最近的人壓迫持球者，另一人守住內側，留意補射的球桿。'};
 if(/(疊在|擠在|重疊|同一條|排成一線|站成一排)/.test(text)&&/(防守|封|傳|接應)/.test(text))
  return {focus:'space',feedback:'接應者站在同一條傳球線上，守方一支球桿就可能封住兩人。試著橫移一步，讓持球者看見第二條傳線。'};
 if(/(桿面|球桿|桿子|攔截|截球)/.test(text)&&/(傳到|傳向|直傳|傳給|穿過|碰到球)/.test(text))
  return {focus:'pressure',feedback:'把球送向對手的桿面會增加被截球的風險。先看桿面封住哪一側，再換角度傳到隊友能接的位置。'};
 return null;
}
// Separate the predicted outcome from the quality of the explanation.
const normalize=s=>s.replace(/[\s，。！？、,.!?「」]/gu,'');
export function reviewReason({choice,reason,number,why,scene,theme},response){
 const text=normalize(reason);
 const generic=/^(?:我覺得|因為|所以|這裡|那裡|感覺|這樣|我選這個|我|是)*(?:有空間|比較好|看起來比較好|有空檔|能進球|會進球|猜的|不知道|不確定|直覺|比較安全|可以射門)(?:吧|啊|而已)?$/u;
 const cue=({
  tip:'門前誰能先把桿面放到球路上',
  rebound:'冰球彈向哪裡，誰有機會先碰球',
  rush:'守方在封持球者，還是在擋傳球路線',
  pass:'隊友的桿面和防守者的球桿在哪裡',
  wing:'守門員和近柱之間還剩多少角度'
 })[theme]||'防守者封住了哪一條路線';
 const prompt='重看 '+number+' 號附近，'+cue+'？這會怎麼影響你的選擇？';
 if(generic.test(text)||text===normalize(choice)||text==='我選'+normalize(choice)){
  return {grade:'partial',focus:theme==='rebound'?'timing':theme==='rush'?'pressure':'space',feedback:prompt};
 }
 if(!response||!['clear','partial','wrong'].includes(response.grade)||!response.feedback?.trim())return null;
 const {grade,feedback}=response;
 if(grade==='wrong'){
  const cue=repair(text);
  if(cue)return {...response,...cue};
 }
 // No measurements of shot speed, puck height or the player's state of mind in these clips.
 const unsupported=/(球速|冰球高度|離地高度|時速|公里每小時|防守意圖|故意讓|一定進球|必定得分)/.test(feedback)||
  [...feedback.matchAll(/\d+\s*(?:號|公尺|秒)/g)].some(([fact])=>!scene.replace(/\s/g,'').includes(fact.replace(/\s/g,'')));
 if(grade==='partial'&&(unsupported||!/[?？]|請.*(?:說|補|看|想)/.test(feedback)))return {...response,feedback:prompt};
 if(unsupported)return {...response,feedback:grade==='wrong'?'再檢查這個判斷。'+why:'回看這球的關鍵。'+why};
 return response;
}
