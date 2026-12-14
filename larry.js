/* Larry, Chief Chairlift Correspondent. An editorial aside, never a status indicator.
   He pops up from behind the snow line when his strip scrolls into view, walks over, says one
   line and then stands still. No constant motion beside the charts. Tap him for another line.
   With reduced motion he simply stands there with his line. Art: assets/larry/. */
(() => {
'use strict';

// Evergreen lines from the Larry copy bank. None of them states live lift status.
const LINES = [
  "I live here. I have a pencil. We're off to a good start.",
  "I'm not complaining. I'm documenting. There's a difference.",
  'There are people who ski and never think about the denominator. I envy them.',
  'It was supposed to be a small spreadsheet.',
];
const SPEED = 110; // px per second while walking

const band = document.getElementById('larry');
const stage = document.getElementById('larry-stage');
if (!band || !stage || !window.fetch) return;
const pos = stage.querySelector('.larry-pos');
const btn = stage.querySelector('.larry');
const flip = stage.querySelector('.larry-flip');
const pop = stage.querySelector('.larry-pop');
const say = document.getElementById('larry-say');
const line = document.getElementById('larry-line');
const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let x = 0, n = 0, busy = false, started = false;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const width = () => btn.getBoundingClientRect().width || 120;
const room = () => Math.max(0, stage.clientWidth - width());
const anim = (node, frames, opts) => node.animate ? node.animate(frames, opts).finished.catch(() => {}) : Promise.resolve();

function place(nx) { x = nx; pos.style.transform = 'translateX(' + Math.round(x) + 'px)'; }
function face(dir) { flip.style.transform = dir < 0 ? 'scaleX(-1)' : ''; }

// The speech bubble sits beside Larry, on whichever side has room.
function bubble(text) {
  line.textContent = text;
  say.hidden = false;
  const w = width(), W = stage.clientWidth, gap = 10;
  const spaceR = W - (x + w + gap), spaceL = x - gap;
  const right = spaceR >= Math.min(220, spaceL);
  say.style.maxWidth = Math.max(120, Math.min(290, right ? spaceR : spaceL)) + 'px';
  say.classList.toggle('left', !right);
  const left = right ? x + w + gap : Math.max(0, x - gap - say.offsetWidth);
  say.style.left = Math.round(left) + 'px';
}

async function walk(to) {
  const from = x, dist = Math.abs(to - from);
  if (dist < 4) return;
  face(to < from ? -1 : 1);
  btn.classList.add('walk');
  await anim(pos, [{ transform: 'translateX(' + from + 'px)' }, { transform: 'translateX(' + to + 'px)' }],
    { duration: 1000 * dist / SPEED, easing: 'linear' });
  place(to);
  btn.classList.remove('walk');
  face(1);
}

async function act(cls, ms) { btn.classList.add(cls); await wait(ms); btn.classList.remove(cls); }

async function enter() {
  started = true;
  const W = stage.clientWidth, target = Math.min(room(), W * (W > 700 ? 0.3 : 0.06));
  if (still.matches) { place(target); pop.style.transform = ''; bubble(LINES[0]); return; }
  busy = true;
  place(0);
  await anim(pop, [{ transform: 'translateY(105%)' }, { transform: 'translateY(-14%)', offset: 0.7 }, { transform: 'translateY(0)' }],
    { duration: 700, easing: 'cubic-bezier(.2,.75,.3,1)' });
  pop.style.transform = '';
  await act('look', 900);
  await walk(target);
  btn.classList.add('curious');
  bubble(LINES[0]);
  await act('tap', 700);
  await wait(900);
  btn.classList.remove('curious');
  busy = false;
}

async function next() {
  if (!started || busy) return;
  n = (n + 1) % LINES.length;
  if (still.matches) { bubble(LINES[n]); return; }
  busy = true;
  say.hidden = true;
  await anim(pop, [{ transform: 'translateY(0)' }, { transform: 'translateY(-18%)' }, { transform: 'translateY(0)' }],
    { duration: 380, easing: 'ease-out' });
  // Walk somewhere new, at least a fifth of the strip away.
  const R = room();
  let to = Math.random() * R;
  if (Math.abs(to - x) < R / 5) to = x > R / 2 ? to / 3 : R - (R - to) / 3;
  await walk(to);
  btn.classList.add('curious');
  bubble(LINES[n]);
  await act('tap', 700);
  btn.classList.remove('curious');
  busy = false;
}

fetch('assets/larry/larry_classic_full_color_v1.svg')
  .then((r) => { if (!r.ok) throw new Error('larry ' + r.status); return r.text(); })
  .then((text) => {
    flip.innerHTML = text;
    const art = flip.querySelector('svg');
    art.setAttribute('aria-hidden', 'true');
    art.setAttribute('focusable', 'false');
    art.querySelector('title')?.remove();
    band.hidden = false;
    pop.style.transform = still.matches ? '' : 'translateY(105%)';
    btn.addEventListener('click', next);
    new ResizeObserver(() => { if (started && !busy) { place(Math.min(x, room())); if (!say.hidden) bubble(line.textContent); } }).observe(stage);
    // Wait for the data to draw, so the page has its real height before Larry looks for his spot.
    const watch = () => {
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { io.disconnect(); enter(); }
      }, { threshold: 0.6 });
      io.observe(stage);
    };
    if (document.getElementById('rows')?.childElementCount) watch();
    else document.addEventListener('ledger:drawn', watch, { once: true });
  })
  .catch(() => { /* No Larry today. The data doesn't need him. */ });
})();
