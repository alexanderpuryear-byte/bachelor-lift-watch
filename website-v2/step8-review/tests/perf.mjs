// Load weight and how smoothly it moves, on the complete page with its real data files. Headless Chromium.
// The phone is emulated: a slowed processor and a slowed connection, not a phone.
import os from 'node:os';
import { world, chromium, summaryFor } from './world.mjs';
const W = await world(),
  b = await chromium.launch();
console.log('machine', os.cpus()[0].model, os.cpus().length, 'cores. Chromium', b.version());
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1],
  PR = {
    phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, cpu: 4, net: [1.6e6 / 8, 150] },
    desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, cpu: 1, net: [10e6 / 8, 40] },
  };
for (const set of (process.env.SETS || 'real,sim90,sim180').split(','))
  for (const k of (process.env.DEV || 'phone,desktop').split(',')) {
    const { cpu, net, ...o } = PR[k],
      R = [];
    for (let i = 0; i < 3; i++) {
      W.set(set);
      W.summary = process.env.SUMMARY ? summaryFor(W).text : null;
      const c = await b.newContext({ ...o, ignoreHTTPSErrors: true }),
        p = await c.newPage(),
        s = await c.newCDPSession(p),
        url = {},
        by = {};
      await p.route(/plausible|elfsight/, (r) => r.abort());
      await s.send('Network.enable');
      s.on('Network.responseReceived', (e) => {
        url[e.requestId] = e.response.url;
      });
      s.on('Network.loadingFinished', (e) => {
        by[e.requestId] = e.encodedDataLength;
      });
      await s.send('Network.emulateNetworkConditions', {
        offline: false,
        downloadThroughput: net[0],
        uploadThroughput: net[0] / 2,
        latency: net[1],
      });
      await s.send('Emulation.setCPUThrottlingRate', { rate: cpu });
      await p.addInitScript((now) => {
        const D = Date,
          a = D.parse(now),
          n = () => a + performance.now();
        window.Date = class extends D {
          constructor(...x) {
            if (x.length) super(...x);
            else super(n());
          }
          static now() {
            return n();
          }
        };
        window.__l = 0;
        window.__c = 0;
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) __l = e.startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) if (!e.hadRecentInput) __c += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
        const t = setInterval(() => {
          if (document.body?.classList.contains('drawn') && !window.__m) window.__m = performance.now();
          if (window.LL?.s?.load === 'ready') {
            window.__r = performance.now();
            clearInterval(t);
          }
        }, 10);
      }, W.now);
      await p.goto(W.url, { waitUntil: 'networkidle' });
      await p.waitForTimeout(500);
      const T = (f) =>
          Object.keys(by)
            .filter((id) => f(url[id] || ''))
            .reduce((a, id) => a + by[id], 0) / 1024,
        data = T((u) => /\/data\//.test(u)),
        all = T(() => true);
      R.push([all, data, Object.keys(by).length, ...(await p.evaluate(() => [__l, __c, window.__m, window.__r]))]);
      await c.close();
    }
    const m = (j) => med(R.map((r) => r[j]));
    console.log(
      `${k}, ${set === 'real' ? '18' : set.slice(3)} days: ${m(0).toFixed(0)} KB in ${R[0][2]} requests, of which the record is ${m(1).toFixed(0)} KB. Mountain drawn ${(m(5) / 1000).toFixed(2)} s, largest paint ${(m(3) / 1000).toFixed(2)} s, numbers in ${(m(6) / 1000).toFixed(2)} s, layout shift ${m(4).toFixed(3)}`,
    );
  }
