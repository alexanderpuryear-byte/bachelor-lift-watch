// Builds data.js from the production scoring block at a fixed commit and a fixed clock.
// Read only. Nothing in data/ or app.js is written.
import {execFileSync as x} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),R=path.resolve(HERE,'../../..');
const base=JSON.parse(fs.readFileSync(R+'/tests/regression/baseline.json','utf8'));const S='c29d3e0e555cb063d2a1cb4715a350eb87474299',iso='2026-12-30T01:00:00Z';
const at=p=>x('git',['show',S+':'+p],{cwd:R,maxBuffer:1<<28}).toString();
const src=at('app.js');const b=src.slice(src.indexOf('const MIN_VERTICAL_FT'),src.indexOf('/* ---------- masthead numbers'));
class F extends Date{constructor(...a){super(...(a.length?a:[iso]))}static now(){return Date.parse(iso)}}
const score=new Function('document','Date',b+'\nreturn score;')({},F);
const s=score(JSON.parse(at('data/index.json')).map(d=>JSON.parse(at('data/days/'+d+'.json'))),JSON.parse(at('data/lifts.json')));
const lifts=s.big.map(l=>({id:l.id,name:l.name,vertical:+l.vertical})).sort((a,c)=>c.vertical-a.vertical);
const T=lifts.reduce((a,l)=>a+l.vertical,0);
const days=s.history.map(h=>{const segs={};let sum=0;for(const l of lifts){const g=h.segs[l.id]||[],t=g.reduce((a,q)=>a+q[1],0);segs[l.id]=g.map(q=>[q[0],+(q[1]/t).toFixed(6)]);sum+=l.vertical/T*g.filter(q=>q[0]==='open').reduce((a,q)=>a+q[1],0)/t*100}
 if(Math.abs(sum-h.pct)>1e-9)throw Error('mismatch '+h.date);return{date:h.date,pct:+h.pct.toFixed(4),ran:h.ran.length??h.ran,segs}}).sort((a,c)=>a.date<c.date?-1:1);
const season=days.reduce((a,d)=>a+d.pct,0)/days.length;
const ck=(n,a,e)=>{if(Math.abs(a-e)>1e-3)throw Error(`${n}: ${a} vs ${e}`);console.log('ok',n,a)};
ck('season',season,base.season??37.428146926);ck('days open',days.length,18);
const D=d=>days.find(q=>q.date===d);ck('Dec 29',+D('2026-12-29').pct.toFixed(1),32.9);ck('Dec 29 ran',D('2026-12-29').ran,5);ck('Dec 22',+D('2026-12-22').pct.toFixed(1),56);ck('Dec 22 ran',D('2026-12-22').ran,6);ck('Dec 24',+D('2026-12-24').pct.toFixed(1),21.6);ck('Dec 24 ran',D('2026-12-24').ran,6);
const rows=s.rows.map(r=>({id:r.id,pct:+r.pct.toFixed(4),days:r.days}));
for(const r of rows){const v=days.map(d=>d.segs[r.id].filter(q=>q[0]==='open').reduce((a,q)=>a+q[1],0));ck(r.id,v.reduce((a,c)=>a+c,0)/days.length*100,r.pct)===0}
fs.writeFileSync(HERE+'/data.js','// Published record through December 29, 2026. Shares of each scheduled day, no hours. Built by build-data.mjs.\nwindow.LL_REAL='+JSON.stringify({lifts,days,rows})+';\n');
// Simulated layout fixtures. Not real, not a forecast.
let seed=20261230;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const sim=n=>{const out=[];let storm=0,m=.5;const start=Date.UTC(2026,11,1);const first={skyliner:0,'pine-marten':0,sunrise:4,'red-chair':3,rainbow:7,cloudchaser:9,outback:10,northwest:26,summit:38};
 for(let i=0;i<n;i++){m+=(.62-m)*.12+(rnd()-.5)*.38;if(storm>0){storm--;m-=.22}else if(rnd()<.055)storm=1+Math.floor(rnd()*3);m=Math.max(.02,Math.min(1,m));const segs={};
 for(const l of lifts){const ex={summit:.5,northwest:.3,'red-chair':.12,cloudchaser:.16,outback:.08,rainbow:.1}[l.id]||0;let f=i<first[l.id]?0:Math.max(0,Math.min(1,(m-ex*(.7+rnd()*.8))*1.9+(rnd()-.5)*.35));if(f<.08)f=0;if(f>.9)f=1;f=Math.round(f*26)/26;
 segs[l.id]=f===0?[['closed',1]]:f===1?[['open',1]]:rnd()<.6?[['expected',+(1-f).toFixed(4)],['open',+f.toFixed(4)]]:[['open',+f.toFixed(4)],['closed',+(1-f).toFixed(4)]]}
 const fr=id=>segs[id].filter(q=>q[0]==='open').reduce((a,q)=>a+q[1],0);const pct=lifts.reduce((a,l)=>a+l.vertical/T*fr(l.id)*100,0);
 if(pct>0)out.push({date:new Date(start+i*864e5).toISOString().slice(0,10),pct:+pct.toFixed(4),ran:lifts.filter(l=>fr(l.id)>0).length,segs})}return out};
const s180=sim(196).slice(0,180);
fs.writeFileSync(HERE+'/simulated.js','// SIMULATED. Invented numbers for layout testing only. Not Mt. Bachelor history and not a forecast.\nwindow.LL_SIM='+JSON.stringify({180:s180})+';\n');
console.log('sim',s180.length,s180.at(-1).date,(s180.reduce((a,d)=>a+d.pct,0)/180).toFixed(1),Math.min(...s180.map(d=>d.pct)),Math.max(...s180.map(d=>d.pct)));
