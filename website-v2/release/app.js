/* The Lift Ledger: how much of Mt. Bachelor's posted lift time was observed open,
   each lift weighted by its vertical feet.

   This file is the scoring code and nothing else. Everything from MIN_VERTICAL_FT down to the
   "masthead numbers" marker is the production scoring block, byte for byte. The nightly share card
   (scripts/season.mjs) cuts the block out by those two markers, so neither may move.
   The page in site/js reads window.LEDGER and never scores anything itself. */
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
/* The numbers go to the page through here. */
window.LEDGER = { score, scheduled, pacific, publishedDays, PUBLISH_MIN };
})();
