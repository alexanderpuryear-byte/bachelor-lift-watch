/* REVIEW ONLY. Never part of the release. Puts the real page in front of made-up nights: it swaps the clock and the
   data files, nothing else, so the page's own loading, scoring and error handling all run for real.
   Works in the browser (review.html) and in the tests. */
(function (root) {
  const D0 = Date;
  /* a winter that never happened. seeded, so it is the same every time */
  const simulate = (n, first = '2026-12-01') => {
    let seed = 20261230;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const ids = ['northwest', 'outback', 'summit', 'cloudchaser', 'pine-marten', 'skyliner', 'red-chair', 'sunrise', 'rainbow'];
    const start = {
      skyliner: 0,
      'pine-marten': 0,
      sunrise: 4,
      'red-chair': 3,
      rainbow: 7,
      cloudchaser: 9,
      outback: 10,
      northwest: 26,
      summit: 38,
    };
    const weak = { summit: 0.5, northwest: 0.3, 'red-chair': 0.12, cloudchaser: 0.16, outback: 0.08, rainbow: 0.1 },
      slots = [],
      out = [];
    const hours = Object.fromEntries(
      ids.map((i) => [
        i,
        i === 'summit' ? '9:00-15:00' : /outback|northwest|cloudchaser|rainbow|red-chair/.test(i) ? '9:00-15:30' : '9:00-16:00',
      ]),
    );
    for (let m = 540; m <= 960; m += 15) slots.push(String((m / 60) | 0).padStart(2, '0') + String(m % 60).padStart(2, '0'));
    let storm = 0,
      mood = 0.5;
    for (let i = 0; i < n; i++) {
      mood += (0.62 - mood) * 0.12 + (rnd() - 0.5) * 0.38;
      if (storm > 0) {
        storm--;
        mood -= 0.22;
      } else if (rnd() < 0.055) storm = 1 + Math.floor(rnd() * 3);
      mood = Math.max(0.02, Math.min(1, mood));
      const plan = {},
        obs = {};
      for (const id of ids) {
        let f = i < start[id] ? 0 : Math.max(0, Math.min(1, (mood - (weak[id] || 0) * (0.7 + rnd() * 0.8)) * 1.9 + (rnd() - 0.5) * 0.35));
        f = f < 0.08 ? 0 : f > 0.9 ? 1 : f;
        const k = Math.round(f * slots.length),
          late = rnd() < 0.6;
        plan[id] = slots.map((_, j) =>
          late ? (j >= slots.length - k ? 'open' : k ? 'expected' : 'closed') : j < k ? 'open' : rnd() < 0.03 ? 'hold' : 'closed',
        );
      }
      plan.skyliner[slots.length >> 1] = 'open';
      slots.forEach((t, j) => {
        obs[t] = { at: '', src: 'simulated', lifts: Object.fromEntries(ids.map((id) => [id, plan[id][j]])), hours };
      });
      out.push({ date: new D0(D0.parse(first) + i * 864e5).toISOString().slice(0, 10), obs });
    }
    return out;
  };
  const five = (iso, h = 1, m = 5) =>
    new D0(D0.parse(iso) + 864e5 + h * 3600e3 + m * 60e3).toISOString(); /* 5:05 PM Pacific standard time that day */
  const clone = (x) => JSON.parse(JSON.stringify(x));

  /* each scenario: { title, note, simulated, now, days(real), lifts?, fail?(path) } */
  const S = {
    real: { title: 'Real ledger', note: 'The published record.', days: (d) => d },
    pre5: {
      title: 'Before 5 PM',
      note: 'The same files at 4:59 PM on the newest day. That day must not show.',
      days: (d) => d,
      now: (d) => five(d.at(-1).date, 0, 59),
    },
    turning: {
      title: 'Watch 5 PM happen',
      note: 'Starts 25 seconds before 5 PM. Keep the page open and the new day arrives.',
      days: (d) => d,
      now: (d) => new D0(D0.parse(five(d.at(-1).date, 0, 59)) + 35e3).toISOString(),
    },
    sim60: { title: '60 days', note: 'Simulated. Invented numbers, not a forecast.', simulated: true, days: () => simulate(60) },
    sim90: { title: '90 days', note: 'Simulated. Invented numbers, not a forecast.', simulated: true, days: () => simulate(90) },
    sim120: { title: '120 days', note: 'Simulated. Invented numbers, not a forecast.', simulated: true, days: () => simulate(120) },
    sim180: { title: '180 days', note: 'Simulated. Invented numbers, not a forecast.', simulated: true, days: () => simulate(180) },
    day1: { title: 'Opening day', note: 'Real. The ledger as it stood on December 12.', days: (d) => d.slice(0, 1) },
    preseason: {
      title: 'Before the first winter',
      note: 'Simulated. Checks exist, but no public lift has opened.',
      simulated: true,
      days: () =>
        simulate(3).map((d) => {
          for (const o of Object.values(d.obs)) for (const k in o.lifts) o.lifts[k] = 'closed';
          return d;
        }),
    },
    over: { title: 'Winter over', note: 'The real days, seen in July.', days: (d) => d, now: () => '2027-07-10T19:00:00Z' },
    closedday: {
      title: 'Nothing opened today',
      note: 'Simulated closed day after the newest real one.',
      simulated: true,
      days: (d) => {
        const x = clone(d.at(-1));
        x.date = new D0(D0.parse(x.date) + 864e5).toISOString().slice(0, 10);
        for (const o of Object.values(x.obs)) for (const k in o.lifts) o.lifts[k] = 'closed';
        return [...d, x];
      },
    },
    gaps: {
      title: 'Missing checks',
      note: 'Simulated gaps on the newest day. Cloudchaser has no data, Skyliner has a hole.',
      simulated: true,
      days: (d) => {
        const g = clone(d),
          o = g.at(-1).obs;
        Object.keys(o)
          .sort()
          .forEach((k, j) => {
            if (o[k].lifts) {
              delete o[k].lifts.cloudchaser;
              if (j > 10 && j < 18) delete o[k].lifts.skyliner;
            }
          });
        return g;
      },
    },
    lostday: {
      title: 'One day fails to load',
      note: 'One day file does not arrive. No season score may show.',
      days: (d) => d,
      fail: (p, d) => p.endsWith(d[2].date + '.json'),
    },
    badfile: {
      title: 'One day file is broken',
      note: 'One day file is cut off half way.',
      days: (d) => d,
      garble: (p, d) => p.endsWith(d[2].date + '.json'),
    },
    down: { title: 'Nothing loads', note: 'Every data file fails.', days: (d) => d, fail: () => true },
    slow: { title: 'Slow connection', note: 'Every file takes three seconds.', days: (d) => d, delay: 3000 },
    noquotes: {
      title: 'No comments',
      note: 'The comments file fails. The rest works.',
      days: (d) => d,
      fail: (p) => p.endsWith('quotes.json'),
    },
  };
  /* build the pretend file server for one scenario */
  const server = (key, real, lifts, quotes) => {
    const s = S[key],
      days = s.days(real),
      by = Object.fromEntries(days.map((d) => [d.date, d]));
    return {
      now: s.now ? s.now(days) : five(days.at(-1).date),
      reply(path) {
        const p = path.split('?')[0];
        if (s.fail?.(p, days)) return { status: 503, body: 'no' };
        let body = null;
        if (p.endsWith('index.json')) body = JSON.stringify(days.map((d) => d.date));
        else if (p.endsWith('lifts.json')) body = JSON.stringify(lifts);
        else if (p.endsWith('quotes.json')) body = JSON.stringify(s.simulated && /^sim/.test(key) ? {} : quotes);
        else {
          const m = /(\d{4}-\d{2}-\d{2})\.json$/.exec(p);
          if (m && by[m[1]]) body = JSON.stringify(by[m[1]]);
        }
        if (body == null) return { status: 404, body: '' };
        return { status: 200, body: s.garble?.(p, days) ? body.slice(0, body.length >> 1) : body, delay: s.delay || 0 };
      },
    };
  };
  root.LLScenarios = { S, server, simulate, five };
})(typeof window === 'undefined' ? globalThis : window);
