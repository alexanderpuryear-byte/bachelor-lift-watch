// The opening and the scroll into the mountain. Chromium, emulated sizes. Not a phone.
import { world, chromium } from '../../step8-review/tests/world.mjs';
let n = 0, good = 0;
const ok = (t, v, d) => { n++; v ? good++ : 0; console.log(v ? 'ok   ' : 'FAIL ', t, v ? '' : JSON.stringify(d)); };
const b = await chromium.launch(), W = await world('real');
const SZ = (process.env.SIZES || '320x568 375x667 390x844 430x932 360x800 768x1024 844x390 1024x768 1366x650 1440x900 1920x1080').split(' ').map((s) => s.split('x').map(Number));
const open = async (w, h, hash = '', o = {}, w0 = W) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900, reducedMotion: 'no-preference', ...o }), p = await c.newPage();
  await c.route(/plausible|elfsight/, (r) => r.abort());
  /* FALLBACK=1 plays a browser without scroll timelines, such as Safari before 26 */
  if (process.env.FALLBACK) await p.addInitScript(() => { const f = CSS.supports.bind(CSS); CSS.supports = (...a) => (/timeline|range/.test(a[0]) ? false : f(...a)); });
  await p.clock.setFixedTime(new Date(w0.now));
  p.on('pageerror', (e) => ok('page error', 0, e.stack.slice(0, 300)));
  await p.goto(w0.url + hash);
  await p.waitForFunction(() => window.LL?.s.load === 'ready');
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    window.look = () => {
      const op = (e) => { let o = 1; for (; e && e !== document; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden' && o === 1) return 0; o *= +s.opacity; } return o; },
        r = (s) => { const e = document.querySelector(s); if (!e) return null; const q = document.createRange(); q.selectNodeContents(e); const a = (e.matches('svg,a') ? e : q).getBoundingClientRect(); const ink = /^#n/.test(s) ? a.height * 0.13 : /h1/.test(s) ? 4 : 0; return { s, x: a.left, y: a.top + ink, r: a.right, b: a.bottom - ink, o: +op(e).toFixed(3) }; },
        T = ['.intro h1', '#n1', '#l1', '#n2', '#l2', '.key ul', '.top .logo', '.top nav a'].map((s) => (s === '.top .logo' ? { ...document.querySelector(s).getBoundingClientRect().toJSON(), s, x: document.querySelector(s).getBoundingClientRect().left, r: document.querySelector(s).getBoundingClientRect().right, y: document.querySelector(s).getBoundingClientRect().top, b: document.querySelector(s).getBoundingClientRect().bottom, o: 1 } : r(s))).filter((t) => t && t.o > 0.12 && t.b > 0);
      const hit = [];
      T.forEach((a, i) => T.slice(i + 1).forEach((c) => { const x = Math.min(a.r, c.r) - Math.max(a.x, c.x), y = Math.min(a.b, c.b) - Math.max(a.y, c.y), g = 2; if (x > 2 && y > g) hit.push([a.s, c.s, Math.round(x), Math.round(y), a.o, c.o]); }));
      const S = document.querySelector('.scene').getBoundingClientRect();
      return { p: LL.O.p, r: LL.V.r, T, hit, summit: S.top + LL.G.summit, labels: op(document.querySelector('#labels')), larry: document.querySelector('#larry').checkVisibility() ? op(document.querySelector('#larry')) : 0, over: document.documentElement.scrollWidth - innerWidth, tie: document.querySelector('#lines').getBoundingClientRect().top - document.querySelector('#mid').getBoundingClientRect().top };
    };
    const frame = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
    /* wait until two looks agree, so a slow computer is not mistaken for a wrong page */
    window.to = async (q) => { scrollTo({ top: LL.O.y0 + LL.O.lead * q, behavior: 'instant' }); let a = '', l; for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 25)); await frame(); l = look(); const k = JSON.stringify(l); if (k === a && i > 2 && Math.abs(l.p - Math.min(1, q)) < 0.02) break; a = k; } return l; };
  });
  return p;
};
const strip = (l) => l.T.map((t) => [t.s, Math.round(t.x), Math.round(t.y), t.o].join()).join('|') + l.r.toFixed(2);
await Promise.all(SZ.map(async ([w, h]) => {
  const p = await open(w, h), z = `${w}x${h}`;
  const a = await p.evaluate(() => look()), T = Object.fromEntries(a.T.map((t) => [t.s, t]));
  ok(`${z} opening: question, two numbers and both labels on the first screen`, ['.intro h1', '#n1', '#l1', '#n2', '#l2'].every((s) => T[s]?.o === 1 && T[s].b < h && T[s].x >= 0 && T[s].r <= w), a.T);
  ok(`${z} opening: the summit shows, clear of the words`, a.summit > T['#l1'].b + 8 && a.summit < h * (h < 600 ? 0.86 : 0.7), [a.summit, T['#l1'].b, h]);
  ok(`${z} opening: no lift lines, lift names, statuses or report figure`, a.r === 0 && a.labels === 0 && !T['.key ul'] && a.larry === 0, a);
  ok(`${z} opening: nothing sideways, nothing on top of anything`, a.over <= 0 && !a.hit.length, [a.over, a.hit]);
  const down = [], up = [], bad = [], ties = new Set();
  for (let i = 0; i <= 20; i++) { const l = await p.evaluate((q) => to(q), i / 20); down.push(l); ties.add(l.tie.toFixed(1)); if (l.hit.length) bad.push([i / 20, l.hit]); }
  for (let i = 20; i >= 0; i--) up[i] = await p.evaluate((q) => to(q), i / 20);
  ok(`${z} scroll: no words on words at any of 21 stops`, !bad.length, bad.slice(0, 4));
  const df = down.map((d, i) => strip(d) !== strip(up[i]) && [i, strip(d), strip(up[i])]).filter(Boolean);
  ok(`${z} scroll: the way back up is the same as the way down`, !df.length, df.slice(0, 2));
  ok(`${z} scroll: both numbers readable at every stop`, down.every((d) => ['#n1', '#n2', '#l1', '#l2'].every((s) => d.T.some((t) => t.s === s && t.o === 1 && t.x >= 0 && t.r <= w))), down.map((d) => d.T.length));
  ok(`${z} scroll: lift lines stay on the painting`, ties.size === 1, [...ties]);
  const e = down[20];
  ok(`${z} mountain: lines, names, statuses and the small numbers are all there`, e.r === 1 && e.labels === 1 && ['#n1', '#n2', '#l1', '#l2', '.key ul'].every((s) => e.T.some((t) => t.s === s && t.o === 1 && t.y >= 0)), e);
  /* the wheel thrown about */
  for (const q of [1, 0, 0.7, 0.1, 1.4, 0.3, 0.9, 0.05, 1]) await p.evaluate((q) => scrollTo({ top: LL.atMountain() * q, behavior: 'instant' }), q);
  await p.waitForTimeout(80);
  ok(`${z} scroll: thrown about, it still lands right`, strip(await p.evaluate(() => look())) === strip(e));
  await p.context().close();
}));
/* JOURNEYS=0 runs the sizes alone, so the rest can run beside them */
const J = [];
if (process.env.JOURNEYS !== '0') {
J.push((async () => {
  const p = await open(390, 844);
  await p.waitForTimeout(6500);
  const r = await p.evaluate(() => ({ run: document.getAnimations().filter((a) => !a.timeline?.source && a.playState === 'running').map((a) => a.animationName), one: document.querySelectorAll('h1').length, h: document.querySelector('h1').innerText.replace(/\s+/g, ' ').trim(), hid: ['.ropeway', '.act1 svg', '.dv'].every((s) => document.querySelector(s).closest('[aria-hidden=true]')), foc: [...document.querySelectorAll('.ropeway *')].filter((e) => e.tabIndex >= 0).length }));
  ok('after the ride the page is still: nothing keeps moving', !r.run.length, r.run);
  ok('one h1, with the exact question', r.one === 1 && r.h === 'How often did the lifts actually run?', r);
  ok('the ride and the underline are hidden from screen readers and cannot be focused', r.hid && !r.foc, r);
  const G = [];
  for (const q of [0, 0.15, 0.3, 0.45]) { await p.evaluate((q) => to(q), q); await p.waitForTimeout(2600);
    G.push(await p.evaluate(() => { const g = document.querySelector('.grip').getBoundingClientRect(), P = document.querySelector('.ropeway path'), m = P.getScreenCTM(), a = P.getPointAtLength(0).matrixTransform(m), z = P.getPointAtLength(P.getTotalLength()).matrixTransform(m), x = g.left + g.width / 2; return +(g.top + g.height / 2 - (a.y + ((z.y - a.y) * (x - a.x)) / (z.x - a.x))).toFixed(1); })); }
  ok('the chair stays on its cable', G.every((v) => Math.abs(v) < 3), G);
  await p.context().close();
})());
J.push((async () => {
  const p = await open(1440, 900);
  const seq = [];
  for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => [document.activeElement.id || document.activeElement.textContent.trim().slice(0, 24) || document.activeElement.getAttribute('aria-label'), document.activeElement.checkVisibility({ opacityProperty: true, visibilityProperty: true }), scrollY])); if (seq.at(-1)[0] === 'down') break; }
  ok('keyboard: the arrow is reached, and nothing invisible before it', seq.at(-1)[0] === 'down' && seq.every((s) => s[1] || s[0] === 'Skip to the ledger'), seq);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1100);
  let s = await p.evaluate(() => [Math.abs(scrollY - LL.atMountain()) < 2, document.activeElement.id]);
  ok('keyboard: it goes to the mountain and hands over the day', s[0] && s[1] === 'dd', s);
  await p.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); }); await p.waitForTimeout(150);
  await p.evaluate(() => document.querySelector('#labels button, #labels [tabindex]').focus({ preventScroll: true })); await p.waitForTimeout(600);
  ok('keyboard: focus on a lift brings the mountain with it', await p.evaluate(() => Math.abs(scrollY - LL.atMountain()) < 2 && LL.V.r === 1));
  await p.evaluate(() => scrollTo({ top: LL.atMountain() / 2, behavior: 'instant' })); await p.waitForTimeout(300);
  await p.reload(); await p.waitForFunction(() => window.LL?.s.load === 'ready'); await p.waitForTimeout(700);
  s = await p.evaluate(() => [scrollY / LL.atMountain(), LL.O.p]);
  ok('refresh halfway: same place, same state', Math.abs(s[0] - 0.5) < 0.04 && Math.abs(s[1] - 0.5) < 0.04, s);
  await p.click('.top [data-home]'); await p.waitForTimeout(1000);
  ok('the logo goes back to the sky', await p.evaluate(() => scrollY === 0));
  await p.context().close();
})());
for (const h of ['#2026-12-24', '#skyliner', '#2026-12-24-score', '#2026-12-24-replay', '#s-lifts']) J.push((async () => {
  const p = await open(390, 844, h); if (h === '#s-lifts') await p.waitForTimeout(1500); const s = await p.evaluate(() => [scrollY - LL.atMountain(), LL.V.r, LL.day().date]);
  ok(`link ${h}: opens past the sky`, (h === '#s-lifts' ? s[0] > 200 : Math.abs(s[0]) < 2) && s[1] === 1, s);
  if (h === '#2026-12-24') { await p.click('.day [data-step="1"]'); await p.waitForTimeout(700); await p.goBack(); await p.waitForTimeout(700); const t = await p.evaluate(() => [LL.day().date, scrollY - LL.atMountain()]); ok('back: same day, still at the mountain', t[0] === '2026-12-24' && Math.abs(t[1]) < 2, t); }
  await p.context().close();
})());
J.push((async () => {
  const p = await open(390, 844);
  await p.evaluate(() => to(0.5)); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500);
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500);
  const a = strip(await p.evaluate(() => to(1)));
  const q = await open(390, 844), c = strip(await q.evaluate(() => to(1)));
  ok('turned sideways and back: the same mountain', a === c, [a, c]);
  await p.context().close(); await q.context().close();
})());
J.push((async () => {
  const p = await open(390, 844, '', { reducedMotion: 'reduce' }), R = [];
  for (let i = 0; i <= 10; i++) R.push(await p.evaluate((q) => to(q), i / 10));
  ok('reduced motion: one state or the other, never between', R.every((l) => [0, 1].includes(l.r) && l.T.every((t) => [0, 1].includes(t.o))) && R[0].r === 0 && R[10].r === 1, R.map((l) => l.r));
  ok('reduced motion: no words on words', R.every((l) => !l.hit.length), R.map((l) => l.hit));
  ok('reduced motion: nothing runs', await p.evaluate(() => !document.getAnimations().some((a) => a.playState === 'running')));
  await p.context().close();
})());
/* the numbers at their extremes, written into the page and measured again */
for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) J.push((async () => {
  const p = await open(w, h);
  for (const [a, d] of [['0.0', '1'], ['0.0', '9'], ['100.0', '9'], ['100.0', '188']]) {
    await p.evaluate(([a, d]) => { document.querySelector('#n1').innerHTML = a + '<i>%</i>'; document.querySelector('#n2').textContent = d; LL.openGeo(LL.G); }, [a, d]); await p.waitForTimeout(80);
    const R = []; for (const q of [0, 0.25, 0.5, 0.75, 1]) R.push(await p.evaluate((q) => to(q), q));
    ok(`${w}x${h}: ${a}% beside ${d} days fits all the way down`, R.every((l) => !l.hit.length && l.over <= 0 && l.T.every((t) => t.x >= 0 && t.r <= w)), R.map((l) => [l.hit, l.T.filter((t) => t.r > w || t.x < 0)]));
  }
  await p.context().close();
})());
}
await Promise.all(J);
await b.close();
console.log(`${good} of ${n} opening and scroll checks passed`);
process.exit(good === n ? 0 : 1);
