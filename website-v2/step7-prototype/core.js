/* Step 7 prototype, part 1. The published record, one shared state, links, and the motion language.
   Nothing here scores a day. Scores come from data.js, which is the production scoring block's own output. */
(()=>{
const LL=window.LL={},NS='http://www.w3.org/2000/svg';
LL.$=(s,r=document)=>r.querySelector(s);LL.$$=(s,r=document)=>[...r.querySelectorAll(s)];
LL.el=(n,a={},p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
/* write only what changed, so a fast drag touches little */
LL.txt=(e,s)=>{if(e._t!==s){e._t=s;e.textContent=s}};LL.html=(e,s)=>{if(e._t!==s){e._t=s;e.innerHTML=s}};LL.attr=(e,k,v)=>{const m=e._a||(e._a={});if(m[k]!==v){m[k]=v;e.setAttribute(k,v)}};

/* ---------- motion language. one place for every duration and curve */
LL.M={feedback:90,hover:150,lift:260,ride:300,settle:180,travel:1000,regroup:420,gather:760,back:[520,150,200],panel:240,level:1100,replay:16000,quiet:500};
const E=LL.E={out:t=>1-Math.pow(1-t,3),inout:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,settle:t=>1-Math.pow(1-t,4),linear:t=>t};
const mq=matchMedia('(prefers-reduced-motion: reduce)');
LL.lerp=(a,b,t)=>a+(b-a)*t;LL.clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
LL.tween=(ms,f,done,ease=E.out)=>{if(LL.s.reduced||ms<=0){f(1);done&&done();return()=>{}}let r,t0;const go=t=>{t0??=t;const u=Math.min(1,(t-t0)/ms);f(ease(u));u<1?r=requestAnimationFrame(go):done&&done()};r=requestAnimationFrame(go);return()=>cancelAnimationFrame(r)};

/* ---------- the published record */
const CODE={o:'open',c:'closed',h:'hold',e:'expected',n:'none'};
LL.ST=[['open','Open','M5 10.5l3.2 3.2L15 7'],['closed','Closed','M6.5 6.5l7 7M13.5 6.5l-7 7'],['hold','On hold','M5.5 10h9'],['expected','Expected','M10 5.5v9M5.5 10h9'],['none','No data','']];
LL.STN=Object.fromEntries(LL.ST.map(s=>[s[0],s[1]]));
LL.col={open:'#36B77E',closed:'#FF653F',hold:'#FFC85C',expected:'#8E8CB0',none:'#C9C6DC'};
LL.use=(D,R)=>{LL.data=D;LL.lifts=D.lifts;LL.total=D.lifts.reduce((a,l)=>a+l.vertical,0);LL.L=Object.fromEntries(D.lifts.map(l=>[l.id,{...l,w:l.vertical/LL.total}]));LL.season=D.season;LL.replay=R||null;
 const seen=new Set();let hi=-1;
 LL.days=D.days.map((d,i)=>{const segs={},min={},frac={},pts={},st={},gap={},first=[];
  for(const l of D.lifts){const g=[...d.segs[l.id].matchAll(/([a-z])(\d+)/g)].map(m=>[CODE[m[1]],+m[2]]),T=g.reduce((a,s)=>a+s[1],0)||1,o=g.reduce((a,s)=>a+(s[0]==='open'?s[1]:0),0),n=g.reduce((a,s)=>a+(s[0]==='none'?s[1]:0),0);
   min[l.id]=g;segs[l.id]=g.map(s=>[s[0],s[1]/T]);frac[l.id]=o/T;pts[l.id]=100*l.vertical/LL.total*o/T;
   if(o>0&&!seen.has(l.id)){seen.add(l.id);first.push(l.id)}
   st[l.id]=n===T?'nodata':o===T?'full':o>0?'part':seen.has(l.id)?'closed':'notyet';gap[l.id]=n>0&&n<T}
  const high=d.pct>hi+1e-9;if(high)hi=d.pct;
  const sorted={};for(const l of D.lifts)sorted[l.id]=LL.ST.map(([k])=>[k,segs[l.id].reduce((a,s)=>a+(s[0]===k?s[1]:0),0)]).filter(s=>s[1]>0);
  return{date:d.date,i,pct:d.pct,ran:d.ran,segs,min,frac,pts,st,gap,sorted,changed:D.lifts.some(l=>min[l.id].length>1),first:i?first:[],high:i>0&&high,all:d.ran===D.lifts.length}});
 LL.days.find(d=>d.all)&&(LL.days.find(d=>d.all).firstAll=true);
 LL.byDate=Object.fromEntries(LL.days.map(d=>[d.date,d]));LL.latest=LL.days.at(-1)||null;
 LL.rows=Object.fromEntries(D.rows.map(r=>[r.id,{...r,...LL.L[r.id]}]));LL.rank=D.rows.map(r=>LL.rows[r.id]);
 LL.months=[];for(const d of LL.days){const k=d.date.slice(0,7);let m=LL.months.at(-1);if(!m||m.k!==k)LL.months.push(m={k,i0:d.i});m.i1=d.i+1}};

/* ---------- words */
const MO=['January','February','March','April','May','June','July','August','September','October','November','December'],W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
LL.fmt=(iso,k='long')=>{const d=new Date(iso+'T12:00:00Z'),m=MO[d.getUTCMonth()],n=d.getUTCDate(),w=W[d.getUTCDay()];return k==='long'?`${w}, ${m} ${n}`:k==='short'?`${w.slice(0,3)}, ${m.slice(0,3)} ${n}`:k==='md'?`${m} ${n}`:k==='s'?`${m.slice(0,3)} ${n}`:k==='m'?m:String(n)};
LL.p=n=>n.toFixed(1);LL.pc=v=>`${LL.p(v)}<i>%</i>`;LL.num=n=>['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'][n];
LL.clock=m=>{const h=Math.floor(m/60);return((h+11)%12+1)+':'+String(m%60).padStart(2,'0')+(h<12?' AM':' PM')};
LL.names=a=>{const n=a.map(i=>LL.L[i].name);return n.length<2?n[0]:n.slice(0,-1).join(', ')+' and '+n.at(-1)};
/* a share that is not quite zero or all must never read as zero or all */
LL.pct0=f=>{const v=f*100;return f>0&&v<1?'under 1':f<1&&v>99?'over 99':String(Math.round(v))};
LL.word=(d,id)=>({full:'Open all day',part:`Open ${LL.pct0(d.frac[id])}% of the day`,closed:'Did not run',notyet:'Not opened yet',nodata:'No data'})[d.st[id]]+(d.gap[id]?', gap in checks':'');
LL.ranText=r=>r.days?`Ran ${r.days} of ${LL.days.length} days open`:'Hasn’t opened yet this season';
/* Larry writes only when the record gives him a reason. never about holds, closures or gaps */
LL.larry=d=>{const n=d.i+1;
 if(d.firstAll)return{kind:'all',t:'All nine, for the first time this season. I ran out of column.'};
 if([50,100,150].includes(n))return{kind:'mile',t:`${n} days open. I have started another pencil.`};
 if(d.first.length)return{kind:'first',t:`${LL.names(d.first)}, first day open this season. ${d.first.length>1?'I sharpened the pencil.':'I turned to a new line.'}`};
 if(d.high&&n>4)return{kind:'high',t:'The highest score so far. I checked it twice.'};return null};
LL.icon=(s,c='ic')=>s==='none'?`<svg class="${c}" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10H17" stroke="currentColor" stroke-width="5" stroke-dasharray="2.5 2.5"/></svg>`:`<svg class="${c}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="${LL.col[s]}"/><path d="${LL.ST.find(x=>x[0]===s)[2]}" fill="none" stroke="#16115E" stroke-width="2.4" stroke-linecap="round"/></svg>`;

/* ---------- one state. every part of the page reads this and nothing else */
LL.s={day:null,lift:null,view:'mountain',vs:null,stage:3,t:null,playing:false,level:0,ui:'idle',load:'loading',reduced:mq.matches,notice:''};
mq.addEventListener?.('change',e=>{LL.s.reduced=LL.forceStill||e.matches;LL.emit({reduced:1})});
LL.day=()=>LL.byDate[LL.s.day]||LL.latest;
const subs=[];LL.on=f=>subs.push(f);LL.emit=k=>{for(const f of subs)f(k)};
/* links: #2026-12-24-northwest-score. plain names only, so they work on GitHub Pages and anywhere else */
const VIEWS=['score','replay','season','math'];
LL.slug=(s=LL.s,pin)=>[pin?(LL.byDate[s.day]||LL.latest).date:s.day,s.lift,s.view!=='mountain'&&s.view].filter(Boolean).join('-');
LL.parse=h=>{let r=h.replace(/^#/,'').toLowerCase(),o={day:null,lift:null,view:'mountain',vs:null,notice:''};if(!r)return o;let bad='';
 const m=/^(\d{4}-\d{2}-\d{2})(?:-|$)/.exec(r);if(m){r=r.slice(m[0].length);if(LL.byDate[m[1]])o.day=m[1]===LL.latest.date?null:m[1];else bad='day'}
 else if(/^\d/.test(r)){r=r.replace(/^[\d-]+/,'');bad='day'}
 const l=LL.lifts.find(l=>r===l.id||r.startsWith(l.id+'-'));if(l){o.lift=l.id;r=r.slice(l.id.length+1)}
 if(VIEWS.includes(r))o.view=r;else if(r)bad=bad||'link';
 /* one sentence for every date that is not in the published record. it never says why */
 if(bad==='day'){o.notice='That day isn’t in the published ledger. Here is the latest one that is.';if(o.view==='replay')o.view='mountain'}else if(bad)o.notice='That link didn’t match anything. Here is the latest day.';return o};
let burst=0;
const address=mode=>{if(mode==='none')return;const h=LL.slug(),now=location.hash.slice(1);if(h===now)return;if(mode==='burst'){const t=performance.now();mode=t-burst<1500?'replace':'push';burst=t}
 try{const u=location.pathname+location.search+(h?'#'+h:'');if(mode==='push'){if(h)location.hash=h;else history.pushState(null,'',u)}else history.replaceState(null,'',u)}catch(e){}};
/* mode: push for a choice, burst for repeated steps, none while dragging, replace to tidy up */
LL.go=(p,mode='push',k={})=>{const was={...LL.s},ch={};if(p.day!==undefined&&p.day===LL.latest?.date)p.day=null;if(p.day!==undefined&&!('vs'in p))p.vs=null;if(p.view&&p.view!=='score'&&!('vs'in p))p.vs=null;if(!('notice'in p))p.notice='';
 for(const x in p)if(LL.s[x]!==p[x]){LL.s[x]=p[x];ch[x]=1}if(Object.keys(ch).length)LL.emit({...ch,was,...k});address(mode)};
LL.route=()=>{if(!LL.latest||location.hash.slice(1)===LL.slug())return;const o=LL.parse(location.hash);LL.go(o,'replace',{route:1})};
addEventListener('hashchange',LL.route);addEventListener('popstate',LL.route);
LL.step=(n,mode='burst')=>{const d=LL.days[LL.day().i+n];d&&LL.go({day:d.date},mode)};
LL.month=n=>{const i=LL.day().i,k=LL.months.findIndex(m=>i>=m.i0&&i<m.i1)+n,m=LL.months[k];m&&LL.go({day:LL.days[m.i0].date},'burst')};
LL.link=()=>{const h=LL.slug(LL.s,true);return(LL.BASE||location.href.split('#')[0])+'#'+h};

/* ---------- geometry */
LL.cum=P=>{const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return s};
LL.at=(P,t,S=LL.cum(P))=>{const L=S.at(-1)*t;let i=1;while(i<S.length-1&&S[i]<L)i++;const u=(L-S[i-1])/((S[i]-S[i-1])||1);return[LL.lerp(P[i-1][0],P[i][0],u),LL.lerp(P[i-1][1],P[i][1],u)]};
LL.sub=(P,a,b,S=LL.cum(P))=>{const o=[LL.at(P,a,S)];for(let i=1;i<P.length-1;i++){const t=S[i]/S.at(-1);if(t>a&&t<b)o.push(P[i])}o.push(LL.at(P,b,S));return o};
LL.path=P=>'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');

/* ---------- saved on this device only: that you have already met the chair */
LL.mem={get:k=>{try{return localStorage.getItem('ll-'+k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('ll-'+k,v)}catch(e){}}};
/* one quiet announcement after things settle, never one per day passed */
let sayT;LL.say=(s,ms=LL.M.quiet)=>{clearTimeout(sayT);sayT=setTimeout(()=>{const e=LL.$('#say');e.textContent='';requestAnimationFrame(()=>e.textContent=typeof s==='function'?s():s)},ms)};
LL.math=[
 ['Check','We read each lift’s posted status every 15 minutes, 9 AM to 4 PM Pacific.'],
 ['Carry','A status stands until the next check, or until the lift’s posted closing time.'],
 ['Share','A lift’s share is the part of its scheduled day it was recorded open. Holds, delays and closures count as time not open.'],
 ['Weigh','Each lift counts by its vertical. All nine add up to 12,534 feet. That gives the Daily Lift Score.'],
 ['Average','The Season Lift Score is the average of every Daily Lift Score. Each open day counts the same.']];
LL.limits=['A change between two checks shows up at the next check. We never saw the exact minute.','A missed check can move a score up or down. The last status keeps standing, and the lift may have changed.','The first check of the day covers up to 45 minutes before it. Earlier time without a check does not count as open.','Only lifts with more than 300 feet of vertical are scored. There are nine.','A lift that has not opened yet still counts. It counts as zero.'];
LL.sources='Lift status and posted hours come from Mt. Bachelor’s public lift report. Terrain is from public elevation data. Lift, run and forest positions © OpenStreetMap contributors.';
})();
