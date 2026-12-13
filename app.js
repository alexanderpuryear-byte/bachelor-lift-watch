/* Bachelor Lift Watch: scores every big lift at Mt. Bachelor from automatic status checks.
   The scoring is the same code the Claude tracker runs. Data lives in data/, written by scripts/collect.mjs. */
(() => {
'use strict';

const MIN_VERTICAL_FT = 300; // only lifts with more vertical than this are scored

const liftdaysCalc = (days, lifts) => {
    const MAX_GAP = 45; // a status check speaks for at most 45 minutes either side
    const CAUSES = ['weather', 'snow', 'staffing', 'mechanical', 'not_scheduled', 'stopped'];
    const obj = (v) => {
      if (typeof v === 'string') { try { return JSON.parse(v) || {}; } catch (e) { return {}; } }
      return v && typeof v === 'object' ? v : {};
    };
    const mins = (s) => {
      const m = /^(\d{1,2}):?(\d{2})$/.exec(String(s == null ? '' : s).trim());
      return m ? +m[1] * 60 + +m[2] : null;
    };
    const span = (s) => {
      const p = String(s || '').split('-');
      const a = mins(p[0]), b = mins(p[1]);
      return a != null && b != null && b > a ? [a, b] : null;
    };
    const hrs = (x) => Math.round(x / 6) / 10;
    // A reason Mt. Bachelor posts, mapped to a cause.
    const reasonOf = (text) => {
      const t = String(text || '').toLowerCase();
      if (!t) return null;
      if (/wind|weather|visib|storm|icing|\bice\b|rime|lightning|fog|whiteout|avalanche|snow safety|control work/.test(t)) return 'weather';
      if (/coverage|not enough snow|insufficient snow|low snow|snowpack/.test(t)) return 'snow';
      if (/staff|crew|personnel|employee/.test(t)) return 'staffing';
      if (/mechanic|maintenance|repair|electric|power|technical|inspection/.test(t)) return 'mechanical';
      return null;
    };
    const WHY = {
      weather: 'Weather', snow: 'Snow coverage. Not open yet this season',
      staffing: 'Should have run: staffing', mechanical: 'Should have run: breakdown',
      stopped: 'Should have run: closed with no reason posted', not_scheduled: 'Should have run: not scheduled'
    };
    const big = lifts.filter((l) => Number(l.vertical) > MIN_VERTICAL_FT);
    const ranBefore = new Set(); // lifts that ran on an earlier day this season
    const out = [];
    const ordered = days.filter((d) => d.date).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    for (const d of ordered) {
      const checks = Object.entries(obj(d.obs))
        .map(([k, v]) => { const o = obj(v); return { t: mins(k), lifts: obj(o.lifts), why: obj(o.why), hours: obj(o.hours), wx: obj(o.wx) }; })
        .filter((o) => o.t != null && Object.keys(o.lifts).length)
        .sort((a, b) => a.t - b.t);
      const dayOpen = checks.some((o) => Object.values(o.lifts).includes('open'));
      const ranToday = new Set();
      for (const l of big) {
        let win = [mins(l.open), mins(l.close)];
        for (const o of checks) { const s = span(o.hours[l.id]); if (s) win = s; } // posted hours win
        const [o0, c0] = win;
        if (o0 == null || c0 == null || c0 <= o0) continue;
        const seen = checks.filter((o) => o.lifts[l.id]);
        const planned = seen.some((o) => ['open', 'hold', 'expected'].includes(o.lifts[l.id]));
        let pool = seen.filter((o) => o.t >= o0 && o.t < c0);
        let allDay = false;
        if (!pool.length) {
          // Closed before opening and still closed after closing: closed all day.
          const pre = seen.filter((o) => o.t < o0).pop(), post = seen.find((o) => o.t >= c0);
          if (pre && post && pre.lifts[l.id] === 'closed' && post.lifts[l.id] === 'closed') { pool = [pre]; allDay = true; }
        }
        const m = { open: 0, nodata: 0 };
        CAUSES.forEach((c) => { m[c] = 0; });
        let j = 0;
        for (let t = o0; t < c0; t++) {
          let k = 'nodata';
          if (pool.length) {
            while (j + 1 < pool.length && Math.abs(pool[j + 1].t - t) < Math.abs(pool[j].t - t)) j++;
            const o = pool[j], s = o.lifts[l.id];
            if (allDay || Math.abs(o.t - t) <= MAX_GAP) {
              if (s === 'open') { k = 'open'; ranToday.add(l.id); }
              else if (s === 'closed' || s === 'hold' || s === 'expected') {
                k = reasonOf(o.why[l.id]) // 1. reason Mt. Bachelor posts
                  || (Number(o.wx.gust) >= Number(l.wind_limit_mph) ? 'weather' : null) // 2. summit gusts at or over the lift's limit
                  || (ranBefore.has(l.id) ? null : 'snow') // 3. lift has not run yet this season
                  || (planned ? 'stopped' : 'not_scheduled'); // 4. everything else should have run
              }
            }
          }
          m[k]++;
        }
        const sched = c0 - o0, seenMin = sched - m.nodata;
        const excused = m.weather + m.snow;
        const lost = m.staffing + m.mechanical + m.not_scheduled + m.stopped;
        const state = seenMin === 0 ? 'nodata' : m.open >= excused && m.open >= lost ? 'run' : lost >= excused ? 'lost' : 'wx';
        const top = CAUSES.reduce((a, c) => (m[c] > m[a] ? c : a), CAUSES[0]);
        const dur = (x) => (x >= 90 ? Math.round(x / 6) / 10 + ' h' : Math.round(x) + ' min');
        const most = (list) => list.reduce((a, c) => (m[c] > m[a] ? c : a), list[0]);
        const DOWN = {
          staffing: 'for staffing', mechanical: 'for a breakdown', stopped: 'with no reason posted', not_scheduled: 'while off the schedule',
          weather: 'for weather', snow: 'for snow coverage'
        };
        const why = seenMin === 0 ? 'No data yet'
          : m.open === seenMin ? (m.nodata > 0 ? 'Ran at every check' : 'Open to close')
          : m.open > 0 ? (lost > 0
            ? 'Ran part of the day. Down ' + dur(lost) + ' ' + DOWN[most(['staffing', 'mechanical', 'stopped', 'not_scheduled'])]
            : 'Ran part of the day. Closed ' + dur(excused) + ' ' + DOWN[most(['weather', 'snow'])])
          : WHY[top];
        out.push({
          key: d.date + '|' + l.id, date: d.date, lift: l.id, name: l.name, vertical: Number(l.vertical), day_open: dayOpen,
          sched_min: sched, seen_min: seenMin, open_min: m.open, nodata_min: m.nodata, excused_min: excused, lost_min: lost,
          weather_min: m.weather, snow_min: m.snow, staffing_min: m.staffing, mechanical_min: m.mechanical,
          not_scheduled_min: m.not_scheduled, stopped_min: m.stopped,
          sched_h: hrs(sched), open_h: hrs(m.open),
          ran: m.open > 0, full: m.open > 0 && m.open >= seenMin - 15,
          state, why
        });
      }
      ranToday.forEach((id) => ranBefore.add(id));
    }
    return out;
  };

const dailyCalc = (liftdays) => {
    const hrs = (m) => Math.round(m / 6) / 10;
    const pct = (a, b) => (b > 0 ? Math.round((1000 * a) / b) / 10 : null);
    const byDay = {};
    for (const r of liftdays) (byDay[r.date] = byDay[r.date] || []).push(r);
    return Object.keys(byDay).sort().map((date) => {
      const rs = byDay[date];
      const sum = (k) => rs.reduce((a, r) => a + (Number(r[k]) || 0), 0);
      const sched = sum('sched_min'), seen = sum('seen_min'), open = sum('open_min');
      const excused = sum('excused_min'), lost = sum('lost_min');
      return {
        date, day_open: rs.some((r) => r.day_open),
        lifts_tracked: rs.length, lifts_ran: rs.filter((r) => r.ran).length, lifts_full: rs.filter((r) => r.full).length,
        sched_min: sched, seen_min: seen, open_min: open, excused_min: excused, lost_min: lost,
        sched_h: hrs(sched), open_h: hrs(open), excused_h: hrs(excused), lost_h: hrs(lost), nodata_h: hrs(sched - seen),
        eff_pct: pct(open, seen),
        adj_pct: pct(open, seen - excused)
      };
    });
  };

const seasonCalc = (daily) => {
    const hrs = (m) => Math.round(m / 6) / 10;
    const pct = (a, b) => (b > 0 ? Math.round((1000 * a) / b) / 10 : null);
    const open = daily.filter((d) => d.day_open);
    const sum = (k) => open.reduce((a, d) => a + (Number(d[k]) || 0), 0);
    const seen = sum('seen_min'), on = sum('open_min'), excused = sum('excused_min'), lost = sum('lost_min');
    return [{
      days_open: open.length,
      lifts_tracked: daily.length ? daily[daily.length - 1].lifts_tracked : 0,
      open_h: hrs(on), excused_h: hrs(excused), lost_h: hrs(lost),
      eff_pct: pct(on, seen),
      adj_pct: pct(on, seen - excused)
    }];
  };

const perliftCalc = (liftdays) => {
    const hrs = (m) => Math.round(m / 6) / 10;
    const pct = (a, b) => (b > 0 ? Math.round((1000 * a) / b) / 10 : null);
    const by = {};
    for (const r of liftdays) if (r.day_open) (by[r.lift] = by[r.lift] || []).push(r);
    return Object.values(by).map((rs) => {
      const sum = (k) => rs.reduce((a, r) => a + (Number(r[k]) || 0), 0);
      return {
        lift: rs[0].lift, name: rs[0].name, vertical: rs[0].vertical,
        days_ran: rs.filter((r) => r.ran).length,
        open_h: hrs(sum('open_min')), pct: pct(sum('open_min'), sum('seen_min')),
        excused_h: hrs(sum('excused_min')), lost_h: hrs(sum('lost_min'))
      };
    }).sort((a, b) => (b.pct == null ? -1 : b.pct) - (a.pct == null ? -1 : a.pct) || b.vertical - a.vertical);
  };

const latestCalc = (days) => {
    const obj = (v) => {
      if (typeof v === 'string') { try { return JSON.parse(v) || {}; } catch (e) { return {}; } }
      return v && typeof v === 'object' ? v : {};
    };
    let best = null;
    for (const d of days) {
      for (const [k, v] of Object.entries(obj(d.obs))) {
        const key = d.date + ' ' + k;
        if (!best || key > best.key) best = { key, date: d.date, hhmm: k, o: obj(v) };
      }
    }
    if (!best) return [];
    const lifts = obj(best.o.lifts);
    return [{
      date: best.date,
      time: best.hhmm.slice(0, 2) + ':' + best.hhmm.slice(2, 4),
      ok: !best.o.err && Object.keys(lifts).length > 0,
      error: best.o.err || '',
      lifts_open: Object.values(lifts).filter((s) => s === 'open').length
    }];
  };

// Mt. Bachelor as seen on its trail map, traced as shares of the map's width and height.
// Lifts run bottom terminal to top terminal; the last number is where the label sits along the line.
const MAP = {
  aspect: 0.678,
  lifts: {
    northwest: [0.9745, 0.7123, 0.6261, 0.3040, 0.5],
    outback: [0.8200, 0.7766, 0.5604, 0.4580, 0.5],
    'pine-marten': [0.5020, 0.8840, 0.5313, 0.4922, 0.6],
    skyliner: [0.3260, 0.8911, 0.4412, 0.4925, 0.62],
    'red-chair': [0.5271, 0.9064, 0.5574, 0.6058, 0.42],
    summit: [0.3281, 0.4804, 0.4381, 0.1530, 0.55],
    sunrise: [0.2056, 0.6899, 0.3186, 0.4456, 0.58],
    rainbow: [0.1434, 0.6446, 0.2636, 0.4361, 0.62],
    cloudchaser: [0.0274, 0.5264, 0.3371, 0.2456, 0.42],
    'little-pine': [0.4771, 0.9078, 0.4197, 0.7763],
    alpenglow: [0.1638, 0.6443, 0.2215, 0.5835],
    'early-riser': [0.1145, 0.7195, 0.1722, 0.6709]
  },
  area: [[0.0235, 0.5216], [0.0429, 0.3861], [0.0719, 0.3005], [0.1058, 0.2363], [0.159, 0.1721], [0.2074, 0.1293], [0.2558, 0.1008],
    [0.3041, 0.0758], [0.3525, 0.0616], [0.4008, 0.0544], [0.4927, 0.0523], [0.5943, 0.0544], [0.6911, 0.0651], [0.7636, 0.1008],
    [0.812, 0.1507], [0.8507, 0.2221], [0.8797, 0.3005], [0.8991, 0.3861], [0.9233, 0.486], [0.9426, 0.5787], [0.9619, 0.6643],
    [0.9861, 0.7285], [0.9329, 0.7641], [0.8362, 0.7855], [0.7394, 0.8212], [0.6427, 0.864], [0.5943, 0.9068], [0.5556, 0.9353],
    [0.4734, 0.9425], [0.3767, 0.9139], [0.3041, 0.8711], [0.2557, 0.8069], [0.2074, 0.7427], [0.1396, 0.7285], [0.0864, 0.7071],
    [0.0429, 0.6286]],
  alpine: [[0.1735, 0.165], [0.2315, 0.14], [0.2847, 0.1721], [0.3186, 0.2221], [0.3331, 0.2863], [0.338, 0.3861], [0.3355, 0.4788],
    [0.3815, 0.4945], [0.4492, 0.4945], [0.5121, 0.4874], [0.5363, 0.4432], [0.5653, 0.3861], [0.604, 0.3433], [0.6524, 0.3219],
    [0.7153, 0.3112], [0.7781, 0.2863], [0.8362, 0.2435], [0.8168, 0.165], [0.7636, 0.1008], [0.6911, 0.0651], [0.5943, 0.0544],
    [0.4927, 0.0523], [0.4008, 0.0544], [0.3041, 0.0758], [0.2315, 0.1151]],
  ridges: [
    [[0.4895, 0.1322], [0.5048, 0.1935], [0.5121, 0.2577], [0.5194, 0.3576], [0.5194, 0.4574], [0.529, 0.49]],
    [[0.4895, 0.1322], [0.462, 0.142], [0.425, 0.158], [0.385, 0.18], [0.35, 0.215]],
    [[0.4895, 0.1322], [0.53, 0.118], [0.6, 0.11], [0.68, 0.12]]
  ],
  summit: [0.4895, 0.1322],
  cone: [0.5895, 0.807, 0.032],
  places: [
    ['Summit 9,065 ft', 0.4895, 0.1322, 'end'],
    ['Pine Marten Lodge', 0.529, 0.49, 'start'],
    ['West Village', 0.4966, 0.913, 'start'],
    ['Sunrise Lodge', 0.2098, 0.7071, 'end']
  ]
};

function drawMountain(el, dayLifts, allLifts) {
  el.replaceChildren();
  const W = Math.max(280, el.clientWidth);
  const H = Math.round(W * MAP.aspect);
  const X = (u) => Math.round(u * W * 10) / 10, Y = (v) => Math.round(v * H * 10) / 10;
  const P = (pts) => pts.map(([u, v]) => [X(u), Y(v)]);
  const inside = (pts, x, y) => {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  const lifts = dayLifts;
  const day = lifts.length ? dayFmt(asDate(lifts[0].date)) : '';
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img')
    .attr('aria-label', 'Map of Mt. Bachelor with each big lift drawn where it runs, colored by how it ran' + (day ? ' on ' + day : ''));
  const defs = svg.append('defs');
  const snowGrad = defs.append('linearGradient').attr('id', 'lw-snow').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
  [['0%', '#EEF3F9'], ['25%', '#FBFCFE'], ['75%', '#EAF0F6'], ['100%', '#D2DDEA']].forEach(([o, c]) => snowGrad.append('stop').attr('offset', o).attr('stop-color', c));
  const tp = defs.append('pattern').attr('id', 'lw-trees').attr('width', 30).attr('height', 26).attr('patternUnits', 'userSpaceOnUse');
  [[3, 4, 3.2], [12, 2, 2.6], [21, 6, 3.4], [7, 13, 2.8], [17, 15, 3.6], [26, 14, 2.6], [2, 21, 3], [12, 24, 3.2], [23, 23, 2.8]].forEach(([x, y, r]) => {
    tp.append('path').attr('d', 'M' + x + ',' + (y - r * 1.5) + 'l' + r + ',' + r * 2.2 + 'h' + -2 * r + 'z').style('fill', '#2B4F60');
  });
  svg.append('rect').attr('width', W).attr('height', H).style('fill', 'url(#lw-snow)');
  // A height field for the cone: 1 at the summit, 0 at the base, with ridges and gullies fanning out.
  const [us, vs] = MAP.summit;
  const elev = (u, v) => {
    const du = (u - us) / 0.56, dv = (v - vs) / (v < vs ? 0.32 : 0.95);
    const d = Math.hypot(du, dv);
    const a = Math.atan2(dv, du);
    return Math.max(0, 1 - d) ** 1.25 + 0.005 * Math.sin(a * 19 + d * 6) * Math.min(1, d * 4) * Math.max(0, 1 - d);
  };
  const step = 4, nx = Math.ceil(W / step) + 1, ny = Math.ceil(H / step) + 1;
  const area = P(MAP.area), alpine = P(MAP.alpine);
  const [sx, sy] = [X(us), Y(vs)];
  const [cu, cv, cr] = MAP.cone;
  const shadeV = new Float64Array(nx * ny), treeV = new Float64Array(nx * ny);
  const L = [-0.62, -0.42, 0.66], Ln = Math.hypot(...L), flat = L[2] / Ln, Z = 340;
  const ramp = (x) => Math.max(0, Math.min(1, x));
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const px = i * step, py = j * step, u = px / W, v = py / H;
      const z = elev(u, v);
      const gx = (elev((px + 1) / W, v) - elev((px - 1) / W, v)) * Z / 2;
      const gy = (elev(u, (py + 1) / H) - elev(u, (py - 1) / H)) * Z / 2;
      const n = Math.hypot(gx, gy, 1);
      const lit = (-gx * L[0] - gy * L[1] + L[2]) / (n * Ln);
      shadeV[j * nx + i] = ramp((flat - lit) * 2.2);
      let t = 0;
      if (inside(area, px, py)) {
        if (!inside(alpine, px, py)) {
          // Runs fan out from the summit and wander a little; lower down they narrow between thicker timber.
          const r = Math.hypot(px - sx, py - sy) / W, th = Math.atan2(py - sy, px - sx);
          const wob = th + 0.05 * Math.sin(r * 23 + th * 4) + 0.025 * Math.sin(r * 61);
          const band = 0.6 * Math.sin(wob * 44) + 0.4 * Math.sin(wob * 71 + r * 9);
          t = ramp((0.6 - z) * 6) * ramp((band - 0.05 + (0.6 - z) * 0.45) * 2.4);
        }
      } else {
        t = ramp((0.33 - z) * 5);
      }
      if (((u - cu) / (cr * 1.3)) ** 2 + ((v - cv) / (cr * 1.1)) ** 2 < 1) t = 0;
      MAP.places.forEach((pl) => { if (pl[2] > 0.6 && Math.hypot(u - pl[1], (v - pl[2]) * 0.7) < 0.035) t = 0; });
      treeV[j * nx + i] = t;
    }
  }
  const toPx = d3.geoPath(d3.geoIdentity().scale(step));
  // Shading on the faces turned away from the morning light.
  d3.contours().size([nx, ny]).thresholds([0.12, 0.28, 0.45, 0.62])(shadeV).forEach((c) => {
    svg.append('path').attr('d', toPx(c)).style('fill', 'rgba(58,84,132,.1)');
  });
  MAP.ridges.forEach((r) => svg.append('path').attr('d', d3.line().curve(d3.curveCatmullRom.alpha(0.5))(P(r)))
    .style('fill', 'none').style('stroke', 'rgba(52,76,118,.3)').style('stroke-width', 1.1));
  // Forest below the treeline, cut by runs inside the ski area.
  const forest = toPx(d3.contours().size([nx, ny]).thresholds([0.5])(treeV)[0]);
  svg.append('path').attr('d', forest).style('fill', '#1B3646');
  svg.append('path').attr('d', forest).style('fill', 'url(#lw-trees)');
  // The Cone, a cinder cone beside West Village.
  svg.append('ellipse').attr('cx', X(cu)).attr('cy', Y(cv)).attr('rx', cr * W).attr('ry', cr * W * 0.62).style('fill', '#F1F5FA')
    .style('stroke', 'rgba(52,76,118,.28)').style('stroke-width', 1);
  svg.append('ellipse').attr('cx', X(cu) + cr * W * 0.12).attr('cy', Y(cv) - cr * W * 0.05).attr('rx', cr * W * 0.45).attr('ry', cr * W * 0.22).style('fill', 'rgba(58,84,132,.22)');
  // Lifts under 300 ft of vertical: thin and unscored.
  const wide = W >= 560;
  const tip = d3.select(el).append('div').attr('class', 'tip').style('display', 'none');
  const showTip = (ev, text) => {
    tip.style('display', 'block').text(text);
    const [px, py] = d3.pointer(ev, el);
    const w = tip.node().offsetWidth || 180;
    tip.style('left', Math.max(0, Math.min(px + 12, el.clientWidth - w)) + 'px').style('top', Math.max(0, py - 48) + 'px');
  };
  const hideTip = () => tip.style('display', 'none');
  const minor = allLifts.filter((l) => MAP.lifts[l.id] && !lifts.some((r) => r.lift === l.id));
  const gm = svg.append('g').selectAll('g').data(minor).join('g');
  const seg = (sel, ends) => sel.attr('x1', (r) => X(ends(r)[0])).attr('y1', (r) => Y(ends(r)[1])).attr('x2', (r) => X(ends(r)[2])).attr('y2', (r) => Y(ends(r)[3]));
  seg(gm.append('line'), (l) => MAP.lifts[l.id]).style('stroke', 'rgba(255,255,255,.75)').style('stroke-width', 1.6).style('stroke-dasharray', '1 3').style('stroke-linecap', 'round');
  seg(gm.append('line'), (l) => MAP.lifts[l.id]).style('stroke', 'transparent').style('stroke-width', 16)
    .on('pointerenter pointermove', (ev, l) => showTip(ev, l.name + ': not scored, ' + fmt('int', l.vertical) + ' ft of vertical.'))
    .on('pointerleave', hideTip);
  // Big lifts, colored by how they ran.
  const ends = (r) => MAP.lifts[r.lift];
  const shown = lifts.filter((r) => MAP.lifts[r.lift]);
  const sw = W < 500 ? 3 : 3.6;
  const gl = svg.append('g').selectAll('g').data(shown).join('g');
  seg(gl.append('line'), ends).style('stroke', 'rgba(13,24,40,.45)').style('stroke-width', sw + 2.6).style('stroke-linecap', 'round');
  seg(gl.append('line'), ends).style('stroke', (r) => COLOR[r.state]).style('stroke-width', sw).style('stroke-linecap', 'round')
    .style('stroke-dasharray', (r) => (r.state === 'nodata' ? '2 5' : null));
  seg(gl.filter((r) => r.state === 'run').append('line').attr('class', 'chairs'), ends)
    .style('stroke', '#ffffff').style('stroke-width', sw * 0.55).style('stroke-linecap', 'round').style('stroke-dasharray', '0.5 12');
  [[0, 1, 2.6], [2, 3, 3.6]].forEach(([xi, yi, rad]) => {
    gl.append('circle').attr('cx', (r) => X(ends(r)[xi])).attr('cy', (r) => Y(ends(r)[yi])).attr('r', W < 500 ? rad * 0.85 : rad)
      .style('fill', (r) => COLOR[r.state]).style('stroke', '#ffffff').style('stroke-width', 1.3);
  });
  // Lodges and the summit.
  const gp = svg.append('g').selectAll('g').data(MAP.places).join('g').attr('transform', (p) => 'translate(' + X(p[1]) + ',' + Y(p[2]) + ')');
  gp.append('circle').attr('r', W < 500 ? 2.6 : 3.2).style('fill', '#0D1828').style('stroke', '#ffffff').style('stroke-width', 1.4);
  if (wide) {
    gp.append('text').attr('class', 'place').attr('x', (p) => (p[3] === 'end' ? -8 : 8)).attr('dy', '0.35em')
      .attr('text-anchor', (p) => p[3]).text((p) => p[0]);
    // Lift names ride along their lines.
    const lab = gl.append('g').attr('class', 'pin').attr('transform', (r) => {
      const e = ends(r), t = e[4];
      const x = X(e[0] + (e[2] - e[0]) * t), y = Y(e[1] + (e[3] - e[1]) * t);
      let a = Math.atan2(Y(e[3]) - Y(e[1]), X(e[2]) - X(e[0])) * 180 / Math.PI;
      if (a < -90) a += 180;
      if (a > 90) a -= 180;
      return 'translate(' + x + ',' + y + ') rotate(' + a.toFixed(1) + ')';
    });
    lab.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').text((r) => r.name.replace(' Express', ''));
    lab.each(function () {
      const b = this.querySelector('text').getBBox();
      d3.select(this).insert('rect', 'text').attr('x', b.x - 6).attr('y', b.y - 2).attr('width', b.width + 12).attr('height', b.height + 4).attr('rx', (b.height + 4) / 2);
    });
  }
  seg(gl.append('line'), ends).style('stroke', 'transparent').style('stroke-width', 20)
    .on('pointerenter pointermove', (ev, r) => showTip(ev, r.name + ': ran ' + fmt('h', r.open_h) + ' of ' + fmt('h', r.sched_h) + '. ' + r.why + '.'))
    .on('pointerleave', hideTip);
}

/* ---------- Helpers ---------- */

const DASH = '—';
const f1 = d3.format(',.1~f');
const fmt = (kind, v) => {
  if (v == null || v === '' || Number.isNaN(Number(v))) return DASH;
  if (kind === 'pct') return f1(v) + '%';
  if (kind === 'int') return d3.format(',')(v);
  if (kind === 'h') return f1(v) + ' h';
  return f1(v);
};
const dayFmt = d3.utcFormat('%a %b %-d');
const dayShort = d3.utcFormat('%b %-d');
const asDate = (s) => new Date(String(s) + 'T00:00:00Z');
const clock = (hhmm) => {
  const m = /^(\d{1,2}):?(\d{2})$/.exec(String(hhmm || '').trim());
  if (!m) return DASH;
  const h = +m[1];
  return ((h + 11) % 12 + 1) + ':' + m[2] + (h < 12 ? ' AM' : ' PM');
};
const COLOR = { run: 'var(--run)', wx: 'var(--wx)', lost: 'var(--lost)', nodata: 'var(--nd)' };
const FILL = { run: 'var(--run)', wx: 'var(--wx)', lost: 'var(--lost)', nodata: 'var(--nd-fill)' };
const $ = (id) => document.getElementById(id);
const todayPT = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const setText = (id, text) => { const el = $(id); if (el) el.textContent = text; };
const msg = (el, text) => {
  const p = document.createElement('p');
  p.className = 'empty';
  p.textContent = text;
  el.appendChild(p);
};
const dot = (fill, ring) => {
  const i = document.createElement('i');
  i.className = 'dot' + (ring ? ' ring' : '');
  if (!ring) i.style.background = fill;
  return i;
};
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};



