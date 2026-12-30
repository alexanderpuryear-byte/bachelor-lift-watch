/* The Lift Ledger: how much of Mt. Bachelor's posted lift time was observed open,
   each lift weighted by its vertical feet.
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
const pacific = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: p.year + '-' + p.month + '-' + p.day, min: +p.hour * 60 + +p.minute };
};
const longDay = (iso, opts) => day(iso, Object.assign({ weekday: 'long', month: 'long' }, opts));
const longMonthDay = (iso) => longDay(iso, { weekday: undefined });
const tenths = (v) => Math.round(v * 10); // the way pct() shows a number, so differences match what's on screen
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n) => WORDS[n] || String(n);
const pct = (v) => (v == null ? 'No data' : (Math.round(v * 10) / 10).toFixed(Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1) + '%');
const short = (name) => String(name).replace(/ Express$/, '').replace(/ Carpet$/, '');
// Mt. Bachelor's four lift statuses, in brand colors. 'none' is posted time no check covered.
const STATUS = { open: ['Open', 's-open'], closed: ['Closed', 's-closed'], hold: ['On Hold', 's-hold'], expected: ['Expected', 's-expected'] };
const SCOLOR = { open: '#36B77E', closed: '#FF653F', hold: '#FFC85C', expected: '#8E8CB0', none: '#C9C6DC' };
const GLYPH = { open: 'M5 10.5l3.2 3.2L15 7', closed: 'M6.5 6.5l7 7M13.5 6.5l-7 7', hold: 'M5.5 10h9', expected: 'M10 5.5v9M5.5 10h9' };
const icon = (st) => {
  const e = svg('svg', { viewBox: '0 0 20 20', width: 18, height: 18, class: 'ico', 'aria-hidden': 'true' });
  e.append(svg('circle', { cx: 10, cy: 10, r: 10, fill: SCOLOR[st] }));
  if (GLYPH[st]) e.append(svg('path', { d: GLYPH[st], fill: 'none', stroke: '#16115E', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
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
  for (const l of big) per[l.id] = { id: l.id, name: short(l.name), vertical: Number(l.vertical), daily: [], shares: [], days: 0 };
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
    let ranFt = 0, allFt = 0; // vertical feet, each lift's scaled by its share of posted time open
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
      p.daily.push(o / sched);
      const sh = {};
      for (const [k2, m2] of seg) sh[k2] = (sh[k2] || 0) + m2 / sched;
      p.shares.push(sh);
      if (o > 0) { p.days++; ran.push(l.id); } else notRan.push(l.id);
      ranFt += p.vertical * o / sched; allFt += p.vertical;
    }
    // A day's percent: each lift's share of its posted time open, weighted by its vertical feet
    // over the total vertical of all scored lifts.
    history.push({ date: d.date, pct: allFt ? 100 * ranFt / allFt : null, ran, notRan, checks, segs });
  }
  // The season number is the average of the daily percents. Every open day counts the same.
  const eff = mean(history.filter((h) => h.pct != null).map((h) => h.pct));
  // Each lift's bar: the average day's share of posted time in each status.
  const avgShare = (p, k2) => mean(p.shares.map((sh) => sh[k2] || 0)) || 0;
  const rows = Object.values(per).map((p) => ({ ...p, pct: p.daily.length ? 100 * mean(p.daily) : null,
    share: Object.fromEntries(['open', 'hold', 'expected', 'closed', 'none'].map((k2) => [k2, avgShare(p, k2)])) }))
    .sort((a, b) => (b.pct != null) - (a.pct != null) || (b.pct || 0) - (a.pct || 0) || b.vertical - a.vertical);
  return { eff, daysOpen, first, last, rows, latest, big, now, history, label: sz.label };
}

/* ---------- masthead numbers ---------- */
function drawHero(s) {
  const e = $('s-eff');
  e.replaceChildren();
  if (s.eff == null) e.textContent = 'No data';
  else e.textContent = pct(s.eff);
  if (s.eff == null) $('s-eff-note').textContent = 'No open days recorded yet.';
  $('s-days').textContent = String(s.daysOpen);
  $('season-label').textContent = s.label;
  $('s-days-note').textContent = s.first ? 'Since ' + longMonthDay(s.first) : '';
  $('updated').textContent = s.latest ? 'Last checked ' + longDay(s.latest.date) + ' at ' + clock(s.latest.t) + '.' : 'No checks recorded yet.';
  // The chart shows open days only. Once the mountain has closed for a day, the headline says so.
  const span = s.first ? Math.round((Date.parse(s.last) - Date.parse(s.first)) / 864e5) + 1 : 0;
  $('chart-title').textContent = span > s.daysOpen ? 'Every open day since opening day.' : 'Every day since opening day.';
}

