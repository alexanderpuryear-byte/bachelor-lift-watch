// A browser, the release, and one scenario's clock and files. Used by every browser test.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import '../scenarios.js';
import fs from 'node:fs';
import path from 'node:path';
import { serve, RELEASE } from './serve.mjs';
import { files, SNAP } from './block.mjs';
const need = createRequire(execSync('npm root -g').toString().trim() + '/');
export const { chromium } = need('playwright');
export const snap = files(SNAP),
  quotes = JSON.parse(fs.readFileSync(new URL('../../../data/quotes.json', import.meta.url), 'utf8'));
/* scenario by key on the December 29 snapshot. world.set() swaps it while pages are open */
export const world = async (key = 'real', port = 0) => {
  const w = { key, count: {}, extra: null };
  w.set = (k, days = snap.days) => {
    w.key = k;
    w.now = (w.file = LLScenarios.server(k, days, snap.lifts, quotes)).now;
  };
  w.set(key);
  const s = await serve(port, '127.0.0.1', async (p) => {
    /* WebDriver browsers cannot fake a clock, so the page is handed one */
    if (w.clock && p.endsWith('.html'))
      return {
        body: fs
          .readFileSync(path.join(RELEASE, p), 'utf8')
          .replace(
            '<head>',
            `<head><script>(()=>{const D=Date,a=D.parse('${w.now}'),b=D.now(),n=()=>a+D.now()-b;window.Date=class extends D{constructor(...x){if(x.length)super(...x);else super(n())}static now(){return n()}}})()</script>`,
          ),
      };
    if (!p.startsWith('data/')) return null;
    w.count[p] = (w.count[p] || 0) + 1;
    const r = (w.extra && w.extra(p)) || w.file.reply(p);
    if (r.delay) await new Promise((z) => setTimeout(z, r.delay));
    return r;
  });
  return Object.assign(w, { url: s.url + '/', close: s.close });
};
export const tally = () => {
  const t = { n: 0, bad: 0 };
  t.ok = (what, pass, detail = '') => {
    t.n++;
    if (!pass) t.bad++;
    console.log((pass ? 'ok    ' : 'FAIL  ') + what + (pass ? '' : '  ' + JSON.stringify(detail)));
  };
  t.end = (name) => {
    console.log(`${t.n - t.bad} of ${t.n} ${name} passed`);
    return t.bad ? 1 : 0;
  };
  return t;
};
