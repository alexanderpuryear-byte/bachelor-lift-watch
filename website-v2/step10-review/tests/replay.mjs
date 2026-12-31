// Replay: the clock, the slider, the mountain, the names, the list and the spoken words must describe one recorded check.
// Truth comes from the raw day files, not from the page. Usage: RELEASE_DIR=folder node replay.mjs
import fs from 'node:fs';
import { world, chromium, tally } from '../../step8-review/tests/world.mjs';
const t = tally(), ok = t.ok;
const DATA = new URL('../../../data/', import.meta.url);
const W = await world('real'), b = await chromium.launch();
const open = async (hash, o = {}) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', ...o }), p = await c.newPage();
  await p.route(/plausible|elfsight/, (r) => r.abort());
  await p.clock.install({ time: new Date(W.now) });
  p.on('pageerror', (e) => ok('page error', 0, e.message));
  await p.goto(W.url + '#' + hash);
  for (let i = 0; i < 50 && !(await p.evaluate(() => window.LL?.s.load === 'ready')); i++) { await p.clock.runFor(100); await new Promise((r) => setTimeout(r, 60)); }
  await p.clock.runFor(1500);
  await p.evaluate(() => LL.toMountain?.(true));
  /* the clock here is held still, so wait for the real scroll event and then let the page draw */
  for (let i = 0; i < 40 && (await p.evaluate(() => LL.V.r ?? 1)) < 1; i++) { await new Promise((r) => setTimeout(r, 50)); await p.clock.runFor(50); }
  await p.clock.runFor(300);
  await p.evaluate(() => {
    window.spoken = [];
    new MutationObserver(() => { const s = document.querySelector('#say').textContent; if (s) spoken.push(s); }).observe(document.querySelector('#say'), { childList: true, characterData: true, subtree: true });
  });
  return p;
};
/* everything a person can perceive, in one reading */
const seen = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s), W = { Open: 'open', Closed: 'closed', 'On hold': 'hold', Expected: 'expected', 'No data': 'none' };
  const norm = (s) => ({ open: 'open', closed: 'closed', 'on hold': 'hold', expected: 'expected', 'no data': 'none', 'day over': 'over', 'not scheduled yet': 'early', 'not checked yet': 'wait' })[s.trim().toLowerCase()] || s;
  /* "11:00 AM. On hold: Outback, Skyliner and Rainbow. Closed: Summit." */
  const words = (s) => Object.fromEntries(LL.lifts.map((l) => [l.id, norm((s.split('. ').find((x) => x.includes(': ') && x.split(': ')[1].replace(/\.$/, '').split(/, | and /).includes(l.name)) || '?').split(': ')[0])]));
  const vt = q('#rng').getAttribute('aria-valuetext');
  return {
    v: +q('#rng').value, clock: q('#sn').textContent.replace(/\s+/g, ' ').trim(), vt,
    slider: words(vt),
    mountain: Object.fromEntries(LL.lifts.map((l) => [l.id, LL.now.lifts[l.id].cur])),
    sign: Object.fromEntries(LL.lifts.map((l) => [l.id, Object.entries(LL.Ls[l.id].gl).filter(([, e]) => e.style.display !== 'none').map(([k]) => k).join()])),
    label: Object.fromEntries(LL.lifts.map((l) => [l.id, norm(LL.tags[l.id].getAttribute('aria-label').split('. ')[1])])),
    now: q('#rlist .now b')?.textContent.trim() || null, score: q('#dn').textContent, last: spoken.at(-1) || '', n: spoken.length, said: words(spoken.at(-1) || ''),
  };
});
const HHMM = (m) => ((Math.floor(m / 60) + 11) % 12) + 1 + ':' + String(m % 60).padStart(2, '0') + (m < 720 ? ' AM' : ' PM');
const agree = (s, ids) => ids.every((id) => s.slider[id] === s.mountain[id] && s.label[id] === s.mountain[id] && (['over', 'early', 'wait', 'none'].includes(s.mountain[id]) ? s.sign[id] === '' : s.sign[id] === s.mountain[id]));