/* ---------- the mountain ---------- */
let MTN = null, LIFTS = null, STATE = null, QUOTES = {};
function drawMap(s) {
  const box = $('map');
  if (!MTN) return;
  const W = MTN.w, H = MTN.h;
  const wide = box.clientWidth >= 700;
  const vb = wide ? [0, 280, W, H - 280] : [30, 330, 2200, 1050];
  box.setAttribute('viewBox', vb.join(' '));
  const k = vb[2] / Math.max(box.clientWidth, 1);        // SVG units per screen pixel
  const dpr = window.devicePixelRatio || 1;
  box.replaceChildren(svg('title', { id: 'map-title' }));
  box.firstChild.textContent = "Mt. Bachelor's lifts on the selected day";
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
  fig.onclick = () => { tip.hidden = true; }; // a tap off the lines closes the note
  const showTip = (ev, text) => {
    const r = fig.getBoundingClientRect();
    tip.textContent = text; tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(ev.clientX - r.left + 14, r.width - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, ev.clientY - r.top - tip.offsetHeight - 12) + 'px';
  };
  const order = Object.keys(MTN.lifts).sort((a, b) => (big.has(a) ? 1 : 0) - (big.has(b) ? 1 : 0));
  const labels = svg('g', { 'pointer-events': 'none' }); // names go on last, so no lift line covers them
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
    { // every lift is named, on phones too
      const fs = wide ? 13 : 11;
      const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      const flip = ang > 90 || ang < -90;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const a = flip ? ang + 180 : ang;
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const off = (wide ? 12 : 9) * k, nx = (y2 - y1) / len, ny = -(x2 - x1) / len;
      const sx = mx + nx * off * (flip ? -1 : 1), sy = my + ny * off * (flip ? -1 : 1);
      const label = svg('text', { x: sx, y: sy, class: 'lbl', 'text-anchor': 'middle', transform: 'rotate(' + a.toFixed(1) + ' ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')', 'font-size': fs * k, 'stroke-width': 3.4 * k });
      label.textContent = names[id] || id;
      labels.append(label);
    }
    const r = byId[id];
    const share = {};
    for (const [st, m] of seg) share[st] = (share[st] || 0) + m;
    const parts = ['open', 'hold', 'expected', 'closed', 'none'].filter((st) => share[st])
      .map((st) => (st === 'none' ? 'no data' : STATUS[st][0].toLowerCase()) + ' ' + pct(100 * share[st] / total));
    const text = (names[id] || id) + (D ? ', ' + longMonthDay(D.date) + ': ' + parts.join(', ') + '. ' : '. ') + (r && r.pct != null ? 'Open ' + pct(r.pct) + ' of scheduled time this season.' : 'No scheduled hours this season.');
    const hit = svg('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 18, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'stroke', tabindex: 0 });
    hit.append(svg('title', {})); hit.firstChild.textContent = text;
    hit.addEventListener('pointermove', (ev) => showTip(ev, text));
    hit.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse') tip.hidden = true; });
    hit.addEventListener('click', (ev) => { ev.stopPropagation(); showTip(ev, text); });
    hit.addEventListener('focus', () => { const b = hit.getBoundingClientRect(); showTip({ clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 }, text); });
    hit.addEventListener('blur', () => { tip.hidden = true; });
    g.append(hit);
    box.append(g);
  }
  box.append(labels);
  if (MTN.places && MTN.places.Summit) {
    const [px, py] = MTN.places.Summit;
    const t = svg('text', { x: px * W + 14 * k, y: py * H - 8 * k, class: 'place', 'font-size': 13 * k, 'stroke-width': 3 * k });
    t.textContent = 'Summit 9,065 ft';
    box.append(t);
  }
  $('map-date').textContent = D ? longDay(D.date) : '';
  $('map-ran').textContent = D ? D.ran.length + ' of ' + (D.ran.length + D.notRan.length) + ' lifts ran.' : '';
}

/* ---------- lift by lift ---------- */
function drawLifts(s) {
  const rows = s.rows;
  if (!s.daysOpen) $('lift-lede').textContent = 'No open days recorded yet this season.';
  const ol = $('rows');
  ol.replaceChildren();
  rows.forEach((r, i) => {
    const li = el('li', 'row');
    li.append(el('span', 'rank', String(i + 1).padStart(2, '0')));
    const who = el('div', 'who');
    const n = el('span', 'name', r.name);
    who.append(n, el('span', 'vert', r.vertical.toLocaleString('en-US') + ' ft of vertical'));
    const bar = el('span', 'bar');
    // Same order and colors as the key at the top of the page.
    const order = [['open', 'b-open', 'open'], ['closed', 'b-closed', 'closed'], ['hold', 'b-hold', 'on hold'], ['expected', 'b-expected', 'expected'], ['none', 'b-none', 'no data']];
    const fills = order.map(([k2, cls]) => { const seg = el('i', cls); bar.append(seg); return [seg, r.share[k2]]; });
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', r.name + ': ' + order.filter(([k2]) => r.share[k2] > 0).map(([k2, , word]) => word + ' ' + pct(100 * r.share[k2])).join(', '));
    const meta = el('span', 'meta');
    if (r.days) meta.append('Ran ', el('b', null, String(r.days)), ' of ' + s.daysOpen + (s.daysOpen === 1 ? ' day' : ' days'));
    else if (s.daysOpen) meta.append("Hasn't opened yet this season");
    const share = el('span', 'pct' + (r.pct == null ? ' pct-none' : ''), r.pct == null ? 'No scheduled hours' : pct(r.pct));
    if (r.pct != null) share.append(el('small', null, 'of scheduled time open'));
    li.append(who, share, bar, meta);
    ol.append(li);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      for (const [seg, v] of fills) seg.style.width = Math.max(0, 100 * v) + '%';
    }));
  });
}

