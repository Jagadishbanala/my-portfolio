/* Four cables start tangled through the name, then pull straight.
   Each frame: work out every cable's centre line, wrap a tube around it, draw it with WebGL.
   If WebGL is missing, the plain coloured lines in style.css show instead. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, canvas = $('#cables'), slider = $('#pull');
const gl = canvas.getContext('webgl', {alpha: true, antialias: true, premultipliedAlpha: true});

const COLORS = [[.94,.215,.12], [.12,.285,1], [1,.69,0], [1,.6,.78]];   // red, blue, amber, pink
const STEPS = Math.max(innerWidth, innerHeight) < 960 ? 190 : 240, SIDES = 12, N = COLORS.length;   // phones need fewer steps for the same smooth curve
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);

const VERT = `
precision highp float;
attribute vec3 pos; attribute vec3 nor; attribute float id;
uniform vec2 view; uniform float shadow; uniform vec2 drop;
varying vec3 n; varying vec3 p; varying float k;
void main(){
  p = pos; n = nor; k = id;
  vec2 q = pos.xy + drop * shadow;
  gl_Position = vec4(q.x / view.x * 2. - 1., 1. - q.y / view.y * 2., mix(-pos.z / 1500., .99, shadow), 1.);
}`;
const FRAG = `
precision highp float;
varying vec3 n; varying vec3 p; varying float k;
uniform float shadow; uniform float fade; uniform float dark; uniform float depth;
uniform vec2 drop; uniform vec3 cols[4]; uniform vec4 box; uniform sampler2D name;
void main(){
  vec2 uv = (p.xy + drop * shadow - box.xy) / box.zw;
  float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  float letter = texture2D(name, uv).a * inside;
  if (shadow > .5) { gl_FragColor = vec4(0., 0., 0., mix(.13, .5, dark) * fade * (1. - letter)); return; }
  vec3 N = normalize(n);
  vec3 base = k < .5 ? cols[0] : k < 1.5 ? cols[1] : k < 2.5 ? cols[2] : cols[3];
  vec3 L = normalize(vec3(-.45, -.75, .6));
  float d = .5 + .5 * dot(N, L);
  vec3 c = mix(base * base * .45, base, smoothstep(.12, .8, d));
  c += base * .12 * smoothstep(.75, 1., d);
  c += .75 * pow(max(dot(N, normalize(L + vec3(0., 0., 1.))), 0.), 70.);          // key light
  c += .16 * smoothstep(.55, .75, N.y) * smoothstep(.98, .8, N.y);                 // bounce from below
  c *= mix(.7, 1., smoothstep(-depth, depth * .3, p.z));
  float a = 1. - letter * smoothstep(2., -2., p.z);                                // hide behind the letters
  if (a < .02) discard;
  gl_FragColor = vec4(min(c, 1.) * a, a);
}`;

if (gl) start();

function start() {
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  const U = n => gl.getUniformLocation(prog, n);
  const u = Object.fromEntries(['view', 'shadow', 'fade', 'drop', 'dark', 'depth', 'box', 'name'].map(n => [n, U(n)]));
  gl.uniform3fv(U('cols'), COLORS.flat());

  const ring = SIDES + 1, F = 7, verts = new Float32Array(N * (STEPS + 1) * ring * F);
  const index = [];
  for (let i = 0; i < N; i++) for (let s = 0; s < STEPS; s++) for (let a = 0; a < SIDES; a++) {
    const v = (i * (STEPS + 1) + s) * ring + a;
    index.push(v, v + 1, v + ring, v + 1, v + ring + 1, v + ring);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
  [['pos', 3, 0], ['nor', 3, 12], ['id', 1, 24]].forEach(([n, size, off]) => {
    const l = gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, F * 4, off);
  });
  const tex = gl.createTexture();
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  /* Page positions, measured once per resize */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const night = matchMedia('(prefers-color-scheme: dark)');
  let W, H, dpr, m, dirty = false, live = false;
  const wake = () => { dirty = true; if (!live) { live = true; requestAnimationFrame(frame); } };
  function measure() {
    dpr = clamp(devicePixelRatio || 1, 1.5, 2);              // at least 1.5 keeps cable edges smooth
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const y = e => e.getBoundingClientRect().top + scrollY;
    const h1 = $('h1').getBoundingClientRect(), hero = $('.hero').getBoundingClientRect();
    m = {
      name: {x: h1.left, y: h1.top + scrollY, w: h1.width, h: h1.height},
      heroH: hero.height,
      lines: $$('.lines li').map(e => y(e) + 3),
      rules: $$('.facts li').map(e => y(e) + 3),
      foot: y($('.foot')), top: y($('.lines')),
    };
    drawName();
    root.classList.toggle('still', still.matches);
    wake();
  }

  /* A picture of the name, so cables can pass behind its letters */
  function drawName() {
    const c = document.createElement('canvas'), x = c.getContext('2d'), h1 = $('h1'), cs = getComputedStyle(h1);
    const pad = parseFloat(cs.fontSize) * .1;
    m.box = [m.name.x, m.name.y - pad, m.name.w, m.name.h + pad * 2];
    c.width = m.box[2] * dpr; c.height = m.box[3] * dpr;
    x.scale(dpr, dpr); x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const fm = x.measureText('H'), up = fm.fontBoundingBoxAscent, down = fm.fontBoundingBoxDescent;
    for (const span of h1.children) {
      const node = span.firstChild, r = document.createRange(), box = span.getBoundingClientRect();
      const base = box.top + scrollY + (box.height - up - down) / 2 + up - m.box[1];
      [...node.data].forEach((ch, i) => {
        r.setStart(node, i); r.setEnd(node, i + 1);
        x.fillText(ch.toUpperCase(), r.getBoundingClientRect().left - m.box[0], base);
      });
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  }

  /* One point on cable i, at u from 0 (left) to 1 (right) */
  const KNOT = [      // loops, direction, loop width, loop height, slow wave, start angles
    {n: 2, dir: 1, w: 1.05, h: .8, slow: 1.5, a: .5, b: 1.4, c: .4},
    {n: 3, dir: -1, w: .7, h: .55, slow: 1, a: 2.4, b: 3.4, c: 2.1},
    {n: 2, dir: -1, w: .9, h: .7, slow: 2, a: 3.9, b: .4, c: 3.6},
    {n: 3, dir: 1, w: .8, h: .75, slow: 1, a: 5.2, b: 5.6, c: 5.2},
  ];
  const pluck = COLORS.map(() => ({a: 0, x: .5, t: -9, armed: true}));
  const lean = {x: 0, y: 0, tx: 0, ty: 0};
  const TAU = Math.PI * 2;
  function point(i, u, st, out) {
    const k = KNOT[i], env = Math.pow(Math.sin(Math.PI * clamp(u)), .7), t = st.time * .16;
    const turn = TAU * k.n * u + k.a + t;
    const z = env * (st.rz * Math.sin(turn + k.c) + (i - 2) * st.r * 1.6);
    let x = W * (-.06 + 1.12 * u) + env * st.rx * k.w * Math.sin(turn);
    let y = st.cy + env * st.ry * (k.dir * k.h * Math.cos(turn) + .55 * Math.sin(TAU * k.slow * u + k.b - t * .7))
      + (i - 1.5) * st.ry * .3 * (1 - env);
    x += z * lean.x; y += z * lean.y;
    const s = st.s[i], p = st.p[i], X = W * (-.04 + 1.08 * u);
    x = mix(mix(x, X, s), X, p);
    y = mix(mix(y, st.lines[i], s), st.rules[i], p);
    const q = pluck[i], dt = st.now - q.t;
    if (q.a && dt < 2) {
      const f = X / W, tri = f < q.x ? f / q.x : (1 - f) / (1 - q.x);
      y += q.a * Math.sin(clamp(tri) * Math.PI / 2) * Math.exp(-3.4 * dt) * Math.cos(dt * 34) * p;
    }
    out[0] = x; out[1] = y; out[2] = mix(mix(z, 0, s) + 6 * s, 0, p) + i * .5;
  }

  let A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0];
  const COS = [], SIN = [];                                   // the tube's cross-section, worked out once
  for (let a = 0; a <= SIDES; a++) { COS.push(Math.cos(a / SIDES * TAU)); SIN.push(Math.sin(a / SIDES * TAU)); }
  function build(st) {
    let o = 0;
    for (let i = 0; i < N; i++) {
      const r = mix(mix(st.r, 5, st.s[i]), 3, st.p[i]);
      let nx = 0, ny = 0, nz = 1;
      point(i, -.5 / STEPS, st, C);
      for (let s = 0; s <= STEPS; s++) {
        const uu = s / STEPS, h = .5 / STEPS;
        [B, C] = [C, B];                                       // half a step behind was half a step ahead last time
        point(i, uu, st, A); point(i, uu + h, st, C);
        let tx = C[0] - B[0], ty = C[1] - B[1], tz = C[2] - B[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        const d = nx * tx + ny * ty + nz * tz;                 // carry the last ring's direction along
        nx -= d * tx; ny -= d * ty; nz -= d * tz;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
        for (let a = 0; a <= SIDES; a++) {
          const c = COS[a], g = SIN[a];
          const vx = nx * c + bx * g, vy = ny * c + by * g, vz = nz * c + bz * g;
          verts[o++] = A[0] + vx * r; verts[o++] = A[1] + vy * r; verts[o++] = A[2] + vz * r;
          verts[o++] = vx; verts[o++] = vy; verts[o++] = vz; verts[o++] = i;
        }
      }
    }
  }

  /* Slider, with one small hint on load */
  let pull = 0, want = 0, touched = false, hint = still.matches ? 9 : 0;
  slider.addEventListener('input', () => { touched = true; want = slider.value / 100; wake(); });

  let last = 0, time = 4, away = false;
  function frame(ms) {
    /* Scrolled past the cables: draw once more, then sleep until something calls wake() */
    live = false;
    const sy = scrollY, gone = Math.max(m.rules[N - 1], m.heroH) - sy < -60;
    if (gone && away || still.matches && !dirty) return;
    away = gone; live = true; requestAnimationFrame(frame);
    const now = ms / 1000, dt = Math.min(.05, now - last);
    if (!dirty && dt < .012) return;                           // 80 drawings a second are enough while nobody scrolls
    last = now;
    if (!still.matches) time += dt;
    if (!touched && hint < 2.6) {
      hint += dt;
      want = .3 * Math.pow(Math.sin(Math.PI * clamp((hint - .5) / 2.1)), 2);
      slider.value = want * 100;
    }
    pull = still.matches ? want : mix(pull, want, 1 - Math.exp(-dt * 9));
    lean.x = mix(lean.x, lean.tx, 1 - Math.exp(-dt * 4)); lean.y = mix(lean.y, lean.ty, 1 - Math.exp(-dt * 4));

    const phone = W < 700, tall = H > W, st = {
      now, time, cy: mix(m.top, m.foot, tall ? .41 : .37) - sy,
      rx: W * (phone ? .3 : .2), ry: (m.foot - m.top) * (tall ? .36 : .3), rz: phone ? 80 : 130,
      r: clamp(W * .0145, 10, 26),
      lines: m.lines.map(y => y - sy), rules: m.rules.map(y => y - sy),
      s: COLORS.map((_, i) => ease(clamp(pull * 1.45 - i * .15))),
      // tight once its rule nears the screen, and always by the time section 2 reaches the top
      p: m.rules.map((y, i) => still.matches ? 0 : ease(clamp(Math.max(
        (H * 1.36 - (y - sy)) / (H * .5),
        1 - (m.heroH - sy - H * .04 * (N - 1 - i)) / (H * .5))))),
    };
    st.p.forEach((p, i) => {                                   // snap when a cable goes tight
      const q = pluck[i];
      if (p > .985 && q.armed) { Object.assign(q, {a: 12, x: .5, t: now, armed: false}); }
      if (p < .8) q.armed = true;
    });
    root.style.setProperty('--clear', clamp((pull - .75) * 4).toFixed(2));

    build(st);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const theme = root.dataset.theme;
    gl.uniform2f(u.view, W, H);
    gl.uniform1f(u.dark, theme ? +(theme === 'dark') : +night.matches);
    gl.uniform1f(u.depth, st.rz);
    gl.uniform4f(u.box, m.box[0], m.box[1] - sy, m.box[2], m.box[3]);
    const lift = (1 - st.p[0]) * (1 - .8 * ease(pull));       // shadow closes up as the cables settle
    gl.uniform1f(u.fade, lift);
    gl.uniform2f(u.drop, st.r * .5 * lift, st.r * 1.1 * lift);
    for (const pass of st.p[0] < .6 ? [1, 0] : [0]) {
      gl.uniform1f(u.shadow, pass);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    }
    dirty = false;
  }

  /* The knot leans with the pointer; crossing a tight cable plucks it */
  let py = 0;
  addEventListener('pointermove', e => {
    if (still.matches) return;
    lean.tx = (e.clientX / W - .5) * .5; lean.ty = (e.clientY / H - .5) * .4;
    const y = e.clientY + scrollY;
    m.rules.forEach((r, i) => {
      if ((py - r) * (y - r) <= 0 && py !== y && !pluck[i].armed)
        Object.assign(pluck[i], {a: clamp(Math.abs(y - py) * 1.6, 8, 34), x: clamp(e.clientX / W, .1, .9), t: performance.now() / 1000});
    });
    py = y;
  }, {passive: true});
  addEventListener('scroll', wake, {passive: true});
  for (const q of [still, night]) q.addEventListener('change', () => measure());
  const themeWatch = new MutationObserver(wake);
  themeWatch.observe(root, {attributes: true, attributeFilter: ['data-theme']});

  root.classList.add('gl');
  measure();
  const sizeWatch = new ResizeObserver(measure);
  sizeWatch.observe(document.body); sizeWatch.observe(canvas);
  document.fonts.ready.then(measure);
}
}
