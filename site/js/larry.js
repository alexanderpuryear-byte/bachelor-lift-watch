/* Larry. He speaks after the chair has stopped, and only when the record gives him a reason.
   Never about holds, closures, gaps or errors. */
(() => {
  const LL = window.LL,
    S = LL.s;
  /* a fraction in words, only when the number is really beside it */
  const part = (f) => {
    for (const [v, w] of [[1 / 4, 'a quarter'], [1 / 3, 'a third'], [1 / 2, 'half']])
      if (Math.abs(f - v) < 0.02) return (f < v - 0.0005 ? 'almost ' : f > v + 0.0005 ? 'just over ' : '') + w;
    return LL.pct0(f) + '%';
  };
  const avgTo = (i) => LL.days.slice(0, i + 1).reduce((a, x) => a + x.pct, 0) / (i + 1);
  const idle = (d) => LL.lifts.filter((l) => !(d.frac[l.id] > 0));
  /* nearly everything that ran, ran all day, and the score still looks low. the lifts that didn't run are why */
  const gap = (d) => {
    const off = idle(d),
      w = off.reduce((a, l) => a + LL.L[l.id].w, 0),
      on = LL.lifts.filter((l) => d.frac[l.id] > 0);
    return on.length >= 5 && off.length && off.length < 4 && w >= 0.25 && on.every((l) => d.frac[l.id] >= 0.9) ? { on, off, w } : null;
  };
  const NICE = [50, 100, 150, 200];

  /* one thing worth knowing about a day, or nothing. everything is worked out from that day and the days before it,
     never from what came later. it says what the record shows, and never why a lift did or didn't run */
  let book = [],
    bookOf = null;
  LL.noticed = (d) => {
    if (LL.missing.length) return null;
    if (bookOf !== LL.rec) {
      bookOf = LL.rec;
      book = [];
      for (const x of LL.days) book.push(notice(x));
    }
    return book[d.i];
  };
  const notice = (d) => {
    const n = d.i + 1;
    if (d.firstAll) return { kind: 'all', t: `All ${LL.num(LL.lifts.length)}, for the first time this season. I ran out of column.` };
    if (NICE.includes(n)) return { kind: 'mile', t: `${n} days open. I have started another pencil.` };
    if (d.first.length)
      return {
        kind: 'first',
        t: `${LL.names(d.first)}, first day open this season. ${d.first.length > 1 ? 'I sharpened the pencil.' : 'I turned to a new line.'}`,
      };
    if (d.high && n > 4) return { kind: 'high', t: 'The highest score so far. I checked it twice.' };
    const before = LL.days.slice(0, d.i),
      twin = before.filter((x) => x.ran === d.ran && Math.abs(x.pct - d.pct) >= 20).at(-1);
    /* the same kind of remark at most once in ten open days */
    if (twin && !book.slice(-10).some((x) => x?.kind === 'twin'))
      return {
        kind: 'twin',
        t: `${LL.Num(d.ran)} ${d.ran === 1 ? 'lift' : 'lifts'} ran on ${LL.fmt(twin.date, 'md')} too. That day scored ${LL.p(twin.pct)}%.`,
      };
    const g = gap(d);
    if (g) {
      const p = d.i && gap(LL.days[d.i - 1]),
        told = p && p.off.map((l) => l.id).join() === g.off.map((l) => l.id).join();
      /* said once for a run of days like this, and again on the newest day, where someone new is likely to be standing */
      if (!told || d === LL.latest) {
        const m = g.off.length,
          all = g.on.every((l) => d.frac[l.id] > 1 - 1e-9),
          never = g.off.every((l) => d.st[l.id] === 'notyet'),
          who = m === 1 ? 'It' : m === 2 ? 'Neither' : 'None of them';
        return {
          kind: 'gap',
          t: `${LL.Num(g.on.length)} lifts ran for ${all ? '' : 'nearly '}the entire day. ${LL.names(g.off.map((l) => l.id))} ${m === 1 ? 'carries' : 'carry'} ${part(g.w)} of the possible score. ${
            never
              ? d === LL.latest && !LL.past
                ? m === 1 ? 'It hasn’t opened this season.' : `${who} has opened this season.`
                : m === 1 ? 'It hadn’t opened yet.' : `${who} had opened yet.`
              : m === 1 ? 'It didn’t run.' : `${who} ran.`
          }`,
        };
      }
    }
    if (n >= 10 && n % 10 === 0) {
      const ever = LL.lifts.filter((l) => LL.days.slice(0, n).every((x) => x.frac[l.id] > 0)).map((l) => l.id);
      if (ever.length && ever.length < 4) return { kind: 'every', t: `${LL.names(ever)} ran on every one of the first ${n} open days.` };
    }
    if (n > 5) {
      const a = avgTo(d.i - 1),
        b = avgTo(d.i);
      if (Math.abs(b - a) >= 2) return { kind: 'move', t: `This day moved the season average from ${LL.p(a)}% to ${LL.p(b)}%.` };
    }
    return null;
  };
  /* what he says out loud on the snow: his own lines, and a hello to someone coming back to a new entry, once, on this device.
     the plain observations stay on the page below */
  const line = (d) => {
    const k = LL.noticed(d);
    if (k && ['all', 'mile', 'first', 'high'].includes(k.kind)) return k;
    const last = LL.mem.get('entry');
    if (!LL.missing.length && d === LL.latest && last && last < d.date) return { kind: 'new', t: `${LL.fmt(d.date, 'md')} is in. I used the good pen.` };
    return null;
  };
  let timer;
  LL.larry = (now, scrub) => {
    clearTimeout(timer);
    /* blank under a moving hand. its height would move everything below it on every day passed */
    if (LL.day()) LL.txt(LL.$('#note'), scrub || S.ui === 'drag' ? '' : LL.noticed(LL.day())?.t || '');
    const f = LL.$('#larry'),
      c = f.querySelector('figcaption'),
      d = LL.day(),
      k = d && S.view === 'mountain' && !S.lift ? line(d) : null;
    if (c._d === d?.date && k) return;
    c._d = null;
    f.classList.remove('says');
    if (!k) {
      if (d && d === LL.latest) LL.mem.set('entry', d.date);
      return;
    }
    timer = setTimeout(
      () => {
        c._d = d.date;
        c.innerHTML = `<span></span>${k.kind !== 'mile' && k.kind !== 'first' ? '<svg viewBox="0 0 200 10" aria-hidden="true" preserveAspectRatio="none"><path pathLength="1" d="M3 6C40 2 70 8 104 5S170 3 197 6"/></svg>' : ''}`;
        c.firstChild.textContent = k.t;
        f.classList.add('says');
        if (d === LL.latest) LL.mem.set('entry', d.date);
      },
      now ? 0 : LL.M.quiet,
    );
  };
})();
