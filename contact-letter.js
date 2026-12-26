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

  // one program per context, kept from one visit to the next (contact.js keeps its context); started ahead of time
  // (warm), the browser compiles it in the background
  const kept = new WeakMap();
  function start(gl, vs, fs) {
    let m = kept.get(gl);
    if (!m) kept.set(gl, m = new Map());
    let x = m.get(vs + fs);
    if (!x) {
      const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
      x = { p: gl.createProgram(), v: sh(gl.VERTEX_SHADER, vs), f: sh(gl.FRAGMENT_SHADER, fs), U: null };
      gl.attachShader(x.p, x.v); gl.attachShader(x.p, x.f); gl.linkProgram(x.p);
      m.set(vs + fs, x);
    }
    return x;
  }
  function program(gl, vs, fs) {
    const x = start(gl, vs, fs), p = x.p;
    if (x.U) return x;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(x.v) || gl.getShaderInfoLog(x.f) || gl.getProgramInfoLog(p)); return null; }
    const U = x.U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); U[u.name] = gl.getUniformLocation(p, u.name); }
    return x;
  }
  const texParams = (gl, min, mag) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  /* ---------- One character's distance field (Felzenszwalb; the edge's texels start from their coverage) ---------- */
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
    for (let i = 0; i < g.length; i++) { const c = inside ? 1 - a[i] : a[i]; g[i] = c >= 1 ? 0 : c <= 0 ? INF : Math.max(0, 0.5 - c) ** 2; }
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
    return g;
  }
  const fields = new Map();   // the characters already drawn, kept from one visit to the next
  function charField(ch, weight) {
    const key = weight + ch;
    if (!fields.has(key)) fields.set(key, drawField(ch, weight));
    return fields.get(key);
  }
  function drawField(ch, weight) {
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
    let glyphs = new Map(), cx = 0, cy = 0, row = 0, pw = 0, ph = 0, ok = false;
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
      ok = ok || gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;   // asked once: the page waits for the answer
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
      dispose() { gl.deleteTexture(atlas); gl.deleteTexture(plate); gl.deleteFramebuffer(fb); gl.deleteBuffer(vbo); gl.deleteVertexArray(vao); },
    };
  }

  /* ---------- The fold ----------
     The sheet's two sides are drawn twice, out of the sun and wholly in it; the window's patch is then laid on the
     paper where it stands: it slides over the flaps as they rise, and the packet lies in the same light as the desk.
     The paper is paper: a flap leaves the desk by its edge, one corner ahead, bends as it comes over, lands a little
     open, and lies flat only once a thumb has marked its crease. Its shadow is cast (a map drawn from the light), the
     light comes through it, the ink shows in that light. The sheet keeps its deckle, the uneven edge of the mould. */
  const VS_FULL = `#version 300 es
out vec2 vUv;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const FS_COPY = `#version 300 es
precision highp float;
uniform sampler2D uT;
in vec2 vUv;
out vec4 o;
void main() { o = vec4(texture(uT, vUv).rgb, 1.0); }`;
  const LIGHT = `