/* ---------- The rest of the page ---------- */

function drawDayList(ol, rows) {
  ol.replaceChildren();
  if (!rows.length) { msg(ol, 'No checks for this day yet.'); return; }
  const rank = (r) => (r.state === 'run' ? 0 : r.open_min > 0 ? 1 : 2);
  const own = rows.filter((r) => r.open_min > 0 || r.lost_min > 0)
    .sort((a, b) => rank(a) - rank(b) || b.open_min - a.open_min || b.vertical - a.vertical);
  for (const r of own) {
    const li = el('li', 'lift');
    const name = el('span', 'lift-name');
    name.append(dot(COLOR[r.state]), r.name);
    const h = el('span', 'lift-h');
    h.append(el('b', null, f1(r.open_h)), ' of ' + f1(r.sched_h) + ' h');
    const bar = el('span', 'bar');
    [['run', r.open_min], ['lost', r.lost_min], ['wx', r.excused_min], ['nodata', r.nodata_min]].forEach(([k, v]) => {
      if (!v) return;
      const seg = document.createElement('i');
      seg.style.width = (100 * v / r.sched_min) + '%';
      seg.style.background = FILL[k];
      bar.append(seg);
    });
    li.append(name, h, bar, el('span', 'why', r.why === 'Ran at every check' && r.date === todayPT() ? 'Running at every check so far' : r.why));
    ol.append(li);
  }
  const group = (list, ring, title, why) => {
    if (!list.length) return;
    const li = el('li', 'lift wide');
    const name = el('span', 'lift-name');
    name.append(dot(COLOR.wx, ring), title(list.length));
    const names = list.sort((a, b) => b.vertical - a.vertical).map((r) => r.name).join(', ');
    li.append(name, el('span', 'why', names + '. ' + why(list)));
    ol.append(li);
  };
  const rest = rows.filter((r) => !(r.open_min > 0 || r.lost_min > 0));
  group(rest.filter((r) => r.excused_min > 0), false,
    (n) => n + (n === 1 ? ' lift' : ' lifts') + ' closed all day for weather or snow',
    (list) => (list.every((r) => r.snow_min === r.excused_min) ? 'None has opened yet this season, so each counts as snow coverage.'
      : list.every((r) => r.weather_min === r.excused_min) ? 'Closed for weather.' : 'Closed for weather or snow coverage.'));
  group(rest.filter((r) => !(r.excused_min > 0)), true,
    (n) => 'No data yet for ' + n + (n === 1 ? ' lift' : ' lifts'),
    () => 'They fill in after the next check.');
}

