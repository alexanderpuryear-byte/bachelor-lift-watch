/* Step 4 concept core. Exploratory code. Reads the published record, draws nothing on its own look. */
(()=>{
const LL=window.LL={},R=window.LL_REAL,q=(s,r=document)=>r.querySelector(s);
LL.$=q;LL.$$=(s,r=document)=>[...r.querySelectorAll(s)];
LL.lifts=R.lifts;LL.total=R.lifts.reduce((a,l)=>a+l.vertical,0);LL.L=Object.fromEntries(LL.lifts.map(l=>[l.id,{...l,w:l.vertical/LL.total}]));
LL.reduced=()=>LL.s.still==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const parse=()=>Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
LL.s={view:'mountain',...parse()};
const openOf=g=>g.reduce((a,s)=>a+(s[0]==='open'?s[1]:0),0);
const prep=days=>{const seen=new Set();let hi=-1,sum=0;return days.map((d,i)=>{const frac={},st={};let news=[];
  for(const l of LL.lifts){const f=openOf(d.segs[l.id]),nd=d.segs[l.id].reduce((a,s)=>a+(s[0]==='none'?s[1]:0),0);if(f>0&&!seen.has(l.id)){seen.add(l.id);news.push(l.id)}
    frac[l.id]=f;st[l.id]=nd>.999?'nodata':f>.995?'full':f>0?'part':seen.has(l.id)?'closed':'notyet';if(nd>0&&nd<=.999)st[l.id+'!']=1}
  sum+=d.pct;const high=d.pct>hi+1e-9;if(high)hi=d.pct;return{...d,i,frac,st,first:i?news:[],high:i>0&&high,avg:sum/(i+1)}})};
const withGap=days=>{const d=structuredClone(days),L=d.at(-1);L.segs.skyliner=[['open',.45],['none',.3],['open',.25]];L.segs.cloudchaser=[['none',1]];
  L.pct=LL.lifts.reduce((a,l)=>a+LL.L[l.id].w*100*openOf(L.segs[l.id]),0);L.ran=LL.lifts.filter(l=>openOf(L.segs[l.id])>0).length;return d};
let cache={};
LL.days=()=>{const k=(LL.s.sim||'')+(LL.s.nodata||'');return cache[k]||(cache[k]=prep(LL.s.sim?window.LL_SIM[180].slice(0,+LL.s.sim):LL.s.nodata?withGap(R.days):R.days))};
LL.season=()=>LL.days().at(-1).avg;
LL.day=()=>{const D=LL.days();return D.find(d=>d.date===LL.s.day)||D.at(-1)};
LL.latest=()=>LL.days().at(-1);
const M=['January','February','March','April','May','June','July','August','September','October','November','December'],W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
LL.fmt=(iso,k='long')=>{const d=new Date(iso+'T12:00:00Z'),m=M[d.getUTCMonth()],n=d.getUTCDate(),w=W[d.getUTCDay()];return k==='long'?`${w}, ${m} ${n}`:k==='md'?`${m} ${n}`:k==='s'?`${m.slice(0,3)} ${n}`:k==='m'?m:k==='mk'?iso.slice(0,7):k==='w'?w:k==='y'?iso.slice(0,4):n};
const N=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];LL.num=n=>N[n];
LL.p=n=>n.toFixed(1);
LL.word=(d,id)=>{const s=d.st[id],p=Math.round(d.frac[id]*100);return{full:'Open all day',part:`Open ${p}% of the day`,closed:'Did not run',notyet:'Not opened yet',nodata:'No data'}[s]+(d.st[id+'!']?', gap in checks':'')};
LL.names=a=>{const n=a.map(i=>LL.L[i].name);return n.length<2?n[0]:n.slice(0,-1).join(', ')+' and '+n.at(-1)};
/* Larry writes only when a data rule fires. Draft copy. */
LL.larry=d=>{const n=d.i+1;if([50,100,150].includes(n))return{kind:'mile',t:`${n} days open. I have started another pencil.`};
  if(d.first.length)return{kind:'first',t:`${LL.names(d.first)}, first day open this season. ${d.first.length>1?'I sharpened the pencil.':'I turned to a new line.'}`};
  if(d.high&&n>4)return{kind:'high',t:d.ran===7&&LL.lifts.filter(l=>d.st[l.id]==='full').length===7?'The highest score so far. Seven lifts, all day. I had very little to write down.':'The highest score so far. I checked it twice.'};return null};
LL.row=id=>{const D=LL.days(),v=D.map(d=>d.frac[id]);return{pct:v.reduce((a,c)=>a+c,0)/D.length*100,ran:v.filter(f=>f>0).length,of:D.length,v}};
LL.rank=()=>LL.lifts.map(l=>({...LL.L[l.id],...LL.row(l.id)})).sort((a,b)=>b.pct-a.pct||b.vertical-a.vertical);
/* state */
const subs=[];LL.on=f=>subs.push(f);LL.emit=k=>subs.forEach(f=>f(k));
LL.set=(p,k)=>{const o=LL.s.view;Object.assign(LL.s,p);for(const i in LL.s)if(LL.s[i]==null||LL.s[i]==='')delete LL.s[i];if(!LL.s.view)LL.s.view='mountain';const h=new URLSearchParams(LL.s);if(h.get('view')==='mountain')h.delete('view');try{history.replaceState(null,'','#'+h)}catch(e){}LL.emit({...p,was:o,...k})};
addEventListener('hashchange',()=>{const n=parse();LL.s={view:'mountain',...n};LL.emit({hash:1})});
LL.step=n=>{const D=LL.days(),i=LL.day().i+n;if(D[i])LL.set({day:D[i].date})};
LL.month=n=>{const D=LL.days(),k=LL.fmt(LL.day().date,'mk'),ks=[...new Set(D.map(d=>LL.fmt(d.date,'mk')))],t=ks[ks.indexOf(k)+n];if(t)LL.set({day:D.find(d=>LL.fmt(d.date,'mk')===t).date})};
/* geometry */
const lerp=(a,b,t)=>a+(b-a)*t;LL.lerp=lerp;LL.ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const cum=P=>{const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return s};
LL.at=(P,t,S=cum(P))=>{const L=S.at(-1)*t;let i=1;while(i<S.length-1&&S[i]<L)i++;const u=(L-S[i-1])/((S[i]-S[i-1])||1);return[lerp(P[i-1][0],P[i][0],u),lerp(P[i-1][1],P[i][1],u)]};
const sub=(P,a,b)=>{const S=cum(P),o=[LL.at(P,a,S)];for(let i=1;i<P.length-1;i++){const t=S[i]/S.at(-1);if(t>a&&t<b)o.push(P[i])}o.push(LL.at(P,b,S));return o};
const D=P=>'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
LL.path=D;
/* the travelling lift lines. o: {svg,map:{id:pts},stand:{id:{x,y,h}},order:[ids]} */
const NS='http://www.w3.org/2000/svg';LL.el=(n,a={},p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
LL.Lines=function(svg,onpick){const g={};for(const l of LL.lifts){const e=g[l.id]={g:LL.el('g',{'data-lift':l.id,class:'lift'},svg)};for(const c of['hit','halo','casing','base','glow','lit','gap','pyl'])e[c]=LL.el('path',{class:c},e.g);e.b=LL.el('circle',{class:'term b'},e.g);e.t=LL.el('circle',{class:'term t'},e.g);e.g.addEventListener('click',()=>onpick&&onpick(l.id))}
 return{g,draw(o){const n=LL.lifts.length,d=o.day,out={};LL.lifts.forEach((l,i)=>{const oi=o.order?o.order.indexOf(l.id):i,m=LL.ease(Math.max(0,Math.min(1,o.m*1.5-.5*oi/(n-1)))),S=o.stand[l.id],A=o.map[l.id],P=A.map((p,k)=>{const t=k/(A.length-1);return[lerp(p[0],S.x,m),lerp(p[1],S.y-S.h*t,m)]});
  const e=g[l.id];let a=0,lo=0,lit='',gap='';const segs=d.segs[l.id],f=d.frac[l.id];const flip=o.fill||(m>0);
  for(const[s,w]of segs){if(s==='open'){const A0=lerp(a,lo,m),B0=lerp(a+w,lo+w,m);lit+=D(sub(P,A0,Math.min(1,B0)));lo+=w}else if(s==='none'&&w>0){gap+=D(sub(P,lerp(a,Math.max(a,f),m),Math.min(1,a+w)))}a+=w}
  const full=D(P);for(const c of['hit','halo','casing','base'])e[c].setAttribute('d',full);e.lit.setAttribute('d',lit);e.glow.setAttribute('d',lit);e.gap.setAttribute('d',gap);
  if(o.pyl){let p='';const S0=cum(P),k=Math.max(3,Math.round(S0.at(-1)/o.pyl));for(let j=1;j<k;j++){const[x,y]=LL.at(P,j/k,S0);p+=`M${x.toFixed(1)} ${(y-o.ph*.35).toFixed(1)}v${(o.ph*(1-m)).toFixed(1)}`}e.pyl.setAttribute('d',p)}
  for(const[c,p]of[['b',P[0]],['t',P.at(-1)]]){e[c].setAttribute('cx',p[0]);e[c].setAttribute('cy',p[1])}
  e.g.setAttribute('class','lift s-'+d.st[l.id]+(LL.s.lift===l.id?' on':LL.s.lift?' off':''));out[l.id]=P});return out}}};
/* generic 0..1 tween, cancelable */
LL.tween=(from,to,ms,f,done)=>{if(LL.reduced()||ms<=0||document.hidden){f(to);done&&done();return()=>{}}let r,t0;const go=t=>{t0??=t;const u=Math.min(1,(t-t0)/ms);f(lerp(from,to,u));u<1?r=requestAnimationFrame(go):done&&done()};r=requestAnimationFrame(go);return()=>cancelAnimationFrame(r)};
/* scrubber: el gets role=slider, pick(x)->index */
LL.scrub=(el,pick)=>{el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label','Pick a day in the season');let on=0;const go=e=>{const D=LL.days(),i=Math.max(0,Math.min(D.length-1,pick(e.clientX-el.getBoundingClientRect().left)));if(D[i].date!==LL.day().date)LL.set({day:D[i].date},{scrub:1})};
 el.addEventListener('pointerdown',e=>{on=1;try{el.setPointerCapture(e.pointerId)}catch(_){}go(e)});el.addEventListener('pointermove',e=>on&&go(e));for(const k of['pointerup','pointercancel'])el.addEventListener(k,()=>on=0);
 el.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];if(k){e.preventDefault();LL.step(k)}else if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();LL.month(e.key==='PageUp'?-1:1)}else if(e.key==='Home'){e.preventDefault();LL.set({day:LL.days()[0].date})}else if(e.key==='End'){e.preventDefault();LL.set({day:null})}});
 const a=()=>{const d=LL.day(),n=LL.days().length;el.setAttribute('aria-valuemin',1);el.setAttribute('aria-valuemax',n);el.setAttribute('aria-valuenow',d.i+1);el.setAttribute('aria-valuetext',`${LL.fmt(d.date)}. Daily Lift Score ${LL.p(d.pct)}%. ${d.ran} of 9 lifts ran.`)};LL.on(a);a()};
