/* Links: every state worth sending has an address that works on GitHub Pages, such as
   #2026-12-24-northwest-score. Letters, digits and hyphens only. */
(() => {
  const LL = window.LL,
    VIEWS = ['score', 'replay', 'season'];
  /* addresses the first version of the site used */
  const OLD = { top: '', days: '', lifts: 's-lifts', larry: 's-larry', instagram: 's-larry', talk: 's-day' };
  const PAGE = { how: 'methodology/', math: 'methodology/', notes: 'methodology/#limits' };

  LL.slug = (s = LL.s, pin) =>
    [pin && LL.latest ? LL.day().date : s.day, s.lift, s.view !== 'mountain' && s.view].filter(Boolean).join('-');
  LL.parse = (hash) => {
    let r = hash.replace(/^#/, '').toLowerCase(),
      bad = '';
    const o = { day: null, lift: null, view: 'mountain', vs: null, notice: '' };
    if (!r) return o;
    if (PAGE[r]) return { ...o, leave: PAGE[r] };
    if (r in OLD || /^s-(day|lifts|sum|larry)$/.test(r)) return { ...o, section: OLD[r] ?? r };
    const m = /^(\d{4}-\d{2}-\d{2})(?:-|$)/.exec(r);
    if (m) {
      r = r.slice(m[0].length);
      if (LL.byDate[m[1]]) o.day = m[1] === LL.latest.date ? null : m[1];
      else bad = 'day';
    } else if (/^\d/.test(r)) {
      r = r.replace(/^[\d-]+/, '');
      bad = 'day';
    }
    const l = LL.lifts.find((x) => r === x.id || r.startsWith(x.id + '-'));
    if (l) {
      o.lift = l.id;
      r = r.slice(l.id.length + 1);
    }
    if (VIEWS.includes(r)) o.view = r;
    else if (r) bad ||= 'link';
    /* one sentence for every date that is not in the published record. it never says why */
    if (bad === 'day') {
      o.notice = 'That day isn’t in the published ledger. Here is the latest one that is.';
      if (o.view === 'replay') o.view = 'mountain';
    } else if (bad) o.notice = 'That link didn’t match anything. Here is the latest day.';
    return o;
  };

  let burst = 0;
  LL.address = (mode) => {
    if (mode === 'none') return;
    const h = LL.slug();
    /* so the way back from How It Works leads to the same day */
    try {
      sessionStorage.setItem('ll-back', h);
    } catch {
      /* private mode. it leads to the latest day instead */
    }
    if (h === location.hash.slice(1)) return;
    if (mode === 'burst') {
      const t = performance.now();
      mode = t - burst < 1500 ? 'replace' : 'push';
      burst = t;
    }
    try {
      const u = location.pathname + location.search + (h ? '#' + h : '');
      if (mode === 'push') {
        if (h) location.hash = h;
        else history.pushState(null, '', u);
      } else history.replaceState(null, '', u);
    } catch {
      /* some viewers lock the address. the page works without it */
    }
  };
  LL.route = () => {
    if (!LL.latest || location.hash.slice(1) === LL.slug()) return;
    const { leave, section, ...o } = LL.parse(location.hash);
    if (leave) {
      location.href = leave;
      return;
    }
    if (section !== undefined) {
      LL.jump(section);
      return;
    }
    LL.go(o, 'replace', { route: 1 });
  };
  addEventListener('hashchange', LL.route);
  addEventListener('popstate', LL.route);

  /* a copied link always names its day, so it still means the same day tomorrow */
  LL.link = () => (LL.BASE || location.href.split('#')[0]) + (LL.slug(LL.s, true) ? '#' + LL.slug(LL.s, true) : '');
  LL.titleOf = () => {
    const s = LL.s,
      d = LL.day(),
      l = s.lift && LL.L[s.lift];
    if (!d) return 'The Lift Ledger | Mt. Bachelor Lift Tracker';
    const day = LL.fmt(d.date, 'md');
    const t =
      s.view === 'replay'
        ? `Replay ${day}`
        : s.view === 'season'
          ? 'How the season adds up'
          : s.view === 'score'
            ? `How ${day} adds up`
            : l && s.day
              ? `${l.name}, ${day}`
              : l
                ? `${l.name} this season`
                : s.day
                  ? `${day}, ${LL.p(d.pct)}%`
                  : '';
    return t ? t + ' | The Lift Ledger' : 'The Lift Ledger | Mt. Bachelor Lift Tracker';
  };
})();
