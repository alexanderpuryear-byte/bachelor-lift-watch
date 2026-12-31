/* Replay: recorded checks only. A status stands until the next check, and the page says so.
   It never starts itself, never shows a running score, and never claims the exact minute of a change. */
(() => {
  const LL = window.LL,
    { $: q, clamp, M } = LL,
    S = LL.s,
    R = { v: 0 };
  const PLAY = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M5 3v14l12-7z" fill="currentColor"/></svg>';
  const PAUSE =
    '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4.500 3h4v14h-4zM11.500 3h4v14h-4z" fill="currentColor"/></svg>';
  const small = () => innerWidth < 900;
  /* one reading of the day at one minute. the clock, the lines, the signs, the names, the list, the slider and the
     spoken words are all drawn from this and from nothing else, so they cannot describe different checks */
  const WORD = { over: 'Day over', early: 'Not scheduled yet', wait: 'Not checked yet' };
  LL.observe = (d, minute) => {
    const r = LL.replay[d.date],
      lifts = {},
      by = {};
    for (const l of LL.lifts) {
      const [w0, w1] = (r.w[l.id] || '0-1').split('-').map(Number),
        T = w1 - w0,
        first = r.t.find((x) => x >= w0),
        last = r.t.filter((x) => x <= minute && x >= w0).at(-1),
        head = clamp((minute - w0) / T),
        know = first != null && minute >= first;
      let cur = know ? (minute >= w1 ? 'over' : null) : minute < w0 ? 'early' : 'wait',
        a = 0;
      if (!cur)
        for (const [k, w] of d.segs[l.id]) {
          if (head >= a - 1e-9) cur = k;
          a += w;
        }
      const word = WORD[cur] || LL.STN[cur];
      lifts[l.id] = { cur, word, lim: know ? head : 0, chk: last == null ? 0 : clamp((last - w0) / T) };
      (by[word] ||= []).push(l.id);
    }
    const check = R.checks.filter((c) => c <= minute).at(-1) ?? null;
    return {
      minute,
      check,
      lifts,
      words: `${check == null ? 'Before the first check' : LL.clock(check)}. ${Object.entries(by)
        .map(([w, ids]) => `${w}: ${LL.names(ids)}`)
        .join('. ')}.`,
    };
  };
  LL.canReplay = (d) => !!LL.replay?.[d.date];

  LL.openReplay = () => {
    const d = LL.day(),
      r = LL.replay[d.date],
      span = Object.values(r.w).map((x) => x.split('-').map(Number));
    LL.hush();
    R.date = d.date;
    R.a = Math.min(...span.map((x) => x[0]));
    R.b = Math.max(...span.map((x) => x[1]));
    R.checks = r.t.filter((t) => t >= R.a && t <= R.b);
    R.found = {};
    for (const l of LL.lifts) {
      if (!r.w[l.id]) continue;
      let m = +r.w[l.id].split('-')[0];
      d.min[l.id].forEach(([k, n], i) => {
        if (i) (R.found[m] ||= []).push([l.id, k]);
        m += n;
      });
    }
    R.at = Object.keys(R.found)
      .map(Number)
      .sort((a, b) => a - b);
    const range = q('#rng'),
      ticks = q('#rtk');
    range.min = R.a;
    range.max = R.b;
    range.step = 1;
    ticks.innerHTML = '';
    ticks.setAttribute('viewBox', `0 0 ${R.b - R.a} 30`);
    ticks.setAttribute('preserveAspectRatio', 'none');
    for (const c of R.checks)
      LL.el('path', { d: `M${c - R.a} ${R.found[c] ? 1 : 10}V${R.found[c] ? 29 : 20}`, class: R.found[c] ? 'ev' : 'ck' }, ticks);
    /* the whole story as a short list. every line is also a way to that moment */
    q('#rlist').innerHTML = R.at
      .map((c) => {
        const by = {};
        for (const [id, k] of R.found[c]) (by[k] ||= []).push(id);
        return `<li><button data-at="${c}"><b>${LL.clock(c)}</b><span>${Object.entries(by)
          .map(([k, ids]) => `<span class="chg">${LL.icon(k)}<span>${LL.names(ids)} <em>${LL.STN[k].toLowerCase()}</em></span></span>`)
          .join('')}</span></button></li>`;
      })
      .join('');
    q('#rp').hidden = false;
    S.playing = false;
    R.v = R.checks[0] ?? R.a;
    paint();
  };

  function paint() {
    const d = LL.day(),
      now = (LL.now = LL.observe(d, R.v)),
      last = now.check,
      found = R.at.filter((c) => c <= R.v).at(-1);
    S.t = R.v;
    /* a lift stands out from the check that found the change until the next check, then rests */
    const next = R.checks.find((c) => c > found) ?? R.b;
    LL.hot = new Set(found != null && R.v < Math.max(next, found + 25) ? R.found[found].map((x) => x[0]) : []);
    document.body.classList.toggle('hots', LL.hot.size > 0);
    const range = q('#rng');
    range.value = R.v;
    range.style.setProperty('--f', (((R.v - R.a) / (R.b - R.a)) * 100).toFixed(2) + '%');
    LL.txt(q('#sk'), `Replay, ${LL.fmt(R.date, 'md')}`);
    LL.html(q('#sn'), LL.clock(last ?? R.a).replace(/ (\wM)/, ' <small>$1</small>'));
    LL.html(
      q('#sc'),
      R.v >= R.b
        ? 'The scheduled day is over.'
        : last == null
          ? 'Before the first check.'
          : small()
            ? LL.G.sm
              ? `Pacific time. The day scored ${LL.p(d.pct)}%.`
              : `Recorded, not live. Pacific time.<br>The whole day scored ${LL.p(d.pct)}%.`
            : 'Status at the last check. Pacific time.<br>A recording, not the lifts right now.',
    );
    LL.$$('#rlist li').forEach((li, i) => {
      const c = R.at[i],
        cls = c === found ? 'now' : c < R.v ? 'past' : '';
      if (li.className === cls) return;
      li.className = cls;
      if (cls === 'now') {
        li.firstChild.setAttribute('aria-current', 'step');
        const box = q('#rlist');
        box.scrollTo({ top: li.offsetTop - box.clientHeight / 2 + li.offsetHeight / 2, behavior: S.reduced ? 'auto' : 'smooth' });
      } else li.firstChild.removeAttribute('aria-current');
    });
    if (found == null) q('#rlist').scrollTop = 0;
    LL.attr(range, 'aria-valuetext', now.words);
    const word = S.playing ? 'Pause' : R.v >= R.b ? 'Play again' : 'Play';
    LL.html(q('#pp'), (S.playing ? PAUSE : PLAY) + `<span>${word}</span>`);
    q('#nx').disabled = !R.at.some((c) => c > R.v);
    LL.frame();
  }
  LL.paintReplay = () => (R.date === LL.day().date && !q('#rp').hidden ? paint() : LL.openReplay());

  let raf = 0,
    prev = 0,
    acc = 0;
  const stop = () => {
    S.playing = false;
    cancelAnimationFrame(raf);
  };
  const run = (t) => {
    const dt = prev ? Math.min(t - prev, 100) : 0;
    prev = t;
    if (S.reduced) {
      /* check to check, no gliding */
      acc += dt;
      if (acc > 650) {
        acc = 0;
        R.v = R.checks.find((c) => c > R.v) ?? R.b;
        paint();
      }
    } else {
      R.v = Math.min(R.b, R.v + (dt * (R.b - R.a)) / M.replay);
      paint();
    }
    if (R.v >= R.b) {
      stop();
      paint();
      LL.say('Replay finished. The scheduled day is over.');
      return;
    }
    raf = requestAnimationFrame(run);
  };
  const speak = () => LL.say(() => LL.now?.words || '');
  const jump = (v) => {
    stop();
    R.v = clamp(v, R.a, R.b);
    paint();
    speak();
  };

  q('#pp').onclick = () => {
    if (S.playing) {
      stop();
      paint();
      speak();
      return;
    }
    LL.hush();
    if (R.v >= R.b) R.v = R.checks[0] ?? R.a;
    S.playing = true;
    prev = 0;
    paint();
    raf = requestAnimationFrame(run);
  };
  q('#rs').onclick = () => jump(R.checks[0] ?? R.a);
  q('#nx').onclick = () => jump(R.at.find((c) => c > R.v) ?? R.v);
  q('#rlist').onclick = (e) => {
    const b = e.target.closest('[data-at]');
    if (b) jump(+b.dataset.at);
  };
  /* resting on a line of the list points at its lifts on the mountain */
  const point = (e, on) => {
    const at = e.target.closest?.('[data-at]')?.dataset.at;
    for (const [id] of R.found?.[at] || []) for (const x of [LL.Ls[id].g, LL.tags[id]]) x.classList.toggle('hv', on);
  };
  for (const [a, on] of [
    ['pointerover', true],
    ['pointerout', false],
    ['focusin', true],
    ['focusout', false],
  ])
    q('#rlist').addEventListener(a, (e) => point(e, on));
  q('#rng').addEventListener('input', (e) => {
    stop();
    R.v = +e.target.value;
    paint();
  });
  q('#rng').addEventListener('keydown', (e) => {
    const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!k) return;
    e.preventDefault();
    stop();
    R.v = k > 0 ? (R.checks.find((c) => c > R.v) ?? R.b) : (R.checks.filter((c) => c < R.v).at(-1) ?? R.a);
    paint();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && S.playing) {
      stop();
      paint();
    }
  });
  LL.closeReplay = () => {
    stop();
    LL.hush();
    q('#rp').hidden = true;
    S.t = LL.now = null;
    LL.hot = null;
    document.body.classList.remove('hots');
    for (const id in LL.tags) for (const x of [LL.Ls[id].g, LL.tags[id]]) x.classList.remove('hv');
  };
})();
