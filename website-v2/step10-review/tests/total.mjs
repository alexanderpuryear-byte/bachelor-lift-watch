// Whole page weight: open, scroll to the end slowly. REAL=1 also lets the real Instagram widget load. H2=folder RELEASE_DIR=folder node total.mjs
import { world, chromium } from '../../step8-review/tests/world.mjs';
const W = await world('real'), b = await chromium.launch();
for (const [n, o] of [['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }], ['desktop', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }]])
  for (const real of process.env.REAL ? [0, 1] : [0]) {
    const c = await b.newContext({ ...o, ignoreHTTPSErrors: true }), p = await c.newPage(), s = await c.newCDPSession(p), u = {}, by = {};
    await s.send('Network.enable');
    await s.send('Network.setBlockedURLs', { urls: real ? ['*plausible*'] : ['*plausible*', '*elfsight*'] });
    s.on('Network.responseReceived', (e) => (u[e.requestId] = e.response.url));
    s.on('Network.loadingFinished', (e) => (by[e.requestId] = e.encodedDataLength));
    await p.addInitScript((now) => { const D = Date, a = D.parse(now), t = D.now(); window.Date = class extends D { constructor(...x) { if (x.length) super(...x); else super(a + D.now() - t); } static now() { return a + D.now() - t; } }; window.__b = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__b += Math.max(0, e.duration - 50)))).observe({ type: 'longtask' }); }, W.now);
    await p.goto(W.url, { waitUntil: 'load' });
    await p.waitForTimeout(1500);
    const b0 = await p.evaluate(() => __b);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
    await p.waitForTimeout(real ? 6000 : 1500);
    const sum = (f) => Math.round(Object.keys(by).filter((i) => f(u[i] || '')).reduce((a, i) => a + by[i], 0) / 1024), els = (x) => /elfsight/.test(x);
    console.log(`${n}: our whole page ${sum((x) => !els(x))} KB${real ? `, Instagram ${sum(els)} KB in ${Object.keys(by).filter((i) => els(u[i] || '')).length} requests, blocking while it loads ${Math.round((await p.evaluate(() => __b)) - b0)} ms` : ''}`);
    await c.close();
  }
process.exit();
