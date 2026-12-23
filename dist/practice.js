import {practices} from './practice-data.js';

export function mountPractice(courses,selectLesson,pause) {
 const root=document.createElement('section');
 root.id='drillLibrary';
 root.innerHTML=`<details><summary><span>冰球練習板 <b></b></span><small aria-live="polite"></small></summary>
 <div class="pf"><input type="search" aria-label="搜尋練習" placeholder="搜尋名稱、編號或動作"><select aria-label="技術分類"><option value="">全部技術</option></select><select aria-label="難度"><option value="">全部難度</option></select></div>
 <div class="pg"><nav aria-label="練習清單"></nav><article></article></div></details>`;
 document.querySelector('.exercise-library').prepend(root);
 const [panel,count,progress,q,category,level,list,detail]=['details','b','small','input','select','select:last-child','nav','article'].map(s=>root.querySelector(s));
 const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
 count.textContent=practices.length+' 堂';
 for(const [menu,key] of [[category,'category'],[level,'level']]){
  for(const name of new Set(practices.map(c=>c[key])))menu.add(new Option(name,name));
 }
 const done=new Set();
 const storage=id=>'courtiq:practice:'+id;
 try{for(const p of practices)if(localStorage.getItem(storage(p.id))==='1')done.add(p.id)}catch{}
 let selected=practices[0],saved=true;
 function render(){
  const rows=practices.filter(c=>(!category.value||c.category===category.value)&&(!level.value||c.level===level.value)&&[c.title,c.body,c.id,c.category].join(' ').toLowerCase().includes(q.value.trim().toLowerCase()));
  if(!rows.includes(selected))selected=rows[0];
  progress.textContent='已完成 '+done.size+' / '+practices.length+(saved?'':'（暫存）');
  list.replaceChildren();detail.replaceChildren();
  if(!selected){detail.append(el('p','找不到符合的練習，請換個關鍵字或調整篩選。'));return}
  for(const row of rows){
   const button=el('button',(done.has(row.id)?'✓ ':'')+row.id+'  '+row.title);
   button.setAttribute('aria-pressed',String(row===selected));
   button.onclick=()=>{const y=list.scrollTop;selected=row;render();list.scrollTop=y;list.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
   list.append(button);
  }
  const p=selected;
  detail.append(el('strong',p.id+'　／　'+p.level+' · '+p.category),el('h2',p.title));
  for(const para of p.body.split(/\n+/)){
   const [label,...lines]=para.split('　');
   if(lines.length)detail.append(el('h3',label));
   detail.append(el('p',lines.length?lines.join('　'):para));
  }
  const toggle=el('button',done.has(p.id)?'✓ 已完成，取消標記':'標記完成');
  toggle.onclick=()=>{
   if(done.has(p.id))done.delete(p.id);else done.add(p.id);
   try{localStorage.setItem(storage(p.id),done.has(p.id)?'1':'0')}catch{saved=false}
   render();detail.querySelector('button').focus({preventScroll:true});
  };
  detail.append(toggle);
  const match=courses.find(c=>c.id===p.related);
  if(match){
   const link=el('button','相關戰術 ↗ '+match.title);
   link.onclick=()=>{selectLesson(match.id,match.cases[0].id);panel.open=false;document.getElementById('rink').scrollIntoView({block:'center'})};
   detail.append(link);
  }
 }
 for(const control of [q,category,level])control.oninput=()=>{render();list.scrollTop=0};
 panel.ontoggle=()=>{if(panel.open)pause()};
 render();
 function openHash(){
  const m=location.hash.match(/^#drills(?:-(\d+))?$/);
  if(!m)return;
  q.value=category.value=level.value='';
  selected=practices.find(p=>p.id===m[1])||practices[0];
  panel.open=true;render();root.scrollIntoView();list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 }
 window.addEventListener('hashchange',openHash);openHash();
}
