/* The ink of the poster runs over its lower edge, down the margin, and turns into the stroke of the last price: the length of a list,
   drawn in one gesture when the prices come on the screen. The three strokes share one scale: 5,000 names are a twentieth of 100,000.
   The path is a ribbon of triangles, the ink is worked out on it alone. Without WebGL the baked strokes stay. */
window.KleroteInk = function (K) {
  'use strict';
  var part = document.querySelector('.price'), cv = part.querySelector('[data-ink]'), alone = document.querySelector('[data-poster]'), row_ = document.querySelector('[data-row]'), rows = Array.prototype.slice.call(part.querySelectorAll('.tier__l')), names = Array.prototype.slice.call(part.querySelectorAll('.tier__n')), gl, buf, u = {}, G = null, raf = 0, prev = 0;
  /* the drop, the short stroke, the long one: how far each has come */
  var S = [{ s: 0 }, { s: 0 }, { s: 0 }], title = part.querySelector('.t');
  var VS = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec2 uR; uniform float uK; out vec4 v; out vec4 w; void main() { v = vec4(a.zw, b.xy); w = vec4(b.zw, 0., 0.); vec2 p = a.xy * uK / uR; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.); }`;
  /* v: along the stroke, across it, half its width, where its middle lies. w: how far the brush is spent, which stroke */
  var FS = `#version 300 es
