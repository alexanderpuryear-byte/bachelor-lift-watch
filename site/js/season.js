/* The season average. Every open day counts the same: what sits above the line fills what is missing below it. */
(() => {
  const LL = window.LL,
    { $: q, el, clamp, lerp, E, M } = LL,
    S = LL.s,
    A = {};
  let on = false,
    stop;

  LL.drawSeason = () => {
    const days = LL.days,
      box = q('#avg'),
      avg = LL.season;
    q('#s-sum').classList.toggle('none', avg == null);
    box.innerHTML = '';
    A.pieces = null;
    A.sel = null;
    if (avg == null) {
      LL.txt(q('#sum'), 'The average needs every day. It comes back when they have all loaded.');
      return;
    }
    const s = el('svg', {}, box),
      w = s.clientWidth,
      h = s.clientHeight,
      n = days.length,
      mob = innerWidth < 900;
    if (!w) return;
    const nums = n <= 20 && !mob;
    const cap = mob ? w / Math.max(n, 8) : Math.min((w - 230) / Math.max(n, 4), 76);
    const bot = h - (n <= 20 ? 26 : 22),
      top = Math.max(60, Math.ceil(Math.max(...days.map((d) => d.pct)) / 5) * 5),
      H = bot - 26;
    const Y = (v) => bot - (H * v) / top,
      bw = cap - (cap > 12 ? 2 : cap > 5 ? 1 : 0);
    Object.assign(A, { cap, bw, Y, bot, pieces: [], n });
    for (const m of LL.months)
      if ((m.i1 - m.i0) * cap > 30 || n < 4)
        el('text', { x: m.i0 * cap, y: h - 4, class: 'mo' }, s).textContent = nums ? '' : LL.fmt(m.k + '-01', 'm').slice(0, 3);
    /* the parts that move, matched from the left, so every bit above the line is used exactly once */
    const up = days.filter((d) => d.pct > avg).map((d) => ({ i: d.i, left: d.pct - avg, base: avg }));
    const dn = days.filter((d) => d.pct < avg).map((d) => ({ i: d.i, left: avg - d.pct, base: d.pct }));
    let u = 0,
      v = 0;
    while (u < up.length && v < dn.length) {
      const x = Math.min(up[u].left, dn[v].left);
      if (x > 1e-9) A.pieces.push({ f: up[u].i, t: dn[v].i, v: x, y0: up[u].base, y1: dn[v].base });
      up[u].base += x;
      dn[v].base += x;
      up[u].left -= x;
      dn[v].left -= x;
      if (up[u].left < 1e-9) u++;
      if (dn[v].left < 1e-9) v++;
    }
    let base = '',
      ghost = '';
    for (const d of days) {
      const x = d.i * cap;
      base += `M${x.toFixed(2)} ${bot}V${Y(Math.min(d.pct, avg)).toFixed(2)}h${bw.toFixed(2)}V${bot}z`;
      ghost += `M${(x + 0.75).toFixed(2)} ${bot}V${Y(d.pct).toFixed(2)}h${Math.max(0.5, bw - 1.5).toFixed(2)}V${bot}`;
    }
    const g0 = el('linearGradient', { id: 'rock', x1: 0, y1: 0, x2: 0, y2: 1, gradientUnits: 'userSpaceOnUse' }, el('defs', {}, s));
    g0.setAttribute('y1', Y(avg));
    g0.setAttribute('y2', bot);
    el('stop', { offset: 0, 'stop-color': '#7A74D6' }, g0);
    el('stop', { offset: 1, 'stop-color': '#37309E' }, g0);
    el('path', { d: base, class: 'rock' }, s);
    const g = el('g', {}, s);
    for (const p of A.pieces) p.e = el('rect', { class: 'over', width: bw, height: Math.max(0.4, (H * p.v) / top + 0.7) }, g);
    A.ghost = el('path', { d: ghost, class: 'under' }, s);
    A.sel = el('path', { class: 'asel' }, s);
    el('path', { d: `M0 ${Y(avg)}H${n * cap + (mob ? 0 : 18)}`, class: 'aln' }, s);
    if (!mob) {
      el('text', { x: n * cap + 30, y: Y(avg) + 22, class: 'big' }, s).textContent = LL.p(avg) + '%';
      el('text', { x: n * cap + 32, y: Y(avg) + 50, class: 'av' }, s).textContent = 'Season Lift Score';
    }
    if (nums)
      for (const d of days) {
        el('text', { x: d.i * cap + bw / 2, y: Y(Math.max(d.pct, avg)) - 8, 'text-anchor': 'middle', class: 'av' }, s).textContent = LL.p(
          d.pct,
        );
        el('text', { x: d.i * cap + bw / 2, y: h - 6, 'text-anchor': 'middle', class: 'mo' }, s).textContent = LL.fmt(d.date, 'd');
      }
    q('#lev').parentNode.hidden = n < 2;
    level(S.level);
    LL.markSeason();
    s.onclick = (e) => {
      const d = days[Math.floor((e.clientX - s.getBoundingClientRect().left) / cap)];
      if (d) LL.go({ day: d.date });
    };
  };

  const level = (u) => {
    S.level = u;
    if (!A.pieces) return;
    const N = A.pieces.length;
    A.pieces.forEach((p, i) => {
      const t = E.inout(clamp(u * 1.4 - (0.4 * i) / Math.max(1, N - 1)));
      LL.attr(p.e, 'x', lerp(p.f * A.cap, p.t * A.cap, t).toFixed(2));
      LL.attr(p.e, 'y', (lerp(A.Y(p.y0 + p.v), A.Y(p.y1 + p.v), t) - Math.sin(Math.PI * t) * 10).toFixed(2));
    });
    A.ghost.style.opacity = u;
  };

  LL.markSeason = () => {
    const d = LL.day();
    if (!A.sel) return;
    const w = Math.max(6, A.bw).toFixed(1);
    LL.attr(A.sel, 'd', `M${(d.i * A.cap + Math.min(0, A.bw / 2 - 3)).toFixed(1)} ${A.bot + 3}h${w}v3h-${w}z`);
    LL.attr(
      q('#avg'),
      'aria-label',
      `${LL.openDays(A.n)}, one column each. The average is ${LL.p(LL.season)}%. ${LL.fmt(d.date, 'md')} is selected, ${LL.p(d.pct)}%.`,
    );
    /* above, below or level at the one decimal everyone can see */
    const avg1 = +LL.p(LL.season),
      above = LL.days.filter((x) => +LL.p(x.pct) > avg1).length,
      below = LL.days.filter((x) => +LL.p(x.pct) < avg1).length,
      level = LL.days.length - above - below;
    LL.txt(
      q('#sum'),
      LL.days.length === 1
        ? 'One day so far, so the season is that day.'
        : !above && !below
          ? 'Every day so far scored the same. Every open day counts equally.'
          : `${LL.Num(above)} ${above === 1 ? 'day' : 'days'} scored above the season average. ${LL.Num(below)} scored below it.${level ? ` ${LL.Num(level)} matched it.` : ''} Every open day counts equally.`,
    );
    LL.html(
      q('#trio'),
      [
        [LL.past ? 'That season' : 'This season', LL.pc(LL.season), `Average of ${LL.days.length} open ${LL.days.length === 1 ? 'day' : 'days'}`],
        [LL.fmt(d.date, 'md'), LL.pc(d.pct), 'Daily Lift Score'],
        ['Lifts that ran', `${d.ran} <small>of ${LL.lifts.length}</small>`, `Open at least once on ${LL.fmt(d.date, 'md')}`],
      ]
        .map(([k, n, w]) => `<div><dt>${k}</dt><dd class="n">${n}</dd><dd>${w}</dd></div>`)
        .join(''),
    );
  };
  /* why there is no season total right now */
  LL.seasonGap = () => {
    const m = LL.missing || [];
    return `${m.length === 1 ? LL.fmt(m[0], 'md') : `${LL.Num(m.length)} days`} didn’t load, so there is no season score right now. The days shown are complete.`;
  };

  LL.levelTo = (yes, now) => {
    on = yes;
    if (stop) stop();
    const a = S.level,
      u = yes ? 1 : 0;
    q('#lev').setAttribute('aria-pressed', String(yes));
    LL.txt(q('#lev span'), yes ? 'Show the daily scores' : 'See how they average out');
    LL.txt(q('#lvn'), yes ? 'A demonstration. The dashed outlines are the recorded scores. They haven’t changed.' : '');
    if (now) level(u);
    else stop = LL.tween(M.level * Math.max(0.25, Math.abs(u - a)), (t) => level(lerp(a, u, t)), null, E.linear);
  };
  LL.levelled = () => on;
  q('#lev').onclick = () => LL.levelTo(!on);
})();
