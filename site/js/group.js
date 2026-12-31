/* What the Facebook group said that day. Exact quotes, no names, loaded only when someone scrolls near them. */
(() => {
  const LL = window.LL,
    q = LL.$;
  let all = null,
    asked = false;
  const get = async () => {
    try {
      const r = await fetch('data/quotes.json?t=' + Math.floor(Date.now() / 3e5));
      if (!r.ok) throw new Error('answered ' + r.status);
      const j = await r.json();
      all = j && typeof j === 'object' ? j : {};
    } catch (e) {
      console.warn('The Lift Ledger: comments, ' + e.message);
      all ||= {};
    }
    q('#group')._d = null;
    if (LL.latest) LL.drawGroup(LL.day());
  };
  LL.loadGroup = () => {
    if (!asked) {
      asked = true;
      get();
    }
  };
  LL.refreshGroup = () => {
    if (asked) get();
  };
  /* no comments, or none loaded: the section is simply not there. it is color, not record */
  LL.drawGroup = (d) => {
    const box = q('#group'),
      Q = Array.isArray(all?.[d.date]) ? all[d.date].filter((x) => x && x.text) : [];
    box.hidden = !Q.length;
    box.parentNode.classList.toggle('said', !!Q.length);
    if (!Q.length || box._d === d.date) return;
    box._d = d.date;
    LL.txt(q('#h-said'), `Overheard on ${LL.fmt(d.date, 'md')}`);
    const one = (x) => {
      const b = document.createElement('blockquote'),
        p = document.createElement('p'),
        c = document.createElement('cite');
      p.textContent = x.text;
      c.textContent = x.time || '';
      b.append(p, c);
      return b;
    };
    /* the first one short enough to read in passing, a post before a reply, because a reply needs its thread. the rest wait behind one button, in the order they were made */
    const brief = Q.filter((x) => x.text.split(/\s+/).length <= 40);
    const lead = brief.find((x) => /^post/i.test(x.time || '')) || brief[0],
      rest = Q.filter((x) => x !== lead);
    q('#gone').replaceChildren(...(lead ? [one(lead)] : []));
    q('#gone').classList.toggle('long', !!lead && lead.text.length > 130);
    const more = q('#gmore');
    more.hidden = !rest.length;
    more.open = false;
    const n = rest.length;
    more.firstElementChild.textContent = lead ? `Larry wrote down ${n === 1 ? 'one' : n} more` : `Larry wrote down ${n === 1 ? 'one' : n}`;
    more.lastElementChild.replaceChildren(...rest.map(one));
  };
  /* the whole page of them needs the whole width */
  q('#gmore').addEventListener('toggle', (e) => q('#group').parentNode.classList.toggle('all', e.target.open));
})();
