/* The portfolio's Contact page, the letter (contact.js uses it).
   Two pieces, both drawn in the page's own WebGL2 context:
   - Press(gl): the type. Each character becomes a small signed distance field, once; a letter is then a set of quads
     pressed one by one into the plate texture that lights the sheet (height, slopes, distance), at any size.
   - Fold(gl): the sheet folds like a locked letter (bottom, top, then the sides) over the desk, in perspective.
   Either returns null when the browser cannot draw it: the letter is then plain text in the same field. */
(function () {
  'use strict';

  const FAMILY = 'Onest, "Segoe UI", system-ui, sans-serif';
  const REF = 96;        // the size the characters are drawn at, px
  const SPREAD = 14;     // how far the distance field reaches, px at REF
  const ATLAS = 1536;

  function program(gl, vs, fs) {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    const p = gl.createProgram(), v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(v) || gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p)); gl.deleteProgram(p); return null; }
    const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); U[u.name] = gl.getUniformLocation(p, u.name); }
    return { p, U };
  }
  const texParams = (gl, min, mag) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  /* ---------- One character's distance field (Felzenszwalb, antialiased edge) ---------- */
  const INF = 1e20;
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  function dist(a, w, h, inside) {
    const g = new Float32Array(w * h);
    for (let i = 0; i < g.length; i++) g[i] = (inside ? a[i] < 0.5 : a[i] >= 0.5) ? 0 : INF;
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
    for (let i = 0; i < g.length; i++) g[i] = Math.max(0, g[i] + (inside ? a[i] - 0.5 : 0.5 - a[i]));
    return g;
  }
  function charField(ch, weight) {
    const m0 = document.createElement('canvas').getContext('2d');
    const font = `${weight} ${REF}px ${FAMILY}`;
    m0.font = font;
    const m = m0.measureText(ch);
    const l = Math.ceil(m.actualBoundingBoxLeft), r = Math.ceil(m.actualBoundingBoxRight);
    const up = Math.ceil(m.actualBoundingBoxAscent), dn = Math.ceil(m.actualBoundingBoxDescent);
    const w = Math.max(1, l + r) + 2 * SPREAD, h = Math.max(1, up + dn) + 2 * SPREAD;
    if (w > 512 || h > 512 || l + r <= 0 || up + dn <= 0) return null;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const x = cv.getContext('2d', { willReadFrequently: true });
    x.font = font; x.fillStyle = '#fff';
    x.fillText(ch, l + SPREAD, up + SPREAD);
    const px = x.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
    let tint = 0;
    for (let i = 0; i < a.length; i++) {
      a[i] = px[i * 4 + 3] / 255;
      if (a[i] > 0.5) tint = Math.max(tint, Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) - Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]));
    }
    // a colour emoji would press as a blank disc: its outline and its dark strokes are cut instead
    if (tint > 40) {
      const edge = dist(a, w, h, true);
      for (let i = 0; i < a.length; i++) {
        const l = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
        a[i] *= Math.max(Math.min(1, Math.max(0, 6.5 - edge[i])), Math.min(1, Math.max(0, (0.56 - l) * 5)));
      }
    }
    const di = dist(a, w, h, true), dO = dist(a, w, h, false), sd = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let i = 0; i < sd.length; i++) sd[i] = Math.min(SPREAD, Math.max(-SPREAD, di[i] - dO[i]));
    // one soft pass: shallow curves keep no one-texel stair
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      let s = 0, k = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const X = Math.min(w - 1, Math.max(0, xx + i)), Y = Math.min(h - 1, Math.max(0, yy + j)), q = (i ? 1 : 2) * (j ? 1 : 2);
        s += q * sd[Y * w + X]; k += q;
      }
      out[yy * w + xx] = s / k;
    }
    return { data: out, w, h, ox: l + SPREAD, oy: up + SPREAD };
  }

  /* ---------- The press: the characters struck into a plate texture ---------- */
  const VS_TYPE = `#version 300 es
layout(location = 0) in vec4 aBox;   // css px: x y w h
layout(location = 1) in vec4 aUv;
layout(location = 2) in vec2 aK;     // scale (css px per field px), press
uniform vec4 uRect;
uniform float uTx;
out vec2 vUv;
flat out vec2 vK;
flat out vec4 vB;
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vUv = aUv.xy + c * aUv.zw; vK = aK;
  // samples stay inside the character's own cell: the empty atlas around it reads as an edge
  vB = vec4(aUv.xy + 0.5 * uTx, aUv.xy + aUv.zw - 0.5 * uTx);
  // the plate's first row is the top of the sheet: no flip
  gl_Position = vec4((aBox.xy + c * aBox.zw - uRect.xy) / uRect.zw * 2.0 - 1.0, 0.0, 1.0);
}`;
  const FS_TYPE = `#version 300 es
precision highp float;
uniform sampler2D uA;
uniform float uD, uB;
uniform float uTx;
in vec2 vUv;
flat in vec2 vK;
flat in vec4 vB;
out vec4 o;
float S(vec2 uv) { return texture(uA, clamp(uv, vB.xy, vB.zw)).r * vK.x; }
float prof(float u) { u = clamp(u, 0.0, 1.0); float v = 1.0 - u; return 0.5 * u * u * u * (u * (6.0 * u - 15.0) + 10.0) + 0.5 * (1.0 - v * v * v); }
float H(float s) { float lip = (s + 0.75 * uB) / (0.75 * uB); return -uD * prof(s / uB + 0.5) + 0.04 * uD * exp(-lip * lip); }
void main() {
  float s = S(vUv);
  vec2 e = vec2(uTx, 0.0);
  float hx = H(S(vUv + e.xy)) - H(S(vUv - e.xy)), hy = H(S(vUv + e.yx)) - H(S(vUv - e.yx));
  // the height and its slopes add up where two characters' surrounds meet; the distance keeps the nearest (MAX).
  // A character being pressed grows its print from the middle of its strokes
  o = vec4(vK.y * H(s), vK.y * vec2(hx, hy) / (2.0 * vK.x), s - (1.0 - min(vK.y, 1.0)) * (2.0 * uB + 2.0));
}`;

  function Press(gl, weight) {
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
    const P = program(gl, VS_TYPE, FS_TYPE);
    if (!P) return null;
    const atlas = gl.createTexture(), plate = gl.createTexture(), fb = gl.createFramebuffer(), vao = gl.createVertexArray(), vbo = gl.createBuffer();
    let glyphs = new Map(), cx = 0, cy = 0, row = 0, pw = 0, ph = 0;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, atlas); texParams(gl, gl.LINEAR, gl.LINEAR);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, ATLAS, ATLAS);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([loc, n, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(loc, 1); });
    gl.bindVertexArray(null);

    function size(w, h) {
      if (w === pw && h === ph) return true;
      pw = w; ph = h;
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, plate); texParams(gl, gl.LINEAR, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, plate, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return ok;
    }
    function add(ch) {
      const f = charField(ch, weight);
      if (!f) { glyphs.set(ch, null); return null; }
      if (cx + f.w > ATLAS) { cx = 0; cy += row + 1; row = 0; }
      if (cy + f.h > ATLAS) return undefined;   // full
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, cx, cy, f.w, f.h, gl.RED, gl.FLOAT, f.data);
      const g = { u: cx / ATLAS, v: cy / ATLAS, uw: f.w / ATLAS, vh: f.h / ATLAS, w: f.w, h: f.h, ox: f.ox, oy: f.oy };
      cx += f.w + 1; row = Math.max(row, f.h);
      glyphs.set(ch, g);
      return g;
    }
    function glyph(ch) {
      if (glyphs.has(ch)) return glyphs.get(ch);
      let g = add(ch);
      if (g === undefined) { glyphs = new Map(); cx = cy = row = 0; g = add(ch) || null; return { reset: true, g }; }
      return g;
    }
    if (!size(4, 4)) return null;
    return {
      texture: plate,
      /* items: { ch, x, base, size, k }, css px on the page; rect: the plate's rectangle, css px; S: texels per css px */
      draw(items, rect, S, depth, bev) {
        for (let pass = 0; pass < 2; pass++) { let again = false; for (const it of items) { const g = glyph(it.ch); if (g && g.reset) { again = true; break; } } if (!again) break; }
        const data = new Float32Array(items.length * 10);
        let n = 0;
        for (const it of items) {
          const g = glyphs.get(it.ch);
          if (!g || it.k <= 0.002) continue;
          const k = it.size / REF;
          data.set([it.x - g.ox * k, it.base - g.oy * k, g.w * k, g.h * k, g.u, g.v, g.uw, g.vh, k, it.k], n * 10);
          n++;
        }
        if (!size(Math.max(1, Math.round(rect[2] * S)), Math.max(1, Math.round(rect[3] * S)))) return false;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.viewport(0, 0, pw, ph);
        gl.disable(gl.SCISSOR_TEST);
        gl.clearColor(0, 0, 0, -64);
        gl.clear(gl.COLOR_BUFFER_BIT);
        if (n) {
          gl.useProgram(P.p);
          gl.activeTexture(gl.TEXTURE3);
          gl.bindTexture(gl.TEXTURE_2D, atlas);
          gl.uniform1i(P.U.uA, 3);
          gl.uniform4f(P.U.uRect, rect[0], rect[1], rect[2], rect[3]);
          gl.uniform1f(P.U.uD, depth); gl.uniform1f(P.U.uB, bev); gl.uniform1f(P.U.uTx, 1 / ATLAS);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE);
          gl.blendEquationSeparate(gl.FUNC_ADD, gl.MAX);
          gl.bindVertexArray(vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
          gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 10), gl.DYNAMIC_DRAW);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
          gl.bindVertexArray(null);
          gl.disable(gl.BLEND);
          gl.blendEquation(gl.FUNC_ADD);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return true;
      },
      dispose() { gl.deleteTexture(atlas); gl.deleteTexture(plate); gl.deleteFramebuffer(fb); gl.deleteBuffer(vbo); gl.deleteVertexArray(vao); gl.deleteProgram(P.p); },
    };
  }

  /* ---------- The fold ---------- */
  const VS_FULL = `#version 300 es
out vec2 vUv;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const FS_COPY = `#version 300 es
precision highp float;
uniform sampler2D uT;
in vec2 vUv;
out vec4 o;
void main() { o = vec4(texture(uT, vUv).rgb, 1.0); }`;
  // the desk: the same light on the same room, a tone under the paper, with the packet's shadow
  const FS_DESK = `#version 300 es
