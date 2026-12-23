/* What I do: four cables, one per strength, plug into the service that is open.
   Each plug pulls out, travels to the new socket and pushes in. Nothing runs once they have settled. */
{
const desk = document.querySelector('.desk'), jobs = [...desk.querySelectorAll('details')];
const starts = [...desk.querySelectorAll('.strengths li')];
const still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width:860px)');
const NS = 'http://www.w3.org/2000/svg';
const make = (tag, cls, to) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); to.append(e); return e; };

const svg = document.createElementNS(NS, 'svg');
svg.setAttribute('class', 'leads'); svg.setAttribute('aria-hidden', 'true');
const cables = starts.map(() => {
  const g = make('g', '', svg);
  const c = {lines: ['shade', 'wire', 'shine'].map(k => make('path', k, g)), plug: make('g', '', g), x: 0, y: 0, vx: 0, vy: 0, sag: 0, vs: 0};
  c.tip = make('rect', 'tip', c.plug); c.grip = make('rect', 'grip', c.plug); c.glint = make('rect', '', c.plug);
  c.glint.setAttribute('fill', '#fff'); c.glint.setAttribute('fill-opacity', '.45');
  return c;
});
desk.append(svg);
desk.classList.add('wired');

/* One service always stays open, also in browsers that don't close the others by themselves */
jobs.forEach(d => {
  d.querySelector('summary').addEventListener('click', e => { if (d.open) e.preventDefault(); });
  d.addEventListener('toggle', () => { if (d.open) jobs.forEach(o => { if (o != d) o.open = false; }); wake(); });
});

/* Where every cable starts and which hole it goes to, measured from the page */
let from = [], labels = [], holes = [], W = 0, phone = false;
function measure() {
  const b = desk.getBoundingClientRect(), open = jobs.find(d => d.open) || jobs[0];
  W = b.width; phone = narrow.matches;
  from = starts.map(e => e.getBoundingClientRect().top - b.top + 3);
  labels = starts.map(e => e.firstElementChild.getBoundingClientRect().right - b.left + 14);
  holes = [...open.querySelectorAll('.port i')].map(e => { const r = e.getBoundingClientRect(); return {x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, r: r.width}; });
  if (phone) holes.reverse();                       // the top cable takes the outside of the bend, so they never cross
}

const PULL = 34;                                    // how far a plug backs out before it moves
const spring = (c, k, v, to, stiff, damp, dt) => { c[v] += ((to - c[k]) * stiff - c[v] * damp) * dt; c[k] += c[v] * dt; };
let live = false, last = 0, seen = false;

function step(dt) {
  let busy = false;
  cables.forEach((c, i) => {
    const h = holes[i], stiff = 150 - i * 16, damp = 17 - i;
    const along = phone ? 'x' : 'y', deep = phone ? 'y' : 'x';
    const off = Math.abs(h[along] - c[along]) > 7;                            // not in front of the hole yet
    const out = off || !seen ? PULL + i * 7 : 0;
    if (phone && Math.abs(h.y - c.y) > PULL + 60) spring(c, 'y', 'vy', h.y - out, 70 - i * 6, 14, dt);
    else spring(c, deep, 'v' + deep, h[deep] - out, out ? 120 : 330, out ? 18 : 26, dt);
    spring(c, along, 'v' + along, h[along], stiff, damp, dt);
    spring(c, 'sag', 'vs', phone ? 0 : c.vy * -.09, 60, 6, dt);               // the slack swings after the plug
    if (Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.vs) > 1 || Math.hypot(h.x - c.x, h.y - c.y) > .4) busy = true;
  });
  return busy;
}

function draw() {
  cables.forEach((c, i) => {
    const y0 = from[i], r = holes[i].r;
    const len = phone ? 20 : 34, thick = r + 6, tip = 12;                      // plug size follows the holes
    let d;
    if (phone) {
      const R = 26 + (3 - i) * 3, bottom = Math.max(c.y - tip - len + 6, y0 + 8);
      d = `M-20 ${y0}H${c.x - R}Q${c.x} ${y0} ${c.x} ${Math.min(y0 + R, bottom)}V${bottom}`;
    } else {
      const ex = c.x - tip - len + 6, clear = Math.min(labels[i], ex - 60), L = Math.max(60, ex - clear), droop = 10 + c.sag;   // straight below its label, then free
      d = `M-30 ${y0}H${clear}C${clear + L * .5} ${y0 + droop * .3} ${ex - L * .55} ${c.y + droop} ${ex} ${c.y}`;
    }
    c.lines.forEach(p => p.setAttribute('d', d));
    c.plug.setAttribute('transform', `translate(${c.x} ${c.y})${phone ? ' rotate(90)' : ''}`);
    const set = (e, x, y, w, h, rx) => { for (const [k, v] of Object.entries({x, y, width: w, height: h, rx})) e.setAttribute(k, v); };
    set(c.tip, -tip - 2, -r * .28, tip + 2, r * .56, 1.5);
    set(c.grip, -tip - len, -thick / 2, len, thick, 5);
    set(c.glint, -tip - len + 5, -thick / 2 + 2.5, len - 10, 2, 1);
  });
}

function frame(ms) {
  let dt = Math.min(.04, (ms - last) / 1000 || .016), busy = true;
  last = ms;
  measure();
  for (; dt > 0; dt -= .008) busy = step(Math.min(dt, .008));
  draw();
  live = busy || !seen;
  if (!seen && cables.every((c, i) => Math.abs(c.x - holes[i].x) < 120)) seen = true;
  if (live) requestAnimationFrame(frame);
}
function wake() {
  if (still.matches) { measure(); cables.forEach((c, i) => Object.assign(c, holes[i], {vx: 0, vy: 0, sag: 0})); draw(); return; }
  if (!live && started) { live = true; last = performance.now(); requestAnimationFrame(frame); }
}

/* The first plugging-in waits until the section is on screen */
let started = still.matches;
measure();
cables.forEach((c, i) => { c.x = phone ? holes[i].x : -80; c.y = phone ? from[i] + 60 : from[i]; });
draw();
if (still.matches) wake();
else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); started = true; wake(); } }, {rootMargin: '0px 0px -25%'}).observe(desk);
/* A new window width moves everything at once. A new height only means that another service opened, and then the plugs travel */
let was = W;
const settle = () => { measure(); if (!live && seen && W != was) cables.forEach((c, i) => { c.x = holes[i].x; c.y = holes[i].y; }); was = W; draw(); wake(); };
new ResizeObserver(settle).observe(desk);
document.fonts.ready.then(settle);
}