if (process.env.LOAD) process.exit();
for (const [k, set] of [
  ['phone', ''],
  ['phone', 'sim180'],
  ['desktop', ''],
  ['desktop', 'sim180'],
]) {
  const { cpu, net, ...o } = PR[k],
    c = await b.newContext({ ...o, ignoreHTTPSErrors: true }),
    p = await c.newPage(),
    s = await c.newCDPSession(p);
  let req = 0;
  W.set(set || 'real');
  await p.route(/plausible|elfsight/, (r) => r.abort());
  await p.clock.setFixedTime(new Date(W.now));
  await p.goto(W.url);
  await p.waitForTimeout(2500);
  p.on('request', (r) => {
    if (!/quotes|apres|flat|trees/.test(r.url())) req++;
  });
  await s.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  await p.evaluate(() => {
    window.__long = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) __long.push(e.duration);
    }).observe({ entryTypes: ['longtask'] });
    window.rec = () => {
      window.__f = [];
      let l = performance.now();
      window.__on = 1;
      (function f() {
        const n = performance.now();
        __f.push(n - l);
        l = n;
        __on && requestAnimationFrame(f);
      })();
    };
    window.fin = () => {
      __on = 0;
      const a = __f.slice(2).sort((x, y) => x - y),
        r = {
          n: a.length,
          med: a[a.length >> 1],
          p95: a[Math.floor(a.length * 0.95)],
          max: a.at(-1),
          over: a.filter((x) => x > 34).length,
          long: __long.length,
          worst: Math.max(0, ...__long),
        };
      __long = [];
      return r;
    };
  });
  const say = (t, r, x = '') =>
    console.log(
      `${k}${set ? ' 180 days' : ' 18 days'} ${t}: frame median ${r.med.toFixed(1)} ms, 95% under ${r.p95.toFixed(1)}, worst ${r.max.toFixed(1)}, late ${r.over} of ${r.n}, long tasks ${r.long}${r.long ? ` (worst ${r.worst.toFixed(0)} ms)` : ''}${x}`,
    );
  /* script cost of one day change, chart, mountain, words and sections together */
  const cost = await p.evaluate(() => {
    const t = [];
    for (let r = 0; r < 2; r++)
      for (const d of LL.days.slice(-30)) {
        const a = performance.now();
        LL.go({ day: d.date }, 'none', { scrub: true });
        document.body.offsetHeight;
        t.push(performance.now() - a);
      }
    t.sort((x, y) => x - y);
    return [t[t.length >> 1], t.at(-1)];
  });
  console.log(
    `${k}${set ? ' 180 days' : ' 18 days'} one day change, script and layout: median ${cost[0].toFixed(1)} ms, worst ${cost[1].toFixed(1)}`,
  );
  const q = await p.evaluate(() => {
    const m = /\(([-\d.]+)/.exec(LL.T.chair.getAttribute('transform')),
      b = document.querySelector('#tl').getBoundingClientRect();
    return { x: b.left + +m[1], y: b.top + 22, l: b.left, w: b.width };
  });
  req = 0;
  await p.evaluate(() => rec());
  await p.mouse.move(q.x, q.y);
  await p.mouse.down();
  const t0 = Date.now();
  let i = 0;
  while (Date.now() - t0 < 4000) {
    i++;
    const u = (Math.sin((Date.now() - t0) / 330 - 1.6) + 1) / 2;
    await p.mouse.move(q.l + 20 + u * (q.w * 0.72 - 20), q.y);
  }
  await p.mouse.up();
  say('fast scrubbing, 4 s', await p.evaluate(() => fin()), `, network requests ${req}`);
  await p.waitForTimeout(800);
  if (!set) {
    const lat = await p.evaluate(async () => {
      const o = [];
      for (let i = 0; i < 8; i++) {
        const a = performance.now();
        document.querySelector(`[data-step="${i % 2 ? 1 : -1}"]`).click();
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
        o.push(performance.now() - a);
        await new Promise((r) => setTimeout(r, 120));
      }
      return o.sort((x, y) => x - y).at(-1);
    });
    console.log(`${k} tap to painted answer, worst of 8: ${lat.toFixed(0)} ms`);
    await p.evaluate(() => rec());
    for (let j = 0; j < 4; j++) {
      await p.evaluate(() => LL.go({ view: 'score' }));
      await p.waitForTimeout(2300);
      await p.evaluate(() => LL.go({ view: 'mountain' }));
      await p.waitForTimeout(1000);
    }
    say('mountain to math and back, 4 times', await p.evaluate(() => fin()));
    await p.evaluate(() => LL.go({ view: 'replay', day: '2026-12-24' }));
    await p.evaluate(() => {
      rec();
      document.querySelector('#pp').click();
    });
    await p.waitForTimeout(5000);
    say('replay, 5 s', await p.evaluate(() => fin()));
  }
  await c.close();
}
await b.close();
W.close();
