// Packs the prototype for people. node build/pack.mjs OUT [prototypeURL] [reviewURL]
// OUT/lift-ledger-prototype.html and OUT/lift-ledger-review.html open on their own, with no server.
// OUT/web and OUT/web-review are the same two files, set up for the private previews.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const D=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),[OUT,PU='',RU='']=process.argv.slice(2),rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const M={avif:'image/avif',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2'},uri=f=>`data:${M[f.split('.').pop()]};base64,${fs.readFileSync(path.join(D,f)).toString('base64')}`;
const review=h=>h.replace('</head>','<link rel="stylesheet" href="review.css"></head>').replace('<script src="ledger.js" defer>','<script src="fixtures.js" defer></script><script src="review.js" defer></script><script src="ledger.js" defer>').replace('Step 7 interactive prototype','Step 7 review mode');
/* one file: every picture once, at the sharpest size worth carrying */
const one=h=>{h=h.replace(/<link rel="preload"[^>]*>/g,'').replace(/<source[^>]*type="image\/webp"[^>]*>/g,'').replace(/<source[^>]*srcset="[^"]*\.webp"[^>]*>/g,'');
 h=h.replace(/srcset="([^"]+)"( sizes="[^"]*")?/g,(_,s)=>{const L=s.split(',').map(x=>x.trim().split(' ')[0]);const f=L.find(x=>/1320|2880|2400/.test(x))||L.at(-1);return f.endsWith('.webp')?'':`srcset="${uri(f)}"`});
 h=h.replace(/src="((?:img|art)\/[^"]+\.(?:svg|webp))"/g,(_,f)=>f.endsWith('.webp')&&fs.existsSync(path.join(D,f.replace('.webp','.avif')))?`src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="`:`src="${uri(f)}"`);
 h=h.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>`<style>${rd(f).replace(/,url\(art\/[^)]*\.webp\) type\("image\/webp"\)/g,'').replace(/url\(((?:art|fonts)\/[^)]+)\)/g,(_,g)=>`url(${uri(g)})`)}</style>`);
 const js=[];h=h.replace(/<script src="([^"]+)" defer><\/script>/g,(_,f)=>{js.push(f);return''});js.unshift('quotes.js');
 return h.replace('</body>',()=>js.map(f=>`<script>${rd(f).replace(/<\/script/g,'<\\/script')}</script>`).join('\n')+'</body>')};
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});const h=rd('index.html');
fs.writeFileSync(OUT+'/lift-ledger-prototype.html',one(h));fs.writeFileSync(OUT+'/lift-ledger-review.html',one(review(h)));
const about={web:'Private working prototype of The Lift Ledger, a record of how much scheduled lift time runs at Mt. Bachelor. Drag a chair through the season, open the score, follow a lift, replay a day. Real published data through December 29, 2026.','web-review':'Review mode for the private Lift Ledger prototype. Switches between real published data and clearly labelled simulated seasons, plus the before 5 PM and missing data states.'};
for(const[d,u,f]of[['web',PU,x=>x],['web-review',RU,review]]){let x=f(h).replace('<!doctype html>','<!DOCTYPE html>').replace(',viewport-fit=cover','').replace('</title>',`</title><meta name="claude:search" content="${about[d]}">`);x=one(x);if(u)x=x.replace('</body>',()=>`<script>LL.BASE=${JSON.stringify(u)}</script></body>`);fs.mkdirSync(OUT+'/'+d);fs.writeFileSync(OUT+'/'+d+'/index.html',x)}
