/* How a day adds up: the panel beside the standing lines, and the table under the mountain.
   Three looks at one picture, all optional. Nothing here is a second way to score. */
(() => {
  const LL = window.LL,
    { $: q, $$: qq, go } = LL,
    S = LL.s;
  const STAGES = [
    ['Height', 'Taller lifts count for more.', 'Each line stands as tall as its lift’s vertical.'],
    ['Time open', 'Green is recorded time open.', 'Same day, regrouped: open time moved to the bottom.'],
    ['Score', 'All the green is the score.', ''],
  ];
  /* another day with the same number of lifts and a clearly different score. the best question the page can raise */
  LL.twin = (d) =>
    LL.days
      .filter((x) => x !== d && x.ran === d.ran && Math.abs(x.pct - d.pct) >= 5)
      .sort((a, b) => Math.abs(b.pct - d.pct) - Math.abs(a.pct - d.pct))[0];

  LL.openScore = () => {
    S.stage = 3;
    go({ view: 'score', vs: null });
  };
  LL.compare = () => {
    const d = LL.day();
    if (S.vs) go({ day: S.vs, vs: d.date });
    else go({ vs: LL.twin(d).date }, 'none');
  };
  LL.setStage = (n) => {
    S.stage = n;
    LL.morph(n);
    LL.drawMath(LL.day());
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
      n = S.stage - 1;
    if (!h.firstChild) {
      h.innerHTML = `<h2></h2><div class="sg" role="group" aria-label="Three steps of the math">${STAGES.map((s, i) => `<button data-stage="${i + 1}"><b>${s[0]}</b><span></span></button>`).join('')}</div>
        <p class="one" id="how1" aria-live="polite"></p><div class="hl"><button class="lk" id="vsb"></button><button class="lk" id="again">Play it again</button><button class="lk" id="nums">Check the math</button></div>`;
    }
    const last = `Stacked, it fills ${LL.p(d.pct)}% of all the height.`;
    LL.txt(h.children[0], `How ${LL.fmt(d.date, 'md')} adds up`);
    qq('[data-stage]', h).forEach((b, i) => {
      LL.attr(b, 'aria-pressed', String(i === n));
      LL.txt(b.children[1], STAGES[i][1] + ' ' + (i === 2 ? last : STAGES[i][2]));
    });
    const small = innerWidth < 600;
    LL.txt(
      q('#how1'),
      l
        ? `${l.name} is ${LL.p(l.w * 100)}% of the total height. Open ${LL.pct0(d.frac[l.id])}% of its day, it adds ${LL.p(d.pts[l.id])} points.`
        : vs
          ? `White dashes: ${LL.fmt(vs.date, 'md')}, ${LL.p(vs.pct)}%. ${LL.Num(vs.ran)} lifts ran on both days, for different shares of them.`
          : small
            ? STAGES[n][1] + ' ' + (n === 2 ? last : STAGES[n][2])
            : n === 2
              ? 'Each number under a lift is its points. They are rounded, so they can miss the total by a tenth or two.'
              : '',
    );
    q('#how1').classList.toggle('need', !!(l || vs));
    const vb = q('#vsb');
    vb.hidden = !other;
    if (other)
      LL.txt(
        vb,
        vs
          ? `Go to ${LL.fmt(vs.date, 'md')}`
          : `${LL.Num(other.ran)} lifts ran on ${LL.fmt(other.date, 'md')} too. It scored ${LL.p(other.pct)}%. Compare`,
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
      <p class="fine">Shown to two decimals. The score adds the unrounded numbers, then rounds once: ${LL.p(d.pct)}%. <a href="methodology/">The whole method</a></p>`,
    );
  };
  q('#proof').addEventListener('toggle', () => LL.latest && LL.drawProof(LL.day()));
})();