/* ---------- how we count ---------- */
// Each scored lift's weight in a day's percent: its vertical over the total vertical of all
// scored lifts, the same weights score() uses. Built from data/lifts.json.
function drawWorth(s) {
  const lifts = s.rows.slice().sort((a, b) => b.vertical - a.vertical);
  const total = lifts.reduce((a, l) => a + l.vertical, 0);
  $('worth-card').hidden = !total;
  if (!total) return;
  const worth = (l) => 100 * l.vertical / total;
  const row = (name, ft, share) => {
    const tr = el('tr'), th = el('th', null, name);
    th.scope = 'row';
    tr.append(th, el('td', 'num', ft.toLocaleString('en-US') + ' ft'), el('td', 'num', pct(share)));
    return tr;
  };
  $('worth-rows').replaceChildren(...lifts.map((l) => row(l.name, l.vertical, worth(l))));
  $('worth-total').replaceChildren(row('Total', total, 100));
  // Summed in tenths, the way the table shows them.
  const shown = lifts.reduce((a, l) => a + Math.round(worth(l) * 10), 0);
  $('worth-note').hidden = shown === 1000;
  $('worth-note').textContent = shown === 1000 ? '' : 'Yes, those percentages add up to ' + pct(shown / 10) + ". That's rounding. I've checked several times.";
  // The same numbers inside the sentences. The HTML holds the last known values as a fallback.
  const by = Object.fromEntries(lifts.map((l) => [l.id, l]));
  const fill = {
    lifts: () => word(lifts.length),
    total: () => total.toLocaleString('en-US'),
    ft: (l) => l.vertical.toLocaleString('en-US'),
    share: (l) => pct(worth(l)),
    half: (l) => pct(worth(l) / 2).replace('%', ''),
    ratio: () => by.northwest && by.rainbow && word(Math.round(by.northwest.vertical / by.rainbow.vertical)),
  };
  for (const e of document.querySelectorAll('[data-fill]')) {
    const [what, id] = e.dataset.fill.split(':');
    const text = id && !by[id] ? null : fill[what](by[id]);
    if (text) e.textContent = text;
  }
}

