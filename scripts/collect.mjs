// Saves one Mt. Bachelor lift status check to data/days/<date>.json.
// Runs on a schedule from .github/workflows/collect.yml. Node 20, no packages.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const LIFTS_URL = 'https://api.mtbachelor.com/api/v1/dor/agent-friendly/lifts';
const SNOW_URL = 'https://api.mtbachelor.com/api/v1/dor/agent-friendly/snow-reports';
const WIND_URL = 'https://api.open-meteo.com/v1/forecast?latitude=43.9792&longitude=-121.6886&elevation=2763' +
  '&current=temperature_2m,wind_speed_10m,wind_gusts_10m&wind_speed_unit=mph&temperature_unit=fahrenheit&timezone=America%2FLos_Angeles';
const UA = { 'user-agent': 'BachelorLiftWatch/1.0 (independent lift status tracker)', accept: 'application/json, text/plain, */*' };

// How each lift's name may appear in the feed.
const LIFTS = [
  ['little-pine', /little\s*pine/], ['pine-marten', /pine\s*mart[ei]n/], ['early-riser', /early\s*riser/],
  ['lava-tube', /lava\s*tube/], ['chipmunk', /chipmunk/], ['alpenglow', /alpen\s*glow/], ['cloudchaser', /cloud\s*chaser/],
  ['northwest', /north\s*west/], ['outback', /outback/], ['rainbow', /rainbow/], ['red-chair', /(^|\W)red(\W|$)|red\s*chair/],
  ['skyliner', /sky\s*liner/], ['summit', /summit/], ['sunrise', /sunrise/]
];
const liftId = (name) => {
  const t = String(name || '').toLowerCase();
  const hit = LIFTS.find(([, re]) => re.test(t));
  return hit ? hit[0] : null;
};

// Map whatever the feed says to open, hold, expected or closed.
const statusOf = (v) => {
  if (v === true) return 'open';
  if (v === false) return 'closed';
  const t = String(v == null ? '' : v).toLowerCase().trim();
  if (!t || /^\d{1,2}(:\d{2})?\s*([ap]\.?m\.?)?$/.test(t)) return null;
  if (/hold|standby|wind/.test(t)) return 'hold';
  if (/expect|schedul|anticip|delay|later|soon|pending|tbd/.test(t)) return 'expected';
  if (/closed|not open|\boff\b|^no$|^false$/.test(t)) return 'closed';
  if (/open|operat|running|spinning|^yes$|^true$/.test(t)) return 'open';
  return 'closed';
};

