// Each lesson has two independent lead-ins. Coordinates are percent of rink width.
// Y = learner, letters = team, digits/G = opponents, P = puck, K = stick tip, X = cone.
const rows=`B1 Y4740-6638 A5516-6016 15433-7331 P5127-6019|你傳給 A 後往前滑，注意 1 號有沒有跟過來。
B1 Y4841-6040 A5116-5616 16533-5924 P5027-5619|你剛傳給 A。1 號朝球移動，看看你前面。
B2 Y6127-6627 A5127 B3227 14417-4327 P3527|從 B 手上的球看向你和 A，1 號能擋到幾條路？
B2 Y3428 A5116 B6041 15915-5509 P3728|你拿球，1 號跟緊 A。看看 B 那一側。
B3 Y3328-2628 A3115-2211 12308-1507 24335-3331 P2608-1807|你守左邊。A 去防場邊的 1 號，看看 2 號離球門多近。
B3 Y3820-3422 A6542-5742 15828-4628 P5528-4328|左邊是自家球門。1 號帶球直衝，A 還在你後面。
B4 Y6320-5720 A4915-4216 14525-3528 P4225-3228|換對方拿球了。1 號正往左邊的球門攻。
B4 Y5144-5645 A2716-3316 13824-4125 P3019-3616|A 搶回球了。看看你和 A 之間有誰。
B5 Y4220-4237 A6520 15420-5429 P4520-4537|你把球帶到另一側。重新看右邊球門和 1 號的位置。
B5 Y4528 A6815 15822-5811 K5828-5817 P4828|看 1 號的球桿從中間移向哪裡。
26 Y3928-4728 A5310-5721 B5346-5735 16728 P4228-5028|你拿球，A 和 B 都往中間靠。兩邊還有人嗎？
26 Y3828-4328 A5017-5810 B5039-5846 C2818-3218 16627 P3118-3518|C 拿球，兩翼拉開了。誰能接一個短傳？
12 Y3721-4918 A5839 15030-5630 P4018-5215|看你前方的空間，再看 1 號離球多遠。
12 Y3720-4819 A5840 15830-5724 K5330-5219 P4119-5317|留意 1 號伸出的球桿和你手上的球。
15 Y4119-4819 A6835 13325-3914 P4416-5116|1 號換到上方追你。球現在靠哪一側？
15 Y4125-4525 A5818-6516 13532-3625 P4422-4822|你停穩了。看身後的 1 號，再看前面的 A。
31 Y4113-4913 A6425 15306-5607 P3110-4009-4517|球偏向你的腳邊，1 號從上方場邊靠近。
31 Y4517-5017 A3110 16120 P3410-4512-5314|球慢下來了，看看你的桿子碰不碰得到。
04 Y4321-4921 A5342-6337 15946-6941 P4621-5221|你拿球。A 往門前滑，1 號也跟著走。
04 Y4939-6439 A5016 14234-5234 P5019-5319|你已把球交給 A。回頭看 1 號離你多遠。
22 Y6118-6618 A3418 B5118 15732 P3718|從 A 看向你，B 站在這條線的哪裡？
22 Y6538 A3616 15139-5026 P3916|1 號滑到 A 和你之間。想像球直直傳過來。
17 Y5327-5519-6420 X6128 A4644 17543 P5627-5827|小三角是障礙。你過了，球也過了嗎？
17 Y5519-6919 X6128 A4943 17443 P5821-6520-7224|球已繞過小三角。沿著球看向右邊球門。
23 Y7311-8014 A5920 G8328-8323 16835 P7613-8118|你在球門上方。看門將守哪一角，再找 A。
23 Y7311-8014 A5920 G8323-8332 16935-6916 P7613-8118|1 號切向 A 的傳球線，門將也移動了。
06 Y3319-2819 A2629 15124-3928 24608-3608 P4824-3908|1 號把球傳給 2 號後，自己又往哪裡滑？
06 Y4118-3518 A2329 15008-3908 P4708-3608|A 在左邊門前。看 1 號沿場邊帶球的方向。
05 Y5620-6720 A5641-6741 17534-6730 K7034-6726 P5920-7020|你和 A 兩人進攻。1 號的桿子擋在哪條線上？
05 Y5620-6720 A5641-6741 17531-7518 P5920-7020|1 號朝你靠近。看球到 A 之間還有誰。
13 Y4526-5223 A6841 16327 K5727 P4826-5523|你往上方晃一下。看 1 號的桿子有沒有跟著動。
13 Y4526-5223 A6841 16327 K5727-5719 P4826-5523|這次 1 號的桿子跟著你往上移。另一邊呢？
14 Y4128-2928 A1915 15328-4928-4828 P5028-4628-4528|你向左退，1 號卻慢下來了。間距怎麼變？
14 Y4128-3528 A1915 15928-5428-4428 P5628-5128-4128|1 號突然加速。看看你們之間剩多少距離。
36 Y3520-2620 A2229 14209-3009-3909 P3906-3005-4206|1 號滑向左側又折回。你原本往哪裡退？
36 Y3520-2820 A2229 14209-3709-3009 P3906-3705-2706|球晃了一下，注意 1 號的身體仍往哪邊移動。
10 Y2823-2631 A1916-1020 11014-0728-0939 24043-2542 P0714-0428-0639|1 號繞到左門另一側，A 在跟。再找 2 號。
10 Y2114-1716 A2529 10730-0718-1016 P0430-0415-1012|A 守門前。1 號正從左門後面繞出來。
11 Y4123-3619 A2314-1512 B1921-0918 11209-0709 25018 P1509-1009|兩個隊友都到左上角了。注意遠一點的 2 號。
11 Y3516-4213 A1811-2411 11923-2121 P1814-2714|A 拿回球了。從 A 看向你，這條路通嗎？
03 Y2114-1614 A3609 B0728 14514-4310 P2414-1914|A 身旁有 1 號。左邊球門後方還有誰？
03 Y2014-2514 A3909 B0728 10641-0735 P2314-2814|1 號正追門後的 B。再看場邊的 A。
01 Y5024-4823 A3228 B4742 15033-4533 P5028-4328|爭球後看看黑點。球已到 A 的桿子旁了嗎？
01 Y5024-5424 A3228 B4742 16625-6125 P5028-3528|A 已拿到球。看你前面 1 號站在哪裡。
02 Y4008-4708 A3021 16309-5509 P4308-5008|你靠場邊接球，1 號迎上來了。找一下 A。
02 Y4008-4708 A3021 13629-4015 P4308-5008|1 號移到你和 A 之間。看你前面有沒有人。
28 Y4826-5426 A6211-6711 14236 P5126-5726|A 還背對你往前滑。你看得到他準備接球嗎？
28 Y4826-5426 A6711-6411 13926-4626 P5126-5726|A 轉向你要球，1 號正從後面趕來。
30 Y4320-5329 A3140-4040 16529-6129 P4620-5629|A 還沒跟上。看看 1 號離交會的位置多近。
30 Y4320-5631 A3542-4629 16827 P4323-4628-4933|球已交到 A 手上。你和他現在離多近？
27 Y4918-6018 A6129-7429 17818 P5218-6318|往右攻。比較冰球和 A 誰先過右邊藍線。
27 Y4918-6018 A5340-6240 17520-7114 P5218-6318|A 還沒過藍線。看 1 號先守住哪一側。
19 Y1813-0818 A3210 12715-1713 22243-1040 P1513-0615|你準備繞過左門。另一邊的 2 號正往哪裡去？
19 Y1713-0818 A3441 12615-1613 P1413-0615|1 號緊跟你。看看左邊球門下方的出口。
29 Y7541-8340 A6011 16425 P6311-8115-9819-9625|看球碰右邊底板後，還差多遠才到你這裡。
29 Y7541-8340 A6011 16425 P6311-9819-9140|球從右邊底板快速彈回。看它要從哪邊經過。
16 Y5523-6229 A7244 17422 K6922-6929 P5823-6529|你把球拉向中間。1 號的桿子還在射門路上嗎？
16 Y5523-6229 A7244 17417 K6922-6919 P5823-6529|你改變角度後，球到右門之間還有什麼？
18 Y6225-7025 A4739 17641 P5039-5929-6626|A 傳來的球落在你往前滑的方向，還是身後？
18 Y6225-7025 A4739 17641 P5039-6232-7328|看球到你身前的時間。你能順勢打出去嗎？
09 Y5541-6541 A6828-7628 B5416 17418 P5716|A 已靠近右門。你也滑過去會不會擠在一起？
09 Y6240-7040 A7726 B5228 16815 P4628-4928|B 正準備射門。沿著球看到右門，誰已在門前？
25 Y6720 A3920 15410-5415 K5416-5420 P4220|1 號把桿子移到你和 A 之間。球傳得過來嗎？
25 Y6720 A3920 15415-5410 K5420-5413 P4220|看 1 號的桿子離開後，你和 A 之間還有沒有阻擋。
37 Y6539-7339 A5419 G8228 17317 P5719-7928-7928|球停在門將手套下，已經被壓住了。
37 Y6539-7139 A5419 G8228 17317 P5719-7928-7535|門將用護腿把球擋回。看黑點彈向哪一側。
38 Y6542-7142 A6214-6914 17728-7028 K7428-6628 P6514-7214|A 和你在兩側。1 號的桿子伸到哪裡？
38 Y6542-7142 A6214-6914 17728-7717 P6514-7214|1 號往 A 靠。從你的位置看向右門。
32 Y4328 A6028 B3312 15517-5522 K5523-5528 P4628|看 1 號的桿子和 A 之間，球有地方落下嗎？
32 Y4328 A6628 B3312 15522-5515 K5528-5519 P4628|1 號收回球桿。沿冰面看向 A。
21 Y3028-3828 A4809 B5541 16010-5510 P4213-5113|A 還在跟 1 號搶球。你身後還有隊友嗎？
21 Y3028-3828 A4809 B2128 16420 P4213-4812|A 已接穩球。注意 B 在你身前還是身後。
33 Y2228-2928 A3909 B1212 15110-4610 22241 30941 P3215-4113|A 接得不穩。看球旁邊有幾個人。
33 Y2228-2928 A4409 B1212 15212 22241 32516-3718 P3912-4412|3 號退到中間。A 還能直直傳回給你嗎？
08 Y8113-8915 A9340 B5724 19333-9326 P8413-9215|你在右門後方。看 1 號堵在哪裡。
08 Y8113-8915 A9340 B5724 17534 P8413-9215|看看右門後面到 A 的路，再找外面的 B。
34 Y6612 A6641 B8009 17828-6627 P5815-6615|1 號滑到你和 A 的連線上。同一側還有誰？
34 Y6612 A6641 B8209 17828-7406 29219-8911 P5815-6615|對手都往上方場邊去。再看下方的 A。
07 Y5228 A7820 B6542 18912-6812 29241 P8612-6512|1 號已過了 A。你也往前衝，身後還有誰？
07 Y6920 A7530 B5328 19013-8614 29240 P8713-8314|A 堵住中間。看右門後面的 2 號。
35 Y5821 A9012 B9143 C7847 18009-7009 P7709-6709|1 號拿穩球了，C 還靠近底線。找找你身後的空間。
35 Y5819 A9012 B9143 C7747-5229 18109-7009 P7709-6813|C 已退回來。留意 1 號和球的距離。
39 Y6121-4921 A2428 14408-3008 24242 P4108-2708|你從右邊追，1 號沿場邊往左加速。看看差距。
39 Y4728-3828 A2128 14209-3409 23644 P3909-3109|你已回到中間。看 1 號和 2 號之間的傳球路。
40 Y4822 A5129 B4640 C2528 D6232 17632-6920 25807 P7332-6620|1 號還拿著球。看中間能不能往左推進。
40 Y4822 A5929 B4640 C2528 D5920 17632-6919 25807 P7332-6107|球已傳向場邊的 2 號，A 擋住回傳路線。
24 Y6227-6827 A7627 B4417 17841 P4717|從 B 那裡看你和 A。兩人是不是快站成一條線？
24 Y6227-6827 A7620 B5028 17836 26818 P5328|B 正對球門。看看你站在他的射門路上嗎？
20 Y5127 A6642 17109-6109 27828 P6809-5809|1 號在場邊拿穩球。你追出去後誰守中間？
20 Y5120 A4128 17109-6109 27828 P6809-5712|球離開了 1 號的桿子。看看 A 補到哪裡。`;
export const scenes=new Map();
for(const row of rows.split('\n')){
 const [data,cue]=row.split('|'),[code,...paths]=data.split(' ');
 const tracks=Object.fromEntries(paths.map(token=>[token[0],token.slice(1).split('-').map(pair=>[+pair.slice(0,2),+pair.slice(2)])]));
 if(!scenes.has(code))scenes.set(code,[]);
 scenes.get(code).push({tracks,cue,code});
}
export function at(path,t){
 const u=Math.min(1,Math.max(0,t))*(path.length-1),i=Math.floor(u),a=path[i],b=path[i+1]||a;
 return a.map((v,j)=>v+(b[j]-v)*(u-i));
}
function label(k){return ({Y:'你',G:'門將',P:'冰球',X:'障礙',K:'1 號的桿尖'})[k]||(/\d/.test(k)?'對手 '+k+' 號':'隊友 '+k)}
function zone([x,y]){
 return (x<15?'左邊球門附近':x<33?'左區':x<67?'中區':x<85?'右區':'右邊球門附近')+(y<17?'上方':y>39?'下方':'中央');
}
const ice=`<rect x=".7" y=".7" width="98.6" height="54.6" rx="10" fill="#f3fbff" stroke="#8ab1c0"/>
<path d="M33 1V55M67 1V55" stroke="#abd4ef"/><path d="M50 1V55" stroke="#e8989d" stroke-width=".5"/>
<circle cx="50" cy="28" r="8" fill="none" stroke="#b8d6e3" stroke-width=".45"/>
<path d="M14 23H11V33H14ZM86 23H89V33H86Z" fill="white" stroke="#cb4948" stroke-width=".7"/>`;
export function mountRink(host,scene,animate){
 const {tracks,cue,code}=scene, keys=Object.keys(tracks).filter(k=>k!=='K'&&k!=='P');
 const color=k=>k==='Y'?'#c5470c':/[0-9G]/.test(k)?'#526572':'#006e70';
 host.hidden=false;
 host.innerHTML=`<svg role="img" viewBox="0 0 100 56" aria-label="${cue}">${ice}
 <g fill="none" stroke-linecap="round">${[...keys,'P'].map(k=>`<polyline data-trail="${k}" stroke="${k==='P'?'#263544':color(k)}" stroke-width=".54" stroke-dasharray="${k==='P'?'1 1':'2 1'}" opacity=".55"/>`).join('')}</g>
 <path data-stick stroke="#465968" stroke-width=".9" stroke-linecap="round"/>
 ${keys.map(k=>`<g data-player="${k}">${k==='X'?'<path d="M0 -3L3 2H-3Z" fill="#e5a51e"/>':`<circle r="3.1" fill="${color(k)}" stroke="white" stroke-width=".4"/><text fill="white" font-size="${k==='Y'?'3.4':'3.8'}" font-weight="bold" text-anchor="middle" y="1.3">${k==='Y'?'你':k==='G'?'門':k}</text>`}</g>`).join('')}
 <circle data-player="P" r="1.34" fill="#101b25" stroke="white" stroke-width=".44"/></svg>
 <small style="display:block;text-align:center">橘色是你　綠色隊友　灰色對手　黑點是球</small>
 <div class="dgRow"><button type="button">暫停</button><button type="button">重播</button><button type="button">慢放</button></div>
 <div style="font-size:15px;color:#115c58;padding:4px 0 7px">${cue}</div>`;
 const [toggle,replay,slow]=host.querySelectorAll('button'),stick=host.querySelector('[data-stick]');
 const nodes=[...host.querySelectorAll('[data-player]')].map(el=>[el.dataset.player,el,host.querySelector('[data-trail="'+el.dataset.player+'"]')]);
 let t=0,frame=0,prev=0,rate=1;
 function draw(){
  for(const [k,el,line] of nodes){
   const p=tracks[k],xy=at(p,t);
   el.setAttribute('transform','translate('+xy+')');
   line.setAttribute('points',[...p.slice(0,1+Math.floor(t*(p.length-1))),xy].join(' '));
  }
  if(tracks.K)stick.setAttribute('d','M'+at(tracks['1'],t)+'L'+at(tracks.K,t));
  host.dataset.state=t===1?'end':frame?'playing':'paused';
 }
 function pause(){cancelAnimationFrame(frame);frame=0;toggle.textContent=t===1?'已停格':'繼續';toggle.disabled=t===1;draw()}
 function tick(now){
  if(!host.isConnected||document.hidden){pause();return}
  t=Math.min(1,t+Math.max(0,now-prev)*rate/3400);prev=now;
  if(t===1){pause();return}
  draw();frame=requestAnimationFrame(tick);
 }
 function play(){
  cancelAnimationFrame(frame);prev=performance.now();toggle.disabled=false;toggle.textContent='暫停';
  frame=requestAnimationFrame(tick);draw();
 }
 replay.onclick=()=>{t=0;play()};
 toggle.onclick=()=>frame?pause():play();
 slow.onclick=()=>{rate=rate===1?.5:1;slow.textContent=rate===1?'慢放':'原速';if(t===1)replay.onclick()};
 if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play();else{t=1;pause()}
 function describe(names=Object.keys(tracks)){
  return names.map(k=>label(k)+'在'+zone(at(tracks[k],t))).join('，')+'。';
 }
 return {pause,cue,describe,dispose(){cancelAnimationFrame(frame);host.hidden=true;host.replaceChildren()},
  locate(q){
   if(/受傷|頭暈|比分/.test(q)||!/(在哪|哪裡|哪邊|位置|誰是|哪個是|找不到|顏色)/.test(q)||/應該|要去|該站|要守|怎麼走/.test(q))return '';
   const target=q.match(/([A-D])|([1-4])\s*號/i);
   if(target){const k=(target[1]||target[2]).toUpperCase();return tracks[k]?describe([k]):'這段沒有這個代號。你想問綠色隊友，還是灰色對手？'}
   const names=/隊友/.test(q)?keys.filter(k=>/^[A-D]$/.test(k)):/對手/.test(q)?keys.filter(k=>/^[1-4G]$/.test(k)):/冰球|黑點|球在哪/.test(q)?['P']:['Y','P'];
   return describe(names);
  }};
}
