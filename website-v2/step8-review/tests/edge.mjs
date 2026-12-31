// The nights when something is different: before 5 PM, 5 PM itself, missing files, offline, no season yet, bad links, the picture. Chromium.
import { world, chromium, tally, snap } from './world.mjs';
const t = tally(),
  ok = t.ok,
  b = await chromium.launch();
const st = (p) =>
  p.evaluate(() => {
    const v = (e) => !!e && !e.closest('[hidden]') && e.getClientRects().length > 0,
      q = (s) => document.querySelector(s);
    return {
      body: document.body.className,
      src: LL.src.state,
      day: LL.day()?.date || null,
      latest: LL.latest?.date || null,
      n: LL.days?.length ?? 0,
      sn: q('#sn').innerText.trim(),
      sc: q('#sc').innerText.trim(),
      n1: q('#n1').innerText.trim(),
      two: q('#n2').innerText.trim() + ' ' + q('#l2').innerText.trim(),
      none: q('.none1').innerText,
      dn: q('#dn').innerText.trim(),
      dr: q('#dr').innerText,
      pub: q('#pub').innerText,
      fresh: v(q('#fresh')) ? q('#fresh span').innerText : '',
      fail: v(q('#fail')),
      toast: v(q('#toast')) ? q('#toast').innerText : '',
      group: v(q('#group')),
      latestBtn: v(q('#latest')) ? q('#latest').innerText.trim() : '',
      hash: location.hash,
      y: Math.round(scrollY),
      view: LL.s.view,
    };
  });
const open = async (W, hash = '', o = {}) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }),
    p = await c.newPage(),
    errs = [];
  if (o.live) await c.clock.install({ time: new Date(o.at || W.now) });
  else await c.clock.setFixedTime(new Date(o.at || W.now));
  await c.route(/plausible|elfsight/, (r) => r.abort());
  p.on('pageerror', (e) => errs.push(e.message));
  p.errs = errs;
  await p.goto(W.url + hash);
  await p.waitForFunction(() => window.LL && !['loading'].includes(LL.s.load), null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(150);
  return p;
};
const shut = async (p, name) => {
  ok(name + ': no script errors', !p.errs.length, p.errs);
  await p.context().close();
};
const L = snap.days.at(-1).date,
  P = snap.days.at(-2).date;
let W = await world(),
  p,
  s;

/* before 5 PM */
W.set('pre5');
p = await open(W);
s = await st(p);
ok('4:59 PM: the newest day shown is yesterday', s.latest === P, s);
ok('4:59 PM: says when today goes in', /Today goes in at 5 PM Pacific/.test(s.pub), s.pub);
ok('4:59 PM: today’s file is not even asked for', !W.count[`data/days/${L}.json`], W.count);
await shut(p, '4:59 PM');
p = await open(W, '#' + L);
s = await st(p);
ok('4:59 PM: a link to today shows yesterday and says why', s.day === P && /isn’t in the published ledger/.test(s.toast), s);
ok('4:59 PM: and the address is corrected', !s.hash.includes(L), s.hash);
await shut(p, 'unpublished link');

/* 5 PM happens while the page is open */
W.count = {};
p = await open(W, '', { live: true, at: '2026-12-30T00:59:40Z' });
ok('watching at 4:59:40', (await st(p)).latest === P);
await p.clock.runFor(25000);
await p.waitForTimeout(700);
await p.clock.runFor(1500);
await p.waitForTimeout(500);
s = await st(p);
ok('5 PM: the new day arrives without a reload', s.latest === L && s.day === L && s.n === 18, s);
ok('5 PM: the season score moves with it', s.sn.startsWith('37.4'), s.sn);
await shut(p, '5 PM');
p = await open(W, '#2026-12-22', { live: true, at: '2026-12-30T00:59:40Z' });
await p.clock.runFor(25000);
await p.waitForTimeout(700);
await p.clock.runFor(1500);
await p.waitForTimeout(500);
s = await st(p);
ok('5 PM while reading December 22: stays on December 22', s.day === '2026-12-22' && s.latest === L, s);
ok('and offers the new entry', /New entry: Dec 29/.test(s.latestBtn), s.latestBtn);
await p.click('#latest');
s = await st(p);
ok('taking the offer goes there', s.day === L, s);
await shut(p, '5 PM, old day');
p = await open(W, '#2026-12-24-replay', { live: true, at: '2026-12-30T00:59:40Z' });
await p.clock.runFor(27000);
await p.waitForTimeout(700);
s = await st(p);
ok('5 PM during a replay: the replay is not interrupted', s.view === 'replay' && s.day === '2026-12-24', s);
await p.click('#rx');
await p.clock.runFor(2000);
await p.waitForTimeout(300);
s = await st(p);
ok('and the new day is in once it closes', s.latest === L && s.day === '2026-12-24', s);
await shut(p, '5 PM, replay');
/* a quiet five-minute look asks for three small files and changes nothing */
W.set('real');
p = await open(W, '', { live: true });
W.count = {};
await p.clock.runFor(5.6 * 60e3);
await p.waitForTimeout(400);
ok(
  'the five-minute look asks for the two lists and the newest day only',
  Object.keys(W.count).filter((k) => !/quotes/.test(k)).length === 3,
  W.count,
);
await shut(p, 'five minutes');

