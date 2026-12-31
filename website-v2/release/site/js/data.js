/* Data: reads the published files, checks them, and keeps the page current.
   Rules: never ask for a day before 5 PM Pacific that day. Never drop a day that failed to load.
   Show the last verified ledger, and say so, before showing a total that might be wrong. */
(() => {
  const LL = window.LL,
    EVERY = 5 * 60e3,
    KEY = 'record-1';
  /* pages one folder down read the same files */
  LL.HERE = document.body.classList.contains('doc') ? '../' : '';
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  /* same five minute cache step as the live site, for the files that change during the day */
  const stamp = () => '?t=' + Math.floor(Date.now() / EVERY);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const missing = (m) => Object.assign(new Error(m), { final: true });

  async function text(path, first) {
    for (let i = 0; ; i++) {
      try {
        const r = await ((i === 0 && first) || fetch(path, { priority: 'high', signal: AbortSignal.timeout?.(20000) }));
        if (r.status === 404 || r.status === 410) throw missing(path + ' is not there');
        if (!r.ok) throw new Error(path + ' answered ' + r.status);
        return await r.text();
      } catch (e) {
        if (e.final || i === 2) throw e;
        await wait(i ? 1500 : 400);
      }
    }
  }
  const early = (k) => {
    const p = window.LL_EARLY?.[k];
    if (p) delete window.LL_EARLY[k];
    return p;
  };
  async function lists() {
    const [a, b] = await Promise.all(['index', 'lifts'].map((f) => text(LL.HERE + `data/${f}.json${stamp()}`, early(f))));
    const dates = [...new Set(JSON.parse(a))].sort(),
      lifts = JSON.parse(b);
    if (!dates.every((d) => ISO.test(d))) throw new Error('The list of days is not a list of days');
    if (!Array.isArray(lifts) || !lifts.length || !lifts.every((l) => l.id && l.name && 'vertical' in l))
      throw new Error('The list of lifts is not complete');
    /* the scoring block's own 5 PM rule decides which dates exist at all */
    const open = window.LEDGER.publishedDays(
      dates.map((date) => ({ date })),
      window.LEDGER.pacific(),
    ).map((d) => d.date);
    return { dates: open, listed: dates, lifts, liftText: b };
  }
  const dayFile = async (date, fresh) => {
    const body = await text(LL.HERE + `data/days/${date}.json${fresh ? stamp() : ''}`),
      d = JSON.parse(body);
    if (d.date !== date || !d.obs || typeof d.obs !== 'object') throw new Error(date + ' is not a day');
    return { d, body };
  };

  /* a nightly summary, if this copy of the site has one. it is a head start and never the last word: the page shows it
     only when it covers exactly the published days, was made from this very lift list and adds up. every day file is
     still read and scored right after, and what they say wins */
  async function headStart(L) {
    const p = early('summary');
    if (!p) return null;
    try {
      const r = await Promise.race([p, wait(4000)]);
      if (!r?.ok) return null;
      const s = await r.json();
      return s.v === 1 && s.dates === L.dates.join() && s.lifts === L.liftText && LL.sound(s.rec) ? s.rec : null;
    } catch {
      return null;
    }
  }
  /* let the page paint and settle before reading a whole winter behind it */
  const settled = async () => {
    if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
    await wait(600);
  };

  /* one winter at a time. an older one loads only if the newest has no open day yet */
  async function full(L) {
    const seasons = [...new Set(L.dates.map(LL.seasonOf))].sort((a, b) => b - a),
      raw = [],
      lost = [];
    let last = '',
      rec = null;
    if (!seasons.length) rec = LL.publish([], L.lifts);
    for (const y of seasons) {
      const want = L.dates.filter((d) => LL.seasonOf(d) === y);
      const got = await Promise.allSettled(want.map((d) => dayFile(d, d === L.dates.at(-1))));
      got.forEach((g, i) => {
        if (g.status === 'rejected') lost.push(want[i]);
        else {
          raw.push(g.value.d);
          if (want[i] === L.dates.at(-1)) last = g.value.body;
        }
      });
      rec = LL.publish(raw, L.lifts);
      if (rec.days.length || lost.length) break;
    }
    const today = window.LEDGER.pacific().date,
      t = raw.find((d) => d.date === today);
    return {
      rec,
      missing: lost,
      sig: { dates: L.dates.join(), lifts: L.liftText, last },
      quietToday: !!t && !rec.days.some((d) => d.date === today),
    };
  }

  /* ---------- the last ledger this device saw whole */
  const keep = (r) => LL.mem.set(KEY, JSON.stringify({ rec: r.rec, dates: r.sig.dates, lifts: r.sig.lifts }));
  const kept = () => {
    try {
      const k = JSON.parse(LL.mem.get(KEY));
      return k?.rec?.days?.length ? k : null;
    } catch {
      return null;
    }
  };

  /* ---------- what the page is standing on. LL.src.state: live, checking, old, partial, none */
  LL.src = { state: 'none', now: null, quietToday: false };
  let busy = null;
  const put = (r, state) => {
    LL.src.state = state;
    LL.src.now = r;
    LL.src.quietToday = !!r.quietToday;
    LL.receive(r.rec, r.missing || []);
    LL.freshness();
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  LL.load = () =>
    (busy ||= run().finally(() => {
      busy = null;
    }));
  async function run() {
    const old = kept();
    let L;
    LL.src.checked = Date.now();
    try {
      L = await lists();
      /* the same days as last time: show them now, then read every file again behind the page */
      if (LL.src.state === 'none' && old && old.dates === L.dates.join() && old.lifts === L.liftText) put({ rec: old.rec }, 'checking');
      if (LL.src.state === 'none') {
        const s = await headStart(L);
        if (s) {
          put({ rec: s }, 'checking');
          await settled();
        }
      }
      const slow =
        LL.src.state === 'none' && old
          ? setTimeout(() => {
              if (LL.src.state === 'none') put({ rec: old.rec }, 'old');
            }, 6000)
          : 0;
      const r = await full(L);
      clearTimeout(slow);
      if (r.missing.length) return short(r, old);
      LL.src.sig = r.sig;
      if (r.rec.days.length) keep(r);
      if (LL.src.now && !LL.missing?.length && same(LL.rec, r.rec)) {
        LL.src.state = 'live';
        LL.src.quietToday = r.quietToday;
        LL.freshness();
      } else put(r, 'live');
    } catch (e) {
      console.warn('The Lift Ledger:', e.message);
      if (LL.src.now) {
        if (LL.src.state !== 'partial') LL.src.state = 'old';
        LL.freshness();
      } else if (old) put({ rec: old.rec }, 'old');
      else LL.fail();
    }
  }
  /* some day files did not arrive. the last whole ledger first, then the days we do have with no total */
  const short = (r, old) => {
    if (LL.src.now && LL.src.state !== 'partial') {
      LL.src.state = 'old';
      LL.freshness();
    } else if (!LL.src.now && old) put({ rec: old.rec }, 'old');
    else if (r.rec.days.length) put(r, 'partial');
    else LL.fail();
  };

  /* every five minutes while someone is looking: the two lists and the newest day. read it all again only if one changed */
  async function check() {
    if (busy || document.hidden) return;
    LL.src.checked = Date.now();
    LL.refreshGroup?.();
    if (LL.src.state !== 'live') return LL.load();
    try {
      const L = await lists(),
        s = LL.src.sig;
      if (L.dates.join() !== s.dates || L.liftText !== s.lifts) return LL.load();
      if (L.dates.length && (await dayFile(L.dates.at(-1), true)).body !== s.last) return LL.load();
      LL.freshness();
    } catch (e) {
      console.warn('The Lift Ledger:', e.message);
    }
  }
  LL.check = check;
  const due = () => {
    if (!document.hidden && Date.now() - (LL.src.checked || 0) >= EVERY - 1000) check();
  };
  setInterval(due, 30e3);
  document.addEventListener('visibilitychange', due);
  addEventListener('online', () => {
    if (LL.src.state !== 'live') LL.load();
  });
  /* wake at 5 PM Pacific. measured again each time, so a clock change overnight cannot shift it */
  const five = () => {
    const n = window.LEDGER.pacific(),
      left = window.LEDGER.PUBLISH_MIN - n.min;
    const ms = left > 0 ? left * 60e3 - (Date.now() % 60e3) + 1500 : Infinity;
    if (ms < 3600e3)
      setTimeout(() => {
        check();
        setTimeout(five, 60e3);
      }, ms);
    else setTimeout(five, Math.min(ms, 1800e3));
  };
  five();
})();