function drawSeason(box, daily, picked) {
  box.replaceChildren();
  const rows = daily.filter((r) => r.day_open);
  if (!rows.length) { msg(box, 'No open days yet.'); return; }
  const dense = rows.length > 14;
  box.classList.toggle('dense', dense);
  rows.forEach((r, n) => {
    const b = el('button', 'col');
    b.type = 'button';
    const on = Boolean(picked && picked.date === r.date);
    b.setAttribute('aria-pressed', String(on));
    if (dense && !on && (rows.length - 1 - n) % 7 !== 0) b.classList.add('quiet');
    b.setAttribute('aria-label', dayFmt(asDate(r.date)) + ', ' + fmt('pct', r.eff_pct) + ' efficiency. Show this day.');
    const stack = el('span', 'col-stack');
    [['run', r.open_h], ['lost', r.lost_h], ['wx', r.excused_h], ['nodata', r.nodata_h]].forEach(([k, v]) => {
      if (!v) return;
      const seg = document.createElement('i');
      seg.style.height = (100 * v / r.sched_h) + '%';
      seg.style.background = FILL[k];
      stack.append(seg);
    });
    b.append(el('span', 'col-pct', fmt('pct', r.eff_pct)), stack, el('span', 'col-date', dayShort(asDate(r.date))));
    b.addEventListener('click', () => pick(r.date, true));
    box.append(b);
  });
  box.scrollLeft = box.scrollWidth;
}