/* 1. the reported case, as reported */
{
  const p = await open('2026-12-24-replay');
  const ids = await p.evaluate(() => LL.lifts.map((l) => l.id));
  await p.click('#rlist [data-at="660"]');
  await p.clock.runFor(900);
  let s = await seen(p);
  ok('Dec 24, 11:00 AM: seven on hold on the mountain', Object.values(s.mountain).filter((x) => x === 'hold').length === 7, s.mountain);
  ok('Dec 24, 11:00 AM: slider words match the mountain', agree(s, ids), s);
  ok('Dec 24, 11:00 AM: the announcement matches the mountain', ids.every((id) => s.said[id] === s.mountain[id]) && s.last.startsWith('11:00 AM'), s.last);
  await p.click('#rlist [data-at="555"]');
  await p.clock.runFor(900);
  s = await seen(p);
  ok('back to 9:15 AM: the announcement matches the mountain', ids.every((id) => s.said[id] === s.mountain[id]) && s.last.startsWith('9:15 AM'), s.last);
  ok('back to 9:15 AM: slider words match', agree(s, ids), s);

  /* 2. pending words die with the replay */
  await p.click('#rlist [data-at="660"]');
  let n = (await seen(p)).n;
  await p.click('#rx');
  await p.clock.runFor(1500);
  let said = await p.evaluate(() => spoken.slice());
  ok('leaving replay cancels its waiting announcement', !said.slice(n).some((x) => /on hold|expected/i.test(x)), said.slice(n));
  ok('nothing from the replay is left in the live region', !/on hold|expected/i.test(await p.evaluate(() => document.querySelector('#say').textContent)));
  await p.click('#rb');
  await p.clock.runFor(200);
  await p.click('#rlist [data-at="660"]');
  await p.evaluate(() => LL.go({ day: '2026-12-22' }));
  await p.clock.runFor(1500);
  const now = await p.evaluate(() => ({ day: LL.day().date, say: document.querySelector('#say').textContent, view: LL.s.view }));
  ok('switching days drops the old day’s words', !now.say.startsWith('11:00'), now);
  s = await seen(p);
  ok('and the new day’s replay agrees with itself', agree(s, ids), s);

  /* 3. rapid scrubbing speaks once, at rest, and correctly */
  await p.evaluate(() => LL.go({ day: '2026-12-24', view: 'replay' }));
  await p.clock.runFor(1500);
  n = (await seen(p)).n;
  for (const v of [600, 700, 830, 560, 905, 650, 615, 720]) {
    await p.evaluate((v) => { const r = document.querySelector('#rng'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    s = await seen(p);
    ok('scrub to ' + HHMM(v) + ': all parts agree', agree(s, ids), s);
    await p.clock.runFor(40);
  }
  await p.clock.runFor(1500);
  s = await seen(p);
  ok('scrubbing: at most one announcement after it stops', s.n - n <= 1, s.n - n);

  /* 4. keyboard, play, pause, restart, exit and reopen */
  await p.focus('#rng');
  for (const k of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'Home', 'ArrowRight', 'End', 'ArrowLeft']) { await p.keyboard.press(k); s = await seen(p); ok(`key ${k}: all parts agree`, agree(s, ids), s); }
  await p.click('#rs');
  s = await seen(p);
  ok('restart: 9:00 AM and all parts agree', agree(s, ids) && s.clock === '9:00 AM', s);
  await p.click('#pp');
  let bad = 0;
  for (let i = 0; i < 40; i++) { await p.clock.runFor(120); s = await seen(p); if (!agree(s, ids)) bad++; }
  ok('playing: every one of 40 frames read agrees', bad === 0, bad);
  await p.click('#pp');
  const v = (await seen(p)).v; await p.clock.runFor(900); s = await seen(p);
  ok('pause holds, and what is spoken is what is shown', s.v === v && agree(s, ids) && ids.every((id) => s.said[id] === s.mountain[id]), s);
  await p.click('#rx'); await p.clock.runFor(700); await p.click('#rb'); await p.clock.runFor(700); s = await seen(p);
  ok('exit and reopen: starts whole at the first check', agree(s, ids) && s.clock === '9:00 AM', s);
  ok('the day’s score never moves', s.score === '21.6%', s.score);
  await p.context().close();
}

/* 5. every check of every replayable day, against the raw files */
{
  const K = { open: 'open', closed: 'closed', hold: 'hold', expected: 'expected' };
  const p = await open('2026-12-24-replay');
  const days = await p.evaluate(() => LL.days.filter((d) => LL.canReplay(d) && d.changed).map((d) => d.date));
  let n = 0, bad = [], rawN = 0;
  for (const day of days) {
    await p.evaluate((d) => LL.go({ day: d, view: 'replay' }), day);
    await p.clock.runFor(100);
    const raw = JSON.parse(fs.readFileSync(new URL(`days/${day}.json`, DATA), 'utf8'));
    const { t: checks, w } = await p.evaluate((d) => LL.replay[d], day);
    for (const c of [...checks, ...[...checks].reverse()]) {
      await p.evaluate((v) => { const r = document.querySelector('#rng'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, c);
      const s = await seen(p), ids = Object.keys(s.mountain);
      n++;
      const row = await p.evaluate((c) => [...document.querySelectorAll('#rlist [data-at]')].filter((b) => +b.dataset.at <= c).at(-1)?.querySelector('b').textContent ?? null, c);
      if (s.now !== row || !agree(s, ids) || s.clock !== HHMM(c) || !s.vt.startsWith(HHMM(c))) bad.push([day, HHMM(c), s.clock, s.vt]);
      const key = Object.keys(raw.obs).find((k) => /^\d{4}$/.test(k) && +k.slice(0, 2) * 60 + +k.slice(2) === c);
      const rc = key && raw.obs[key];
      if (rc?.lifts) for (const id of ids) {
        const [a, z] = (w[id] || '').split('-').map(Number), x = rc.lifts[id], st = x && (x.s ?? x.status ?? x);
        if (!(c >= a && c < z) || !K[st]) continue;
        rawN++;
        if (s.slider[id] !== K[st]) bad.push([day, HHMM(c), id, st, s.slider[id]]);
      }
    }
  }
  ok(`${days.length} days, ${n} readings forward and back, ${rawN} statuses against the raw files`, !bad.length && rawN > 1000, [bad.length, rawN, bad.slice(0, 4)]);
  await p.context().close();
}
const e = t.end('replay checks'); await b.close(); W.close(); process.exit(e);
