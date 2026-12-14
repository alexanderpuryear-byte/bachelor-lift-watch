/* The Lift Ledger: how much of Mt. Bachelor's posted lift time was observed open.
   Data lives in data/, written every 15 minutes by scripts/collect.mjs. The page shows a
   day's checks from 5 PM Pacific that day. */
(() => {
'use strict';

const MIN_VERTICAL_FT = 300; // only lifts with more vertical than this are scored
const MAX_GAP = 45;          // the first check covers up to 45 minutes before it
const C = { violet: '#3730AA', green: '#36B77E', coral: '#FF653F', white: '#FFFFFF', midnight: '#16115E' };

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const mins = (s) => { const m = /^(\d{1,2}):?(\d{2})$/.exec(String(s || '').trim()); return m ? +m[1] * 60 + +m[2] : null; };
const span = (s) => { const m = /^(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/.exec(String(s || '')); if (!m) return null; const a = mins(m[1]), b = mins(m[2]); return a != null && b > a ? [a, b] : null; };
const clock = (m) => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); return ((h + 11) % 12 + 1) + ':' + mm + (h < 12 ? ' AM' : ' PM'); };
const hour = (m) => { const h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
const day = (iso, opts) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }, opts));
const monthDay = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
const range = (a, b) => {
  if (!a) return '';
  if (a === b) return monthDay(a);
  return a.slice(0, 7) === b.slice(0, 7) ? monthDay(a) + ' to ' + Number(b.slice(8)) : monthDay(a) + ' to ' + monthDay(b);
};
const pacific = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: p.year + '-' + p.month + '-' + p.day, min: +p.hour * 60 + +p.minute };
};
const pct = (v) => (v == null ? 'No data' : (Math.round(v * 10) / 10).toFixed(Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1) + '%');
const short = (name) => String(name).replace(/ Express$/, '').replace(/ Carpet$/, '');
// Mt. Bachelor's four lift statuses, in brand colors. 'none' is posted time no check covered.
const STATUS = { open: ['Open', 's-open'], closed: ['Closed', 's-closed'], hold: ['On hold', 's-hold'], expected: ['Expected', 's-expected'] };
const SCOLOR = { open: '#36B77E', closed: '#FF653F', hold: '#FFC85C', expected: '#8E8CB0', none: '#C9C6DC' };
const GLYPH = { open: 'M5 10.5l3.2 3.2L15 7', closed: 'M6.5 6.5l7 7M13.5 6.5l-7 7', hold: 'M5.5 10h9', expected: 'M10 5.5v9M5.5 10h9' };
const icon = (st) => {
  const e = svg('svg', { viewBox: '0 0 20 20', width: 18, height: 18, class: 'ico', 'aria-hidden': 'true' });
  e.append(svg('circle', { cx: 10, cy: 10, r: 10, fill: SCOLOR[st] }), svg('path', { d: GLYPH[st], fill: 'none', stroke: '#16115E', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  return e;
};

/* ---------- scoring ---------- */
/* A day counts as open when any lift open to the public ran. Lifts marked "public": false in
   data/lifts.json (Chipmunk Carpet, ski school only) don't open the day on their own. */
let NOT_PUBLIC = new Set();
const publicOpen = (lifts) => Object.entries(lifts).some(([id, st]) => st === 'open' && !NOT_PUBLIC.has(id));
function season(days) {
  const opened = days.filter((d) => Object.values(d.obs || {}).some((o) => o && !o.err && o.lifts && publicOpen(o.lifts)));
  const ref = (opened.length ? opened : days).map((d) => d.date).sort().pop();
  if (!ref) return { days: [], label: 'Season' };
  const y = +ref.slice(0, 4), start = +ref.slice(5, 7) >= 8 ? y : y - 1;
  const from = start + '-08-01', to = (start + 1) + '-07-31';
  return { days: days.filter((d) => d.date >= from && d.date <= to), label: start + '-' + String((start + 1) % 100).padStart(2, '0') + ' season' };
}

/* Scheduled hours are the hours Mt. Bachelor posts for the lift that day. With no hours
   posted that day, the lift's last posted hours in data/lifts.json apply. Red Chair posts
   "Select days only" and is scored on 9:00 AM to 3:30 PM, set in data/lifts.json. */
function scheduled(l, checks) {
  let win = null;
  for (const c of checks) { const s = span(c.hours[l.id]); if (s) win = s; }
  if (win) return win;
  const s = [mins(l.open), mins(l.close)];
  return s[0] != null && s[1] != null && s[1] > s[0] ? s : null;
}

/* The public page updates once a day at 5 PM Pacific. Checks run every 15 minutes, but a day's
   checks show only after 5 PM that day. Before then the page shows the days through yesterday. */
const PUBLISH_MIN = 17 * 60;
const publishedDays = (days, now) => days.filter((d) => d.date < now.date || (d.date === now.date && now.min >= PUBLISH_MIN));

const parse = (d) => Object.entries(d.obs || {}).map(([k, o]) => ({ key: k, t: mins(k), o: o || {}, lifts: (o && o.lifts) || {}, hours: (o && o.hours) || {}, posted: (o && o.posted) || {} }))
  .filter((c) => c.t != null).sort((a, b) => a.t - b.t);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

function score(rawDays, lifts) {
  NOT_PUBLIC = new Set(lifts.filter((l) => l.public === false).map((l) => l.id));
  const now = pacific();
  const allDays = publishedDays(rawDays, now);
  const sz = season(allDays);
  const days = sz.days;
  const big = lifts.filter((l) => Number(l.vertical) > MIN_VERTICAL_FT);
  const per = {};
  for (const l of big) per[l.id] = { id: l.id, name: short(l.name), vertical: Number(l.vertical), daily: [], ranShare: [], closedShare: [], noneShare: [], days: 0 };
  let daysOpen = 0, first = null, last = null, latest = null;
  const history = []; // one entry per open day: { date, pct, ran, notRan, checks }
  for (const d of allDays.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)))) {
    for (const c of parse(d)) {
      if (!c.o.err && Object.keys(c.lifts).length) latest = { date: d.date, ...c };
    }
  }
  for (const d of days.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)))) {
    const checks = parse(d);
    const good = checks.filter((c) => !c.o.err && Object.keys(c.lifts).length > 0);
    if (!good.some((c) => publicOpen(c.lifts))) continue; // a day is open when any public lift ran
    daysOpen++; first = first || d.date; last = d.date;
    const cap = d.date === now.date ? now.min : 24 * 60; // a day still in progress counts only up to now
    let dayOpen = 0, daySched = 0;
    const segs = {}; // each lift's day in order: [[status, minutes], ...]
    const ran = [], notRan = [];
    for (const l of big) {
      const win = scheduled(l, good);
      if (!win) continue;
      const end = Math.min(win[1], cap);
      if (end <= win[0]) continue;
      let o = 0, s = 0;
      const seg = [];
      // A check's status holds until the next check or the end of posted hours. Checks from
      // before the posted open don't count. The first check after the open also covers up to
      // 45 minutes before it. Posted time with no check that covers it is not counted as run.
      const inHours = good.filter((c) => c.t >= win[0]);
      for (let m = win[0]; m < end; m++) {
        let best = null;
        for (const c of inHours) { if (c.t <= m) best = c; else break; }
        if (!best) { const next = inHours[0]; if (next && next.t - m <= MAX_GAP) best = next; }
        const st = best ? best.lifts[l.id] : undefined;
        const key = st === undefined ? 'none' : STATUS[st] ? st : 'closed';
        const run = seg[seg.length - 1];
        if (run && run[0] === key) run[1]++; else seg.push([key, 1]);
        if (st === undefined) continue;
        s++;
        if (st === 'open') o++;
      }
      segs[l.id] = seg;
      const sched = end - win[0];
      const p = per[l.id];
      p.daily.push(o / sched); p.ranShare.push(o / sched); p.closedShare.push((s - o) / sched); p.noneShare.push((sched - s) / sched);
      if (o > 0) { p.days++; ran.push(l.id); } else notRan.push(l.id);
      dayOpen += o; daySched += sched;
    }
    // A day's percent: the share of that day's posted lift time that the checks found open.
    history.push({ date: d.date, pct: daySched ? 100 * dayOpen / daySched : null, ran, notRan, checks, segs });
  }
  // The season number is the average of the daily percents. Every open day counts the same.
  const eff = mean(history.filter((h) => h.pct != null).map((h) => h.pct));
  const rows = Object.values(per).map((p) => ({ ...p, pct: p.daily.length ? 100 * mean(p.daily) : null,
    ran: mean(p.ranShare) || 0, closed: mean(p.closedShare) || 0, none: mean(p.noneShare) || 0 }))
    .sort((a, b) => (b.pct != null) - (a.pct != null) || (b.pct || 0) - (a.pct || 0) || b.vertical - a.vertical);
  return { eff, daysOpen, first, last, rows, latest, big, now, history, label: sz.label };
}

