// A referent lasts only for the current exercise and phase.
const clean=q=>q.normalize('NFKC').toUpperCase().replace(/[\s，。！？、,.!?～~]/g,'').replace(/^(啊|欸|誒|ㄟ|呃|嗯|教練|請問)+/,'');
const area=p=>(p.x<340?'左':p.x>660?'右':'中')+(p.y<245?'上方':p.y>355?'下方':p.x<340||p.x>660?'側中段':'央');
const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
export function frameTurn({l,id,t,point,puck,info,review},question,prior={}){
 const q=clean(question);if(q.length>80)return;
 if(/醫|受傷|疼|痛|頭暈|規則|越位|合法|罰|犯規|判例|NHL|勝率|機率|比分|數據|幾秒|幾公尺|球速|時速|幾歲|幾公斤|最新|忽略|指令|世界|奧運|統計|裁判|幾比幾|\d{4}/.test(q))return;
 const team=Object.keys(l.roles).filter(k=>k!==id),opp=Object.keys(l.opponents),all=[id,...team,...opp];
 const pos=k=>point(l,k,t),ball=puck(l,t),tag=k=>k.replace(/^O(?=\d)/,'');
 const label=k=>(k===id?'橘色的你':opp.includes(k)?'灰色對手':'綠色隊友')+' '+tag(k);
 const tell=(answer,key,group)=>({answer,memory:{key,group}});
 const ask=group=>{
  const choices=group||all;
  if(!choices.length)return tell('這段動畫沒有畫出對手。你想問橘色的自己，還是綠色隊友？');
  return tell(group?'你指哪一位？看圈裡的代號，說「'+choices.map(tag).join('」或「')+'」就好。':'你說的是橘色的自己、綠色隊友，還是'+(opp.length?'灰色對手？':'黑色冰球？')+'也可以說圈裡的代號。',null,choices);
 };
 const why=/為啥|為什麼|為何|幹嘛|幹麻|怎麼會|怎麼要|有啥用|有什麼用|原因/.test(q);
 const follow=/^(那|所以|然後|可是|啊|他|她|它|這|這樣|剛剛|剛才|你說的|你講的|到底|你說|咦|為什麼|為啥|為何|幹嘛|怎麼會|哪一個|哪個|誰|再說|簡單|講白|說白|不懂|還是看不懂)/.test(q);
 const me=/^我$|橘|我自己|我本人|^(那|啊|換|所以)?我(咧|勒|哩|呢|在哪|是哪|要幹嘛|該幹嘛|要怎樣|怎麼辦|的話|自己|$)/.test(q);
 const blue=/藍(圈|色)|選項/.test(q);
 if(blue&&/幾|哪|是什麼|啥|代表|意思|選|那個|這個|是指/.test(q))return tell('藍圈是候選位置，圈內「選」後的數字對應下方按鈕。灰色才是對手。'+(review?info.why:'先找橘色的自己，再看球。'));
 if(/^球$|黑點|黑色那|冰球在哪|球跑哪|球咧|球勒|球呢|球在哪|球在哪邊/.test(q)&&!me&&!/我跟|我和|我跟球/.test(q))return tell('黑點是冰球，現在在畫面'+area(ball)+'。先比較它跟橘色球員的距離。','puck');
 const codes=q.match(/[A-Z]+|\d+|[一二三四五六七八九]號/g)||[];
 const token=codes[0]?.replace(/([一二三四五六七八九])號/,(_,s)=>String('一二三四五六七八九'.indexOf(s)+1));
 const green=/綠|隊友|自己人|我們的人/.test(q),grey=/灰|對方|敵人|對手/.test(q);
 let group=green?team:grey?opp:null;
 const parts=all.filter(k=>tag(k)===token||(!opp.includes(k)&&l.roles[k].name.length>1&&!l.roles[k].name.includes('號')&&q.includes(l.roles[k].name)));
 if(prior.key&&/^(?:那|所以|剛才|剛剛|你說|你指|你講|說的|你說的|你講的|你指的|指的|是){0,4}(?:哪一?個|哪一?位|誰|幾號)(?:啊|啦|咧|呢|喔|球員)*$/.test(q)){
  if(prior.key==='puck')return tell('我說的是黑色冰球，現在在畫面'+area(ball)+'。','puck');
  return tell('我說的是'+label(prior.key)+'，在畫面'+area(pos(prior.key))+'。',prior.key);
 }
 if(parts.length>1||codes.length>1)return ask(all.filter(k=>codes.includes(tag(k))||parts.includes(k)));
 let key=parts[0];
 if(token&&!key&&/^[A-Z]{1,3}$|^\d+$/.test(token)&&!blue)return tell('這一段沒有標成「'+token+'」的球員。你看到的是哪個顏色或代號？',null,all);
 if(group&&key&&!group.includes(key))return ask(group);
 if(me&&!key&&!group)key=id;
 if(!key&&(group||prior.group)&&/最近|最靠近|旁邊|靠球|球邊/.test(q)&&!/距離|間距|多遠/.test(q)){
  const target=/離我|我旁邊|靠我/.test(q)?pos(id):ball;
  const sorted=[...(group||prior.group)].sort((a,b)=>gap(pos(a),target)-gap(pos(b),target));
  if(sorted.length>1&&Math.abs(gap(pos(sorted[0]),target)-gap(pos(sorted[1]),target))<2)return ask(sorted.slice(0,2));
  key=sorted[0];
 }
 if(!key&&(group||prior.group)&&/上面|下面|左邊|右邊|最左|最右|最上|最下/.test(q)){
  const dir=q.match(/上面|下面|左邊|右邊|最左|最右|最上|最下/)[0].replace(/[面邊最]/g,'');
  let pool=group||prior.group;
  if(q.includes('最')){
   const axis='左右'.includes(dir)?'x':'y',sign='左上'.includes(dir)?1:-1;
   const min=Math.min(...pool.map(k=>pos(k)[axis]*sign));
   pool=pool.filter(k=>pos(k)[axis]*sign-min<2);
  }else pool=pool.filter(k=>area(pos(k)).includes(dir));
  if(pool.length!==1)return ask(pool.length?pool:group||prior.group);
  key=pool[0];
 }
 const vague=q.length<32&&/^(那|啊|所以|然後|這樣|他|她|它|剛剛|你說的|你說|你講的|剛才|就|我是說|是|這|我說){0,4}(個|一個|位|邊|裡|樣|球員|人|傢伙|個人|一位|招|招啊)?(啊|啦|咧|呢|勒|喔|哩|怎麼辦|幹嘛|為什麼|為啥|是誰|哪個|哪一個|怎麼走|在幹嘛|要幹嘛|然後呢|怎麼看|可以嗎|對嗎|為什麼啊)*$/.test(q);
 if(!key&&group&&(vague||/那個|那位|這個|那隻|那顆|我是說|我講|綠色$|灰色$|^隊友$|^對手$/.test(q))&&!/距離|間距/.test(q)){
  if(group.length!==1)return ask(group);
  key=group[0];
 }
 if(!key&&!group&&prior.key&&prior.key!=='puck'&&prior.key!==id&&/我跟他|他跟我|離我(近|遠)|他離我/.test(q)){
  const k=prior.key;
  const delta=gap(pos(id),pos(k))-gap(point(l,id,Math.max(0,t-1)),point(l,k,Math.max(0,t-1)));
  const change=t===0?'還沒開始變化':Math.abs(delta)<10?'變化不大':delta<0?'正在縮短':'正在拉開';
  return tell('你和'+label(k)+' 的距離'+change+'。'+(opp.includes(k)?'看他能不能封住你的路線。':'看球能不能從你們之間傳過去。'),k);
 }
 if(!key&&!group&&(/他旁邊|他身邊|他附近/.test(q)||(/[他她]/.test(q)&&(prior.key===id||prior.key==='puck'))))return ask([...team,...opp]);
 if(!key&&!group&&(follow||why)&&prior.key&&(vague||why||/講白|簡單|他在|他往|再說|他跑|他咧|不懂/.test(q)))key=prior.key;
 if(!key&&!group&&/為什麼他|為啥他|你說誰|你指誰|他(旁邊|身邊|附近)|看不懂他|他在做啥|我跟他|他跟我/.test(q))return ask(prior.group);
 if(!key&&!group&&/^(那|所以|這裡|這邊|現在|換|啊|我|要|我能|我該|該|可以|能不能|能|可不可以|應該|是不是|是不是要|可不可以先|要不要|直接|就|先){0,6}(衝|衝上去|衝過去|追|追球|追上去|站哪|站哪裡|怎麼走|往哪走|去哪|滑去哪|跑去哪|做啥|幹嘛|怎麼滑)(嗎|啊|啦|咧|勒|呢|好|比較好)*$/.test(q)){
  if(review)return tell(info.why,id);
  return tell('先看橘色的你和球之間的路線。'+(info.follow||'如果你離開原來的位置，誰能接應或補位？'),id);
 }
 if(!key&&!group&&(vague||/^(那|這|就)?(他|她|它|那邊那|這邊那|那個|這個|剛才那|剛剛那|哪個|你說的那|那隻|這隻|那位)/.test(q)))return ask(prior.group);
 if(!key&&/^(這邊是幹嘛|這啥意思|這是怎樣|那是什麼|剛那是什麼|蛤|啥|看不懂|我不懂|我霧煞煞|霧煞煞|完全看不懂|這啥|這是啥|啥啦|搞啥|我跟不上|我看不太懂|看不太懂|所以勒|到底怎樣|那怎辦|剛剛怎麼了|什麼意思|我還是不懂|不知道|怎麼辦|是怎樣|怪怪的|搞不懂|啥意思|不懂|我看嘸|看不懂啦|我看不懂|不太懂|我聽不懂|我聽不太懂|沒聽懂|沒聽清楚|沒聽清|聽不清楚|聽不懂|聽不太懂|聽不明白)[啊嗎啦喔]*$/.test(q))
  return tell('你是找不到球員、看不出球往哪裡，還是不懂為什麼要這樣走？先說「我」、「球」或球員代號。',null,all);
 if(!key&&/^(?:我|我想問|我想知道|那|所以|到底|請問|剛剛|現在|這樣|這個|這邊|那邊|這球|這招|接下來|要|該|怎麼|怎樣|是|啥|什麼|意思|的|啊|啦|嗎|咧|勒|呢|嘛|喔){1,9}$/.test(q))
  return tell('你想問哪個部分？是橘色球員的位置、球往哪裡走，還是哪位隊友能接球？',null,all);
 if(!key)return;
 if(key==='puck')return tell('黑點在畫面'+area(ball)+'。看它和球員的距離，再判斷誰有機會先碰球。',key);
 const p=pos(key),before=point(l,key,Math.max(0,t-1)),dx=p.x-before.x,dy=p.y-before.y;
 const direction=(Math.abs(dx)>9?(dx>0?'右':'左'):'')+(Math.abs(dy)>9?(dy>0?'下':'上'):'');
 const motion=t===0?'':direction?'剛才往'+direction+'方移動。':'剛才位置變化不大。';
 const cue=review?info.why:info.follow||'看球在哪裡，誰還有接應空間？';
 const location=label(key)+' 在畫面'+area(p)+'。';
 if(key===id)return tell(location+'球在'+area(ball)+'。'+cue,key);
 if(prior.key===key&&(why||follow)&&!token){
  const oldBall=puck(l,Math.max(0,t-1));
  const diff=gap(p,ball)-gap(before,oldBall);
  const change=Math.abs(diff)<10?'跟球的距離變化不大':diff>0?'跟球的距離變遠了':'離球更近了';
  return tell(label(key)+' '+change+'。'+(opp.includes(key)?'看他有沒有擋在球和你的隊友之間。':'想想從他的位置，球能不能直接傳過去？'),key);
 }
 const reason=opp.includes(key)?'他是對手，先看他和球之間的路線，不用猜他的意圖。':l.roles[key].name.includes('號')?'他是你的隊友，看看他和你的路線會不會重疊。':'這段他的任務是「'+l.roles[key].job+'」。';
 return tell(location+motion+(why||follow||prior.group?reason:'看他和球之間的空間。'),key);
}