function drawTables(d) {
  const tb = $('lift-table');
  tb.replaceChildren();
  if (!d.perlift.length) {
    const td = tb.insertRow().insertCell();
    td.colSpan = 5;
    td.textContent = 'No open days yet.';
  }
  for (const r of d.perlift) {
    const tr = tb.insertRow();
    [r.name.replace(' Express', ''), fmt('int', r.days_ran), f1(r.open_h), fmt('pct', r.pct), f1(r.lost_h)].forEach((v) => { tr.insertCell().textContent = v; });
  }
  const st = $('settings');
  st.replaceChildren();
  for (const l of d.lifts.slice().sort((a, b) => Number(b.vertical) - Number(a.vertical))) {
    const tr = st.insertRow();
    [l.name, fmt('int', l.vertical), clock(l.open) + ' to ' + clock(l.close), fmt('int', l.wind_limit_mph)].forEach((v) => { tr.insertCell().textContent = v; });
  }
}

/* ---------- State, loading and drawing ---------- */

const state = { day: decodeURIComponent((location.hash || '').slice(1)) || null, data: null };

function compute(days, lifts) {
  const ld = liftdaysCalc(days, lifts);
  const daily = dailyCalc(ld);
  return { days, lifts, ld, daily, season: seasonCalc(daily)[0], perlift: perliftCalc(ld), latest: latestCalc(days)[0] || null };
}

