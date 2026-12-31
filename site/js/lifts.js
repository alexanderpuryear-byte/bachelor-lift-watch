/* Lifts: the chosen day laid flat, and the winter's ranking. Both work without the mountain. */
(() => {
  const LL = window.LL,
    { $: q, $$: qq } = LL,
    S = LL.s;

  /* ---------- the day, lift by lift. each line lies down: opening on the left, closing on the right */
  LL.drawDay = () => {
    const d = LL.day(),
      box = q('#strips');
    if (box._rec !== LL.rec) {
      box._rec = LL.rec;
      box.innerHTML = LL.lifts
        .map(
          (l) =>
            `<li><button class="st" data-pick="${l.id}" data-up><span class="nm">${LL.esc(l.name)}</span><span class="ln"><span class="sb"></span></span><span class="wd"></span></button></li>`,
        )
        .join('');
    }
    LL.txt(q('#d2'), LL.fmt(d.date));
    LL.txt(q('#dsum'), `${LL.ranOf(d)}. The day scored ${LL.p(d.pct)}%.`);
    qq('.st', box).forEach((b, i) => {
      const l = LL.lifts[i],
        bar = b.children[1].firstChild;
      LL.attr(
        b,
        'aria-label',
        `${l.name}. ${LL.word(d, l.id)}. ${d.segs[l.id].length > 1 ? 'In order: ' + d.segs[l.id].map(([k, w]) => `${LL.STN[k].toLowerCase()} ${LL.pct0(w)}%`).join(', ') + '. ' : ''}Follow this lift`,
      );
      LL.attr(b, 'class', 'st' + (S.lift === l.id ? ' on' : '') + (d.frac[l.id] ? ' ran' : ''));
      LL.html(bar, d.segs[l.id].map(([k, w]) => `<i class="${k}" style="flex-grow:${w.toFixed(4)}"></i>`).join(''));
      LL.attr(bar, 'class', 'sb' + (d.st[l.id] === 'notyet' ? ' ny' : ''));
      LL.txt(b.children[2], LL.word(d, l.id).replace(' of the day', ''));
    });
    mini(d);
    LL.drawProof(d);
    LL.drawGroup(d);
  };
  /* the tiny chart on the score button: a preview of what it opens */
  const mini = (d) => {
    const m = q('#mini');
    if (m._rec !== LL.rec) {
      m._rec = LL.rec;
      m.innerHTML = '';
      LL.lifts.forEach((l, i) => {
        const h = (l.vertical / LL.tallest) * 32;
        LL.el('rect', { x: 1 + i * 7, y: 33 - h, width: 4.6, height: h, fill: 'currentColor', opacity: 0.28 }, m);
        m['_' + l.id] = LL.el('rect', { x: 1 + i * 7, width: 4.6, fill: '#4FE0A0' }, m);
      });
    }
    for (const l of LL.lifts) {
      const h = (l.vertical / LL.tallest) * 32 * d.frac[l.id];
      LL.attr(m['_' + l.id], 'height', h.toFixed(1));
      LL.attr(m['_' + l.id], 'y', (33 - h).toFixed(1));
    }
  };

  /* ---------- the ranking. order, percent and shares are the scoring block's own */
  const where = (id) => {
    const T = window.ART?.desktop.lifts || {},
      x = (p) => (p[0] * 100).toFixed(1),
      y = (p) => ((p[1] - 0.2) * 92).toFixed(1);
    return `<svg class="loc" viewBox="0 0 100 40" aria-hidden="true"><path d="M2 34C14 32 24 25 33 16S43 5 47 4c3-1 4 1 8 5 7 9 18 21 44 25" class="hill"/>${LL.lifts
      .filter((l) => T[l.id])
      .map(
        (l) =>
          `<path d="M${T[l.id]
            .filter((_, i) => i % 4 === 0 || i === 23)
            .map((p) => x(p) + ' ' + y(p))
            .join('L')}" class="${l.id === id ? 'me' : ''}"/>`,
      )
      .join('')}</svg>`;
  };
  LL.drawRank = () => {
    const box = q('#rows');
    LL.txt(
      q('#rk'),
      LL.season == null
        ? 'The ranking needs every day. It comes back when they have all loaded.'
        : 'Ranked by how often each lift ran during its scheduled hours. Height only breaks a tie. Pick a lift to see its season.',
    );
    if (box._rec !== LL.rec || box._gap !== LL.missing.length) {
      box._rec = LL.rec;
      box._gap = LL.missing.length;
      box.innerHTML =
        LL.season == null
          ? ''
          : LL.rank
              .filter((r) => r.pct != null)
              .map((r) => {
                const s = LL.ST.map(([k]) => [k, r.share[k] || 0]).filter((x) => x[1] > 1e-6);
                return `<li><button class="r" data-pick="${r.id}" data-up aria-label="${LL.esc(r.name)}. ${LL.p(r.pct)}% of scheduled time open. ${s.map(([k, v]) => `${LL.STN[k]} ${LL.p(v * 100)}%`).join(', ')}. ${LL.ranText(r)}. Follow this lift">${where(r.id)}<span class="nm"><b>${LL.esc(r.name)}</b><small>${LL.ft(r.vertical)} ft</small></span><span class="sb${r.days ? '' : ' ny'}">${s.map(([k, v]) => `<i class="${k}" style="flex-grow:${v.toFixed(5)}"></i>`).join('')}</span><span class="p">${LL.pc(r.pct)}</span><span class="d">${r.days ? `Ran <b>${r.days}</b> of ${LL.days.length} ${LL.days.length === 1 ? 'day' : 'days'}` : LL.ranText(r)}</span></button></li>`;
              })
              .join('');
      LL.html(
        q('#k2'),
        LL.ST.filter(([k]) => k !== 'none' || LL.rank.some((r) => r.share.none > 0))
          .map(([k, t]) => `<li>${LL.icon(k)}${t}</li>`)
          .join(''),
      );
    }
    for (const r of qq('.r', box)) r.classList.toggle('on', r.dataset.pick === S.lift);
  };
})();
