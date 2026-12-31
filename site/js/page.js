/* The page: words beside the mountain, what listens to what, new entries arriving, and the start. */
(() => {
  const LL = window.LL,
    { $: q, $$: qq, go } = LL,
    S = LL.s,
    B = document.body,
    scene = q('.scene');
  const set = (s, t) => LL.txt(q(s), t);
  const behave = () => (S.reduced ? 'auto' : 'smooth');
  let phone = false,
    news = null,
    waiting = null,
    title = '';

  /* ---------- when the next entry is due, in plain words */
  const nextEntry = () => {
    const now = window.LEDGER.pacific(),
      before = now.min < window.LEDGER.PUBLISH_MIN;
    if (LL.past) return `Last entry ${LL.fmt(LL.latest.date, 'y')}`;
    if (LL.latest?.date === now.date) return phone ? 'Not live. Updated daily at 5 PM' : `${innerWidth < 900 ? 'Not live.' : 'Independent, and not live.'} Updated daily at 5 PM Pacific.`;
    if (before) return phone ? 'Not live. Today goes in at 5 PM' : `${innerWidth < 900 ? 'Not live.' : 'Independent, and not live.'} Today goes in at 5 PM Pacific.`;
    if (LL.src.quietToday) return phone ? 'No lift opened today' : 'No public lift was recorded open today, so today isn’t an open day.';
    return phone ? 'Not live. Updated daily at 5 PM' : `${innerWidth < 900 ? 'Not live.' : 'Independent, and not live.'} Updated daily at 5 PM Pacific.`;
  };

  /* ---------- the words */
  const seasonWords = (l, r) => {
    const n = LL.days.length,
      compact = (LL.G?.sm && phone) || (innerWidth >= 900 && innerWidth < 1280);
    if (l) {
      const ran = LL.missing.length ? '' : LL.ranText(r);
      return `${compact ? (ran ? ran.replace(' open', '').replace(' this season', '') + '. ' : '') : ran ? ran + '.<br>' : ''}${LL.ft(l.vertical)} feet. <button class="lk" data-share>${LL.shareWord()}</button>`;
    }
    if (LL.season == null) return '';
    const def = compact
      ? `Share of scheduled time open.${innerWidth < 360 ? '' : ' Taller lifts count more.'}`
      : 'The share of scheduled lift time recorded open. Taller lifts count for more.';
    return `<b class="lb">Mt. Bachelor Season Lift Score</b><span class="def">${def}</span><span class="fx"><button class="lk open" data-season aria-label="${LL.openDays(n)}. See how each day counts"><b>${n}</b> ${n === 1 ? 'day' : 'days'} open</button><a class="lk" href="methodology/">How it works</a></span>`;
  };
  function text() {
    const d = LL.day(),
      days = LL.days,
      v = S.view,
      id = S.lift,
      l = id && LL.L[id],
      r = id && LL.rows[id],
      replay = v === 'replay',
      score = v === 'score';
    phone = innerWidth < 600;
    const cls = [
      'v-' + v,
      id && 'fl',
      S.reduced && 'still',
      LL.season == null && 'nototal',
      ...['moving', 'big', 'hots'].filter((c) => B.classList.contains(c)),
    ]
      .filter(Boolean)
      .join(' ');
    if (B.className !== cls) B.className = cls;
    const t = LL.titleOf();
    if (title !== t) document.title = title = t;
    if (!replay) {
      set('#sk', id ? `${l.name}, this season` : 'How often did the lifts actually run?');
      LL.html(q('#sn'), LL.season == null || (id && r.pct == null) ? '<small>No total</small>' : LL.pc(id ? r.pct : LL.season));
      LL.html(q('#sc'), seasonWords(l, r));
    }
    set('#dd span', LL.fmt(d.date, phone ? 'short' : 'long'));
    LL.attr(q('#dd'), 'aria-label', `${LL.fmt(d.date)}. Pick another day`);
    const one = id && !score;
    LL.html(q('#dn'), one ? `${LL.pct0(d.frac[id]).replace(/^(under|over) /, '')}<i>%</i>` : LL.pc(d.pct));
    set('#dk', one ? 'Time open that day' : replay ? 'Score for the whole day' : 'Daily Lift Score');
    set('#dr', one ? (d.st[id] === 'part' ? 'Ran part of the day' : LL.word(d, id)) : LL.ranOf(d));
    LL.attr(
      q('#res'),
      'aria-label',
      one
        ? `${l.name}, ${LL.word(d, id)}. Show how the Daily Lift Score adds up`
        : `Daily Lift Score ${LL.p(d.pct)} percent. ${LL.ranOf(d)}. ${score ? 'Back to the mountain' : 'Show how it adds up'}`,
    );
    set(
      '#addt',
      replay
        ? 'Exit replay'
        : score
          ? innerWidth < 360
            ? 'The mountain'
            : 'Back to the mountain'
          : id
            ? `All ${LL.num(LL.lifts.length)} lifts`
            : `How ${LL.p(d.pct)}% adds up`,
    );
    LL.attr(q('#add'), 'class', 'add' + (score || replay || id ? ' bk' : ''));
    /* second button: replay on the mountain, compare in the score on phones */
    const rb = q('#rb'),
      other = score && phone && (LL.byDate[S.vs] || LL.twin(d));
    rb.hidden = score ? !other : replay || !LL.canReplay(d);
    LL.attr(rb, 'class', 'add rb' + (score ? ' cmp' : d.changed ? '' : ' no'));
    rb.disabled = !score && !d.changed;
    set(
      '#rb span',
      score
        ? other
          ? `${S.vs ? 'Go to' : 'Compare'} ${LL.fmt(other.date, 's')}`
          : ''
        : d.changed
          ? phone
            ? 'Replay'
            : 'Replay the day'
          : phone
            ? 'No changes all day'
            : 'The recorded status never changed',
    );
    for (const x of qq('[data-step]')) x.disabled = !days[d.i + +x.dataset.step];
    const la = q('#latest');
    la.hidden = !S.day;
    la.classList.toggle('new', !!news);
    set(
      '#latest span',
      news
        ? phone
          ? `New: ${LL.fmt(LL.latest.date, 's')}`
          : `New entry: ${LL.fmt(LL.latest.date, 's')}`
        : phone
          ? 'Latest'
          : 'Latest, ' + LL.fmt(LL.latest.date, 's'),
    );
    set('#pub', phone && id ? `Share of each day ${l.name} was open` : nextEntry());
    for (const b of qq('.sharew')) LL.txt(b, LL.shareWord() === 'Share' ? 'Share this day' : 'Copy a link to this day');
    LL.drawMath(d);
  }

  /* ---------- one line at the top when the ledger on screen is not the whole, current one */
  LL.freshness = () => {
    const bar = q('#fresh'),
      st = LL.src.state;
    const words =
      st === 'old' && LL.latest
        ? `${navigator.onLine === false ? 'You’re offline.' : 'The newest files didn’t load.'} This is the ledger as of ${LL.fmt(LL.latest.date, 'md')}.`
        : st === 'partial'
          ? LL.seasonGap()
          : '';
    const was = bar.hidden;
    bar.hidden = !words;
    if (words) set('#fresh span', words);
    if (was !== bar.hidden && LL.G) all();
    else if (LL.latest) text();
  };
  q('#fresh button').onclick = async () => {
    q('#fresh button').disabled = true;
    await LL.load();
    q('#fresh button').disabled = false;
  };

  /* ---------- a record arrives: the first one, or a new night's */
  const idle = () => S.ui === 'idle' && !S.playing && S.view !== 'replay' && !q('dialog[open]') && !LL.rideBusy();
  LL.receive = (rec, missing) => {
    if (S.load === 'loading' || S.load === 'failed' || S.load === 'empty') {
      LL.use(rec, missing);
      start();
      return;
    }
    waiting = { rec, missing };
    settle();
  };
  const settle = () => {
    if (!waiting) return;
    if (!idle()) {
      setTimeout(settle, 600);
      return;
    }
    const old = LL.latest?.date,
      seen = S.day === null,
      y = scrollY;
    LL.use(waiting.rec, waiting.missing);
    waiting = null;
    if (!LL.latest) {
      S.load = 'loading';
      start();
      return;
    }
    const fresh = LL.latest.date !== old;
    if (S.day && !LL.byDate[S.day]) S.day = null;
    if (S.lift && !LL.L[S.lift]) S.lift = null;
    if (fresh) {
      if (seen && S.view === 'mountain' && y < innerHeight / 2) LL.toast(`${LL.fmt(LL.latest.date, 'md')} is in the ledger.`);
      else if (LL.byDate[old]) {
        if (seen) S.day = old;
        news = LL.latest.date;
      } /* reading something: keep it, and offer the new day */
      LL.say(`A new day is in the ledger. ${LL.dayText(LL.latest)}`);
    }
    if (S.vs && !LL.byDate[S.vs]) S.vs = null;
    LL.build();
    all();
    LL.address('replace');
  };

  /* ---------- moving around */
  LL.jump = (id) => {
    const e = id && q('#' + id);
    if (e) e.scrollIntoView({ behavior: behave() });
    else scrollTo({ top: 0, behavior: behave() });
  };
  const top = () => scene.scrollIntoView({ behavior: behave() });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('a,button');
    if (!t || t.disabled) return;
    const x = t.dataset;
    if (x.home != null) {
      e.preventDefault();
      if (LL.latest) go({ view: 'mountain', lift: null });
      scrollTo({ top: 0, behavior: behave() });
    } else if (x.jump) {
      e.preventDefault();
      LL.jump(x.jump);
      if (t.classList.contains('skip')) q('.r, #' + x.jump + ' h2')?.focus({ preventScroll: true });
    } else if (x.step) LL.step(+x.step);
    else if (x.share != null) LL.share();
    else if (x.pic != null) LL.openPicture();
    else if (x.pick) {
      LL.pick(x.pick);
      if (x.up != null && S.lift) top();
    } else if (x.season != null) go({ view: 'season' });
  });
  q('#dd').onclick = () => LL.openCal();
  q('#latest').onclick = () => {
    news = null;
    go({ day: null });
    q('#tl').focus({ preventScroll: true });
  };
  q('#res').onclick = () => (S.view === 'score' ? go({ view: 'mountain' }) : LL.openScore());
  q('#rb').onclick = () => {
    if (S.view === 'score') {
      LL.compare();
      return;
    }
    go({ view: 'replay' });
    q('#pp').focus({ preventScroll: true });
  };
  q('#add').onclick = () =>
    S.view === 'score' || S.view === 'replay' ? go({ view: 'mountain' }) : S.lift ? go({ lift: null }) : LL.openScore();
  q('#rx').onclick = () => {
    go({ view: 'mountain' });
    q('#rb').focus({ preventScroll: true });
  };
  addEventListener('keydown', (e) => {
    if (!LL.latest || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || q('dialog[open]')) return;
    if (e.key === 'Escape' && (S.view !== 'mountain' || S.lift)) go(S.view !== 'mountain' ? { view: 'mountain' } : { lift: null });
    else if (
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
      document.activeElement === B &&
      scrollY < innerHeight / 2 &&
      S.view !== 'replay'
    ) {
      e.preventDefault();
      LL.step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  /* ---------- what listens to what */
  const target = () => (S.view === 'score' ? S.stage : 0);
  const all = () => {
    LL.geo();
    if (!LL.latest) return;
    text();
    LL.drawRide();
    LL.morph(target(), true);
    if (later) return;
    LL.drawDay();
    LL.drawRank();
    LL.drawSeason();
    if (S.view === 'replay') LL.paintReplay();
  };
  /* the first time, the mountain and the score are painted before anything below them is drawn */
  let later = null;
  const rest = () => {
    if (!later) return;
    clearTimeout(later);
    later = null;
    LL.drawDay();
    LL.drawRank();
    LL.drawSeason();
    LL.larry(true);
    watch();
  };
  /* a replay link to a day with nothing to replay is just that day */
  const guard = () => {
    if (S.view === 'replay' && (!LL.canReplay(LL.day()) || !LL.day().changed)) {
      S.view = 'mountain';
      S.notice = 'The recorded status stayed the same all day, so there is nothing to replay.';
    }
  };
  LL.on((k) => {
    if (!LL.latest) return;
    rest();
    if (k.still) {
      LL.frame();
      return;
    }
    if (k.settled) {
      LL.larry();
      LL.say(() => LL.dayText(LL.day()));
      return;
    }
    const was = k.was || {};
    if (k.reduced) {
      all();
      return;
    }
    if (k.view || k.day) {
      guard();
      if ((was.view || 'mountain') !== S.view) k.view = 1;
      else if (k.view && was.view) delete k.view;
    }
    if (k.day && !S.day) news = null;
    if (k.view && was.view === 'replay') LL.closeReplay();
    text();
    if (k.lift) {
      LL.drawRide();
      LL.drawRank();
    }
    if (S.view === 'replay' && (k.view || k.day)) {
      LL.morph(0, true);
      LL.openReplay();
    }
    if (k.day) {
      LL.markRide();
      LL.drawDay();
      LL.markSeason();
      if (!k.scrub && !k.view) glint(was);
      if (!k.scrub && !S.reduced) q('#res').animate?.([{ opacity: 0.3 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    }
    if (k.lift && !k.day) LL.drawDay();
    const t = target();
    if (k.view && S.view === 'score') {
      S.stage = 3;
      LL.morph(3);
    } else if (k.view) LL.morph(t);
    else if (LL.V.target !== t) LL.morph(t);
    else if (S.ui !== 'morph') LL.frame();
    if (k.view && S.view === 'season') {
      LL.jump('s-sum');
      if (!LL.levelled()) setTimeout(() => LL.levelTo(true), S.reduced ? 0 : 650);
    }
    if (k.route && S.view !== 'season') scrollTo(0, 0);
    LL.larry(false, k.scrub);
    if (k.scrub) return;
    if (S.notice) {
      LL.toast(S.notice);
      S.notice = '';
    } else if (k.view && S.view === 'score')
      LL.say(`${LL.fmt(LL.day().date, 'md')} adds up to ${LL.p(LL.day().pct)}%. Each lift’s points are listed under Check the math.`);
    else if (S.view === 'replay' && (k.day || k.view)) LL.say(() => (LL.now ? `${LL.fmt(LL.day().date, 'md')}. ${LL.now.words}` : ''));
    else if (k.day && !q('#tl').matches(':focus')) LL.say(() => LL.dayText(LL.day()));
  });
  /* lifts whose day differs from the one you came from catch the light once. not while dragging */
  const glint = (was) => {
    if (S.reduced) return;
    const a = LL.byDate[was.day] || LL.latest,
      b = LL.day();
    for (const l of LL.lifts)
      if (a.st[l.id] !== b.st[l.id] || Math.abs(a.frac[l.id] - b.frac[l.id]) > 0.1)
        LL.Ls[l.id].case.animate?.([{ stroke: 'rgba(255,255,255,.95)' }, { stroke: 'rgba(16,11,72,.86)' }], {
          duration: LL.M.lift * 1.6,
          easing: 'ease-out',
        });
  };

  /* ---------- the start, and the two ways it can have nothing to show */
  const KEY = (n) =>
    `<svg viewBox="-8 -14 150 96" width="150" height="96" role="img" aria-label="Each line runs from opening at the bottom to closing at the top"><text x="14" y="76">Opening</text><text x="90" y="8">Closing</text><path d="M12 56L80 12" class="case"/><path d="M12 56L27 46.3" class="s expected"/><path d="M29.5 44.7L50 31.4" class="s open"/><path d="M52.5 29.8L63 23" class="s hold"/><path d="M65.5 21.4L80 12" class="s closed"/><circle cx="12" cy="56" r="3.4" class="end"/><circle cx="80" cy="12" r="3.4" class="end"/></svg><ul>${LL.ST.slice(
      0,
      n,
    )
      .map(([k, t]) => `<li>${LL.icon(k)}${t}</li>`)
      .join('')}</ul>`;
  function start() {
    B.classList.remove('loading');
    /* nothing further down is fetched until the page has its full length */
    requestAnimationFrame(() => later || watch());
    q('#fail').hidden = true;
    if (!window.ART) {
      LL.fail();
      return;
    }
    if (!LL.latest) {
      S.load = 'empty';
      B.className = 'empty';
      LL.geo();
      set('#sk', 'Mt. Bachelor Season Lift Score');
      LL.html(q('#sn'), '<small>No score yet</small>');
      LL.html(q('#sc'), 'No open day in the record. The ledger starts with the first day a public lift runs, at 5 PM Pacific.');
      return;
    }
    S.load = LL.missing.length ? 'partial' : 'ready';
    LL.build();
    LL.html(q('#key'), KEY(LL.rec.rows.some((r) => r.share.none > 0) ? 5 : 4));
    LL.levelTo(S.view === 'season', true);
    const { leave, section, ...o } = LL.parse(location.hash);
    if (leave) {
      location.replace(leave);
      return;
    }
    Object.assign(S, o);
    guard();
    if (section === undefined) LL.address('replace');
    if (S.view === 'mountain' && section === undefined && !scrollY) {
      later = setTimeout(rest, 400);
      requestAnimationFrame(() => setTimeout(rest));
    }
    all();
    if (S.view === 'season') {
      LL.levelTo(true, true);
      requestAnimationFrame(() => LL.jump('s-sum'));
    }
    if (section) requestAnimationFrame(() => LL.jump(section));
    if (S.notice) {
      LL.toast(S.notice);
      S.notice = '';
    }
    if (!later) LL.larry(true);
  }
  LL.fail = () => {
    S.load = 'failed';
    B.className = 'failed';
    watch();
    q('#fail').hidden = false;
  };
  q('#retry').onclick = () => {
    if (!window.ART) {
      location.reload();
      return;
    }
    B.className = 'loading';
    q('#fail').hidden = true;
    S.load = 'loading';
    LL.load();
  };

  /* pictures and comments further down wait until someone heads that way */
  const near = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        near.unobserve(e.target);
        if (e.target.id === 's-day') LL.loadGroup();
        else if (e.target.id === 'feed') LL.loadFeed();
        else e.target.classList.add('in');
      }),
    { rootMargin: '500px' },
  );
  const watch = () => {
    for (const e of qq('#s-day, .ridge, .horizon, #feed')) near.observe(e);
  };

  /* browsers without overflow: clip can still scroll the picture out from under its own frame. it never has a reason to move */
  if (!CSS.supports('overflow', 'clip')) scene.addEventListener('scroll', () => scene.scrollTo(0, 0));

  let timer,
    w0 = innerWidth,
    h0 = innerHeight;
  addEventListener('resize', () => {
    /* a phone's address bar coming and going is not a resize */
    if (innerWidth === w0 && Math.abs(innerHeight - h0) < 120 && innerWidth < 900) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      w0 = innerWidth;
      h0 = innerHeight;
      all();
    }, 80);
  });
  if (window.ART) {
    LL.geo();
    B.classList.add('drawn');
  } /* the mountain first. the numbers follow it */
  LL.load();
  document.fonts.ready.then(() => {
    for (const id in LL.tags) LL.tags[id]._p = '';
    if (LL.latest) all();
  });
})();
