// Accessibility checks a machine can make: names, headings, landmarks, focus order, keyboard-only journeys, contrast on the real pixels, 200% text, reduced motion.
import { world, chromium, tally } from './world.mjs';
const t = tally(),
  ok = t.ok,
  W = await world(),
  b = await chromium.launch();
const open = async (path, o = {}) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }),
    p = await c.newPage();
  await p.route(/plausible|elfsight/, (r) => r.abort());
  await p.clock.setFixedTime(new Date(W.now));
  await p.goto(W.url + path);
  await p.waitForTimeout(900);
  await p.evaluate(() => window.LL?.toMountain?.(true)); /* the opening sits above the mountain since step 11 */
  await p.waitForTimeout(150);
  return p;
};
for (const [name, path] of [
  ['home', ''],
  ['methodology', 'methodology/'],
]) {
  const p = await open(path);
  const r = await p.evaluate(() => {
    const vis = (e) => e.checkVisibility({ visibilityProperty: true }),
      name = (e) =>
        (
          e.getAttribute('aria-label') ||
          (e.getAttribute('aria-labelledby') || '')
            .split(' ')
            .map((i) => document.getElementById(i)?.textContent || '')
            .join(' ') ||
          e.innerText ||
          e.querySelector('img')?.alt ||
          ''
        ).trim(),
      H = [...document.querySelectorAll('h1,h2,h3,h4')].filter(vis).map((h) => +h.tagName[1]);
    return {
      lang: document.documentElement.lang,
      title: document.title,
      h1: H.filter((x) => x === 1).length,
      skip: H.some((x, i) => i && x > H[i - 1] + 1),
      order: H.join(''),
      land: ['header', 'nav', 'main', 'footer'].map((q) => document.querySelectorAll(q).length > 0),
      noname: [...document.querySelectorAll('a,button,input,select,[role=slider],[role=img],summary')]
        .filter((e) => vis(e) && !name(e) && !(e.id && document.querySelector(`label[for=${e.id}]`)))
        .map((e) => e.outerHTML.slice(0, 90)),
      noalt: [...document.querySelectorAll('img:not([alt])')].length,
      ids: (() => {
        const s = {},
          d = [];
        document.querySelectorAll('[id]').forEach((e) => {
          s[e.id] ? d.push(e.id) : (s[e.id] = 1);
        });
        return d;
      })(),
      nested: [...document.querySelectorAll('button button,a button,button a,a a')].length,
    };
  });
  ok(name + ': language, title, one h1', r.lang === 'en' && r.title && r.h1 === 1, r);
  ok(name + ': headings never skip a level', !r.skip, r.order);
  ok(name + ': header, nav, main, footer', r.land.every(Boolean), r.land);
  ok(name + ': every control has a name', !r.noname.length, r.noname);
  ok(name + ': every image has alt', !r.noalt);
  ok(name + ': no repeated ids', !r.ids.length, r.ids);
  ok(name + ': no control inside a control', !r.nested);
  await p.context().close();
}
{
  /* keyboard only, from the first Tab. the timeline marks focus on the chair itself, with a gold ring */
  const p = await open(''),
    at = () =>
      p.evaluate(() => {
        const e = document.activeElement,
          r = e.getBoundingClientRect(),
          s = getComputedStyle(e);
        return {
          id: e.id || e.className || e.tagName,
          txt: (e.innerText || e.getAttribute('aria-label') || '').slice(0, 30),
          seen: r.width > 0 && r.bottom > 0 && r.top < innerHeight,
          ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2,
        };
      });
  const path = [];
  for (let i = 0; i < 60; i++) {
    await p.keyboard.press('Tab');
    path.push(await at());
  }
  ok('Tab: the first stop is the skip link', /Skip/.test(path[0].txt), path[0]);
  ok(
    'Tab: every stop is on screen',
    path.every((x) => x.seen || x.id === 'BODY'),
    path.filter((x) => !x.seen),
  );
  ok(
    'Tab: every stop shows where it is',
    path.every((x) => x.ring || x.id === 'tl' || /^v-/.test(x.id)),
    path.filter((x) => !x.ring),
  );
  console.log(
    '      ',
    path
      .map((x) => x.txt.replace(/\s+/g, ' ').slice(0, 16))
      .join(' > ')
      .slice(0, 900),
  );
  await p.context().close();
}
{
  /* journey: find December 24, replay it, leave, follow a lift, read the math. no mouse at all */
  const p = await open(''),
    to = async (q) => {
      for (let i = 0; i < 140; i++) {
        if (await p.evaluate((q) => document.activeElement.matches(q), q)) return true;
        await p.keyboard.press('Tab');
      }
      return false;
    };
  ok('keys: reach the date', await to('#dd'));
  await p.keyboard.press('Enter');
  await p.waitForTimeout(200);
  ok(
    'keys: the calendar opens and takes focus',
    await p.evaluate(() => document.querySelector('#cal').open && document.querySelector('#cal').contains(document.activeElement)),
  );
  for (let i = 0; i < 12 && !(await p.evaluate(() => /December 24/.test(document.activeElement.getAttribute('aria-label') || ''))); i++)
    await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(400);
  ok('keys: December 24 chosen', await p.evaluate(() => LL.day().date === '2026-12-24'), await p.evaluate(() => LL.day().date));
  ok('keys: focus is back on the date', await p.evaluate(() => document.activeElement.id === 'dd'));
  ok('keys: reach Replay', await to('#rb'));
  await p.keyboard.press('Enter');
  await p.waitForTimeout(200);
  ok('keys: focus is on Play', await p.evaluate(() => document.activeElement.id === 'pp'));
  ok('keys: reach the check list', await to('#rlist button'));
  await p.keyboard.press('Enter');
  await p.waitForTimeout(200);
  ok('keys: a check in the list moves the clock', await p.evaluate(() => +document.querySelector('#rng').value > 540));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  ok('keys: Escape leaves the replay', await p.evaluate(() => LL.s.view === 'mountain'));
  ok('keys: a lift in the ranking', await to('.r'));
  await p.keyboard.press('Enter');
  await p.waitForTimeout(500);
  ok('keys: the lift is followed', await p.evaluate(() => !!LL.s.lift));
  await p.keyboard.press('Escape');
  await p.context().close();
}
{
  /* everything in the picture is also in words */
  const p = await open('#2026-12-24'),
    r = await p.evaluate(() => ({
      strips: [...document.querySelectorAll('#strips li')].map((e) =>
        (e.getAttribute('aria-label') || e.querySelector('[aria-label]')?.getAttribute('aria-label') || e.innerText).trim(),
      ),
      rows: document.querySelectorAll('#rows li button[aria-label]').length,
      tl: (({ role, min, max, now, text }) => ({ role, min, max, now, text }))({
        role: document.querySelector('#tl').getAttribute('role'),
        min: document.querySelector('#tl').getAttribute('aria-valuemin'),
        max: document.querySelector('#tl').getAttribute('aria-valuemax'),
        now: document.querySelector('#tl').getAttribute('aria-valuenow'),
        text: document.querySelector('#tl').getAttribute('aria-valuetext'),
      }),
      avg: document.querySelector('#avg').getAttribute('aria-label'),
    }));
  ok('nine lifts in words for the day', r.strips.length === 9 && r.strips.every((x) => x.length > 8), r.strips);
  console.log('      ', r.strips[3]);
  ok('nine lifts in words for the season', r.rows === 9);
  ok('the timeline is a slider that says its day', r.tl.role === 'slider' && /December 24/.test(r.tl.text), r.tl);
  ok('the season chart has a sentence', r.avg?.length > 30, r.avg);
  await p.context().close();
}
{
  /* contrast, measured against the pixels actually behind each piece of text */
  for (const [name, path, vp] of [
    ['desktop', '', [1440, 900]],
    ['phone', '', [390, 844]],
    ['small phone', '', [375, 667]],
    ['replay on a phone', '#2026-12-24-replay', [390, 844]],
    ['score on desktop', '#2026-12-22-score', [1440, 900]],
    ['methodology', 'methodology/', [1440, 900]],
  ]) {
    const p = await open(path, {
      viewport: { width: vp[0], height: vp[1] },
      reducedMotion: 'reduce',
      hasTouch: vp[0] < 900,
      isMobile: vp[0] < 900,
    });
    await p.evaluate(() => {
      for (const e of document.querySelectorAll('.ridge,footer')) e.classList.add('in');
      window.LL?.loadGroup?.();
    });
    await p.waitForTimeout(500);
    let count = 0;
    const seen = new Set(),
      bad = [],
      tall = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < tall; y += vp[1] * 0.7) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
      await p.waitForTimeout(120);
      const T = await p.evaluate(() => {
        const out = [],
          w = document.createTreeWalker(document.body, 4);
        let n;
        while ((n = w.nextNode())) {
          const e = n.parentElement;
          if (
            !n.data.trim() ||
            !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
            e.closest('#rlist,.vh,noscript,.skip,details:not([open]) > :not(summary),script,style') ||
            getComputedStyle(e).clipPath !== 'none'
          )
            continue;
          const g = document.createRange();
          g.selectNodeContents(n);
          const s = getComputedStyle(e);
          for (const r of g.getClientRects())
            if (r.width > 3 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight)
              out.push({
                t: n.data.trim().slice(0, 28),
                x: r.left,
                y: r.top,
                w: r.width,
                h: r.height,
                c: e.namespaceURI.includes('svg') ? s.fill : s.color,
                o: e.disabled || e.closest(':disabled') ? 1 : 0,
                big: parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700),
              });
        }
        return out;
      });
      await p.evaluate(() => {
        window.__h = [];
        const w = document.createTreeWalker(document.body, 4);
        let n;
        while ((n = w.nextNode())) {
          const e = n.parentElement;
          if (!n.data.trim() || !e.style) continue;
          __h.push([e, e.getAttribute('style')]);
          for (const [k, v] of [
            ['transition', 'none'],
            ['-webkit-text-fill-color', 'transparent'],
          ])
            e.style.setProperty(k, v, 'important');
          if (e.namespaceURI.includes('svg')) e.style.setProperty('fill', 'transparent', 'important');
        }
      });
      await p.waitForTimeout(250); /* let color transitions finish */
      const shot = (await p.screenshot()).toString('base64');
      await p.evaluate(() => {
        for (const [e, s] of __h.reverse()) s === null ? e.removeAttribute('style') : e.setAttribute('style', s);
      });
      await p.waitForTimeout(250);
      for (const x of await p.evaluate(
        async ([src, T]) => {
          const i = new Image();
          i.src = 'data:image/png;base64,' + src;
          await i.decode();
          const c = document.createElement('canvas'),
            k = i.width / innerWidth;
          c.width = i.width;
          c.height = i.height;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(i, 0, 0);
          const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
            L = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b),
            out = [];
          for (const q of T) {
            const m = q.c.match(/[\d.]+/g);
            if (!m || q.o) continue;
            const [r, gg, b, a = 1] = m.map(Number),
              d = g.getImageData(q.x * k, (q.y + q.h * 0.15) * k, Math.max(1, q.w * k), Math.max(1, q.h * 0.7 * k)).data,
              cr = [];
            for (let j = 0; j < d.length; j += 16) {
              const mix = [r, gg, b].map((v, z) => v * a + d[j + z] * (1 - a)),
                x = L(...mix),
                y = L(d[j], d[j + 1], d[j + 2]);
              cr.push((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05));
            }
            cr.sort((x, y) => x - y);
            const worst = cr[Math.floor(cr.length * 0.05)];
            if (worst < (q.big ? 3 : 4.5)) out.push([q.t, +worst.toFixed(2)]);
          }
          return out;
        },
        [shot, T],
      ))
        if (!seen.has(x[0])) {
          seen.add(x[0]);
          bad.push(x);
        }
      count += T.length;
    }
    ok(`contrast, ${name}: ${count} readings of text against 95% of the pixels behind them`, !bad.length, bad);
    await p.context().close();
  }
}
{
  /* page zoom at 200%: the same window, half the room. larger text alone is tested in interact.mjs */
  for (const [name, path] of [
    ['home', ''],
    ['score', '#2026-12-24-score'],
    ['replay', '#2026-12-24-replay'],
    ['methodology', 'methodology/'],
  ]) {
    const p = await open(path, { viewport: { width: 720, height: 450 }, deviceScaleFactor: 2 }),
      r = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    ok(`${name}: 200% zoom has no sideways scroll`, r[0] <= r[1], r);
    await p.context().close();
  }
}
await b.close();
W.close();
process.exit(t.end('accessibility checks'));