precision highp float;
uniform sampler2D uT;
uniform vec2 uSize, uOff;
uniform vec4 uBox;       // the packet, css px
uniform float uSoft, uAmt, uTone;
in vec2 vUv;
out vec4 o;
float sst(float x, float r) { return smoothstep(-r, r, x); }
float rect(vec2 q, float r) { return (sst(q.x - uBox.x, r) - sst(q.x - uBox.z, r)) * (sst(q.y - uBox.y, r) - sst(q.y - uBox.w, r)); }
void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float far = rect(p - uOff, uSoft), near = rect(p - 0.15 * uOff, 5.0);
  vec3 c = textureLod(uT, vUv, 0.0).rgb * uTone;
  o = vec4(c * (1.0 - uAmt * far) * (1.0 - 0.5 * uAmt * near), 1.0);
}`;
  const VS_MESH = `#version 300 es
layout(location = 0) in vec2 aP;     // 0..1 on the sheet, y down
uniform vec2 uSize, uScreen, uC;     // the sheet, the screen (css px); the sheet's centre on the screen
uniform vec4 uTh, uRo;               // bottom, top, left, right: angles and bend radii
uniform float uS, uF;
out vec3 vP;
out vec2 vQ;                         // css px from the sheet's centre, at rest
// along a flap: the paper bends over a radius, then goes on straight (distance, height, angle there)
vec3 bend(float t, float th, float r) {
  float L = r * th;
  if (t <= 0.0 || th < 1e-4) return vec3(t, 0.0, 0.0);
  if (t < L) { float a = t / r; return vec3(r * sin(a), r * (1.0 - cos(a)), a); }
  return vec3(r * sin(th) + (t - L) * cos(th), r * (1.0 - cos(th)) + (t - L) * sin(th), th);
}
void main() {
  vec2 q = (aP - 0.5) * uSize, h = uSize / 6.0;
  vQ = q;
  vec3 P = vec3(q, 0.0);
  if (q.y > h.y) { vec3 b = bend(q.y - h.y, uTh.x, uRo.x); P.y = h.y + b.x; P.z = b.y; }
  else if (q.y < -h.y) { vec3 b = bend(-q.y - h.y, uTh.y, uRo.y); P.y = -h.y - b.x; P.z = b.y; }
  float z0 = P.z;
  if (q.x < -h.x) { vec3 b = bend(-q.x - h.x, uTh.z, uRo.z); P.x = -h.x - (b.x - z0 * sin(b.z)); P.z = b.y + z0 * cos(b.z); }
  else if (q.x > h.x) { vec3 b = bend(q.x - h.x, uTh.w, uRo.w); P.x = h.x + (b.x - z0 * sin(b.z)); P.z = b.y + z0 * cos(b.z); }
  vP = P;
  vec3 X = vec3(uC + P.xy * uS, P.z * uS);
  vec2 ndc = vec2(X.x, uScreen.y - X.y) / uScreen * 2.0 - 1.0;
  float w = (uF - X.z) / uF;
  gl_Position = vec4(ndc, -X.z / (2.0 * uF) * w, w);
}`;
  const FS_MESH = `#version 300 es
