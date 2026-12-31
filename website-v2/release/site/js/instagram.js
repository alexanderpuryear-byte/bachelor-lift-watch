/* The Instagram feed. Elfsight's script is not asked for until someone nears the section, and only once.
   If it is blocked, offline or slow, a plain link stands in its place. Nothing above it ever waits. */
(() => {
  const LL = window.LL,
    q = LL.$,
    SRC = 'https://elfsightcdn.com/platform.js',
    PATIENCE = 12000;
  const box = q('#feed'),
    app = box.querySelector('[class^="elfsight-app-"]'),
    say = (html) => {
      box.querySelector('.wait').innerHTML = html;
    };
  let asked = false,
    timer;
  const there = () => app.isConnected && app.offsetHeight > 120 && app.childElementCount > 0;
  const done = () => {
    if (!there()) return;
    clearTimeout(timer);
    look.disconnect();
    box.className = 'ready';
  };
  /* the widget draws itself behind a shadow root, so its size says more than its markup */
  const look = new ResizeObserver(done);
  /* the feed may still turn up after this. if it does, it takes its place back */
  const off = () => {
    if (box.className === 'ready') return;
    clearTimeout(timer);
    box.className = 'off';
    say(
      '<b>The feed didn’t load.</b><span>The posts are on Instagram either way.</span><a class="iglink" href="https://www.instagram.com/larrytheyeti3/" rel="noopener">See them there</a>',
    );
  };
  LL.loadFeed = () => {
    if (asked) return;
    asked = true;
    box.className = 'waiting';
    say('Getting the posts.');
    if (navigator.onLine === false) return off();
    look.observe(app);
    timer = setTimeout(off, PATIENCE);
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onerror = off;
    document.head.append(s);
  };
  addEventListener('online', () => {
    if (box.className === 'off' && !document.querySelector(`script[src="${SRC}"]`)) {
      asked = false;
      LL.loadFeed();
    }
  });
})();
