// The review screenshots. node tests/shots.mjs OUT
import {createRequire} from 'node:module';import {execSync} from 'node:child_process';import {serve} from './serve.mjs';
const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright'),S=await serve(),O=process.argv[2],b=await chromium.launch();
const V=[['home',''],['score','#2026-12-22-score'],['lift','#2026-12-26-outback'],['replay','#2026-12-24-replay'],['180-days','review.html?set=sim180']];
for(const[n,w,h,d]of[['desktop',1440,900,2],['phone',390,844,3]]){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,hasTouch:w<900,isMobile:w<900,reducedMotion:'reduce'});let i=0;for(const[k,u]of V){const p=await c.newPage();await p.goto(S.url+'/step7-prototype/'+u);await p.waitForTimeout(900);if(k==='replay')for(let j=0;j<4;j++)await p.click('#nx');await p.waitForTimeout(400);await p.screenshot({path:`${O}/${n}-${++i}-${k}.png`});await p.close()}
 const p=await c.newPage();await p.goto(S.url+'/step7-prototype/');await p.waitForTimeout(800);await p.click('#lev');await p.waitForTimeout(500);await p.evaluate(()=>{document.querySelector('#s-sum').scrollIntoView()});await p.waitForTimeout(500);await p.screenshot({path:`${O}/${n}-6-every-day-counts-the-same.png`});await c.close()}
await b.close();S.close();process.exit();