precision highp float; in vec4 v; in vec4 w; uniform float uK, uB, uL, uH, uW; uniform vec2 uT, uO; uniform vec3 uP; out vec4 o;
float h(vec2 p) { uvec2 q = uvec2(ivec2(p) + 32768) * uvec2(1597334673u, 3812015801u); uint n = (q.x ^ q.y) * 1597334673u; n ^= n >> 15; n *= 2246822519u; n ^= n >> 13; return float(n >> 8) / 8388608. - 1.; }
float N(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float add(float a, float b, float k) { float z = clamp(.5 + .5 * (a - b) / k, 0., 1.); return mix(b, a, z) + k * z * (1. - z); }
/* how far it comes under the poster, from its corner (0) to where it stops (1) */ float shore(float t) { float r = max(0., 1. - t); return .5 * r * r * r + .16 * exp(-pow((t - .43) / .13, 2.)) + .06 * exp(-pow((t - .76) / .09, 2.)) + .022 * r * sin(t * 37. + 1.) * smoothstep(0., .2, r) - .012 * smoothstep(.8, 1., t); }
void main() {
  float s = v.x, n = v.y - v.w, half_ = v.z, spent = w.x, id = w.y, a, bare = 0.;
  if (id < .5) { /* the drop */ float r = length(v.xy), t = atan(v.y, v.x), e = 5. * uP.x * (1. + .09 * sin(t * 2. + .9) + .045 * sin(t * 3. + 2.1) + .03 * sin(t * 5. + 4.)) + N(v.xy * .9 + 90.) * .3; float d = e - r; a = clamp(d * uK + .5, 0., 1.) * clamp(1., 0., 1.) * step(.01, uP.x); }
  else {
    float lng = step(1.5, id), len = mix(uL / 20., uL, lng), p = (len + uB * 4.) * mix(uP.y, uP.z, lng), left = p - s; if (left <= 0.) discard; vec2 q = vec2(s, v.y) + id * 71.;
    /* the brush sheds its water as it goes: the edge is firm, a hair of the paper shows in it */
    float was = half_; half_ *= 1. + .07 * N(vec2(s / 43., id)) + .015 * N(vec2(s / 13., id + 4.)); half_ += .13 * uB * exp(-pow((left - uB) / (uB * 1.4), 2.)) * step(uB, p); /* down the margin the right edge hardly moves: a wet edge, not a ruled one */ float down_ = (1. - smoothstep(uT.x, uT.y, s)) * lng; n += (half_ - was - (1.7 * N(vec2(s / 71., 31.)) + .5 * N(vec2(s / 24., 47.))) * smoothstep(0., 30., s)) * down_; float cap = min(half_, uB) * 1.2; half_ *= sqrt(max(0., 1. - pow(1. - clamp(left / cap, 0., 1.), 2.)));
    float d = half_ - abs(n) + (N(q * vec2(.09, .62)) * .55 + N(q * .46) * .45) * .36;
    /* over the edge of the poster it wells up first: a pool with a slow, uneven shore, and the stroke runs out of its corner */
    if (lng > .5 && s < uH * 2.) { vec2 e = vec2(uO.x - gl_FragCoord.x / uK, uO.y - gl_FragCoord.y / uK), c = vec2(e.x + e.y * .18, e.y) + vec2(N(e / 34. + 5.), N(e / 29. + 60.)) * uB * .3 * step(2., e.y); float rise = smoothstep(0., uH * 1.1, p), f = shore(c.x / uW) * rise, g = shore((c.x + .5) / uW) * rise - f; g = (f * uH - c.y) / sqrt(1. + g * g * uH * uH * 4.); g = min(g, rise * uB - .2 * uB); if (v.y > -uB * .5) g = min(g, half_ - n); d = add(d, g, uB * 1.6 * step(uB, -v.y) + .01);
      /* where it is wet the poster lies on the paper: its shadow goes out as it comes near the ink */ bare = exp(-max(-d, 0.) / 10.) * smoothstep(uH * .75, uH * .25, e.y) * rise * smoothstep(-7.5, -3., e.x) * smoothstep(uW + 20., uW * .8, e.x); }
    a = clamp(d * uK * 1.1 + .5, 0., 1.);
    float bristle = N(q * vec2(.0075, .66) + 40.) + N(q * vec2(.021, 1.1) + 9.) * .55 + N(q * vec2(.2, .4)) * .22, wet = smoothstep(uB * .6, uB * 5., left);
    float dry = clamp((bristle * 1.25 - (2.05 - spent * wet * 2.5)) * 2.2, 0., 1.) * clamp(d / .9 + spent * spent * 1.4, 0., 1.);
    /* one black, the poster's own: only the dry brush lets the paper through */ a *= 1. - dry;
    /* it lifts off the paper hair by hair, each at its own place, the outer ones first */
    if (lng > .5) { float off_ = uL - s, hair = .5 + .5 * N(vec2(n * 1.45 / uP.x + 3., 17.)) + .22 * N(vec2(n * 3.1, 5.)), rim = abs(n) / max(half_, .1), lift = uB * (.3 + 7.5 * pow(clamp(hair * .62 + rim * rim * .42, 0., 1.), 1.7)); a *= smoothstep(-uB * .25, uB * .55, off_ - lift + uB * .5 * N(vec2(s * .05, n * 1.2))); }
  }
  bare *= 1. - a; o = vec4((vec3(11., 12., 12.) * a + vec3(240., 236., 230.) * bare) / 255., a + bare);
}`;
  function begin() {
    if (G !== null) return; gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) { G = false; return; }
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); G = undefined;
    var ext = gl.getExtension('KHR_parallel_shader_compile'); (function wait() { if (ext && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) return requestAnimationFrame(wait);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p) || 'ink'); G = false; return; } gl.useProgram(p); ['uR', 'uK', 'uB', 'uL', 'uH', 'uW', 'uT', 'uO', 'uP'].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); });
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); part.classList.add('has-ink'); size(); follow(); })();
    cv.addEventListener('webglcontextlost', function () { part.classList.remove('has-ink'); G = false; });
  }
  function ramp(a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); } function mix(a, b, t) { return a + (b - a) * t; } function bell(v, c, r) { return Math.exp(-Math.pow((v - c) / r, 2)); }
  /* the path is read on the page: the right edge of the poster goes on as the right edge of the ink, a wide turn, and the row of the last price as far as the margin */
  function size() {
    if (!gl || !buf) return; var poster = row_.offsetWidth ? row_ : alone, P = part.getBoundingClientRect(), b = poster.getBoundingClientRect(), r = rows.map(function (e) { return e.getBoundingClientRect(); }), row = r[2], small = innerWidth <= 640, k = Math.min(2, devicePixelRatio || 1), B = Math.max(10, Math.min(26, row.width * .0118)), pad = 8;
    var x0 = Math.floor(row.left - P.left) - pad, top = b.bottom - P.top - 1, R0 = Math.min(b.right, row.right) - P.left - x0, /* a poster in the middle of the page: the ink falls from its corner, then slides to the margin */ R = row.right - b.right > 40 ? row.right - P.left - x0 : R0, Y = row.top + row.height / 2 - b.bottom + 1, x1 = row.left - P.left - x0, w = Math.ceil(row.width) + pad * 2, h = Math.ceil(Y + B * 2 + 4), rx = small ? row.width * .27 : row.width * .36, ry = Math.min(Y * .62, small ? 118 : rx * .86), hang = small ? 46 : B * 7.4, wide = small ? 128 : B * 11;
    /* however long the words of a price are, in any language, the turn passes at a distance from them */
    var said = names.map(function (e) { var g = document.createRange(); g.selectNodeContents(e); g = g.getBoundingClientRect(); return [g.right - P.left - x0, g.top - b.bottom + 1, g.bottom - b.bottom - 5]; });
    function bend(t) { var m = 1 - t; return [R - (3 * m * t * t * rx * .5 + t * t * t * rx), Y - ry + 3 * m * m * t * ry * .56 + 3 * m * t * t * ry + t * t * t * ry]; }
    function near() { for (var i = 0, d = 1e9; i <= 48; i++) said.forEach(function (q) { var c = bend(i / 48); if (c[1] > q[1] && c[0] > q[0] - 1) d = Math.min(d, Math.hypot(c[0] - q[0], Math.max(0, c[1] - q[2]))); }); return d - B * .78; }
    for (var n = 0; n < 24 && near() < 9; n++) { rx *= .94; ry *= .94; }
    /* down the margin, the turn, then the row: points every few pixels, with their way so far */
    var C = [], i, t; for (i = 0; i < 60; i++) { t = i / 60; C.push([R0 + (R - R0) * ramp(0, .72, t), (Y - ry) * t]); } for (i = 0; i < 96; i++) C.push(bend(i / 96)); for (i = 0; i <= 90; i++) C.push([mix(R - rx, x1, i / 90), Y]);
    var L = 0, W = [0]; for (i = 1; i < C.length; i++) W.push(L += Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); var turn = W[60], end = W[156], V = [];
    function strip(list) { list.forEach(function (q, i) { if (i && !q.go) { var a = list[i - 1]; V.push.apply(V, [].concat(a.l, a.r, q.l, q.l, a.r, q.r)); } }); }
    strip(C.map(function (c, i) {
      var s = W[i], a = C[Math.max(0, i - 1)], z = C[Math.min(C.length - 1, i + 1)], tx = z[0] - a[0], ty = z[1] - a[1], l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      /* the hand: it falls fast, slows down in the turn where the ink gathers, leaves again, and dries */
      var u = (s - end) / (L - end), f = mix(1.3, .56, ramp(0, turn * .75, s)); f = mix(f, 1.5, ramp(turn * .7, turn + (end - turn) * .52, s)); f = mix(f, .84, ramp(turn + (end - turn) * .6, end + (L - end) * .16, s)); f += .3 * bell(u, .44, .2) * (s > end ? 1 : 0); f = mix(f, .92, ramp(.62, 1, u)); var hw = B * f / 2, on = ramp(turn, end, s), off = mix(-hw, 0, on) + (Math.sin(s / 97 + 1) * .09 + Math.sin(s / 41) * .035) * B * on * (1 - ramp(.9, 1, u)), side = s < hang * 2 ? wide + 24 : B * 1.6 + 4;
      var spent = s < end ? 0 : Math.max(.86 * ramp(.18, .6, u) * (1 - .35 * bell(u, .5, .12)), 0) + .34 * ramp(.8, 1, u); function v(n) { return [c[0] + ty * n, c[1] - tx * n, s, n, hw, off, spent, 2]; }
      return { l: v(-side), r: v(B * 1.6 + 3) };
    }));
    var y1 = r[1].top + r[1].height / 2 - b.bottom + 1, l1 = L / 20, Q = []; for (i = 0; i <= 24; i++) { t = i / 24 * l1; Q.push({ go: !i, l: [x1 + t, y1 - B * 1.5, t, -B * 1.5, B * .54 * Math.sqrt(Math.min(1, Math.max(0, t - .3) / (B * .32))) * Math.pow(Math.max(0, Math.min(1, (l1 - t) / (l1 * .6))), .55), 0, .75 * ramp(.35, 1, t / l1), 1] }); Q[i].r = Q[i].l.slice(); Q[i].r[1] = y1 + B * 1.5; Q[i].r[3] = B * 1.5; } strip(Q);
    var y0 = r[0].top + r[0].height / 2 - b.bottom + 1, D = [-1, 1].map(function (e, i) { return { go: !i, l: [x1 + 5 + e * 8, y0 - 8, e * 8, -8, 0, 0, 0, 0], r: [x1 + 5 + e * 8, y0 + 8, e * 8, 8, 0, 0, 0, 0] }; }); strip(D);
    cv.style.cssText = 'left:' + x0 + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px'; cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    G = { from: title.getBoundingClientRect().bottom - P.top + 12, gap: Math.round(near() * 10) / 10, top: top, Y: Y, y0: y0, y1: y1, L: L, turn: turn, n: V.length / 8 }; gl.uniform2f(u.uR, cv.width, cv.height); gl.uniform1f(u.uK, k); gl.uniform1f(u.uB, B); gl.uniform1f(u.uL, L); gl.uniform1f(u.uH, hang); gl.uniform1f(u.uW, wide); gl.uniform2f(u.uO, R0, h); gl.uniform2f(u.uT, turn, end); paint();
  }
  function paint() { if (!G) return; gl.uniform3f(u.uP, S[0].s, S[1].s, S[2].s); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, G.n); }
  /* one gesture. Until the title of the prices is on the screen the poster has a clean edge; then the ink leaves its corner and goes to its end by itself,
     whatever the page does meanwhile. It is drawn once, and stays. Seen from below for the first time, it is already there */
  var T = -1, LONG = .9; function ease(t) { t = Math.max(0, Math.min(1, t)); /* it falls, then the hand brings it to rest */ var a = t * t * (3 - 2 * t), b = 1 - Math.pow(1 - t, 3); return a + (b - a) * t; }
  function at(t) { S[0].s = ease((t - .3) / .24); S[1].s = ease((t - .42) / .4); S[2].s = ease(t / LONG); }
  function follow() {
    if (!G || raf || T >= LONG) return; var r = part.getBoundingClientRect(); if (K.still.matches || r.bottom < 0) { at(T = LONG); return paint(); } if (r.top + G.from > innerHeight) return; T = Math.max(0, T); prev = 0;
    raf = requestAnimationFrame(function go(now) { raf = 0; if (!G) return; T += prev ? Math.min(.034, (now - prev) / 1000) : .008; prev = now; at(T); paint(); if (T < LONG) raf = requestAnimationFrame(go); });
  }
  window.KleroteInk.g = function () { return G; }; K.ahead(part, begin, '60% 0px'); document.fonts.ready.then(function () { if (G) size(); });
  addEventListener('scroll', function () { if (G) follow(); }, { passive: true });
  var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { if (G) { size(); follow(); } }, 80); }).observe(part.parentNode);
  document.addEventListener('visibilitychange', function () { if (G && !document.hidden) paint(); });
};
