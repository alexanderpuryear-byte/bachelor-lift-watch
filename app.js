/* The Lift Ledger: how much of Mt. Bachelor's scheduled lift time actually runs.
   Data lives in data/, written every 30 minutes by scripts/collect.mjs. */
(() => {
'use strict';

const MIN_VERTICAL_FT = 300; // only lifts with more vertical than this are scored
const MAX_GAP = 45;          // a check speaks for at most 45 minutes either side
const SLOTS = [];            // check times, minutes after midnight: 9:05 AM to 3:05 PM
for (let m = 9 * 60 + 5; m <= 15 * 60 + 5; m += 30) SLOTS.push(m);

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const mins = (s) => { const m = /^(\d{1,2}):?(\d{2})$/.exec(String(s || '').trim()); return m ? +m[1] * 60 + +m[2] : null; };
const span = (s) => { const m = /^(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/.exec(String(s || '')); if (!m) return null; const a = mins(m[1]), b = mins(m[2]); return a != null && b > a ? [a, b] : null; };
const clock = (m) => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); return ((h + 11) % 12 + 1) + ':' + mm + (h < 12 ? '\u00a0AM' : '\u00a0PM'); };
const hour = (m) => { const h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? '\u00a0AM' : '\u00a0PM'); };
const day = (iso, opts) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }, opts));
const pacific = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: p.year + '-' + p.month + '-' + p.day, min: +p.hour * 60 + +p.minute };
};
const pct1 = (v) => (v == null ? '—' : (Math.round(v * 10) / 10).toFixed(Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1) + '%');
const hrs = (m) => { const h = Math.round(m / 6) / 10; return (Number.isInteger(h) ? String(h) : h.toFixed(1)) + ' h'; };
const join = (names) => (names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]);
const short = (name) => String(name).replace(/ Express$/, '').replace(/ Carpet$/, '');
const STATUS = { open: ['Open', 'd-run'], closed: ['Closed', 'd-closed'], hold: ['On hold', 'd-hold'], expected: ['Expected', 'd-exp'] };

/* ---------- scoring ---------- */
function score(days, lifts) {
  const big = lifts.filter((l) => Number(l.vertical) > MIN_VERTICAL_FT);
  const per = {};
  for (const l of big) per[l.id] = { id: l.id, name: short(l.name), vertical: Number(l.vertical), open: 0, seen: 0, days: 0 };
  let seasonOpen = 0, seasonSeen = 0, daysOpen = 0, latest = null;
  for (const d of days.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)))) {
    const checks = Object.entries(d.obs || {}).map(([k, o]) => ({ key: k, t: mins(k), o: o || {}, lifts: (o && o.lifts) || {}, hours: (o && o.hours) || {} }))
      .filter((c) => c.t != null).sort((a, b) => a.t - b.t);
    const good = checks.filter((c) => !c.o.err && Object.keys(c.lifts).length > 0);
    for (const c of good) if (c.o.src !== 'report' && c.o.src !== 'screenshot') latest = { date: d.date, ...c };
    if (!good.some((c) => Object.values(c.lifts).includes('open'))) continue;
    daysOpen++;
    for (const l of big) {
      let win = [mins(l.open), mins(l.close)];
      for (const c of good) { const s = span(c.hours[l.id]); if (s) win = s; } // posted hours win
      if (win[0] == null || win[1] == null || win[1] <= win[0]) continue;
      let open = 0, seen = 0;
      for (let m = win[0]; m < win[1]; m++) {
        let best = null, gap = Infinity;
        for (const c of good) { const g = Math.abs(c.t - m); if (g < gap) { gap = g; best = c; } }
        if (!best || gap > MAX_GAP || best.lifts[l.id] === undefined) continue;
        seen++;
        if (best.lifts[l.id] === 'open') open++;
      }
      const p = per[l.id];
      p.open += open; p.seen += seen; if (open > 0) p.days++;
      seasonOpen += open; seasonSeen += seen;
    }
  }
  const rows = Object.values(per).map((p) => ({ ...p, pct: p.seen ? 100 * p.open / p.seen : 0 }))
    .sort((a, b) => b.pct - a.pct || b.open - a.open || b.vertical - a.vertical);
  return { eff: seasonSeen ? 100 * seasonOpen / seasonSeen : null, daysOpen, rows, latest, big };
}