uniform vec4 uGW, uGB, uGP;     // the window, as the sheet's own shader has it
uniform float uGX, uGPen, uOpen;
uniform sampler2D uSM;          // the shadow map: how high the paper stands along each ray of the light
uniform vec4 uSMb;              // its area of the desk, css px: x0 y0 w h
uniform vec2 uK;                // the light's slant: css px aside for one of height
uniform float uZ;               // the map's ceiling
float sst(float x, float r) { return smoothstep(-r, r, x); }
float band(float x, float w, float r) { return sst(x + w, r) - sst(x - w, r); }
// the window's patch at a point of the room: p on the desk (css px), z above it
float patchAt(vec2 p, float z) {
  float d = (p.y - uGP.x) / uGP.y;
  if (d <= 0.0) return 0.0;
  float u = (p.x - uGX) / uGP.y + d * uGP.z, v = d * uGP.w + z / uGP.y, r = d * uGPen + 0.003;
  vec2 wu = vec2(mix(uGB.x, uGW.x, uOpen), mix(uGB.x, uGW.y, uOpen));
  float m = band(u - 0.5 * (wu.x + wu.y), 0.5 * (wu.y - wu.x), r) * band(v - 0.5 * (uGW.z + uGW.w), 0.5 * (uGW.w - uGW.z), r);
  return m * (1.0 - band(u - uGB.x, uGB.y, r)) * (1.0 - band(v - uGB.z, uGB.w, r)) * smoothstep(0.0, 0.3, uOpen);
}
vec3 dec(vec3 c) { c = max(c, 0.0); return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 enc(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float high(vec2 q) { vec2 uv = (q - uSMb.xy) / uSMb.zw; return (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? 0.0 : (1.0 - textureLod(uSM, uv, 0.0).r) * uZ; }
vec2 vogel(int i, float n, float phi) { float r = sqrt((float(i) + 0.5) / n), t = float(i) * 2.39996323 + phi; return r * vec2(cos(t), sin(t)); }
// what stands between a point and the light: x the light's own shadow, wider as what casts it is higher; y the room's,
// broad and soft. g: the height the surface itself gains across the map (it must not shade itself)
vec2 shade(vec3 X, vec2 g) {
  vec2 q = X.xy - uK * X.z;
  float phi = 6.2831853 * noise(gl_FragCoord.xy), zb = 0.0, nb = 0.0, far = 0.0;
  for (int i = 0; i < 10; i++) {
    vec2 o = vogel(i, 10.0, phi) * 30.0;
    float z = high(q + o) - X.z - dot(g, o);
    if (z > 2.0) { zb += z; nb += 1.0; }
    far += smoothstep(3.0, 60.0, high(q + o * 2.2) - X.z - dot(g, o) * 2.2);
  }
  if (nb < 0.5) return vec2(0.0, 0.1 * far);
  float w = clamp(0.13 * zb / nb, 3.2, 64.0), h = 0.0;
  for (int i = 0; i < 16; i++) { vec2 o = vogel(i, 16.0, phi) * w; h += smoothstep(0.5, 1.8, high(q + o) - X.z - dot(g, o)); }
  return vec2(h / 16.0, 0.1 * far);
}
`;
  // the desk: the same light on the same room, a tone under the paper
  const FS_DESK = `#version 300 es
precision highp float;
uniform sampler2D uT0, uT1;
uniform vec2 uSize;
uniform float uAmt, uTone, uLamp;
in vec2 vUv;
out vec4 o;
${LIGHT}
void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 k = shade(vec3(p, 0.0), vec2(0.0)) * uAmt;
  vec3 c0 = dec(textureLod(uT0, vUv, 0.0).rgb), c1 = dec(textureLod(uT1, vUv, 0.0).rgb);
  // the light's shadow takes the sun's patch away, or the lamp's light; the room's own is broad
  vec3 c = c0 * (1.0 - mix(vec3(0.07), vec3(0.38, 0.36, 0.31), uLamp) * k.x) * (1.0 - 0.3 * k.y) + (c1 - c0) * patchAt(p, 0.0) * (1.0 - 0.92 * k.x);
  o = vec4(enc(c) * uTone + (noise(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`;
  const POSE = `
layout(location = 0) in vec2 aP;     // css px from the sheet's centre, at rest, y down
uniform vec2 uC;                     // the sheet's centre on the screen, css px
uniform vec4 uTh, uRo, uHg, uOff, uLd;   // bottom, top, left, right: angle, bend radius, hinge, how far out the bend still is, the corner's lead
uniform vec4 uLift;                  // height, tilt x and y (slopes), rotation
uniform vec2 uHalf;
uniform float uS;
// along a flap: the paper bends over a radius, then goes on straight (distance, height, angle there)
vec3 bend(float t, float th, float r) {
  float L = r * th;
  if (t <= 0.0 || th < 1e-4) return vec3(t, 0.0, 0.0);
  if (t < L) { float a = t / r; return vec3(r * sin(a), r * (1.0 - cos(a)), a); }
  return vec3(r * sin(th) + (t - L) * cos(th), r * (1.0 - cos(th)) + (t - L) * sin(th), th);
}
float lead(float th, float ld, float x) { return clamp(th + ld * x, 0.0, 3.14159265); }
vec3 fold(vec2 q) {
  vec3 P = vec3(q, 0.0);
  float e;
  if (q.y > uHg.x) { e = uHg.x + uOff.x; vec3 b = bend(q.y - e, lead(uTh.x, uLd.x, q.x / uHalf.x), uRo.x); P.y = e + b.x; P.z = b.y; }
  else if (q.y < -uHg.y) { e = uHg.y + uOff.y; vec3 b = bend(-q.y - e, lead(uTh.y, uLd.y, q.x / uHalf.x), uRo.y); P.y = -e - b.x; P.z = b.y; }
  float z0 = P.z, y = P.y / uHalf.y;
  if (q.x < -uHg.z) { e = uHg.z + uOff.z; vec3 b = bend(-q.x - e, lead(uTh.z, uLd.z, 3.0 * y), uRo.z); P.x = -e - (b.x - z0 * sin(b.z)); P.z = b.y + z0 * cos(b.z); }
  else if (q.x > uHg.w) { e = uHg.w + uOff.w; vec3 b = bend(q.x - e, lead(uTh.w, uLd.w, 3.0 * y), uRo.w); P.x = e + (b.x - z0 * sin(b.z)); P.z = b.y + z0 * cos(b.z); }
  vec2 r = vec2(P.x * cos(uLift.w) - P.y * sin(uLift.w), P.x * sin(uLift.w) + P.y * cos(uLift.w)) * uS;
  return vec3(uC + r, P.z * uS + uLift.x + dot(uLift.yz, r));
}`;
  // seen from the light, the paper sheared onto the desk: the map keeps the highest
  const VS_SHADOW = `#version 300 es
${POSE}
uniform vec4 uSMb;
uniform vec2 uK;
uniform float uZ;
void main() {
  vec3 X = fold(clamp(aP, 3.0 - uHalf, uHalf - 3.0));   // within the deckle, or it would show as a dark fringe
  vec2 q = (X.xy - uK * X.z - uSMb.xy) / uSMb.zw;
  gl_Position = vec4(q * 2.0 - 1.0, 1.0 - 2.0 * clamp(X.z / uZ, 0.0, 1.0), 1.0);
}`;
  const FS_SHADOW = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(1.0); }`;
  const VS_MESH = `#version 300 es
${POSE}
uniform vec2 uScreen;                // the screen (css px)
uniform float uF;
out vec3 vX;                         // in the room: css px on the desk, and above it
out vec3 vN;
out vec2 vQ;
void main() {
  vQ = aP;
  vX = fold(aP);
  vN = normalize(cross(fold(aP + vec2(0.4, 0.0)) - fold(aP - vec2(0.4, 0.0)), fold(aP + vec2(0.0, 0.4)) - fold(aP - vec2(0.0, 0.4))));
  vec2 ndc = vec2(vX.x, uScreen.y - vX.y) / uScreen * 2.0 - 1.0;
  float w = (uF - vX.z) / uF;
  gl_Position = vec4(ndc, -vX.z / (2.0 * uF) * w, w);
}`;
  const FS_MESH = `#version 300 es
precision highp float;
uniform sampler2D uFront0, uFront1, uBack0, uBack1, uBlank0, uBlank1;   // each side out of the sun (0) and in it (1)
uniform vec2 uSize;
uniform vec4 uTh, uRo, uHg, uCr;   // uCr: how far the thumb has gone along each crease
uniform vec3 uSun, uSky;   // toward the sun, toward the room's light
uniform float uSides;      // 1: the sides fold too
uniform float uGain;       // black cotton on a black desk: the packet a little lighter, to stand off it
uniform float uLamp;       // 1: by the lamp
uniform float uDark;       // black cotton
uniform float uAmt;        // the shadows come with the fold
uniform float uDeckle;     // the uneven edge comes in as the sheet leaves the screen's own
uniform vec2 uSeal;        // half the seal's box, css px (0: none yet)
uniform vec4 uDie;         // the die coming down: where (css px), its reach, how near
in vec3 vX;
in vec3 vN;
in vec2 vQ;
out vec4 o;
${LIGHT}
float hash1(float n) { return fract(sin(n) * 43758.5453); }
float wob(float t) { float i = floor(t), f = fract(t); f = f * f * (3.0 - 2.0 * f); return mix(hash1(i), hash1(i + 1.0), f); }
// the packet is drawn smaller than its sheet: four looks in the pixel, so the print does not sparkle
vec3 get(sampler2D t, vec2 uv, vec2 dx, vec2 dy) {
  return 0.25 * (textureLod(t, uv - 0.125 * dx - 0.375 * dy, 0.0).rgb + textureLod(t, uv + 0.375 * dx - 0.125 * dy, 0.0).rgb
    + textureLod(t, uv + 0.125 * dx + 0.375 * dy, 0.0).rgb + textureLod(t, uv - 0.375 * dx + 0.125 * dy, 0.0).rgb);
}
void main() {
  vec2 dx = dFdx(vQ) / uSize, dy = dFdy(vQ) / uSize;
  bool front = !gl_FrontFacing;
  // once the bottom and the top are pressed, the written side is inside: nothing of it shows at the folds' edges
  if (front && min(uTh.x, uTh.y) > 3.12) discard;
  // the deckle: the cotton thins unevenly at the sheet's own edges
  vec2 eg = 0.5 * uSize - abs(vQ);
  float along = eg.x < eg.y ? vQ.y + 900.0 * sign(vQ.x) : vQ.x + 2300.0 * sign(vQ.y);
  float rag = clamp(uSize.x / 1300.0, 0.6, 1.2) * (0.8 + 2.2 * wob(along / 9.0) * wob(along / 47.0 + 3.0) + 0.7 * wob(along / 2.3));
  float edge = min(eg.x, eg.y) - uDeckle * rag;
  float cover = clamp(edge / max(fwidth(edge), 1e-3) + 0.5, 0.0, 1.0);
  if (cover <= 0.0) discard;

  vec3 n = normalize(vN);
  if (!front) n = -n;
  // the ink as the paper holds it, read through from the other side
  vec2 tf = vec2(vQ.x / uSize.x + 0.5, 0.5 - vQ.y / uSize.y), fx = vec2(dx.x, -dx.y), fy = vec2(dy.x, -dy.y);
  vec3 c0, c1;
  float ink = 1.0;
  if (front) { c0 = dec(get(uFront0, tf, fx, fy)); c1 = dec(get(uFront1, tf, fx, fy)); }
  else {
    // the blank side is one sheet, whatever the flap
    vec2 q = 0.5 - vQ / uSize;
    vec3 e0 = get(uBlank0, q, dx, dy), e1 = get(uBlank1, q, dx, dy);
    // where this point lies once the letter is folded: the seal is printed there (what it adds to the blank sheet)
    vec2 r = vQ;
    if (uSides > 0.5) { if (r.x > uHg.w) r.x = 2.0 * uHg.w + 3.14159 * uRo.w - r.x; else if (r.x < -uHg.z) r.x = -(2.0 * uHg.z + 3.14159 * uRo.z) - r.x; else r.x = -r.x; }
    else if (r.y < -uHg.y) r.y = -(2.0 * uHg.y + 3.14159 * uRo.y) - r.y;
    else if (r.y > uHg.x) r.y = 2.0 * uHg.x + 3.14159 * uRo.x - r.y;
    if (uSeal.x > 0.0 && abs(r.x) < uSeal.x && abs(r.y) < uSeal.y) {
      vec2 tv = vec2(r.x / uSize.x + 0.5, 0.5 - r.y / uSize.y);
      e0 += get(uBack0, tv, dx, dy) - get(uBlank0, tv, dx, dy);
      e1 += get(uBack1, tv, dx, dy) - get(uBlank1, tv, dx, dy);
    }
    c0 = dec(e0); c1 = dec(e1);
    vec3 w = textureLod(uFront0, tf, 0.0).rgb, k = textureLod(uBlank0, tf, 0.0).rgb;
    ink = clamp(dot(dec(w), vec3(0.3333)) / max(dot(dec(k), vec3(0.3333)), 1e-3), 0.0, 1.4);
  }
  // the height the surface gains across the shadow map, so that it does not shade itself
  vec2 q = vX.xy - uK * vX.z, qx = dFdx(q), qy = dFdy(q);
  float zx = dFdx(vX.z), zy = dFdy(vX.z), det = qx.x * qy.y - qx.y * qy.x;
  vec2 g = abs(det) > 1e-7 ? vec2(qy.y * zx - qx.y * zy, qx.x * zy - qy.x * zx) / det : vec2(0.0);
  g *= min(1.0, 3.0 / max(length(g), 1e-4));
  float cs = dot(n, uSun);
  vec2 k = shade(vX + n * 0.6, g) * uAmt;
  float lit = patchAt(vX.xy, vX.z);
  // the room's light on the bent paper, against the same paper lying flat; the sun by its own angle
  float amb = clamp(0.64 + 0.36 * max(dot(n, uSky), 0.0) / uSky.z, 0.6, 1.03);
  float sun = clamp(cs / uSun.z, 0.0, 1.06) * (1.0 - 0.94 * k.x);
  // what crosses the paper when the light is behind it: warm, softened, the ink standing in it
  float through = (0.2 * lit * (1.0 - uLamp) + 0.1 * uLamp) * clamp(-cs / uSun.z, 0.0, 1.0);
  vec3 warm = vec3(1.0, 0.94, 0.86) * mix(1.0, ink, 0.85);
  vec3 sunC = max(c1 - c0, vec3(0.0));
  vec3 c = c0 * amb * (1.0 - mix(vec3(0.1), vec3(0.42, 0.4, 0.34), uLamp) * k.x) * (1.0 - 0.3 * k.y) + (c1 - c0) * lit * sun;
  c += (sunC + 0.35 * c0 * lit) * through * warm;

  // the creases, marked in the thumb's wake; the thumb itself, a soft dip that travels
  vec4 d4 = vec4(abs(vQ.y - uHg.x), abs(vQ.y + uHg.y), abs(vQ.x + uHg.z), abs(vQ.x - uHg.w));
  vec4 al = clamp(vec4(vec2(vQ.x / uSize.x + 0.5), vec2(vQ.y / uSize.y * 3.0 + 0.5)), 0.0, 1.0);
  vec4 done = smoothstep(al - 0.02, al + 0.1, uCr * 1.16) * step(0.001, uCr), near = exp(-d4 * d4 / 2.2) * vec4(1.0, 1.0, uSides, uSides);
  vec4 on = step(0.001, uCr) * step(uCr, vec4(0.999));
  vec4 dip = on * exp(-(al - uCr * 1.1) * (al - uCr * 1.1) / 0.006) * exp(-d4 * d4 / 260.0);
  float cr = max(max(done.x * near.x, done.y * near.y), max(done.z * near.z, done.w * near.w));
  float th = max(max(dip.x, dip.y), max(dip.z, dip.w) * uSides);
  c *= (1.0 - 0.13 * cr) * (1.0 - 0.07 * th);
  // the cut of the paper catches the light along the deckle
  float rim = uDeckle * (1.0 - smoothstep(0.0, 2.6, edge));
  c *= 1.0 + 0.05 * rim;
  if (uDark > 0.5) {
    // standing up toward the window, black cotton shows its nap
    c += 1.1 * c0 * smoothstep(6.0, 70.0, vX.z) * (1.0 - 0.4 * k.x);
    float graze = pow(1.0 - clamp(abs(n.z), 0.0, 1.0), 2.0);
    c += (0.35 * c0 + 0.5 * sunC * lit + vec3(0.0035)) * (1.4 * graze + 1.1 * rim * (0.35 + 0.65 * graze));
  }
  // the die's own shadow, closing in before it strikes
  if (uDie.w > 0.0) { float r = length(vX.xy - uDie.xy); c *= 1.0 - 0.3 * uDie.w * smoothstep(uDie.z * (2.1 - 0.9 * uDie.w), uDie.z * 0.45, r); }
  o = vec4(enc(c) * uGain + (noise(gl_FragCoord.xy) - 0.5) / 255.0, cover);
}`;

  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const soft = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const hill = (t) => Math.sin(PI * clamp(t, 0, 1));
  // a cubic curve, as CSS names it
  const bez = (x1, y1, x2, y2) => (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 7; i++) { const c = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x, d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t; if (Math.abs(c) < 1e-5 || !d) break; t = clamp(t - c / d, 0, 1); }
    return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  };
  const turn = bez(0.5, 0.02, 0.24, 1), glide = bez(0.6, 0, 0.16, 1);
  // each flap: when it leaves and lands, when the thumb goes along its crease; its radius once pressed (css px)
  const FLAPS = [
    { a: 0.05, b: 0.33, p: 0.31, q: 0.41, r: 0.45, ld: 0.2 },
    { a: 0.25, b: 0.52, p: 0.50, q: 0.60, r: 0.9, ld: -0.2 },
    { a: 0.46, b: 0.72, p: 0.70, q: 0.79, r: 1.9, ld: 0.24 },
    { a: 0.62, b: 0.88, p: 0.865, q: 0.955, r: 2.9, ld: -0.24 },
  ];
  // an upright screen: two flaps only, the same gesture without a pause after it
  const FLAPS2 = [
    { a: 0.06, b: 0.45, p: 0.42, q: 0.56, r: 0.5, ld: 0.16 },
    { a: 0.36, b: 0.78, p: 0.755, q: 0.9, r: 1.1, ld: -0.16 },
  ];
  // the mesh's lines along one axis (css px from the centre): close together where the paper bends
  function axis(L) {
    const h = L / 6, e = L / 2, a = h - 24;
    const half = [];
    for (let i = 0; i <= 6; i++) half.push(a * i / 6);
    for (let i = 1; i <= 58; i++) { const t = i / 58; half.push(a + (e - a) * (0.55 * t + 0.45 * t * t)); }
    return [...half.slice(1).reverse().map((x) => -x), ...half];
  }

  function Fold(gl) {
    const A = program(gl, VS_FULL, FS_COPY), D = program(gl, VS_FULL, FS_DESK), M = program(gl, VS_MESH, FS_MESH), S = program(gl, VS_SHADOW, FS_SHADOW);
    if (!A || !D || !M || !S) return null;
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
    let count = 0, gw = 0, gh = 0;
    function grid(w, h) {
      if (w === gw && h === gh) return;
      gw = w; gh = h;
      const X = axis(w), Y = axis(h), nx = X.length, ny = Y.length;
      const pts = new Float32Array(nx * ny * 2), idx = new Uint16Array((nx - 1) * (ny - 1) * 6);
      for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++) { pts[i++] = X[k]; pts[i++] = Y[j]; }
      for (let j = 0, i = 0; j < ny - 1; j++) for (let k = 0; k < nx - 1; k++) { const a = j * nx + k; idx.set([a, a + 1, a + nx, a + 1, a + nx + 1, a + nx], i); i += 6; }
      count = idx.length;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    }
    const mk = () => ({ tex: gl.createTexture(), fb: gl.createFramebuffer() });
    const T = { front0: mk(), front1: mk(), back0: mk(), back1: mk(), desk0: mk(), desk1: mk(), flat: mk() };
    const ms = { fb: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() };
    const sm = mk();
    let W = 0, H = 0, sw = 0, sh = 0;
    function size(w, h) {
      if (w === W && h === H) return false;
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
      // the shadow map: one texel for each css px of the desk is fine enough, its edges are soft
      const k = Math.min(1, 1600 / Math.max(w, h));
      sw = Math.max(256, Math.round(w * k)); sh = Math.max(256, Math.round(h * k));
      gl.bindTexture(gl.TEXTURE_2D, sm.tex); texParams(gl, gl.NEAREST, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, sw, sh, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, sm.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm.tex, 0);
      gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return true;
    }
    const bind = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
    function room(U, o, b, z) {
      const l = o.win;
      gl.uniform4f(U.uGW, ...l.gw); gl.uniform4f(U.uGB, ...l.gb); gl.uniform4f(U.uGP, ...l.gp);
      gl.uniform1f(U.uGX, l.gx); gl.uniform1f(U.uGPen, l.gpen); gl.uniform1f(U.uOpen, l.open);
      bind(9, sm.tex, U.uSM);
      gl.uniform4f(U.uSMb, ...b); gl.uniform2f(U.uK, ...o.slant); gl.uniform1f(U.uZ, z); gl.uniform1f(U.uLamp, o.lamp);
    }
    function poseUniforms(U, q, o) {
      gl.uniform2f(U.uC, q.x, q.y); gl.uniform2f(U.uHalf, o.W / 2, o.H / 2); gl.uniform1f(U.uS, q.s);
      gl.uniform4f(U.uTh, ...q.th); gl.uniform4f(U.uRo, ...q.ro); gl.uniform4f(U.uHg, ...q.hg); gl.uniform4f(U.uOff, ...q.off); gl.uniform4f(U.uLd, ...q.ld); gl.uniform4f(U.uLift, ...q.lift);
    }
    return {
      size,
      target: (name) => T[name].fb,
      /* The fold's pose at k (0 flat and full size, 1 folded in its place). o: { W, H (css), sides, to: {x, y, s}, thud } */
      pose(k, o) {
        const len = [o.H / 3, o.H / 3, o.W / 3, o.W / 3], y = o.H / 6, x = o.W / 6;
        const q = { th: [], ro: [], off: [], ld: [], cr: [] };
        const G = o.sides ? FLAPS : FLAPS2;
        FLAPS.forEach((_, i) => {
          const f = G[i];
          if (!f) { q.th.push(0); q.ro.push(1); q.off.push(0); q.ld.push(0); q.cr.push(0); return; }
          const u = turn(seg(k, f.a, f.b)), p = soft(seg(k, f.p, f.q)), wait = seg(k, f.b, f.p + 0.4 * (f.q - f.p));
          // it lands a little open, gives back a hair, then the thumb closes it
          q.th.push(PI * (0.955 * u + 0.045 * p - 0.012 * hill(wait) * (1 - p)));
          q.ro.push(mix(mix(0.27 * len[i], f.r + 6, soft(seg(u, 0.12, 0.94))), f.r, p));
          q.off.push(0.46 * len[i] * (1 - soft(seg(u, 0.0, 0.6))));
          q.ld.push(f.ld * hill(u) ** 1.2);
          q.cr.push(seg(k, f.p, f.q));
        });
        const back = soft(seg(k, 0, 0.2)), go = glide(seg(k, 0.4, 0.98)), air = hill(seg(k, 0.4, 0.97)) ** 1.5;
        const mid = o.sides ? 0.64 : 0.8;
        // the last flap of each pair stops short of the fold it covers: the deckle shows, laid along the edge
        q.hg = [y, y - PI * G[1].r / 2 + 4, x, o.sides ? x - PI * G[3].r / 2 + 6 : x];
        q.s = mix(mix(1, mid, back), o.to.s, go) * (1 - 0.012 * (o.thud || 0));
        q.x = mix(o.W / 2, o.to.x, go);
        q.y = mix(o.H / 2, o.to.y, go) - 0.018 * o.H * air;
        // carried: off the desk, turned a little, tipped toward where it goes
        const left = o.to.x < o.W / 2 - 4 ? 1 : 0;
        q.lift = [2.6 * back + 16 * hill(seg(k, 0, 0.3)) + 44 * air, -0.045 * air * left, 0.03 * air, -0.024 * air * left];
        return q;
      },
      draw(k, o) {
        const q = this.pose(k, o);
        grid(o.W, o.H);
        const zmax = Math.max(o.W, o.H) / 3 * q.s + 120, m = 0.12 * Math.max(o.W, o.H), b = [-m, -m, o.W + 2 * m, o.H + 2 * m];
        gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearDepth(1);
        // the light's own view
        gl.bindFramebuffer(gl.FRAMEBUFFER, sm.fb);
        gl.viewport(0, 0, sw, sh);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(S.p);
        poseUniforms(S.U, q, o);
        gl.uniform4f(S.U.uSMb, ...b); gl.uniform2f(S.U.uK, ...o.slant); gl.uniform1f(S.U.uZ, zmax);
        gl.bindVertexArray(vao);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        gl.bindVertexArray(null);

        gl.bindFramebuffer(gl.FRAMEBUFFER, ms.fb);
        gl.viewport(0, 0, W, H);
        gl.disable(gl.DEPTH_TEST);
        gl.useProgram(D.p);
        bind(3, T.desk0.tex, D.U.uT0); bind(4, T.desk1.tex, D.U.uT1);
        room(D.U, o, b, zmax);
        const amt = soft(seg(k, 0, 0.06));
        gl.uniform2f(D.U.uSize, o.W, o.H); gl.uniform1f(D.U.uAmt, amt); gl.uniform1f(D.U.uTone, mix(1, o.dark ? 0.62 : 0.94, soft(seg(k, 0, 0.18))));
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        gl.useProgram(M.p);
        bind(3, T.front0.tex, M.U.uFront0); bind(4, T.front1.tex, M.U.uFront1); bind(5, T.back0.tex, M.U.uBack0); bind(6, T.back1.tex, M.U.uBack1);
        bind(7, T.desk0.tex, M.U.uBlank0); bind(8, T.desk1.tex, M.U.uBlank1);
        room(M.U, o, b, zmax);
        poseUniforms(M.U, q, o);
        gl.uniform2f(M.U.uSize, o.W, o.H); gl.uniform2f(M.U.uScreen, o.W, o.H);
        gl.uniform4f(M.U.uCr, ...q.cr); gl.uniform1f(M.U.uF, 2.6 * Math.max(o.W, o.H));
        gl.uniform3f(M.U.uSun, ...o.sun); gl.uniform3f(M.U.uSky, ...o.sky); gl.uniform1f(M.U.uSides, o.sides ? 1 : 0);
        gl.uniform2f(M.U.uSeal, o.seal[0], o.seal[1]); gl.uniform1f(M.U.uAmt, amt); gl.uniform1f(M.U.uDeckle, soft(seg(k, 0, 0.05)));
        gl.uniform4f(M.U.uDie, q.x, q.y, 0.5 * Math.max(40, o.dieR || 0) * q.s, o.die || 0);
        gl.uniform1f(M.U.uDark, o.dark ? 1 : 0); gl.uniform1f(M.U.uGain, mix(1, o.dark ? 1.45 : 1, soft(seg(k, 0, 0.3))));
        gl.bindVertexArray(vao);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        gl.bindVertexArray(null);
        gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        gl.disable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.flat.fb);
        gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, o.cw, o.ch);
        // a dry run compiles what the driver compiles at a first draw, and shows nothing
        if (o.dry) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 0, 0); }
        gl.useProgram(A.p); bind(3, T.flat.tex, A.U.uT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (o.dry) gl.disable(gl.SCISSOR_TEST);
      },
      dispose() {
        for (const t of [...Object.values(T), sm]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
        gl.deleteFramebuffer(ms.fb); gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d);
        gl.deleteBuffer(vb); gl.deleteBuffer(ib); gl.deleteVertexArray(vao);
      },
    };
  }

  /* Ahead of the first letter: the programs compile in the background, the usual characters are drawn at idle, then `done`. */
  const USUAL = 'etaoinshrdlucmfwypvbgkjqxzHMIATSWCBDRNPELOGFYVUJKQXZ0123456789.,\'\u2019!?-:;()@&/';
  function warm(gl, weight, idle, done) {
    for (const [vs, fs] of [[VS_TYPE, FS_TYPE], [VS_FULL, FS_COPY], [VS_FULL, FS_DESK], [VS_MESH, FS_MESH], [VS_SHADOW, FS_SHADOW]]) start(gl, vs, fs);
    let i = 0;
    const more = (dl) => {
      const t = performance.now();
      while (i < USUAL.length && performance.now() - t < 5 && (!dl || !dl.timeRemaining || dl.timeRemaining() > 3)) charField(USUAL[i++], weight);
      idle(i < USUAL.length ? more : done);
    };
    idle(more);
  }

  window.ContactLetter = { Press, Fold, warm };
})();
