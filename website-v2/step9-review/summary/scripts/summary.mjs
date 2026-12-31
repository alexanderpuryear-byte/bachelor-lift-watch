// Writes data/summary.json: the page's own record of the published winter, ready made, so a phone does not have to
// read every day file before it can draw. Nothing here scores anything. It runs the scoring block in app.js and
// site/js/record.js, the same two files the page runs, behind the same 5 PM Pacific gate.
// Usage: node scripts/summary.mjs [root] [now, ISO, tests only] > data/summary.json
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || '.',
  at = process.argv[3] ? Date.parse(process.argv[3]) : null;
const code = process.env.SITE || root; // tests keep the code and the data in different places
const read = (r, p) => fs.readFileSync(path.join(r, p), 'utf8');
class Clock extends Date {
  constructor(...a) {
    super(...(a.length ? a : at ? [at] : []));
  }
  static now() {
    return at ?? super.now();
  }
}
const w = { LL: null, LEDGER: null };
for (const f of ['app.js', 'site/js/core.js', 'site/js/record.js'])
  new Function('window', 'document', 'Date', 'matchMedia', 'location', 'addEventListener', read(code, f))(
    w,
    { querySelector: () => null },
    Clock,
    () => ({ matches: false }),
    { hash: '' },
    () => {},
  );
const { LL, LEDGER } = w;

const lifts = read(root, 'data/lifts.json');
const listed = [...new Set(JSON.parse(read(root, 'data/index.json')))].sort();
const dates = LEDGER.publishedDays(
  listed.map((date) => ({ date })),
  LEDGER.pacific(),
).map((d) => d.date);

/* the newest winter with an open day, exactly as the page picks it. a file that will not read stops the run */
let rec = null;
for (const y of [...new Set(dates.map(LL.seasonOf))].sort((a, b) => b - a)) {
  const raw = dates.filter((d) => LL.seasonOf(d) === y).map((d) => JSON.parse(read(root, `data/days/${d}.json`)));
  rec = LL.publish(raw, JSON.parse(lifts));
  if (rec.days.length) break;
}
if (!rec?.days.length) {
  console.error('No published open day. No summary.');
  process.exit(2);
}
if (!LL.sound(rec)) throw new Error('The summary does not add up. Not written.');
process.stdout.write(JSON.stringify({ v: 1, dates: dates.join(), lifts, rec }));
