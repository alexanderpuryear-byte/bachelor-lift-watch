/* The methodology page. Every number in its tables is already in the HTML, so it reads without this script.
   This refills them from the live lift list and two real days, through the same scoring block. */
(() => {
  const LL = window.LL,
    q = LL.$;
  const DAYS = ['2026-12-22', '2026-12-24'],
    WORKED = '2026-12-24';
  const get = async (p) => {
    const r = await fetch('../data/' + p);
    if (!r.ok) throw new Error(p + ' answered ' + r.status);
    return r.json();
  };
  const f2 = (v) => v.toFixed(2);

  const worth = () => {
    q('#worth tbody').innerHTML = LL.lifts
      .map(
        (l) =>
          `<tr><th scope="row">${LL.esc(l.name)}</th><td class="b"><i style="width:${((l.vertical / LL.tallest) * 100).toFixed(1)}%"></i></td><td>${LL.ft(l.vertical)} ft</td><td>${LL.p(LL.L[l.id].w * 100)}%</td></tr>`,
      )
      .join('');
    q('#worth tfoot').innerHTML =
      `<tr><th scope="row">All ${LL.num(LL.lifts.length)}</th><td class="b"></td><td>${LL.ft(LL.total)} ft</td><td>100%</td></tr>`;
  };
  const example = (d) => {
    q('#example tbody').innerHTML = LL.lifts
      .map(
        (l) =>
          `<tr><th scope="row">${LL.esc(l.name)}</th><td>${f2(LL.L[l.id].w * 100)}%</td><td>${f2(d.frac[l.id] * 100)}%</td><td>${f2(d.pts[l.id])}</td></tr>`,
      )
      .join('');
    q('#example tfoot').innerHTML = `<tr><th scope="row">Daily Lift Score</th><td>100%</td><td></td><td>${f2(d.pct)}</td></tr>`;
  };
  /* two days side by side: the same count of lifts, a different height of green */
  const pair = (days) => {
    q('#two').innerHTML = days
      .map((d) => {
        const W = 520,
          H = 300,
          k = (H - 40) / LL.tallest,
          n = LL.lifts.length;
        const bars = LL.lifts
          .map((l, i) => {
            const x = (W * (i + 0.5)) / n;
            let y = H - 30;
            return (
              d.sorted[l.id]
                .map(([st, v]) => {
                  const h = l.vertical * k * v;
                  y -= h;
                  return `<rect x="${(x - 14).toFixed(1)}" y="${(y + 0.6).toFixed(1)}" width="28" height="${Math.max(0.5, h - 1.2).toFixed(1)}" fill="${LL.col[st]}"/>`;
                })
                .join('') + `<text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle">${d.pts[l.id] ? LL.p(d.pts[l.id]) : '0'}</text>`
            );
          })
          .join('');
        return `<a href="../#${d.date}-score"><span class="hd"><b>${LL.fmt(d.date, 'md')}</b><strong>${LL.p(d.pct)}%</strong></span><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${LL.dayText(d)} Points by lift: ${LL.lifts.map((l) => l.name + ' ' + LL.p(d.pts[l.id])).join(', ')}.">${bars}</svg><span class="go">See it on the mountain</span></a>`;
      })
      .join('');
  };

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const url = (LL.BASE || location.href.split('#')[0]) + '#' + b.dataset.copy;
    try {
      await navigator.clipboard.writeText(url);
      LL.toast('Link copied.');
    } catch {
      LL.toast(url);
    }
  });
  const foot = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting)) {
        q('footer').classList.add('in');
        foot.disconnect();
      }
    },
    { rootMargin: '500px' },
  );
  foot.observe(q('footer'));

  Promise.all([get('lifts.json'), ...DAYS.map((d) => get(`days/${d}.json`))])
    .then(([lifts, ...raw]) => {
      LL.use(LL.publish(raw, lifts));
      if (LL.days.length !== DAYS.length) throw new Error('the two example days are not both here');
      worth();
      example(LL.byDate[WORKED]);
      pair(LL.days);
    })
    .catch((e) => console.warn('The Lift Ledger: the tables keep their printed values, ' + e.message));
})();
