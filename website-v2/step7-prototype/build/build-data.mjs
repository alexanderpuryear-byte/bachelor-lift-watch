// Runs the production scoring block, unmodified, on a fixed commit and a fixed clock, and writes what it published.
// Reads only. Nothing in data/ or app.js is touched. The page never scores anything itself.
import {execFileSync as x} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),OUT=path.resolve(HERE,'..'),R=path.resolve(HERE,'../../..');
export const SNAP='c29d3e0e555cb063d2a1cb4715a350eb87474299';
const at=p=>x('git',['show',SNAP+':'+p],{cwd:R,maxBuffer:1<<28}).toString();
const src=at('app.js'),block=src.slice(src.indexOf('const MIN_VERTICAL_FT'),src.indexOf('/* ---------- masthead numbers'));
export const scoreAt=(iso,days,lifts)=>{class F extends Date{constructor(...a){super(...(a.length?a:[iso]))}static now(){return Date.parse(iso)}}
 return new Function('document','Date',block+'\nreturn {s:score,w:scheduled};')({},F)};
export const LIFTS=JSON.parse(at('data/lifts.json'));
export const DAYS=JSON.parse(at('data/index.json')).map(d=>JSON.parse(at('data/days/'+d+'.json')));
export const T5='2026-12-30T01:00:00Z',T459='2026-12-30T00:59:00Z';
const C={open:'o',closed:'c',hold:'h',expected:'e',none:'n'};
/* the published output of score(): full precision scores, each lift's day in order, whole minutes */
export function publish(iso,raw,lifts=LIFTS){const {s:score,w}=scoreAt(iso),s=score(raw,lifts);
 const big=s.big.map(l=>({id:l.id,name:l.name.replace(' Express',''),full:l.name,vertical:+l.vertical})).sort((a,b)=>b.vertical-a.vertical),total=big.reduce((a,l)=>a+l.vertical,0);
 const hist=s.history.slice().sort((a,b)=>a.date<b.date?-1:1);
 const days=hist.map(h=>{let sum=0;const segs={};for(const l of big){const g=h.segs[l.id]||[],t=g.reduce((a,q)=>a+q[1],0);segs[l.id]=g.map(q=>C[q[0]]+q[1]).join('');sum+=100*l.vertical/total*g.reduce((a,q)=>a+(q[0]==='open'?q[1]:0),0)/t}
  if(Math.abs(sum-h.pct)>1e-9)throw Error('contributions do not rebuild '+h.date);return{date:h.date,pct:h.pct,ran:h.ran.length,segs}});
 const replay={};for(const h of hist){const good=h.checks.filter(c=>!c.o.err&&Object.keys(c.lifts).length);const win={};for(const l of s.big){const v=w(l,good);win[l.id]=v}
  const times=good.map(c=>c.t),lo=Math.min(...Object.values(win).map(v=>v[0])),hi=Math.max(...Object.values(win).map(v=>v[1]));replay[h.date]={t:times.filter(t=>t>=lo&&t<hi),w:Object.fromEntries(Object.entries(win).map(([k,v])=>[k,v.join('-')]))}}
 const rows=s.rows.map(r=>({id:r.id,pct:r.pct,days:r.days,share:r.share}));
 return{main:{season:s.eff,label:s.label,lifts:big,days,rows},replay}}
const js=(f,n,head,o)=>{const t=`// ${head}\n${n}=${JSON.stringify(o)};\n`;fs.writeFileSync(path.join(OUT,f),t);console.log(f,(t.length/1024).toFixed(1)+' KB')};
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const real=publish(T5,DAYS);
 js('data.js','window.LL_DATA','Published record through December 29, 2026, exactly as the production scoring block returned it. Built by build/build-data.mjs.',real.main);
 js('replay-data.js','window.LL_REPLAY','When each published day was checked, and each lift\'s scheduled window. Used by Replay only.',real.replay);
 /* ---------- review fixtures. SIMULATED unless named otherwise. Every one goes through the same scoring block. */
 let seed=20261230;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const hours=(()=>{const o=DAYS.at(-1).obs;return o[Object.keys(o).sort().at(-1)].hours})(),slot=[];for(let m=540;m<=945;m+=15)slot.push(String(m/60|0).padStart(2,'0')+String(m%60).padStart(2,'0'));
 const ids=real.main.lifts.map(l=>l.id),first={skyliner:0,'pine-marten':0,sunrise:4,'red-chair':3,rainbow:7,cloudchaser:9,outback:10,northwest:26,summit:38},ex={summit:.5,northwest:.3,'red-chair':.12,cloudchaser:.16,outback:.08,rainbow:.1};
 const sim=[];let storm=0,m=.5;for(let i=0;i<180;i++){m+=(.62-m)*.12+(rnd()-.5)*.38;if(storm>0){storm--;m-=.22}else if(rnd()<.055)storm=1+Math.floor(rnd()*3);m=Math.max(.02,Math.min(1,m));const obs={},plan={};
  for(const id of ids){let f=i<first[id]?0:Math.max(0,Math.min(1,(m-(ex[id]||0)*(.7+rnd()*.8))*1.9+(rnd()-.5)*.35));if(f<.08)f=0;if(f>.9)f=1;const k=Math.round(f*slot.length),late=rnd()<.6;plan[id]=slot.map((_,j)=>late?(j>=slot.length-k?'open':k?'expected':'closed'):(j<k?'open':rnd()<.03?'hold':'closed'))}
  plan.skyliner[slot.length>>1]='open';
  slot.forEach((t,j)=>obs[t]={at:'',src:'simulated',lifts:Object.fromEntries(ids.map(id=>[id,plan[id][j]])),hours});sim.push({date:new Date(Date.UTC(2026,11,1)+i*864e5).toISOString().slice(0,10),obs})}
 const gap=structuredClone(DAYS),L=gap.at(-1).obs;Object.keys(L).sort().forEach((k,j)=>{delete L[k].lifts.cloudchaser;if(j>10&&j<18)delete L[k].lifts.skyliner});
 const F={};const add=(k,title,note,simulated,iso,raw)=>{const p=publish(iso,raw);F[k]={title,note,simulated,...p.main,replay:p.replay}};
 add('day1','Opening day','Real. The ledger as it stood on December 12.',false,'2026-12-13T01:00:00Z',DAYS);
 for(const n of[60,90,120,180])add('sim'+n,`${n} days`,'Simulated. Invented numbers, not a forecast.',true,'2027-06-30T01:00:00Z',sim.slice(0,n));
 add('pre5','Before 5 PM','Real. The ledger at 4:59 PM on December 29.',false,T459,DAYS);
 add('gaps','Missing data','Simulated gaps on December 29. The other days are real.',true,T5,gap);
 F.pre5.today='2026-12-29';
 js('fixtures.js','window.LL_FIXTURES','REVIEW ONLY. Most of this is SIMULATED and none of it belongs in the public page. Built by build/build-data.mjs.',F);
 console.log(real.main.season,real.main.days.map(d=>d.date.slice(5)+' '+d.pct.toFixed(1)+' '+d.ran).join(' | '));
 for(const d in real.replay){const g=real.main.days.find(q=>q.date===d);console.log(d,real.replay[d].t.length,'checks',Object.values(g.segs).filter(s=>(s.match(/[a-z]/g)||[]).length>1).length,'lifts changed',[...new Set(Object.values(real.replay[d].w))].join(' '))}
}
