// Prints the season numbers the page shows, as JSON, using app.js's own scoring code.
// Used by scripts/share_card.py to draw assets/share.png. Same 5 PM Pacific gate as the page.
import fs from 'node:fs';

const src = fs.readFileSync('app.js', 'utf8');
const a = src.indexOf('const MIN_VERTICAL_FT'), b = src.indexOf('/* ---------- masthead numbers');
if (a < 0 || b < 0) throw new Error('scoring code markers not found in app.js');
const score = new Function('document', src.slice(a, b) + '\nreturn score;')({});
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const days = read('data/index.json').map((d) => { try { return read('data/days/' + d + '.json'); } catch { return null; } }).filter(Boolean);
const s = score(days, read('data/lifts.json'));
const open = s.history.filter((h) => h.pct != null);
console.log(JSON.stringify({ eff: s.eff, openDays: open.length, first: s.first, last: s.last, label: s.label }));
