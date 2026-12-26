/* Weft · loom.js
   A draped satin in WebGL2.
   Passes 1 and 2, at a quarter of the size: the height of the cloth, then its slopes and its shade. Folds that fan out from where it is held, broad crests, pinched
   hollows, the shade they cast on each other, the dent of a finger, the ripple of a finished job, the shade under the cards.
   Pass 3, one fragment per device pixel: the weave, a small mipmapped texture laid in the cloth's own frame, so yarns
   bend with the folds and the GPU's filter keeps them free of moire. Two sheens, one per set of yarns, as on a shot
   silk: sage along the floats, apricot across them, cream where both catch the light.
   A figure (the woven word) is the same cloth with the two sets of yarns swapped, a damask: it lights when its ground
   goes dark. */
(() => {
  'use strict';

  const VS = `#version 300 es
in vec2 a;
void main(){ gl_Position = vec4(a, 0., 1.); }`;

  /* ---- the weave, drawn once: 256 yarns of 4 texels, an 8-end satin, each yarn a little different from its neighbours */
  const FS_YARN = `#version 300 es
precision highp float;
uniform float uTie;     // how deep the binding points sit
out vec4 o;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
// noise along a yarn, periodic over n cells
float along(float x, float n, float row){ float i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(hash(vec2(mod(i, n), row)), hash(vec2(mod(i + 1., n), row)), f); }
void main(){
  vec2 p = gl_FragCoord.xy;
  float row = floor(p.y / 4.), y = fract(p.y / 4.) * 2. - 1.;
  float col = floor(p.x / 4.), x = fract(p.x / 4.);
  float r = hash(vec2(row, 3.7));
  float round_ = pow(max(0., 1. - y * y * .92), .5);
  float slub = along(p.x / 128., 8., row + 11.) * .6 + along(p.x / 32., 32., row + 311.) * .4;
  float tie = mod(col + 3. * row, 8.);
  float bind = tie < .5 ? 1. - uTie * sin(x * 3.1416) : 1.;
  float near = tie > 6.5 || (tie > .5 && tie < 1.5) ? .93 : 1.;
  float lum = round_ * (.74 + .26 * r) * (.86 + .28 * slub) * bind * near;
  float glint = clamp(.5 + (r - .5) * .62 + (slub - .5) * .72, 0., 1.);
  o = vec4(lum, glint, bind, 1.);
}`;

  const FS_DRAPE = `#version 300 es
precision highp float;
uniform vec2 uCss;
uniform vec2 uRes;
uniform float uT;
uniform vec4 uHold;    // where the cloth is held (css px, y down), direction of the folds, how fast they fan out
uniform vec4 uFold;    // width of a fold, its height, how much it wanders, how much detail
uniform vec4 uFg;      // finger: x, y, radius, depth
uniform vec4 uPu;      // ripple: x, y, seconds since it left, strength
out vec4 o;
float height(vec2 q){
  vec2 d = q - uHold.xy;
  vec2 f = vec2(cos(uHold.z), sin(uHold.z)), p = vec2(-f.y, f.x);
  float t = dot(d, f), s = dot(d, p);
  s *= uHold.w / max(uHold.w + t, 60.);
  float k = 6.28318 / uFold.x;
  s += uFold.z * (sin(t * .0036 + .9 + uT * .19) + .5 * sin(t * .0079 + s * .0035 - uT * .15 + 2.1));
  float ph = s * k;
  ph += .85 * sin(ph * .41 + 1.7);                                    // no two folds of the same width
  float sw = ph + .58 * sin(ph + .5 + .5 * sin(t * .0031 + uT * .11));  // each one leans
  float h = 1. - 2. * pow(.5 - .5 * sin(sw), 1.3);                      // broad crest, pinched hollow
  h *= .74 + .26 * sin(t * .0039 + ph * .5 + 1.);
  h += uFold.w * .27 * sin((s + t * .16) * k * 1.71 + 1.1 + .8 * sin(t * .0049 - uT * .13)) * (.55 + .45 * sin(t * .0031 + s * .004 + 2.));
  float m = .5 + .5 * sin(t * .0043 + s * .0031 + .4);
  h += uFold.w * .075 * m * m * sin(s * k * 4.1 + 1.7 * sin(t * .0057));
  float H = h * uFold.y;
  if (uFg.w > .001) {
    float fd = length(q - uFg.xy) / uFg.z;
    H += uFg.w * uFg.z * (-.23 * exp(-fd * fd * 1.9) + .04 * exp(-pow((fd - 1.2) / .42, 2.)));
  }
  if (uPu.w > 0.) {
    // the ripple runs further along the yarns than across them
    vec2 e = q - uPu.xy; e = vec2(dot(e, vec2(.94, .34)) * .62, dot(e, vec2(-.34, .94)));
    float w = length(e) - uPu.z * 430.;
    H += uPu.w * 21. * exp(-w * w / 5200.) * exp(-uPu.z * .85) * smoothstep(0., .12, uPu.z);
  }
  return H;
}
void main(){ vec2 q = (gl_FragCoord.xy - 1.) / (uRes - 2.) * uCss; q.y = uCss.y - q.y; o = vec4(height(q), 0., 0., 1.); }`;

  const FS_SHADE = `#version 300 es
precision highp float;
uniform highp sampler2D uH;     // the heights, one texel wider on every side
uniform vec2 uCss;
uniform vec2 uRes;
uniform vec4 uFold;
uniform vec3 uLamp;    // the lamp, css px
uniform vec4 uR[6];
uniform float uRw[6];
uniform int uNR;
out vec4 o;
float at(ivec2 p){ return texelFetch(uH, clamp(p, ivec2(0), ivec2(uRes) + 1), 0).r; }
float height(vec2 q){ q.y = uCss.y - q.y; vec2 p = q / uCss * uRes + .5; vec2 i = floor(p), f = p - i; ivec2 k = ivec2(i);
  return mix(mix(at(k), at(k + ivec2(1, 0)), f.x), mix(at(k + ivec2(0, 1)), at(k + ivec2(1, 1)), f.x), f.y); }
float sdBox(vec2 p, vec2 c, vec2 b, float r){ vec2 q = abs(p - c) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// cards and sheets as one silhouette, so nothing piles up where they touch; a sheet that tucks back recedes
float body(vec2 q){
  float d = 1e4;
  for (int i = 0; i < 6; i++) {
    if (i >= uNR) break;
    float di = sdBox(q, uR[i].xy + uR[i].zw * .5, uR[i].zw * .5, 16.) + (1. - uRw[i]) * 96.;
    float m = clamp(.5 + .5 * (d - di) / 28., 0., 1.);
    d = mix(d, di, m) - 28. * m * (1. - m);
  }
  return d;
}
void main(){
  vec2 q = gl_FragCoord.xy / uRes * uCss; q.y = uCss.y - q.y;
  ivec2 k = ivec2(gl_FragCoord.xy) + 1;
  float h = at(k);
  vec2 g = vec2(at(k + ivec2(1, 0)) - at(k - ivec2(1, 0)), at(k - ivec2(0, 1)) - at(k + ivec2(0, 1))) / (2. * uCss / uRes);
  // walk towards the lamp: a crest in the way puts this point in its shade
  vec3 L = uLamp - vec3(q, h); vec2 dir = normalize(L.xy + .001);
  float rise = min(L.z / max(length(L.xy), 1.), 1.6), sh = 0.;
  for (int i = 1; i <= 7; i++) { float r = float(i) * 21.; sh = max(sh, (height(q + dir * r) - h - r * rise) / (16. + r * .34)); }
  float hollow = clamp(.5 - h / (uFold.y * 2.2 + .001), 0., 1.);
  float shade = (1. - .8 * smoothstep(0., 1., sh)) * (1. - .62 * hollow * hollow);
  if (uNR > 0) {
    float c = exp(-pow(max(body(q), 0.) / 8., 2.)), dr = exp(-pow(max(body(q - vec2(0., 14.)) + 4., 0.) / 28., 2.));
    shade *= (1. - .34 * c) * (1. - .42 * dr);
  }
  o = vec4(g, h, shade);
}`;

  const FS_SILK = `#version 300 es
precision highp float;
uniform sampler2D uF;
uniform sampler2D uY;
uniform sampler2D uM;
uniform vec2 uRes;
uniform vec2 uCss;
uniform float uDpr;
uniform float uT;
uniform vec3 uLamp;
uniform vec4 uYarn;     // direction of the floats, texels per css px, how far a fold carries the yarns, contrast of the weave
uniform vec3 uDeep, uSage, uCream, uApri, uBg;
uniform vec4 uTone;     // ambient, sheen of the floats, sheen across, how much a figure outshines its ground
uniform vec4 uDark;     // the calm side, where text lies: from, to (css px), the light left there, 1 to run down instead of across
uniform vec4 uFade;     // css px over which the cloth leaves the page colour, top and bottom; what shows of it at the very top
uniform float uFig;
uniform vec4 uPull;     // where two yarns were drawn out of the cloth: x, y (css px), how far it puckers, how much
out vec4 o;
vec3 lin2srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float lobe(float t, float s){ return exp(-t * t / (2. * s * s)); }
// the weave under this pixel, averaged over four points of it: crisp, and still nothing beats against the grid
vec3 yarns(vec2 uv, vec2 dx, vec2 dy){
  return (textureGrad(uY, uv + dx * .125 + dy * .375, dx * .5, dy * .5).rgb + textureGrad(uY, uv - dx * .125 - dy * .375, dx * .5, dy * .5).rgb
        + textureGrad(uY, uv + dx * .375 - dy * .125, dx * .5, dy * .5).rgb + textureGrad(uY, uv - dx * .375 + dy * .125, dx * .5, dy * .5).rgb) * .25;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 q = gl_FragCoord.xy / uDpr; q.y = uCss.y - q.y;
  vec4 F = texture(uF, uv);
  vec2 g = F.xy; float h = F.z;
  vec2 eu = vec2(cos(uYarn.x), sin(uYarn.x)), ev = vec2(-eu.y, eu.x);
  // yarns lie in the cloth: seen a little from the side, a fold carries them along
  vec2 st = vec2(dot(q, eu) + h * uYarn.z * .4, dot(q, ev) + h * uYarn.z) * uYarn.y / 1024.;
  vec2 dx = dFdx(st), dy = dFdy(st);
  float fig = 0.;
  if (uFig > .5) {
    vec2 px = 1.5 / uRes;
    fig = texture(uM, uv).r;
    // a figure stands a hair above its ground
    g += vec2(texture(uM, uv + vec2(px.x, 0.)).r - texture(uM, uv - vec2(px.x, 0.)).r, texture(uM, uv - vec2(0., px.y)).r - texture(uM, uv + vec2(0., px.y)).r) * .16;
  }
  float gone = 0.;
  if (uPull.w > .001) {
    // the cloth closes over the two yarns that left: two fine creases that follow the weave through the fold, and die out
    vec2 e = q - uPull.xy; float along = dot(e, eu), across = dot(e, ev) + (h - texture(uF, vec2(uPull.x, uCss.y - uPull.y) / uCss).z) * uYarn.z;
    vec2 c = vec2(across - 7., across + 7.) / 2.2, k = exp(-c * c) * smoothstep(-40., -8., along) * exp(-max(along, 0.) / uPull.z) * uPull.w;
    g += ev * dot(c, k) * .85; gone = k.x + k.y;
  }
  vec3 W = yarns(st, dx, dy);
  if (uFig > .5) W = mix(W, yarns(st.yx + .37, dx.yx, dy.yx), fig);
  vec3 L = normalize(uLamp - vec3(q, h));
  vec3 H = normalize(L + vec3(0., 0., 1.));
  vec3 n = normalize(vec3(-g, 1.));
  float tu = dot(normalize(vec3(eu, dot(g, eu))), H), tv = dot(normalize(vec3(ev, dot(g, ev))), H);
  float glint = W.g - .5;
  float a = tu + glint * .095, b = tv + glint * .08;
  float su = .6 * lobe(a, .1) + .4 * lobe(a, .3), sv = .6 * lobe(b, .12) + .4 * lobe(b, .34);
  // the other set of yarns takes the lamp a little later in the turn of the fold: one flank of every sheen is apricot
  float wu = lobe(a + .2, .1), wv = lobe(b + .2, .12);
  if (uFig > .5) { float x = mix(su, sv, fig); sv = mix(sv, su, fig); su = x; wu = mix(wu, wv, fig); }
  float diff = clamp(dot(n, L), 0., 1.);
  float calm = mix(uDark.z, 1., smoothstep(uDark.x, uDark.y, uDark.w > .5 ? q.y : q.x));
  float light = F.w * calm * (1. + uTone.w * (fig * .42 - .22)) * (1. - .38 * gone);
  float S = su * (.72 + .28 * sv) * uTone.y * light, X = wu * (.6 + .4 * sv) * uTone.z * light;
  vec3 col = uDeep * (.42 + .75 * diff * F.w) * mix(1., .7 + .3 * calm, .8)
           + uSage * (uTone.x * diff * light + S * .58)
           + uCream * S * S * 1.05
           + uApri * X * .8;
  float weave = (W.r - .6) * uYarn.w;
  col *= 1. + weave * (.5 + .5 * smoothstep(.02, .4, S + X));
  col += (uCream * S + uApri * X) * max(0., glint) * .34;
  col = col / (1. + max(max(col.r, col.g), col.b) * .3) * 1.1;
  float foot = smoothstep(0., 1., (uCss.y - q.y) / uFade.y);
  float edge = mix(uFade.z, 1., smoothstep(0., 1., q.y / uFade.x)) * foot * foot;
  col = mix(uBg, col, edge);
  vec3 c = lin2srgb(col);
  c += (hash(gl_FragCoord.xy + fract(uT) * 61.) + hash(gl_FragCoord.yx + 17.3 + fract(uT) * 37.) - 1.) / 255.;
  o = vec4(c, 1.);
}`;

  const lin = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  };
  const PALETTE = { deep: lin('#1b2a21'), sage: lin('#7fa486'), cream: lin('#eee6cd'), apri: lin('#eeb587'), bg: lin('#0d100f') };

  // compile without waiting: with KHR_parallel_shader_compile the driver works in the background
  function program(gl, fs) {
    const p = gl.createProgram();
    const v = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(v, VS); gl.compileShader(v);
    const f = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(f, fs); gl.compileShader(f);
    gl.attachShader(p, v); gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    return { p, f, u: null };
  }
  function finish(gl, prog) {
    if (!gl.getProgramParameter(prog.p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(prog.f) || gl.getProgramInfoLog(prog.p));
    prog.u = {};
    for (let i = 0, n = gl.getProgramParameter(prog.p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const info = gl.getActiveUniform(prog.p, i);
      prog.u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(prog.p, info.name);
    }
  }

  const Q = 4;              // css px per texel of the drape
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  class Silk {
    /* opts: hold [x, y, angle, fan], fold [width, height, wander, detail], lamp [x, y, z], yarn [angle, texels per px, carry, contrast],
       tone [ambient, sheen, cross sheen, -], dark [x0, x1, left, -], fade [top, bottom, offsets], all in css px;
       mask(ctx, w, h) draws the figure; pointer moves the lamp, hover adds the finger; t0 the starting time. */
    constructor(canvas, opts) {
      this.c = canvas;
      this.o = Object.assign({ hold: [1200, -400, 2, 1400], fold: [250, 46, 26, 1], lamp: [900, -200, 620], yarn: [-.24, 1.6, .3, .9],
        tone: [.34, 1, 1, 0], dark: [0, 1, 1, 0], fade: [1, 1, 0, 0], pull: [0, 0, 1, 0], mask: null, maxDpr: 2, maxPx: 5.4e6, reach: [150, 90] }, opts);
      this.ok = false;
      const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
      const float_ = gl && gl.getExtension('EXT_color_buffer_float');
      if (!gl || !float_) { this.off(); return; }
      this.gl = gl;
      this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
      this.pext = gl.getExtension('KHR_parallel_shader_compile');
      this.py = program(gl, FS_YARN); this.pd = program(gl, FS_DRAPE); this.pe = program(gl, FS_SHADE); this.ps = program(gl, FS_SILK);
      gl.bindVertexArray(gl.createVertexArray());
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.th = gl.createTexture(); this.tf = gl.createTexture(); this.ty = gl.createTexture(); this.tm = gl.createTexture(); this.fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, this.tm);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      this.rects = []; this.fs = 0; this.fTarget = 0; this.pk = 0;
      this.RB = new Float32Array(24); this.RW = new Float32Array(6);
      this.ok = true;
      this.size();
    }
    off() { this.ok = false; this.c.closest('[data-loom-host]')?.classList.add('loom-off'); }
    param(tex, min, mag, wrap) {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    }
    isReady() {
      if (this.ready) return true;
      const gl = this.gl, ext = this.pext, all = [this.py, this.pd, this.pe, this.ps];
      if (ext && !all.every((p) => gl.getProgramParameter(p.p, ext.COMPLETION_STATUS_KHR))) return false;
      try { all.forEach((p) => finish(gl, p)); } catch (e) { console.warn('[loom]', e); this.off(); return false; }
      // the weave, once
      gl.bindTexture(gl.TEXTURE_2D, this.ty);
      gl.texStorage2D(gl.TEXTURE_2D, 11, gl.RGBA8, 1024, 1024);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.ty, 0);
      gl.viewport(0, 0, 1024, 1024); gl.useProgram(this.py.p); gl.uniform1f(this.py.u.uTie, (window.devicePixelRatio || 1) >= 1.75 ? .55 : .34); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
      gl.bindTexture(gl.TEXTURE_2D, this.ty); gl.generateMipmap(gl.TEXTURE_2D);
      this.param(this.ty, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT);
      if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      this.ready = true;
      return true;
    }
    size() {
      if (!this.ok) return false;
      const w = this.c.offsetWidth, h = this.c.offsetHeight;
      if (w < 2 || h < 2) return false;
      let dpr = Math.min(window.devicePixelRatio || 1, this.o.maxDpr);
      if (w * h * dpr * dpr > this.o.maxPx) dpr = Math.sqrt(this.o.maxPx / (w * h));
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (W === this.W && H === this.H) return true;
      Object.assign(this, { W, H, dpr, cssW: w, cssH: h, dw: Math.ceil(w / Q) + 1, dh: Math.ceil(h / Q) + 1 });
      this.c.width = W; this.c.height = H;
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.th);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, this.dw + 2, this.dh + 2, 0, gl.RED, gl.FLOAT, null);
      this.param(this.th, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE);
      gl.bindTexture(gl.TEXTURE_2D, this.tf);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, this.dw, this.dh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      this.param(this.tf, gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE);
      if (this.o.mask) this.figure();
      return true;
    }
    figure() {
      const gl = this.gl, cv = document.createElement('canvas'); cv.width = this.W; cv.height = this.H;
      const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, this.W, this.H);
      x.scale(this.dpr, this.dpr); x.fillStyle = '#fff';
      this.o.mask(x, this.cssW, this.cssH);
      gl.bindTexture(gl.TEXTURE_2D, this.tm);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, cv);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      this.param(this.tm, gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE);
    }
    draw(t) {
      if (!this.ok || !this.W) return;
      if (!this.isReady()) { if (!this.retry && this.ok) this.retry = setTimeout(() => { this.retry = 0; this.draw(t); }, 24); return; }
      const gl = this.gl, o = this.o, now = performance.now();
      const dt = this.last ? Math.min(.1, (now - this.last) / 1000) : .016; this.last = now;
      this.fs += (this.fTarget - this.fs) * (1 - Math.exp(-dt / .26));
      if (o.frame) o.frame(this, dt);
      // the lamp leans towards the pointer and goes home once it rests
      let [lx, ly, lz] = o.lamp;
      if (this.ptr && !reduce.matches) {
        const on = now - this.ptr.t < 5000 ? 1 : 0, kl = 1 - Math.exp(-dt / .42);
        this.pk += (on - this.pk) * (1 - Math.exp(-dt / .8));
        this.px = this.px == null ? this.ptr.x : this.px + (this.ptr.x - this.px) * kl;
        this.py_ = this.py_ == null ? this.ptr.y : this.py_ + (this.ptr.y - this.py_) * kl;
        lx += this.px * o.reach[0] * this.pk; ly += this.py_ * o.reach[1] * this.pk;
      }
      const fg = this.finger, r = o.fingerR || 90, p = this.pulse, age = p ? (now - p.t) / 1000 : 9;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.th, 0);
      gl.viewport(0, 0, this.dw + 2, this.dh + 2);
      let u = this.pd.u; gl.useProgram(this.pd.p);
      gl.uniform2f(u.uCss, this.cssW, this.cssH); gl.uniform2f(u.uRes, this.dw + 2, this.dh + 2); gl.uniform1f(u.uT, t);
      gl.uniform4fv(u.uHold, o.hold); gl.uniform4fv(u.uFold, o.fold);
      gl.uniform4f(u.uFg, fg ? fg.x : 0, fg ? fg.y : 0, r, this.fs);
      gl.uniform4f(u.uPu, p ? p.x : 0, p ? p.y : 0, age, p && age < 5 ? p.s : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tf, 0);
      gl.viewport(0, 0, this.dw, this.dh);
      u = this.pe.u; gl.useProgram(this.pe.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.th); gl.uniform1i(u.uH, 0);
      gl.uniform2f(u.uCss, this.cssW, this.cssH); gl.uniform2f(u.uRes, this.dw, this.dh);
      gl.uniform4fv(u.uFold, o.fold); gl.uniform3f(u.uLamp, lx, ly, lz);
      const nr = Math.min(6, this.rects.length);
      this.rects.forEach((k, i) => { if (i < 6) { this.RB.set([k.x, k.y, k.w, k.h], i * 4); this.RW[i] = k.wt; } });
      gl.uniform4fv(u.uR, this.RB); gl.uniform1fv(u.uRw, this.RW); gl.uniform1i(u.uNR, nr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.W, this.H);
      u = this.ps.u; gl.useProgram(this.ps.p);
      [[this.tf, u.uF], [this.ty, u.uY], [this.tm, u.uM]].forEach(([tx, loc], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(loc, i); });
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(u.uRes, this.W, this.H); gl.uniform2f(u.uCss, this.cssW, this.cssH); gl.uniform1f(u.uDpr, this.dpr); gl.uniform1f(u.uT, t);
      gl.uniform3f(u.uLamp, lx, ly, lz); gl.uniform4fv(u.uYarn, o.yarn); gl.uniform4fv(u.uTone, o.tone);
      gl.uniform4fv(u.uDark, o.dark); gl.uniform4fv(u.uFade, o.fade); gl.uniform4fv(u.uPull, o.pull); gl.uniform1f(u.uFig, o.mask ? 1 : 0);
      gl.uniform3fv(u.uDeep, PALETTE.deep); gl.uniform3fv(u.uSage, PALETTE.sage); gl.uniform3fv(u.uCream, PALETTE.cream);
      gl.uniform3fv(u.uApri, PALETTE.apri); gl.uniform3fv(u.uBg, PALETTE.bg);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!this.shown) { this.shown = true; requestAnimationFrame(() => { this.c.classList.add('is-on'); this.c.dispatchEvent(new Event('loom:shown')); }); }
    }
  }

  /* One ticker for the looms on screen. It draws on every n-th frame, n read from the screen's own rhythm, so the
     cadence stays even (60 Hz: every frame, 144 Hz: every other one). */
  const live = new Set(), all = [];
  let raf = 0, paused = false, frames = 0, iv = 16.7, lastNow = 0, clock = 0;
  function tick(now) {
    raf = 0;
    if (paused || reduce.matches || !live.size || document.hidden) { lastNow = 0; return; }
    if (lastNow) { const d = now - lastNow; if (d > 3 && d < 50) iv += (d - iv) * .05; clock += Math.min(d, 50) / 1000; }
    lastNow = now;
    if (++frames % Math.max(1, Math.round(15 / iv)) === 0) live.forEach((l) => l.draw(clock + l.o.t0));
    raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && !paused && !reduce.matches && live.size && !document.hidden) raf = requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', wake);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { const l = e.target.__loom; if (!l) return; if (e.isIntersecting) { live.add(l); l.draw(clock + l.o.t0); } else live.delete(l); });
    wake();
  }, { rootMargin: '80px 0px' });

  function mount(canvas, opts) {
    const l = new Silk(canvas, Object.assign({ t0: 0 }, opts));
    if (!l.ok) return null;
    canvas.__loom = l; all.push(l);
    if (l.W) opts.layout?.(l);
    new ResizeObserver(() => { if (l.size()) { opts.layout?.(l); l.draw(clock + l.o.t0); } }).observe(canvas);
    io.observe(canvas);
    if (!reduce.matches) {
      const area = opts.area || canvas;
      area.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        l.ptr = { x: Math.max(-1, Math.min(1, x / r.width * 2 - 1)), y: Math.max(-1, Math.min(1, y / r.height * 2 - 1)), t: performance.now() };
        if (opts.hover) { const on = opts.hover(x, y); if (on) l.finger = { x, y }; l.fTarget = on ? (l.pressK || 1) : 0; }
      }, { passive: true });
      if (opts.hover) area.addEventListener('pointerleave', () => { l.fTarget = 0; });
    }
    return l;
  }
  reduce.addEventListener?.('change', () => { all.forEach((l) => l.draw(l.o.t0)); wake(); });

  window.Loom = {
    mount,
    pause(v) { paused = v; if (!v) wake(); },
    pulse(canvas, x, y, s) { const l = canvas && canvas.__loom; if (!l || reduce.matches) return; l.pulse = { x, y, t: performance.now(), s: s || 1 }; },
    // how deep the finger presses while it is over a hover loom (1 = resting touch)
    press(canvas, k) { const l = canvas && canvas.__loom; if (!l) return; l.pressK = k; if (l.fTarget > 0) l.fTarget = k; },
    get paused() { return paused; },
  };
})();
