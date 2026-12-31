// What the page says about the numbers: observations, comparisons, the season sentence, the three stages, the comments.
// Every claim is worked out again here, in its own way, from the published day scores. Usage: RELEASE_DIR=folder node story.mjs
import { world, chromium, tally } from '../../step8-review/tests/world.mjs';
const t = tally(), ok = t.ok, W = await world('real'), b = await chromium.launch();
const open = async (hash = '', o = {}) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...o }), p = await c.newPage();
  await p.route(/plausible|elfsight/, (r) => r.abort());
  p.on('pageerror', (e) => ok('page error', 0, e.message));
  await p.clock.setFixedTime(new Date(W.now));
  await p.goto(W.url + hash);
  await p.waitForFunction(() => window.LL?.s.load !== 'loading');
  return p;
};
const day = (d) => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
for (const sc of ['real', 'sim180', 'day1']) {
  W.set(sc);
  const p = await open();
  const D = await p.evaluate(() => LL.days.map((d) => ({ date: d.date, pct: d.pct, ran: d.ran, frac: d.frac, n: LL.noticed(d) })));
  const H = await p.evaluate(() => Object.fromEntries(LL.lifts.map((l) => [l.name, [l.id, l.vertical]])));
  const all = Object.values(H).reduce((a, x) => a + x[1], 0);
  let bad = [], kinds = {};
  D.forEach((d, i) => {
    const k = d.n; if (!k) return; kinds[k.kind] = (kinds[k.kind] || 0) + 1;
    const past = D.slice(0, i), T = k.t, no = (why) => bad.push([d.date, why, T]);
    const named = Object.keys(H).filter((x) => T.includes(x)).map((x) => H[x][0]), mean = (a) => a.reduce((s, x) => s + x.pct, 0) / a.length;
    if (/because|wind|snow|storm|should|broken|gap|missed/i.test(T)) no('gives a reason');
    if (k.kind === 'high' && !(past.every((x) => x.pct < d.pct))) no('not the highest');
    if (k.kind === 'first' && !named.every((id) => d.frac[id] > 0 && past.every((x) => !(x.frac[id] > 0)))) no('not a first');
    if (k.kind === 'all' && !(d.ran === 9 && past.every((x) => x.ran < 9))) no('not the first full day');
    if (k.kind === 'mile' && !T.startsWith(i + 1 + ' ')) no('wrong count');
    if (k.kind === 'twin') { const x = past.filter((x) => T.includes(day(x.date)) && T.includes(x.pct.toFixed(1) + '%')).at(-1); if (!x || x.ran !== d.ran || Math.abs(x.pct - d.pct) < 20) no('no such day'); }
    if (k.kind === 'every' && !named.every((id) => D.slice(0, i + 1).every((x) => x.frac[id] > 0))) no('not every day');
    if (k.kind === 'move' && !(T.includes(mean(past).toFixed(1)) && T.includes(mean(D.slice(0, i + 1)).toFixed(1)))) no('wrong averages');
    if (k.kind === 'gap') {
      const off = Object.values(H).filter(([id]) => !(d.frac[id] > 0)), w = off.reduce((a, x) => a + x[1], 0) / all;
      if (named.sort().join() !== off.map((x) => x[0]).sort().join()) no('wrong lifts');
      if (!Object.values(H).every(([id]) => !(d.frac[id] > 0) || d.frac[id] >= 0.9)) no('not nearly all day');
      if (/almost a third/.test(T) && !(w > 0.313 && w < 1 / 3)) no('not almost a third');
      if (/opened/.test(T) && !off.every(([id]) => D.slice(0, i + 1).every((x) => !(x.frac[id] > 0)))) no('had opened');
      const m = /(\d+)% of the possible/.exec(T); if (m && Math.round(w * 100) !== +m[1]) no('wrong share');
    }
  });
  ok(`${sc}: ${D.length} days, every observation true from that day and earlier ones only`, !bad.length, bad.slice(0, 4));
  ok(`${sc}: most kinds are rare. ${JSON.stringify(kinds)} on ${D.length} days`, Object.values(kinds).reduce((a, x) => a + x, 0) <= Math.max(1, D.length * 0.85), kinds);
  /* cut the record at each day: what it said then must still be what it says now, but for the tense */
  const drift = await p.evaluate(() => {
    const full = LL.rec, out = [], now = Object.fromEntries(LL.days.map((d) => [d.date, LL.noticed(d)]));
    const N = full.days.length, step = Math.max(1, Math.floor(N / 40));
    for (let i = 0; i < N; i += step) {
      const days = full.days.slice(0, i + 1);
      LL.use({ ...full, days, season: days.reduce((a, d) => a + d.pct, 0) / days.length });
      const then = LL.noticed(LL.latest), later = now[LL.latest.date], n = (x) => x && x.t.replace(/has opened this season|had opened yet|hasn’t opened this season|hadn’t opened yet/, '*');
      if (n(then) !== n(later) && !(then?.kind === 'gap' && later?.kind !== 'gap')) out.push([LL.latest.date, then, later]);
    }
    LL.use(full);
    return out;
  });
  ok(`${sc}: hindsight never changes what a day said`, !drift.length, drift.slice(0, 3));
  /* the season sentence */
  const s = await p.evaluate(() => ({ t: document.querySelector('#sum').textContent, a: LL.season, d: LL.days.map((x) => x.pct), trio: document.querySelector('#trio').textContent, day: LL.day().pct, ran: LL.day().ran }));
  const f = (x) => +x.toFixed(1), up = s.d.filter((x) => f(x) > f(s.a)).length, dn = s.d.filter((x) => f(x) < f(s.a)).length, num = (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n] || String(n);
  ok(`${sc}: the season sentence counts right`, s.d.length === 1 ? s.t.startsWith('One day') : s.t.startsWith(`${num(up)} ${up === 1 ? 'day' : 'days'} scored above the season average. ${num(dn)} scored below it.`) && s.t.includes('matched it') === up + dn < s.d.length, s.t);
  ok(`${sc}: three measures, each its own number`, s.trio.includes(s.a.toFixed(1)) && s.trio.includes(s.day.toFixed(1)) && s.trio.includes(`${s.ran} of 9`), s.trio);
  await p.context().close();
}
W.set('real');
{ /* two days side by side: every pair in the ledger */
  const p = await open('#2026-12-24-score');
  const r = await p.evaluate(() => {
    let bad = [], n = 0;
    for (const a of LL.days) for (const c of LL.days) if (a !== c) {
      n++;
      const v = LL.versus(a, c), A = LL.lifts.filter((l) => a.frac[l.id] > 0).map((l) => l.id), C = LL.lifts.filter((l) => c.frac[l.id] > 0).map((l) => l.id), both = A.filter((x) => C.includes(x));
      if (/Same number/.test(v.head) !== (A.length === C.length && Math.abs(a.pct - c.pct) >= 5)) bad.push([a.date, c.date, v]);
      const hi = a.pct > c.pct ? a : c, lo = hi === a ? c : a;
      if (/open longer/.test(v.why) && !both.every((id) => hi.frac[id] > lo.frac[id])) bad.push([a.date, c.date, v]);
      if (/same/.test(v.why) && A.join() !== C.join()) bad.push([a.date, c.date, v]);
    }
    return { bad, n, x: LL.versus(LL.byDate['2026-12-24'], LL.byDate['2026-12-25']) };
  });
  ok(`${r.n} pairs of days: no claim about time open or sameness that the record doesn't carry`, !r.bad.length, r.bad.slice(0, 3));
  console.log('      ', r.x.head, r.x.why);
  await p.evaluate(() => LL.compare());
  const m = await p.evaluate(() => ({ vs: getComputedStyle(document.querySelector('.vs')).strokeDasharray, ga: getComputedStyle(document.querySelector('.ga')).strokeDasharray, day: LL.day().date, h: location.hash }));
  ok('the other day is a solid mark, the season average is the dashed one', m.vs === 'none' && m.ga !== 'none', m);
  await p.click('#vsx');
  ok('stop comparing leaves the day where it was', await p.evaluate(() => LL.day().date === '2026-12-24' && !LL.s.vs && LL.s.view === 'score'), await p.evaluate(() => [LL.day().date, LL.s.vs, LL.s.view]));
  await p.click('#res');
  ok('and back to the same day on the mountain', await p.evaluate(() => LL.day().date === '2026-12-24' && LL.s.view === 'mountain'));
  await p.context().close();
}
for (const [w, h] of [[1440, 900], [390, 844]]) { /* words, units and numbers through the whole change, frame by frame */
  const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage();
  await p.route(/plausible|elfsight/, (r) => r.abort());
  await p.goto(W.url + '#2026-12-24'); await p.waitForFunction(() => window.LL?.s.load === 'ready');
  const r = await p.evaluate(async () => {
    const bad = [], seen = new Set(), real = LL.p(LL.day().pct); let n = 0;
    const look = () => {
      const on = [...document.querySelectorAll('[data-stage]')].findIndex((x) => x.getAttribute('aria-pressed') === 'true') + 1, tag = LL.tags.outback, b = tag.children[0].textContent, vis = tag.style.visibility !== 'hidden', L = LL.L.outback, d = LL.day();
      const want = { 1: innerWidth < 600 ? '1780' : '1,780', 2: LL.pct0(d.frac.outback) + '%', 3: LL.p(d.pts.outback) }[on];
      const words = innerWidth < 600 ? document.querySelector('#how1').textContent : document.querySelector(`[data-stage="${on}"] span`).textContent;
      const has = { 1: /in feet/, 2: /share of its own day/, 3: /points/ }[on];
      n++; seen.add(on);
      if (vis && b && b !== want) bad.push([on, b, want]);
      if (!has.test(words)) bad.push([on, words]);
      const tot = [...document.querySelectorAll('#tot .gn')].map((e) => e.textContent.replace('%', ''))[0];
      if (tot && tot !== real) bad.push(['total', tot]);
    };
    const run = async (f, ms) => { f(); const t = performance.now(); while (performance.now() - t < ms) { await new Promise((r) => requestAnimationFrame(r)); look(); } };
    await run(() => LL.openScore(), 2600); await run(() => LL.setStage(1), 700); await run(() => LL.setStage(2), 700); await run(() => LL.setStage(3), 1000); await run(() => LL.setStage(1), 200); await run(() => LL.setStage(3), 1500);
    return { bad: bad.slice(0, 5), nb: bad.length, n, seen: [...seen].sort().join() };
  });
  ok(`${w}px: ${r.n} frames of the change, words, units and numbers always the same step, total never a made up one`, !r.nb && r.seen === '1,2,3', r);
  await c.close();
}
{ /* comments: nine at a time */
  const p = await open('#2026-12-24');
  await p.evaluate(() => { LL.loadGroup(); }); await p.waitForFunction(() => !document.querySelector('#group').hidden);
  await p.evaluate(() => { document.querySelector('#gmore').open = true; });
  const q = () => p.evaluate(() => [document.querySelectorAll('.said9 blockquote').length, document.querySelector('.nx9').hidden, document.querySelector('#gmore summary').textContent, document.querySelector('.nx9').textContent]);
  let s = await q(); ok('a loud day opens nine more, not forty one', s[0] === 9 && !s[1] && /41 more/.test(s[2]), s);
  for (let i = 0; i < 6 && !(await q())[1]; i++) await p.click('.nx9');
  s = await q(); ok('and every one of the 41 is reachable', s[0] === 41 && s[1], s);
  await p.context().close();
}
{ /* the observation steps aside under a moving hand, and comes back even when the hand returns to the same day */
  const p = await open('#2026-12-24'), note = () => p.evaluate(() => document.querySelector('#note').textContent), was = await note();
  const h = await p.evaluate(() => { const c = document.querySelector('#tl').getBoundingClientRect(), n = LL.days.length, i = LL.day().i; const g = document.querySelector('#tl .chair, #chair, #tl g[transform]')?.getBoundingClientRect(); return { y: c.top + c.height * 0.6, a: LL.chairX?.(i), g: g && g.x + g.width / 2 }; });
  const box = await p.evaluate(() => { for (let x = 60; x < innerWidth; x += 4) { const b = document.querySelector('#tl').getBoundingClientRect(); window.__probe = b.top + b.height * 0.7; } return window.__probe; });
  const x = h.a ?? h.g;
  await p.mouse.move(x, box); await p.mouse.down(); await p.waitForTimeout(150);
  const d0 = await p.evaluate(() => LL.day().date), n0 = await p.evaluate(() => LL.noticed(LL.day())?.t || '');
  await p.mouse.move(x + 160, box, { steps: 5 }); await p.waitForTimeout(100);
  const mid = await note();
  await p.mouse.move(x, box, { steps: 5 }); await p.waitForTimeout(100); await p.mouse.up(); await p.waitForTimeout(900);
  const back = await note(), want = await p.evaluate(() => LL.noticed(LL.day())?.t || '');
  ok('the observation steps aside during a drag and returns after it', mid === '' && back === want, { was, d0, n0, mid, back, want });
  await p.context().close();
}
{ /* numbers under the lines never touch, at any step */
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), p = await c.newPage(), bad = [];
  await c.route(/plausible|elfsight/, (r) => r.abort()); await p.clock.setFixedTime(new Date(W.now));
  for (const [w, h] of [[320, 640], [360, 740], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1366, 768], [1440, 900]]) {
    await p.setViewportSize({ width: w, height: h }); await p.goto('about:blank'); await p.goto(W.url + '#2026-12-24-score'); await p.waitForTimeout(500);
    for (const n of [1, 2, 3]) {
      await p.evaluate((n) => LL.setStage(n), n); await p.waitForTimeout(120);
      const r = await p.evaluate(() => { const a = [...document.querySelectorAll('.tag.sta b')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }).sort((x, y) => x.left - y.left); return Math.min(...a.slice(1).map((x, i) => x.left - a[i].right)); });
      if (!(r >= 2.5)) bad.push([w, n, +r.toFixed(1)]);
    }
  }
  ok('numbers under the lines never touch, nine sizes, three steps', !bad.length, bad);
  await c.close();
}
const e = t.end('story checks'); await b.close(); W.close(); process.exit(e);