/* ---------- hero ---------- */
function drawHero(s) {
  const e = $('s-eff');
  e.replaceChildren();
  if (s.eff == null) e.textContent = '—';
  else {
    const v = Math.round(s.eff * 10) / 10, whole = Math.floor(v), dec = Math.round((v - whole) * 10);
    e.append(String(whole));
    const sm = el('small', null, (dec ? '.' + dec : '') + '%');
    e.append(sm);
  }
  $('s-days').textContent = String(s.daysOpen);
  $('updated').textContent = s.latest ? 'Updated ' + day(s.latest.date) + ', ' + clock(s.latest.t) : 'Waiting for the first check';
}

/* ---------- the mountain ---------- */
let MTN = null;
function drawMap(s) {
  const box = $('map');
  if (!MTN) return;
  const W = MTN.w, H = MTN.h;
  const wide = box.clientWidth >= 700;
  const vb = wide ? [0, 200, W, H - 200] : [300, 360, 1800, 970];
  box.setAttribute('viewBox', vb.join(' '));
  const k = vb[2] / Math.max(box.clientWidth, 1);        // SVG units per screen pixel
  const dpr = window.devicePixelRatio || 1;
  box.replaceChildren(svg('title', { id: 'map-title' }));
  box.firstChild.textContent = "Mt. Bachelor's lifts at the last check";
  box.append(svg('image', { href: box.clientWidth * dpr > 1300 ? 'assets/mountain-2400.webp' : 'assets/mountain-1200.webp', x: 0, y: 0, width: W, height: H }));
  // Blend the top edge of the picture into the page, under the lift lines.
  const defs = svg('defs', {});
  const grad = svg('linearGradient', { id: 'fade-top', x1: 0, y1: 0, x2: 0, y2: 1 });
  grad.append(svg('stop', { offset: 0, 'stop-color': '#16115E', 'stop-opacity': 1 }), svg('stop', { offset: 1, 'stop-color': '#16115E', 'stop-opacity': 0 }));
  defs.append(grad);
  box.append(defs, svg('rect', { x: vb[0], y: vb[1], width: vb[2], height: vb[3] * 0.16, fill: 'url(#fade-top)' }));
  const status = s.latest ? s.latest.lifts : {};
  const big = new Set(s.big.map((l) => l.id));
  const byId = Object.fromEntries(s.rows.map((r) => [r.id, r]));
  const names = Object.fromEntries((LIFTS || []).map((l) => [l.id, short(l.name)]));
  const tip = el('div', 'tip'); tip.hidden = true;
  const fig = $('mtn');
  fig.querySelectorAll('.tip').forEach((t) => t.remove());
  fig.append(tip);
  const showTip = (ev, text) => {
    const r = fig.getBoundingClientRect();
    tip.textContent = text; tip.hidden = false;
    const x = Math.min(ev.clientX - r.left + 14, r.width - tip.offsetWidth - 8);
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, ev.clientY - r.top - tip.offsetHeight - 12) + 'px';
  };
  const order = Object.keys(MTN.lifts).sort((a, b) => (big.has(a) ? 1 : 0) - (big.has(b) ? 1 : 0));
  for (const id of order) {
    const [bx, by, tx, ty] = MTN.lifts[id];
    const x1 = bx * W, y1 = by * H, x2 = tx * W, y2 = ty * H;
    const g = svg('g', {});
    const st = status[id];
    if (!big.has(id)) {
      g.append(svg('line', { x1, y1, x2, y2, stroke: 'rgba(255,244,226,.75)', 'stroke-width': 1.5, 'stroke-dasharray': '2 4', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }));
      box.append(g);
      continue;
    }
    const run = st === 'open';
    g.append(svg('line', { x1, y1, x2, y2, stroke: 'rgba(16,12,74,.55)', 'stroke-width': 7, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }));
    g.append(svg('line', { x1, y1, x2, y2, stroke: run ? '#2FBF7A' : '#FF653F', 'stroke-width': run ? 4 : 3, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', opacity: run ? 1 : 0.92 }));
    if (run) g.append(svg('line', { x1, y1, x2, y2, class: 'chairs', stroke: '#FFF4E2', 'stroke-width': 2.4, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }));
    for (const [cx, cy, r] of [[x1, y1, 4.2], [x2, y2, 5]]) {
      g.append(svg('circle', { cx, cy, r: r * k, fill: '#FFF4E2', stroke: run ? '#2FBF7A' : '#FF653F', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }));
    }
    if (box.clientWidth >= 700) {
      const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      const flip = ang > 90 || ang < -90;
      const t = 0.5;
      const mx = x1 + (x2 - x1) * t, my = y1 + (y2 - y1) * t;
      const a = flip ? ang + 180 : ang;
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const off = 11 * k, nx = (y2 - y1) / len, ny = -(x2 - x1) / len;   // stay on one side of the line
      const sx = mx + nx * off * (flip ? -1 : 1), sy = my + ny * off * (flip ? -1 : 1);
      const label = svg('text', { x: sx, y: sy, class: 'lbl', 'text-anchor': 'middle', transform: 'rotate(' + a.toFixed(1) + ' ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')', 'font-size': 13 * k, 'stroke-width': 3.2 * k });
      label.textContent = names[id] || id;
      g.append(label);
    }
    const r = byId[id];
    const text = (names[id] || id) + ': ' + (STATUS[st] ? STATUS[st][0].toLowerCase() : 'no data') + ' at the last check. Ran ' + pct1(r ? r.pct : 0) + ' of its scheduled time this season.';
    const hit = svg('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 18, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'stroke', tabindex: 0 });
    hit.append(svg('title', {})); hit.firstChild.textContent = text;
    hit.addEventListener('pointermove', (ev) => showTip(ev, text));
    hit.addEventListener('pointerleave', () => { tip.hidden = true; });
    g.append(hit);
    box.append(g);
  }
  if (MTN.places && MTN.places.Summit) {
    const [px, py] = MTN.places.Summit;
    const t = svg('text', { x: px * W + 14 * k, y: py * H - 8 * k, class: 'place', 'font-size': 13 * k, 'stroke-width': 3 * k });
    t.textContent = 'Summit 9,065 ft';
    box.append(t);
  }
  $('map-note').textContent = s.latest ? 'Lifts at the last check: ' + day(s.latest.date) + ', ' + clock(s.latest.t) : '';
}

/* ---------- lift by lift ---------- */
function drawLifts(s) {
  const rows = s.rows, M = rows.length;
  const ran = rows.filter((r) => r.open > 0), never = rows.filter((r) => r.open === 0);
  let head;
  if (!ran.length) head = 'No big lift has run yet.';
  else if (never.length && ran.length <= 3) head = join(ran.map((r) => r.name)) + (ran.length === 1 ? ' has' : ' have') + ' done all the running.';
  else if (never.length) head = ran.length + ' of ' + M + ' big lifts have run this season.';
  else head = rows[0].name + ' leads at ' + pct1(rows[0].pct) + '.';
  $('lift-head').textContent = head;
  $('lift-lede').textContent = never.length
    ? never.length + ' of ' + M + " big lifts haven't turned a chair yet this season. Every minute they sit counts against the mountain."
    : 'Every big lift has run at least once this season. Here is how much of its scheduled time each one ran.';
  const live = new Set(s.latest && s.latest.date === pacific().date ? Object.keys(s.latest.lifts).filter((k) => s.latest.lifts[k] === 'open') : []);
  const ol = $('rows');
  ol.replaceChildren();
  rows.forEach((r, i) => {
    const li = el('li', 'row');
    li.append(el('span', 'rank', String(i + 1).padStart(2, '0')));
    const nm = el('div', 'who');
    const n = el('span', 'name', r.name);
    if (live.has(r.id)) { const p = el('span', 'live'); p.append(el('i', 'dot d-run'), 'Running'); n.append(p); }
    nm.append(n, el('span', 'vert', r.vertical.toLocaleString('en-US') + ' ft vertical'));
    const bar = el('span', 'bar'); const fill = el('i'); bar.append(fill);
    bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', r.name + ' ran ' + pct1(r.pct) + ' of its scheduled time');
    const meta = el('span', 'meta');
    meta.append(el('b', null, String(r.days)), r.days === 1 ? ' day open' : ' days open', ' · ', el('b', null, hrs(r.open)), ' run');
    li.append(nm, el('span', 'pct', pct1(r.pct)), bar, meta);
    ol.append(li);
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = Math.max(0, Math.min(100, r.pct)) + '%'; }));
  });
}

/* ---------- the data feed ---------- */
function drawFeed(s, lifts) {
  const L = s.latest;
  const now = pacific();
  if (!L) { $('feed-head').textContent = 'Waiting for the first check.'; return; }
  const bigOpen = s.big.filter((l) => L.lifts[l.id] === 'open').length;
  $('feed-head').textContent = bigOpen + ' of ' + s.big.length + ' big lifts open at ' + clock(L.t) + '.';
  $('f-last').textContent = day(L.date) + ', ' + clock(L.t);
  let next = null;
  for (const m of SLOTS) if (m > now.min) { next = m; break; }
  $('f-next').textContent = next != null ? clock(next) + ' today' : clock(SLOTS[0]) + ' tomorrow';
  const tb = $('feed-rows');
  tb.replaceChildren();
  const sorted = lifts.slice().sort((a, b) => (Number(b.vertical) > MIN_VERTICAL_FT) - (Number(a.vertical) > MIN_VERTICAL_FT) || Number(b.vertical) - Number(a.vertical));
  for (const l of sorted) {
    const tr = el('tr');
    const smallLift = Number(l.vertical) <= MIN_VERTICAL_FT;
    const st = STATUS[L.lifts[l.id]] || ['Not listed', 'd-none'];
    const s1 = el('span', 'st'); s1.append(el('i', 'dot ' + st[1]), st[0]);
    const posted = span(L.hours[l.id]);
    const raw = L.o.posted && L.o.posted[l.id];
    const hours = posted ? hour(posted[0]) + ' to ' + hour(posted[1]) : raw ? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase() : 'Not posted';
    const td1 = el('td', smallLift ? 'small' : null, l.name);
    const td2 = el('td'); td2.append(s1);
    tr.append(td1, td2, el('td', 'hrs' + (smallLift ? ' small' : ''), hours), el('td', 'num vcol' + (smallLift ? ' small' : ''), Number(l.vertical) ? Number(l.vertical).toLocaleString('en-US') + ' ft' : '—'));
    tb.append(tr);
  }
}

/* ---------- load ---------- */
let LIFTS = null, STATE = null;
async function load() {
  const bust = '?t=' + Math.floor(Date.now() / 300000);
  const get = (p) => fetch(p + bust).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
  try {
    const [index, lifts, mtn] = await Promise.all([get('data/index.json'), get('data/lifts.json'), MTN ? Promise.resolve(MTN) : get('assets/mountain.json')]);
    const days = (await Promise.all(index.map((d) => get('data/days/' + d + '.json').catch(() => null)))).filter(Boolean);
    LIFTS = lifts; MTN = mtn;
    STATE = score(days, lifts);
    drawHero(STATE); drawMap(STATE); drawLifts(STATE); drawFeed(STATE, lifts);
  } catch (e) {
    $('updated').textContent = 'The data did not load. Refresh in a minute.';
  }
}
let lastW = 0, frame = 0;
new ResizeObserver(() => {
  const w = $('map').clientWidth;
  if (!STATE || Math.abs(w - lastW) < 2) return;
  lastW = w; cancelAnimationFrame(frame); frame = requestAnimationFrame(() => drawMap(STATE));
}).observe($('mtn'));
setInterval(() => { if (document.visibilityState === 'visible') load(); }, 5 * 60 * 1000);
load();
})();
