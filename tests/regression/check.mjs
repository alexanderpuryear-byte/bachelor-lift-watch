// Development only. Proves the scoring results have not changed. Reads, never writes, unless --write-baseline.
// Usage: node tests/regression/check.mjs   (Node 20 or newer, no packages)
// It runs the scoring block from this checkout's app.js on a fixed data snapshot at fixed times.
// See CURRENT_PRODUCT_LOGIC.md, "Regression check".
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const SNAPSHOT = 'c29d3e0e555cb063d2a1cb4715a350eb87474299'; // main, data through December 29, 2026
const FINGERPRINT = '7f7abc4a060d341bcc03441861f14e4c4044436b5b60c89b7703dd4eee5f62d2';
const PROTECTED = ['data', 'scripts', '.github', 'CNAME', '.nojekyll'];
const START = 'const MIN_VERTICAL_FT', END = '/* ---------- masthead numbers';

const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const sha = (s) => createHash('sha256').update(s).digest('hex');
let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log((ok ? 'ok    ' : 'FAIL  ') + name + (ok || !detail ? '' : '\n      ' + detail)); };
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), 'expected ' + JSON.stringify(want) + '\n      got      ' + JSON.stringify(got));

// ---------- the scoring block ----------
const src = readFileSync(join(root, 'app.js'), 'utf8');
check('extraction markers appear once each, in order', src.split(START).length === 2 && src.split(END).length === 2 && src.indexOf(START) < src.indexOf(END));
const block = src.slice(src.indexOf(START), src.indexOf(END));
check('scoring block fingerprint', sha(block) === FINGERPRINT, 'got ' + sha(block));

// The block asks for the current time. This hands it a fixed one.
const scoreAt = (iso) => {
  const Real = Date;
  class Fixed extends Real { constructor(...a) { super(...(a.length ? a : [iso])); } static now() { return Real.parse(iso); } }
  return new Function('document', 'Date', block + '\nreturn score;')({}, Fixed);
};

// ---------- the snapshot, read from git history ----------
try { git('cat-file', '-e', SNAPSHOT + '^{commit}'); } catch {
  console.error('The snapshot commit is not in this clone. Run: git fetch --unshallow origin main');
  process.exit(2);
}
const at = (p) => JSON.parse(git('show', SNAPSHOT + ':' + p));
const lifts = at('data/lifts.json');
const days = at('data/index.json').map((d) => at('data/days/' + d + '.json'));

const r9 = (v) => (v == null ? null : +v.toFixed(9));
const summary = (s) => {
  const total = s.big.reduce((a, l) => a + Number(l.vertical), 0);
  return {
    season: r9(s.eff), daysOpen: s.daysOpen, first: s.first, last: s.last, label: s.label,
    daily: s.history.map((h) => ({ date: h.date, score: r9(h.pct), ran: h.ran, notRan: h.notRan, sequences: sha(JSON.stringify(h.segs)).slice(0, 16) })),
    lifts: s.rows.map((r) => ({ id: r.id, percent: r9(r.pct), daysRan: r.days, weight: r9(100 * r.vertical / total), shares: r.share && Object.fromEntries(Object.entries(r.share).map(([k, v]) => [k, r9(v)])) })),
  };
};
const AFTER = '2026-12-30T01:00:00Z';  // December 29, 5:00 PM Pacific
const BEFORE = '2026-12-30T00:59:00Z'; // December 29, 4:59 PM Pacific
const now = summary(scoreAt(AFTER)(days, lifts));

const file = join(here, 'baseline.json');
if (process.argv.includes('--write-baseline')) {
  // Only after Alex approves a scoring change on main.
  writeFileSync(file, JSON.stringify({ snapshot: SNAPSHOT, evaluatedAt: AFTER, ...now }, null, 1) + '\n');
  console.log('Baseline written.');
}
const want = JSON.parse(readFileSync(file, 'utf8'));
same('baseline belongs to this snapshot and time', [want.snapshot, want.evaluatedAt], [SNAPSHOT, AFTER]);