/* ---------- day picker on the mountain ---------- */
let PICK = null;
// One key, drawn twice: on the mountain and over the lift bars. The bars add posted time no check covered.
function drawKey() {
  const fill = (ul, sts) => {
    if (!ul || ul.childElementCount) return;
    for (const st of sts) { const li = el('li'); li.append(icon(st), st === 'none' ? 'No Data' : STATUS[st][0]); ul.append(li); }
  };
  fill($('map-key'), ['open', 'closed', 'hold', 'expected']);
  fill($('bar-key'), ['open', 'closed', 'hold', 'expected', 'none']);
}
// Every open day as a bar, oldest on the left. A bar's height is that day's percent. Picking a
// bar shows that day on the mountain and in the day numbers below it.
function drawPicker(s) {
  const H = s.history;
  const box = $('days-chart');
  box.replaceChildren();
  if (!H.length) { box.append(el('p', 'chart-empty', 'No open days yet.')); return; }
  if (!PICK || !H.some((h) => h.date === PICK)) PICK = H[H.length - 1].date;
  let month = '';
  H.forEach((h, i) => {
    const b = el('button', 'dbar' + (h.date === PICK ? ' on' : ''));
    b.type = 'button';
    b.dataset.date = h.date;
    b.setAttribute('aria-pressed', String(h.date === PICK));
    b.setAttribute('aria-label', longDay(h.date) + '. Daily Lift Score: ' + pct(h.pct));
    b.title = longDay(h.date) + '\nDaily Lift Score: ' + pct(h.pct);
    const col = el('span', 'dcol'); const fill = el('i'); fill.style.height = Math.max(2, h.pct || 0) + '%'; col.append(fill);
    const m = h.date.slice(0, 7);
    const lab = el('span', 'dlab', m !== month ? monthDay(h.date) : String(Number(h.date.slice(8))));
    month = m;
    b.append(col, lab);
    b.addEventListener('click', () => pick(h.date));
    b.addEventListener('keydown', (ev) => {
      const j = ev.key === 'ArrowLeft' ? i - 1 : ev.key === 'ArrowRight' ? i + 1 : -1;
      if (j >= 0 && j < H.length) { ev.preventDefault(); pick(H[j].date); box.querySelector('[data-date="' + H[j].date + '"]').focus(); }
    });
    box.append(b);
  });
  const on = box.querySelector('.on');
  if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - box.clientWidth / 2;
}
function pick(date) {
  if (!STATE || !date) return;
  PICK = date;
  drawPicker(STATE); drawMap(STATE); drawHistory(STATE); drawQuotes(STATE);
}

/* ---------- day by day ---------- */
function drawHistory(s) {
  const H = s.history;
  if (!H.length) {
    $('h-date').textContent = 'No open days yet.';
    $('h-ran').textContent = $('h-not').textContent = '0';
    $('h-pct').textContent = 'No data';
    $('h-ran-names').textContent = $('h-not-names').textContent = '';
    $('h-vs').hidden = true;
    return;
  }
  if (!PICK || !H.some((h) => h.date === PICK)) PICK = H[H.length - 1].date;
  const h = H.find((x) => x.date === PICK);
  const names = Object.fromEntries(s.rows.map((r) => [r.id, r.name]));
  const list = (ids) => ids.map((id) => names[id] || id).join(', ');
  const total = h.ran.length + h.notRan.length;
  $('h-date').textContent = longDay(h.date, { year: 'numeric' });
  $('h-ran').textContent = h.ran.length + ' of ' + total;
  $('h-ran-names').textContent = h.ran.length ? list(h.ran) + '.' : 'None.';
  $('h-not').textContent = h.notRan.length + ' of ' + total;
  $('h-not-names').textContent = h.notRan.length ? list(h.notRan) + '.' : 'None.';
  $('h-pct').textContent = pct(h.pct);
  // Against the season average, in percentage points. One day has nothing to compare with.
  const enough = h.pct != null && s.eff != null && H.filter((x) => x.pct != null).length > 1;
  const gap = enough ? tenths(h.pct) - tenths(s.eff) : 0;
  $('h-vs').hidden = !enough;
  $('h-vs').textContent = gap === 0 ? 'Right at the season average.'
    : pct(Math.abs(gap) / 10).replace('%', '') + ' percentage point' + (Math.abs(gap) === 10 ? '' : 's') + (gap > 0 ? ' above' : ' below') + ' the season average.';
}

