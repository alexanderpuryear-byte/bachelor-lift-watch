// How It Works: every number it shows, for every published day, against the production scoring block. Chromium.
import { world, chromium, tally, snap } from '../../step8-review/tests/world.mjs';
import { score } from '../../step8-review/tests/block.mjs';
const t = tally(),
  ok = t.ok,
  b = await chromium.launch(),
  W = await world('real');
const open = async (hash = '', o = {}, w = W) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }),
    p = await c.newPage();
  await c.clock.setFixedTime(new Date(w.now));
  await c.route(/plausible|elfsight/, (r) => r.abort());
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(w.url + 'methodology/' + hash);
  await p.waitForTimeout(700);
  return p;
};
const P = score(snap.app, W.now).score(snap.days, snap.lifts),
  H = P.history.filter((h) => h.pct != null).sort((x, y) => (x.date < y.date ? -1 : 1)),
  big = [...P.rows].sort((x, y) => y.vertical - x.vertical),
  feet = big.reduce((a, l) => a + l.vertical, 0);
let p = await open();
const rows = (s) => p.$$eval(s + ' tr', (r) => r.map((x) => [...x.children].map((c) => c.innerText.trim())));
/* the weight table */
const want = big.map((l) => [l.name, l.vertical.toLocaleString('en-US') + ' ft', ((100 * l.vertical) / feet).toFixed(1) + '%']);
ok(
  'weight table: nine lifts, height and share, from production',
  JSON.stringify(await rows('#worth tbody')) === JSON.stringify(want),
  await rows('#worth tbody'),
);
ok(
  'weight table: total',
  JSON.stringify(await rows('#worth tfoot')) === JSON.stringify([['Total', feet.toLocaleString('en-US') + ' ft', '100%']]),
);
const added = big.reduce((a, l) => a + Math.round((1000 * l.vertical) / feet), 0) / 10;
ok(`rounding note matches the column (${added}%)`, (await p.innerText('#round')).includes(added.toFixed(1) + '%') === (added !== 100));
/* every day in the worked example */
let bad = [];
for (const h of H) {
  await p.selectOption('#dsel', h.date);
  const r = await rows('#example tbody'),
    f = (await rows('#example tfoot'))[0];
  const w = big.map((l) => {
    const g = h.segs[l.id] || [],
      all = g.reduce((a, q) => a + q[1], 0),
      o = g.reduce((a, q) => a + (q[0] === 'open' ? q[1] : 0), 0);
    return [
      l.name,
      ((100 * l.vertical) / feet).toFixed(2) + '%',
      ((100 * o) / all).toFixed(2) + '%',
      (((100 * l.vertical) / feet) * (o / all)).toFixed(2),
    ];
  });
  if (
    JSON.stringify(r) !== JSON.stringify(w) ||
    f[3] !== h.pct.toFixed(2) + '%' ||
    !(await p.innerText('#dsum')).includes(h.pct.toFixed(1) + '%')
  )
    bad.push(h.date);
}
ok(`worked example: ${H.length} days, 27 numbers and a total each`, !bad.length, bad);
/* the season line */
const every = await p.$$eval('#every li', (l) => l.map((x) => x.lastElementChild.textContent));
ok('every daily score listed', JSON.stringify(every) === JSON.stringify(H.map((h) => h.pct.toFixed(2))));
const sum = H.reduce((a, h) => a + h.pct, 0);
ok(
  'sum, days and result',
  (await p.innerText('#divide')) === `${sum.toFixed(2)} ÷ ${H.length} days = ${P.eff.toFixed(1)}%`,
  await p.innerText('#divide'),
);
/* try it */
await p.selectOption('#tl1', 'northwest');
await p.focus('#ts');
await p.keyboard.press('End');
ok(
  'try it: a full Northwest day is its whole share',
  (await p.innerText('#tr')).replace(/\s+/g, ' ').includes(`= ${((100 * big[0].vertical) / feet).toFixed(1)} points`),
  await p.innerText('#tr'),
);
await p.keyboard.press('Home');
ok('try it: closed all day is nothing', /= 0(\.0)? points/.test((await p.innerText('#tr')).replace(/\s+/g, ' ')), await p.innerText('#tr'));
/* getting around */
await p.selectOption('#dsel', '2026-12-24');
ok('the picked day is in the address', p.url().endsWith('#day-2026-12-24'));
ok('link back to that day on the mountain', (await p.getAttribute('#onmt', 'href')) === '../#2026-12-24-score');
await p.click('#onmt');
await p.waitForTimeout(900);
ok('it opens the mountain on that day, adding up', await p.evaluate(() => LL.day().date === '2026-12-24' && LL.s.view === 'score'));
await p.click('.top nav a:nth-child(2)');
await p.waitForTimeout(900);
ok(
  'How It Works is marked as the page you are on',
  await p.evaluate(() => document.querySelector('[aria-current=page]').textContent === 'How It Works' && document.title.length > 5),
);
ok(
  'The Mountain leads back to the day you left',
  /#2026-12-24/.test(await p.getAttribute('.top nav a', 'href')),
  await p.getAttribute('.top nav a', 'href'),
);
ok('no script errors', !p.errs.length, p.errs);
p = await open('#day-2026-12-22');
ok('a shared day opens on that day', (await p.inputValue('#dsel')) === '2026-12-22');
p = await open('#day-2026-12-31');
ok('a day that is not published falls back to the newest', (await p.inputValue('#dsel')) === '2026-12-29');
for (const h of ['measures', 'sources', 'when', 'lifts', 'hours', 'status', 'gaps', 'day', 'season', 'ranking', 'limits', 'changes', 'who'])
  if (!(await p.$('#' + h))) ok('old link #' + h, false);
/* the nights when something is different */
for (const [k, f] of [
  ['pre5', () => !document.querySelector('#dsel').textContent.includes('29') && LL.latest.date === '2026-12-28'],
  ['day1', () => document.querySelector('#divide').textContent.includes('1 day =')],
  [
    'preseason',
    () =>
      document.querySelector('#dsum').textContent.includes('first open day') && document.querySelectorAll('#worth tbody tr').length === 9,
  ],
  ['lostday', () => document.querySelector('#divide').textContent === '' && document.querySelector('#every').hidden],
  ['down', () => document.querySelector('#dsum').textContent.includes('didn’t load')],
]) {
  const w = await world(k);
  p = await open('', {}, w);
  await p.waitForTimeout(k === 'down' || k === 'lostday' ? 3500 : 0);
  ok(`${k}: honest`, (await p.evaluate(f)) && !p.errs.length, [await p.innerText('#dsum'), p.errs]);
  w.close();
}
process.exit(t.end('How It Works checks'));