/* ---------- masthead numbers ---------- */
function drawHero(s) {
  const e = $('s-eff');
  e.replaceChildren();
  if (s.eff == null) e.textContent = 'No data';
  else e.textContent = pct(s.eff);
  const n = s.history.filter((h) => h.pct != null).length;
  $('s-eff-note').textContent = s.eff == null ? 'No lift observations recorded yet.'
    : n === 1 ? 'One open day so far, ' + range(s.first, s.last) + '.'
      : 'The average of ' + n + ' open days, ' + range(s.first, s.last) + '.';
  $('s-days').textContent = String(s.daysOpen);
  $('season-label').textContent = s.label;
  $('s-days-note').textContent = s.first ? 'Since ' + monthDay(s.first) : '';
  $('updated').textContent = s.latest ? 'Last checked ' + day(s.latest.date) + ' at ' + clock(s.latest.t) : 'No lift observations recorded yet.';
}

/* ---------- the mountain ---------- */
let MTN = null, LIFTS = null, STATE = null;
function drawMap(s) {
  const box = $('map');
  if (!MTN) return;
  const W = MTN.w, H = MTN.h;
  const wide = box.clientWidth >= 700;
  const vb = wide ? [0, 280, W, H - 280] : [300, 360, 1800, 970];
  box.setAttribute('viewBox', vb.join(' '));
  const k = vb[2] / Math.max(box.clientWidth, 1);        // SVG units per screen pixel
  const dpr = window.devicePixelRatio || 1;
  box.replaceChildren(svg('title', { id: 'map-title' }));
  box.firstChild.textContent = "Mt. Bachelor's lifts on the chosen day";
  box.append(svg('image', { href: box.clientWidth * dpr > 1300 ? 'assets/mountain-2400.webp' : 'assets/mountain-1200.webp', x: 0, y: 0, width: W, height: H }));
  const defs = svg('defs', {});
  const grad = svg('linearGradient', { id: 'fade-top', x1: 0, y1: 0, x2: 0, y2: 1 });
  grad.append(svg('stop', { offset: 0, 'stop-color': C.midnight, 'stop-opacity': 1 }), svg('stop', { offset: 1, 'stop-color': C.midnight, 'stop-opacity': 0 }));
  defs.append(grad);
  box.append(defs, svg('rect', { x: vb[0], y: vb[1], width: vb[2], height: vb[3] * 0.16, fill: 'url(#fade-top)' }));
  // The map shows the chosen day: green if the lift ran that day, coral if it didn't.
  const D = s.history.find((h) => h.date === PICK) || s.history[s.history.length - 1] || null;
  const ranSet = new Set(D ? D.ran : []);
  const big = new Set(s.big.map((l) => l.id));
  const byId = Object.fromEntries(s.rows.map((r) => [r.id, r]));
  const names = Object.fromEntries((LIFTS || []).map((l) => [l.id, short(l.name)]));
  const fig = $('mtn');
  fig.querySelectorAll('.tip').forEach((t) => t.remove());
  const tip = el('div', 'tip'); tip.hidden = true; fig.append(tip);
  const showTip = (ev, text) => {
    const r = fig.getBoundingClientRect();
    tip.textContent = text; tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(ev.clientX - r.left + 14, r.width - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, ev.clientY - r.top - tip.offsetHeight - 12) + 'px';
  };
  const order = Object.keys(MTN.lifts).sort((a, b) => (big.has(a) ? 1 : 0) - (big.has(b) ? 1 : 0));
  for (const id of order) {
    const [bx, by, tx, ty] = MTN.lifts[id];
    const x1 = bx * W, y1 = by * H, x2 = tx * W, y2 = ty * H;
    const g = svg('g', {});
    if (!big.has(id)) {
      g.append(svg('line', { x1, y1, x2, y2, stroke: 'rgba(255,255,255,.8)', 'stroke-width': 1.5, 'stroke-dasharray': '2 4', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }));
      box.append(g);
      continue;
    }
    const run = ranSet.has(id);
    // The line reads like the day: opening time at the bottom terminal, closing time at the top.
    const seg = (D && D.segs[id] && D.segs[id].length) ? D.segs[id] : [['none', 1]];
    const total = seg.reduce((a, x) => a + x[1], 0);
    g.append(svg('line', { x1, y1, x2, y2, stroke: C.white, 'stroke-width': 9.5, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }));
    let at = 0;
    for (const [st, m] of seg) {
      const f0 = at / total, f1 = (at + m) / total; at += m;
      g.append(svg('line', { x1: x1 + (x2 - x1) * f0, y1: y1 + (y2 - y1) * f0, x2: x1 + (x2 - x1) * f1, y2: y1 + (y2 - y1) * f1,
        stroke: SCOLOR[st], 'stroke-width': 6, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'butt' }));
    }
    for (const [cx, cy, r, st] of [[x1, y1, 4.4, seg[0][0]], [x2, y2, 5.2, seg[seg.length - 1][0]]]) {
      g.append(svg('circle', { cx, cy, r: r * k, fill: C.white, stroke: SCOLOR[st], 'stroke-width': 2.4, 'vector-effect': 'non-scaling-stroke' }));
    }
    if (box.clientWidth >= 700) {
      const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      const flip = ang > 90 || ang < -90;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const a = flip ? ang + 180 : ang;
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const off = 12 * k, nx = (y2 - y1) / len, ny = -(x2 - x1) / len;
      const sx = mx + nx * off * (flip ? -1 : 1), sy = my + ny * off * (flip ? -1 : 1);
      const label = svg('text', { x: sx, y: sy, class: 'lbl', 'text-anchor': 'middle', transform: 'rotate(' + a.toFixed(1) + ' ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')', 'font-size': 13 * k, 'stroke-width': 3.4 * k });
      label.textContent = names[id] || id;
      g.append(label);
    }
    const r = byId[id];
    const share = {};
    for (const [st, m] of seg) share[st] = (share[st] || 0) + m;
    const parts = ['open', 'hold', 'expected', 'closed', 'none'].filter((st) => share[st])
      .map((st) => (st === 'none' ? 'no check' : STATUS[st][0].toLowerCase()) + ' ' + pct(100 * share[st] / total));
    const text = (names[id] || id) + (D ? ', ' + monthDay(D.date) + ': ' + parts.join(', ') + '. ' : '. ') + pct(r ? r.pct : null) + ' this season.';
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
  $('map-note').textContent = !D ? ''
    : D.pct === 100 ? day(D.date) + ': every lift ran open to close. Exactly the kind of boring we like.'
      : day(D.date) + ': ' + D.ran.length + ' of ' + (D.ran.length + D.notRan.length) + ' lifts ran. Each line reads bottom to top, opening to close.';
}

/* ---------- lift by lift ---------- */
function drawLifts(s) {
  const rows = s.rows, M = rows.length;
  // Built only from the counts, so it stays true as the data changes.
  $('lift-lede').textContent = s.daysOpen
    ? 'All ' + M + ' lifts, ranked by how much of their posted hours they ran across ' + s.daysOpen + (s.daysOpen === 1 ? ' open day.' : ' open days.') + ' Ties go to the lift with more vertical.'
    : 'No lift observations recorded yet this season.';
  const ol = $('rows');
  ol.replaceChildren();
  rows.forEach((r, i) => {
    const li = el('li', 'row');
    li.append(el('span', 'rank', String(i + 1).padStart(2, '0')));
    const who = el('div', 'who');
    const n = el('span', 'name', r.name);
    who.append(n, el('span', 'vert', r.vertical.toLocaleString('en-US') + ' ft vertical'));
    const bar = el('span', 'bar');
    const parts = [['b-ran', r.ran], ['b-closed', r.closed], ['b-none', r.none]];
    const fills = parts.map(([cls, v]) => { const seg = el('i', cls); bar.append(seg); return [seg, v]; });
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', r.name + ': ran ' + pct(100 * r.ran) + ', closed ' + pct(100 * r.closed) + ', no check ' + pct(100 * r.none));
    const meta = el('span', 'meta');
    meta.append(el('b', null, String(r.days)), (r.days === 1 ? ' day ran' : ' days ran') + ' of ' + s.daysOpen + (s.daysOpen === 1 ? ' day open' : ' days open'));
    li.append(who, r.pct != null ? el('span', 'pct', pct(r.pct)) : el('span', 'pct pct-none', 'No posted hours'), bar, meta);
    ol.append(li);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      for (const [seg, v] of fills) seg.style.width = Math.max(0, 100 * v) + '%';
    }));
  });
}

