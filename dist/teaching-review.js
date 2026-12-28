import {route,bands,lessonCard} from './curriculum.js';
import {COURSES} from './lesson.js';
const root=document.getElementById('teachingReview');
const link=document.createElement('a');link.href='knowledge.html';link.textContent='查看官方教材、逐課依據與 NHL 賽事資料';root.append(link);
const labels=['籃球與冰球','三角形進攻','防守補位','攻守轉換','走位測驗'];
function add(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
}
add(root,'p','依先備能力排序。點開一課，先看教學盲點，再試答變化題。練習紀錄只存本機，教材草稿不受影響。');
for(const [i,label] of bands.entries()){
 const group=add(root,'details','');
 add(group,'summary',label+' · '+['控球、接應與內側防守','讀取壓力、換位與配合','前壓、轉換與特殊隊形'][i]).style.cssText='font-weight:bold;padding:12px 0;cursor:pointer';
 for(const item of route.filter(x=>x.level===i)){
  const entry=add(group,'details',''),c=COURSES.find(x=>x.number===item.code);
  add(entry,'summary',item.order+'　'+(c?.title||labels[+item.code.slice(1)-1])).style.cssText='cursor:pointer;padding:10px 0;border-top:1px solid #c6ddd9';
  add(entry,'p','原編號 '+item.code+' · '+item.gap+'。');
  if(c)add(entry,'p','情境　'+c.cases.map(s=>s.label).join('／'));
  entry.ontoggle=()=>{if(entry.open&&!entry.querySelector('section'))lessonCard(add(entry,'section',''),item,true)};
  const link=add(entry,'a','開啟動畫 →');link.href=c?'./#study-'+c.number:'beginner.html#unit-'+item.code.slice(1);link.target='_blank';link.rel='noopener';
 }
}