/* status strip for one lift day, full detail: open, closed, hold, expected, none */
LL.strip=(d,id)=>`<span class="strip" role="img" aria-label="${LL.word(d,id)}">${d.segs[id].map(([s,w])=>`<i class="${s}" style="flex:${w}"></i>`).join('')}</span>`;
LL.detail=(d,id)=>{const N={open:'Open',closed:'Closed',hold:'On hold',expected:'Expected',none:'No data'},u=[...new Set(d.segs[id].map(s=>s[0]))];return `<span class="det">${LL.strip(d,id)}<span class="ends"><span>Opening</span><span>Closing</span></span><span class="key">${u.map(c=>`<span><i class="${c}"></i>${N[c]}</span>`).join('')}</span></span>`};
LL.key=`<p class="key">${[['open','Open'],['closed','Closed'],['hold','On hold'],['expected','Expected'],['none','No data']].map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</p>`;
/* wiring shared by every concept: data-go="view", data-step, data-month, data-latest, data-lift, data-day */
document.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-step],[data-month],[data-latest],[data-pick],[data-day]');if(!t)return;const x=t.dataset;if(x.go!=null){e.preventDefault();LL.set({view:x.go||null,morph:null,...(x.lift?{lift:x.lift}:x.go!=='lift'?{lift:null}:{})});if(x.go==='math'||x.top!=null)scrollTo(0,0)}else if(x.step)LL.step(+x.step);else if(x.month)LL.month(+x.month);else if(x.latest!=null)LL.set({day:null});else if(x.pick){LL.set({lift:LL.s.lift===x.pick?null:x.pick,view:LL.s.lift===x.pick?'mountain':'lift'})}else if(x.day)LL.set({day:x.day})});
addEventListener('keydown',e=>{if(e.key==='Escape'&&LL.s.view!=='mountain')LL.set({view:null,lift:null,morph:null})});
/* math page facts, checked against CURRENT_PRODUCT_LOGIC.md */
LL.math=[
 ['Check','We read each lift’s posted status every 15 minutes, 9 AM to 4 PM Pacific.'],
 ['Carry','A status stands until the next check, or until the lift’s posted closing time.'],
 ['Share','A lift’s share is the part of its scheduled day it was recorded open. Holds, delays and closures count as time not open. No reasons, no adjustments.'],
 ['Weigh','Each lift counts by its vertical. All nine add up to 12,534 feet. That gives the Daily Lift Score.'],
 ['Average','The Season Lift Score is the average of every Daily Lift Score. Each open day counts the same.']];
LL.limits=['A change between two checks is recorded up to 15 minutes late. We never saw the exact minute.','A missed check can move a score up or down. The last status keeps standing, and the lift may have changed.','The first check of the day covers up to 45 minutes before it. Earlier time without a check does not count as open.','Only lifts with more than 300 feet of vertical are scored. There are nine.','A lift that has not opened yet still counts. It counts as zero.'];
LL.sources='Lift status and posted hours come from Mt. Bachelor’s public lift report. Terrain is from public elevation data. Lift, run and forest positions © OpenStreetMap contributors.';
})();
