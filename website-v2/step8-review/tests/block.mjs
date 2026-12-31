// The production scoring block, cut out of any app.js by its two markers, run on any clock. Shared by the tests.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO, RELEASE } from './serve.mjs';
export const cut = (src) => {
  const a = src.indexOf('const MIN_VERTICAL_FT'),
    b = src.indexOf('/* ---------- masthead numbers');
  if (a < 0 || b < 0) throw Error('markers missing');
  return src.slice(a, b);
};
export const git = (rev, p) => execFileSync('git', ['show', `${rev}:${p}`], { cwd: REPO, maxBuffer: 1 << 28 }).toString();
export const clockAt = (iso) =>
  class extends Date {
    constructor(...a) {
      super(...(a.length ? a : [iso]));
    }
    static now() {
      return Date.parse(iso);
    }
  };
export const score = (src, iso) =>
  new Function('document', 'Date', cut(src) + '\nreturn {score, scheduled, pacific, publishedDays};')({}, clockAt(iso));
/* the release's own path from raw files to the page's record, run without a browser */
export const release = (iso) => {
  const w = { LL: null, LEDGER: null },
    D = clockAt(iso);
  const run = (f, extra = '') =>
    new Function(
      'window',
      'document',
      'Date',
      'matchMedia',
      'location',
      'addEventListener',
      fs.readFileSync(path.join(RELEASE, f), 'utf8') + extra,
    )(
      w,
      { querySelector: () => null },
      D,
      () => ({ matches: false }),
      { hash: '' },
      () => {},
    );
  run('app.js');
  run('site/js/core.js');
  run('site/js/record.js');
  run('site/js/links.js');
  return w;
};
export const SNAP = 'c29d3e0e555cb063d2a1cb4715a350eb87474299';
export const files = (rev) => {
  const rd = rev ? (p) => git(rev, p) : (p) => fs.readFileSync(path.join(REPO, p), 'utf8');
  return {
    app: rd('app.js'),
    lifts: JSON.parse(rd('data/lifts.json')),
    days: JSON.parse(rd('data/index.json')).map((d) => JSON.parse(rd(`data/days/${d}.json`))),
  };
};