function dayShown(d) {
  const open = d.daily.filter((x) => x.day_open);
  return d.daily.find((x) => x.date === state.day) || open[open.length - 1] || d.daily[d.daily.length - 1] || null;
}

function pick(date, scroll) {
  state.day = date;
  try { history.replaceState(null, '', '#' + date); } catch (e) { /* not allowed here */ }
  render();
  if (scroll) $('day').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function drawMap() {
  const d = state.data;
  if (!d) return;
  const day = dayShown(d);
  const rows = day ? d.ld.filter((r) => r.date === day.date).sort((a, b) => b.vertical - a.vertical) : [];
  drawMountain($('map'), rows, d.lifts);
}

function render() {
  const d = state.data;
  if (!d) return;
  const s = d.season;
  setText('s-eff', fmt('pct', s.eff_pct));
  setText('s-days', fmt('int', s.days_open));
  setText('s-adj', fmt('pct', s.adj_pct));
  setText('s-lost', fmt('', s.lost_h));
  const L = d.latest;
  setText('last-check', L ? dayFmt(asDate(L.date)) + ', ' + clock(L.time) + (L.ok ? '' : ', which got no lift data') : 'none yet');
  const day = dayShown(d);
  setText('map-day', day ? dayFmt(asDate(day.date)) : 'no day yet');
  const sel = $('day-pick');
  sel.replaceChildren(...d.daily.slice().reverse().map((r) => new Option(dayFmt(asDate(r.date)) + (r.day_open ? '' : ', nothing open yet'), r.date)));
  if (day) sel.value = day.date;
  $('day-open').hidden = !(day && day.day_open);
  $('day-closed').hidden = !(day && !day.day_open);
  $('day-gap').hidden = !(day && day.day_open && day.nodata_h > 0);
  if (day) {
    setText('d-ran', fmt('int', day.lifts_ran));
    setText('d-total', fmt('int', day.lifts_tracked));
    setText('d-eff', fmt('pct', day.eff_pct));
    setText('d-adj', fmt('pct', day.adj_pct));
  }
  const rows = day ? d.ld.filter((r) => r.date === day.date).sort((a, b) => b.vertical - a.vertical) : [];
  drawMap();
  drawDayList($('day-lifts'), rows);
  drawSeason($('season-chart'), d.daily, day);
  drawTables(d);
}

async function load() {
  const bust = '?t=' + Math.floor(Date.now() / 300000);
  const getJSON = (p) => fetch(p + bust).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
  try {
    const [index, lifts] = await Promise.all([getJSON('data/index.json'), getJSON('data/lifts.json')]);
    const days = await Promise.all(index.map((date) => getJSON('data/days/' + date + '.json').catch(() => null)));
    state.data = compute(days.filter(Boolean), lifts);
    render();
  } catch (e) {
    setText('last-check', 'the data did not load. Refresh in a minute');
  }
}

$('day-pick').addEventListener('change', (ev) => pick(ev.target.value, false));
window.addEventListener('hashchange', () => { const h = decodeURIComponent(location.hash.slice(1)); if (h && h !== state.day) pick(h, false); });
let frame = 0, lastW = 0;
new ResizeObserver(() => {
  const w = $('map').clientWidth;
  if (Math.abs(w - lastW) < 2) return;
  lastW = w;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(drawMap);
}).observe($('map'));
setInterval(() => { if (document.visibilityState === 'visible') load(); }, 10 * 60 * 1000);
load();
})();
