// The same journeys in Firefox and in WebKit, over WebDriver, with real input events. Usage: node tests/wd.mjs firefox|webkit
// FIREFOX, GECKODRIVER, WEBKITDRIVER and MINIBROWSER name the programs. WebKit here is WebKitGTK on Linux: Safari's engine, not Safari.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { world } from './world.mjs';
const which = process.argv[2],
  E = process.env,
  port = 4500 + (which === 'webkit' ? 1 : 0),
  P =
    which === 'firefox'
      ? spawn(E.GECKODRIVER || 'geckodriver', ['--port', port], { stdio: 'ignore' })
      : spawn(E.WEBKITDRIVER || 'WebKitWebDriver', ['--port=' + port], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const S = await world();
S.clock = 1;
const U = S.url,
  W = `http://127.0.0.1:${port}`;
let sid;
const rq = async (m, p, b) => {
  const r = await fetch(W + p, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }),
    j = await r.json();
  if (j.value?.error) throw Error(p + ' ' + j.value.error + ' ' + j.value.message?.slice(0, 300));
  return j.value;
};
const caps =
  which === 'firefox'
    ? { 'moz:firefoxOptions': { binary: E.FIREFOX || 'firefox', args: ['-headless'] } }
    : {
        'webkitgtk:browserOptions': {
          binary: E.MINIBROWSER || '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',
          args: ['--automation'],
        },
      };
let bad = 0,
  n = 0;
const ok = (k, c, d = '') => {
    n++;
    console.log((c ? 'ok    ' : 'FAIL  ') + k + (c ? '' : ' ' + JSON.stringify(d)));
    if (!c) bad++;
  },
  wait = (t) => new Promise((r) => setTimeout(r, t));
