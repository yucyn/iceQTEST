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
let next=0;
async function check(c){
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:360,height:760}});
 const code=c.code,e=tracking(c),clock=timings[c.video],start=startTime(clock),r={code,action:clock.action};
 p.setDefaultTimeout(36000);p.on('pageerror',err=>r.err=err.message.slice(0,90));p.on('response',res=>{if(res.url().includes('workers.dev')&&res.request().method()==='POST')r.status=res.status()});
 const assert=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto(root+'#nhl-'+code,{waitUntil:'domcontentloaded'});const box=p.locator('#nhlChallenge .standard'),frame=box.locator('iframe');
 await box.locator('.loadMovie').tap();await frame.waitFor({state:'visible'});await box.locator('.options button').first().waitFor();
 const state=()=>box.evaluate(x=>{const f=x.querySelector('iframe'),v=f.contentDocument.querySelector('video');return [v.currentTime,v.paused,+x.querySelector('.scrub').value,v.playbackRate,f.contentWindow.videojs.getAllPlayers()[0].mediainfo.id,x.scrollWidth-x.clientWidth]});
 const a=r.freeze=await state();assert(a[1]&&a[2]===e.pause&&Math.abs(a[0]-start-a[2]/10)<.12&&String(a[4])===c.video.split('-').pop(),'freeze');
 assert((await box.locator('.prompt').innerText()).includes('停格')&&await box.locator('.scrub').isHidden(),'prompt');
 
 await box.locator('.options button').filter({hasText:c.a}).first().tap();
 await box.locator('textarea').fill('我選擇'+c.a+'，因為'+c.why.split('。')[0]+'。');
 const now=Date.now(),slot=Math.max(now,next);next=slot+8000;await p.waitForTimeout(slot-now);
 await box.locator('form button').tap();await p.waitForTimeout(1700);
 r.slow=await state();r.hint=await box.locator('.hint').innerText();
 await p.waitForFunction(()=>!document.querySelector('#nhlChallenge .coach').textContent.includes('正在看'),null,{timeout:18000});r.reply=await box.locator('.coach').innerText();
 await p.waitForFunction(()=>{let x=document.querySelector('#nhlChallenge .scrub');return x.value===x.max},null,{timeout:12000});r.end=await state();
 await box.locator('.prev').tap();await p.waitForTimeout(400);r.step=await state();
 r.explain=await box.locator('.hint').innerText();
 for(const a of [r.slow,r.end,r.step])assert(Math.abs(a[0]-start-a[2]/10)<.13&&a[5]<=1,'drift/width');
 assert(r.slow[3]===.5&&r.slow[2]>e.pause-5&&r.end[1]&&r.step[2]===e.end-1&&r.step[1],'slow/step');
 assert(r.explain.includes(c.why)&&r.reply.startsWith('AI 教練')&&r.status===200,'coach');
 r.ok=true
 }catch(err){r.error=err.message.slice(0,100)}finally{fs.appendFileSync(file,JSON.stringify(r)+'\n');console.log(code,r.ok||r.error,r.status);if(!r.ok)process.exitCode=1;await p.close()}
}
try{await Promise.all(Array.from({length:4},async()=>{while(jobs.length)await check(jobs.shift())}))}finally{await b.close()}