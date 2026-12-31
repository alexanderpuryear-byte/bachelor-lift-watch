// Operates the release like a person would: mouse, keyboard, touch, links, history, interruptions. Chromium.
import { world, chromium, tally } from './world.mjs';
const t0 = tally(),
  ok = t0.ok,
  W = await world(),
  U = W.url,
  b = await chromium.launch();
const open = async (o = {}, h = '') => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o });
  await c.clock.setFixedTime(new Date(W.now));
  await c.route(/plausible|elfsight/, (r) => r.abort());
  const p = await c.newPage();
  p.on('pageerror', (e) => ok('page error', 0, e.stack.slice(0, 300)));
  await p.goto(U + h);
  await p.waitForTimeout(900);
  await p.evaluate(() => window.LL?.toMountain?.(true)); /* the opening sits above the mountain since step 11 */
  await p.waitForTimeout(150);
  return p;
};
const st = (p) =>
  p.evaluate(() => {
    const T = (s) => document.querySelector(s).textContent;
    return {
      day: LL.day().date,
      sel: LL.s.day,
      lift: LL.s.lift,
      view: LL.s.view,
      p: LL.V.p,
      tgt: LL.V.target,
      h: location.hash.slice(1),
      len: history.length,
      dn: T('#dn'),
      dd: T('#dd span'),
      sn: T('#sn'),
      d2: T('#d2'),
      y: scrollY,
      busy: LL.rideBusy(),
      sc: LL.day().pct.toFixed(1),
    };
  });
