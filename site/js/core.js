/* Core: small helpers, the motion language, one shared state, and the words that describe a day.
   Load order: app.js, core, record, links, data, terrain, mountain, ride, calendar, math, season,
   lifts, replay, larry, group, share, page. Plain scripts, no build step. */
(() => {
  const LL = (window.LL = {}),
    NS = 'http://www.w3.org/2000/svg';

  /* ---------- drawing helpers */
  LL.$ = (s, r = document) => r.querySelector(s);
  LL.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  LL.el = (name, attrs = {}, parent) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };
  /* write only what changed, so a fast drag touches little */
  LL.txt = (e, s) => {
    if (e._t !== s) {
      e._t = s;
      e.textContent = s;
    }
  };
  LL.html = (e, s) => {
    if (e._t !== s) {
      e._t = s;
      e.innerHTML = s;
    }
  };
  LL.attr = (e, k, v) => {
    const m = e._a || (e._a = {});
    if (m[k] !== v) {
      m[k] = v;
      e.setAttribute(k, v);
    }
  };
  LL.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  LL.lerp = (a, b, t) => a + (b - a) * t;
  LL.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- motion language: one place for every duration and curve, in milliseconds */
  LL.M = {
    lift: 260,
    ride: 300,
    settle: 180,
    travel: 1000,
    regroup: 420,
    gather: 760,
    back: [520, 150, 200],
    level: 1100,
    replay: 16000,
    quiet: 500,
  };
  const E = (LL.E = {
    out: (t) => 1 - Math.pow(1 - t, 3),
    inout: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    settle: (t) => 1 - Math.pow(1 - t, 4),
    linear: (t) => t,
  });
  LL.tween = (ms, frame, done, ease = E.out) => {
    if (LL.s.reduced || ms <= 0) {
      frame(1);
      if (done) done();
      return () => {};
    }
    let raf, t0;
    const go = (t) => {
      t0 ??= t;
      const u = Math.min(1, (t - t0) / ms);
      frame(ease(u));
      if (u < 1) raf = requestAnimationFrame(go);
      else if (done) done();
    };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  };

  /* ---------- one state. every part of the page reads this and nothing else */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  LL.s = {
    day: null, // chosen day, or null for the latest
    lift: null, // followed lift
    view: 'mountain', // mountain, score, replay, season
    vs: null, // the day being compared in the score view
    stage: 3, // 1 height, 2 time open, 3 score
    t: null, // replay clock, minutes since midnight
    playing: false,
    level: 0, // 0 recorded days, 1 levelled days
    ui: 'idle', // idle, drag, morph
    load: 'loading', // loading, ready, partial, empty, failed
    reduced: still.matches,
    notice: '',
  };
  still.addEventListener?.('change', (e) => {
    LL.s.reduced = e.matches;
    LL.emit({ reduced: 1 });
  });
  const subs = [];
  LL.on = (f) => subs.push(f);
  LL.emit = (change) => {
    for (const f of subs) f(change);
  };
  LL.day = () => LL.byDate?.[LL.s.day] || LL.latest;

  /* mode: push for a choice, burst for repeated steps, none while dragging, replace to tidy up */
  LL.go = (patch, mode = 'push', extra = {}) => {
    const was = { ...LL.s },
      change = {};
    if (patch.day !== undefined && patch.day === LL.latest?.date) patch.day = null;
    if (patch.day !== undefined && !('vs' in patch)) patch.vs = null;
    if (patch.view && patch.view !== 'score' && !('vs' in patch)) patch.vs = null;
    if (!('notice' in patch)) patch.notice = '';
    for (const k in patch)
      if (LL.s[k] !== patch[k]) {
        LL.s[k] = patch[k];
        change[k] = 1;
      }
    if (Object.keys(change).length) LL.emit({ ...change, was, ...extra });
    LL.address(mode);
  };
  LL.step = (n, mode = 'burst') => {
    const d = LL.days[LL.day().i + n];
    if (d) LL.go({ day: d.date }, mode);
  };
  LL.month = (n) => {
    const i = LL.day().i,
      k = LL.months.findIndex((m) => i >= m.i0 && i < m.i1) + n,
      m = LL.months[k];
    if (m) LL.go({ day: LL.days[m.i0].date }, 'burst');
  };

  /* ---------- statuses: name, color, sign. never color alone */
  LL.ST = [
    ['open', 'Open', 'M5 10.5l3.2 3.2L15 7'],
    ['closed', 'Closed', 'M6.5 6.5l7 7M13.5 6.5l-7 7'],
    ['hold', 'On hold', 'M5.5 10h9'],
    ['expected', 'Expected', 'M10 5.5v9M5.5 10h9'],
    ['none', 'No data', ''],
  ];
  LL.STN = Object.fromEntries(LL.ST.map((s) => [s[0], s[1]]));
  LL.col = { open: '#36B77E', closed: '#FF653F', hold: '#FFC85C', expected: '#8E8CB0', none: '#C9C6DC' };
  LL.icon = (st, cls = 'ic') =>
    st === 'none'
      ? `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10H17" stroke="currentColor" stroke-width="5" stroke-dasharray="2.5 2.5"/></svg>`
      : `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="${LL.col[st]}"/><path d="${LL.ST.find((x) => x[0] === st)[2]}" fill="none" stroke="#16115E" stroke-width="2.4" stroke-linecap="round"/></svg>`;

  /* ---------- words */
  const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  LL.fmt = (iso, kind = 'long') => {
    const d = new Date(iso + 'T12:00:00Z'),
      m = MO[d.getUTCMonth()],
      n = d.getUTCDate(),
      w = WD[d.getUTCDay()];
    return {
      long: `${w}, ${m} ${n}`,
      short: `${w.slice(0, 3)}, ${m.slice(0, 3)} ${n}`,
      md: `${m} ${n}`,
      s: `${m.slice(0, 3)} ${n}`,
      m,
      d: String(n),
      y: `${m} ${n}, ${d.getUTCFullYear()}`,
    }[kind];
  };
  const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  LL.num = (n) => NUM[n] || String(n);
  LL.Num = (n) => LL.num(n).replace(/^./, (c) => c.toUpperCase());
  LL.p = (n) => n.toFixed(1);
  LL.pc = (v) => `${LL.p(v)}<i>%</i>`;
  LL.ft = (n) => n.toLocaleString('en-US');
  LL.clock = (m) => {
    const h = Math.floor(m / 60);
    return ((h + 11) % 12) + 1 + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
  };
  LL.names = (ids) => {
    const n = ids.map((i) => LL.L[i].name);
    return n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + ' and ' + n.at(-1);
  };
  LL.openDays = (n) => `${n} ${n === 1 ? 'day' : 'days'} open`;
  /* a share that is not quite zero or all must never read as zero or all */
  LL.pct0 = (f) => {
    const v = f * 100;
    return f > 0 && v < 1 ? 'under 1' : f < 1 && v > 99 ? 'over 99' : String(Math.round(v));
  };
  LL.word = (d, id) =>
    ({
      full: 'Open all day',
      part: `Open ${LL.pct0(d.frac[id])}% of the day`,
      closed: 'Did not run',
      notyet: 'Not opened yet',
      nodata: 'No data',
    })[d.st[id]] + (d.gap[id] ? ', gap in checks' : '');
  LL.ranText = (r) =>
    r.days ? `Ran ${r.days} of ${LL.openDays(LL.days.length)}` : LL.past ? 'Did not open this season' : 'Hasn’t opened yet this season';
  LL.ranOf = (d) => `${LL.Num(d.ran)} of ${LL.num(LL.lifts.length)} lifts ran`;
  LL.dayText = (d) => `${LL.fmt(d.date)}. Daily Lift Score ${LL.p(d.pct)}%. ${LL.ranOf(d)}.`;

  /* ---------- lines and paths */
  LL.cum = (P) => {
    const s = [0];
    for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return s;
  };
  LL.at = (P, t, S = LL.cum(P)) => {
    const len = S.at(-1) * t;
    let i = 1;
    while (i < S.length - 1 && S[i] < len) i++;
    const u = (len - S[i - 1]) / (S[i] - S[i - 1] || 1);
    return [LL.lerp(P[i - 1][0], P[i][0], u), LL.lerp(P[i - 1][1], P[i][1], u)];
  };
  LL.sub = (P, a, b, S = LL.cum(P)) => {
    const o = [LL.at(P, a, S)];
    for (let i = 1; i < P.length - 1; i++) {
      const t = S[i] / S.at(-1);
      if (t > a && t < b) o.push(P[i]);
    }
    o.push(LL.at(P, b, S));
    return o;
  };
  LL.path = (P) => 'M' + P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');

  /* ---------- kept on this device only */
  LL.mem = {
    get: (k) => {
      try {
        return localStorage.getItem('ll-' + k);
      } catch {
        return null;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem('ll-' + k, v);
      } catch {
        /* private mode or full. the page works without it */
      }
    },
  };

  /* ---------- speaking. one quiet announcement after things settle, never one per day passed */
  let sayTimer, sayFrame;
  const unsay = () => {
    clearTimeout(sayTimer);
    cancelAnimationFrame(sayFrame);
  };
  LL.say = (s, ms = LL.M.quiet) => {
    unsay();
    sayTimer = setTimeout(() => {
      const e = LL.$('#say');
      e.textContent = '';
      /* a function is read at the moment of speaking, so it can only describe what is on screen then */
      sayFrame = requestAnimationFrame(() => {
        e.textContent = typeof s === 'function' ? s() : s;
      });
    }, ms);
  };
  /* drop whatever is waiting, and clear what was said, when its subject has left the screen */
  LL.hush = () => {
    unsay();
    LL.$('#say').textContent = '';
  };
  LL.toast = (s) => {
    const t = LL.$('#toast');
    t.hidden = false;
    t.textContent = s;
    clearTimeout(t._t);
    t._t = setTimeout(() => {
      t.hidden = true;
    }, 4200);
    return t;
  };
})();
