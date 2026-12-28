import {timings} from './nhl-timings.js';
import {edge} from './edge-data.js';
export function tracking(c){
 const source=edge[c.edgeKey||c.id+'-'+c.event],clock=timings[c.video];
 return source&&clock?{...source,pause:clock.pause,releaseAt:clock.releaseAt}:source;
}
const unpack=p=>p==null?null:[Math.floor(p/512)/2,(p%512)/2];
const gap=(p,q)=>p&&q?Math.hypot(p[0]-q[0],p[1]-q[1]):Infinity;
export function position(row,t){
 if(!row)return null;
 const i=Math.floor(t),f=t-i,p=unpack(row[3][i]),q=unpack(row[3][i+1]);
 if(!p||!f||!q||gap(p,q)>(row[0]==='p'?58:18))return p;
 return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
}
function matchup(e){
 const a=e.players.find(r=>r[0]==='a');
 if(!a)return {};
 const at=e.pause,to=e.releaseAt;
 const d=e.players.filter(r=>r[0]==='d'&&!r[2]&&position(r,at)&&position(r,to)).sort((x,y)=>gap(position(a,at),position(x,at))-gap(position(a,at),position(y,at)))[0];
 return {a,d,at,to};
}
export function defense(e){
 if(e.keeper)return '門將位置來自 EDGE，無法確認用哪一件護具擋球。';
 const {a,d,at,to}=matchup(e);
 if(!a)return '射手缺少追蹤點，無法計算與防守者的距離。';
 if(!d||!position(a,at)||!position(a,to))return '缺少完整對位資料。';
 const value=t=>(gap(position(a,t),position(d,t))*.3048/3).toFixed(1);
 return '守方 '+d[1]+' 號與射手的距離，從停格時約 '+value(at)+' 公尺變為出手附近約 '+value(to)+' 公尺。這是平面估算，無法判斷盯人分工。';
}
const rink='<rect width="600" height="255" rx="81" fill="#f1fafc" stroke="#91b6c3" stroke-width="5"/><path d="M225 2V253M375 2V253" stroke="#9ac9ea" stroke-width="4"/><path d="M300 1V254M33 16V239M567 16V239" stroke="#e6a4a8" stroke-width="2"/><circle cx="300" cy="127.5" r="45" fill="none" stroke="#aacce1" stroke-width="2"/>'+[93,507].flatMap(x=>[61.5,193.5].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="45" fill="none" stroke="#ebcaca" stroke-width="2"/>')).join('')+'<path d="M567 118h12v19h-12Z M33 118H21v19h12Z" fill="white" stroke="#aa4049" stroke-width="3"/>';
export function edgeArt(c,t,alternate){
 const e=tracking(c),a=e.players.find(r=>r[0]==='a');
 let s=rink,discs='';
 const line=(p,q,color,w)=>'<path d="M'+p.join(' ')+'L'+q.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 const color={a:'#c94c08',d:'#536585',b:'#007a72',p:'#101725'};
 for(const r of e.players){
  const [k,n,goalie]=r,pt=position(r,t);
  if(!pt)continue;
  const puck=k==='p',lead=k==='a';
  const from=Math.max(0,Math.floor(t)-(lead?29:puck?17:9));
  for(let i=from;i<t;i++){
   const p=position(r,i),q=position(r,Math.min(t,i+1));
   if(gap(p,q)<(puck?58:18))s+=line(p,q,puck?'#20283caa':lead?'#ea7726':color[k]+'70',puck?3:lead?5:3);
  }
  const radius=puck?5:lead?14:11;
  if(puck||lead)continue;
  const token='<g transform="translate('+pt.join(' ')+')"><circle r="'+radius+'" fill="'+color[k]+'" stroke="white" stroke-width="1.6"/>'+(puck?'':'<text text-anchor="middle" y="5" fill="white" font-size="14" font-weight="700">'+n+'</text>')+(goalie?'<circle r="14" stroke="'+color[k]+'" fill="none" stroke-width="1.6"/>':'')+'</g>';
  discs+=token;
 }
 if(!e.keeper&&t>=e.pause&&t<=e.releaseAt){
  const {d}=matchup(e);
  const from=position(a,t),to=position(d,t);
  if(from&&to)s+='<g stroke-dasharray="3 6">'+line(from,to,'#7046b8',2.6)+'</g>';
 }
 const mark=(row,r,color,label)=>{
  const p=position(row,t);if(!p)return '';
  return '<g transform="translate('+p.join(' ')+')"><circle r="'+r+'" fill="'+color+'" stroke="white" stroke-width="2"/><text font-weight="700" font-size="16" text-anchor="middle" y="5" fill="white">'+label+'</text></g>';
 };
 if(alternate&&t>=(e.saveAt??e.pause)){
  const p=e.keeper?position(e.players.find(r=>r[0]==='p'),e.saveAt):position(a,e.pause),q=[c.alt[0],c.alt[1]*.85];
  if(p)s+='<g stroke-dasharray="9 7">'+line(p,q,'#b8215a',4)+'</g>';
  s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="14" stroke="#b8215a" fill="none" stroke-width="4"/>';
 }
 if(e.keeper&&t>=e.saveAt&&t<e.releaseAt){
  const keeper=position(e.players.find(r=>r[0]==='d'&&r[1]===e.keeper),t);
  s+='<circle cx="'+keeper[0]+'" cy="'+keeper[1]+'" r="19" fill="none" stroke="#1264c0" stroke-width="3"/>';
 }
 if(t>=e.releaseAt)s+='<circle cx="'+e.spot[0]+'" cy="'+e.spot[1]+'" r="21" fill="none" stroke="#a94009" stroke-width="3"/>';
 return s+discs+mark(a,14,color.a,e.number)+mark(e.players.find(r=>r[0]==='p'),6,color.p,'');
}