const same = (s) => s.dd.replace(/^\w+, /, '').startsWith(s.d2.replace(/^\w+, /, '').slice(0, 3)) && s.dn.startsWith(s.sc);
const chair = (p) =>
  p.evaluate(() => {
    const r = LL.T.sus.getBoundingClientRect(),
      m = /translate\(([-\d.]+)/.exec(LL.T.chair.getAttribute('transform')),
      b = document.querySelector('#tl').getBoundingClientRect(),
      y = /translate\(0 ([-\d.]+)/.exec(LL.T.sus.getAttribute('transform')),
      a = /rotate\(([-\d.]+)/.exec(LL.T.cab.getAttribute('transform'));
    return {
      x: b.left + +m[1],
      y: b.top + 22,
      cx: +m[1],
      cy: +y[1],
      ang: +a[1],
      tl: b.left,
      top: b.top,
      h: b.height,
      colx: LL.T.pl + (LL.day().i - LL.T.i0 + 0.5) * LL.T.p,
      cable: LL.T.cable.getAttribute('d'),
    };
  });
{
  // mouse
  const p = await open();
  let c = await chair(p),
    s0 = await st(p);
  await p.mouse.move(c.x, c.y);
  await p.mouse.down();
  let maxA = 0,
    lag = 0,
    mix = 0,
    sn = new Set();
  for (let i = 1; i <= 40; i++) {
    const x = c.x - i * 17;
    await p.mouse.move(x, c.y);
    await p.evaluate(() => new Promise(requestAnimationFrame));
    const q = await chair(p),
      s = await st(p);
    maxA = Math.max(maxA, Math.abs(q.ang));
    if (x > c.tl + 30) lag = Math.max(lag, Math.abs(q.x - x));
    if (!same(s)) mix++;
    sn.add(s.sn);
  }
  const mid = await st(p),
    mc = await chair(p);
  ok('drag: chair stays under the hand', lag <= 20, lag);
  ok('drag: score, date and section always agree', mix === 0, mix);
  ok('drag: season score never moves', sn.size === 1 && sn.has('37.4%'), [...sn]);
  ok('drag: no history entries on the way', mid.len === s0.len && mid.h === '', mid);
  ok('drag: slight tilt, never more than 9 degrees', maxA > 0.5 && maxA < 9, maxA);
  ok('drag: cable meets the grip', mc.cable.includes(mc.cy.toFixed(2)), mc);
  await p.mouse.up();
  await p.waitForTimeout(700);
  const e = await st(p),
    ec = await chair(p);
  ok('release: one history entry, link shows the day', e.len === s0.len + 1 && e.h === e.day, e);
  ok('release: chair exactly over the day', Math.abs(ec.cx - ec.colx) < 0.05 && ec.ang === 0, ec);
  ok('release: nothing keeps moving', !e.busy);
  ok('release: instruction gone', await p.evaluate(() => !document.querySelector('.hint')));
  await p.reload();
  await p.waitForTimeout(700);
  ok('return visit: no instruction', await p.evaluate(() => !document.querySelector('.hint')));
  ok('reload keeps the day', (await st(p)).day === e.day);
  await p.goBack();
  await p.waitForTimeout(300);
  ok('back returns to the latest day', (await st(p)).sel === null);
  await p.goForward();
  await p.waitForTimeout(300);
  ok('forward returns to the day', (await st(p)).day === e.day);
  // no overshoot while settling
  c = await chair(p);
  await p.mouse.move(c.x, c.y);
  await p.mouse.down();
  await p.mouse.move(c.x + 58, c.y, { steps: 4 });
  await p.mouse.up();
  const tr = await p.evaluate(
    () =>
      new Promise((r) => {
        const o = [],
          t0 = performance.now();
        (function f() {
          o.push(+/translate\(([-\d.]+)/.exec(LL.T.chair.getAttribute('transform'))[1]);
          performance.now() - t0 < 500 ? requestAnimationFrame(f) : r(o);
        })();
      }),
  );
  const end = tr.at(-1),
    sg = Math.sign(tr[0] - end);
  ok(
    'settling never passes the day',
    tr.every((x) => (x - end) * sg >= -0.05),
    tr.slice(0, 8),
  );
  // click anywhere and hover preview
  c = await chair(p);
  await p.mouse.move(c.tl + 200, c.top + 120);
  await p.waitForTimeout(60);
  const tip = await p.evaluate(() => [document.querySelector('#tip').hidden, document.querySelector('#tip').textContent]);
  ok('hover shows date and score', !tip[0] && /^\w{3}, Dec \d+ [\d.]+%$/.test(tip[1]), tip);
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForTimeout(30);
  let s = await st(p);
  ok('click picks that day at once', tip[1].includes(s.day.slice(-2).replace(/^0/, '')) && same(s), [tip, s]);
  // buttons and keyboard
  await p.click('[data-step="1"]');
  const s1 = await st(p);
  ok('next day', s1.day > s.day);
  await p.click('#latest');
  s = await st(p);
  ok('latest', s.sel === null);
  await p.focus('#tl');
  const l0 = (await st(p)).len;
  for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowLeft');
  s = await st(p);
  ok('arrow keys move one day each', s.day === '2026-12-23', s.day);
  ok('a run of arrow keys is one history entry', s.len <= l0 + 1, [l0, s.len]);
  await p.keyboard.press('Home');
  ok('home', (await st(p)).day === '2026-12-12');
  await p.keyboard.press('End');
  ok('end', (await st(p)).sel === null);
  // calendar
  await p.click('#dd');
  await p.waitForTimeout(300);
  ok('calendar opens on the chosen day', await p.evaluate(() => document.activeElement.dataset.day === '2026-12-29'));
  await p.keyboard.press('ArrowUp');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(100);
  ok('calendar picks by keyboard', (await st(p)).day === '2026-12-21', (await st(p)).day);
  await p.click('#dd');
  await p.keyboard.press('Escape');
  ok('escape closes it, focus returns', await p.evaluate(() => !document.querySelector('#cal').open && document.activeElement.id === 'dd'));
  ok('unpublished days are not buttons', await p.evaluate(() => !document.querySelector('[data-day="2026-12-30"]')));
  await p.context().close();
}
{
  // score: open, reverse, interrupt
  const p = await open({}, '#2026-12-22-skyliner');
  const before = await st(p);
  await p.click('#dn');
  const run = await p.evaluate(
    () =>
      new Promise((r) => {
        const o = [],
          t0 = performance.now();
        (function f() {
          o.push([performance.now() - t0, LL.V.p]);
          LL.V.p < 3 && performance.now() - t0 < 5000 ? requestAnimationFrame(f) : r(o);
        })();
      }),
  );
  ok(
    'score: lines stand within about a second',
    (() => {
      const t = run.find((x) => x[1] >= 1);
      return t && t[0] > 700 && t[0] < 1300;
    })(),
    run.find((x) => x[1] >= 1),
  );
  ok('score: finished in about two seconds', run.at(-1)[0] < 2700, run.at(-1));
  let s = await st(p);
  ok('score: link and lift kept', s.h === '2026-12-22-skyliner-score' && s.lift === 'skyliner', s.h);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(1200);
  s = await st(p);
  ok(
    'return: same day, same lift, back on the mountain',
    s.p === 0 && s.day === before.day && s.lift === 'skyliner' && s.view === 'mountain',
    s,
  );
  const pos = () => p.evaluate(() => LL.lifts.map((l) => LL.Ls[l.id].case.getAttribute('d')).join());
  const home = await pos();
  for (let i = 0; i < 15; i++) {
    await p.click('#res');
    await p.waitForTimeout((37 * i) % 160);
  }
  await p.waitForTimeout(3200);
  s = await st(p);
  ok('15 rapid clicks end in a whole state', s.p === s.tgt && (s.p === 3) === (s.view === 'score'), s);
  if (s.view === 'score') {
    await p.click('#add');
    await p.waitForTimeout(1200);
  }
  ok('lines land exactly where they started', home === (await pos()));
  await p.click('#res');
  await p.waitForTimeout(400);
  await p.evaluate(() => LL.step(-1));
  await p.waitForTimeout(100);
  s = await st(p);
  ok('date change in mid-flight: numbers agree', same(s) && s.view === 'score', s);
  await p.waitForTimeout(2600);
  ok('and it finishes', (await st(p)).p === 3);
  await p.click('#add');
  await p.waitForTimeout(250);
  await p.setViewportSize({ width: 900, height: 1200 });
  await p.waitForTimeout(400);
  s = await st(p);
  ok('resize in mid-flight lands', s.p === s.tgt, s);
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.waitForTimeout(300);
  await p.click('#res');
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    const r = window.requestAnimationFrame;
    window.__q = [];
    window.requestAnimationFrame = (f) => {
      __q.push(f);
      return 0;
    };
    setTimeout(() => {
      window.requestAnimationFrame = r;
      for (const f of __q) r(f);
    }, 1500);
  });
  await p.waitForTimeout(2200);
  await p.waitForTimeout(1500);
  ok('left for another tab in mid-flight, whole on return', (await st(p)).p === 3);
  for (const i of [1, 2, 3]) {
    await p.click(`[data-stage="${i}"]`);
    await p.waitForTimeout(1300);
    ok('step ' + i, (await st(p)).p === i, (await st(p)).p);
  }
  await p.click('#vsb');
  await p.waitForTimeout(100);
  ok('compare: dashes appear', await p.evaluate(() => LL.lifts.filter((l) => LL.Ls[l.id].vs.getAttribute('d')).length > 2));
  await p.context().close();
}
{
  // follow a lift, links, history
  const p = await open();
  await p.click('.tag >> nth=5');
  await p.waitForTimeout(200);
  let s = await st(p);
  ok('follow: tap a name', s.lift === 'skyliner' && s.h === 'skyliner', s);
  ok('follow: chart says what it shows', await p.evaluate(() => document.querySelector('#metric').textContent.startsWith('Skyliner.')));
  await p.focus('#tl');
  await p.keyboard.press('ArrowLeft');
  s = await st(p);
  ok('follow: lift kept while riding', s.lift === 'skyliner' && s.h === '2026-12-28-skyliner', s.h);
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.click('.season [data-share]');
  await p.waitForTimeout(100);
  const u = await p.evaluate(() => navigator.clipboard.readText());
  ok('copy link: exact address', u.endsWith('#2026-12-28-skyliner'), u);
  const q = await p.context().newPage();
  await q.goto(u);
  await q.waitForTimeout(700);
  const t = await st(q);
  ok('copied link restores day and lift', t.day === '2026-12-28' && t.lift === 'skyliner', t);
  await p.click('#add');
  ok('one step back to all nine', (await st(p)).lift === null);
  await p.goBack();
  await p.waitForTimeout(200);
  ok('back follows the lift again', (await st(p)).lift === 'skyliner');
  for (const [h, f] of [
    ['northwest-score', (s) => s.lift === 'northwest' && s.view === 'score' && s.p === 3],
    ['2026-12-24-replay', (s) => s.view === 'replay' && s.day === '2026-12-24'],
    ['season', (s) => s.y > 800],
    ['2026-12-25-replay', (s) => s.view === 'mountain' && s.day === '2026-12-25'],
  ]) {
    await p.goto('about:blank');
    await p.goto(U + '#' + h);
    await p.waitForTimeout(800);
    ok('link #' + h, f(await st(p)), await st(p));
  }
  await p.context().close();
}
{
  // replay
  const p = await open({}, '#2026-12-24-replay');
  const R = () =>
    p.evaluate(() => ({
      v: +document.querySelector('#rng').value,
      play: LL.s.playing,
      sn: document.querySelector('#sn').textContent,
      pp: document.querySelector('#pp').textContent,
      dn: document.querySelector('#dn').textContent,
    }));
  let r = await R();
  ok('replay: never starts itself', !r.play && r.v === 540, r);
  await p.waitForTimeout(500);
  ok('replay: still waiting', (await R()).v === 540);
  const t0 = Date.now();
  await p.click('#pp');
  await p.waitForTimeout(3000);
  r = await R();
  ok('replay: plays in proportion', r.v > 600 && r.v < 640, r);
  await p.click('#pp');
  const a = (await R()).v;
  await p.waitForTimeout(300);
  ok('replay: pause holds', (await R()).v === a);
  await p.focus('#rng');
  await p.keyboard.press('ArrowRight');
  r = await R();
  ok('replay: arrow keys go check to check', await p.evaluate((v) => LL.replay['2026-12-24'].t.includes(v), r.v), r);
  await p.click('#nx');
  await p.click('#rs');
  ok('replay: restart', (await R()).v === 540);
  await p.click('#pp');
  const t1 = Date.now();
  await p.waitForFunction(() => document.querySelector('#pp').textContent === 'Play again', null, { timeout: 25000 });
  const d = (Date.now() - t1) / 1000;
  ok('replay: 12 to 20 seconds', d > 12 && d < 20, d);
  ok('replay: score never changed', (await R()).dn === '21.6%');
  await p.click('#rx');
  await p.waitForTimeout(200);
  ok('replay: exit keeps the day', (await st(p)).day === '2026-12-24' && (await st(p)).view === 'mountain');
  await p.evaluate(() => LL.go({ day: '2026-12-25' }));
  ok(
    'no-change day: says so, no button to press',
    await p.evaluate(() => {
      const b = document.querySelector('#rb');
      return b.disabled && b.textContent === 'The recorded status never changed';
    }),
  );
  await p.context().close();
}
{
  // touch
  const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }),
    k = await p.context().newCDPSession(p),
    t = (type, x, y) => k.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  let c = await chair(p);
  const top0 = await p.evaluate(() => scrollY);
  await t('touchStart', c.x, c.y + 4);
  for (let i = 1; i <= 20; i++) {
    await t('touchMove', c.x - i * 9, c.y + 4 + Math.sin(i) * 3);
    await p.waitForTimeout(12);
  }
  await t('touchEnd');
  await p.waitForTimeout(500);
  let s = await st(p);
  ok('touch: drag the chair', s.sel !== null && s.y === top0 && same(s), s);
  const kept = s.day;
  await t('touchStart', 200, c.top + 90);
  for (let i = 1; i <= 20; i++) {
    await t('touchMove', 200 + (i % 3), c.top + 90 - i * 16);
    await p.waitForTimeout(12);
  }
  await t('touchEnd');
  await p.waitForTimeout(700);
  s = await st(p);
  ok('touch: an upward swipe on the chart scrolls the page', s.y > top0 + 120, s.y);
  ok('touch: and leaves the day alone', s.day === kept, s.day);
  await p.evaluate((y) => scrollTo(0, y), top0);
  await p.waitForTimeout(100);
  c = await chair(p);
  await p.touchscreen.tap(c.tl + 60, c.top + 100);
  await p.waitForTimeout(100);
  s = await st(p);
  ok('touch: tap a day', s.day < '2026-12-17', s.day);
  await p.setViewportSize({ width: 844, height: 390 });
  await p.waitForTimeout(500);
  ok(
    'turned sideways: same day, whole page',
    (await st(p)).day === s.day && (await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)),
  );
  await p.context().close();
  W.set('sim180');
  const q = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, '');
  await q.tap('#dd');
  await q.waitForTimeout(300);
  await q.tap('[data-cm="0"]');
  await q.tap('[data-day="2026-12-14"]');
  await q.waitForTimeout(300);
  ok('180 days: any December day in three taps', (await st(q)).day === '2026-12-14');
  const kk = await q.context().newCDPSession(q),
    tt = (type, x, y) => kk.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  c = await chair(q);
  await tt('touchStart', c.x, c.y);
  for (let i = 1; i <= 15; i++) {
    await tt('touchMove', c.x + ((376 - c.x) * i) / 15, c.y);
    await q.waitForTimeout(12);
  }
  await q.waitForTimeout(1500);
  await tt('touchEnd');
  await q.waitForTimeout(400);
  s = await st(q);
  ok('180 days: holding at the edge rides on into later months', s.day > '2027-01-10', s.day);
  const o = await q.locator('#ov').boundingBox();
  await q.touchscreen.tap(o.x + o.width / 2, o.y + 15);
  await q.waitForTimeout(400);
  ok('180 days: the overview jumps', /^2027-0[23]/.test((await st(q)).day), (await st(q)).day);
  await q.context().close();
  W.set('real');
}
{
  // reduced motion, announcements, failures
  const p = await open({ reducedMotion: 'reduce' });
  await p.click('#res');
  await p.waitForTimeout(40);
  ok('reduced motion: the math is there at once', (await st(p)).p === 3);
  await p.keyboard.press('Escape');
  await p.focus('#tl');
  await p.keyboard.press('ArrowLeft');
  await p.waitForTimeout(40);
  const c = await chair(p);
  ok('reduced motion: chair is there at once, no swing', Math.abs(c.cx - c.colx) < 0.05 && c.ang === 0);
  await p.context().close();
  const q = await open();
  await q.evaluate(() => {
    window.__s = [];
    new MutationObserver(() => {
      const t = document.querySelector('#say').textContent;
      t && __s.push(t);
    }).observe(document.querySelector('#say'), { childList: true, characterData: true, subtree: true });
  });
  let k = await chair(q);
  await q.mouse.move(k.x, k.y);
  await q.mouse.down();
  for (let i = 0; i < 30; i++) await q.mouse.move(k.x - i * 20, k.y);
  await q.mouse.up();
  await q.waitForTimeout(1000);
  const said = await q.evaluate(() => __s);
  ok('screen reader: one announcement after a long drag', said.length === 1 && /Daily Lift Score/.test(said[0]), said);
  await q.context().close();
}
await b.close();
W.close();
process.exit(t0.end('interaction checks'));
