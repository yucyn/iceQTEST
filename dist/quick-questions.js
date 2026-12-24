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
 return questions=>buttons.forEach((b,i)=>{
  if(b.textContent!==questions[i])b.textContent=questions[i];
 });
}
