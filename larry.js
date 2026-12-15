/* Larry, Chief Chairlift Correspondent. An editorial aside, never a status indicator.
   When his strip scrolls into view he peeks over the snow line, looks around, climbs out,
   walks over, waves and says one line, then glances at his clipboard as if he has noted it.
   Then he stands still: no constant motion beside the charts. Point at him and he looks up.
   Tap him for another line. With reduced motion he simply stands there with his line.
   Art: assets/larry/. */
(() => {
'use strict';

// Evergreen lines in Larry's voice. None of them states live lift status.
const LINES = [
  "I'm told yetis are a myth. So is a short lift line on a powder day.",
  'I have one vest. It has eleven pockets. Ten of them are pencils.',
  "People ask if I'm the abominable snowman. I'm more of a mildly inconvenient snowman.",
  "Bigfoot got the documentary. I got a clipboard. We're both happy.",
  'I tried taking a day off. I spent it wondering what I missed.',
  'Someone asked if I get paid for this. I laughed. Then I wrote that down too.',
  'First chair is a lifestyle. Last chair is a philosophy. Counting chairs is apparently a condition.',
  'I tried blending in on the mountain. Turns out a yeti in a vest gets noticed.',
  "My goggles fog up. My numbers don't.",
  "I don't wait in lift lines. People see me and step aside. Professional courtesy.",
];
const TAPPED = "You've tapped me four times. I've started a column.";
const SPEED = 95; // px per second at full stride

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
let rest = 0, lean = null, x = 0, n = 0, busy = false, started = false, taps = 0, lastTap = 0;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const width = () => btn.getBoundingClientRect().width || 120;
const room = () => Math.max(0, stage.clientWidth - width());
const anim = (node, frames, opts) => node.animate ? node.animate(frames, opts).finished.catch(() => {}) : Promise.resolve();
const on = (cls, yes = true) => btn.classList.toggle(cls, yes);
async function act(cls, ms) { on(cls); await wait(ms); on(cls, false); }

function place(nx) { x = nx; pos.style.transform = 'translateX(' + Math.round(x) + 'px)'; }
function face(dir) { flip.style.transform = dir < 0 ? 'scaleX(-1)' : ''; }
const blink = () => act('blink', 140);
// A little squash when he lands or stops, like weight settling into his feet.
// The pom keeps going a beat after the rest of him has stopped.
const settle = () => { act('jig', 620); return anim(lean, [{ transform: 'scale(1.05, .93)' }, { transform: 'scale(.98, 1.03)' }, { transform: 'none' }],
  { duration: 320, easing: 'ease-out' }); };

// The speech bubble sits beside Larry, on whichever side has room.
function bubble(text) {
  line.textContent = text;
  say.hidden = false;
  const w = width(), W = stage.clientWidth, gap = 10;
  const spaceR = W - (x + w + gap), spaceL = x - gap;
  const right = spaceR >= Math.min(220, spaceL);
  say.style.maxWidth = Math.max(120, Math.min(300, right ? spaceR : spaceL)) + 'px';
  say.classList.toggle('left', !right);
  const left = right ? x + w + gap : Math.max(0, x - gap - say.offsetWidth);
  say.style.left = Math.round(left) + 'px';
}

// Turn, lean back a touch, then step off: speeds up, strolls, slows down, settles.
async function walk(to) {
  const from = x, dist = Math.abs(to - from);
  if (dist < 4) return;
  const dir = to < from ? -1 : 1;
  face(dir);
  await act('ready', 220);
  on('walk'); on('lean');
  await anim(pos, [{ transform: 'translateX(' + from + 'px)' }, { transform: 'translateX(' + to + 'px)' }],
    { duration: 1000 * dist / SPEED + 350, easing: 'cubic-bezier(.45,.05,.55,.95)' });
  place(to);
  on('walk', false); on('lean', false);
  await settle();
  if (dir < 0) { face(1); await wait(200); }
}

// Look at the reader, raise a brow, say the line. Then glance down at the clipboard,
// tap the pencil on his chin and look back up, as if he has just made a note of it.
// The fourth-tap line gets a squint instead of a raised brow.
async function speak(text, wary = false) {
  await blink();
  on('viewer'); on(wary ? 'squint' : 'curious');
  bubble(text);
  on('talk');
  await wait(Math.min(2400, 500 + text.length * 22));
  on('talk', false);
  await wait(250);
  on('viewer', false); on('note');
  await act('tap', 720);
  on('note', false); on('squint', false); on('viewer');
  await wait(200);
  await blink();
  // Ease back to his resting face without holding up the next tap.
  clearTimeout(rest);
  rest = setTimeout(() => { on('curious', false); rest = setTimeout(() => on('viewer', false), 1200); }, 500);
}

async function enter() {
  started = true;
  const W = stage.clientWidth, target = Math.min(room(), W * (W > 700 ? 0.3 : 0.06));
  if (still.matches) { place(target); pop.style.transform = ''; bubble(LINES[0]); return; }
  busy = true;
  place(0);
  // Peek: just the hat and glasses over the snow line.
  await anim(pop, [{ transform: 'translateY(105%)' }, { transform: 'translateY(62%)' }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
  await act('look', 1100);
  await blink();
  // Climb out: dip, hop, land.
  await anim(pop, [{ transform: 'translateY(62%)' }, { transform: 'translateY(70%)', offset: 0.25 }, { transform: 'translateY(-12%)', offset: 0.75 }, { transform: 'translateY(0)' }],
    { duration: 560, easing: 'ease-in-out', fill: 'forwards' });
  pop.getAnimations().forEach((a) => a.cancel());
  pop.style.transform = '';
  await settle();
  await wait(250);
  await walk(target);
  // Hello. A wave with the clipboard before the first line.
  await act('wave', 1400);
  await speak(LINES[0]);
  busy = false;
}

async function next() {
  if (!started) return;
  const now = Date.now();
  taps = now - lastTap < 1500 ? taps + 1 : 1;
  lastTap = now;
  if (busy) return;
  const text = taps >= 4 ? TAPPED : LINES[n = (n + 1) % LINES.length];
  if (taps >= 4) taps = 0;
  if (still.matches) { bubble(text); return; }
  busy = true;
  clearTimeout(rest); on('curious', false); on('viewer', false);
  say.hidden = true;
  // A startled little hop with both brows up, then off to a new spot.
  on('startle');
  setTimeout(() => on('startle', false), 520);
  await anim(pop, [{ transform: 'translateY(0)' }, { transform: 'translateY(-16%)', offset: 0.45 }, { transform: 'translateY(0)' }],
    { duration: 420, easing: 'ease-out' });
  await settle();
  // Stop only where one side has room for the bubble: near the left or near the right.
  const R = room(), W = stage.clientWidth, need = Math.min(270, W * 0.62) + 10;
  const lo = Math.max(0, Math.min(R, W - width() - need)), hi = Math.min(R, need);
  let to = x > R / 2 ? Math.random() * lo : hi + Math.random() * (R - hi);
  if (hi > R) to = Math.random() * lo;
  await walk(to);
  await speak(text, text === TAPPED);
  busy = false;
}

fetch('assets/larry/larry_classic_full_color_v1.svg')
  .then((r) => { if (!r.ok) throw new Error('larry ' + r.status); return r.text(); })
  .then((text) => {
    flip.innerHTML = '<span class="larry-lean">' + text + '</span>';
    lean = flip.firstElementChild;
    const art = flip.querySelector('svg');
    art.setAttribute('aria-hidden', 'true');
    art.setAttribute('focusable', 'false');
    art.querySelector('title')?.remove();
    stage.hidden = false;
    pop.style.transform = still.matches ? '' : 'translateY(105%)';
    btn.addEventListener('click', next);
    // Hover over him with a mouse and he looks up at you, eyebrow first. Nothing on a loop.
    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !started || busy || still.matches) return;
      clearTimeout(rest); on('viewer'); on('curious');
    });
    btn.addEventListener('pointerleave', () => {
      if (busy) return;
      clearTimeout(rest); rest = setTimeout(() => { on('curious', false); on('viewer', false); }, 400);
    });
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
