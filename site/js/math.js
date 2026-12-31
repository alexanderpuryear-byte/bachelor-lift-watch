/* How a day adds up: the panel beside the standing lines, and the table under the mountain.
   Three looks at one picture, all optional. Nothing here is a second way to score. */
(() => {
  const LL = window.LL,
    { $: q, $$: qq, go } = LL,
    S = LL.s;
  const STAGES = [
    ['Height', 'Taller lifts count for more.', 'Each line stands as tall as its lift’s vertical, in feet.'],
    ['Time open', 'Green is recorded time open.', 'The numbers are each lift’s share of its own day.'],
    ['Score', 'All the green, stacked, is the score:', ''],
  ];
  LL.openScore = () => {
    S.stage = 3;
    go({ view: 'score', vs: null });
  };
  LL.compare = () => {
    const d = LL.day();
    if (S.vs) go({ day: S.vs, vs: d.date });
    else {
      if (S.stage !== 3) LL.setStage(3);
      go({ vs: LL.twin(d).date }, 'none');
    }
  };
  LL.setStage = (n) => {
    S.stage = n;
    if (n < 3 && S.vs) go({ vs: null }, 'none');
    LL.morph(n);
    LL.drawMath(LL.day());
    LL.say(() => `${STAGES[S.stage - 1][0]}. ${say3(LL.day(), S.stage - 1)}`);
  };
  const say3 = (d, n) => STAGES[n][1] + ' ' + (n === 2 ? `${LL.p(d.pct)}%. The numbers are points.` : STAGES[n][2]);

  /* two days side by side. it says a lift ran longer only when that is true of every lift that ran on both */
  LL.versus = (d, vs) => {
    const ran = (x) => LL.lifts.filter((l) => x.frac[l.id] > 0).map((l) => l.id),
      A = ran(d),
      B = ran(vs),
      both = A.filter((id) => B.includes(id)),
      [lo, hi] = d.pct < vs.pct ? [d, vs] : [vs, d],
      longer = both.length > 0 && both.every((id) => hi.frac[id] - lo.frac[id] > 0.005),
      same = A.length === B.length;
    return {
      head: same && Math.abs(d.pct - vs.pct) >= 5 ? (innerWidth < 360 ? 'Same count. Very different days.' : 'Same number of lifts. Two very different days.') : 'Two days, side by side.',
      why:
        same && both.length === A.length
          ? `The same ${LL.num(A.length)} ran on both days.${longer ? ` Each was open longer on ${LL.fmt(hi.date, 'md')}.` : ''}`
          : both.length
            ? `${LL.Num(both.length)} ${both.length === 1 ? 'lift' : 'lifts'} ran on both days.${longer ? ` ${both.length === 1 ? 'It' : 'Each'} was open longer on ${LL.fmt(hi.date, 'md')}.` : ''}`
            : 'No lift ran on both days.',
    };
  };

  LL.drawMath = (d) => {
    const h = q('#how');
    if (S.view !== 'score') {
      h.inert = true;
      return;
    }
    h.inert = false;
    const l = S.lift && LL.L[S.lift],
      vs = S.vs && LL.byDate[S.vs],
      other = vs || LL.twin(d),
      n = LL.liveStage() - 1;
    if (!h.firstChild) {
      h.innerHTML = `<h2></h2><div class="sg" role="group" aria-label="Three steps of the math">${STAGES.map((s, i) => `<button data-stage="${i + 1}"><b>${s[0]}</b><span></span></button>`).join('')}</div>
        <div class="one" id="how1"></div><div class="hl"><button class="lk" id="vsb"></button><button class="lk" id="vsx">Stop comparing</button><button class="lk" id="again">Play it again</button><button class="lk" id="nums">Check the math</button></div>`;
    }
    LL.txt(h.children[0], `How ${LL.fmt(d.date, 'md')} adds up`);
    qq('[data-stage]', h).forEach((b, i) => {
      LL.attr(b, 'aria-pressed', String(i === n));
      LL.attr(b, 'class', i === S.stage - 1 ? 'to' : '');
      LL.txt(b.children[1], say3(d, i));
    });
    const small = innerWidth < 600,
      tight = innerWidth < 1280,
      v = vs && n === 2 && LL.versus(d, vs),
      seen = LL.noticed(d),
      row = (x, c) => `<span class="cr"><i class="${c}"></i>${LL.fmt(x.date, small ? 's' : 'md')} <b>${LL.p(x.pct)}%</b></span>`;
    LL.html(
      q('#how1'),
      v
        ? `<p class="ch">${v.head}</p><p class="cp">${row(d, 'sa')}${row(vs, 'sb')}</p>${small ? '' : `<p>${v.why}${tight ? '' : ` The white lines show each lift on ${LL.fmt(vs.date, 'md')}.`}</p>`}`
        : l
          ? `<p>${l.name} is ${LL.p(l.w * 100)}% of the total height. Open ${LL.pct0(d.frac[l.id])}% of its day, it adds ${LL.p(d.pts[l.id])} points.</p>`
          : small
            ? `<p>${say3(d, n)}</p>`
            : n === 2 && seen?.kind === 'gap'
              ? `<p>${seen.t}</p>`
              : '',
    );
    h.classList.toggle('cmp', !!v);
    q('#how1').classList.toggle('need', !!(l || v));
    const vb = q('#vsb');
    vb.hidden = !other;
    q('#vsx').hidden = !vs;
    if (other)
      LL.html(
        vb,
        vs
          ? tight ? 'Switch days' : `Switch to ${LL.fmt(vs.date, 'md')}`
          : `<b>Compare with ${LL.fmt(other.date, 'md')}</b><span>${LL.Num(other.ran)} lifts ran that day too. It scored ${LL.p(other.pct)}%.</span>`,
      );
  };
  q('#how').addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.stage) LL.setStage(+t.dataset.stage);
    else if (t.id === 'again') {
      LL.V.p = 0;
      LL.setStage(3);
    } else if (t.id === 'vsb') LL.compare();
    else if (t.id === 'vsx') go({ vs: null }, 'none');
    else if (t.id === 'nums') {
      q('#proof').open = true;
      q('#proof').scrollIntoView({ behavior: S.reduced ? 'auto' : 'smooth', block: 'center' });
    }
  });

  /* the same sum as a table. it reads without the picture, and a skeptic can redo it by hand */
  LL.drawProof = (d) => {
    const p = q('#proof');
    if (!p.open) return;
    const f = (v) => v.toFixed(2);
    LL.html(
      p.lastElementChild,
      `<p>A lift’s points are its share of the total height, times the share of its day it was recorded open.</p>
      <div class="scroll" tabindex="0" role="region" aria-label="The math as a table"><table><thead><tr><th scope="col">Lift</th><th scope="col">Vertical</th><th scope="col">Share of height</th><th scope="col">Time open</th><th scope="col">Points</th></tr></thead>
      <tbody>${LL.lifts.map((l) => `<tr><th scope="row">${LL.esc(l.name)}</th><td>${LL.ft(l.vertical)} ft</td><td>${f(LL.L[l.id].w * 100)}%</td><td>${f(d.frac[l.id] * 100)}%</td><td>${f(d.pts[l.id])}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">All ${LL.num(LL.lifts.length)}</th><td>${LL.ft(LL.total)} ft</td><td>100%</td><td></td><td>${f(d.pct)}</td></tr></tfoot></table></div>
      <p class="fine">Shown to two decimals. The score adds the unrounded numbers, then rounds once: ${LL.p(d.pct)}%. <a href="methodology/#day-${d.date}">Every step, on one page</a></p>`,
    );
  };
  q('#proof').addEventListener('toggle', () => LL.latest && LL.drawProof(LL.day()));
})();
