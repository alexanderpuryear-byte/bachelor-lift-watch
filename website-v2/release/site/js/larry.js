/* Larry. He speaks after the chair has stopped, and only when the record gives him a reason.
   Never about holds, closures, gaps or errors. */
(() => {
  const LL = window.LL,
    S = LL.s;
  const line = (d) => {
    const n = d.i + 1;
    if (LL.missing.length) return null;
    if (d.firstAll) return { kind: 'all', t: `All ${LL.num(LL.lifts.length)}, for the first time this season. I ran out of column.` };
    if ([50, 100, 150, 200].includes(n)) return { kind: 'mile', t: `${n} days open. I have started another pencil.` };
    if (d.first.length)
      return {
        kind: 'first',
        t: `${LL.names(d.first)}, first day open this season. ${d.first.length > 1 ? 'I sharpened the pencil.' : 'I turned to a new line.'}`,
      };
    if (d.high && n > 4) return { kind: 'high', t: 'The highest score so far. I checked it twice.' };
    return null;
  };
  let timer;
  LL.larry = (now) => {
    clearTimeout(timer);
    const f = LL.$('#larry'),
      c = f.querySelector('figcaption'),
      d = LL.day(),
      k = d && S.view === 'mountain' && !S.lift ? line(d) : null;
    if (c._d === d?.date && k) return;
    c._d = null;
    f.classList.remove('says');
    LL.txt(LL.$('#note'), '');
    if (!k) return;
    timer = setTimeout(
      () => {
        c._d = d.date;
        c.innerHTML = `<span></span>${k.kind === 'high' || k.kind === 'all' ? '<svg viewBox="0 0 200 10" aria-hidden="true" preserveAspectRatio="none"><path pathLength="1" d="M3 6C40 2 70 8 104 5S170 3 197 6"/></svg>' : ''}`;
        c.firstChild.textContent = k.t;
        f.classList.add('says');
        LL.txt(LL.$('#note'), k.t);
      },
      now ? 0 : LL.M.quiet,
    );
  };
})();
