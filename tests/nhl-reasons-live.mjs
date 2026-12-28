// Optional user-facing grade checks. 2 real coach calls per selected lesson.
// Explicit production smoke test. Calls the live coach once per selected course.
// Run with Playwright available and NHL_LIVE=1. No persistent browser profile.
import {chromium} from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
if(process.env.NHL_LIVE!=='1')throw Error('Set NHL_LIVE=1 to opt into real NHL and coach requests');
const file=os.tmpdir()+'/ice-review-'+Date.now()+'.jsonl';console.log(file);
const {dedicated}=await import('../dist/nhl.js'),{timings,startTime}=await import('../dist/nhl-timings.js'),{tracking}=await import('../dist/edge-rink.js');
const b=await chromium.launch({channel:process.env.CHANNEL||undefined}),root='https://court-iq-ice.vercel.app/';
const codes=process.argv.slice(2);
const jobs=dedicated.filter(c=>!codes.length||codes.includes(c.code));if(!jobs.length)throw Error('Unknown course codes');
const wrong=[
 '只要大家擠在同一條傳球線上，防守者就一定更難一次封住我們，所以我要跟隊友疊在一起。',
 '我會把冰球直接傳到防守者的桿面上，因為對手碰到球就一定不可能攔截。',
 '守方應該全部追著球跑，完全不看門前接應的人，這樣對手就絕對沒有補射機會。'
];
const partial=['因為有空間。','我是猜的。','看起來比較好。'];
const plans=jobs.flatMap((c,k)=>[['wrong',wrong[k%3]],['partial',partial[k%3]]].map(([expected,reason])=>({c,expected,reason})));
if(!codes.length)throw Error('Pass course codes to opt into two calls per course');
let next=0;
async function check({c,expected,reason}){
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:360,height:760}});
 const r={code:c.code,expected,reason};
 p.setDefaultTimeout(24000);p.on('pageerror',e=>r.err=e.message.slice(0,90));
 try{
 await p.goto(root+'#nhl-'+c.code,{waitUntil:'domcontentloaded'});
 const box=p.locator('#nhlChallenge .standard');
 const choice=expected==='wrong'?c.b:c.a;
 await box.locator('.options button').filter({hasText:choice}).first().tap();
 await box.locator('textarea').fill(reason);
 const now=Date.now(),slot=Math.max(now,next);next=slot+8000;await p.waitForTimeout(slot-now);
 const sent=p.waitForResponse(res=>res.url().includes('workers.dev')&&res.request().method()==='POST',{timeout:18000}).catch(()=>null);
 await box.locator('form button').tap();
 const res=await sent;
 if(res){r.status=res.status();const j=await res.json().catch(()=>({}));r.grade=j.grade;r.feedback=j.feedback}
 await p.waitForFunction(()=>!document.querySelector('#nhlChallenge .coach').textContent.includes('正在看'));
 r.reply=await box.locator('.coach').innerText();
 r.applied=await box.locator('.coach').getAttribute('data-grade');
 r.ok=r.applied===expected&&r.reply.startsWith('AI 教練')&&r.status===200;
 }catch(err){r.error=err.message.slice(0,100)}finally{fs.appendFileSync(file,JSON.stringify(r)+'\n');console.log(r.code,expected,r.applied,r.status);if(!r.ok)process.exitCode=1;await p.close()}
}
try{await Promise.all(Array.from({length:2},async()=>{while(plans.length)await check(plans.shift())}))}finally{await b.close()}