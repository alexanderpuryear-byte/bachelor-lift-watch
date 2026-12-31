// Packs the release for people to look at. node website-v2/step8-review/pack.mjs OUT [siteURL] [reviewURL]
// OUT/web         the release, its data as of now, and a clock stopped at the newest 5 PM. For the private preview.
// OUT/web-review  the same page under the yellow review bar.
// OUT/package     the release untouched, both of the above ready to open from a folder, and a small server.
import fs from 'node:fs';
import path from 'node:path';
import './scenarios.js';
import { REPO, RELEASE, REVIEW } from './tests/serve.mjs';
import { release } from './tests/block.mjs';
const [OUT, SU = '', RU = ''] = process.argv.slice(2),
  J = (f) => JSON.parse(fs.readFileSync(path.join(REPO, 'data', f), 'utf8'));
const gate = release(new Date().toISOString()).LEDGER,
  lifts = J('lifts.json');
/* only days already published at the moment of packing */
const days = gate
    .publishedDays(
      J('index.json').map((date) => ({ date })),
      gate.pacific(),
    )
    .map(({ date }) => J(`days/${date}.json`)),
  last = days.at(-1).date;
const all = J('quotes.json'),
  quotes = Object.fromEntries(Object.entries(all).filter(([d]) => d <= last)),
  NOW = LLScenarios.five(last);
const put = (f, s) => {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, s);
  },
  copy = (a, b) => fs.cpSync(a, b, { recursive: true });
const data = (to) => {
  put(to + '/data/index.json', JSON.stringify(days.map((d) => d.date)));
  put(to + '/data/lifts.json', JSON.stringify(lifts));
  put(to + '/data/quotes.json', JSON.stringify(quotes));
  for (const d of days) put(`${to}/data/days/${d.date}.json`, JSON.stringify(d));
};
const snapshot = `window.LL_SNAPSHOT=${JSON.stringify({ days, lifts, quotes })};`;
const preview = `/* Preview only. The clock reads five past five on ${last}, so the page behaves as it did that evening. */
(()=>{const D=Date,a=D.parse('${NOW}'),b=D.now(),now=()=>a+D.now()-b;window.Date=class extends D{constructor(...x){if(x.length)super(...x);else super(now())}static now(){return now()}}})();
/* opened from a folder, a page may not read files beside it. the same data is in snapshot.js */
if(location.protocol==='file:'){const F=window.fetch.bind(window);window.fetch=async(u,o)=>{const m=/data\\/(?:days\\/)?([\\w-]+)\\.json/.exec(u),S=window.LL_SNAPSHOT;if(!m)return F(u,o);const v=m[1]==='index'?S.days.map(d=>d.date):S[m[1]]||S.days.find(d=>d.date===m[1]);return new Response(JSON.stringify(v),{status:v?200:404})}}`;
const about = {
  site: `Private preview of The Lift Ledger V2, a record of how much scheduled lift time runs at Mt. Bachelor. Real published data through ${last}.`,
  review:
    'Review mode for The Lift Ledger V2. Switches between the real record, clearly labelled simulated seasons and the failure states.',
  math: 'Private preview of the methodology page of The Lift Ledger V2.',
};
const page = (f, what, base, folder, up = '') => {
  let h = fs.readFileSync(path.join(RELEASE, f), 'utf8');
  h = h
    .replace(/\s*<!-- Privacy-friendly[\s\S]*?plausible\.init\(\)\s*<\/script>/, '')
    .replace(', viewport-fit=cover', '')
    .replace('</title>', `</title><meta name="claude:search" content="${about[what]}"><meta name="robots" content="noindex">`);
  h = h
    .replace(/(["'])((?:\.\.\/)?)methodology\/(#[\w-]*)?\1/g, (_, q, u, a = '') => `${q}${u}methodology/index.html${a}${q}`)
    .replace(/href="\.\.\/(#[^"]*)?"/g, (_, a = '') => `href="../index.html${a}"`)
    .replace('href="./"', 'href="index.html"');
  const s =
    what === 'review'
      ? ['review/snapshot.js', 'review/scenarios.js', 'review/review.js']
      : [...(folder ? [up + 'preview/snapshot.js'] : []), up + 'preview/preview.js'];
  h = h
    .replace('</title>', () => '</title>')
    .replace(
      /(<link rel="stylesheet")/,
      () =>
        s.map((x) => `<script src="${x}"></script>`).join('') +
        (what === 'review' ? '<link rel="stylesheet" href="review/review.css">' : '') +
        '<link rel="stylesheet"',
    );
  if (base)
    h = h.replace(/(<script src="[^"]*core\.js" defer><\/script>)/, (m) => `${m}<script src="${up}preview/base.js" defer></script>`);
  return h;
};
const build = (to, review, base, folder) => {
  copy(RELEASE, to);
  for (const f of ['robots.txt', 'sitemap.xml', '404.html']) fs.rmSync(path.join(to, f));
  for (const f of ['links', 'math', 'methodology']) {
    const x = `${to}/site/js/${f}.js`;
    put(
      x,
      fs
        .readFileSync(x, 'utf8')
        .replace(/(['"])methodology\/(#\w+)?\1/g, (_, q, a = '') => `${q}methodology/index.html${a}${q}`)
        .replace(/\.\.\/#/g, '../index.html#'),
    );
  }
  if (!folder) data(to);
  put(to + '/index.html', page('index.html', review ? 'review' : 'site', base, folder));
  put(to + '/methodology/index.html', page('methodology/index.html', 'math', base, folder, '../'));
  put(to + '/preview/preview.js', preview);
  if (base) put(to + '/preview/base.js', `LL.BASE=${JSON.stringify(base)};`);
  if (folder) put(to + '/preview/snapshot.js', snapshot);
  if (review) {
    put(to + '/review/snapshot.js', snapshot);
    for (const f of ['scenarios.js', 'review.js', 'review.css']) copy(path.join(REVIEW, f), `${to}/review/${f}`);
  }
};
fs.rmSync(OUT, { recursive: true, force: true });
build(OUT + '/web', false, SU, false);
build(OUT + '/web-review', true, RU, false);
/* the previews carry AVIF pictures only, and review mode reads its days from the snapshot */
for (const w of ['web', 'web-review'])
  for (const d of ['art', 'img'])
    for (const f of fs.readdirSync(`${OUT}/${w}/site/${d}`)) if (f.endsWith('.webp')) fs.rmSync(`${OUT}/${w}/site/${d}/${f}`);
for (const f of fs.readdirSync(OUT + '/web-review/data/days')) if (!/12-2[24]/.test(f)) fs.rmSync(`${OUT}/web-review/data/days/${f}`);
const P = OUT + '/package/lift-ledger-v2';
build(P + '/look', false, '', true);
build(P + '/review-mode', true, '', true);
copy(RELEASE, P + '/release');
data(P + '/release');
put(P + '/release/assets/share.png', fs.readFileSync(path.join(REPO, 'assets/share.png')));
copy(REVIEW + '/start.mjs', P + '/start.mjs');
copy(REVIEW + '/START-HERE.txt', P + '/START-HERE.txt');
console.log(`packed ${days.length} days through ${last}`);
