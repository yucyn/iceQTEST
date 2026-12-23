// Keep old bookmarks and completion records; use the same picker and lesson as the rest of the site.
export function mountPractice(courses,selectLesson,reset){
 const directory=document.getElementById('courseDirectory');
 const practiceId=(courseId,caseId)=>courseId==='center-net-front'?'010':caseId?.match(/^practice-(\d+)$/)?.[1];
 const button=document.createElement('button');
 button.className='mark-button';
 button.hidden=true;
 document.getElementById('markViewed').after(button);
 function update(id){
  button.hidden=!id;
  if(!id)return;
  const key='courtiq:practice:'+id;
  let done=false;
  try{done=localStorage.getItem(key)==='1'}catch{}
  function paint(){button.textContent=done?'✓ 練習已完成，取消標記':'標記練習完成';button.setAttribute('aria-pressed',String(done))}
  paint();
  button.onclick=()=>{done=!done;paint();try{localStorage.setItem(key,done?'1':'0')}catch{button.textContent+='（暫存）'}};
 }
 document.addEventListener('coursechange',({detail})=>update(practiceId(detail.id,detail.caseId)));
 function route(){
  const m=location.hash.match(/^#drills(?:-(\d+))?$/);
  if(!m)return;
  reset();
  if(m[1]){
   for(const c of courses){
    const scenario=c.cases.find(s=>practiceId(c.id,s.id)===m[1]);
    if(!scenario)continue;
    selectLesson(c.id,scenario.id);directory.open=false;
    document.getElementById('scenarioLabel').scrollIntoView({block:'start'});return;
   }
  }
  directory.open=true;directory.scrollIntoView({block:'start'});
 }
 window.addEventListener('hashchange',route);route();
}