same('Season Lift Score', now.season, want.season);
same('Days Open and season range', [now.daysOpen, now.first, now.last, now.label], [want.daysOpen, want.first, want.last, want.label]);
same('every Daily Lift Score', now.daily.map((d) => [d.date, d.score]), want.daily.map((d) => [d.date, d.score]));
same('lifts that ran and did not, every day', now.daily.map((d) => [d.ran, d.notRan]), want.daily.map((d) => [d.ran, d.notRan]));
same('status sequences, every lift, every day', now.daily.map((d) => [d.date, d.sequences]), want.daily.map((d) => [d.date, d.sequences]));
same('lift percents', now.lifts.map((l) => [l.id, l.percent]), want.lifts.map((l) => [l.id, l.percent]));
same('lift ranking', now.lifts.map((l) => l.id), want.lifts.map((l) => l.id));
same('lift weights', now.lifts.map((l) => [l.id, l.weight]), want.lifts.map((l) => [l.id, l.weight]));
same('days each lift ran', now.lifts.map((l) => [l.id, l.daysRan]), want.lifts.map((l) => [l.id, l.daysRan]));
same('season share of each status', now.lifts.map((l) => l.shares), want.lifts.map((l) => l.shares));

// ---------- the 5 PM Pacific gate ----------
const before = summary(scoreAt(BEFORE)(days, lifts));
same('4:59 PM hides the day', [before.daysOpen, before.last], [want.daysOpen - 1, want.daily.at(-2).date]);
same('4:59 PM leaves earlier days alone', before.daily, want.daily.slice(0, -1));
same('5:00 PM shows the day', now.last, want.last);
same('the next afternoon changes nothing', summary(scoreAt('2026-12-30T22:00:00Z')(days, lifts)), now);

// ---------- rules, on made-up days ----------
const all = (st) => Object.fromEntries(lifts.map((l) => [l.id, st]));
const made = (date, checks) => ({ date, obs: Object.fromEntries(Object.entries(checks).map(([k, st]) => [k, st === 'error' ? { src: 'none', err: 'x' } : { src: 'api', lifts: typeof st === 'string' ? all(st) : st }])) });
const one = (day, when = '2027-01-11T00:00:00Z') => scoreAt(when)([day], lifts);
const northwest = (s) => s.history[0].segs.northwest; // 9:00 to 3:30, 390 minutes
same('a first check at 9:45 covers back to 9:00', northwest(one(made('2027-01-09', { '0945': 'open' }))), [['open', 390]]);
same('a first check at 9:50 leaves 5 minutes uncovered', northwest(one(made('2027-01-09', { '0950': 'open' }))), [['none', 5], ['open', 385]]);
same('uncovered time lowers the lift percent', r9(one(made('2027-01-09', { '0950': 'open' })).rows.find((r) => r.id === 'northwest').pct), r9(100 * 385 / 390));
same('a check before opening does not count', northwest(one(made('2027-01-09', { '0830': 'closed', '0900': 'open' }))), [['open', 390]]);
same('a missed check carries the last status forward', northwest(one(made('2027-01-09', { '0900': 'closed', '1000': 'error', '1100': 'open' }))), [['closed', 120], ['open', 270]]);
same('hold and expected are not open', r9(one(made('2027-01-09', { '0900': 'hold', '1200': 'expected', '1500': 'open' })).rows.find((r) => r.id === 'northwest').pct), r9(100 * 30 / 390));
same('Chipmunk Carpet alone does not open a day', one(made('2027-01-09', { '0900': { ...all('closed'), chipmunk: 'open' } })).daysOpen, 0);
const spring = made('2027-03-20', { '0900': 'open' });
same('the gate follows daylight time', [one(spring, '2027-03-20T23:59:00Z').daysOpen, one(spring, '2027-03-21T00:00:00Z').daysOpen], [0, 1]);

// ---------- protected files ----------
try {
  const committed = git('diff', '--name-only', 'origin/main...HEAD', '--', ...PROTECTED).trim();
  const local = git('status', '--porcelain', '--', ...PROTECTED).trim();
  check('protected files match main', !committed && !local, [committed, local].filter(Boolean).join('\n      '));
} catch (e) { check('protected files match main', false, 'Could not compare. Run: git fetch origin main'); }

console.log(failed ? '\n' + failed + ' failed.' : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
