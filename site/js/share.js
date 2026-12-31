/* Sharing: the phone's own share sheet where there is one, a copied link everywhere else, and a picture
   of the chosen day drawn here in the browser. This is not the nightly link preview (assets/share.png). */
(() => {
  const LL = window.LL,
    q = LL.$,
    S = LL.s;
  LL.shareText = () => {
    const d = LL.day(),
      l = S.lift && LL.L[S.lift],
      r = l && LL.rows[S.lift];
    if (!d) return 'The Lift Ledger';
    if (l && !S.day) return `${l.name} ran ${LL.p(r.pct)}% of its scheduled time at Mt. Bachelor this season.`;
    if (l) return `${l.name}, ${LL.fmt(d.date, 'md')}. ${LL.word(d, l.id)}.`;
    if (S.view === 'season') return `Mt. Bachelor’s Season Lift Score is ${LL.p(LL.season)}%.`;
    return `Mt. Bachelor, ${LL.fmt(d.date, 'md')}. Daily Lift Score ${LL.p(d.pct)}%. ${LL.ranOf(d)}.`;
  };
  LL.copy = async (url = LL.link()) => {
    try {
      await navigator.clipboard.writeText(url);
      LL.toast('Link copied.');
    } catch {
      const t = LL.toast('Copy this link:'),
        i = document.createElement('input');
      clearTimeout(t._t);
      i.readOnly = true;
      i.value = url;
      i.setAttribute('aria-label', 'Link');
      i.onblur = () => {
        t.hidden = true;
      };
      t.append(' ', i);
      i.focus();
      i.select();
    }
  };
  /* a share sheet on touch devices. on a computer a copied link is what people want */
  const sheet = () => !!navigator.share && matchMedia('(pointer: coarse)').matches;
  LL.share = async () => {
    if (!sheet()) return LL.copy();
    try {
      await navigator.share({ title: 'The Lift Ledger', text: LL.shareText(), url: LL.link() });
    } catch (e) {
      if (e.name !== 'AbortError') LL.copy();
    }
  };
  LL.shareWord = () => (sheet() ? 'Share' : 'Copy link');

  /* ---------- the picture of a day. 1080 by 1350, the page's own mountain, the same line shapes */
  const load = (src) =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error(src));
      i.src = src;
    });
  const either = (name) => load(name + '.avif').catch(() => load(name + '.webp'));
  async function draw(d) {
    const W = 1080,
      H = 1350,
      art = window.ART.phone,
      c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = W;
    c.height = H;
    const face = (w, s, it = '') => `${it} ${w} ${s}px "Ledger Sans", Lato, sans-serif`;
    const [sky, hill, logo] = await Promise.all([
      either('site/art/sky-phone-1320'),
      either('site/art/mountain-phone-1320'),
      load('site/img/logo.svg'),
      ...[400, 700, 900].map((w) => document.fonts.load(face(w, 40))),
    ]);
    const w = W * 1.06,
      h = (w * art.h) / art.w,
      x = (W - w) / 2,
      y = 250 - art.lifts.summit.at(-1)[1] * h;
    g.fillStyle = '#0D0A42';
    g.fillRect(0, 0, W, H);
    g.drawImage(sky, x, y, w, h);
    g.drawImage(hill, x, y, w, h);
    const shade = (a, b, from, to) => {
      const s = g.createLinearGradient(0, a, 0, b);
      s.addColorStop(0, from);
      s.addColorStop(1, to);
      g.fillStyle = s;
      g.fillRect(0, Math.min(a, b), W, Math.abs(b - a));
    };
    shade(0, 240, 'rgba(11,8,56,.72)', 'rgba(11,8,56,0)');
    shade(700, 930, 'rgba(13,10,66,0)', 'rgba(13,10,66,.97)');
    g.fillStyle = 'rgba(13,10,66,.97)';
    g.fillRect(0, 929, W, H - 929);
    const stroke = (P, color, width, cap = 'butt') => {
      g.beginPath();
      P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineCap = cap;
      g.lineJoin = 'round';
      g.stroke();
    };
    for (const l of LL.lifts) {
      if (!art.lifts[l.id]) continue;
      const P = art.lifts[l.id].map((p) => [x + p[0] * w, y + p[1] * h]),
        C = LL.cum(P);
      stroke(P, 'rgba(16,11,72,.9)', 19, 'round');
      let a = 0;
      for (const [k, s] of d.segs[l.id]) {
        stroke(LL.sub(P, a, Math.min(1, a + s), C), LL.col[k], k === 'open' ? 12 : 7);
        a += s;
      }
      for (const p of [P[0], P.at(-1)]) {
        g.beginPath();
        g.arc(p[0], p[1], 7, 0, 7);
        g.fillStyle = '#fff';
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#100B48';
        g.stroke();
      }
    }
    const say = (t, px, py, f, color = '#fff', align = 'left') => {
      g.font = f;
      g.fillStyle = color;
      g.textAlign = align;
      g.fillText(t, px, py);
      return g.measureText(t).width;
    };
    g.drawImage(logo, 60, 56, 262, (262 * logo.height) / logo.width);
    say(LL.fmt(d.date), 60, 972, face(700, 42));
    g.letterSpacing = '-8px';
    const big = say(LL.p(d.pct), 52, 1142, face(900, 196));
    g.letterSpacing = '0px';
    say('%', 52 + big + 4, 1070, face(900, 92));
    say('Daily Lift Score', W - 60, 1070, face(700, 42), '#fff', 'right');
    say(LL.ranOf(d), W - 60, 1126, face(400, 42), '#fff', 'right');
    let kx = 60;
    const used = new Set(LL.lifts.flatMap((l) => d.segs[l.id].map((s) => s[0])));
    for (const [k, t] of LL.ST)
      if (used.has(k)) {
        g.beginPath();
        g.arc(kx + 13, 1213, 13, 0, 7);
        g.fillStyle = LL.col[k];
        g.fill();
        kx += 38 + say(t, kx + 38, 1224, face(700, 32)) + 34;
      }
    say('Opening at the bottom, closing at the top', 60, 1276, face(400, 28), '#D7D6EE');
    say('theliftledger.com', W - 60, 1276, face(900, 32), '#fff', 'right');
    say('Independent. Not affiliated with Mt. Bachelor. Map data © OpenStreetMap contributors.', 60, 1318, face(400, 23), '#D7D6EE');
    return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/jpeg', 0.92));
  }
  LL.dayImage = draw;

  const box = q('#pic');
  let url = '',
    opener = null;
  LL.openPicture = async () => {
    const d = LL.day();
    opener = document.activeElement;
    box.innerHTML = `<div class="ch"><h2>${LL.fmt(d.date, 'md')}, as a picture</h2><button class="cx" data-close aria-label="Close"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div><div class="pi"><p role="status">Drawing it.</p></div><div class="pa"></div>`;
    box.showModal();
    try {
      const blob = await draw(d),
        name = `lift-ledger-${d.date}.jpg`,
        file = new File([blob], name, { type: 'image/jpeg' });
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      const img = new Image(1080, 1350);
      img.src = url;
      img.alt = `${LL.dayText(d)} The mountain with each lift line colored by status.`;
      box.querySelector('.pi').replaceChildren(img);
      const bar = box.querySelector('.pa'),
        save = document.createElement('a');
      if (sheet() && navigator.canShare?.({ files: [file] })) {
        const b = document.createElement('button');
        b.className = 'pill';
        b.textContent = 'Share the picture';
        b.onclick = () => navigator.share({ files: [file], text: LL.shareText() }).catch(() => {});
        bar.append(b);
      }
      save.className = bar.children.length ? 'lk' : 'pill';
      save.href = url;
      save.download = name;
      save.textContent = 'Save the picture';
      bar.append(save);
      bar.firstChild.focus();
    } catch (e) {
      console.warn('The Lift Ledger: picture, ' + e.message);
      box.querySelector('.pi').innerHTML = '<p role="alert">The picture didn’t come out. The link still works.</p>';
    }
  };
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target.closest('[data-close]')) box.close();
  });
  box.addEventListener('close', () => opener?.focus({ preventScroll: true }));
})();
