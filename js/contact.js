/* Contact: the four cables from the first screen come back tangled, then pull straight under the four ways to reach me.
   Drawn on a plain 2D canvas: short pieces, sorted back to front, so the cables pass over and under each other. */
{
const box = document.querySelector('.contact'), canvas = box.querySelector('canvas'), x = canvas.getContext('2d');
const rows = [...box.querySelectorAll('li')], said = box.querySelector('[role=status]');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const COLORS = [[240, 55, 31], [31, 73, 255], [255, 176, 0], [255, 159, 201]];
const KNOT = [{n: 2, dir: 1, w: 1, h: .9, a: .4, b: 1.2}, {n: 3, dir: -1, w: .75, h: .7, a: 2.3, b: 3.3}, {n: 2, dir: -1, w: .95, h: .8, a: 3.8, b: .3}, {n: 3, dir: 1, w: .8, h: .85, a: 5.1, b: 5.5}];
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const rgb = (c, k) => `rgb(${c.map(v => Math.round(k > 1 ? mix(v, 255, k - 1) : v * k)).join()})`;
const TONE = COLORS.map(c => ({edge: rgb(c, .42), low: rgb(c, .74), base: rgb(c, 1), light: rgb(c, 1.55)}));

let W, H, lines, pull = 0, live = false, last = 0, time = 0, shown = false;
const pluck = COLORS.map(() => ({a: 0, x: .5, t: -9}));

function measure() {
  const b = box.getBoundingClientRect(), dpr = clamp(devicePixelRatio || 1, 1.5, 2);
  W = b.width; H = b.height;
  canvas.width = W * dpr; canvas.height = H * dpr;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.lineCap = 'butt'; x.lineJoin = 'round';
  lines = rows.map(r => r.getBoundingClientRect().bottom - b.top - 3);
  wake();
}

function draw(now) {
  const wide = W > 700, steps = wide ? 160 : 112, mid = (lines[0] + lines[3]) / 2, ry = (lines[3] - lines[0]) * .42, rx = W * (wide ? .19 : .3);
  const bits = [], RUN = 4;
  COLORS.forEach((_, i) => {
    const k = KNOT[i], s = ease(clamp(pull * 1.5 - i * .165)), r = mix(clamp(W * .013, 8, 19), 4.5, s), q = pluck[i], dt = now - q.t, P = [];
    for (let j = 0; j <= steps; j++) {
      const u = j / steps, env = Math.sin(Math.PI * u) ** .7, turn = TAU * k.n * u + k.a + time * .16, X = W * (-.04 + 1.08 * u);
      const tx = W * (-.06 + 1.12 * u) + env * rx * k.w * Math.sin(turn);
      const ty = mid + env * ry * (k.dir * k.h * Math.cos(turn) + .5 * Math.sin(TAU * 1.5 * u + k.b)) + (i - 1.5) * ry * .3 * (1 - env);
      let y = mix(ty, lines[i], s);
      if (q.a && dt < 2) { const f = X / W; y += q.a * Math.sin(clamp(f < q.x ? f / q.x : (1 - f) / (1 - q.x)) * Math.PI / 2) * Math.exp(-3.4 * dt) * Math.cos(dt * 34); }
      P.push({x: mix(tx, X, s), y, z: (env * Math.sin(turn + k.b) + (i - 1.5) * .3) * (1 - s) + i * .001});
    }
    P.forEach((p, j) => {                                      // how far the light moves off the middle at this point
      const a = P[Math.max(0, j - 1)], b = P[Math.min(steps, j + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
      p.ox = nx * -ny * r; p.oy = ny * -ny * r;
    });
    for (let j = 0; j < steps; j += RUN) bits.push({z: P[Math.min(steps, j + RUN / 2)].z, p: P.slice(j, j + RUN + 1), more: P.slice(Math.max(0, j - 1), j + RUN + 2), t: TONE[i], r});   // the lit part overlaps the next piece, so no seam shows
  });
  bits.sort((a, b) => a.z - b.z);
  x.clearRect(0, 0, W, H);
  const stroke = (p, color, width, k) => {
    x.strokeStyle = color; x.lineWidth = width; x.beginPath();
    p.forEach((q, j) => x[j ? 'lineTo' : 'moveTo'](q.x + q.ox * k, q.y + q.oy * k));
    x.stroke();
  };
  for (const {p, more, t, r} of bits) {
    stroke(p, t.edge, r * 2 + 1.5, 0);
    stroke(more, t.low, r * 1.78, .1);
    stroke(more, t.base, r * 1.3, .22);
    stroke(more, t.light, r * .3, .48);
  }
}

function frame(ms) {
  live = false;
  const now = ms / 1000, dt = Math.min(.05, now - last), b = box.getBoundingClientRect(), vh = innerHeight;
  last = now;
  const goal = still.matches ? 1 : clamp((vh * .95 - (b.top + lines[0])) / Math.max(40, Math.min(vh * .42, vh * .95 - lines[0], H - lines[0] - vh * .05 - 20)));
  pull = still.matches ? 1 : mix(pull, goal, 1 - Math.exp(-dt * 7));
  if (Math.abs(goal - pull) < .001) pull = goal;
  time += dt;
  draw(now);
  const swinging = pluck.some(q => q.a && now - q.t < 1.6);
  if (shown && (pull < 1 || goal < 1 || swinging) && !still.matches) { live = true; requestAnimationFrame(frame); }
}
function wake() { if (!live && (shown || still.matches)) { live = true; last = performance.now() / 1000; requestAnimationFrame(frame); } }

box.classList.add('drawn');
measure();
new ResizeObserver(measure).observe(box);
document.fonts.ready.then(measure);
new IntersectionObserver(e => { shown = e[0].isIntersecting; wake(); }, {rootMargin: '10%'}).observe(box);
addEventListener('scroll', wake, {passive: true});
still.addEventListener('change', measure);

/* Pointing at a line makes its cable twang */
rows.forEach((r, i) => r.addEventListener('pointerenter', e => {
  if (still.matches || pull < 1 || e.pointerType == 'touch') return;
  pluck[i] = {a: 13, x: clamp(e.clientX / W, .1, .9), t: performance.now() / 1000};
  wake();
}));

/* Copy email. If the browser refuses, the address gets selected so it can be copied by hand */
const button = box.querySelector('[data-copy]');
let back;
button.addEventListener('click', async () => {
  let ok = true;
  try { await navigator.clipboard.writeText(button.dataset.copy); }
  catch {
    getSelection().selectAllChildren(box.querySelector('.mail'));
    ok = document.execCommand('copy');
    if (ok) getSelection().removeAllRanges();
  }
  button.textContent = ok ? 'Copied' : 'Press Ctrl+C';
  said.textContent = ok ? 'Email address copied' : 'The email address is selected. Press Ctrl+C to copy it.';
  clearTimeout(back);
  back = setTimeout(() => { button.textContent = 'Copy email'; said.textContent = ''; }, 2400);
});
}
