/* The selected projects hang from cables, one cable per row.
   Every screen is a small weight on a spring: scrolling or brushing past it makes it bob and swing,
   and the cable is redrawn through its clips. Without this script the cards simply sit under a straight line. */
{
/* The full list is long, so phones start with one industry open. Wide screens show everything */
if (matchMedia('(max-width:860px)').matches) document.querySelectorAll('.all details:not(:first-of-type)').forEach(d => d.open = false);

const rack = document.querySelector('.rack'), hangs = [...rack.querySelectorAll('.hang')];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const GRIP = 22;                                   // the cable runs this far above a screen's top edge
const TILT = [-.007, .012, -.012, .006, .008, -.01, -.006, .012];   // resting angle of each screen

const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
svg.setAttribute('class', 'ropes'); svg.setAttribute('aria-hidden', 'true');
rack.prepend(svg);

const cards = hangs.map((el, i) => ({el, box: el.closest('.card'), rest: TILT[i % 8], y: 0, vy: 0, a: TILT[i % 8], va: 0, held: false}));
let rows = [], W = 0, sag = 0;

function measure() {
  W = rack.clientWidth; sag = W < 860 ? 34 : clamp(W * .05, 50, 92);
  rows = [];
  for (const c of cards) {
    c.top = c.box.offsetTop + c.el.offsetTop; c.mid = c.box.offsetLeft + c.el.offsetLeft + c.el.offsetWidth / 2;
    c.reach = c.el.offsetWidth * .38;              // clips sit at 12% and 88%, see .hang::before
    c.el.style.transformOrigin = `50% ${-GRIP}px`;
    const row = rows.at(-1);
    row && Math.abs(row[0].top - c.top) < 80 ? row.push(c) : rows.push([c]);
  }
  while (svg.childElementCount < rows.length) {
    const g = svg.appendChild(document.createElementNS(NS, 'g'));
    g.append(document.createElementNS(NS, 'path'), document.createElementNS(NS, 'path'));
  }
  while (svg.childElementCount > rows.length) svg.lastChild.remove();
  draw();
}

function draw() {
  rows.forEach((row, r) => {
    const base = Math.min(...row.map(c => c.top)) - GRIP, flip = r % 2;
    const pts = [[-30, base - sag * (flip ? .7 : 1.15)]], slack = [];
    for (const c of row) {
      c.el.style.transform = `translateY(${c.y.toFixed(2)}px) rotate(${c.a.toFixed(5)}rad)`;
      const dx = c.reach * Math.cos(c.a), dy = c.reach * Math.sin(c.a), y = c.top - GRIP + c.y;
      pts.push([c.mid - dx, y - dy], [c.mid + dx, y + dy]);
      slack.push(4, 7);
    }
    pts.push([W + 30, base - sag * (flip ? 1.15 : .7)]); slack.push(4);
    let d = `M${pts[0]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      d += `Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + slack[i - 1] * 2} ${x1} ${y1}`;
    }
    for (const p of svg.children[r].children) p.setAttribute('d', d);
  });
}

/* Motion: only runs while the section is on screen and something is still moving */
let running = false, last = 0, seenY = scrollY;
function wake() {
  if (running || still.matches) return;
  running = true; last = performance.now(); requestAnimationFrame(step);
}
function step(now) {
  const dt = Math.min(.034, (now - last) / 1000); last = now;
  const ds = clamp(scrollY - seenY, -120, 120); seenY = scrollY;
  let moving = Math.abs(ds) > 0;
  cards.forEach((c, i) => {
    if (c.held) return;
    c.vy += ds * 1.5; c.va += ds * .0009 * (i % 2 ? 1 : -1);
    for (let k = 0; k < 2; k++) {
      const h = dt / 2;
      c.vy += (-95 * c.y - 5 * c.vy) * h;            c.y = clamp(c.y + c.vy * h, -sag, 30);
      c.va += (-42 * (c.a - c.rest) - 1.9 * c.va) * h; c.a = clamp(c.a + c.va * h, -.06, .06);
    }
    if (Math.abs(c.y) + Math.abs(c.vy) * .1 + Math.abs(c.a - c.rest) * 300 + Math.abs(c.va) * 40 > .25) moving = true;
  });
  draw();
  if (moving) requestAnimationFrame(step); else running = false;
}

let near = false;
new IntersectionObserver(([e]) => { near = e.isIntersecting; seenY = scrollY; }).observe(rack);
addEventListener('scroll', () => { if (near) wake(); }, {passive: true});

/* A screen waits up near a taut cable, then drops onto it the first time it is seen */
const drop = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  drop.unobserve(e.target);
  const c = cards[hangs.indexOf(e.target)];
  c.held = false; c.va = c.rest > 0 ? .22 : -.22; wake();
}), {rootMargin: '0px 0px -12% 0px', threshold: .2});

cards.forEach(c => {
  c.box.addEventListener('pointermove', e => { c.va += clamp(e.movementX, -30, 30) * .0022; wake(); }, {passive: true});
  if (!still.matches) { c.held = true; drop.observe(c.el); }
});

measure();
if (!still.matches) { cards.forEach(c => { c.y = -sag * .8; }); draw(); }
new ResizeObserver(measure).observe(rack);
}