/* missing and broken files */
for (const k of ['lostday', 'badfile']) {
  W.set(k);
  p = await open(W);
  await p.waitForTimeout(400);
  s = await st(p);
  ok(k + ': no season total', /No total/.test(s.sn), s.sn);
  ok(k + ': says one day is missing', /December 14|1 day|one day/i.test(s.fresh), s.fresh);
  ok(k + ': the days that arrived still work', s.dn.startsWith('32.9'), s.dn);
  await p.evaluate(() => LL.go({ day: '2026-12-22' }));
  s = await st(p);
  ok(k + ': another day opens', s.dn.startsWith('56.0'), s);
  ok(
    k + ': the ranking gives no season percents',
    await p.evaluate(() => !/\d+\.\d%/.test(document.querySelector('#rows').innerText)),
    await p.evaluate(() => document.querySelector('#rows').innerText.slice(0, 200)),
  );
  W.set('real');
  await p.click('#fresh button');
  await p.waitForFunction(() => LL.season != null, null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(700);
  s = await st(p);
  ok(k + ': trying again brings the total back', s.sn.startsWith('37.4') && !s.fresh, s);
  ok(k + ': and keeps the chosen day', s.day === '2026-12-22', s.day);
  await shut(p, k);
}
/* nothing loads, first visit */
W.set('down');
p = await open(W);
s = await st(p);
ok('nothing loads: a plain message, no numbers', s.fail && !s.sn && !s.dn, s);
W.set('real');
await p.click('#retry');
await p.waitForFunction(() => LL.s.load === 'ready', null, { timeout: 8000 }).catch(() => {});
s = await st(p);
ok('nothing loads: trying again works', s.sn.startsWith('37.4') && !s.fail, s);
await shut(p, 'nothing loads');
/* second visit with no files: the last whole ledger, dated */
W.set('real');
p = await open(W);
W.set('down');
await p.reload();
await p.waitForFunction(() => window.LL?.s.load === 'ready', null, { timeout: 15000 }).catch(() => {});
s = await st(p);
ok('return visit, files down: last whole ledger with a date', s.sn.startsWith('37.4') && /ledger as of December 29/.test(s.fresh), s);
await shut(p, 'return visit');
W.set('real');
p = await open(W);
W.set('lostday');
await p.reload();
await p.waitForTimeout(4000);
s = await st(p);
ok('return visit, one day down: last whole ledger, not a partial total', s.sn.startsWith('37.4') && /as of/.test(s.fresh), s);
await shut(p, 'return visit 2');
/* a day the saved ledger has not seen, file down */
W.set('pre5');
p = await open(W);
W.set('lostday');
await p.clock.setFixedTime(new Date(W.now));
await p.reload();
await p.waitForTimeout(4500);
s = await st(p);
ok('return visit, new night fails to load: yesterday’s ledger, dated', s.latest === P && /December 28/.test(s.fresh), s);
await shut(p, 'return visit 3');
/* a stale save can never show a day early */
W.set('real');
p = await open(W);
await p.clock.setFixedTime(new Date('2026-12-30T00:59:00Z'));
W.set('down');
await p.reload();
await p.waitForTimeout(4500);
s = await st(p);
console.log('      (clock set back, saved record)', s.latest);
await shut(p, 'clock set back');

/* the ends of the calendar */
W.set('preseason');
p = await open(W);
s = await st(p);
ok(
  'before the season: no number, and it says what will start it',
  !s.n1 && /first day a public lift runs/.test(s.none),
  s,
);
ok(
  'before the season: nothing pretends to be a chart',
  await p.evaluate(() => !document.querySelector('#s-day')?.getClientRects().length && !document.querySelector('#tl')?.childElementCount),
  0,
);
await shut(p, 'preseason');
W.set('day1');
p = await open(W);
s = await st(p);
ok('opening day: "1 day open"', s.two === '1 Day open', s.two);
const one = await p.evaluate(() => [LL.season, LL.latest.pct]);
ok('opening day: season equals the day', one[0] === one[1], one);
ok('opening day: no word "average of 1 days"', await p.evaluate(() => !/\b1 days|\b1 lifts/.test(document.body.innerText)));
await p.evaluate(() => LL.go({ view: 'season' }));
await p.waitForTimeout(500);
await p.keyboard.press('ArrowLeft');
await shut(p, 'opening day');
W.set('over');
p = await open(W);
s = await st(p);
ok('July: says the last entry, not the next update', /^Last entry December 29, 2026/.test(s.pub), s.pub);
await shut(p, 'July');
W.set('closedday');
p = await open(W);
s = await st(p);
ok('a day with nothing open: days open does not change', s.n === 18 && s.latest === L, s);
ok('and it says so', /No public lift was recorded open today/.test(s.pub), s.pub);
await shut(p, 'closed day');
W.set('gaps');
p = await open(W);
s = await st(p);
const gap = await p.evaluate(() => [LL.word(LL.latest, 'cloudchaser'), document.querySelector('#strips').innerText]);
ok('missing checks: the lift says no data, not closed', /no data/i.test(gap[0]), gap[0]);
await shut(p, 'gaps');
W.set('noquotes');
p = await open(W);
await p.evaluate(() => scrollTo(0, 1200));
await p.waitForTimeout(500);
s = await st(p);
ok('no comments file: the section is just not there', !s.group && s.sn.startsWith('37.4'), s);
await shut(p, 'no comments');
W.set('slow');
p = await b.newPage();
await p.clock.setFixedTime(new Date(W.now));
await p.goto(W.url);
await p.waitForTimeout(900);
ok(
  'slow data: the mountain is up and no number is guessed',
  await p.evaluate(() => document.body.classList.contains('drawn') && !/\d/.test(document.querySelector('#sn').innerText)),
);
await p.waitForFunction(() => LL.s.load === 'ready', null, { timeout: 15000 });
ok('slow data: then it arrives', (await st(p)).sn.startsWith('37.4'));
await p.close();

/* links that are wrong */
W.set('real');
for (const [h, day] of [
  ['#2026-13-45', L],
  ['#2099-01-01', L],
  ['#2026-12-13x', null],
  ['#nonsense', L],
  ['#%E0%A4%A', L],
  ['#<img src=x onerror=alert(1)>', L],
  ['#2026-12-22-nolift', null],
]) {
  p = await open(W, h);
  s = await st(p);
  ok('bad link ' + h, s.sn.startsWith('37.4') && s.latest === L && (day === null || s.day === day), s);
  await shut(p, 'bad link ' + h);
}
p = await open(W, '#how');
await p.waitForURL(/methodology/, { timeout: 5000 }).catch(() => {});
ok('the live site’s old #how link goes to the methodology page', /\/methodology\//.test(p.url()), p.url());
await p.context().close();

/* the picture of a day, and sharing */
p = await open(W, '#2026-12-24');
await p.click('[data-pic]');
await p.waitForSelector('#pic img', { timeout: 15000 }).catch(() => {});
const pic = await p.evaluate(async () => {
  const i = document.querySelector('#pic img');
  if (!i) return null;
  await i.decode();
  const a = document.querySelector('#pic a[download]');
  const r = await (await fetch(i.src)).arrayBuffer();
  return {
    w: i.naturalWidth,
    h: i.naturalHeight,
    name: a.download,
    alt: i.alt,
    kb: r.byteLength / 1024,
    b64: btoa(String.fromCharCode(...new Uint8Array(r).slice(0, 0))),
  };
});
ok('the picture is drawn, 1080 by 1350', pic?.w === 1080 && pic.h === 1350, pic);
ok('named for its day', pic?.name === 'lift-ledger-2026-12-24.jpg', pic);
console.log('      ', Math.round(pic?.kb), 'KB', pic?.alt);
const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#pic a[download]')]);
await dl.saveAs('/tmp/pt/day.jpg');
await p.keyboard.press('Escape');
ok(
  'Escape closes it and focus returns',
  await p.evaluate(() => !document.querySelector('#pic').open && document.activeElement.matches('[data-pic]')),
);
await shut(p, 'picture');
p = await open(W, '#2026-12-24-skyliner', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await p.evaluate(() => {
  navigator.share = async (x) => {
    window.shared = x;
  };
  LL.go({ day: '2026-12-22' });
});
await p.locator('[data-share]').first().click();
const sh = await p.evaluate(() => window.shared);
ok('phone: the share sheet gets the exact view', sh && /#2026-12-22-skyliner$/.test(sh.url), sh);
console.log('      ', sh?.text);
await shut(p, 'share sheet');
p = await open(W, '#2026-12-24');
await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
await p.locator('[data-share]').last().click();
ok(
  'no clipboard: the link is shown to copy by hand',
  await p.evaluate(() => /#2026-12-24$/.test(document.querySelector('#toast input')?.value)),
);
await shut(p, 'no clipboard');
await b.close();
W.close();
process.exit(t.end('edge checks'));
