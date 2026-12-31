/* The record: turns the scoring block's own output into what the page draws.
   Scores, averages, ranks and shares come from window.LEDGER.score() in app.js. This file only
   rearranges them. If its parts ever stop rebuilding a published score, it refuses to draw. */
(() => {
  const LL = window.LL;
  const CODE = { open: 'o', closed: 'c', hold: 'h', expected: 'e', none: 'n' };
  const NAME = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k]));

  /* seasons run August 1 to July 31, the same line the scoring block draws */
  LL.seasonOf = (iso) => {
    const y = +iso.slice(0, 4);
    return +iso.slice(5, 7) >= 8 ? y : y - 1;
  };

  /* raw day files and lift list in, plain record out. small enough to keep on the device */
  LL.publish = (raw, lifts) => {
    const s = window.LEDGER.score(raw, lifts);
    const big = s.rows.map((r) => ({ id: r.id, name: r.name, vertical: r.vertical })).sort((a, b) => b.vertical - a.vertical);
    const history = s.history.filter((h) => h.pct != null).sort((a, b) => (a.date < b.date ? -1 : 1));
    const replay = {};
    const days = history.map((h) => {
      const segs = {};
      let feet = 0,
        sum = 0;
      for (const l of big) if (h.segs[l.id]) feet += l.vertical;
      for (const l of big) {
        const g = h.segs[l.id] || [];
        const all = g.reduce((a, q) => a + q[1], 0),
          open = g.reduce((a, q) => a + (q[0] === 'open' ? q[1] : 0), 0);
        segs[l.id] = g.map((q) => CODE[q[0]] + q[1]).join('');
        if (all) sum += ((100 * l.vertical) / feet) * (open / all);
      }
      if (Math.abs(sum - h.pct) > 1e-9) throw new Error('The parts do not rebuild the score for ' + h.date);
      const good = h.checks.filter((c) => !c.o.err && Object.keys(c.lifts).length);
      const w = {};
      for (const l of s.big) {
        const v = window.LEDGER.scheduled(l, good);
        if (v && h.segs[l.id]) w[l.id] = v.join('-');
      }
      const span = Object.values(w).map((v) => v.split('-').map(Number));
      const lo = Math.min(...span.map((v) => v[0])),
        hi = Math.max(...span.map((v) => v[1]));
      replay[h.date] = { t: good.map((c) => c.t).filter((t) => t >= lo && t < hi), w };
      return { date: h.date, pct: h.pct, ran: h.ran.length, segs };
    });
    return {
      season: s.eff,
      label: s.label,
      lifts: big,
      days,
      replay,
      rows: s.rows.map((r) => ({ id: r.id, pct: r.pct, days: r.days, share: r.share })),
    };
  };

  /* a record that came ready made is trusted only if it adds up: every day rebuilt from its own parts, then the season */
  LL.sound = (r) => {
    try {
      let sum = 0,
        last = '';
      for (const d of r.days) {
        let feet = 0,
          pts = 0;
        if (!(d.date > last) || !r.replay[d.date]) return false;
        last = d.date;
        for (const l of r.lifts) if (d.segs[l.id]) feet += l.vertical;
        for (const l of r.lifts) {
          let all = 0,
            open = 0;
          for (const m of (d.segs[l.id] || '').matchAll(/([a-z])(\d+)/g)) {
            all += +m[2];
            if (m[1] === CODE.open) open += +m[2];
          }
          if (all) pts += ((100 * l.vertical) / feet) * (open / all);
        }
        if (!(Math.abs(pts - d.pct) < 1e-9)) return false;
        sum += d.pct;
      }
      return r.days.length > 0 && Math.abs(sum / r.days.length - r.season) < 1e-9 && r.rows.length === r.lifts.length;
    } catch {
      return false;
    }
  };

  /* record in, everything the page asks for out. missing: published dates whose files did not load */
  LL.use = (rec, missing = []) => {
    LL.rec = rec;
    LL.missing = missing;
    LL.season = missing.length ? null : rec.season;
    LL.label = rec.label;
    LL.lifts = rec.lifts;
    LL.total = rec.lifts.reduce((a, l) => a + l.vertical, 0);
    LL.tallest = Math.max(...rec.lifts.map((l) => l.vertical));
    LL.L = Object.fromEntries(rec.lifts.map((l) => [l.id, { ...l, w: l.vertical / LL.total }]));
    LL.replay = rec.replay;
    const seen = new Set();
    let best = -1,
      everyLift = false;
    LL.days = rec.days.map((d, i) => {
      const segs = {},
        min = {},
        frac = {},
        pts = {},
        st = {},
        gap = {},
        sorted = {},
        first = [];
      const feet = rec.lifts.reduce((a, l) => a + (d.segs[l.id] ? l.vertical : 0), 0);
      for (const l of rec.lifts) {
        const g = [...(d.segs[l.id] || '').matchAll(/([a-z])(\d+)/g)].map((m) => [NAME[m[1]], +m[2]]);
        const T = g.reduce((a, s) => a + s[1], 0);
        const of = (k) => g.reduce((a, s) => a + (s[0] === k ? s[1] : 0), 0);
        const open = of('open'),
          none = of('none');
        min[l.id] = g;
        segs[l.id] = T ? g.map((s) => [s[0], s[1] / T]) : [['none', 1]];
        frac[l.id] = T ? open / T : 0;
        pts[l.id] = T ? ((100 * l.vertical) / feet) * (open / T) : 0;
        if (open > 0 && !seen.has(l.id)) {
          seen.add(l.id);
          first.push(l.id);
        }
        st[l.id] =
          !T || none === T ? 'nodata' : open === T ? 'full' : open > 0 ? 'part' : seen.has(l.id) || missing.length ? 'closed' : 'notyet';
        gap[l.id] = none > 0 && none < T;
        sorted[l.id] = LL.ST.map(([k]) => [k, segs[l.id].reduce((a, s) => a + (s[0] === k ? s[1] : 0), 0)]).filter((s) => s[1] > 0);
      }
      const high = d.pct > best + 1e-9;
      if (high) best = d.pct;
      const all = d.ran === rec.lifts.length,
        firstAll = all && !everyLift;
      everyLift ||= all;
      return {
        date: d.date,
        i,
        pct: d.pct,
        ran: d.ran,
        segs,
        min,
        frac,
        pts,
        st,
        gap,
        sorted,
        all,
        firstAll,
        changed: rec.lifts.some((l) => min[l.id].length > 1),
        first: i ? first : [],
        high: i > 0 && high,
      };
    });
    LL.byDate = Object.fromEntries(LL.days.map((d) => [d.date, d]));
    LL.latest = LL.days.at(-1) || null;
    LL.rows = Object.fromEntries(rec.rows.map((r) => [r.id, { ...r, ...LL.L[r.id] }]));
    LL.rank = rec.rows.map((r) => LL.rows[r.id]);
    LL.months = [];
    for (const d of LL.days) {
      const k = d.date.slice(0, 7);
      let m = LL.months.at(-1);
      if (!m || m.k !== k) LL.months.push((m = { k, i0: d.i }));
      m.i1 = d.i + 1;
    }
    /* three weeks without an open day: talk about the winter in the past tense */
    LL.past = !!LL.latest && (Date.parse(window.LEDGER.pacific().date) - Date.parse(LL.latest.date)) / 864e5 > 21;
  };
  /* another day with the same number of lifts and a clearly different score. the best question the page can raise */
  LL.twin = (d) =>
    LL.days
      .filter((x) => x !== d && x.ran === d.ran && Math.abs(x.pct - d.pct) >= 5)
      .sort((a, b) => Math.abs(b.pct - d.pct) - Math.abs(a.pct - d.pct))[0];
})();
