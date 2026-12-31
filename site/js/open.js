/* The opening, and the way down into the mountain. There is one mountain, in one place on the page. The opening is
   the sky above it. Scrolling is only scrolling: nothing is pinned, held back or sped up.
   "lead" is how far down the interactive mountain sits. Progress runs from 0 at the top of the page to 1 there. */
(() => {
  const LL = window.LL,
    { $: q, clamp } = LL,
    S = LL.s,
    root = document.documentElement,
    B = document.body,
    stage = q('.stage'),
    sum = q('#sum1'),
    cable = q('.ropeway'),
    PT = ['#n1', '#l1', '#n2', '#l2'].map((s) => q(s)),
    O = (LL.O = { lead: 0, p: 0, y0: 0 });
  /* the browser runs the scroll animations itself where it can. elsewhere the same keyframes are stepped from here */
  const NATIVE = CSS.supports('animation-timeline: scroll()') && CSS.supports('animation-range: 0px 100px');
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;top:0;visibility:hidden;height:100svh;pointer-events:none';
  B.append(probe);

  const at = (e) => {
    let x = 0,
      y = 0;
    for (; e && e !== stage; e = e.offsetParent) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    return [x, y];
  };
  const css = (k, v) => root.style.setProperty('--' + k, v);

  LL.openGeo = (G) => {
    const { W, H, mob, big } = G,
      svh = probe.offsetHeight || innerHeight;
    /* a browser may keep running the old positions until the timeline is set up again */
    root.classList.remove('sda');
    root.classList.add('set');
    paused = [];
    O.y0 = stage.getBoundingClientRect().top + scrollY;
    stage.classList.toggle('wide', !G.tall);
    stage.classList.toggle('low', G.sm);
    css('sky', (G.tall ? G.art.h * (W < 600 ? 0.108 : 0.1) : 0) + 'px');
    css('sky1', (G.tall ? G.art.h * (W < 600 ? 0.088 : 0.08) : 0) + 'px');
    if (big) {
      O.lead = 0;
      css('lead', '0px');
      css('y0', O.y0 + 'px');
      return step();
    }
    /* the two numbers take the size the words allow. 100.0% beside 120 days still fits on one row */
    sum.style.setProperty('--fit', 1);
    const room = Math.min(W - (mob ? 36 : 120), 1100),
      need = PT[1].offsetParent ? sum.scrollWidth : 0;
    if (need > room) sum.style.setProperty('--fit', (room / need).toFixed(3));
    const last = sum.offsetHeight ? sum : q('.none1').offsetHeight ? q('.none1') : q('.intro h1'),
      words = at(last)[1] + last.offsetHeight;
    /* the summit stands clear of the words, and the day's report waits below the first screen */
    const summit = Math.max(words + (svh < 520 ? 30 : mob ? clamp(svh * 0.13, 72, 116) : clamp(svh * 0.1, 64, 110)), G.summit + svh - G.g0 + (G.sm ? -60 : 26));
    const lead = (O.lead = Math.round(Math.max(120, summit - G.summit)));
    css('lead', lead + 'px');
    css('y0', O.y0 + 'px');
    /* the cable, from the lower left to the upper right, between the numbers and the summit */
    const mid = lerp(words, lead + G.summit, W < 600 ? 0.42 : 0.5),
      rise = W < 600 ? W * 0.2 : Math.min(W * 0.15, 210),
      y1 = mid + rise * 0.62,
      y2 = y1 - rise;
    cable.querySelector('svg').setAttribute('viewBox', `0 0 ${W} ${lead + H}`);
    cable.querySelector('path').setAttribute('d', `M-4 ${y1 + (4 * rise) / W}L${W + 4} ${y2 - (4 * rise) / W}`);
    cable.style.setProperty('--cx', W + 'px');
    cable.style.setProperty('--cy', -rise + 'px');
    cable.style.setProperty('--c0', y1 + 'px');

    /* where each number and label ends up: one short row at the top of the mountain */
    const fN = W < 360 ? 27 : W < 600 ? 32 : 34,
      fL = W < 360 ? 13 : W < 600 ? 15 : 17,
      g = W < 360 ? 6 : 8,
      G2 = W < 360 ? 12 : W < 600 ? 15 : 24,
      cs = PT.map((e) => parseFloat(getComputedStyle(e).fontSize));
    let ks = PT.map((e, i) => (i % 2 ? fL : fN) / cs[i]),
      w = PT.map((e, i) => e.offsetWidth * ks[i]),
      tot = w[0] + w[1] + w[2] + w[3] + 2 * g + 2 * G2 + 1;
    const k = Math.min(1, (W - (mob ? 32 : 24)) / tot);
    ks = ks.map((x) => x * k);
    w = w.map((x) => x * k);
    tot *= k;
    let x = (W - tot) / 2;
    const cy = lead + (W < 900 ? (G.sm ? 73 : 79) : 47),
      xs = [x, (x += w[0] + g * k), (x += w[1] + 2 * G2 * k + 1), (x += w[2] + g * k)];
    PT.forEach((e, i) => {
      const [a, b] = at(e);
      e.style.setProperty('--x', xs[i] - a + 'px');
      e.style.setProperty('--y', cy + (i % 2 ? 1.5 : 0) - (e.offsetHeight * ks[i]) / 2 - b + 'px');
      e.style.setProperty('--k', ks[i].toFixed(4));
    });
    const [sx, sy] = at(sum);
    sum.style.setProperty('--dx', xs[2] - G2 * k - 0.5 - sx + 'px');
    sum.style.setProperty('--dy', cy - 13 - sy + 'px');
    step();
  };
  const lerp = LL.lerp;

  /* ---------- progress. the lines are drawn from here, everything else is a keyframe in open.css */
  const NAMES = new Set(['hush0', 'hush1', 'shrink', 'tuck', 'late', 'sooner', 'arrive', 'gone', 'away', 'climb', 'lower', 'giveway']);
  let raf = 0,
    was = -1,
    kind = '',
    paused = [];
  const step = () => {
    raf = 0;
    const p = O.lead ? clamp((scrollY - O.y0) / O.lead) : 1;
    O.p = p;
    /* with motion turned down there is no travel. it is one state or the other */
    const u = S.reduced ? (p < 0.2 ? 0 : 1) : p,
      r = clamp((u - 0.5) / 0.38);
    /* moving each paused animation to its place costs far less than a variable the whole page inherits */
    if (!NATIVE || S.reduced || !O.lead) {
      const k = B.className;
      if (k !== kind || !paused.length) {
        kind = k;
        paused = document.getAnimations().filter((a) => NAMES.has(a.animationName));
        was = -1;
      }
      if (u !== was) {
        was = u;
        for (const a of paused) a.currentTime = u * 1000;
      }
    }
    if (NATIVE && !S.reduced && O.lead && !root.classList.contains('sda')) {
      void root.offsetWidth;
      root.classList.add('sda');
    }
    B.dataset.at = u < 0.55 ? 'sky' : 'mountain';
    if (LL.V.r !== r) {
      LL.V.r = r;
      LL.frame();
    }
  };
  /* a lift, the math or a replay swaps what stands up there, so the new pieces are put in their places too */
  new MutationObserver(() => (!NATIVE || S.reduced || !O.lead) && B.className !== kind && step()).observe(B, { attributeFilter: ['class'] });
  addEventListener(
    'scroll',
    () => {
      if (!raf) raf = requestAnimationFrame(step);
      sway();
    },
    { passive: true },
  );

  /* a chair that has just been moved swings once and hangs still */
  let quiet = 0,
    from = 0;
  const sway = () => {
    if (S.reduced || O.p >= 0.7) return;
    if (!quiet) from = scrollY;
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      quiet = 0;
      const d = clamp((scrollY - from) / 160, -1, 1) * 2.4;
      if (Math.abs(d) < 0.5 || O.p >= 0.7) return;
      q('.seat').animate?.([0, d, -d * 0.6, d * 0.3, 0].map((a) => ({ rotate: a.toFixed(2) + 'deg' })), { duration: 2200, easing: 'ease-in-out' });
    }, 90);
  };

  LL.atMountain = () => O.y0 + O.lead;
  /* bring the interactive mountain up. from further down the page it comes back to the same place */
  LL.toMountain = (now) => {
    if (Math.abs(scrollY - LL.atMountain()) > 2) scrollTo({ top: LL.atMountain(), behavior: now || S.reduced ? 'instant' : 'smooth' });
  };
  q('#down').onclick = () => {
    LL.toMountain();
    q('#dd').focus({ preventScroll: true });
  };
  /* someone moving by keyboard or screen reader reaches the lifts before they have scrolled. take the page along */
  for (const e of ['#labels', '.key', '.season', '.how', '#day', '#tl'])
    q(e).addEventListener('focusin', () => O.p < 0.98 && scrollY < LL.atMountain() && LL.toMountain(true));
  if (!window.ART) root.classList.add('set');
  if (location.hash.length < 2) root.classList.add('fresh1');
})();
