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
  return {grade:'partial',focus:'space',feedback:prompt};
 }
 if(!response||!['clear','partial','wrong'].includes(response.grade)||!response.feedback?.trim())return null;
 const {grade,feedback}=response;
 // No measurements of shot speed, puck height or the player's state of mind in these clips.
 const unsupported=/(球速|冰球高度|離地高度|時速|公里每小時|故意讓|一定進球|必定得分)/.test(feedback)||
  [...feedback.matchAll(/\d+\s*(?:號|公尺|秒)/g)].some(([fact])=>!scene.replace(/\s/g,'').includes(fact.replace(/\s/g,'')));
 if(grade==='partial'&&(unsupported||!/[?？]|請.*(?:說|補|看|想)/.test(feedback)))return {...response,feedback:prompt};
 if(unsupported)return {...response,feedback:grade==='wrong'?'再檢查這個判斷。'+why:'回看這球的關鍵。'+why};
 return response;
}
