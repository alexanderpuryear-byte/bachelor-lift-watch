/* REVIEW ONLY. A bar on top of the real page that swaps the clock and the data files. Loaded before the page's own scripts.
   Needs scenarios.js and snapshot.js (written by pack.mjs). */
(() => {
  const { S, server } = window.LLScenarios,
    SNAP = window.LL_SNAPSHOT,
    D0 = Date,
    F0 = window.fetch.bind(window);
  const EXTRA = {
    again: {
      title: 'Return visit, files down',
      note: 'You came yesterday. Today nothing loads. The last whole ledger shows, with its date.',
    },
  };
  let key = 'real',
    srv,
    base = 0,
    from = 0;
  const load = (k) => {
    key = k;
    srv = server(k === 'again' ? 'real' : k, SNAP.days, SNAP.lifts, SNAP.quotes);
    base = D0.parse(srv.now);
    from = D0.now();
  };
  const now = () => base + (D0.now() - from);
  window.Date = class extends D0 {
    constructor(...a) {
      if (a.length) super(...a);
      else super(now());
    }
    static now() {
      return now();
    }
  };
  window.fetch = async (u, o) => {
    const p = String(u.url || u);
    if (!/(^|\/)data\/[\w/-]+\.json/.test(p)) return F0(u, o);
    const r = srv.reply(p);
    await new Promise((z) => setTimeout(z, r.delay || 30));
    return new Response(r.body, { status: r.status });
  };
  try {
    localStorage.removeItem('ll-record-1');
  } catch {
    /* nothing kept */
  }
  load('real');
  addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div'),
      all = { ...S, ...EXTRA };
    bar.id = 'rv';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Review mode');
    bar.innerHTML = `<label>Review <select id="rvs">${Object.entries(all)
      .map(([k, s]) => `<option value="${k}">${s.title}${s.simulated ? ' (simulated)' : ''}</option>`)
      .join('')}</select></label><label><input type="checkbox" id="rvm">Reduce motion</label><p id="rvn"></p>`;
    document.body.prepend(bar);
    const root = document.documentElement,
      fit = () => root.style.setProperty('--rv', bar.offsetHeight + 'px');
    root.classList.add('rv');
    const say = () => {
      const s = all[key];
      bar.querySelector('#rvn').textContent = s.note;
      root.classList.toggle('simd', !!s.simulated);
      fit();
    };
    addEventListener('resize', fit);
    say();
    const fresh = () => {
      Object.assign(LL.s, { day: null, lift: null, view: 'mountain', vs: null, load: 'loading' });
      Object.assign(LL.src, { state: 'none', now: null, quietToday: false });
      document.getElementById('rp').hidden = true;
      try {
        history.replaceState(null, '', location.pathname);
      } catch {
        /* a frame may refuse */
      }
    };
    bar.querySelector('#rvs').onchange = async (e) => {
      LL.closeReplay?.();
      LL.mem.set('record-1', '');
      load(e.target.value);
      say();
      fresh();
      await LL.load();
      if (key === 'again') {
        srv = { ...srv, reply: () => ({ status: 503, body: '' }) };
        fresh();
        await LL.load();
      }
      scrollTo(0, 0);
      if (key === 'turning') setTimeout(() => LL.check(), 26500);
    };
    bar.querySelector('#rvm').onchange = (e) => {
      LL.s.reduced = e.target.checked;
      LL.emit({ reduced: 1 });
    };
  });
})();
