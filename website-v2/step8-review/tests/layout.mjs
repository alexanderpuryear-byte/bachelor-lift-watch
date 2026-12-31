// Fifteen screens, thirteen states: overflow, words on words, small targets, words off the screen. OUT=dir saves pictures.
import { world, chromium } from './world.mjs';
const W0 = await world(),
  b = await chromium.launch(),
  OUT = process.env.OUT;
let bad = 0,
  n = 0;
const SZ = (
    process.env.SIZES ||
    '320x568,360x740,375x667,390x664,390x844,430x932,667x375,720x450,768x1024,844x390,1024x768,1280x720,1366x768,1440x900,1920x1080'
  ).split(','),
  V = {
    home: '',
    past: '#2026-12-24',
    first: '#2026-12-21',
    score: '#2026-12-26-score',
    scorelift: '#2026-12-26-pine-marten-score',
    early: '#2026-12-17-outback',
    lift: '#2026-12-26-red-chair',
    replayend: '#2026-12-24-replay',
    replay: '#2026-12-24-replay',
    long: 'sim180:',
    longlift: 'sim180:#outback',
    day1: 'day1:',
    lost: 'lostday:',
    none: 'preseason:',
    down: 'down:',
    math: 'methodology/',
  };
for (const z of SZ) {
  const [w, h] = z.split('x').map(Number),
    c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 900, isMobile: w < 900 });
  for (const v in V) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(v)) continue;
    const p = await c.newPage();
    p.on('pageerror', (e) => {
      bad++;
      console.log(z, v, 'ERROR', e.message);
    });
    const m = /^(\w+):(.*)/.exec(V[v]);
    W0.set(m ? m[1] : 'real');
    await p.route(/plausible|elfsight/, (r) => r.abort());
    await p.addInitScript(() => {
      try {
        localStorage.clear();
      } catch {}
    });
    await p.clock.setFixedTime(new Date(W0.now));
    await p.goto(W0.url + (m ? m[2] : V[v]));
    await p.waitForFunction(() => !window.LL || LL.s.load !== 'loading', null, { timeout: v === 'math' ? 300 : 9000 }).catch(() => {});
    await p.waitForTimeout(500);
    await p.evaluate(() => window.LL?.toMountain?.(true)).catch(() => {});
    await p.waitForTimeout(150);
    if (v === 'replayend')
      await p.evaluate(() => {
        const r = document.querySelector('#rng');
        r.value = r.max;
        r.dispatchEvent(new Event('input', { bubbles: true }));
      });
    if (v === 'replay')
      await p.evaluate(() => {
        for (let i = 0; i < 4; i++) document.querySelector('#nx').click();
      });
    const r = await p.evaluate(() => {
      const vis = (e) => {
          const s = getComputedStyle(e);
          return e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && s.clipPath === 'none';
        },
        T = [],
        out = [];
      if (!document.querySelector('.scene')) {
        if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll ' + document.documentElement.scrollWidth);
        document.querySelectorAll('nav a,button').forEach((e) => {
          const q = e.getBoundingClientRect();
          if (vis(e) && q.height < 43.5) out.push('small: ' + e.textContent.trim().slice(0, 24) + ' ' + q.height.toFixed(0));
        });
        return out;
      }
      const sc = document.querySelector('.scene').getBoundingClientRect();
      const w = document.createTreeWalker(document.querySelector('#home .scene'), 4);
      let t;
      while ((t = w.nextNode())) {
        if (!t.data.trim() || !vis(t.parentElement) || t.parentElement.getAttribute('opacity') === '0') continue;
        const g = document.createRange();
        g.selectNodeContents(t);
        const box = t.parentElement.closest('#rlist')?.getBoundingClientRect();
        for (const q0 of g.getClientRects()) {
          const q = box
            ? { left: q0.left, right: q0.right, width: q0.width, top: Math.max(q0.top, box.top), bottom: Math.min(q0.bottom, box.bottom) }
            : q0;
          q.height ??= q.bottom - q.top;
          if (box && q.height < 4) continue;
          if (q.width > 2 && !(t.parentElement.closest('#tl') && (q.right < 0 || q.left > innerWidth)))
            T.push({ s: t.data.trim().slice(0, 26), x: q.left, y: q.top + q.height * 0.18, r: q.right, b: q.bottom - q.height * 0.18 });
        }
      }
      document.querySelectorAll('.top nav a,.top img').forEach((e) => {
        const q = e.getBoundingClientRect();
        T.push({ s: 'nav', x: q.left + 8, y: q.top + 10, r: q.right - 8, b: q.bottom - 10 });
      });
      const lar = document.querySelector('#lar');
      if (vis(lar)) {
        const q = lar.getBoundingClientRect();
        T.push({ s: 'LARRY', x: q.left + 8, y: q.top + 6, r: q.right - 8, b: q.bottom - 8 });
      }
      for (let i = 0; i < T.length; i++) {
        const a = T[i];
        if (a.x < -1 || a.r > innerWidth + 1 || a.b > sc.bottom + 1) out.push('off screen: ' + a.s + ' ' + [a.x, a.r, a.b].map(Math.round));
        for (let j = i + 1; j < T.length; j++) {
          const c = T[j],
            ox = Math.min(a.r, c.r) - Math.max(a.x, c.x),
            oy = Math.min(a.b, c.b) - Math.max(a.y, c.y);
          if (ox > 2 && oy > 1) out.push(`overlap: ${a.s} / ${c.s} ${Math.round(ox)}x${Math.round(oy)}`);
        }
      }
      document.querySelectorAll('.scene button,.scene input,.top a,#tl,#ov').forEach((e) => {
        if (!vis(e)) return;
        const q = e.getBoundingClientRect();
        if (!q.width) return;
        const a = getComputedStyle(e, '::after'),
          k =
            a.content !== 'none' && a.position === 'absolute'
              ? [-parseFloat(a.left) - parseFloat(a.right), -parseFloat(a.top) - parseFloat(a.bottom)]
              : [0, 0];
        const W = Math.max(q.width, q.width + (k[0] || 0)),
          H = Math.max(q.height, q.height + (k[1] || 0));
        if (e.matches('.sta.up')) return;
        if (H < 43.5 || W < 43.5) out.push(`small: ${(e.id || e.textContent).trim().slice(0, 24)} ${W.toFixed(0)}x${H.toFixed(0)}`);
      });
      if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll ' + document.documentElement.scrollWidth);
      return out;
    });
    n++;
    if (r.length) {
      bad += r.length;
      console.log(z, v);
      for (const x of new Set(r)) console.log('   ', x);
    }
    if (OUT) await p.screenshot({ path: `${OUT}/${v}-${z}.png` });
    await p.close();
  }
  await c.close();
}
console.log(`${n} screens, ${bad} problems`);
await b.close();
W0.close();
process.exit(bad ? 1 : 0);
