/* The mountain, and the mountain becoming the math.
   p runs 0 to 3. 0 to 1: the lines leave the slope and stand by vertical. 1 to 2: open time sinks to the bottom. 2 to 3: the green stacks into the score. */
(() => {
  const { $: q, el, lerp, clamp, E } = LL,
    box = q('.scene'),
    svg = q('#lines'),
    B = document.body;
  let W, H, mob, tall, ART0, G;
  const V = (LL.V = { p: 0, target: 0, r: 1 });
  /* where the words under the mountain begin. short laptop screens get a lower, tighter ledger */
  const G0 = () => H - (mob ? 278 : H < 840 ? 256 : 304);
  /* readers who enlarge only the text get the picture first and the words under it, so nothing lands on anything */
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;top:0;visibility:hidden;font:400 100px/1 Arial;pointer-events:none';
  probe.textContent = 'M';
  B.append(probe);
  /* two paintings, one tall and one wide, and the lift lines are drawn for one of them. the query on the painting decides for both.
     only enlarged text, where the scene is a short band, overrules it */
  const tallArt = document.querySelectorAll('.scene picture source[media*="13/16"]'),
    MQ = tallArt[0]?.media,
    arts = ['#back', '#mid'].map((k) => [q(k), q(k + ' img')]);
  /* a painting of the wrong shape is never stretched to fit. it waits for the right one */
  const fits = () => arts.forEach(([a, i]) => a.classList.toggle('wait', !!i.naturalWidth && i.naturalHeight > i.naturalWidth !== tall));
  arts.forEach(([, i]) => i.addEventListener('load', fits));
  const paint = () => {
    const m = matchMedia(MQ).matches === tall ? MQ : tall ? 'all' : 'not all';
    tallArt.forEach((x) => x.media !== m && (x.media = m));
    fits();
  };
  LL.geo = () => {
    const big = probe.offsetHeight >= 128;
    B.classList.toggle('big', big);
    W = box.clientWidth;
    H = big ? Math.min(620, Math.max(420, innerHeight * 0.8)) : box.clientHeight;
    box.style.setProperty('--H', H + 'px');
    mob = innerWidth < 900;
    tall = big ? W <= H : matchMedia(MQ).matches;
    const n = tall ? 'phone' : 'desktop';
    ART0 = ART[n];
    const pk = ART0.lifts.summit.at(-1)[1],
      sm = tall && W < 600 && H < 800,
      w0 = tall ? W * (W > 600 || sm ? 1 : 1.13) : Math.max(W, Math.min(H * 1.42, mob ? 1e4 : W / 0.9)); /* a squarish window crops the painting, but never the foot of a lift */
    let w = w0,
      h = (w * ART0.h) / ART0.w;
    const peak = tall ? (sm ? 168 : W > 600 ? Math.min(232, 232 - (1024 - H) * 0.5) : clamp(H * 0.24, 172, 214)) : H * 0.215;
    let oy = Math.min(0, peak - pk * h);
    if (!tall) oy = Math.min(oy, G0() - (mob ? 32 : 48) - Math.max(...ART0.lifts.northwest.map((p) => p[1])) * h);
    const floor = H * 0.8;
    if ((tall || mob) && oy + h < floor) {
      const k = (floor - oy) / h;
      w *= k;
      h *= k;
      oy = Math.min(0, peak - pk * h);
    }
    const ox = (W - w) / 2,
      map = {};
    for (const l of LL.lifts || [])
      if (!ART0.lifts[l.id])
        map[l.id] = [
          [-90, H * 0.6],
          [-90, H * 0.6 - 60],
        ];
    /* a lift with no place on the map yet waits off the edge. it still counts, and still joins the math */ for (const k in ART0.lifts)
      map[k] = ART0.lifts[k].map((p) => [ox + p[0] * w, oy + p[1] * h]);
    paint();
    G = LL.G = { n, map, sm, W, H, mob, tall, big, summit: oy + pk * h, g0: G0(), art: { ox, oy, w, h } };
    for (const [i, b] of [
      ['back', 14],
      ['mid', 0],
    ])
      q('#' + i).style.cssText = `left:${ox - b}px;top:${oy}px;width:${w + 2 * b}px;height:${h}px`;
    const fy = tall ? H - (W > 600 ? 320 : sm ? 262 : 352) : mob ? H * 0.655 : Math.min(H * 0.655, oy + h - W * 0.05) /* the snow comes up to meet the foot of the painting */,
      fw = tall ? Math.max(W, 390 * (W > 600 ? 2 : 1)) : W,
      fr = tall ? 900 / 1170 : 900 / 2880,
      ft = fy - (tall ? 0.1 : 0.13) * fw * fr;
    q('#fg').style.cssText = `top:${ft}px;width:${fw}px;left:${(W - fw) / 2}px`;
    const S = {
      x0: mob ? 6 : W < 1280 ? 300 : W < 1440 ? 362 : 400,
      x1: mob ? W - (W > 600 ? 120 : 60) : W < 1280 ? W - 200 : W < 1440 ? W - 230 : W - 300,
      base: mob
        ? Math.min(fy - (W > 600 ? 100 : 92 + (sm ? 24 : 4)), tall ? 1e4 : G0() - (W < 720 ? 92 : 76))
        : Math.min(fy - (W < 1280 ? 150 : 78), G0() - (W < 1280 ? 142 : 78)),
      top: mob ? (sm ? 160 : 178) : 130,
    };
    const N = LL.lifts?.length || 1;
    S.k = (S.base - S.top) / (LL.tallest || 1);
    G.S = S;
    G.cw = (S.x1 - S.x0) / N;
    S.tw = W < 600 ? 22 : W < 900 ? 34 : 54;
    S.tx = W < 600 ? W - 31 : W < 900 ? W - 66 : W < 1440 ? W - (W < 1280 ? 140 : 150) : W - 190;
    G.stand = {};
    (LL.lifts || []).forEach((l, i) => (G.stand[l.id] = { x: S.x0 + ((S.x1 - S.x0) * (i + 0.5)) / N, y: S.base, h: l.vertical * S.k }));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.setProperty('--ho', W < 600 ? 0 : 1);
    LL.openGeo?.(G);
    return G;
  };

  const GL = {
      open: 'M-3.6 .4L-1 3L3.8 -2.6',
      closed: 'M-3.2 -3.2L3.2 3.2M3.2 -3.2L-3.2 3.2',
      hold: 'M-4 0H4',
      expected: 'M-3.8 0H3.8M0 -3.8V3.8',
    },
    Ls = {},
    tags = {};
  const pick = (id) => LL.go({ lift: LL.s.lift === id ? null : id, ...(LL.s.view === 'season' ? { view: 'mountain' } : {}) });
  LL.pick = pick;
  const hov = (id, o) => {
    Ls[id].g.classList.toggle('hv', o);
    tags[id].classList.toggle('hv', o);
  };
  LL.build = () => {
    svg.innerHTML = '';
    q('#labels').innerHTML = '';
    for (const o of [Ls, tags]) for (const k in o) delete o[k];
    for (const l of LL.lifts) {
      const g = el('g', { class: 'lift' }, svg),
        o = (Ls[l.id] = { g });
      for (const c of ['hit', 'lead', 'case']) o[c] = el('path', { class: c }, g);
      o.s = {};
      for (const [k] of LL.ST) o.s[k] = el('path', { class: 's ' + k }, g);
      o.car = el('path', { class: 'car' }, g);
      o.lit = el('path', { class: 'litedge' }, g);
      o.hid = el('path', { class: 'hid' }, g);
      o.b = el('circle', { class: 'end' }, g);
      o.t = el('circle', { class: 'end' }, g);
      o.gl = {};
      for (const k in GL) {
        const e = (o.gl[k] = el('g', { class: 'gl ' + k }, g));
        el('circle', { r: 7.5 }, e);
        el('path', { d: GL[k] }, e);
      }
      o.vs = el('path', { class: 'vs' }, g);
      g.addEventListener('click', () => pick(l.id));
      g.addEventListener('pointerenter', () => hov(l.id, true));
      g.addEventListener('pointerleave', () => hov(l.id, false));
      const b = document.createElement('button');
      b.className = 'tag';
      b.innerHTML = '<b></b><span></span><small></small>';
      b.onclick = () => pick(l.id);
      b.onpointerenter = () => hov(l.id, true);
      b.onpointerleave = () => hov(l.id, false);
      q('#labels').append(b);
      tags[l.id] = b;
      b.K = [...b.children];
    }
    const g = (V.tot = el('g', { id: 'tot' }, svg));
    V.tb = el('rect', { class: 'tb' }, g);
    V.pc = {};
    for (const l of LL.lifts) V.pc[l.id] = el('rect', { class: 'piece' }, g);
    V.tv = el('path', { class: 'vs' }, g);
    V.v1 = el('text', { class: 'gs', 'text-anchor': 'end' }, g);
    V.t100 = el('text', { class: 'gs', 'text-anchor': 'middle' }, g);
    V.tn = el('text', { class: 'gn', 'text-anchor': 'middle' }, g);
    V.ga = el('path', { class: 'ga' }, g);
    V.g1 = el('text', { class: 'gs' }, g);
    V.g2 = el('text', { class: 'gs' }, g);
    LL.Ls = Ls;
    LL.tags = tags;
  };
  const show = (e, o) => {
    o = o ? '' : 'none';
    if (e._d !== o) {
      e._d = o;
      e.style.display = o;
    }
  };

  /* each lift's own travel, slightly staggered from the tallest down, so nine lines read as one move */
  const trav = (p, i) => E.inout(clamp(clamp(p) * 1.32 - (0.32 * i) / Math.max(1, LL.lifts.length - 1)));
  function lines(d, p, now) {
    const r = E.inout(clamp(p - 1)),
      R = now,
      vs = LL.s.vs && LL.byDate[LL.s.vs],
      blank = false;
    LL.lifts.forEach((l, i) => {
      const o = Ls[l.id],
        t = trav(p, i),
        S = G.stand[l.id],
        M = G.map[l.id],
        n = M.length - 1,
        P = t === 0 ? M : M.map((q, k) => [lerp(q[0], S.x, t), lerp(q[1], S.y - (S.h * k) / n, t)]),
        C = LL.cum(P),
        len = C.at(-1),
        gap = 1.1 / len;
      const to = {},
        ds = {},
        big = {};
      let a = 0;
      for (const [k, w] of d.sorted[l.id]) {
        to[k] = a;
        a += w;
      }
      a = 0;
      const { lim: lim0, chk, cur } = R ? R.lifts[l.id] : { lim: 1, chk: 0, cur: null },
        /* scrolling into the mountain draws each line from its bottom station up, one just after another */
        seen = V.r >= 1 ? 1 : E.inout(clamp(V.r * 1.5 - (0.5 * i) / Math.max(1, LL.lifts.length - 1))),
        lim = Math.min(lim0, seen);
      for (const [k, w] of d.segs[l.id]) {
        const u = lerp(a, to[k], r),
          v = Math.min(1, u + w);
        to[k] += w;
        a += w;
        const x = Math.min(v, lim);
        if (x <= u) continue;
        const g0 = u > 0.004 ? gap : 0,
          g1 = v < 0.996 ? gap : 0;
        if (x - u > g0 + g1) ds[k] = (ds[k] || '') + LL.path(LL.sub(P, u + g0, x - g1, C));
        if (!big[k] || w > big[k][1]) big[k] = [lerp(u, v, r > 0.5 ? 0.5 : i % 2 ? 0.4 : 0.6), w];
      }
      const full = seen >= 1 ? LL.path(P) : seen > 0 ? LL.path(LL.sub(P, 0, seen, C)) : '',
        hv = seen >= 1 && ART0.hid[l.id];
      LL.attr(o.hid, 'd', hv && t < 0.02 && !blank ? LL.path(LL.sub(P, 0.012, hv, C)) : '');
      LL.attr(o.hit, 'd', full);
      LL.attr(o.case, 'd', full);
      for (const [k] of LL.ST) LL.attr(o.s[k], 'd', blank ? '' : ds[k] || '');
      /* the evening light comes with them: a warm edge on the side that faced the sunset */
      const lit = t > 0.02 && seen >= 1 ? 1 : 0;
      LL.attr(o.lit, 'd', lit ? LL.path(P.map((q) => [q[0] + (W < 600 ? 8.6 : 11.2) * t, q[1]])) : '');
      if (lit) o.lit.style.opacity = (0.75 * clamp(t * 1.5) * (1 - 0.45 * clamp(p - 1))).toFixed(2);
      LL.attr(o.car, 'd', R && lim > chk + 0.004 ? LL.path(LL.sub(P, chk, lim, C)) : '');
      const still = (p < 0.02 || p === 1 || p >= 2) && !blank && seen >= 1;
      for (const k in GL) {
        let at = null;
        if (R) {
          if (cur === k && seen >= 1) at = LL.at(P, lim, C);
        } else {
          const b = big[k];
          if (k !== 'open' && still && b && b[1] * len > (tall ? 46 : 40)) at = LL.at(P, b[0], C);
        }
        show(o.gl[k], at);
        if (at)
          LL.attr(
            o.gl[k],
            'transform',
            `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) scale(${tall && W < 600 ? (R ? 1 : 0.82) : R ? 1.15 : 1})`,
          );
      }
      for (const [c, q] of [
        [o.b, P[0]],
        [o.t, P[n]],
      ]) {
        LL.attr(c, 'cx', q[0].toFixed(1));
        LL.attr(c, 'cy', q[1].toFixed(1));
        LL.attr(c, 'r', (c === o.b ? seen > 0 : seen >= 1) ? (tall && W < 600 ? 2.8 : 3.6) : 0);
      }
      LL.attr(
        o.vs,
        'd',
        vs && p >= 2 && Math.abs(vs.frac[l.id] - d.frac[l.id]) > 0.004
          ? `M${S.x - G.cw * 0.36} ${S.y - S.h * vs.frac[l.id]}H${S.x + G.cw * 0.36}`
          : '',
      );
      const c =
        'lift s-' +
        d.st[l.id] +
        (LL.s.lift === l.id ? ' on' : LL.s.lift ? ' off' : '') +
        (R && LL.hot?.has(l.id) ? ' hot' : '') +
        (o.g.classList.contains('hv') ? ' hv' : '');
      if (o._c !== c) {
        o._c = c;
        o.g.setAttribute('class', c);
      }
    });
  }
  /* the name beside each line: [where along it, dx, dy, align] */
  const PL = {
    desktop: {
      cloudchaser: [0, -4, 9, 'l'],
      rainbow: [0, -26, 9, 'l'],
      sunrise: [0, -10, 28, 'l'],
      skyliner: [0, -19, 9, 'l'],
      'pine-marten': [0, -6, 9, 'r'],
      'red-chair': [0, 2, 9, 'l'],
      outback: [0, 6, 8, 'r'],
      northwest: [0, 6, 8, 'r'],
      summit: [0.74, -24, -26, 'r'],
    },
    /* a sideways phone, or a laptop zoomed to 200% */
    wide: {
      cloudchaser: [0.3, -6, -24, 'r'],
      northwest: [0.12, 8, -26, 'l'],
      rainbow: [0, -26, 9, 'l'],
      sunrise: [0, -10, 9, 'l'],
      skyliner: [0, -6, 9, 'l'],
    },
    phone: {
      cloudchaser: [0.03, 7, -3, 'l'],
      rainbow: [0, -7, 7, 'l'],
      sunrise: [0, 9, -8, 'l'],
      skyliner: [0, 0, 7, 'c'],
      'pine-marten': [0, -2, 8, 'c'],
      'red-chair': [0.42, 13, -4, 'l'],
      outback: [0, 8, 5, 'r'],
      northwest: [0, 8, -42, 'r'],
      summit: [1, -9, -4, 'r'],
    },
  };
  /* which measurement is on screen right now. the numbers under the lifts and the words beside them both ask here */
  LL.liveStage = () => (V.p < 1.5 ? 1 : V.p < 2.5 ? 2 : 3);
  function labels(d, p) {
    const O = G.sm
        ? {
            ...PL.phone,
            outback: [0, -20, 5, 'l'],
            northwest: [0, 6, -38, 'r'],
            'red-chair': [0.36, 12, -3, 'l'],
            rainbow: [0, W < 360 ? 14 : 5, 6, 'l'],
            sunrise: [0, 8, -10, 'l'],
          }
        : mob && !tall
          ? { ...PL.desktop, ...PL.wide }
          : !mob && W < 1440
            ? {
                ...PL.desktop,
                ...(W < 1200
                  ? { cloudchaser: [0, -14, 9, 'l'], rainbow: [0, -28, 9, 'l'], sunrise: [0, -2, 9, 'l'] }
                  : { rainbow: [0, -42, 9, 'l'] }),
              }
            : PL[G.n],
      st = p >= 0.98,
      mid = p > 0.02 && !st,
      stage = LL.liveStage(),
      up = W < 600 || (!mob && W < 1280),
      R = LL.s.view === 'replay' && LL.now;
    for (const l of LL.lifts) {
      const t = tags[l.id],
        [b, s, m] = t.K,
        on = LL.s.lift === l.id,
        c =
          'tag' +
          (on ? ' on' : LL.s.lift ? ' dimd' : '') +
          (st ? ' sta' : '') +
          (R && LL.hot?.has(l.id) ? ' hot' : '') +
          (st && up ? ' up' : '') +
          (st && W < 600 && (stage === 1 || (stage === 2 && W < 375)) ? ' ft' : '') +
          (t.classList.contains('hv') ? ' hv' : '');
      if (t._c !== c) {
        t._c = c;
        t.className = c;
      }
      const vis = mid ? 'hidden' : '';
      if (t._v !== vis) {
        t._v = vis;
        t.style.visibility = vis;
      }
      if (mid) continue;
      LL.txt(s, l.name);
      LL.attr(t, 'aria-pressed', String(on));
      if (st) {
        const S = G.stand[l.id],
          v = d.pts[l.id];
        LL.txt(
          b,
          stage === 1
            ? W < 600
              ? String(l.vertical)
              : l.vertical.toLocaleString('en-US')
            : stage === 2
              ? LL.pct0(d.frac[l.id]).replace(/^(under|over) /, '') + '%'
              : v
                ? LL.p(v)
                : '0',
        );
        LL.txt(m, up || (mob && !tall) ? '' : stage === 1 ? 'feet' : stage === 2 ? 'of the day' : 'points');
        LL.attr(
          t,
          'aria-label',
          `${l.name}. ${l.vertical.toLocaleString('en-US')} feet. ${LL.word(d, l.id)}. ${LL.p(v)} points of the Daily Lift Score`,
        );
        const w = G.cw - 2,
          k = 's' + S.x + ',' + S.y;
        if (t._p !== k) {
          t._p = k;
          t.style.width = w + 'px';
          t.style.left = S.x - w / 2 + 'px';
          t.style.top = S.y + 8 + 'px';
        }
      } else {
        const cw = R
          ? LL.now.lifts[l.id].word
          : LL.word(d, l.id)
              .replace(' of the day', '')
              .replace(/, gap.*/, ', gaps')
              .replace(/^Not opened yet$/, W < 1280 ? 'Not yet' : '$&');
        LL.txt(b, '');
        LL.html(m, R && (!mob || (W >= 360 && LL.hot?.has(l.id))) && LL.now.lifts[l.id].cur in GL ? LL.icon(LL.now.lifts[l.id].cur) + (mob ? '' : cw) : tall || mob ? '' : cw);
        LL.attr(t, 'aria-label', R ? `${l.name}. ${cw}` : `${l.name}. ${LL.word(d, l.id)}`);
        const o = O[l.id] || [0, 0, 0, 'l'],
          key = 'm' + W + 'x' + H + (m._t || '');
        if (t._p !== key) {
          t._p = key;
          t.style.width = '';
          const a = LL.at(G.map[l.id], o[0]),
            w = t.offsetWidth,
            x = a[0] + (o[3] === 'l' ? o[1] : o[3] === 'r' ? -w + o[1] : -w / 2 + o[1]);
          t.style.left = clamp(x, 6, W - w - 6) + 'px';
          t.style.top = a[1] + o[2] + 'px';
        }
      }
    }
  }
  /* the green leaves each bar and stacks. the same areas, on one scale of 0 to 100 */
  function total(d, p) {
    const u = clamp(p - 2);
    show(V.tot, p > 2);
    show(V.t100, W >= 360);
    if (p <= 2) return;
    const S = G.S,
      H = S.base - S.top,
      A = (e, o) => {
        for (const k in o) LL.attr(e, k, typeof o[k] === 'number' ? o[k].toFixed(1) : o[k]);
      };
    A(V.tb, { x: S.tx - S.tw / 2, y: S.top, width: S.tw, height: H });
    V.tb.style.opacity = clamp(u * 3);
    let y = S.base;
    const bw = W < 600 ? 15 : 20;
    LL.lifts.forEach((l, i) => {
      const s = G.stand[l.id],
        h0 = s.h * d.frac[l.id],
        h1 = (H * d.pts[l.id]) / 100,
        c0 = clamp(u * 2 - i / Math.max(1, LL.lifts.length - 1)),
        a = E.out(clamp(c0 / 0.38)),
        t = E.inout(clamp((c0 - 0.22) / 0.78)),
        e = V.pc[l.id];
      show(e, h0 > 0);
      if (!h0) return;
      y -= h1;
      /* first it takes its size on the score's scale, then it travels */ const w = lerp(bw, S.tw, a);
      A(e, {
        x: lerp(s.x, S.tx, t) - w / 2,
        y: lerp(lerp(s.y - h0, s.y - h0 / 2 - h1 / 2, a), y + 0.6, t),
        width: w,
        height: Math.max(0.5, lerp(h0, h1 - 1.2, a)),
      });
      const c = 'piece' + (LL.s.lift === l.id ? ' on' : LL.s.lift ? ' off' : '');
      LL.attr(e, 'class', c);
    });
    const o = clamp((u - 0.6) / 0.4);
    for (const e of [V.t100, V.tn, V.ga, V.g1, V.g2, V.tv, V.v1]) e.style.opacity = o;
    const vs = LL.s.vs && LL.byDate[LL.s.vs];
    show(V.tv, vs);
    show(V.v1, vs && W >= 900);
    if (vs) {
      const y = S.base - (H * vs.pct) / 100;
      A(V.tv, { d: `M${S.tx - S.tw / 2 - 7} ${y.toFixed(1)}h${S.tw + 14}` });
      A(V.v1, { x: S.tx - S.tw / 2 - 13, y: y + 5 });
      LL.txt(V.v1, LL.fmt(vs.date, 's'));
    }
    const sm = W < 600;
    A(V.t100, { x: S.tx, y: S.top - 9 });
    LL.txt(V.t100, sm ? '100' : '100%');
    A(V.tn, { x: S.tx, y: S.base + (sm ? 24 : 34) });
    LL.txt(V.tn, LL.p(d.pct) + (sm ? '' : '%'));
    const wide = !sm && W >= 900;
    for (const e of [V.ga, V.g1, V.g2]) show(e, wide);
    if (wide && LL.season == null) for (const e of [V.ga, V.g1, V.g2]) show(e, false);
    else if (wide) {
      const ya = S.base - (H * LL.season) / 100;
      A(V.ga, { d: `M${S.tx - S.tw / 2 - 8} ${ya}H${S.tx + S.tw / 2 + 10}` });
      A(V.g1, { x: S.tx + S.tw / 2 + 16, y: ya - 3 });
      A(V.g2, { x: S.tx + S.tw / 2 + 16, y: ya + 15 });
      LL.txt(V.g1, 'Season');
      LL.txt(V.g2, 'average');
    }
  }
  LL.frame = () => {
    if (!LL.latest || !G || !G.stand[LL.lifts[0].id]) return;
    const d = LL.day(),
      p = V.p;
    q('.dim').style.opacity = E.inout(clamp(p));
    q('#fg').style.transform = mob || !p ? '' : `translateY(${(E.inout(clamp(p)) * 18).toFixed(1)}px)`;
    lines(d, p, LL.s.view === 'replay' ? LL.now : null);
    labels(d, p);
    total(d, p);
    /* the words change with the numbers, not ahead of them */
    if (LL.s.view === 'score' && V.told !== LL.liveStage()) {
      V.told = LL.liveStage();
      LL.drawMath(d);
    }
  };
  /* p moves toward its target at each stretch's own pace. interrupt it, reverse it, resize it: it always knows where it is */
  let raf = 0,
    last = 0;
  LL.morph = (target, now) => {
    V.target = target;
    if (now || LL.s.reduced) {
      cancelAnimationFrame(raf);
      raf = 0;
      V.p = target;
      LL.s.ui = 'idle';
      LL.frame();
      return;
    }
    if (V.p === target) {
      LL.frame();
      return;
    }
    LL.s.ui = 'morph';
    B.classList.add('moving');
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  const tick = (t) => {
    let dt = last ? Math.min(t - last, 4000) : 16;
    last = t;
    const up = V.target > V.p,
      D = up ? [LL.M.travel, LL.M.regroup, LL.M.gather].map((m) => m * (V.fast ? 0.62 : 1)) : LL.M.back;
    while (dt > 0 && V.p !== V.target) {
      const k = up ? Math.min(2, Math.floor(V.p + 1e-9)) : Math.max(0, Math.ceil(V.p - 1e-9) - 1),
        edge = up ? Math.min(V.target, k + 1) : Math.max(V.target, k),
        need = Math.abs(edge - V.p) * D[k];
      if (need <= dt) {
        V.p = edge;
        dt -= need;
      } else {
        V.p += ((up ? 1 : -1) * dt) / D[k];
        dt = 0;
      }
    }
    LL.frame();
    if (V.p === V.target) {
      raf = 0;
      B.classList.remove('moving');
      if (LL.s.ui === 'morph') LL.s.ui = 'idle';
      if (V.p === 3) V.fast = true;
      LL.emit({ still: 1 });
    } else raf = requestAnimationFrame(tick);
  };
  /* standing up on a phone, a lift is a whole column to the finger: tap anywhere in it, or slide across to read them one by one */
  const col = (e) => {
    const S = G?.S,
      r = box.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    if (!S || !mob || LL.s.view !== 'score' || V.p < 3 || y < S.top - 20 || y > S.base + 96 || x < S.x0 || x > S.x1) return null;
    return LL.lifts[Math.min(LL.lifts.length - 1, Math.floor((x - S.x0) / G.cw))].id;
  };
  let from = null,
    slid = false;
  box.addEventListener('pointerdown', (e) => {
    slid = false;
    from = col(e) && !e.target.closest('.how') ? { x: e.clientX, y: e.clientY } : null;
  });
  box.addEventListener('pointermove', (e) => {
    if (!from) return;
    const dx = Math.abs(e.clientX - from.x);
    if (!slid && (dx < 9 || Math.abs(e.clientY - from.y) > dx)) return;
    slid = true;
    const id = col(e);
    if (id && id !== LL.s.lift) LL.go({ lift: id }, 'replace', { scrub: 1 });
  });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => (from = null));
  box.addEventListener(
    'click',
    (e) => {
      if (slid) {
        slid = false;
        e.stopPropagation();
        return;
      }
      const id = !e.target.closest('button,.lift') && col(e);
      if (id) pick(id);
    },
    true,
  );
  /* the ranges lean a few pixels as the season passes. only the far layer: the lifts never move off the mountain */
  LL.depth = (f) => {
    const v = LL.s.reduced || V.p > 0 ? '' : `translateX(${((0.5 - f) * 16).toFixed(1)}px)`,
      b = q('#back');
    if (b._x !== v) {
      b._x = v;
      b.style.transform = v;
    }
  };
})();