/* ---------- day picker on the mountain ---------- */
let PICK = null;
function drawKey() {
  const ul = $('map-key');
  if (ul.childElementCount) return;
  for (const st of ['open', 'closed', 'hold', 'expected']) { const li = el('li'); li.append(icon(st), STATUS[st][0]); ul.append(li); }
}
function drawPicker(s) {
  const H = s.history; // oldest first, so the slider moves forward in time
  const sel = $('m-day'), rng = $('m-slide');
  sel.replaceChildren();
  if (!H.length) { sel.disabled = rng.disabled = true; sel.append(el('option', null, 'No open days yet')); return; }
  sel.disabled = false; rng.disabled = H.length < 2;
  for (const h of H.slice().reverse()) { const o = el('option', null, day(h.date)); o.value = h.date; sel.append(o); }
  if (!PICK || !H.some((h) => h.date === PICK)) PICK = H[H.length - 1].date;
  sel.value = PICK;
  rng.min = 0; rng.max = H.length - 1; rng.value = H.findIndex((h) => h.date === PICK);
  rng.setAttribute('aria-valuetext', day(PICK));
}
function pick(date) {
  if (!STATE || !date) return;
  PICK = date;
  drawPicker(STATE); drawMap(STATE); drawHistory(STATE);
}

/* ---------- day by day ---------- */
function drawHistory(s) {
  const H = s.history.slice().reverse(); // newest first
  const sel = $('h-day');
  const box = $('h-body');
  sel.replaceChildren();
  if (!H.length) {
    sel.disabled = true;
    sel.append(el('option', null, 'No open days yet'));
    $('h-ran').textContent = $('h-not').textContent = $('h-pct').textContent = '0';
    $('h-pct').textContent = 'No data';
    $('h-ran-names').textContent = $('h-not-names').textContent = '';
    return;
  }
  sel.disabled = false;
  for (const h of H) { const o = el('option', null, day(h.date, { year: 'numeric' })); o.value = h.date; sel.append(o); }
  if (!PICK || !H.some((h) => h.date === PICK)) PICK = H[0].date;
  sel.value = PICK;
  const h = H.find((x) => x.date === PICK);
  const names = Object.fromEntries(s.rows.map((r) => [r.id, r.name]));
  const list = (ids) => ids.map((id) => names[id] || id).join(', ');
  const total = h.ran.length + h.notRan.length;
  $('h-ran').textContent = String(h.ran.length);
  $('h-ran-label').textContent = 'of ' + total + (h.ran.length === 1 ? ' lift ran' : ' lifts ran');
  $('h-ran-names').textContent = h.ran.length ? list(h.ran) + '.' : 'None.';
  $('h-not').textContent = String(h.notRan.length);
  $('h-not-label').textContent = 'of ' + total + (h.notRan.length === 1 ? " lift didn't run" : " lifts didn't run");
  $('h-not-names').textContent = h.notRan.length ? list(h.notRan) + '.' : 'None.';
  $('h-pct').textContent = pct(h.pct);
}

