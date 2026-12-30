/* Weft · thread.js
   The thread that leaves the silk and runs through the page: the two strands of the mark, twisted, shaded in WebGL2 on
   narrow ribbons, so a frame costs next to nothing and the yarns stay round at one pixel per pixel.
   A route is a list of legs; the parts that pass under a card are simply not drawn. One number drives everything, P,
   the length pulled so far: every leg shows what the thread has reached, and because the twist belongs to the thread
   and not to the page, it slides along with it. P follows its goal on a critically damped spring, so a pull can be
   changed or stopped at any time and never bounces.
   A leg can also be sewn (only the stitches on this side of the cloth show) or run under the cloth (a lump that travels). */
(() => {
  'use strict';
  const STEP = 3;

  const VS = `#version 300 es
in vec2 aP; in vec2 aN; in float aS; in float aV;
uniform vec2 uSize; uniform vec2 uOff; uniform float uR; uniform vec2 uLeg;   // length, how far it hangs now
out float s; out float v; out vec2 n; out float y;
void main(){
  float e = aS / uLeg.x; vec2 p = aP - uOff + aN * aV * uR; p.y += uLeg.y * 4. * e * (1. - e); y = p.y;
  s = aS; v = aV * uR; n = aN; vec2 c = p / uSize * 2. - 1.; gl_Position = vec4(c.x, -c.y, 0., 1.);
}`;
  const FS = `#version 300 es
precision highp float;
in float s; in float v; in vec2 n; in float y;
uniform vec4 uDay;      // where it crosses the light cloth (px): comes in from, to, goes out from, to; its dyes are deeper there
uniform float uGot, uOwn, uK, uA, uW, uPx;
uniform vec3 uFray;     // px over which it comes out of the cloth, how far apart the yarns start, px over which it goes back in
uniform vec3 uSew;      // a running stitch: its pitch, what shows of it; 1 when the thread is under the cloth
uniform float uLen;
out vec4 o;
void main(){
  float day = uDay.w > 0. ? smoothstep(uDay.x, uDay.y, y) * (1. - smoothstep(uDay.z, uDay.w, y)) : 0.;
  vec3 SAGE = mix(vec3(.663, .776, .651), vec3(.36, .52, .4), day), APRI = mix(vec3(.925, .749, .604), vec3(.88, .57, .36), day);
  float end = clamp((uGot - s) / uPx + .5, 0., 1.);
  if (end <= 0.) discard;
  if (uSew.z > .5) {
    // under the cloth: a crest lit from above and its shade, only where the thread is passing
    float far = uOwn - s, k = exp(-far * far / 5200.) * smoothstep(0., 46., uGot - s) * smoothstep(0., 18., s) * smoothstep(0., 18., uLen - s);
    float up = exp(-(v + 2.) * (v + 2.) / 7.), dn = exp(-(v - 3.) * (v - 3.) / 9.);
    o = vec4(SAGE * .3 * up, .3 * up + .55 * dn * (1. - .3 * up)) * k; return;
  }
  float f = uFray.x > 0. ? 1. - smoothstep(0., uFray.x, s) : 0., r = uW * .5;
  if (uFray.z > 0.) f = max(f, smoothstep(uLen - uFray.z, uLen, s));
  float dive = 1.;
  if (uSew.x > 0.) { float m = mod(s, uSew.x); if (m > uSew.y) discard; float e = min(m, uSew.y - m); dive = smoothstep(-.6, 3.2, e); r *= .35 + .65 * dive; }
  float th = (uSew.x > 0. ? s : s - uOwn) * uK, sn = sin(th), cs = cos(th), amp = uA * (1. - f) * dive, off = sn * amp + f * f * uFray.y;
  float g = inversesqrt(1. + cs * cs * amp * amp * uK * uK);
  float up = cs > 0. ? 1. : -1.;                       // which yarn is on top here
  float dt = (v - up * off) * g, db = (v + up * off) * g, dep = abs(cs) * (1. - f);
  float lit = dot(n, vec2(-.35, -.94));                // light falls from above
  vec3 ct = up > 0. ? SAGE : APRI, cb = up > 0. ? APRI : SAGE;
  float xt = clamp(dt / r, -1., 1.), xb = clamp(db / r, -1., 1.);
  ct *= .7 + .4 * sqrt(1. - xt * xt) + .16 * xt * lit;
  cb *= (.7 + .4 * sqrt(1. - xb * xb) + .16 * xb * lit) * (1. - .3 * dep);
  float vs = v - dot(n, vec2(.5, 1.9));
  vec4 c = vec4(0., 0., 0., .38 * exp(-vs * vs / 9.5) * (1. - f));
  float kb = clamp((r - abs(db)) / uPx + .5, 0., 1.), kt = clamp((r - abs(dt)) / uPx + .5, 0., 1.);
  float gap = clamp((r + .95 - abs(dt)) / uPx + .5, 0., 1.) * dep * .8;
  c = vec4(cb, 1.) * kb + c * (1. - kb);
  c = vec4(vec3(.04, .055, .05), 1.) * gap + c * (1. - gap);
  c = vec4(ct, 1.) * kt + c * (1. - kt);
  o = c * end * (uFray.x > 0. ? smoothstep(0., uFray.x * .4, s) : 1.) * (uFray.z > 0. ? smoothstep(0., uFray.z * .4, uLen - s) : 1.);
}`;
  // the end is tied: a small knot, three turns of the same yarns
  const VK = `#version 300 es
in vec2 aQ; uniform vec2 uSize; uniform vec3 uAt; uniform float uZ; out vec2 q;
void main(){ q = aQ * 11.; vec2 p = q * uZ; float a = uAt.z; p = uAt.xy + vec2(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y); vec2 c = p / uSize * 2. - 1.; gl_Position = vec4(c.x, -c.y, 0., 1.); }`;
  const FK = `#version 300 es
precision highp float;
in vec2 q; uniform float uPx; uniform vec3 uAt; uniform float uZ; out vec4 o;
float seg(vec2 p, vec2 a, vec2 b, out float x){ vec2 d = b - a, e = p - a; float h = clamp(dot(e, d) / dot(d, d), 0., 1.); vec2 m = e - d * h; x = dot(m, normalize(vec2(d.y, -d.x))); return length(m); }
void main(){
  float px = uPx / uZ, a = uAt.z; vec2 L = vec2(cos(a) * -.35 + sin(a) * -.94, sin(a) * .35 + cos(a) * -.94);
  vec2 sq = q - vec2(cos(a) * .5 + sin(a) * 1.9, -sin(a) * .5 + cos(a) * 1.9);
  vec4 c = vec4(0., 0., 0., .5 * exp(-dot(sq, sq) / 34.));
  float body = clamp((4.9 - length(q * vec2(.86, 1.))) / px + .5, 0., 1.);
  c = vec4(vec3(.045, .06, .055), 1.) * body + c * (1. - body);
  for (int i = 0; i < 3; i++) {
    float x, m = float(i) - 1., h = i == 1 ? 3.7 : 2.7;
    float d = seg(q, vec2(m * 2.85 - 1.15, h), vec2(m * 2.85 + 1.15, -h), x), r = 1.3, k = clamp((r - d) / px + .5, 0., 1.);
    x = clamp(x / r, -1., 1.);
    vec3 y = (i == 1 ? vec3(.663, .776, .651) : vec3(.925, .749, .604)) * (.72 + .4 * sqrt(1. - x * x) + .14 * clamp(dot(q, L) / 4., -1., 1.));
    c = vec4(y, 1.) * k + c * (1. - k);
  }
  o = c;
}`;

  // a cubic, sampled at even steps of length
  function curve(a, b, c, d) {
    const n = Math.max(24, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(d[0] - c[0], d[1] - c[1])) / 3));
    const at = (t) => { const u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; return [A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]; };
    const pts = [at(0)];
    for (let i = 1; i <= n; i++) pts.push(at(i / n));
    return pts;
  }
  const line = (a, b) => curve(a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + (b[0] - a[0]) * 2 / 3, a[1] + (b[1] - a[1]) * 2 / 3], b);
  function resample(raw) {
    const s = [0];
    for (let i = 1; i < raw.length; i++) s.push(s[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const len = s[s.length - 1], n = Math.max(2, Math.ceil(len / STEP)), xy = new Float32Array((n + 1) * 4);
    for (let i = 0, k = 1; i <= n; i++) {
      const w = len * i / n;
      while (k < raw.length - 1 && s[k] < w) k++;
      const f = (w - s[k - 1]) / Math.max(1e-6, s[k] - s[k - 1]);
      xy[i * 4] = raw[k - 1][0] + (raw[k][0] - raw[k - 1][0]) * f; xy[i * 4 + 1] = raw[k - 1][1] + (raw[k][1] - raw[k - 1][1]) * f;
    }
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = xy[b * 4] - xy[a * 4], dy = xy[b * 4 + 1] - xy[a * 4 + 1], l = Math.hypot(dx, dy) || 1;
      xy[i * 4 + 2] = -dy / l; xy[i * 4 + 3] = dx / l;
    }
    return { xy, n, len };
  }

  class Thread {
    constructor(canvas) {
      this.c = canvas;
      const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false });
      if (!gl) throw new Error('no webgl2');
      this.legs = []; this.P = 0; this.V = 0; this.goal = 0; this.max = 900; this.cap = 80; this.w = 9;
      this.slack = 0; this.sv = 0; this.slackGoal = 0;
      this.waits = []; this.raf = 0; this.t = 0; this.held = false;
      this.build();
      // a context taken back by the system leaves a white sheet over the page: the story runs on without its thread, which
      // comes back where it is
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.style.visibility = 'hidden'; });
      canvas.addEventListener('webglcontextrestored', () => { canvas.style.visibility = ''; this.build(); this.bufs = null; gl.viewport(0, 0, canvas.width, canvas.height); this.mesh(); this.draw(); });
    }
    build() {
      const gl = this.gl;
      const make = (vs, fs, names) => {
        const p = gl.createProgram();
        [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); });
        names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
        gl.linkProgram(p);
        const o = { p };
        return () => {
          if (o.u) return o;
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
          o.u = {};
          for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; o.u[k] = gl.getUniformLocation(p, k); }
          return o;
        };
      };
      this.yarn = make(VS, FS, ['aP', 'aN', 'aS', 'aV']); this.tie = make(VK, FK, ['aQ']);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    // the canvas covers x0..x0 + w of the page only: the thread never leaves the panel's width
    size(x0, w, h) {
      const gl = this.gl, cap = this.limit || (this.limit = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)), d = Math.min(2, window.devicePixelRatio || 1, cap / h);
      this.x0 = x0;
      if (w === this.w_ && h === this.h_ && d === this.d) return;
      this.w_ = w; this.h_ = h; this.d = d;
      this.c.width = Math.round(w * d); this.c.height = Math.round(h * d);
      this.c.style.width = `${w}px`; this.c.style.height = `${h}px`;
      gl.viewport(0, 0, this.c.width, this.c.height);
    }
    /* legs: {id, pts (raw points), gap (length hidden before it), sag (px it hangs when slack), fray (px over which it
       comes out of the cloth), open (how far apart its yarns are there), back (px over which it goes back in),
       sew ([pitch, shown]), under (true: below the cloth), stop (tied at its end until it goes on)} */
    route(legs) {
      const where = this.legs.length ? this.locate(this.P) : null, goal = this.legs.length ? this.locate(this.goal) : null, waits = this.legs.length ? this.waits.map(([P]) => this.locate(P)) : [];
      let s = 0;
      this.legs = legs.map((l) => {
        const r = Object.assign({}, l, resample(l.pts));
        r.from = s + (l.gap || 0); r.to = s = r.from + r.len;
        return r;
      });
      this.mesh();
      if (where) { this.P = this.at(where[0], where[1]); this.goal = this.at(goal[0], goal[1]); waits.forEach((w, i) => { this.waits[i][0] = this.at(w[0], w[1]); }); }
      this.draw();
    }
    leg(id) { return this.legs.find((l) => l.id === id); }
    at(id, f = 1) { const l = this.leg(id) || this.legs[this.legs.length - 1]; return l ? l.from + (l.to - l.from) * f : 0; }
    // how much thread it takes to get down to this height of the canvas on a leg that only goes down
    down(id, y) {
      const l = this.leg(id); let i = 0;
      while (i < l.n && l.xy[i * 4 + 1] < y) i++;
      return l.from + l.len * i / l.n;
    }
    locate(P) {
      let k = this.legs[0];
      for (const l of this.legs) if (l.from <= P + .01) k = l;
      return [k.id, Math.max(0, Math.min(1, (P - k.from) / (k.to - k.from)))];
    }
    /* the goal can move ahead while the thread runs: it only slows down where it has to stop */
    pull(P, max = 900) {
      this.goal = P; this.max = max; if (this.w > 9) { this.w = 9; this.cap = 80; }
      if (this.still) { this.P = P; this.V = 0; this.draw(); return Promise.resolve(); }
      this.wake();
      return this.reach(P - 6);
    }
    reach(P) { return this.still || this.P >= P ? Promise.resolve() : new Promise((go) => { this.waits.push([P, go]); }); }
    skip(P) { if (P > this.P) { this.P = P; this.goal = Math.max(this.goal, P); this.draw(); } }
    // wound back in one go, however long it is
    back(P) { if (P < this.P) { this.V = 0; this.waits = []; this.w = 15; this.goal = P; this.max = this.cap = 1e4; this.wake(); } }
    loosen(v) { this.slackGoal = v; if (this.still) { this.slack = v; this.draw(); } else this.wake(); }
    set(P, slack = 0) { this.P = this.goal = P; this.V = 0; this.slack = this.slackGoal = slack; this.sv = 0; this.waits = []; this.draw(); }
    hold(v) { this.held = v; if (!v) this.wake(); }
    wake() { if (!this.raf && !this.held) { this.t = 0; this.raf = requestAnimationFrame((n) => this.frame(n)); } }
    frame(now) {
      this.raf = 0;
      if (this.held) return;
      const dt = this.t ? Math.min(.034, (now - this.t) / 1000) : 1 / 120; this.t = now;
      this.cap += (this.max - this.cap) * (1 - Math.exp(-dt / .14));       // the speed limit rises gently: no jerk at the start
      for (let i = 0; i < 2; i++) {      // two half steps: stiff enough to stay exact at 60 Hz
        const h = dt / 2, w = this.w;
        this.V += (w * w * (this.goal - this.P) - 2 * w * this.V) * h;
        this.V = Math.max(-this.cap, Math.min(this.cap, this.V));
        this.P += this.V * h;
        const k = 6.4;
        this.sv += (k * k * (this.slackGoal - this.slack) - 2 * k * this.sv) * h; this.slack += this.sv * h;
      }
      this.waits = this.waits.filter(([P, go]) => { if (this.P >= P) { go(); return false; } return true; });
      const rest = Math.abs(this.goal - this.P) < .15 && Math.abs(this.V) < 2 && Math.abs(this.slackGoal - this.slack) < .002 && Math.abs(this.sv) < .01;
      if (rest) { this.P = this.goal; this.V = 0; this.slack = this.slackGoal; this.sv = 0; this.cap = 80; }
      this.draw();
      if (!rest) this.raf = requestAnimationFrame((n) => this.frame(n));
    }
    mesh() {
      const gl = this.gl;
      (this.bufs || []).forEach(([v, b]) => { gl.deleteVertexArray(v); gl.deleteBuffer(b); });
      this.bufs = this.legs.map((l) => {
        const d = new Float32Array((l.n + 1) * 12);
        for (let i = 0; i <= l.n; i++) for (let k = 0; k < 2; k++) d.set([l.xy[i * 4], l.xy[i * 4 + 1], l.xy[i * 4 + 2], l.xy[i * 4 + 3], l.len * i / l.n, k ? 1 : -1], (i * 2 + k) * 6);
        const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
        [[2, 0], [2, 8], [1, 16], [1, 20]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 24, o); });
        l.vao = v;
        return [v, b];
      });
    }
    draw() {
      const { gl, d } = this;
      if (!d || !this.legs.length || gl.isContextLost()) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      const taut = 1 - this.slack, { p, u } = this.yarn(), ends = [];
      gl.useProgram(p);
      gl.uniform2f(u.uSize, this.w_, this.h_); gl.uniform2f(u.uOff, this.x0, 0); gl.uniform1f(u.uPx, 1 / d); gl.uniform4fv(u.uDay, this.day || [0, 0, 0, 0]);
      for (const l of this.legs) {
        const own = this.P - l.from, got = Math.min(l.len, own);
        if (got <= .5 || (l.under && own > l.len + 320)) continue;
        gl.uniform1f(u.uGot, got); gl.uniform1f(u.uOwn, own);
        gl.uniform1f(u.uK, Math.PI * 2 / (l.sew ? l.sew[0] / 2 : 19 * (1 + .1 * taut)));      // tight, the turns stretch and close up
        gl.uniform1f(u.uA, (l.sew ? 1.5 : 2.45) * (1 - .22 * taut)); gl.uniform1f(u.uW, 2.2);
        gl.uniform1f(u.uR, (l.open || 1) + 8); gl.uniform3f(u.uFray, l.fray || 0, l.open || 0, l.back || 0);
        gl.uniform3f(u.uSew, l.sew ? l.sew[0] : 0, l.sew ? l.sew[1] : 0, l.under ? 1 : 0); gl.uniform1f(u.uLen, l.len);
        gl.uniform2f(u.uLeg, l.len, (l.sag || 0) * this.slack);
        gl.bindVertexArray(l.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (l.n + 1) * 2);
        if (!l.sew && !l.under && (got < l.len - (l.back || 0) * .6 || (l.stop && this.P <= l.to + .3))) ends.push([l, got]);
      }
      if (!ends.length) return;
      const t = this.tie();
      gl.useProgram(t.p); gl.bindVertexArray(this.quad); gl.uniform2f(t.u.uSize, this.w_, this.h_); gl.uniform1f(t.u.uPx, 1 / d);
      for (const [l, got] of ends) {
        const at = got / l.len * l.n, j = Math.min(l.n - 1, Math.floor(at)), f = at - j, o = j * 4, e = got / l.len, a = l.xy;
        const hang = (l.sag || 0) * this.slack;
        gl.uniform3f(t.u.uAt, a[o] + (a[o + 4] - a[o]) * f - this.x0, a[o + 1] + (a[o + 5] - a[o + 1]) * f + hang * 4 * e * (1 - e), Math.atan2(a[o + 5] - a[o + 1], a[o + 4] - a[o]));
        gl.uniform1f(t.u.uZ, 1.08 * (l.fray ? Math.min(1, got / 60) : 1));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
  }
  window.Thread = { Thread, curve, line };
})();
