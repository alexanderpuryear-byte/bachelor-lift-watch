// Compares the release with the production scoring block: same files, same clock, every number. No browser needed.
// node website-v2/step8-review/tests/data.mjs
import fs from 'node:fs';
import path from 'node:path';
import '../scenarios.js';
import { REPO, RELEASE } from './serve.mjs';
import { cut, git, score, release, files, SNAP } from './block.mjs';
let n = 0,
  bad = 0;
const groups = {};
let G = '';
const ok = (what, a, b) => {
  n++;
  groups[G] ||= [0, 0];
  groups[G][1]++;
  const same =
    b === undefined
      ? !!a
      : typeof a === 'number' && typeof b === 'number'
        ? Math.abs(a - b) < 1e-9
        : JSON.stringify(a) === JSON.stringify(b);
  if (same) groups[G][0]++;
  else {
    bad++;
    if (bad < 25) console.log('FAIL ', G, '|', what, b === undefined ? '' : JSON.stringify([a, b]));
  }
};
const live = fs.readFileSync(path.join(REPO, 'app.js'), 'utf8'),
  v2 = fs.readFileSync(path.join(RELEASE, 'app.js'), 'utf8');

G = 'Scoring block';
{
  ok('release block is production, byte for byte', cut(v2) === cut(live));
  ok('and the same as main on the server', cut(v2) === cut(git('origin/main', 'app.js')));
  ok('and the same as the December 29 snapshot', cut(v2) === cut(git(SNAP, 'app.js')));
  ok('the markers appear once each', [v2.split('const MIN_VERTICAL_FT').length, v2.split('/* ---------- masthead numbers').length], [2, 2]);
  /* the nightly share card runs this exact extraction on the release's app.js */
  const season = fs.readFileSync(path.join(REPO, 'scripts/season.mjs'), 'utf8'),
    out = (dir) => {
      let o = '';
      const F = { readFileSync: (p) => fs.readFileSync(p === 'app.js' ? path.join(dir, 'app.js') : path.join(REPO, p), 'utf8') };
      new Function('fs', 'console', season.replace(/^import.*$/m, ''))(F, {
        log: (s) => {
          o += s;
        },
      });
      return o;
    };
  ok('the share card reads the same numbers from it', out(RELEASE), out(REPO));
  const others = fs
    .readdirSync(path.join(RELEASE, 'site/js'))
    .filter((f) => /MAX_GAP|publishedDays\s*=|function score|MIN_VERTICAL/.test(fs.readFileSync(path.join(RELEASE, 'site/js', f), 'utf8')));
  ok('no other file scores or gates', others, []);
}
/* every number the page can show, against the block's own output */
const compare = (name, F, iso, app = live) => {
  G = name;
  const P = score(app, iso),
    s = P.score(F.days, F.lifts),
    w = release(iso),
    LL = w.LL;
  LL.use(LL.publish(structuredClone(F.days), F.lifts));
  ok('season score', LL.season, s.eff);
  ok('days open', LL.days.length, s.daysOpen);
  ok('season label', LL.label, s.label);
  ok(
    'ranking order',
    LL.rank.map((r) => r.id),
    s.rows.map((r) => r.id),
  );
  const feet = s.rows.reduce((a, r) => a + r.vertical, 0);
  s.rows.forEach((r) => {
    const m = LL.rows[r.id];
    ok(r.id + ' percent', m.pct, r.pct);
    ok(r.id + ' days ran', m.days, r.days);
    ok(r.id + ' vertical', m.vertical, r.vertical);
    ok(r.id + ' weight', m.w, r.vertical / feet);
    for (const k of ['open', 'hold', 'expected', 'closed', 'none']) ok(r.id + ' share ' + k, m.share[k], r.share[k]);
  });
  for (const h of s.history) {
    const d = LL.byDate[h.date];
    ok(h.date + ' published', !!d);
    if (!d) continue;
    ok(h.date + ' score', d.pct, h.pct);
    ok(h.date + ' lifts that ran', d.ran, h.ran.length);
    ok(
      h.date + ' points rebuild the score',
      LL.lifts.reduce((a, l) => a + d.pts[l.id], 0),
      h.pct,
    );
    const good = h.checks.filter((c) => !c.o.err && Object.keys(c.lifts).length);
    for (const l of s.big) {
      const g = h.segs[l.id] || [],
        T = g.reduce((a, q) => a + q[1], 0),
        o = g.reduce((a, q) => a + (q[0] === 'open' ? q[1] : 0), 0),
        win = P.scheduled(l, good);
      ok(`${h.date} ${l.id} status in order, minute by minute`, d.min[l.id], g);
      ok(`${h.date} ${l.id} open share`, d.frac[l.id], T ? o / T : 0);
      ok(`${h.date} ${l.id} points`, d.pts[l.id], T ? ((100 * l.vertical) / feet) * (o / T) : 0);
      ok(`${h.date} ${l.id} scheduled window`, LL.replay[h.date].w[l.id], win && T ? win.join('-') : undefined);
      if (win && T) ok(`${h.date} ${l.id} window length`, win[1] - win[0], T);
    }
    /* replay: at every check, the state on screen is the state in the file */
    for (const t of LL.replay[h.date].t) {
      const c = good.filter((x) => x.t === t).at(-1);
      for (const l of s.big) {
        const [a, b] = (LL.replay[h.date].w[l.id] || '0-0').split('-').map(Number);
        if (t < a || t >= b) continue;
        let m = a,
          k = null;
        for (const [st, len] of d.min[l.id]) {
          if (t >= m && t < m + len) k = st;
          m += len;
        }
        ok(`${h.date} replay ${t} ${l.id}`, k, c.lifts[l.id] ?? 'none');
      }
    }
  }
  ok('nothing extra is published', LL.days.length, s.history.length);
  /* choosing a day never changes the season */
  for (const d of LL.days) {
    LL.s.day = d.date;
    ok(d.date + ' chosen, season unchanged', LL.season, s.eff);
    ok(d.date + ' link comes back to itself', LL.parse('#' + LL.slug(LL.s)).day, d.date === LL.latest.date ? null : d.date);
  }
  for (const l of LL.lifts)
    for (const v of ['', 'score', 'replay', 'season']) {
      const h = [LL.days[0].date, l.id, v].filter(Boolean).join('-'),
        o = LL.parse('#' + h);
      ok('link ' + h, [o.lift, o.view, o.notice], [l.id, v || 'mountain', '']);
    }
  return { s, LL };
};
const snap = files(SNAP),
  now = files(null),
  T5 = '2026-12-30T01:00:00Z';
