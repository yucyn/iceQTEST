function mountQuickQuestions(form, pause) {
 const box=document.createElement('fieldset');
 box.className='quickQuestions';
 const title=document.createElement('legend');
 title.textContent='想問什麼？點一下直接提問';
 box.append(title);
 const input=form.querySelector('textarea');
 input.before(box);
 const send=form.querySelector('[type=submit],#send');
 const sync=()=>box.disabled=send.disabled;
 new MutationObserver(sync).observe(send,{attributes:true,attributeFilter:['disabled']});
 const buttons=Array.from({length:3},()=>{
  const b=document.createElement('button');
  b.type='button';
  b.onclick=()=>{
   if(send.disabled)return;
   pause();
   const draft=input.value;
   input.value=b.textContent;
   form.requestSubmit();
   input.value=draft;
   form.querySelector('[role=log]').scrollIntoView({block:'nearest'});
  };
  box.append(b);return b;
 });

 const toggle=document.createElement('button');
 toggle.type='button';toggle.hidden=true;box.after(toggle);
 let current=[],follow=[],show=false;
 function paint(){
  title.textContent=show?'接著問教練 · 點一下直接追問':'想問什麼？點一下直接提問';
  toggle.hidden=!follow.length;
  toggle.textContent=show?'看目前走位的推薦問題':'回到上一則回答的延伸問題';
  const questions=show?follow:current;
  buttons.forEach((b,i)=>{if(b.textContent!==questions[i])b.textContent=questions[i]});
 }
 toggle.onclick=()=>{show=!show;paint()};
 function update(list){current=list;if(!show)paint()}
 update.clear=()=>{follow=[];show=false;if(current.length)paint()};
 update.follow=(answer,list,question)=>{
  follow=[...new Set([...(Array.isArray(list)?list:[]),...fallbackQuestions(answer),'重播時哪個細節最值得看？'])]
   .filter(q=>typeof q==='string'&&q!==question&&q.length<=55&&q.endsWith('？')).slice(0,3);
  show=true;paint();
 };
 return update;
}
function rinkSpot(x,y){
 const side=x<200?'左':x>400?'右':'中';
 const lane=y<110?'上':y>230?'下':'';
 if((x<100||x>500)&&Math.abs(y-170)<55)return x<100?'左側球門附近':'右側球門附近';
 if(y<45||y>295)return side+'路靠'+lane+'側邊線';
 return side==='中'?(lane?'中間偏'+lane:'中央'):side+lane+'方';
}
function fallbackQuestions(answer){
 const term=answer.match(/回繞|接應|回傳|補位|盯人|封堵|空切|拉開|搶球|回防|傳球|射門|防守|護球|轉身|移動|滑行/)?.[0]||'這個動作';
 return ['你說的「'+term+'」可以用白話解釋嗎？','要做好'+term+'，我該先看誰？','如果對手靠近，'+term+'要怎麼調整？'];
}