// '9:00 a.m. - 3:30 p.m.' or '09:00-15:30' to '09:00-15:30'.
const hoursOf = (text) => {
  const t = String(text || '');
  const ampm = [...t.matchAll(/(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m\.?/gi)].map((m) => {
    let h = +m[1] % 12;
    if (m[3].toLowerCase() === 'p') h += 12;
    return h * 60 + (m[2] ? +m[2] : 0);
  });
  const mins = ampm.length >= 2 ? ampm : [...t.matchAll(/\b(\d{1,2}):(\d{2})\b/g)].map((m) => +m[1] * 60 + +m[2]);
  if (mins.length < 2 || mins[1] <= mins[0]) return null;
  const f = (x) => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
  return f(mins[0]) + '-' + f(mins[1]);
};

// The first of these keys the object has, matched loosely (isOpen, is_open and IsOpen are the same).
const pick = (o, keys) => {
  const norm = {};
  for (const k of Object.keys(o)) norm[k.toLowerCase().replace(/[_\s-]/g, '')] = o[k];
  for (const k of keys) if (norm[k] !== undefined) return norm[k];
  return undefined;
};
const NAME_KEYS = ['name', 'title', 'liftname', 'displayname', 'label', 'lift'];
const STATUS_KEYS = ['status', 'state', 'liftstatus', 'openstatus', 'statustext', 'operatingstatus', 'statusname', 'isopen', 'open'];
const HOURS_KEYS = ['hours', 'operatinghours', 'schedule', 'hoursofoperation', 'times'];
const OPEN_KEYS = ['opentime', 'starttime', 'opens'];
const CLOSE_KEYS = ['closetime', 'endtime', 'closes'];
const WHY_KEYS = ['reason', 'statusreason', 'holdreason', 'closurereason', 'message', 'note', 'notes', 'comment', 'statusmessage'];

// Lifts from a JSON answer of any shape: find objects that name a lift and give its status.
function fromJson(data) {
  const out = {};
  const walk = (node) => {
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (!node || typeof node !== 'object') return;
    const name = pick(node, NAME_KEYS);
    const id = typeof name === 'string' ? liftId(name) : null;
    const raw = pick(node, STATUS_KEYS);
    const st = statusOf(typeof raw === 'object' && raw ? pick(raw, ['name', 'label', 'value', 'text']) : raw);
    if (id && st && !out[id]) {
      const rec = { status: st };
      let hrs = pick(node, HOURS_KEYS);
      if (hrs && typeof hrs === 'object') hrs = JSON.stringify(hrs);
      const span = hoursOf(hrs) || hoursOf([pick(node, OPEN_KEYS), pick(node, CLOSE_KEYS)].filter(Boolean).join(' - '));
      if (span) rec.hours = span;
      const why = pick(node, WHY_KEYS);
      if (typeof why === 'string' && why.trim() && st !== 'open') rec.why = why.trim().slice(0, 80);
      if (/hold/.test(String(raw).toLowerCase()) && !rec.why) rec.why = String(raw).slice(0, 80);
      out[id] = rec;
    }
    Object.values(node).forEach(walk);
  };
  walk(data);
  return out;
}

// Words that make a posted note a reason for a closure or hold.
const REASON = /wind|weather|visib|storm|icing|\bice\b|rime|lightning|fog|whiteout|avalanche|snow safety|control work|coverage|low snow|snowpack|mechanic|maintenance|repair|electric|power|technical|inspection|staff|crew|personnel|hold|delay/i;

// Lifts from the feed's Markdown table: Name, Sector, Status, Type, Vertical Rise, Hours, Additional Notes.
function fromTable(text) {
  const out = {};
  const rows = String(text).split(/\r?\n/).filter((l) => /^\s*\|/.test(l))
    .map((l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()));
  const head = rows.find((r) => r.some((c) => /^name$/i.test(c)) && r.some((c) => /status/i.test(c)));
  if (!head) return out;
  const col = (re) => head.findIndex((c) => re.test(c));
  const iName = col(/^name$/i), iStatus = col(/status/i), iHours = col(/hours/i), iNote = col(/note|comment|reason/i), iSector = col(/sector|area/i);
  for (const r of rows) {
    if (r === head || r.every((c) => !c || /^:?-+:?$/.test(c))) continue;
    const name = r[iName] || '';
    if (/summer|bike/i.test(name + ' ' + (iSector >= 0 ? r[iSector] || '' : ''))) continue; // bike park rows share lift names
    const id = liftId(name);
    const st = statusOf(r[iStatus]);
    if (!id || !st || out[id]) continue;
    const rec = { status: st };
    const hoursText = iHours >= 0 ? String(r[iHours] || '').trim() : '';
    const span = hoursOf(hoursText);
    if (span) rec.hours = span;
    else if (hoursText && !/^n\/?a$/i.test(hoursText)) rec.posted = hoursText.replace(/\s+/g, ' ').slice(0, 40); // e.g. Select Days Only
    const note = iNote >= 0 ? r[iNote] || '' : '';
    if (st !== 'open' && REASON.test(note)) rec.why = note.replace(/\s+/g, ' ').slice(0, 80);
    else if (st === 'hold' && /hold|wind/i.test(r[iStatus])) rec.why = r[iStatus].slice(0, 80);
    out[id] = rec;
  }
  return out;
}

// Lifts from plain text: one line per lift. Used only when the table is missing.
function fromText(text) {
  const table = fromTable(text);
  if (Object.keys(table).length >= 5) return table;
  const out = {};
  for (const line of String(text).split(/\r?\n/)) {
    if (/summer|bike park/i.test(line)) continue;
    const id = liftId(line.replace(/\*|#|\|/g, ' '));
    if (!id || out[id]) continue;
    const t = line.toLowerCase();
    const st = /\bon hold\b|\bhold\b|standby/.test(t) ? 'hold'
      : /expected|scheduled|anticipated|delayed|opening later/.test(t) ? 'expected'
      : /closed|not open/.test(t) ? 'closed'
      : /\bopen\b|operating|running/.test(t) ? 'open' : null;
    if (!st) continue;
    const rec = { status: st };
    const span = hoursOf(line);
    if (span) rec.hours = span;
    const why = line.match(/(wind|weather|visibility|avalanche|mechanical|maintenance|staff\w*|snow coverage)[^|]*/i);
    if (why && st !== 'open') rec.why = why[0].trim().replace(/[^\w\s'-]+$/, '').slice(0, 80);
    out[id] = rec;
  }
  return out;
}

async function get(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(25000) });
  const text = await res.text();
  if (!res.ok) throw new Error('HTTP ' + res.status + ' from ' + new URL(url).host);
  return text;
}

function pacificNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { date: parts.year + '-' + parts.month + '-' + parts.day, key: parts.hour + parts.minute };
}

const readJson = async (path, fallback) => { try { return JSON.parse(await readFile(path, 'utf8')); } catch { return fallback; } };

// Scheduled runs fire at :02, :17, :32 and :47 from 16:00 to 23:59 UTC, and at 00:02 UTC, which covers both standard and daylight time.
// Checks run every 15 minutes from 9:00 AM to 4:00 PM Pacific. GitHub often starts scheduled
// runs a few minutes late, so a run that lands before 4:15 PM is still the 4:00 PM check.
const FIRST_MIN = 9 * 60, LAST_MIN = 16 * 60 + 15;

async function main() {
  const { date, key } = pacificNow();
  const nowMin = +key.slice(0, 2) * 60 + +key.slice(2);
  // An outside timer starts most checks on time (CHECK_SOURCE=timer). GitHub's own schedule is the backup.
  // Both keep to the check window. A manual run from the Actions tab always saves.
  const source = process.env.CHECK_SOURCE || process.env.GITHUB_EVENT_NAME || 'manual';
  const timed = source === 'schedule' || source === 'timer';
  if (timed && (nowMin < FIRST_MIN || nowMin >= LAST_MIN)) {
    console.log(date + ' ' + key + ' is outside 9:00 AM to 4:00 PM. Nothing saved.');
    return;
  }
  // The backup schedule skips a slot the timer already covered: a check saved in the last 10 minutes.
  if (source === 'schedule') {
    const saved = await readJson('data/days/' + date + '.json', { obs: {} });
    const recent = Object.keys(saved.obs || {}).map((k) => +k.slice(0, 2) * 60 + +k.slice(2)).filter((m) => m <= nowMin && nowMin - m < 10);
    if (recent.length) {
      console.log(date + ' ' + key + ': a check was saved in the last 10 minutes. Nothing saved.');
      return;
    }
  }
  const rec = { at: new Date().toISOString() };
  let day = {};
  try {
    const text = await get(LIFTS_URL);
    let parsed = {};
    try { parsed = fromJson(JSON.parse(text)); } catch { parsed = {}; }
    if (Object.keys(parsed).length < 5) parsed = { ...fromText(text), ...parsed };
    if (Object.keys(parsed).length < 5) {
      await mkdir('data/raw', { recursive: true });
      await writeFile('data/raw/lifts-unparsed.txt', text.slice(0, 200000));
      throw new Error('could not read the lift list (saved data/raw/lifts-unparsed.txt)');
    }
    rec.src = 'api';
    rec.lifts = {};
    for (const [id, r] of Object.entries(parsed)) {
      rec.lifts[id] = r.status;
      if (r.hours) (rec.hours = rec.hours || {})[id] = r.hours;
      if (r.why) (rec.why = rec.why || {})[id] = r.why;
      if (r.posted) (rec.posted = rec.posted || {})[id] = r.posted;
    }
    if (!existsSync('data/raw/lifts-sample.txt')) {
      await mkdir('data/raw', { recursive: true });
      await writeFile('data/raw/lifts-sample.txt', text.slice(0, 200000));
    }
  } catch (e) {
    rec.src = 'none';
    rec.err = String(e.message || e).slice(0, 160);
  }
  try {
    const w = JSON.parse(await get(WIND_URL)).current || {};
    if (Number.isFinite(w.wind_gusts_10m)) {
      rec.wx = { gust: Math.round(w.wind_gusts_10m), wind: Math.round(w.wind_speed_10m), temp: Math.round(w.temperature_2m), src: 'open-meteo' };
    }
  } catch { /* wind is optional */ }
  try {
    const snow = await get(SNOW_URL);
    const base = snow.match(/base depth[^0-9\n]{0,20}(\d{1,3})/i) || snow.match(/base[^0-9]{0,40}(\d{1,3})\s*(?:"|”|in\b|inches)/i);
    const fresh = snow.match(/(?:24[\s-]*h(?:ou)?rs?|overnight|new snow)[^0-9]{0,40}(\d{1,2})\s*(?:"|”|in\b|inches)/i);
    if (base) day.base = +base[1];
    if (fresh) day.new24 = +fresh[1];
  } catch { /* snow report is optional */ }

  await mkdir('data/days', { recursive: true });
  const path = 'data/days/' + date + '.json';
  const doc = await readJson(path, { date, obs: {} });
  doc.date = date;
  doc.obs = doc.obs || {};
  doc.obs[key] = rec;
  Object.assign(doc, day);
  await writeFile(path, JSON.stringify(doc));
  if (rec.hours) {
    const lifts = await readJson('data/lifts.json', []);
    const changed = [];
    for (const l of lifts) {
      const posted = rec.hours[l.id];
      if (!posted) continue;
      const [open, close] = posted.split('-');
      if (open !== l.open || close !== l.close) {
        changed.push(l.name + ' ' + l.open + '-' + l.close + ' to ' + posted);
        l.open = open;
        l.close = close;
        l.hours_changed = date;
      }
    }
    if (changed.length) {
      await writeFile('data/lifts.json', JSON.stringify(lifts, null, 2) + '\n');
      console.log('Posted hours changed: ' + changed.join('; '));
    }
  }
  const index = await readJson('data/index.json', []);
  if (!index.includes(date)) { index.push(date); index.sort(); }
  await writeFile('data/index.json', JSON.stringify(index));
  const open = rec.lifts ? Object.values(rec.lifts).filter((s) => s === 'open').length : 0;
  console.log(date + ' ' + key + ' ' + rec.src + (rec.err ? ' error: ' + rec.err : ', ' + open + ' lifts open'));
}

main().catch((e) => { console.error(e); process.exit(1); });
