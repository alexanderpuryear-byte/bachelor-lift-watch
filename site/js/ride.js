/* Ride the season. The cable is the winter, the towers are months, the chair is the chosen day.
   The chart is drawn once. Picking a day moves the chair and one highlighted column, nothing else. */
(() => {
  const { $: q, el, clamp, E, M } = LL,
    box = q('#tl'),
    ov = q('#ov'),
    tip = q('#tip');
  const CHAIR = `<rect class="bk" x="-2" y="6.500" width="34" height="30" rx="8"/><g class="grip"><path d="M10.5 3H19.5" stroke="#fff" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/></g><g class="hang" fill="none" stroke="#fff" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3V6Q15 8.300 12.500 8.300H9Q4.800 8.300 4.800 12.500V22.500Q4.800 26.400 8.700 26.400H16"/></g><g class="riders"><circle cx="12.600" cy="14.200" r="3" fill="#fff"/><path d="M11 20.200V22.400H19L20.600 28.600" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.800 32.400L25 30.300Q27.400 29.800 28 27.900" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g class="bar" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 18.300H20.500Q23 18.300 23.300 21"/></g>`;
  const T = (LL.T = { i0: 0 }),
    CY = 5;
  let P = null; /* P: the chair's physics */
  const val = (d, L) => (L ? d.frac[L] * 100 : d.pct);
  /* one column as a path per status. heights are true shares of 0 to 100 */
  const col = (d, L, out) => {
    const x = T.pl + (d.i + 0.5) * T.p - T.bw / 2,
      g = T.p > 7 ? 0.9 : 0;
    let y = T.bot;
    const add = (k, h) => {
      if (h <= 0) return;
      y -= h;
      out[k] =
        (out[k] || '') +
        `M${x.toFixed(2)} ${(y + g).toFixed(2)}h${T.bw.toFixed(2)}v${Math.max(0.4, h - g).toFixed(2)}h${(-T.bw).toFixed(2)}z`;
    };
    if (L) for (const [k, f] of d.sorted[L]) add(k, T.H * f);
    else for (const l of LL.lifts) add('open', (T.H * d.pts[l.id]) / 100);
    return out;
  };
  LL.drawRide = () => {
    if (P?.drag) return;
    const D = LL.days,
      n = D.length,
      w = box.clientWidth,
      mob = innerWidth < 900,
      W = innerWidth,
      L = LL.s.lift,
      ready = n > 0;
    box.innerHTML = '';
    const s = (T.svg = el('svg', {}, box));
    T.w = w;
    T.n = n;
    T.pl = mob ? 16 : 6;
    const av = w - T.pl - (mob ? 18 : 124);
    T.win = mob && av / n < 6;
    box.classList.toggle('win', T.win);
    T.sub = q('#pub');
    T.sub.classList.toggle('gone', T.win);
    const h = box.clientHeight;
    T.p = T.win ? 12 : Math.min(mob ? (W > 600 ? 26 : av / 24) : W > 1700 ? 50 : W < 1280 ? 33 : 44, av / n);
    T.K = T.win ? Math.floor(av / T.p) : n;
    T.bw = T.p > 7 ? Math.max(T.p * 0.72, T.p - 7) : T.p * 0.86;
    T.top = mob ? 40 : 46;
    T.bot = h - (mob ? 21 : 26);
    T.H = T.bot - T.top;
    s.insertAdjacentHTML(
      'beforeend',
      `<defs><pattern id="nd" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="5" fill="#C9C6DC"/></pattern><clipPath id="tc"><rect x="${T.win ? T.pl - 2 : -60}" y="-20" width="${T.win ? T.K * T.p + 4 : w + 600}" height="${h + 40}"/></clipPath></defs>`,
    );
    T.cable = el('path', { class: 'cable' }, s);
    const edge = mob ? -20 : -56;
    T.edge = edge;
    el('path', { d: `M${edge} ${T.bot + 0.5}H${w + 400}`, class: 'ground' }, s);
    const clip = el('g', { 'clip-path': 'url(#tc)' }, s),
      g = (T.g = el('g', {}, clip));
    if (T.p > 4.5) {
      let d = '';
      for (const e of D)
        d += `M${(T.pl + (e.i + 0.5) * T.p - T.bw / 2).toFixed(2)} ${T.top}h${T.bw.toFixed(2)}v${T.H}h${(-T.bw).toFixed(2)}z`;
      el('path', { d, class: 'gh' }, g);
    }
    /* a young ledger shows its blank lines: two weeks of empty columns, waiting */
    if (n < 14) {
      let d = '';
      for (let i = n; i < 14; i++)
        d += `M${(T.pl + (i + 0.5) * T.p - T.bw / 2).toFixed(2)} ${T.top}h${T.bw.toFixed(2)}v${T.H}h${(-T.bw).toFixed(2)}z`;
      el('path', { d, class: 'gh blank' }, g);
    }
    T.gs = el('rect', { class: 'gs1', y: T.top, width: T.bw, height: T.H }, g);
    const all = {};
    for (const e of D) col(e, L, all);
    const cg = el('g', { class: 'cols' + (L ? ' lm' : '') }, g);
    for (const k in all)
      el('path', { d: all[k], fill: L ? (k === 'none' ? 'url(#nd)' : LL.col[k]) : '#2FA673', opacity: L && k !== 'open' ? 0.62 : 1 }, cg);
    T.sel = {};
    const sg = el('g', {}, g);
    for (const [k] of LL.ST) T.sel[k] = el('path', { fill: L ? (k === 'none' ? 'url(#nd)' : LL.col[k]) : '#4FE0A0' }, sg);
    let mk = '';
    for (const e of D)
      if (LL.lifts.some((l) => e.st[l.id] === 'nodata' || e.gap[l.id]) && (!L || e.st[L] === 'nodata' || e.gap[L]))
        mk += `M${T.pl + (e.i + 0.5) * T.p - T.bw / 2} ${T.top - 3}h${T.bw}`;
    if (mk) el('path', { d: mk, class: 'gapm' }, g);
    T.mos = [];
    for (const m of LL.months) {
      const x = T.pl + m.i0 * T.p - (T.p > 12 ? 2 : 0);
      el('path', { d: `M${x} ${T.bot}V${CY}`, class: 'tw' }, g);
      el('path', { d: `M${x - 9} ${CY + 2}H${x + 9}`, class: 'ta' }, g);
      for (const o of [-7.5, -3, 3, 7.5]) el('circle', { cx: x + o, cy: CY - 0.6, r: 1.7, fill: '#fff' }, g);
      const room = (m.i1 - m.i0) * T.p;
      if (room > 34 || n < 4) {
        const e = el('text', { x: x + (T.p > 12 ? 0 : 3), y: T.bot + (mob ? 16 : 20), class: 'mo' }, g);
        e.textContent = LL.fmt(m.k + '-01', 'm').slice(0, room < 86 || mob ? 3 : 9);
        T.mos.push([e, x + (T.p > 12 ? 0 : 3), x + room - 34]);
      }
    }
    T.xe = T.pl + (T.win ? T.K : n) * T.p;
    if (ready && (L || LL.season != null) && !(L && LL.missing.length)) {
      const a = L ? LL.rows[L].pct : LL.season,
        ya = T.bot - (T.H * a) / 100;
      el('path', { d: `M${T.pl - (mob ? 16 : 6)} ${ya}H${T.xe + 4}`, class: 'avl' }, s);
      if (T.xe + 72 < w || !mob)
        el('text', { x: T.xe + 10, y: Math.min(ya + 5, T.bot - 7), class: 'av' }, s).textContent = mob
          ? 'Average'
          : L
            ? 'Lift average'
            : 'Season average';
    }
    document.body.dataset.n = n > 60 ? 'many' : 'few';
    T.metric = q('#metric');
    T.metric.className = n > 30 ? '' : 'mr';
    LL.txt(T.metric, L ? `${LL.L[L].name}. Each column is the share of that day it was open.` : '');
    const c = (T.chair = el('g', { class: 'chair' }, s));
    T.tie = el('path', { class: 'tie' }, c);
    el('rect', { x: -24, y: -8, width: 48, height: 50, fill: 'transparent' }, c);
    T.sus = el('g', {}, c);
    T.cab = el('g', { class: 'cab' }, T.sus);
    T.cab.innerHTML = '<g transform="translate(-15 -3)">' + CHAIR + '</g>';
    T.hint = null;
    if (!LL.mem.get('rode') && !T.rode && n > 1) {
      T.hint = el('text', { class: 'hint', y: CY + 28 }, s);
      T.hint.textContent = innerWidth < 1280 ? 'Drag the chair' : 'Drag the chair. Pick any lift';
    }
    over();
    P = null;
    LL.markRide({ now: true });
    if (L) cg.animate?.([{ opacity: 0.2 }, { opacity: 1 }], { duration: LL.s.reduced ? 0 : M.lift, easing: 'ease-out' });
  };
  /* where a day hangs on screen */
  const X = (i) => T.pl + (i - T.i0 + 0.5) * T.p,
    maxI = () => Math.max(0, T.n - T.K);
  const view = () => {
    const t = T.win ? `translate(${(-T.i0 * T.p).toFixed(2)} 0)` : '';
    LL.attr(T.g, 'transform', t);
    /* the month's name stays in view while its days do */ if (T.win)
      for (const [e, x, m] of T.mos) {
        const L = T.i0 * T.p + T.pl;
        LL.attr(e, 'x', Math.max(x, Math.min(m, L)).toFixed(1));
        LL.attr(e, 'opacity', m < L - 3 && x < L ? 0 : 1);
      }
    if (T.or) LL.attr(T.or, 'x', 14 + T.i0 * T.pp - 2);
  };
  /* the chosen day changed. the chart's one bright column follows at once, the chair rides to it */
  LL.markRide = (k = {}) => {
    if (!LL.latest || !T.svg) return;
    const d = LL.day(),
      out = col(d, LL.s.lift, {});
    for (const [s] of LL.ST) LL.attr(T.sel[s], 'd', out[s] || '');
    LL.attr(T.gs, 'x', T.pl + (d.i + 0.5) * T.p - T.bw / 2);
    T.d = d;
    if (T.win && !(P && P.drag)) {
      const a = T.i0;
      if (k.now || d.i < a || d.i >= a + T.K) T.i0 = clamp(d.i - (T.K >> 1), 0, maxI());
    } else if (!T.win) T.i0 = 0;
    view();
    if (!P) P = { x: X(d.i), th: 0, om: 0, v: 0, vs: 0, dip: 0, drag: false };
    if (!P.drag) {
      if (k.now || LL.s.reduced) {
        P.x = X(d.i);
        P.from = null;
        P.th = P.om = P.dip = 0;
        put();
      } else {
        P.from = P.x;
        P.t0 = 0;
        P.ms = k.settle ? M.settle : clamp(M.ride * 0.6 + Math.abs(X(d.i) - P.x) * 0.35, M.settle, M.ride * 1.5);
        wake();
      }
    }
    const n = T.n;
    if (!P.drag) {
      aria();
    }
  };
  const aria = () => {
    const d = LL.day(),
      L = LL.s.lift;
    for (const e of [box, ov]) {
      LL.attr(e, 'aria-valuemax', String(T.n));
      LL.attr(e, 'aria-valuenow', String(d.i + 1));
      LL.attr(e, 'aria-valuetext', `${LL.dayText(d)}${L ? ` ${LL.L[L].name}: ${LL.word(d, L)}.` : ''}`);
    }
  };
  /* draw the chair. it hangs from the cable, and the cable gives a little under a hand */
  const put = () => {
    const x = P.x,
      y = CY + P.dip,
      d = T.d;
    LL.attr(T.chair, 'transform', `translate(${x.toFixed(2)} 0)`);
    LL.attr(T.sus, 'transform', `translate(0 ${y.toFixed(2)})`);
    LL.attr(T.cab, 'transform', `rotate(${(P.th * 57.3).toFixed(2)})`);
    LL.attr(
      T.cable,
      'd',
      P.dip > 0.05
        ? `M${T.edge} ${CY}H${(x - 90).toFixed(1)}Q${(x - 24).toFixed(1)} ${CY} ${x.toFixed(1)} ${y.toFixed(2)}Q${(x + 24).toFixed(1)} ${CY} ${(x + 90).toFixed(1)} ${CY}H${T.w + 400}`
        : `M${T.edge} ${CY}H${T.w + 400}`,
    );
    const top = T.bot - (T.H * val(d, LL.s.lift)) / 100;
    LL.attr(T.tie, 'd', `M0 ${Math.min(top - 3, T.bot - 4).toFixed(1)}V${(y + 36).toFixed(1)}`);
    T.tie.style.opacity = top - 3 > y + 37 ? 1 : 0;
    if (T.hint) {
      const near = x + 30 + T.hint.getComputedTextLength() > T.w + (innerWidth < 900 ? -6 : 60);
      LL.attr(T.hint, 'x', (near ? x - 26 : x + 26).toFixed(1));
      LL.attr(T.hint, 'text-anchor', near ? 'end' : 'start');
    }
    LL.depth(clamp(T.win ? (T.i0 + (x - T.pl) / T.p) / T.n : (x - T.pl) / Math.max(200, T.w)));
  };
  /* a small damped pendulum, pushed by how hard the chair speeds up or slows down. it sleeps the moment it hangs still */
  /* the day comes from the hand, not from the chair, so it is right even on the fastest click */
  const choose = () => {
    const x = clamp(P.px - P.off, X(T.win ? Math.ceil(T.i0) : 0), X(T.win ? Math.min(T.n - 1, Math.floor(T.i0 + T.K - 1)) : T.n - 1)),
      i = clamp(Math.round((x - T.pl) / T.p - 0.5 + T.i0), 0, T.n - 1);
    if (LL.days[i] !== T.d) LL.go({ day: LL.days[i].date }, 'none', { scrub: true });
    return x;
  };
  let raf = 0,
    last = 0;
  const wake = () => {
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  const tick = (t) => {
    raf = 0;
    if (!P) return;
    const dt = last ? Math.min((t - last) / 1000, 0.04) : 1 / 60;
    last = t;
    const x0 = P.x;
    let busy = false;
    if (P.drag) {
      let px = P.px - P.off;
      if (T.win) {
        const lo = T.pl + T.p * 1.2,
          hi = T.pl + T.K * T.p - T.p * 1.2,
          o = px < lo ? px - lo : px > hi ? px - hi : 0;
        if (o && P.moved) {
          const a = T.i0;
          T.i0 = clamp(T.i0 + clamp(o / 26, -1, 1) * (18 + Math.abs(o) * 0.5) * dt, 0, maxI());
          if (a !== T.i0) {
            busy = true;
            view();
          }
        }
      }
      P.lag *= Math.exp(-dt / 0.045);
      if (Math.abs(P.lag) < 0.3) P.lag = 0;
      else busy = true;
      P.x = choose() + P.lag;
    } else if (P.from != null) {
      P.t0 ||= t;
      const u = clamp((t - P.t0) / P.ms),
        to = X(T.d.i);
      P.x = P.from + (to - P.from) * E.settle(u);
      if (u < 1) busy = true;
      else {
        P.x = to;
        P.from = null;
      }
    }
    const v = (P.x - x0) / dt,
      vs = P.vs + (v - P.vs) * (1 - Math.exp(-dt / 0.045)),
      a = (vs - P.vs) / dt;
    P.vs = vs;
    const w = 13,
      z = 0.5;
    P.om += (-w * w * P.th - 2 * z * w * P.om + clamp(a, -9000, 9000) * 0.0042) * dt;
    P.th = clamp(P.th + P.om * dt, -0.15, 0.15);
    const dip = P.drag ? 3 : 0;
    P.dip += (dip - P.dip) * (1 - Math.exp(-dt / 0.05));
    if (Math.abs(dip - P.dip) < 0.04) P.dip = dip;
    if (Math.abs(P.th) > 0.004 || Math.abs(P.om) > 0.03 || Math.abs(P.vs) > 4 || P.dip !== dip) busy = true;
    else {
      P.th = P.om = P.vs = 0;
    }
    if (LL.s.reduced) {
      P.th = P.om = 0;
      P.dip = 0;
    }
    put();
    if (busy) raf = requestAnimationFrame(tick);
  };
  LL.rideBusy = () => !!raf;
  /* ---------- hands. sideways is ours, up and down stays the page's */
  const rode = () => {
    if (!T.rode) {
      T.rode = true;
      LL.mem.set('rode', '1');
    }
    if (T.hint) {
      const h = T.hint;
      T.hint = null;
      h.remove();
    }
  };
  const start = (e, mode) => {
    P.drag = true;
    P.mode = mode;
    P.px = e.clientX - box.getBoundingClientRect().left;
    P.off = Math.abs(P.px - P.x) < 26 ? P.px - P.x : 0;
    P.from = null;
    P.lag = P.x - (P.px - P.off);
    P.day0 = LL.s.day;
    LL.s.ui = 'drag';
    box.classList.add('dr');
    tip.hidden = true;
    wake();
  };
  const end = (ok) => {
    if (!P?.drag) return;
    choose();
    P.drag = false;
    P.moved = false;
    LL.s.ui = 'idle';
    box.classList.remove('dr');
    if (T.win) T.i0 = Math.round(T.i0);
    LL.markRide({ settle: true });
    if (P.day0 !== LL.s.day) {
      rode();
      LL.go({}, 'push');
      LL.emit({ settled: 1 });
    } else LL.larry();
  };
  let D0 = null;
  box.addEventListener('pointerdown', (e) => {
    if (e.button || !LL.latest) return;
    D0 = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
    if (!D0.touch) {
      box.setPointerCapture(e.pointerId);
      start(e);
      box.focus({ preventScroll: true });
      e.preventDefault();
    } else box.classList.add('dr');
  });
  box.addEventListener('pointermove', (e) => {
    if (D0 && e.pointerId === D0.id) {
      const dx = e.clientX - D0.x;
      if (!P.drag) {
        if (Math.abs(dx) < 6 || Math.abs(e.clientY - D0.y) > Math.abs(dx)) return;
        try {
          box.setPointerCapture(e.pointerId);
        } catch (_) {}
        start(e);
      }
      if (Math.abs(dx) > 3) P.moved = true;
      P.px = e.clientX - box.getBoundingClientRect().left;
      wake();
    } else if (e.pointerType === 'mouse') peek(e);
  });
  const up = (e, ok) => {
    if (!D0 || e.pointerId !== D0.id) return;
    const d = D0;
    D0 = null;
    box.classList.remove('dr');
    if (P.drag) end(ok);
    else if (ok && d.touch) {
      const x = e.clientX - box.getBoundingClientRect().left,
        i = clamp(Math.floor((x - T.pl) / T.p + T.i0), 0, T.n - 1);
      if (Math.abs(x - P.x) > 24 || Math.abs(e.clientY - box.getBoundingClientRect().top) > 50) LL.go({ day: LL.days[i].date }, 'push');
    }
  };
  box.addEventListener('pointerup', (e) => up(e, true));
  box.addEventListener('pointercancel', (e) =>
    up(e, false),
  ); /* a finger is first held by whatever it touched, then handed to the chart. only the chart letting go counts */
  box.addEventListener('lostpointercapture', (e) => e.target === box && up(e, true));
  const peek = (e) => {
    const r = box.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      i = Math.floor((x - T.pl) / T.p + T.i0),
      d = LL.days[i];
    if (!d || y < T.top - 34 || i >= T.i0 + T.K || i === T.d?.i) {
      tip.hidden = true;
      T.gs2?.remove();
      T.gs2 = null;
      return;
    }
    const L = LL.s.lift,
      sr = box.parentNode.getBoundingClientRect();
    tip.hidden = false;
    LL.html(tip, `${LL.fmt(d.date, 'short')} <b>${L ? LL.pct0(d.frac[L]) + '%' : LL.p(d.pct) + '%'}</b>`);
    tip.style.transform = `translate(${(r.left - sr.left + X(i)).toFixed(0)}px,${(r.top - sr.top + T.bot - (T.H * Math.max(val(d, L), 8)) / 100 - 10).toFixed(0)}px) translate(-50%,-100%)`;
    if (!T.gs2) T.gs2 = el('rect', { class: 'gs2', y: T.top, width: T.bw, height: T.H }, T.g);
    LL.attr(T.gs2, 'x', T.pl + (i + 0.5) * T.p - T.bw / 2);
  };
  box.addEventListener('pointerleave', () => {
    tip.hidden = true;
    T.gs2?.remove();
    T.gs2 = null;
  });
  const keys = (e) => {
    const k = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key];
    if (k) LL.step(k);
    else if (e.key === 'PageUp' || e.key === 'PageDown') LL.month(e.key === 'PageUp' ? -1 : 1);
    else if (e.key === 'Home') LL.go({ day: LL.days[0].date }, 'burst');
    else if (e.key === 'End') LL.go({ day: null }, 'burst');
    else return;
    e.preventDefault();
    rode();
  };
  for (const [e, n] of [
    [box, 'Season timeline. One step is one open day'],
    [ov, 'Whole winter. Jump anywhere'],
  ]) {
    e.tabIndex = 0;
    e.setAttribute('role', 'slider');
    e.setAttribute('aria-label', n);
    e.setAttribute('aria-valuemin', '1');
    e.addEventListener('keydown', keys);
  }
  /* ---------- a whole winter on a phone. near: a month at a time under the thumb. far: the whole season, months you can tap */
  const over = () => {
    ov.innerHTML = '';
    ov.hidden = !T.win;
    T.or = null;
    if (!T.win) return;
    const v = el('svg', {}, ov),
      ow = ov.clientWidth - 28,
      oh = ov.clientHeight,
      pp = (T.pp = ow / T.n),
      bb = oh - 16,
      L = LL.s.lift;
    el(
      'path',
      {
        d: LL.days
          .map((e, i) => `M${(14 + i * pp).toFixed(1)} ${bb}V${(bb - ((bb - 3) * val(e, L)) / 100).toFixed(1)}h${pp.toFixed(2)}V${bb}`)
          .join(''),
        class: 'os',
      },
      v,
    );
    T.or = el('rect', { y: 1, width: T.K * pp + 4, height: bb + 1, rx: 3, class: 'or' }, v);
    for (const m of LL.months)
      if ((m.i1 - m.i0) * pp > 22)
        el('text', { x: 14 + m.i0 * pp, y: oh - 2, class: 'mo sm' }, v).textContent = LL.fmt(m.k + '-01', 'm').slice(0, 3);
  };
  let O0 = null;
  const far = (e, mode) => {
    const i = clamp(Math.floor((e.clientX - ov.getBoundingClientRect().left - 14) / T.pp), 0, T.n - 1);
    T.i0 = clamp(i - (T.K >> 1), 0, maxI());
    LL.go({ day: LL.days[i].date }, mode, { scrub: mode === 'none' });
    LL.markRide({ now: mode === 'none' });
  };
  ov.addEventListener('pointerdown', (e) => {
    O0 = { x: e.clientX, y: e.clientY, on: false };
  });
  ov.addEventListener('pointermove', (e) => {
    if (!O0) return;
    if (!O0.on && Math.abs(e.clientX - O0.x) > 6) {
      O0.on = true;
      O0.day = LL.s.day;
      LL.s.ui = 'drag';
      try {
        ov.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    if (O0.on) far(e, 'none');
  });
  ov.addEventListener('pointerup', (e) => {
    if (!O0) return;
    const o = O0;
    O0 = null;
    LL.s.ui = 'idle';
    if (o.on) {
      LL.go({}, 'push');
      LL.emit({ settled: 1 });
      aria();
    } else far(e, 'push');
  });
  ov.addEventListener('pointercancel', () => {
    const o = O0;
    O0 = null;
    LL.s.ui = 'idle';
    if (o?.on) {
      LL.go({}, 'push');
      LL.emit({ settled: 1 });
    }
  });
})();
