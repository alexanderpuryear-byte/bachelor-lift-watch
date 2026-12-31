/* How It Works. Every number on the page is filled from the live record, through the same loader and the same
   scoring output as the mountain. The one sum done here is the "try it" line, and it is plain multiplication. */
(() => {
  const LL = window.LL,
    { $: q, $$: qq, el } = LL,
    S = LL.s;
  const f2 = (v) => v.toFixed(2),
    svg = (w, h, inner, label) =>
      `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${LL.esc(label)}"` : 'aria-hidden="true"'}>${inner}</svg>`;
  LL.address = () => {};

  /* the way back goes to the day someone came from */
  try {
    const b = sessionStorage.getItem('ll-back');
    if (b && /^[\w-]+$/.test(b)) for (const a of qq('[data-back]')) a.href = '../#' + b;
  } catch {
    /* private mode. the plain link stands */
  }

  /* ---------- numbers inside sentences */
  const fill = () => {
    const w = (id) => LL.L[id]?.w * 100 || 0,
      tall = LL.L.northwest?.vertical / LL.L.rainbow?.vertical,
      two = w('northwest') + w('summit');
    const V = {
      lifts: LL.num(LL.lifts.length),
      total: LL.ft(LL.total),
      ratio: LL.num(Math.round(tall)),
      'pair-share': two > 30 && two < 33.4 ? 'nearly a third' : `${LL.p(two)}%`,
    };
    for (const e of qq('[data-fill]')) {
      const [k, id] = e.dataset.fill.split(':');
      LL.txt(e, V[k] ?? (k === 'ft' ? LL.ft(LL.L[id].vertical) : `${LL.p(w(id))}%`));
    }
  };

  /* ---------- Rainbow beside Northwest, on one scale. the empty outlines are more Rainbows */
  const pair = () => {
    const a = LL.L.rainbow,
      b = LL.L.northwest;
    if (!a || !b) return;
    const W = 460,
      H = 430,
      base = H - 44,
      k = (base - 34) / b.vertical,
      n = b.vertical / a.vertical;
    let s = '';
    for (let y = base; y > 10; y -= 500 * k) s += `<path class="rl" d="M0 ${y.toFixed(1)}H${W}"/>`;
    const post = (x, l, cls) => {
      const h = l.vertical * k;
      return `<path class="post ${cls}" d="M${x} ${base}V${(base - h).toFixed(1)}"/><circle cx="${x}" cy="${base}" r="6"/><circle cx="${x}" cy="${(base - h).toFixed(1)}" r="6"/>`;
    };
    const hr = a.vertical * k;
    for (let i = 1; i < Math.ceil(n - 0.02); i++) {
      const top = Math.max(base - hr * (i + 1), base - b.vertical * k);
      s += `<rect class="more" x="103" y="${(top + 3).toFixed(1)}" width="14" height="${(base - hr * i - top - 6).toFixed(1)}" rx="7"/>`;
    }
    s += post(110, a, 'r') + post(330, b, 'n');
    s += `<text x="110" y="${base + 32}" text-anchor="middle">Rainbow</text><text x="330" y="${base + 32}" text-anchor="middle">Northwest</text>`;
    s += `<text class="v" x="132" y="${(base - hr / 2 + 8).toFixed(1)}">${LL.ft(a.vertical)} ft</text><text class="v" x="352" y="${(base - (b.vertical * k) / 2 + 8).toFixed(1)}">${LL.ft(b.vertical)} ft</text>`;
    q('#pair').innerHTML =
      svg(W, H, s, `Rainbow and Northwest drawn to one scale: ${LL.ft(a.vertical)} feet beside ${LL.ft(b.vertical)}.`) +
      `<figcaption>It takes about ${LL.num(Math.round(n))} Rainbows to make one Northwest.</figcaption>`;
  };

  /* ---------- one day of checks */
  const ticks = () => {
    const wide = q('.book').clientWidth > 700,
      W = wide ? 900 : 360,
      X = (m) => 14 + ((m - 540) / 480) * (W - 28 - (wide ? 40 : 20));
    let s = `<path class="rl" d="M${X(540)} 46H${X(1020)}"/>`;
    for (let m = 540; m <= 960; m += 15) s += `<path class="tk" d="M${X(m).toFixed(1)} ${m % 60 ? 34 : 26}V46"/>`;
    s += `<circle class="pubd" cx="${X(1020)}" cy="46" r="8"/>`;
    for (const [m, t, an] of [
      [540, '9 AM', 'start'],
      [960, '4 PM', wide ? 'middle' : 'end'],
      [1020, '5 PM', wide ? 'middle' : 'end'],
    ])
      s += `<text x="${X(m) - (an === 'start' ? 2 : 0) + (an === 'end' && m > 960 ? 14 : 0)}" y="74" text-anchor="${an}">${t}</text>`;
    s += `<text class="up" x="${X(540) - 2}" y="16">${wide ? 'One mark, one check. There are 29.' : '29 checks'}</text><text class="up" x="${X(1020)}" y="16" text-anchor="${wide ? 'middle' : 'end'}">Published</text>`;
    q('#ticks').innerHTML = svg(W, 82, s, '29 checks from 9 AM to 4 PM Pacific, 15 minutes apart. Published at 5 PM.');
  };

  /* ---------- what each lift is worth */
  const worth = () => {
    q('#worth tbody').innerHTML = LL.lifts
      .map(
        (l) =>
          `<tr><th scope="row"><span>${LL.esc(l.name)}</span><i style="width:${((l.vertical / LL.tallest) * 100).toFixed(1)}%"></i></th><td>${LL.ft(l.vertical)} ft</td><td>${LL.p(LL.L[l.id].w * 100)}%</td></tr>`,
      )
      .join('');
    q('#worth tfoot').innerHTML = `<tr><th scope="row">Total</th><td>${LL.ft(LL.total)} ft</td><td>100%</td></tr>`;
    const sum = LL.lifts.reduce((a, l) => a + Math.round(LL.L[l.id].w * 1000), 0) / 10,
      n = q('#round');
    n.hidden = sum === 100;
    LL.txt(n, `Yes, those percentages add up to ${LL.p(sum)}%. That’s rounding. I’ve checked several times.`);
  };

  /* ---------- try it: one lift's share, times a share of its day */
  const pick = q('#tl1'),
    run = q('#ts');
  const attempt = () => {
    const l = LL.L[pick.value],
      v = +run.value;
    if (!l) return;
    run.style.setProperty('--f', v + '%');
    LL.txt(q('#tp'), v + '%');
    LL.attr(run, 'aria-label', `${l.name} operating time as a percentage of scheduled hours`);
    LL.attr(run, 'aria-valuetext', `${v}% of the scheduled day, ${LL.p(l.w * v)} points`);
    LL.html(
      q('#tr'),
      `<span>${LL.p(l.w * 100)}% <i>of the vertical</i></span><span>× ${v}% <i>of the day</i></span><span class="is">= ${LL.p(l.w * v)} <i>points</i></span>`,
    );
  };
  pick.onchange = attempt;
  run.oninput = attempt;

  /* ---------- a published day, worked out */
  const chart = (d, small) => {
    const n = LL.lifts.length,
      W = small ? 360 : 760,
      H = small ? 270 : 330,
      x1 = W - (small ? 62 : 96),
      base = H - (small ? 40 : 52),
      k = (base - 12) / LL.tallest,
      cw = x1 / n,
      bw = small ? 17 : 30;
    let s = `<path class="rl" d="M0 ${base}H${W}"/>`,
      t = base;
    LL.lifts.forEach((l, i) => {
      const x = cw * (i + 0.5);
      let y = base;
      for (const [st, v] of d.sorted[l.id]) {
        const h = l.vertical * k * v;
        y -= h;
        s += `<rect class="b ${st}" x="${(x - bw / 2).toFixed(1)}" y="${(y + 0.6).toFixed(1)}" width="${bw}" height="${Math.max(0.5, h - 1.2).toFixed(1)}"/>`;
      }
      s += `<text class="pt${small ? ' s' : ''}" x="${x.toFixed(1)}" y="${base + (small ? 18 : 22)}" text-anchor="middle">${d.pts[l.id] ? LL.p(d.pts[l.id]) : '0'}</text>`;
      if (!small) s += `<text class="nm" x="${x.toFixed(1)}" y="${base + 42}" text-anchor="middle">${LL.esc(l.name)}</text>`;
    });
    /* the same green, stacked against everything that could have been green */
    const tw = small ? 34 : 54,
      tx = W - tw - (small ? 6 : 16),
      F = base - 12;
    s += `<rect class="all" x="${tx}" y="12" width="${tw}" height="${F}"/>`;
    for (const l of LL.lifts) {
      const h = (F * d.pts[l.id]) / 100;
      if (!h) continue;
      t -= h;
      s += `<rect class="b open" x="${tx}" y="${(t + 0.6).toFixed(1)}" width="${tw}" height="${Math.max(0.5, h - 1.2).toFixed(1)}"/>`;
    }
    s += `<text class="tt${small ? ' s' : ''}" x="${tx + tw / 2}" y="${base + (small ? 20 : 26)}" text-anchor="middle">${LL.p(d.pct)}%</text>`;
    return `<figure><figcaption><b>${LL.fmt(d.date, 'md')}</b> ${LL.ranOf(d)}</figcaption>${svg(W, H, s, `${LL.dayText(d)} Points by lift: ${LL.lifts.map((l) => l.name + ' ' + LL.p(d.pts[l.id])).join(', ')}.`)}</figure>`;
  };
  let both = false;
  const example = () => {
    const d = LL.day(),
      tw = LL.twin(d),
      sel = q('#dsel'),
      narrow = q('#worked').clientWidth < 700;
    if (sel._rec !== LL.rec) {
      sel._rec = LL.rec;
      sel.innerHTML = LL.months
        .map(
          (m) =>
            `<optgroup label="${LL.fmt(m.k + '-01', 'm')}">${LL.days
              .slice(m.i0, m.i1)
              .reverse()
              .map((x) => `<option value="${x.date}">${LL.fmt(x.date, innerWidth < 360 ? 'short' : 'long')}</option>`)
              .join('')}</optgroup>`,
        )
        .reverse()
        .join('');
    }
    sel.value = d.date;
    q('#dprev').disabled = !d.i;
    q('#dnext').disabled = d.i === LL.days.length - 1;
    LL.html(q('#dsum'), `Daily Lift Score <b>${LL.p(d.pct)}%</b>`);
    both &&= !!tw;
    const c = q('#charts');
    c.className = both ? 'both' : '';
    c.innerHTML = chart(d, narrow || both) + (both ? chart(tw, true) : '');
    const b = q('#cmp');
    b.hidden = !tw;
    LL.attr(b, 'aria-pressed', String(both));
    if (tw)
      LL.txt(
        b,
        both
          ? `Show ${LL.fmt(d.date, 'md')} alone`
          : `${LL.Num(tw.ran)} lifts ran on ${LL.fmt(tw.date, 'md')} too. It scored ${LL.p(tw.pct)}%. Compare them`,
      );
    q('#example tbody').innerHTML = LL.lifts
      .map(
        (l) =>
          `<tr><th scope="row">${LL.esc(l.name)}</th><td>${f2(LL.L[l.id].w * 100)}%</td><td>${f2(d.frac[l.id] * 100)}%</td><td>${f2(d.pts[l.id])}</td></tr>`,
      )
      .join('');
    q('#example tfoot').innerHTML = `<tr><th scope="row">Daily Lift Score</th><td>100%</td><td></td><td>${f2(d.pct)}%</td></tr>`;
    /* read one row aloud: the lift that added the most without being open all day, else the one that added the most */
    const by = LL.lifts.filter((l) => d.pts[l.id]).sort((a, z) => d.pts[z.id] - d.pts[a.id]),
      l = by.find((x) => d.st[x.id] === 'part') || by[0];
    LL.txt(
      q('#take'),
      l
        ? `Take ${l.name}. It is ${f2(LL.L[l.id].w * 100)}% of the total vertical and was open for ${f2(d.frac[l.id] * 100)}% of its scheduled time. So it adds ${f2(d.pts[l.id])} points. All ${LL.num(LL.lifts.length)} together make ${f2(d.pct)}, which rounds to ${LL.p(d.pct)}%.`
        : 'No scored lift ran, so there is nothing to add.',
    );
    q('#onmt').href = `../#${d.date}-score`;
  };
  const choose = (date) => {
    LL.go({ day: date });
    try {
      history.replaceState(null, '', '#day-' + date);
    } catch {
      /* some viewers lock the address */
    }
    LL.say(() => LL.dayText(LL.day()));
  };
  q('#dsel').onchange = (e) => choose(e.target.value);
  q('#dprev').onclick = () => choose(LL.days[LL.day().i - 1].date);
  q('#dnext').onclick = () => choose(LL.days[LL.day().i + 1].date);
  q('#cmp').onclick = () => {
    both = !both;
    example();
  };

  /* ---------- the season: every score, the sum, and the division */
  const every = () => {
    const whole = LL.season != null,
      n = LL.days.length,
      sum = LL.days.reduce((a, d) => a + d.pct, 0);
    q('#every').hidden = !whole;
    LL.html(q('#divide'), whole ? `${f2(sum)} ÷ ${n} ${n === 1 ? 'day' : 'days'} = <b>${LL.p(LL.season)}%</b>` : '');
    if (whole)
      q('#every > div').innerHTML =
        `<ol>${LL.days.map((d) => `<li><span>${LL.fmt(d.date, 's')}</span><span>${f2(d.pct)}</span></li>`).join('')}</ol><p class="fine">Shown to two decimals. The sum uses the unrounded scores.</p>`;
  };

  /* ---------- the loader's side of the conversation */
  LL.on((k) => {
    if (!LL.latest || !k.day) return;
    example();
    LL.markSeason();
  });
  const all = () => {
    fill();
    pair();
    ticks();
    worth();
    if (pick._rec !== LL.rec) {
      const v = pick.value || 'outback';
      pick._rec = LL.rec;
      pick.innerHTML = LL.lifts.map((l) => `<option value="${l.id}">${LL.esc(l.name)}</option>`).join('');
      pick.value = LL.L[v] ? v : LL.lifts[0].id;
    }
    attempt();
    q('.doc').classList.toggle('none', !LL.latest);
    if (!LL.latest) {
      LL.txt(q('#dsum'), 'The first open day will be worked out here.');
      return;
    }
    example();
    LL.drawSeason();
    every();
  };
  let first = true;
  LL.receive = (rec, missing) => {
    LL.use(rec, missing);
    if (S.day && !LL.byDate[S.day]) S.day = null;
    const m = /^#day-(\d{4}-\d\d-\d\d)$/.exec(location.hash);
    if (first && m && LL.byDate[m[1]]) S.day = m[1];
    all();
    if (first) {
      LL.levelTo(false, true);
      const to = m ? q('#day') : /^#[\w-]+$/.test(location.hash) && q(location.hash);
      if (to) requestAnimationFrame(() => to.scrollIntoView());
    }
    first = false;
  };
  LL.freshness = () => {};
  LL.fail = () => {
    q('.doc').classList.add('none');
    LL.txt(q('#dsum'), 'The record didn’t load, so the numbers are missing. The method is the same either way.');
  };
  const near = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting)) {
        q('.horizon').classList.add('in');
        near.disconnect();
      }
    },
    { rootMargin: '500px' },
  );
  near.observe(q('.horizon'));
  let w0 = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === w0 || !LL.lifts) return;
    w0 = innerWidth;
    all();
  });
  LL.load();
})();