precision highp float;
uniform sampler2D uFront, uBack, uBlank;
uniform vec2 uSize;
uniform vec4 uTh, uRo;
uniform vec3 uL;        // toward the light
uniform float uSides;   // 1: the sides fold too
uniform float uGain;    // black cotton on a black desk: the packet a little lighter, to stand off it
in vec3 vP;
in vec2 vQ;
out vec4 o;
void main() {
  vec2 h = uSize / 6.0;
  vec3 n = -normalize(cross(dFdx(vP), dFdy(vP)));
  bool front = !gl_FrontFacing;
  // once the bottom and the top are closed, the written side is inside: nothing of it shows at the folds' edges
  if (front && min(uTh.x, uTh.y) > 2.95) discard;
  vec2 uv;
  if (front) uv = vQ / uSize + 0.5;
  else {
    // where this point lies once the letter is folded: the seal is printed there
    vec2 r = vQ;
    if (uSides > 0.5) { if (abs(r.x) > h.x) r.x = sign(r.x) * (2.0 * h.x + 3.14159 * (r.x < 0.0 ? uRo.z : uRo.w)) - r.x; else r.x = -r.x; }
    else if (abs(r.y) > h.y) r.y = sign(r.y) * (2.0 * h.y + 3.14159 * (r.y < 0.0 ? uRo.y : uRo.x)) - r.y;
    uv = r / uSize + 0.5;
  }
  vec2 tv = vec2(uv.x, 1.0 - uv.y);
  vec3 c;
  if (front) c = textureLod(uFront, tv, 0.0).rgb;
  else {
    // the blank side takes the room's light in one piece, whatever the flap; the seal is laid over it (what it adds
    // to or takes from the blank sheet, where it is printed)
    vec2 q = vec2(0.5 - vQ.x / uSize.x, 0.5 - vQ.y / uSize.y);
    c = textureLod(uBlank, q, 0.0).rgb;
    vec2 z = abs(uv - 0.5) * uSize;
    if (max(z.x, z.y) < 0.3 * max(h.x, h.y) * 2.0) c += textureLod(uBack, tv, 0.0).rgb - textureLod(uBlank, tv, 0.0).rgb;
  }
  // the light on the bent paper, against the same paper lying flat
  vec3 L = normalize(vec3(uL.xy * 0.75, 0.75));
  float sh = clamp(0.66 + 0.34 * max(dot(n, L), 0.0) / L.z, 0.64, 1.03);
  if (!front) sh *= 0.985;
  // the flaps' own shadow on what they are about to cover
  if (front) {
    vec4 e = max(-cos(uTh), 0.0) * vec4(2.0 * h.y, 2.0 * h.y, 2.0 * h.x, 2.0 * h.x) + sin(uTh) * 0.7 * vec4(h.y, h.y, h.x, h.x);
    vec4 d = vec4(h.y - vQ.y, vQ.y + h.y, vQ.x + h.x, h.x - vQ.x);
    vec4 k = smoothstep(vec4(0.15), vec4(1.3), uTh) * (1.0 - smoothstep(0.55 * e, 1.15 * e + 26.0, d)) * step(vec4(0.0), d);
    sh *= 1.0 - 0.26 * max(max(k.x, k.y), max(k.z, k.w) * uSides);
  }
  // the creases: a hair of shade and of light along each hinge, once it has been folded
  vec4 c4 = vec4(abs(vQ.y - h.y), abs(vQ.y + h.y), abs(vQ.x + h.x), abs(vQ.x - h.x));
  vec4 cr = smoothstep(vec4(0.2), vec4(2.0), uTh) * exp(-c4 * c4 / 3.0);
  sh *= 1.0 - 0.13 * max(max(cr.x, cr.y), max(cr.z, cr.w) * uSides);
  o = vec4(c * sh * uGain, 1.0);
}`;

  const N = 72;   // cells per side: the hinges (thirds) fall on grid lines
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const soft = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  function Fold(gl) {
    const A = program(gl, VS_FULL, FS_COPY), D = program(gl, VS_FULL, FS_DESK), M = program(gl, VS_MESH, FS_MESH);
    if (!A || !D || !M) return null;
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
    const pts = new Float32Array((N + 1) * (N + 1) * 2), idx = new Uint16Array(N * N * 6);
    for (let j = 0, i = 0; j <= N; j++) for (let k = 0; k <= N; k++) { pts[i++] = k / N; pts[i++] = j / N; }
    for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++) { const a = j * (N + 1) + k; idx.set([a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1], i); i += 6; }
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const mk = () => ({ tex: gl.createTexture(), fb: gl.createFramebuffer() });
    const T = { front: mk(), back: mk(), desk: mk(), flat: mk() };
    const ms = { fb: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() };
    let W = 0, H = 0;
    function size(w, h) {
      if (w === W && h === H) return;
      W = w; H = h;
      gl.activeTexture(gl.TEXTURE3);
      for (const t of Object.values(T)) {
        gl.bindTexture(gl.TEXTURE_2D, t.tex); texParams(gl, gl.LINEAR, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
      }
      const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
      gl.bindRenderbuffer(gl.RENDERBUFFER, ms.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
      gl.bindRenderbuffer(gl.RENDERBUFFER, ms.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ms.fb);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ms.c);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, ms.d);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
    return {
      size,
      target: (name) => T[name].fb,
      /* The fold's pose at k (0 flat and full size, 1 folded in its place). o: { W, H (css), sides, to: {x, y, s} } */
      pose(k, o) {
        const th = [io(seg(k, 0.06, 0.40)) * PI, io(seg(k, 0.25, 0.58)) * PI, 0, 0];
        if (o.sides) { th[2] = io(seg(k, 0.50, 0.78)) * PI; th[3] = io(seg(k, 0.64, 0.92)) * PI; }
        const back = soft(seg(k, 0, 0.26)), go = io(seg(k, 0.34, 0.95));
        const mid = o.sides ? 0.64 : 0.8;
        return {
          th, ro: [[26, 0.8], [26, 1.6], [30, 3.6], [30, 5.4]].map(([a, b], i) => mix(a, b, soft(seg(th[i] / PI, 0.35, 1)))),
          s: mix(mix(1, mid, back), o.to.s, go), x: mix(o.W / 2, o.to.x, go), y: mix(o.H / 2, o.to.y, go),
        };
      },
      draw(k, o) {
        const q = this.pose(k, o), m = o.H / 6, n = o.W / 6;
        const ext = (a, b) => b * (1 + 2 * Math.max(Math.cos(a), 0));
        const box = [q.x - q.s * ext(q.th[2], n), q.y - q.s * ext(q.th[1], m), q.x + q.s * ext(q.th[3], n), q.y + q.s * ext(q.th[0], m)];
        gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, ms.fb);
        gl.viewport(0, 0, W, H);
        gl.disable(gl.DEPTH_TEST);
        gl.useProgram(D.p);
        bind(3, T.desk.tex); gl.uniform1i(D.U.uT, 3);
        gl.uniform2f(D.U.uSize, o.W, o.H); gl.uniform4f(D.U.uBox, box[0], box[1], box[2], box[3]);
        const lift = 10 + 26 * Math.sin(PI * seg(k, 0.1, 0.95));
        gl.uniform2f(D.U.uOff, o.shadow[0] * lift, o.shadow[1] * lift);
        gl.uniform1f(D.U.uSoft, 10 + lift * 0.9); gl.uniform1f(D.U.uAmt, (o.dark ? 0.6 : 0.24) * soft(seg(k, 0, 0.1))); gl.uniform1f(D.U.uTone, mix(1, o.dark ? 0.62 : 0.955, soft(seg(k, 0, 0.2))));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(M.p);
        bind(3, T.front.tex); bind(4, T.back.tex); bind(5, T.desk.tex);
        gl.uniform1i(M.U.uFront, 3); gl.uniform1i(M.U.uBack, 4); gl.uniform1i(M.U.uBlank, 5);
        gl.uniform2f(M.U.uSize, o.W, o.H); gl.uniform2f(M.U.uScreen, o.W, o.H); gl.uniform2f(M.U.uC, q.x, q.y);
        gl.uniform4f(M.U.uTh, q.th[0], q.th[1], q.th[2], q.th[3]); gl.uniform4f(M.U.uRo, q.ro[0], q.ro[1], q.ro[2], q.ro[3]);
        gl.uniform1f(M.U.uS, q.s); gl.uniform1f(M.U.uF, 2.6 * Math.max(o.W, o.H));
        gl.uniform3f(M.U.uL, o.light[0], o.light[1], o.light[2]); gl.uniform1f(M.U.uSides, o.sides ? 1 : 0); gl.uniform1f(M.U.uGain, mix(1, o.dark ? 1.45 : 1, soft(seg(k, 0, 0.3))));
        gl.bindVertexArray(vao);
        gl.drawElements(gl.TRIANGLES, N * N * 6, gl.UNSIGNED_SHORT, 0);
        gl.bindVertexArray(null);
        gl.disable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.flat.fb);
        gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, W, H);
        gl.useProgram(A.p); bind(3, T.flat.tex); gl.uniform1i(A.U.uT, 3);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        for (const t of Object.values(T)) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
        gl.deleteFramebuffer(ms.fb); gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d);
        gl.deleteBuffer(vb); gl.deleteBuffer(ib); gl.deleteVertexArray(vao);
        [A, D, M].forEach((x) => gl.deleteProgram(x.p));
      },
    };
  }

  window.ContactLetter = { Press, Fold };
})();
