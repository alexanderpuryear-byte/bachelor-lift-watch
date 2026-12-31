// Every published day as it stands now, on the page against the site's own script. The clock is stopped at the packing hour. RELEASE_DIR=folder node december30.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { world, chromium, tally } from '../../step8-review/tests/world.mjs';
import { REPO } from '../../step8-review/tests/serve.mjs';
const NOW = process.env.NOW || '2026-12-31T06:00:00Z', t = tally(), W = await world('real'), b = await chromium.launch();
W.extra = (p) => (p.startsWith('data/') && fs.existsSync(`${REPO}/${p}`) ? { body: fs.readFileSync(`${REPO}/${p}`) } : null);
const read = async (width) => {
  const c = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage();
  await c.route(/plausible|elfsight/, (r) => r.abort());
  await p.clock.setFixedTime(new Date(NOW));
  await p.goto(W.url);
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({
    season: document.querySelector('#sn').textContent.trim(),
    days: LL.days.map((d) => ({ date: d.date, pct: LL.p(d.pct), ran: d.ran, sum: LL.lifts.reduce((a, l) => a + d.pts[l.id], 0), raw: d.pct })),
    out: LEDGER.score.length,
    text: document.body.innerText,
  }));
  await c.close();
  return r;
};
const a = await read(1440), n = await read(390);
t.ok('19 published open days', a.days.length === 19, a.days.length);
t.ok('season 38.9%', a.season.startsWith('38.9'), a.season);
const d = a.days.at(-1);
t.ok('December 30 is 64.9%, seven lifts', d.date === '2026-12-30' && d.pct === '64.9' && d.ran === 7, d);
t.ok('each day equals the sum of its lifts', a.days.every((x) => Math.abs(x.sum - x.raw) < 1e-9));
t.ok('phone and desktop agree', JSON.stringify(a.days) === JSON.stringify(n.days) && n.season === a.season);
const src = ['index.html', 'methodology/index.html', ...fs.readdirSync(process.env.RELEASE_DIR + '/site/js').map((f) => 'site/js/' + f)].map((f) => fs.readFileSync(`${process.env.RELEASE_DIR}/${f}`, 'utf8')).join('');
t.ok('no score is typed into the code', !/38\.9|64\.9|37\.4|32\.6/.test(src));
console.log(a.days.map((x) => `${x.date} ${x.pct}% ${x.ran}`).join('\n'));
try { console.log('scripts/season.mjs:', execFileSync('node', ['scripts/season.mjs'], { cwd: REPO, encoding: 'utf8' }).trim().slice(0, 400)); } catch (e) { console.log(e.message.slice(0, 200)); }
t.end('December 30 checks');
process.exit();