/* ---------- the group ---------- */
// data/quotes.json: { "YYYY-MM-DD": [{ "text": "exact words", "time": "optional label" }] }.
// Quotes are copied word for word. A day with no entry says no comments were
// collected. An empty list means the group was read and nothing was about the lifts.
function drawQuotes(s) {
  const box = $('quotes');
  box.replaceChildren();
  const H = s.history;
  if (!H.length) { $('q-date').textContent = 'No open days yet.'; $('q-lede').textContent = ''; $('q-note').hidden = true; $('quotes-more').hidden = true; fitQuotes(); return; }
  const date = PICK && H.some((h) => h.date === PICK) ? PICK : H[H.length - 1].date;
  $('q-date').textContent = longDay(date);
  const list = (QUOTES && Array.isArray(QUOTES[date]) ? QUOTES[date] : []).filter((q) => q && q.text);
  $('q-note').hidden = !list.length;
  $('q-lede').textContent = !list.length ? ''
    : (list.length === 1 ? 'An observation' : 'A few observations') + ' from the Mt. Bachelor Conditions Facebook group that day, shared exactly as written, minus the names.';
  if (!list.length) {
    // Days before the first collected comment, and days with no entry, were never read.
    const firstRead = Object.keys(QUOTES || {}).filter((d) => QUOTES[d] && QUOTES[d].length).sort()[0];
    const read = firstRead && date > firstRead && Array.isArray(QUOTES[date]);
    box.append(el('li', 'quotes-empty', read ? 'No lift chatter to report that day.' : "I don't have the group's comments for that day."));
    $('quotes-more').hidden = true; fitQuotes(); return;
  }
  for (const q of list) {
    const li = el('li');
    const b = el('blockquote', 'quote');
    b.append(el('p', null, '\u201C' + q.text + '\u201D'));
    if (q.time) b.append(el('cite', null, q.time));
    li.append(b);
    box.append(li);
  }
  const more = $('quotes-more');
  more.hidden = list.length <= QUOTES_SHOWN;
  more.textContent = list.length + ' quotes that day. Scroll the box for the rest.';
  fitQuotes();
}
// Busy days scroll inside the box: about two and a half quotes show, so the cut says there's more.
const QUOTES_SHOWN = 3;
function fitQuotes() {
  const box = $('quotes');
  const items = box.children;
  box.scrollTop = 0;
  if (items.length <= QUOTES_SHOWN) {
    box.classList.remove('scroll-y', 'at-end'); box.style.maxHeight = ''; box.removeAttribute('tabindex'); box.removeAttribute('aria-label');
    return;
  }
  const third = items[QUOTES_SHOWN - 1];
  box.style.maxHeight = (third.offsetTop - items[0].offsetTop + Math.min(third.offsetHeight / 2, 70)) + 'px';
  box.classList.add('scroll-y'); box.classList.remove('at-end');
  box.tabIndex = 0;
  box.setAttribute('aria-label', items.length + ' quotes. Scroll for more.');
}
$('quotes').addEventListener('scroll', (ev) => {
  const b = ev.currentTarget;
  b.classList.toggle('at-end', b.scrollTop + b.clientHeight >= b.scrollHeight - 2);
}, { passive: true });
let qW = 0;
window.addEventListener('resize', () => { const w = window.innerWidth; if (Math.abs(w - qW) > 2) { qW = w; fitQuotes(); } });

/* ---------- load ---------- */
async function load() {
  const bust = '?t=' + Math.floor(Date.now() / 300000);
  const get = (p) => fetch(p + bust).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
  try {
    const [index, lifts, mtn] = await Promise.all([get('data/index.json'), get('data/lifts.json'), MTN ? Promise.resolve(MTN) : get('assets/mountain.json')]);
    const days = (await Promise.all(index.map((d) => get('data/days/' + d + '.json').catch(() => null)))).filter(Boolean);
    QUOTES = await get('data/quotes.json').catch(() => ({}));
    LIFTS = lifts; MTN = mtn;
    STATE = score(days, lifts);
    drawHero(STATE); drawKey(); drawPicker(STATE); drawMap(STATE); drawLifts(STATE); drawWorth(STATE); drawHistory(STATE); drawQuotes(STATE);
  } catch (e) {
    $('updated').textContent = "The lift data didn't load. Refresh the page to try again.";
  }
  // The page has its full height now. Larry waits for this before he looks for his spot.
  if (!load.done) { load.done = true; document.dispatchEvent(new Event('ledger:drawn')); }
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
