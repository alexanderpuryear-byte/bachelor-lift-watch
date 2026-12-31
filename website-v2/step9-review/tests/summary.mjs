// The proposed nightly summary: right when it is right, ignored when it is not, and never the last word. Chromium.
import { world, chromium, tally, summaryFor, snap } from '../../step8-review/tests/world.mjs';
import { score, files } from '../../step8-review/tests/block.mjs';
import fs from 'node:fs';
const t = tally(),
  ok = t.ok,
  b = await chromium.launch();
const open = async (W, wait = 2600) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 } }),
    p = await c.newPage(),
    seen = [];
  await c.clock.setFixedTime(new Date(W.now));
  await c.route(/plausible|elfsight/, (r) => r.abort());
  p.on('pageerror', (e) => ok('no script error', false, e.message));
  await p.exposeFunction('__put', (x) => seen.push(x));
  await p.addInitScript(() => {
    let L;
    Object.defineProperty(window, 'LL', {
      get: () => L,
      set: (v) => {
        L = v;
        let f;
        Object.defineProperty(L, 'receive', {
          get: () =>
            f &&
            ((r, m) => {
              __put([L.src.state, r.season, r.days.length, r.days.at(-1)?.date]);
              return f(r, m);
            }),
          set: (g) => (f = g),
          configurable: true,
        });
      },
      configurable: true,
    });
  });
  await p.goto(W.url);
  await p.waitForTimeout(wait);
  const end = await p.evaluate(() => ({
    state: LL.src.state,
    season: LL.season,
    n: LL.days.length,
    last: LL.latest?.date,
    fresh: !document.querySelector('#fresh').hidden,
    rec: JSON.stringify(LL.rec),
  }));
  await c.close();
  return { seen, end };
};
/* 1. the generator against the production scoring block, on the regression snapshot and on what is published now */
for (const [name, set, iso] of [
  ['December 29 snapshot', snap, null],
  ['published data today', files(), new Date().toISOString()],
]) {
  const W = await world('real');
  W.set('real', set.days);
  const s = JSON.parse(summaryFor(W, iso || W.now).text),
    P = score(set.app, iso || W.now).score(set.days, set.lifts),
    h = P.history.filter((x) => x.pct != null).sort((a, z) => (a.date < z.date ? -1 : 1));
  ok(`${name}: season equals production exactly`, s.rec.season === P.eff, [s.rec.season, P.eff]);
  ok(
    `${name}: ${h.length} days, every daily score equal`,
    h.length === s.rec.days.length && h.every((x, i) => x.pct === s.rec.days[i].pct && x.date === s.rec.days[i].date),
  );
  ok(
    `${name}: ranking order and percents equal`,
    JSON.stringify(P.rows.map((r) => [r.id, r.pct])) === JSON.stringify(s.rec.rows.map((r) => [r.id, r.pct])),
  );
  W.close();
}
/* 2. good summary: used first, then confirmed against every day file */
const W = await world('sim90');
const good = summaryFor(W).text;
W.summary = good;
let r = await open(W);
ok('good summary draws first, as unconfirmed', r.seen[0]?.[0] === 'checking' && r.seen.length === 1, r.seen);
ok(
  'then every day file is read and agrees',
  r.end.state === 'live' && Object.keys(W.count).filter((k) => /days\//.test(k)).length === 90,
  r.end.state,
);
const truth = r.end;
/* 3. each way it can be wrong */
const edit = (f) => {
  const s = JSON.parse(good);
  f(s);
  return JSON.stringify(s);
};
for (const [name, body] of [
  ['missing', { status: 404, body: '' }],
  ['server error', { status: 503, body: '' }],
  ['cut off half way', good.slice(0, good.length >> 1)],
  ['from last night, one day short', edit((s) => ((s.dates = s.dates.split(',').slice(0, -1).join()), s.rec.days.pop()))],
  ['made from another lift list', edit((s) => (s.lifts = s.lifts.replace('2365', '2366')))],
  ['a daily score altered', edit((s) => (s.rec.days[40].pct += 0.1))],
  ['the season score altered', edit((s) => (s.rec.season += 0.1))],
  ['a newer format', edit((s) => (s.v = 2))],
  ['empty', '{}'],
]) {
  W.summary = body;
  r = await open(W);
  ok(`${name}: ignored, the full record shows`, r.seen[0]?.[0] === 'live' && r.end.rec === truth.rec, r.seen);
}
/* 4. a day corrected after the summary was written: the correction wins without a reload */
W.summary = good;
const fix = W.file.reply;
W.file.reply = (p) => {
  const x = fix(p);
  if (!/days\/2027-01-10/.test(p)) return x;
  const d = JSON.parse(x.body);
  for (const o of Object.values(d.obs)) for (const k in o.lifts) o.lifts[k] = 'open';
  return { ...x, body: JSON.stringify(d) };
};
r = await open(W);
ok(
  'corrected day file: the page moves to the corrected score by itself',
  r.seen.length === 2 && r.seen[1][0] === 'live' && r.end.season > truth.season,
  r.seen,
);
W.file.reply = fix;
/* 5. day files fail behind a good summary: the ledger stays, with its date */
W.file.reply = (p) => (/days\//.test(p) ? { status: 503, body: '' } : fix(p));
r = await open(W, 5000);
ok(
  'day files down: summary stays, marked with its date',
  r.end.state === 'old' && r.end.fresh && r.end.season === truth.season,
  r.end.state,
);
W.close();
/* 6. the 5 PM rule, in the generator and in the page */
const G = await world('pre5'),
  early = JSON.parse(summaryFor(G).text),
  at5 = JSON.parse(summaryFor(G, new Date(Date.parse(G.now) + 60e3).toISOString()).text);
ok('4:59 PM: the summary leaves today out', !early.dates.includes('2026-12-29') && !JSON.stringify(early.rec).includes('2026-12-29'));
ok('5:00 PM: today is in', at5.dates.endsWith('2026-12-29') && at5.rec.days.at(-1).date === '2026-12-29');
G.summary = JSON.stringify(at5);
r = await open(G);
ok('a summary that knows too much is refused before 5 PM', r.seen[0]?.[0] === 'live' && r.end.last === '2026-12-28', r.seen);
G.close();
const N = await world('preseason'),
  no = summaryFor(N);
ok('no open day yet: no summary is written', no.code === 2 && no.text === '');
N.close();
const R = await world('real');
r = await open(R);
/* the live site asks since December 31, 2026. the launch copy never did */
const asks = /summary['"]\]/.test(fs.readFileSync(process.env.RELEASE_DIR ? process.env.RELEASE_DIR + '/index.html' : new URL('../../release/index.html', import.meta.url), 'utf8'));
ok(asks ? 'the page asks for the summary once and loads without it' : 'the launch copy never asks for a summary', (R.count['data/summary.json'] || 0) === (asks ? 1 : 0) && r.end.state === 'live', R.count['data/summary.json']);
R.close();
process.exit(t.end('summary checks'));