const a = compare('December 29 snapshot', snap, T5, git(SNAP, 'app.js'));
G = 'Known values';
{
  const f = (d) => a.LL.byDate[d].pct.toFixed(1);
  ok('season 37.4', a.LL.season.toFixed(1), '37.4');
  ok('18 days', a.LL.days.length, 18);
  ok('Dec 29', [f('2026-12-29'), a.LL.byDate['2026-12-29'].ran], ['32.9', 5]);
  ok('Dec 22', f('2026-12-22'), '56.0');
  ok('Dec 24', f('2026-12-24'), '21.6');
  ok('Dec 27', f('2026-12-27'), '67.4');
}
const at = process.env.NOW || new Date().toISOString();
const b = compare('Newest production data', now, at);
const sim = { days: LLScenarios.simulate(180), lifts: now.lifts };
compare('Simulated 180 days', sim, '2027-06-30T01:00:00Z');

/* the later checks: 3:30, 3:45, 4:00 and the late one at 4:14 */
G = '4 PM checks';
{
  const D30 = now.days.find((d) => d.date === '2026-12-30'),
    iso = '2026-12-31T01:05:00Z',
    S = score(live, iso);
  const one = (drop) => {
    const d = structuredClone(D30);
    for (const k of drop) delete d.obs[k];
    const r = S.score([d], now.lifts).history[0];
    return r;
  };
  const len = (r) => Object.fromEntries(Object.entries(r.segs).map(([k, g]) => [k, g.reduce((x, q) => x + q[1], 0)])),
    open = (r) => Object.fromEntries(Object.entries(r.segs).map(([k, g]) => [k, g.reduce((x, q) => x + (q[0] === 'open' ? q[1] : 0), 0)]));
  const full = one([]),
    no414 = one(['1614']),
    to330 = one(['1545', '1600', '1614']);
  ok(
    'all three are saved',
    ['1530', '1545', '1600'].every((k) => D30.obs[k] && !D30.obs[k].err && Object.keys(D30.obs[k].lifts).length === 14),
  );
  ok('scheduled minutes are the same with and without the later checks', len(full), len(to330));
  ok('the 4:14 check changes nothing', [full.pct, full.segs], [no414.pct, no414.segs]);
  const closers = Object.entries(D30.obs['1600'].hours || {})
    .filter(([k, v]) => /-15:30$/.test(v) && full.segs[k])
    .map(([k]) => k);
  ok(
    'lifts posted until 3:30 or earlier gain or lose nothing',
    closers.every((k) => open(full)[k] === open(to330)[k]),
  );
  for (const k in open(full)) ok(k + ' never has more open time than scheduled time', open(full)[k] <= len(full)[k]);
  console.log(
    `December 30: ${full.pct.toFixed(4)}% with every check, ${to330.pct.toFixed(4)}% if checks had stopped at 3:30. Scheduled minutes`,
    JSON.stringify(len(full)),
    'open minutes',
    JSON.stringify(open(full)),
  );
  /* a lift that closes at 3:45: only the later checks can see it */
  const x = structuredClone(D30);
  for (const k of ['1545', '1600', '1614']) x.obs[k].lifts.skyliner = 'closed';
  const lose = S.score([x], now.lifts).history[0];
  ok('a 3:45 closing takes off exactly the last 15 minutes', open(full).skyliner - open(lose).skyliner, 15);
  const y = structuredClone(D30);
  for (const k in y.obs) if (y.obs[k].lifts) y.obs[k].lifts.outback = k >= '1530' ? 'open' : 'closed';
  ok('open after its posted close earns nothing', open(S.score([y], now.lifts).history[0]).outback, 0);
}
G = '5 PM rule';
{
  const last = snap.days.at(-1).date,
    shown = (iso, F = snap) => {
      const LL = release(iso).LL;
      LL.use(LL.publish(F.days, F.lifts));
      return LL;
    };
  ok('4:59 PM hides the day', shown('2026-12-30T00:59:59Z').latest.date, '2026-12-28');
  ok('5:00 PM shows it', shown(T5).latest.date, last);
  const early = shown('2026-12-30T00:59:59Z');
  ok(
    'a direct link to it says only that it is not there',
    early.parse('#' + last).notice,
    'That day isn’t in the published ledger. Here is the latest one that is.',
  );
  ok('and gives the same words as a day that never was', early.parse('#2025-01-01').notice, early.parse('#' + last).notice);
  /* daylight time: March 14, 2027 onward 5 PM is 00:00 UTC. November 1, 2026 back to standard */
  const mk = (date) => {
    const d = structuredClone(snap.days[0]);
    d.date = date;
    return { days: [d], lifts: snap.lifts };
  };
  for (const [date, before, after] of [
    ['2027-03-13', '2027-03-14T00:59:59Z', '2027-03-14T01:00:00Z'],
    ['2027-03-14', '2027-03-14T23:59:59Z', '2027-03-15T00:00:00Z'],
    ['2027-04-10', '2027-04-10T23:59:59Z', '2027-04-11T00:00:00Z'],
    ['2026-10-31', '2026-10-31T23:59:59Z', '2026-11-01T00:00:00Z'],
    ['2026-11-01', '2026-11-02T00:59:59Z', '2026-11-02T01:00:00Z'],
  ]) {
    ok(date + ' at 4:59 PM', shown(before, mk(date)).latest, null);
    ok(date + ' at 5:00 PM', shown(after, mk(date)).latest?.date, date);
  }
}
G = 'Season line';
{
  const d = (date) => {
      const x = structuredClone(snap.days[0]);
      x.date = date;
      return x;
    },
    L = release('2027-12-01T20:00:00Z').LL;
  L.use(L.publish([d('2027-07-31'), d('2027-08-01')], snap.lifts));
  ok('July 31 and August 1 are different seasons', [L.days.length, L.label], [1, '2027-28 season']);
  ok('season of July 31', L.seasonOf('2027-07-31'), 2026);
  ok('season of August 1', L.seasonOf('2027-08-01'), 2027);
}
G = 'Methodology page';
{
  const html = fs.readFileSync(path.join(RELEASE, 'methodology/index.html'), 'utf8'),
    LL = b.LL,
    d = LL.byDate['2026-12-24'];
  for (const l of LL.lifts) {
    ok(l.name + ' weight printed', html.includes(`<td>${LL.ft(l.vertical)} ft</td><td>${LL.p(LL.L[l.id].w * 100)}%</td>`));
    ok(
      l.name + ' example row printed',
      html.includes(
        `<th scope="row">${l.name}</th><td>${(LL.L[l.id].w * 100).toFixed(2)}%</td><td>${(d.frac[l.id] * 100).toFixed(2)}%</td><td>${d.pts[l.id].toFixed(2)}</td>`,
      ),
    );
  }
  ok('example total printed', html.includes(`<td>${d.pct.toFixed(2)}</td>`));
  ok(
    'sentence',
    html.includes(
      `was open for ${LL.p(d.frac.outback * 100)}% of its scheduled time. So it adds ${LL.p(d.pts.outback)} points. All nine together make ${LL.p(d.pct)}%`,
    ),
  );
  ok('December 22 total', html.includes(`${LL.p(LL.byDate['2026-12-22'].pct)}%</strong>`));
}
for (const [k, [p, t]] of Object.entries(groups)) console.log(`${p === t ? 'ok   ' : 'FAIL '} ${k}: ${p} of ${t}`);
console.log(
  `Newest data: through ${b.LL.latest.date}, season ${b.LL.season.toFixed(4)}%, ${b.LL.days.length} days open, ${b.LL.latest.date} ${b.LL.latest.pct.toFixed(4)}% with ${b.LL.latest.ran} lifts`,
);
console.log(`${n - bad} of ${n} comparisons match`);
process.exit(bad ? 1 : 0);