/* ---------- load ---------- */
async function load() {
  const bust = '?t=' + Math.floor(Date.now() / 300000);
  const get = (p) => fetch(p + bust).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
  try {
    const [index, lifts, mtn] = await Promise.all([get('data/index.json'), get('data/lifts.json'), MTN ? Promise.resolve(MTN) : get('assets/mountain.json')]);
    const days = (await Promise.all(index.map((d) => get('data/days/' + d + '.json').catch(() => null)))).filter(Boolean);
    LIFTS = lifts; MTN = mtn;
    STATE = score(days, lifts);
    drawHero(STATE); drawKey(); drawPicker(STATE); drawMap(STATE); drawLifts(STATE); drawHistory(STATE);
  } catch (e) {
    $('updated').textContent = "The lift data didn't load. Refresh the page to try again.";
    $('s-eff-note').textContent = '';
  }
}
let lastW = 0, frame = 0;
new ResizeObserver(() => {
  const w = $('map').clientWidth;
  if (!STATE || Math.abs(w - lastW) < 2) return;
  lastW = w; cancelAnimationFrame(frame); frame = requestAnimationFrame(() => drawMap(STATE));
}).observe($('mtn'));
$('h-day').addEventListener('change', (e) => pick(e.target.value));
$('m-day').addEventListener('change', (e) => pick(e.target.value));
$('m-slide').addEventListener('input', (e) => { if (STATE && STATE.history[+e.target.value]) pick(STATE.history[+e.target.value].date); });
setInterval(() => { if (document.visibilityState === 'visible') load(); }, 5 * 60 * 1000);
load();
})();
