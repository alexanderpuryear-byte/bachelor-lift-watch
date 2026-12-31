/* The calendar. The exact way to a day, for any thumb and any keyboard. */
(() => {
  const LL = window.LL,
    q = LL.$;
  const cal = q('#cal');
  let cm = 0;
  const drawCal = () => {
    const m = LL.months[cm],
      [y, mo] = m.k.split('-').map(Number),
      lead = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(),
      n = new Date(Date.UTC(y, mo, 0)).getUTCDate(),
      L = LL.s.lift,
      cur = LL.day().date;
    let g = '';
    for (let i = 0; i < lead; i++) g += '<span></span>';
    for (let i = 1; i <= n; i++) {
      const iso = `${m.k}-${String(i).padStart(2, '0')}`,
        d = LL.byDate[iso];
      g += d
        ? `<button data-day="${iso}" aria-label="${LL.fmt(iso)}. ${L ? LL.L[L].name + ': ' + LL.word(d, L) : 'Daily Lift Score ' + LL.p(d.pct) + '%'}"${iso === cur ? ' aria-current="date"' : ''} style="--v:${(L ? d.frac[L] * 100 : d.pct).toFixed(1)}%"><b>${i}</b><small>${L ? LL.pct0(d.frac[L]).replace(/^\D+/, '') : LL.p(d.pct)}</small></button>`
        : `<span class="no">${i}</span>`;
    }
    cal.innerHTML = `<div class="ch"><h2>${LL.fmt(m.k + '-01', 'm')} ${y}</h2><button class="cx" data-close aria-label="Close the calendar"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>${LL.months.length > 1 ? `<div class="cms">${LL.months.map((x, i) => `<button data-cm="${i}" aria-pressed="${i === cm}">${LL.fmt(x.k + '-01', 'm').slice(0, 3)}</button>`).join('')}</div>` : ''}<div class="cw" aria-hidden="true">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cg">${g}</div><p>${L ? `${LL.L[L].name}. Percent of each day open.` : 'Daily Lift Score for each open day, in percent.'}</p>`;
  };
  LL.openCal = () => {
    const i = LL.day().i;
    cm = Math.max(
      0,
      LL.months.findIndex((m) => i >= m.i0 && i < m.i1),
    );
    drawCal();
    cal.showModal();
    cal.querySelector('[aria-current]')?.focus();
  };
  cal.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (e.target === cal || t?.dataset.close != null) {
      cal.close();
      return;
    }
    if (!t) return;
    if (t.dataset.cm != null) {
      cm = +t.dataset.cm;
      drawCal();
      cal.querySelector(`[data-cm="${cm}"]`).focus();
    } else if (t.dataset.day) {
      cal.close();
      LL.go({ day: t.dataset.day });
    }
  });
  cal.addEventListener('keydown', (e) => {
    const b = document.activeElement,
      n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!n || !b.dataset?.day) return;
    e.preventDefault();
    const a = [...cal.querySelectorAll('.cg>*')];
    let i = a.indexOf(b) + n;
    while (a[i] && a[i].tagName !== 'BUTTON') i += Math.sign(n);
    if (a[i]) a[i].focus();
    else if (LL.months[cm + Math.sign(n)]) {
      cm += Math.sign(n);
      drawCal();
      const z = [...cal.querySelectorAll('.cg button')];
      (n > 0 ? z[0] : z.at(-1)).focus();
    }
  });
})();
