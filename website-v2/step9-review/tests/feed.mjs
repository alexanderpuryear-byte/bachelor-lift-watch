// The Instagram feed: asked for late, once, and replaced by a plain link whenever it cannot show. Chromium.
// REAL=1 also loads the real widget through this machine's proxy. Photos may be blocked by the network it runs on.
import { world, chromium, tally } from '../../step8-review/tests/world.mjs';
const t = tally(),
  ok = t.ok,
  b = await chromium.launch(),
  W = await world('real');
/* a stand-in for Elfsight's script: fills its own div, the way the real one does */
const FAKE = `window.__n=(window.__n||0)+1;setTimeout(()=>{const d=document.querySelector('[class^="elfsight-app-"]'),r=document.createElement('div');r.style.height='540px';r.attachShadow({mode:'open'}).innerHTML='<p>feed</p>';d.append(r)},300)`;
const open = async (how, o = {}) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }),
    p = await c.newPage();
  p.asks = [];
  await c.route(/plausible/, (r) => r.abort());
  await c.route(/elfsight/, (r) => {
    p.asks.push(r.request().url());
    return how === 'block'
      ? r.abort('blockedbyclient')
      : how === 'hang'
        ? null
        : how === 'silent'
          ? r.fulfill({ body: '', contentType: 'text/javascript' })
          : r.fulfill({ body: FAKE, contentType: 'text/javascript' });
  });
  if (how === 'hang' || how === 'silent') await c.clock.install({ time: new Date(W.now) });
  await p.goto(W.url);
  await p.waitForTimeout(900);
  p.c = c;
  p.st = () =>
    p.evaluate(() => ({
      c: document.querySelector('#feed').className,
      h: document.querySelector('#feed').offsetHeight,
      off: document.querySelector('#feed .wait').innerText,
      link: !!document.querySelector('#feed a.iglink'),
      cls: window.__cls,
    }));
  return p;
};
const near = (p) => p.evaluate(() => document.querySelector('#s-ig').scrollIntoView());
let p = await open('fake');
await p.evaluate(() => {
  window.__cls = 0;
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__cls += e.value))).observe({
    type: 'layout-shift',
    buffered: true,
  });
});
await p.evaluate(async () => {
  for (const d of LL.days) LL.go({ day: d.date });
  LL.go({ view: 'score' });
  LL.go({ view: 'mountain' });
});
await p.waitForTimeout(1500);
ok('nothing asked of Elfsight on the mountain', !p.asks.length, p.asks);
await p.evaluate(() => scrollTo(0, innerHeight));
await p.waitForTimeout(500);
ok('nor while reading the day', !p.asks.length, p.asks);
await near(p);
await p.waitForTimeout(1200);
let s = await p.st();
ok('asked once when the section is near, and shown', p.asks.length === 1 && s.c === 'ready', [p.asks, s]);
ok('no layout shift from it', s.cls < 0.01, s.cls);
for (let i = 0; i < 3; i++) {
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(150);
  await near(p);
}
ok('never asked twice', p.asks.length === 1);
await p.c.close();
for (const [how, name] of [
  ['block', 'blocked by the browser'],
  ['hang', 'never answers'],
  ['silent', 'loads but draws nothing'],
]) {
  p = await open(how);
  await near(p);
  await p.waitForTimeout(400);
  if (how !== 'block') await p.clock.fastForward(12500);
  await p.waitForTimeout(300);
  s = await p.st();
  ok(`${name}: a sentence and a link to the profile`, s.c === 'off' && s.link && /didn’t load/.test(s.off), s);
  await p.c.close();
}
p = await open('fake');
await p.c.setOffline(true);
await near(p);
await p.waitForTimeout(400);
s = await p.st();
ok('offline: the link, and nothing asked', s.c === 'off' && !p.asks.length, s);
await p.c.setOffline(false);
await p.waitForTimeout(1500);
s = await p.st();
ok('back online: the feed arrives by itself', s.c === 'ready' && p.asks.length === 1, s);
await p.c.close();
p = await open('fake', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
ok('phone: nothing asked on the mountain', !p.asks.length);
await near(p);
await p.waitForTimeout(1200);
ok(
  'phone: shown, no sideways scroll',
  (await p.st()).c === 'ready' && (await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)),
);
await p.c.close();
if (process.env.REAL) {
  const r = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1' } }),
    c = await r.newContext({ viewport: { width: 1440, height: 900 } }),
    q = await c.newPage(),
    by = {};
  q.on('requestfinished', async (x) => {
    const h = new URL(x.url()).host;
    if (/elfsight/.test(h)) by[h] = (by[h] || 0) + (await x.sizes().catch(() => ({ responseBodySize: 0 }))).responseBodySize;
  });
  await q.goto(W.url);
  await q.waitForTimeout(3000);
  ok('real widget: zero requests before scrolling', !Object.keys(by).length);
  await near(q);
  await q.waitForTimeout(9000);
  ok('real widget: ready', (await q.getAttribute('#feed', 'class')) === 'ready');
  console.log('       KB by host', JSON.stringify(Object.fromEntries(Object.entries(by).map(([k, v]) => [k, Math.round(v / 1024)]))));
  console.log('       cookies', (await c.cookies()).map((x) => `${x.name} (${x.domain}, SameSite ${x.sameSite})`).join(', '));
}
process.exit(t.end('Instagram checks'));
