// The review pictures on today's published data. node shots.mjs OUT
import fs from 'node:fs';
import { world, chromium, snap } from './world.mjs';
import { files, release } from './block.mjs';
const OUT = process.argv[2],
  W = await world(),
  b = await chromium.launch(),
  F = files(null),
  g = release(new Date().toISOString()).LEDGER,
  days = g.publishedDays(F.days, g.pacific());
const V = [
  ['01-desktop-homepage', 1440, 900, '', 'real'],
  ['02-phone-homepage', 390, 844, '', 'real'],
  ['03-desktop-how-it-works', 1440, 900, 'methodology/', 'real'],
  ['04-phone-how-it-works', 390, 844, 'methodology/', 'real'],
  ['05-tablet-homepage', 768, 1024, '', 'real'],
  ['06-small-laptop-homepage', 1024, 768, '', 'real'],
  ['07-narrowest-phone', 320, 700, '', 'real'],
  ['08-one-lift', 1440, 900, '#2026-12-26-outback', 'real'],
  ['09-daily-score', 1440, 900, '#2026-12-22-score', 'real', 1],
  ['10-daily-score-phone', 375, 667, '#2026-12-22-score', 'real', 1],
  ['11-replay-phone', 375, 667, '#2026-12-24-replay', 'real', 1],
  ['12-opening-day', 1024, 768, '', 'day1', 1],
  ['13-instagram-fallback', 1440, 900, '', 'real', '#s-ig'],
  ['14-comments', 1440, 900, '#2026-12-24', 'real', '#group'],
];
for (const [n, w, h, path, key, part] of V) {
  W.set(key, days);
  const phone = w < 900,
    c = await b.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: phone ? 2 : 1.5,
      hasTouch: phone,
      isMobile: phone,
      reducedMotion: 'reduce',
    }),
    p = await c.newPage();
  await p.route(/plausible|elfsight/, (r) => r.abort());
  await p.clock.setFixedTime(new Date(W.now));
  await p.goto(W.url + path);
  await p.waitForTimeout(key === 'lostday' ? 4500 : 1200);
  if (/replay/.test(n)) for (let i = 0; i < 4; i++) await p.click('#nx');
  /* walk down once so everything that waits for a visitor has arrived */
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h) {
    await p.evaluate((y) => scrollTo(0, y), y);
    await p.waitForTimeout(150);
  }
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(400);
  const how = { path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 88 };
  if (typeof part === 'string') await p.locator(part).screenshot(how);
  else await p.screenshot({ ...how, fullPage: !part });
  await c.close();
}
await b.close();
W.close();
