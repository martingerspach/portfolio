// Banc: the school frames the passage that was cited. It leaves the number, crosses to the page of the source, passes under
// the words, which take their ink behind it, and closes its ring around them; then it swims there for as long as the
// passage is read. Same matter as the other schools (banc-school.js), but the fish follow one line, one after the other:
// the ring always closes, and no one crosses the words. Two groups: one leaves while the other arrives.
import { createSchool, whenMono, P } from './banc-school.js?v=6';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const TAU = Math.PI * 2, CRUISE = 46, GONE = 0.34;      // px a second once in the ring ; s the former ring takes to go
const soft = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
const pow = (c, q) => Math.sign(c) * Math.pow(Math.abs(c), q);

export function mountSource(sec, canvas, { canSwim }) {
  let school = null, tried = false, raf = 0, last = 0, seen = false, W = 0, H = 0, each = 0;
  const groups = [null, null];              // a group: { t, path, a, lap, n, gone, spot }
  let now = 0;                              // the group around the passage
  function warm() {
    if (tried) return;
    tried = true;
    each = sec.clientWidth >= 1024 ? 46 : sec.clientWidth >= 601 ? 40 : 30;
    try { school = createSchool(canvas, { seed: 41, count: () => each * 2, size: () => 100 }); } catch (e) { console.warn('banc, sources', e); }
    if (!school) { canvas.remove(); return; }
    fit(); school.prepare();
    whenMono(() => { school.font(); if (!live()) draw(); });
    school.back = draw;
  }
  function fit() {
    W = sec.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    school.resize(W, H); school.st.foot = 1;
    for (const f of school.fish) { f.dim = 0; f.born = true; }
  }
  const live = () => school && seen && canSwim() && !document.hidden;
  const wake = () => { if (live() && !raf && groups[now]) { last = 0; raf = requestAnimationFrame(frame); } };
  function draw() { if (school) (function again(n) { if (!school.render() && n < 200) setTimeout(again, 30, n + 1); })(0); }

  // the line they follow: a calm curve from the number to the foot of the ring, then the ring itself, along the passage first
  function line({ ring: r, from }) {
    const pts = [], a0 = (128 / 180) * Math.PI, at = (a) => [r.cx + r.rx * pow(Math.cos(a), r.sq), r.cy + r.ry * pow(Math.sin(a), r.sq), Math.sin(a)];
    const e = at(a0), n = at(a0 - 0.02), l = Math.hypot(n[0] - e[0], n[1] - e[1]), tx = (n[0] - e[0]) / l, ty = (n[1] - e[1]) / l;
    const c = Math.hypot(e[0] - from[0], e[1] - from[1]) * 0.42;
    for (let i = 0; i < 40; i++) {
      const u = i / 40, v = 1 - u, b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u;
      pts.push([b0 * from[0] + b1 * (from[0] + c) + b2 * (e[0] - tx * c) + b3 * e[0], b0 * from[1] + b1 * from[1] + b2 * (e[1] - ty * c) + b3 * e[1], e[2] * soft(u)]);
    }
    const first = pts.length;
    for (let i = 0; i <= 160; i++) pts.push(at(a0 - (i / 160) * TAU));
    const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, d, a: d[first], lap: d[d.length - 1] - d[first] };
  }
  // a place on the line: how far, and in which lane. The near side of the ring, under the words, is wider than the far one
  function place(g, s, lane, out) {
    const { pts, d, a, lap } = g, x = s < a ? Math.max(0, s) : a + ((s - a) % lap);
    let lo = 0, hi = d.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (d[m] <= x) lo = m; else hi = m; }
    const u = (x - d[lo]) / (d[hi] - d[lo] || 1), p = pts[lo], q = pts[hi], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
    const deep = p[2] + (q[2] - p[2]) * u, open = 0.4 + 0.6 * soft((s - a + 200) / 400), w = lane * g.spot.ring.wide * open * (0.72 + 0.28 * deep);
    out[0] = p[0] + (q[0] - p[0]) * u + nx * w; out[1] = p[1] + (q[1] - p[1]) * u + ny * w; out[2] = g.spot.ring.rz * deep;
  }
  const A = [0, 0, 0], B = [0, 0, 0];
  function swim(g, k, dt) {
    const size = g.spot.ring.fish, V = P('cv', clamp(W * 0.8, 560, 1300)); let front = -1e4;
    g.t += dt; if (g.gone >= 0) g.gone += dt;
    for (let i = 0; i < each; i++) {
      const f = school.fish[k * each + i], u = g.t - i * P('late', 0.026) - g.spot.wait;
      if (u <= 0) { f.dim = 0; continue; }
      const share = (i + 0.5) / each + 0.012 * Math.sin((i / each) * TAU * 3), far = g.a + g.lap * (1 - share), t = u < 0.36 ? (u * u) / 0.72 : u - 0.18;
      const x = Math.min(1, t / ((far / V) * 1.9)), s = far * (1 - Math.pow(1 - x, 2.3)) + CRUISE * u + 7 * Math.sin(g.t * 0.43 + f.seed * 40);
      const speed = CRUISE + (x < 1 ? (V / 1.9) * 2.3 * Math.pow(1 - x, 1.3) : 0);
      const lane = ((i * 2) % 3) - 1 + 0.5 * (f.seed - 0.5) + 0.12 * Math.sin(g.t * 0.6 + f.seed * 57);
      place(g, s, lane, A); place(g, s + 3, lane, B);
      const hx = B[0] - A[0], hy = B[1] - A[1], hz = (B[2] - A[2]) * 0.6, l = Math.hypot(hx, hy, hz) || 1, ohx = f.hx, ohy = f.hy;
      f.x = A[0]; f.y = A[1]; f.z = A[2] + (f.seed - 0.5) * 50;
      f.hx = hx / l; f.hy = hy / l; f.hz = hz / l;
      const grow = Math.min(1, u / 0.3), turn = dt > 0 && u > 0.05 ? clamp(((ohx * f.hy - ohy * f.hx) / dt) * 0.12, -0.3, 0.3) : 0;
      f.L = size * (0.86 + 0.28 * f.seed) * (0.35 + 0.65 * grow * (2 - grow)) / (1 - f.z / 1250);
      f.bend += (turn - f.bend) * Math.min(1, dt * 7 || 1);
      f.bank = 1.5 * soft((s - g.a) / 200); f.roll = 0.2 * Math.sin(g.t * 0.55 + f.seed * 23); f.flash = 0;
      f.dim = Math.min(1, u / 0.12) * (g.gone < 0 ? 1 : 1 - soft(g.gone / GONE));
      f.phase += dt * TAU * (1.15 + 0.75 * Math.min(4.5, speed / f.L)); f.amp = 0.62 + 0.34 * Math.min(1.2, speed / f.L);
      if (s > g.a - 60) front = Math.max(front, s > g.a + g.lap * 0.3 ? 1e5 : f.x);
    }
    if (g.gone < 0) g.spot.ink(front);
  }
  function frame(t) {
    raf = 0;
    if (!live()) return;
    const dt = last ? Math.min(t - last, 40) / 1000 : 0; last = t;
    groups.forEach((g, k) => { if (!g) return; if (g.gone > GONE) { groups[k] = null; for (let i = 0; i < each; i++) school.fish[k * each + i].dim = 0; } else swim(g, k, dt); });
    if (dt) school.tune(dt);
    school.render();
    raf = requestAnimationFrame(frame);
  }
  // spot: { ring: { cx, cy, rx, ry, sq, rz, wide, fish }, from: the middle of the number, words: what stays free, ink(x): how far the
  // ink has come, wait }. still: the ring is there at once (a pause, less motion, another size of window). Returns false without a school
  function show(spot, { still = false } = {}) {
    if (!school || !W || !canvas.clientHeight) { spot.ink(1e5); return false; }      // no size: hidden by forced colours
    if (sec.clientWidth !== W || canvas.clientHeight !== H) fit();
    if (!still && !(canSwim() && school.prepare())) still = true;
    if (groups[now] && !still) { groups[now].gone = 0; now ^= 1; }
    if (still) { groups.fill(null); for (const f of school.fish) f.dim = 0; }
    groups[now] = { t: still ? 60 : 0, gone: -1, spot, ...line(spot) };
    school.st.rects = spot.words; school.st.shown = null;
    if (still) { swim(groups[now], now, 0); draw(); }
    wake();
    return true;
  }
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; wake(); }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  // paused, nothing stays half done: the ring is closed at once
  const pause = () => { if (canSwim()) wake(); else if (groups[now] && groups[now].t < 6) show(groups[now].spot, { still: true }); };
  return { warm, show, wake, pause };
}