try {
  const ss = await rq('POST', '/session', { capabilities: { alwaysMatch: caps } });
  sid = ss.sessionId;
  console.log(ss.capabilities.browserName, ss.capabilities.browserVersion);
  const B = '/session/' + sid,
    js = (f, ...a) => rq('POST', B + '/execute/sync', { script: `return (${f}).apply(null,arguments)`, args: a }),
    go = async (u) => {
      await rq('POST', B + '/url', { url: u });
      await wait(900);
      await js(() => scrollY < 2 && window.LL?.toMountain?.(true)); /* the opening sits above the mountain since step 11 */
      await wait(200);
    },
    shot = async (f) => E.OUT && fs.writeFileSync(`${E.OUT}/${which}-${f}.png`, Buffer.from(await rq('GET', B + '/screenshot'), 'base64'));
  /* the opening, halfway, and the mountain: the same places in every engine */
  await go(U);
  if (await js(() => !!LL.O)) {
    const R = [];
    for (const q of [0, 0.25, 0.5, 0.75, 1, 0]) {
      await js((q) => scrollTo({ top: LL.O.y0 + LL.O.lead * q, behavior: 'instant' }), q);
      await wait(350);
      await shot('scroll-' + R.length);
      R.push(await js(() => { const g = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }, o = (s) => +(+getComputedStyle(document.querySelector(s)).opacity).toFixed(2); return { n1: g('#n1'), l1: g('#l1'), n2: g('#n2'), h1: o('.intro h1'), names: o('#labels'), key: o('.key'), r: LL.V.r, native: document.documentElement.classList.contains('sda') }; }));
    }
    console.log('scroll timeline run by the ' + (R[0].native ? 'browser' : 'page'));
    ok('opening: question showing, names and statuses not', R[0].h1 === 1 && R[0].names === 0 && R[0].key === 0 && R[0].r === 0, R[0]);
    ok('mountain: names and statuses showing, small numbers in a row', R[4].h1 === 0 && R[4].names === 1 && R[4].key === 1 && R[4].r === 1 && R[4].n1[2] < R[0].n1[2] / 2 && Math.abs(R[4].n1[1] - R[4].n2[1]) < 3 && R[4].l1[0] > R[4].n1[0] + R[4].n1[2], R[4]);
    ok('back up: the same opening', JSON.stringify(R[5]) === JSON.stringify(R[0]), [R[0], R[5]]);
    await go(U);
  }
  const act = (...a) =>
      rq('POST', B + '/actions', { actions: [{ type: 'pointer', id: 'm', parameters: { pointerType: 'mouse' }, actions: a }] }),
    mv = (x, y, d = 0) => ({ type: 'pointerMove', x: Math.round(x), y: Math.round(y), duration: d, origin: 'viewport' }),
    dn = { type: 'pointerDown', button: 0 },
    up = { type: 'pointerUp', button: 0 },
    key = (k) =>
      rq('POST', B + '/actions', {
        actions: [
          {
            type: 'key',
            id: 'k',
            actions: [
              { type: 'keyDown', value: k },
              { type: 'keyUp', value: k },
            ],
          },
        ],
      }),
    click = async (q) => {
      const r = await js((q) => {
        const e = document.querySelector(q);
        e.scrollIntoView({ block: 'nearest' });
        const r = e.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      }, q);
      await act(mv(...r), dn, up);
    };
  const st = () =>
    js(() => ({
      day: LL.day().date,
      sel: LL.s.day,
      lift: LL.s.lift,
      view: LL.s.view,
      p: LL.V.p,
      h: location.hash,
      dn: document.querySelector('#dn').textContent,
      sc: LL.day().pct.toFixed(1),
      sn: document.querySelector('#sn').textContent,
      len: history.length,
    }));
  const chair = () =>
    js(() => {
      const m = /\(([-\d.]+)/.exec(LL.T.chair.getAttribute('transform')),
        b = document.querySelector('#tl').getBoundingClientRect();
      return { x: b.left + +m[1], y: b.top + 22, cx: +m[1], col: LL.T.pl + (LL.day().i - LL.T.i0 + 0.5) * LL.T.p };
    });
  await rq('POST', B + '/window/rect', { width: 1440, height: 985 });
  await go(U);
  await wait(1500);
  await js(() => {
    window.__e = [];
    addEventListener('error', (e) => __e.push(e.message));
  });
  console.log('window', await js(() => innerWidth + 'x' + innerHeight));
  let s = await st();
  ok('loads with the published numbers', s.dn === '32.9%' && s.sn === '37.4%', s);
  ok('pictures load', await js(() => [...document.querySelectorAll('.scene picture img')].every((i) => i.complete && i.naturalWidth > 0)));
  ok(
    'fonts load',
    await js(() => document.fonts.check('900 20px "Ledger Sans"') || [...document.fonts].some((f) => f.status === 'loaded')),
  );
  await shot('home');
  let c = await chair();
  const steps = [];
  for (let i = 1; i <= 20; i++) steps.push(mv(c.x - i * 22, c.y, 16));
  await act(mv(c.x, c.y), dn, ...steps, up);
  await wait(700);
  s = await st();
  c = await chair();
  ok('drag the chair', s.sel && s.dn.startsWith(s.sc) && s.sn === '37.4%' && s.h === '#' + s.day, s);
  ok('chair lands on the day', Math.abs(c.cx - c.col) < 0.05, c);
  const d = s.day;
  await js(() => document.querySelector('#tl').focus());
  await key('\uE012');
  await wait(300);
  s = await st();
  ok('arrow key', s.day < d, s.day);
  await click('#res');
  await wait(3200);
  s = await st();
  ok('mountain becomes the math', s.p === 3 && s.h.endsWith('-score'), s);
  await shot('score');
  await click('#add');
  await wait(1300);
  ok('and back', (await st()).p === 0);
  await js(() => history.back());
  await wait(400);
  const v1 = (await st()).view;
  await wait(2600);
  ok('browser back', v1 === 'score', v1);
  await js(() => history.forward());
  await wait(1300);
  ok('browser forward', (await st()).view === 'mountain');
  await click('[data-pick="outback"]');
  await wait(600);
  s = await st();
  ok('follow a lift from the list', s.lift === 'outback', s);
  await shot('lift');
  await go('about:blank');
  await go(U + '#2026-12-24-replay');
  await wait(1200);
  ok('replay link waits', await js(() => !LL.s.playing && !document.querySelector('#rp').hidden));
  await click('#pp');
  await wait(3200); /* the software renderer here draws about 14 pictures a second */
  const v = await js(() => +document.querySelector('#rng').value);
  ok('replay plays', v > 580 && v < 660, v);
  await click('#pp');
  await shot('replay');
  await go('about:blank');
  await go(U + '#season');
  await wait(2200);
  ok('season levelled', await js(() => LL.s.level === 1 && scrollY > 500));
  await shot('season');
  await js(() => (LL.toMountain ? LL.toMountain(true) : scrollTo(0, 0)));
  await wait(300);
  await click('#dd');
  await wait(400);
  ok('calendar', await js(() => document.querySelector('#cal').open));
  await shot('calendar');
  await key('\uE00C');
  await go('about:blank');
  await go(U + '#2026-12-30-northwest');
  await wait(1000);
  s = await st();
  ok('unpublished link', s.sel === null && !s.h.includes('12-30'), s);
  await rq('POST', B + '/window/rect', { width: 500, height: 930 });
  S.set('sim180');
  await go('about:blank');
  await go(U);
  await wait(2500);
  ok(
    '180 days in a narrow window',
    await js(() => LL.T.win && document.documentElement.scrollWidth <= innerWidth),
    await js(() => [innerWidth, LL.T.win, document.documentElement.scrollWidth]),
  );
  await shot('narrow180');
  S.set('real');
  await rq('POST', B + '/window/rect', { width: 1440, height: 985 });
  await go('about:blank');
  await go(U + 'methodology/');
  await wait(1200);
  ok(
    'methodology page',
    await js(() => document.querySelectorAll('#worth tbody tr').length === 9 && document.documentElement.scrollWidth <= innerWidth),
  );
  await shot('math');
  await go('about:blank');
  await go(U + '#2026-12-24');
  await wait(900);
  await click('[data-pic]');
  await wait(4500);
  ok(
    'the picture is drawn',
    await js(() => document.querySelector('#pic img')?.naturalWidth === 1080),
    await js(() => document.querySelector('#pic').innerText),
  );
  await shot('picture');
  S.set('lostday');
  await go('about:blank');
  await js(() => 0);
  await go(U);
  await wait(4500);
  console.log(
    '      ',
    await js(() => [LL.src.state, document.querySelector('#sn').textContent, document.querySelector('#fresh').innerText].join(' | ')),
  );
  ok('one day missing: never a partial total', await js(() => LL.src.state === 'old' || LL.season === null));
  S.set('real');
  /* step 10: the mountain can't be scrolled inside its frame, and the replay says what it shows */
  if (E.RELEASE_DIR) {
    await go(U + '/#2026-12-24-replay');
    const f = await js(async function () {
      const sc = document.querySelector('.scene');
      sc.scrollTop = 400;
      document.querySelector('#fg').scrollIntoView({ block: 'end' });
      await new Promise((r) => setTimeout(r, 300));
      const top = sc.scrollTop;
      scrollTo(0, 0);
      document.querySelector('[data-at="660"]').click();
      await new Promise((r) => setTimeout(r, 1200));
      const a = document.querySelector('#say').textContent;
      document.querySelector('[data-at="555"]').click();
      await new Promise((r) => setTimeout(r, 1200));
      return { top, a, b: document.querySelector('#say').textContent, now: LL.now.words };
    });
    ok('the mountain stays put in its frame', f.top === 0, f);
    ok('replay at 11:00 AM says 11:00 AM', /11:00 AM.*On hold: .*Outback.*Skyliner.*Sunrise/i.test(f.a), f);
    ok('and back at 9:15 AM says 9:15 AM', /9:15 AM/.test(f.b) && !/11:00/.test(f.b) && f.b.includes(f.now), f);
  }
  console.log(`${n - bad} of ${n} passed in ${which}`);
} catch (e) {
  bad++;
  console.log('STOPPED', e.message);
}
if (sid) await rq('DELETE', '/session/' + sid).catch(() => {});
P.kill();
S.close();
process.exit(bad ? 1 : 0);
