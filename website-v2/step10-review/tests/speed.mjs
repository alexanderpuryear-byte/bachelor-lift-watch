// Lab speed: first visit, second visit, five lengths of season, phone and desktop, medians of RUNS. Headless Chromium, emulated phone.
// GitHub Pages speaks HTTP/2, so set H2 to a folder holding any self-signed k.pem and c.pem. HTTP/1.1 reads far slower than the real site.
// Usage: H2=folder RELEASE_DIR=folder RUNS=3 SETS=real,sim60,sim90,sim120,sim180 [SUMMARY=1] node speed.mjs > file.json
import fs from 'node:fs';
import { X509Certificate, createHash } from 'node:crypto';
import { world, chromium, summaryFor } from '../../step8-review/tests/world.mjs';
const E = process.env,
  /* a certificate the browser distrusts also switches its cache off, so this one is trusted by its key */
  key = E.H2 && createHash('sha256').update(new X509Certificate(fs.readFileSync(E.H2 + '/c.pem')).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
const W = await world(), b = await chromium.launch({ args: key ? ['--ignore-certificate-errors-spki-list=' + key] : [] }), RUNS = +(E.RUNS || 3);
const med = (a) => a.filter((x) => x != null).sort((x, y) => x - y)[Math.floor(a.length / 2)];
const PR = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, cpu: 4, net: [1.6e6 / 8, 150] },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, cpu: 1, net: [10e6 / 8, 40] },
};
const out = [];
for (const set of (E.SETS || 'real,sim60,sim90,sim120,sim180').split(',')) for (const dev of (E.DEV || 'phone,desktop').split(',')) {
  const { cpu, net, ...o } = PR[dev], R = [];
  for (let i = 0; i < RUNS; i++) {
    W.set(set);
    W.summary = E.SUMMARY ? summaryFor(W).text : null;
    const c = await b.newContext({ ...o }), run = {};
    for (const visit of ['first', 'again']) {
      const p = await c.newPage(), s = await c.newCDPSession(p), url = {}, by = {};
      await s.send('Network.enable');
      await s.send('Network.setBlockedURLs', { urls: ['*plausible*', '*elfsight*'] }); /* page.route would switch the cache off */
      s.on('Network.responseReceived', (e) => { url[e.requestId] = e.response.url; });
      s.on('Network.loadingFinished', (e) => { by[e.requestId] = e.encodedDataLength; });
      await s.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: net[0], uploadThroughput: net[0] / 2, latency: net[1] });
      await s.send('Emulation.setCPUThrottlingRate', { rate: cpu });
      await p.addInitScript((now) => {
        const D = Date, a = D.parse(now), n = () => a + performance.now();
        window.Date = class extends D { constructor(...x) { if (x.length) super(...x); else super(n()); } static now() { return n(); } };
        Object.assign(window, { __l: 0, __c: 0, __b: 0 });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) __l = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) __c += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) __b += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
        const t = setInterval(() => {
          if (!window.__m && window.LL?.G && document.querySelector('#mid img')?.naturalWidth) window.__m = performance.now();
          if (window.__m && window.__r) clearInterval(t);
          if (!window.__r && /\d/.test(document.querySelector('#sn')?.textContent || '')) window.__r = performance.now();
        }, 10);
      }, W.now);
      await p.goto(W.url, { waitUntil: E.SUMMARY ? 'load' : 'networkidle' });
      await p.waitForTimeout(E.SUMMARY ? 4000 : 1500);
      const sum = (f) => Object.keys(by).filter((id) => f(url[id] || '')).reduce((a, id) => a + by[id], 0) / 1024;
      run[visit] = { kb: sum(() => true), record: sum((u) => /\/data\//.test(u)), requests: Object.values(by).filter((x) => x > 0).length, ...(await p.evaluate(() => ({ lcp: __l, cls: __c, mountain: window.__m, score: window.__r, blocking: __b }))) };
      if (visit === 'again' && i === 0) {
        /* real taps, measured the way a browser measures them */
        await p.evaluate(() => { window.__i = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) __i.push([Math.round(e.duration), Math.round(e.processingEnd - e.processingStart), e.target?.id || e.target?.className || e.name]); }).observe({ type: 'event', durationThreshold: 16 }); });
        for (const q of ['[data-step="-1"]', '[data-step="-1"]', '[data-step="1"]', '#add', '#res', '.tag', '#add', '#rb']) { await p.click(q, { timeout: 3000, force: true }).catch(() => {}); await p.waitForTimeout(q === '#add' ? 2600 : 700); }
        for (const q of ['#nx', '#nx', '#rs', '#rx']) { await p.click(q, { timeout: 2000 }).catch(() => {}); await p.waitForTimeout(400); }
        run.taps = await p.evaluate(() => __i);
      }
      await p.close();
    }
    R.push(run);
    await c.close();
  }
  const row = { set, dev };
  for (const v of ['first', 'again']) row[v] = Object.fromEntries(Object.keys(R[0][v]).map((k) => [k, +med(R.map((r) => r[v][k])).toFixed(k === 'cls' ? 4 : 0)]));
  row.slowestTaps = R[0].taps.filter((x, i, a) => a.findIndex((y) => y[2] === x[2]) === i).sort((x, y) => y[0] - x[0]).slice(0, 4); /* whole wait, our share, what was tapped */
  out.push(row);
  console.error(JSON.stringify(row));
}
console.log(JSON.stringify(out, null, 1));
await b.close(); W.close(); process.exit();
