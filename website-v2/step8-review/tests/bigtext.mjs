// A reader who doubles the text and nothing else. Every font size is doubled in place, then: sideways scroll, and words on words.
import { world, chromium, tally } from './world.mjs';
const W = await world(),
  b = await chromium.launch(),
  t = tally(),
  OUT = process.env.OUT;
for (const [n, w, h, path] of [
  ['phone', 390, 844, ''],
  ['phone replay', 390, 844, '#2026-12-24-replay'],
  ['phone score', 390, 844, '#2026-12-24-score'],
  ['phone methodology', 390, 844, 'methodology/'],
  ['desktop', 1440, 900, ''],
  ['desktop replay', 1440, 900, '#2026-12-24-replay'],
  ['desktop score', 1440, 900, '#2026-12-24-score'],
  ['desktop methodology', 1440, 900, 'methodology/'],
]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.route(/plausible|elfsight/, (r) => r.abort());
  await p.clock.setFixedTime(new Date(W.now));
  await p.goto(W.url + path);
  await p.waitForTimeout(900);
  const dbl = () =>
    p.evaluate(() => {
      const A = [...document.querySelectorAll('body, body *')].filter((e) => e.style && !e.dataset.dbl),
        z = A.map((e) => parseFloat(getComputedStyle(e).fontSize));
      A.forEach((e, i) => {
        e.style.setProperty('font-size', z[i] * 2 + 'px', 'important');
        e.dataset.dbl = 1;
      });
      dispatchEvent(new Event('resize'));
      window.LL?.emit?.({ reduced: 1 });
    });
  await dbl();
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const T = [],
      out = [],
      w = document.createTreeWalker(document.querySelector('.scene') || document.querySelector('main'), 4);
    let n;
    while ((n = w.nextNode())) {
      const e = n.parentElement;
      if (
        !n.data.trim() ||
        !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
        getComputedStyle(e).clipPath !== 'none' ||
        e.closest('#rlist,#tl,#ov,svg,script,table')
      )
        continue;
      const g = document.createRange();
      g.selectNodeContents(n);
      for (const q of g.getClientRects())
        if (q.width > 2) T.push([n.data.trim().slice(0, 22), q.left, q.top + q.height * 0.2, q.right, q.bottom - q.height * 0.2]);
    }
    for (let i = 0; i < T.length; i++)
      for (let j = i + 1; j < T.length; j++) {
        const a = T[i],
          c = T[j];
        if (Math.min(a[3], c[3]) - Math.max(a[1], c[1]) > 3 && Math.min(a[4], c[4]) - Math.max(a[2], c[2]) > 2)
          out.push(a[0] + ' / ' + c[0]);
      }
    for (const x of T) if (x[3] > innerWidth + 2) out.push('cut off: ' + x[0]);
    return {
      wide: document.documentElement.scrollWidth - innerWidth,
      out,
      who: [...document.querySelectorAll('main *')]
        .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
        .slice(0, 5)
        .map((e) => e.tagName + '.' + e.className + '#' + e.id + ' ' + e.textContent.slice(0, 20)),
    };
  });
  t.ok(n + ': no sideways scroll', r.wide <= 0, [r.wide, r.who]);
  t.ok(n + ': no words on words or cut off', !r.out.length, r.out.slice(0, 6));
  if (OUT) await p.screenshot({ path: `${OUT}/big-${n.replace(' ', '-')}.png`, fullPage: true });
  await p.close();
}
await b.close();
W.close();
process.exit(t.end('large text checks'));
