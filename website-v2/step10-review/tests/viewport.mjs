// The mountain must never scroll inside its own frame, whatever is focused, and scroll position zero must always be the full picture.
// Usage: RELEASE_DIR=folder node viewport.mjs
import { world, chromium, tally } from '../../step8-review/tests/world.mjs';
const t = tally(), ok = t.ok, eng = 'Chrome';
const W = await world('real'), b = await chromium.launch();
for (const [w, h] of [[1363, 936], [1440, 900], [1024, 768], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await c.newPage();
  await p.route(/plausible|elfsight/, (r) => r.abort());
  const go = async (hash) => { await p.goto('about:blank'); await p.goto(W.url + hash); await p.waitForFunction(() => window.LL?.s.load === 'ready'); await p.waitForTimeout(200); };
  await go('');
  const at = () => p.evaluate(() => { const r = (s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY); return [r('#mid'), r('#lines'), r('#tl svg') || r('#tl'), r('#labels')].join(); });
  const home = await at();
  for (const [n, hash] of [['mountain', ''], ['score', '#2026-12-24-score'], ['replay', '#2026-12-24-replay'], ['one lift', '#outback']]) {
    await go(hash);
    const r = await p.evaluate(async () => {
      const s = document.querySelector('.scene'), bad = [], start = s.getBoundingClientRect().top + scrollY;
      for (const e of document.querySelectorAll('.scene button, .scene input, .scene h1, .scene [tabindex], .scene .art, #fg, #larry, .lift:nth-child(4n)')) {
        for (const act of [() => e.scrollIntoView({ block: 'start' }), () => e.scrollIntoView({ block: 'end' }), () => e.focus?.()]) {
          act();
          if (s.scrollTop || s.scrollLeft) { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); if (s.scrollTop || s.scrollLeft) bad.push([e.id || e.className?.baseVal || e.className || e.tagName, s.scrollTop]); s.scrollTop = s.scrollLeft = 0; }
        }
      }
      scrollTo(0, 0);
      return { bad: bad.slice(0, 5), n: bad.length, y: scrollY, moved: s.getBoundingClientRect().top + scrollY - start };
    });
    ok(`${eng} ${w}x${h} ${n}: the picture never scrolls inside its frame`, !r.n && r.y === 0 && !r.moved, r);
  }
  /* in and out of every view, half way through the change, and back through history */
  await go('');
  for (const x of ["LL.openScore()", "LL.setStage(1)", "scrollTo(0,600)", "LL.go({view:'mountain'})", "LL.go({day:'2026-12-24',view:'replay'})", "document.querySelector('#rx').click()", "history.back()", "history.back()", "history.forward()", "LL.go({day:null,view:'mountain',lift:null})", "scrollTo(0,0)"]) { await p.evaluate(x); await p.waitForTimeout(120); }
  await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(300); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
  await p.evaluate(() => scrollTo(0, 0));
  const back = await at();
  ok(`${eng} ${w}x${h}: after views, history and turning the screen, position zero is the first picture`, back === home, [home, back]);
  await c.close();
}
const e = t.end('viewport checks'); await b.close(); W.close(); process.exit(e);
