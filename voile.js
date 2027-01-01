/* Le voile: the project's cover comes off the reel as a sheet of satin, flies to the screen and covers it; the page
   changes under it. Then it is pulled away by one corner, in one gesture, and the live landing is there.
   In place of the squares of transitions.js since 2026-12-26; they stay for the machines without WebGL2.

   Nothing is simulated: the cloth is a function of time, computed for each point of a dense mesh, normals included.
     flight   each point goes in a straight line, in depth, from its place on the reel to its place on the screen; the
              top of the sheet leads, the rest follows a little later, and the delay is what bends it
     pull     each point is held to the corner by a thread of fixed length and follows it as a dragged point does (a
              tractrix): tan(a / 2) shrinks as exp(-g / s), s being the length of the thread and g the way made by the
              hand. The print is never stretched: what the sheet loses in width goes into pleats along the threads
   The cloth's shadow on the page is the same mesh, laid on the page along the light, then softened. */
(function () {
  'use strict';
  const TR = window.TR, SQUARES = { project: TR.by.project, next: TR.by.next }, K = TR.kit, { $, $$, clamp, lerp, seg, smooth } = K;
  const F = 1500;                      // distance of the eye, px (the reel's own)
  // the middle of the logo on each cover (px of the 1600 x 1200 file): where the cover is cropped, it is on the other side
  const LOGO = { topiary: [803, 690], weft: [800, 603], iris: [997, 715], redline: [790, 320], auvent: [805, 920], tiroir: [844, 558], banc: [363, 760], quart: [548, 880], understudy: [797, 300], glossa: [636, 470], fortyfold: [800, 600], isochromat: [800, 600] };

  const M = {
    fly: { v0: 0.16, up: 150, on: 40, down: 370 },   // ms: the flight of one point
    lag: 80,             // ms: the bottom of the sheet behind its top
    belly: 38,           // ms: its middle behind its edges
    wave: 66,            // px: the waves that run down the sheet in flight
    calm: 90,            // ms without a long frame before the sheet, laid, is pulled
    speed: 4.3,          // px/ms: the hand, once it is going (for a 1700 px diagonal)
    attack: 215,         // ms: how long it takes to get there
    slack: 0.05,         // what the sheet has to give before a point feels the pull (share of its distance to the hand)
    curl: 1.05,          // rad: how far the free edge lifts, once (it never rolls: a rolled edge is a cushion's)
    air: 700,            // ms of waiting before some air passes under the sheet
    back: 15,            // the spring that takes it back to the reel (rad/s)
  };

  /* ---------- Shaders ---------- */
  // the place of one point of the sheet, in the eye's space: px on the screen's plane, and the distance to the eye
  const POS = `
  uniform vec2 uSize, uOrg;            // the sheet laid on the screen: size, top left corner from the middle of the screen
  uniform highp sampler2D uFrom;       // where each point comes from (x, y, distance)
  uniform vec4 uFly;                   // v0, up, on, down
  uniform vec4 uLag;                   // ms across, ms down, ms of belly, side it comes from
  uniform float uT, uWave, uClock;     // ms since the flight began; px; ms, for the breath
  uniform float uG, uSlack;            // way made by the hand (0: not pulled)
  uniform vec2 uHand, uDir;            // the corner held, the direction of the pull
  uniform float uCurl;                 // how far the free edge turns over, radians
  uniform float uAir;                  // the air under it, when the page takes long to come
  uniform float uLift, uReach;         // how high the hand goes; the longest thread
  const float F = ${F.toFixed(1)}, PI = 3.14159265;
  float run(float t) {
    float k = 1.0 - uFly.x, A = uFly.y * (uFly.x + k * 0.5), B = A + uFly.z, C = B + uFly.w * 0.4;
    if (t <= 0.0) return 0.0;
    if (t < uFly.y) { float x = t / uFly.y; return uFly.y * (uFly.x * x + k * (x * x * x - x * x * x * x * 0.5)) / C; }
    if (t < uFly.y + uFly.z) return (A + t - uFly.y) / C;
    float u = clamp(1.0 - (t - uFly.y - uFly.z) / uFly.w, 0.0, 1.0), u4 = u * u * u * u;
    return (B + uFly.w * (0.4 - (u4 - 0.6 * u4 * u))) / C;
  }
  vec3 from(vec2 q) {
    ivec2 n = textureSize(uFrom, 0) - 1; vec2 p = clamp(q, 0.0, 1.0) * vec2(n); ivec2 i = min(ivec2(p), n - 1); vec2 f = p - vec2(i);
    vec3 a = mix(texelFetch(uFrom, i, 0).xyz, texelFetch(uFrom, i + ivec2(1, 0), 0).xyz, f.x);
    vec3 b = mix(texelFetch(uFrom, i + ivec2(0, 1), 0).xyz, texelFetch(uFrom, i + ivec2(1, 1), 0).xyz, f.x);
    return mix(a, b, f.y);
  }
  // the breath of the sheet at rest: long, slow, hardly there
  float breath(vec2 q) {
    float t = uClock * 0.001;
    return 7.0 * sin(q.x * 4.2 + q.y * 2.3 - t * 0.9) + 5.0 * sin(q.x * -2.6 + q.y * 5.1 + t * 0.7 + 1.7)
      + uAir * (24.0 * sin(q.x * 5.6 + q.y * 8.2 - t * 2.1) + 13.0 * sin(q.x * -9.1 + q.y * 6.3 - t * 1.5 + 0.8));
  }
  // the folds a corner makes when the sheet hangs from it: they open like a fan and die away down the cloth
  float gather(vec2 r) {
    float s = length(r), a = atan(r.y, r.x);
    return (0.62 * sin(a * 9.0 + 0.8 + s * 0.0011) + 0.38 * sin(a * 16.0 + 2.1 - s * 0.0017)) * smoothstep(30.0, 420.0, s) * exp(-s / 780.0);
  }
  // pleats: along the threads, uneven; two make one on the way to the hand, some are deep and some hardly there
  float pleat(float a, float s, out float hollow) {
    float x = a + 0.035 * sin(s * 0.0043 + a * 6.0) + 0.02 * sin(s * 0.0091 - a * 11.0);      // no thread is quite straight
    float w = x * 24.0 + 2.1 * sin(x * 5.3 + 0.6) + 0.9 * sin(x * 12.7 + 2.0);
    float big = sin(w * 0.52 + 0.5), mid = sin(w), fine = sin(w * 1.87 + 1.9);
    float far = smoothstep(280.0, 1250.0, s);
    float deep = 0.56 + 0.44 * sin(x * 7.1 + 1.2 + s * 0.0021);
    float h = deep * mix(0.95 * big + 0.12 * mid, 0.22 * big + 0.62 * mid + 0.24 * fine, far);
    hollow = clamp(0.5 - 0.55 * h, 0.0, 1.0);
    return h;
  }
  // the waves that run down the sheet: strong in flight, then they die away on the sheet laid
  float waves(vec2 q, float c, float env) {
    float slant = c + 0.34 * (q.x - 0.5) + 0.05 * sin(q.x * 5.0 + 0.7);               // the crests are neither straight nor level
    return uWave * env * (0.45 + 0.55 * c) * (sin(6.2832 * (slant * 1.9 - uT / 430.0)) + 0.34 * sin(6.2832 * (slant * 3.7 + q.x * 0.9 - uT / 300.0) + 1.0));
  }
  float rest_(float late) { float t = uT - late - uFly.y - uFly.z - uFly.w * 0.6; return 0.30 * smoothstep(-90.0, 60.0, t) * exp(-max(t, 0.0) / 210.0); }
  float gShade = 0.0;
  vec3 place(vec2 q, out float hollow, out float tight) {
    vec2 rest = uOrg + q * uSize;
    hollow = 0.0; tight = 0.0; gShade = 0.0;
    if (uG <= 0.0) {
      float lead = uLag.w > 0.5 ? 1.0 - q.x : uLag.w < -0.5 ? q.x : 0.0;      // the side that goes first
      float c = uLag.w == 0.0 ? q.y : mix(lead, q.y, 0.25);
      float late = uLag.x * c + uLag.z * 4.0 * q.x * (1.0 - q.x) * (0.4 + 0.6 * c);
      if (uLag.w == 0.0) late += 15.0 * c * c * sin(q.x * 7.0 + 0.9) + 44.0 * (uDir.x > 0.0 ? 1.0 - q.x : q.x) * (0.35 + 0.65 * c);      // one corner leads; the bottom edge trails, unevenly
      if (uLag.w != 0.0) late += 17.0 + 13.0 * sin(q.y * 4.4 + 0.5) + 4.0 * sin(q.y * 11.0 + 2.0);     // the edge that comes in is not a ruler
      float e = run(uT - late);
      vec3 a = from(q);
      float l = log(a.z / F), D = F * exp(l * (1.0 - e));
      float m = abs(l) < 1e-3 ? 1.0 - e : (D - F) / (a.z - F);
      if (uLag.w != 0.0) m = 1.0 - e;
      vec2 p = mix(rest, a.xy, m);
      float env = e * (1.0 - e) * 4.0;
      float h = waves(q, c, env + rest_(late) * smoothstep(0.8, 1.0, e));
      if (uLag.w == 0.0) { vec2 qa = vec2(uDir.x > 0.0 ? 1.0 - q.x : q.x, q.y); h += 62.0 * env * (1.4 * gather(qa * uSize) + 0.35 * gather(vec2(1.0 - qa.x, q.y) * uSize + vec2(0.0, 37.0))); }
      return vec3(p, D - h - breath(q) * smoothstep(0.75, 1.0, e));
    }
    vec2 r = rest - uHand, n = vec2(-uDir.y, uDir.x);
    float s = max(length(r), 1.0), a0 = atan(dot(r, n), -dot(r, uDir));
    float x = (uG - uSlack * s) / 16.0, g = 16.0 * (x > 12.0 ? x : log(1.0 + exp(x)));       // the slack first, then the pull
    g -= 16.0 * log(1.0 + exp(-uSlack * s / 16.0)) * exp(-uG / 60.0);
    float E = exp(-g / s), t0 = tan(a0 * 0.5), a = 2.0 * atan(t0 * E);
    float k = E * (1.0 + t0 * t0) / (1.0 + E * E * t0 * t0);                                   // how much narrower the sheet is here
    float hol, w = pleat(a0, s, hol);
    float m = min(2.7 * sqrt(max(1.0 / k - 1.0, 0.0)), 3.2), amp = m * k * s / 34.0 * smoothstep(60.0, 420.0, s);
    // the free edge: it is thrown up once as the pull reaches it, turns over, and falls back in line behind the sheet
    vec2 ray = abs(r) / s; float ex = uSize.x / max(ray.x, 1e-3), ey = uSize.y / max(ray.y, 1e-3), near = clamp(0.5 + 0.5 * (ey - ex) / 110.0, 0.0, 1.0);
    float left = mix(ey, ex, near) - 110.0 * near * (1.0 - near) - s;       // what is left of the thread beyond this point (the corner is rounded)
    float zone = 300.0 + 90.0 * sin(a0 * 5.0 + 1.0), y = clamp(zone - left, 0.0, zone + 60.0);
    float when = g / 1150.0 + 0.16 * sin(a0 * 3.0 + 0.8), curl = uCurl * (smoothstep(0.02, 0.36, when) * (1.0 - smoothstep(0.40, 0.95, when)) - 0.22 * smoothstep(0.55, 0.9, when) * (1.0 - smoothstep(0.95, 1.4, when)));
    // its slope grows as the square of the way: it leaves the sheet without a mark; its place is the sum of its slopes
    float al = curl * y * y / (zone * zone), sa = 0.0, up1 = 0.0;
    for (int i = 0; i < 4; i++) { float u = i == 0 ? 0.0694 : i == 1 ? 0.3300 : i == 2 ? 0.6700 : 0.9306, wt = i == 0 || i == 3 ? 0.17393 : 0.32607; sa += wt * cos(al * u * u); up1 += wt * sin(al * u * u); }
    sa *= y; up1 *= y;
    float len = s - y + sa + (0.08 * w + 0.46 * sin(a0 * 5.3 + 2.4) + 0.08 * sin(a0 * 12.1 + 0.3)) * amp;      // seen a little from the side: the hem swings, in long scallops
    gShade = smoothstep(0.7, 2.0, abs(curl)) * exp(-pow((left - zone * 0.96) / 130.0, 2.0));
    float swing = 34.0 * smoothstep(350.0, 1300.0, s) * smoothstep(150.0, 900.0, g) * sin(g / 235.0 - s / 330.0);      // the tail swings behind the hand
    vec2 p = uHand + uDir * g + len * (-cos(a) * uDir + sin(a) * n) + n * swing;
    tight = smoothstep(0.0, 60.0, g);
    hollow = hol * smoothstep(0.1, 1.6, m);
    // the wave of the pull: what the sheet had to give, pushed ahead of the tension
    float front = uG / max(uSlack, 1e-3), cz = (s - front) / 190.0, crest = 24.0 * exp(-cz * cz) * smoothstep(0.0, 200.0, front);
    float cc = uLag.w == 0.0 ? q.y : mix(uLag.w > 0.5 ? 1.0 - q.x : q.x, q.y, 0.25);
    float up = uLift * smoothstep(0.0, 900.0, uG) * (1.0 - 0.85 * smoothstep(0.0, uReach, s));
    return vec3(p, F - (w + 1.0) * amp * (1.0 - 0.5 * min(abs(al), 1.0)) - crest - up - up1 - (breath(q) + waves(q, cc, rest_(uLag.x * cc + uLag.z * 0.6))) * (1.0 - tight));
  }`;

  const VS = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec2 aQ;
  uniform vec2 uView; uniform vec2 uRange;
  uniform float uPage; uniform vec2 uSun;      // shadow pass: the distance of the page (0: the cloth itself), the light's slope
  ${POS}
  out vec2 vQ; out vec3 vN, vT; out float vHollow, vTight, vShade;
  void main() {
    float h, k, h2, k2; vec3 p = place(aQ, h, k);
    vQ = aQ; vHollow = h; vTight = k; vShade = gShade;
    if (uPage > 0.0) {
      vec2 s = (p.xy + max(uPage - p.z, 0.0) * uSun) * F / uPage;
      gl_Position = vec4(s.x * 2.0 / uView.x, -s.y * 2.0 / uView.y, 0.0, 1.0); vN = vec3(0.0); vT = vec3(0.0); return;
    }
    vec2 d = 2.5 / uSize;
    vec3 dx = place(aQ + vec2(d.x, 0.0), h2, k2) - place(aQ - vec2(d.x, 0.0), h2, k2), dy = place(aQ + vec2(0.0, d.y), h2, k2) - place(aQ - vec2(0.0, d.y), h2, k2);
    dx.z = -dx.z; dy.z = -dy.z;                // height, toward the eye
    vN = cross(dx, dy) / (25.0);
    vT = normalize(uG > 0.0 ? dx * dot(normalize(uOrg + aQ * uSize - uHand), vec2(1.0, 0.0)) + dy * dot(normalize(uOrg + aQ * uSize - uHand), vec2(0.0, 1.0)) : dy);
    float w = p.z / F;
    gl_Position = vec4(p.x * 2.0 / uView.x, -p.y * 2.0 / uView.y, (2.0 * (p.z - uRange.x) / (uRange.y - uRange.x) - 1.0) * w, w);
  }`;
  const FS = `#version 300 es
  precision highp float;
  uniform sampler2D uT0, uT1, uT2; uniform float uMix, uFilm, uLit; uniform vec3 uBackC, uSunDir; uniform float uSheen, uDeep;
  uniform vec2 uSize;
  in vec2 vQ; in vec3 vN, vT; in float vHollow, vTight, vShade; out vec4 o;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  // the threads of the satin: long floats side by side, no two of the same lustre
  float thread(vec2 p) { float i = floor(p.x), y = p.y + hash(vec2(i, 7.0)) * 40.0, j = floor(y), f = fract(y); return mix(hash(vec2(i, j)), hash(vec2(i, j + 1.0)), f * f * (3.0 - 2.0 * f)); }
  void main() {
    vec3 c = texture(uT0, vQ).rgb;
    if (uMix > 0.0) c = mix(c, texture(uT1, vQ).rgb, uMix);
    if (uFilm > 0.0) c = mix(c, texture(uT2, vQ).rgb, uFilm);
    vec3 n = normalize(vN), t = normalize(vT);
    bool back = n.z < 0.0;
    vec2 px = vQ * uSize; float wide = max(fwidth(px.x), fwidth(px.y)), fibre = thread(px / vec2(2.0, 24.0)) - 0.5;
    fibre *= 1.0 - smoothstep(1.0, 1.9, wide);                                  // seen from too far, the threads melt together
    if (back) { n = -n; t = -t; c = mix(uBackC, c, mix(0.55, 0.94, smoothstep(0.45, 0.8, dot(c, vec3(0.3, 0.59, 0.11))))) * 0.94; }                     // the wrong side: the dye that came through
    vec3 L = uSunDir, H = normalize(L + vec3(0.0, 0.0, 1.0));                   // the light; half way to the eye
    // everything is measured against the sheet laid flat, which shows the picture exactly as it is
    // a wide light (it wraps around the folds): no side of the cloth falls into black
    float dif = 0.5 + 0.5 * dot(n, L), flat0 = 0.5 + 0.5 * L.z, light = dif * dif / (flat0 * flat0);
    light = light > 1.0 ? 1.0 + (light - 1.0) * 0.8 : light;
    light *= (1.0 - 0.34 * vHollow) * (back ? 1.0 : 1.0 - 0.42 * vShade);
    light = light < 1.0 ? mix(1.0, light, uDeep) : light;
    // satin: a long soft light across the threads, a tighter one on top, and the bloom of a cloth seen edge on
    float th = dot(t, H), across = sqrt(max(1.0 - th * th, 0.0)), nh = max(dot(n, H), 0.0);
    float sp = 0.6 * pow(nh, 12.0) + 0.4 * pow(nh, 46.0) * pow(across, 8.0), sp0 = 0.6 * pow(H.z, 12.0) + 0.4 * pow(H.z, 46.0);
    vec3 lin = pow(c, vec3(2.2)); float lum = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    float x = (sp - sp0) * uSheen + 0.10 * pow(1.0 - n.z, 3.0), sheen = 0.5 * (x + sqrt(x * x + 0.0144)) - 0.06;      // it rises without an outline
    sheen *= back ? 0.45 : 1.0;                                                 // the wrong side is matt
    if (sheen > 0.0) sheen *= mix(0.42, 1.0, smoothstep(0.0, 0.22, lum)) * (1.0 + 0.5 * fibre);     // a dark dye drinks the light
    light *= 1.0 + 0.05 * fibre * smoothstep(0.02, 0.2, abs(light - 1.0));
    // the hem, rolled and stitched
    vec2 e2 = min(px, uSize - px); float d = min(e2.x, e2.y), soft = max(wide, 0.7);
    float roll = 1.0 - smoothstep(6.0 - soft, 6.0 + soft, d), y = clamp(d / 6.0, 0.0, 1.0);
    light *= mix(1.0, 0.84 + 0.36 * sin(3.14159 * sqrt(y)), roll * 0.7) * (1.0 - 0.16 * smoothstep(5.0 - soft, 7.0, d) * (1.0 - smoothstep(7.0, 11.0 + soft, d)));
    vec3 tint = mix(vec3(1.0), lin / max(max(lin.r, max(lin.g, lin.b)), 0.05), 0.45);
    // in a fold the cloth lights itself: its shadows take its own colour, never grey
    vec3 own = lin / max(max(lin.r, max(lin.g, lin.b)), 0.02);
    vec3 s = lin * light * mix(vec3(1.0), own, 0.75 * clamp(1.0 - light, 0.0, 1.0)) + tint * max(sheen, 0.0) + lin * min(sheen, 0.0);
    vec3 r = pow(max(s, 0.0), vec3(1.0 / 2.2));
    o = vec4(mix(c, r, uLit), 1.0);
  }`;
  const FM = `#version 300 es
  precision highp float; out vec4 o; void main() { o = vec4(1.0); }`;
  const VQ = `#version 300 es
  out vec2 vP; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); vP = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
  const FB = `#version 300 es
  precision highp float; uniform sampler2D uM; uniform vec2 uStep; in vec2 vP; out vec4 o;
  void main() { float a = 0.0, w = 0.0; for (int i = -6; i <= 6; i++) { float g = exp(-float(i * i) / 14.0); a += texture(uM, vP + float(i) * uStep).r * g; w += g; } o = vec4(a / w); }`;
  const FD = `#version 300 es
  precision highp float; uniform sampler2D uM; uniform float uA; in vec2 vP; out vec4 o;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main() { float a = texture(uM, vP).r * uA; o = vec4(0.0, 0.0, 0.0, a <= 0.0 ? 0.0 : clamp(a + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 0.0, 1.0)); }`;

  /* ---------- The drawing layer, made once and kept ---------- */
  const NX = 260, NY = 200, GX = 33, GY = 25;
  let G = null, made = null;
  // the programs are compiled away from the page's own thread when the browser can: asked for early, collected when done
  function start() {
    const cv = document.createElement('canvas');
    cv.className = 'tr-satin';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:86;display:block;pointer-events:auto';
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl2');
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const send = (vs, fs) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); });
      gl.linkProgram(p);
      return p;
    };
    const p = [send(VS, FS), send(VS, FM), send(VQ, FB), send(VQ, FD)];
    return { cv, gl, p, done: () => !par || p.every((x) => gl.getProgramParameter(x, par.COMPLETION_STATUS_KHR)) };
  }
  function glass() {
    if (G && !G.gl.isContextLost()) return G;
    if (!made || made.gl.isContextLost()) made = start();
    const { cv, gl, p: P } = made;
    made = null;
    const make = (p) => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Le voile: ' + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((h) => gl.getShaderInfoLog(h)).join(''));
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return { p, u };
    };
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    const tex = (filter, wrap = gl.CLAMP_TO_EDGE) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
      return t;
    };
    const pic = () => { const t = tex(gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); return t; };
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const v = new Float32Array((NX + 1) * (NY + 1) * 2), ix = new Uint32Array(NX * NY * 6);
    for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { v[k++] = i / NX; v[k++] = j / NY; }
    for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; ix.set([a, c, b, b, c, d], k); k += 6; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    G = { cv, gl, cloth: make(P[0]), mask: make(P[1]), blur: make(P[2]), dark: make(P[3]), t: [pic(), pic(), pic()], from: tex(gl.NEAREST),
      m: [tex(gl.LINEAR), tex(gl.LINEAR)], fb: [gl.createFramebuffer(), gl.createFramebuffer()], vao, empty: gl.createVertexArray(), n: ix.length };
    return G;
  }
  // made ready while the page rests, never during the opening: compiled, then drawn once out of sight, so that the first
  // click finds everything in place
  function warm() {
    try {
      if (G) return;
      if (TR.running || document.querySelector('.op-layer') || document.documentElement.classList.contains('op-wip')) { later(600); return; }
      if (!made) { made = start(); later(250); return; }
      if (!made.done()) { later(120); return; }
      const ctx = { vw: document.documentElement.clientWidth, vh: innerHeight, right: true, side: 0, mix: 0, backC: [0, 0, 0], sheen: 0.5, page: F };
      size(ctx); lay(ctx, ''); origin(ctx, (u, v) => [u, v, F * 2]);
      draw(ctx, { fly: true, t: 300, g: 0, clock: 0, page: F, sun: 0.2, soft: 1, dark: 0.3, deep: 0.7, lit: 1 });
      draw(ctx, { t: 9e3, g: 400, clock: 0, page: F, sun: 0.2, soft: 1, dark: 0.3, deep: 0.7, lit: 1 });
      rest();
    } catch (e) { /* said when it is used */ }
  }
  const later = (ms) => setTimeout(() => { if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 2000 }); else warm(); }, ms);
  if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) later(900);

  // the cover of the project in the gate goes to the graphics card as the button goes down, before the click
  function put(url, i) {
    return fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(url)))).then((b) => createImageBitmap(b)).then((b) => {
      const { gl, t } = G;
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t[i]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D);
      b.close();
    });
  }
  // the cover's address, at the size the reel has (it is in the browser's cache)
  const small = (p) => {
    const R = window.__APP && window.__APP.getReel(), px = R && R.TW ? R.TW : 800, url = p.frames[0];
    const w = ((window.CONTENT.coil || window.CONTENT.sizes || {})[url] || []).find((x) => x >= px);
    return w ? url.replace(/\.webp$/, `-${w}.webp`) : url;
  };
  document.addEventListener('pointerdown', (e) => {
    if (TR.by.project !== TR.voile.project || TR.running || !G || !document.querySelector('#stage')) return;
    const p = PROJECTS[((Math.round(window.__APP.W.eased) % PROJECTS.length) + PROJECTS.length) % PROJECTS.length], url = p && small(p);
    if (url && G.kept !== url) { G.kept = null; G.coming = url; put(url, 0).then(() => { if (G.coming === url) G.kept = url; }).catch(() => {}); }
  }, { capture: true, passive: true });

  // the covers are 1600 px wide: beyond 5 million pixels the sheet costs more and shows nothing more
  function size(ctx) {
    const g = glass(), { gl, cv } = g, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (ctx.vw * ctx.vh))), w = Math.round(ctx.vw * dpr), h = Math.round(ctx.vh * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    g.mw = Math.ceil(ctx.vw / 4); g.mh = Math.ceil(ctx.vh / 4);
    [0, 1].forEach((i) => {
      gl.bindTexture(gl.TEXTURE_2D, g.m[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, g.mw, g.mh, 0, gl.RED, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g.m[i], 0);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return g;
  }

  // between two changes the drawing layer gives its memory back (over 100 MB on a large screen)
  const rest = () => setTimeout(() => { if (G && !TR.running && !G.cv.isConnected) G.cv.width = G.cv.height = 2; }, 500);

  // the sheet on the screen: the whole cover, past the edges of the screen on every side
  function lay(ctx, id) {
    const W = ctx.vw, H = ctx.vh, sc = Math.max(W / 1600, H / 1200) * 1.08, w = 1600 * sc, h = 1200 * sc, m = 0.04 * W, l = LOGO[id] || [800, 600];
    const x = w - W > 0.3 * W ? clamp(W / 2 - l[0] * sc, W - w + m, -m) : (W - w) / 2;
    ctx.sheet = { w, h, x: x - W / 2, y: clamp(H / 2 - l[1] * sc, H - h + 0.05 * H, -0.05 * H) - H / 2 };
    const s = ctx.sheet, R = ctx.right;
    ctx.hand = { x: R ? s.x + w : s.x, y: s.y };
    const d = Math.hypot(W, H * 0.92); ctx.pull = { x: (R ? W : -W) / d, y: -H * 0.92 / d };
    ctx.reach = Math.hypot(w, h);
    ctx.speed = M.speed * Math.max(ctx.reach / 1980, 0.6);
    const go = ctx.reach * (1 + M.slack) - 90;
    let t = 0; while (hand(ctx, t) < go && t < 2000) t += 2;
    ctx.out = t;
  }
  // the way made by the hand: a decided start, then a steady pull
  const hand = (ctx, t) => (t <= 0 ? 0 : ctx.speed * (t - M.attack * (1 - Math.exp(-t / M.attack))));

  // where each point of the sheet comes from, in the eye's space
  function origin(ctx, at) {
    const { gl } = G, a = new Float32Array(GX * GY * 4);
    for (let j = 0, k = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const p = at(i / (GX - 1), j / (GY - 1)); a[k++] = p[0]; a[k++] = p[1]; a[k++] = p[2]; a[k++] = 1; }
    gl.bindTexture(gl.TEXTURE_2D, G.from);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, GX, GY, 0, gl.RGBA, gl.FLOAT, a);
  }

  function draw(ctx, s) {      // s: { t, g, clock, page, dark, soft, lit }
    if (ctx.set && !ctx.shown) { ctx.shown = true; ctx.set(G.cv, 'visibility', 'visible'); }
    const g = G, { gl } = g, W = ctx.vw, H = ctx.vh, sh = ctx.sheet;
    const set = (q) => {
      const u = q.u;
      gl.useProgram(q.p);
      gl.uniform2f(u.uView, W, H); gl.uniform2f(u.uSize, sh.w, sh.h); gl.uniform2f(u.uOrg, sh.x, sh.y);
      gl.uniform4f(u.uFly, M.fly.v0, M.fly.up, M.fly.on, M.fly.down); gl.uniform4f(u.uLag, M.lag, 0, M.belly, ctx.side);
      gl.uniform1f(u.uT, s.t); gl.uniform1f(u.uWave, M.wave * (ctx.side ? 1.35 : 1)); gl.uniform1f(u.uClock, s.clock); gl.uniform1f(u.uAir, s.air || 0);
      gl.uniform1f(u.uG, s.g); gl.uniform1f(u.uSlack, M.slack);
      gl.uniform2f(u.uHand, ctx.hand.x, ctx.hand.y); gl.uniform2f(u.uDir, ctx.pull.x, ctx.pull.y);
      gl.uniform1f(u.uCurl, M.curl); gl.uniform1f(u.uLift, 240); gl.uniform1f(u.uReach, ctx.reach);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, g.from); gl.uniform1i(u.uFrom, 3);
      return u;
    };
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
    if (s.dark > 0.004) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb[0]); gl.viewport(0, 0, g.mw, g.mh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const u = set(g.mask);
      gl.uniform1f(u.uPage, s.page); gl.uniform2f(u.uSun, s.sun, s.sun * 1.25);
      gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(g.empty); gl.useProgram(g.blur.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(g.blur.u.uM, 0);
      for (let k = 0; k < 2; k++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb[1]); gl.bindTexture(gl.TEXTURE_2D, g.m[0]); gl.uniform2f(g.blur.u.uStep, s.soft / g.mw, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb[0]); gl.bindTexture(gl.TEXTURE_2D, g.m[1]); gl.uniform2f(g.blur.u.uStep, 0, s.soft / g.mh); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, g.cv.width, g.cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (s.dark > 0.004) {
      gl.useProgram(g.dark.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.m[0]); gl.uniform1i(g.dark.u.uM, 0); gl.uniform1f(g.dark.u.uA, s.dark);
      gl.bindVertexArray(g.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const u = set(g.cloth);
    gl.uniform1f(u.uPage, 0); gl.uniform2f(u.uRange, 300, Math.max(ctx.page, F) * 1.5);
    [0, 1, 2].forEach((i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, g.t[i]); gl.uniform1i(u['uT' + i], i); });
    gl.uniform1f(u.uMix, ctx.mix); gl.uniform1f(u.uFilm, s.film || 0); gl.uniform1f(u.uLit, s.lit); gl.uniform3fv(u.uBackC, ctx.backC); gl.uniform1f(u.uSheen, s.fly ? 0.3 : ctx.sheen); gl.uniform1f(u.uDeep, s.deep); gl.uniform3fv(u.uSunDir, s.fly ? SKY : SUN);
    gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  }

  // the light: from the upper left. In flight the sheet looks down a little, so the light meets it from lower: its whites stay white
  const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, SUN = unit([-0.4170, -0.5213, 0.7446]), SKY = unit([-0.40, 0.44, 0.80]);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---------- The page under the sheet ---------- */
  // the page we leave takes no focus while it is covered (it comes back if the change is called off)
  function shield(ctx) {
    const had = document.activeElement;
    ctx.main.inert = true;
    ctx.cleanups.push(() => {
      ctx.main.inert = false;
      if (ctx.aborted && had && had !== document.body && had.isConnected) had.focus({ preventScroll: true });
    });
  }
  /* The landing starts loading under the sheet, laid and still. A landing that asks ('landing:hello') keeps its entrance
     until it is told to begin: it is told while still covered, because its first frames are the heavy ones, and the
     sheet is pulled once no frame has stalled for a moment. tick(t, covered, laid) says when; the waiting is counted in frames
     drawn, so a long frame never uses it up. */
  function arrival(ctx) {
    const frame = $('.pv-frame', ctx.main), a = { open: false };
    if (frame) { ctx.set(frame, 'transition', 'none'); ctx.set(frame, 'opacity', '1'); }
    let ready = false, win = null, sent = false, last = null, spent = 0, calmFrom = 0, cueAt = 0;
    const post = (type) => { try { if (win) win.postMessage({ type }, '*'); } catch (e) { /* gone */ } };
    const onHello = (e) => {
      if (sent || !frame || e.source !== frame.contentWindow || !e.data || e.data.type !== 'landing:hello') return;
      win = e.source; post('portfolio:hold');
    };
    addEventListener('message', onHello);
    const cue = () => { if (sent) return; sent = true; removeEventListener('message', onHello); post('portfolio:reveal'); };
    ctx.cleanups.push(cue);             // always told, even if the change is cut short
    const ok = () => { ready = true; };
    // loaded, then its first idle moment: its own start-up is behind it
    const loaded = () => {
      try { const w = frame && frame.contentWindow; if (w && typeof w.requestIdleCallback === 'function') { w.requestIdleCallback(ok, { timeout: 600 }); return; } } catch (e) { /* another origin */ }
      ok();
    };
    const v = ctx.app.viewer();
    if (v) v.start().then(loaded, ok); else ok();
    a.tick = (t, covered, laid) => {
      const dt = last === null ? 0 : t - last;
      last = t; spent += Math.min(dt, 34);
      if (dt > 25) calmFrom = t;
      if (!covered || a.open) return a.open;
      if (ready && !sent) { cue(); cueAt = spent; calmFrom = t; return false; }
      a.open = laid && (sent ? t - calmFrom >= M.calm || spent - cueAt >= 900 : spent >= 3200);
      return a.open;
    };
    return a;
  }

  /* ---------- The change ---------- */
  function def(next) {
    return {
      dur: 9000,
      back: true,
      begin(ctx) {
        const p = ctx.to.p, pal = K.PALETTES[p.id] || K.PALETTES.topiary;
        shield(ctx);
        ctx.dirn = ctx.dir || 1;
        ctx.right = next ? ctx.dirn < 0 : true;           // the corner it is pulled by: ahead of the way it came in
        const g = size(ctx), gl = g.gl;
        // what the layer drew last (the warm-up, or the sheet before) never shows again
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        ctx.set(g.cv, 'visibility', 'hidden');
        ctx.w0 = innerWidth; ctx.h0 = innerHeight;
        lay(ctx, p.id);
        ctx.backC = rgb(pal.c[0][0]); ctx.sheen = 0.42;
        const tag = $('#cursorTag');
        ctx.set(tag, 'transition', 'none'); ctx.set(tag, 'opacity', '0');
        const s = ctx.sheet, W = ctx.vw, H = ctx.vh;
        ctx.film = 0; ctx.side = 0;
        if (!next && $('#stage', ctx.main)) {
          const rc = ctx.rc = K.reelOn(ctx), R = rc.R, pos = ctx.app.W.eased * ctx.app.F + ctx.app.GATE, i = PROJECTS.indexOf(p);
          let f = Math.round((pos - i) / PROJECTS.length) * PROJECTS.length + i;
          if (Math.abs(f - (pos - ctx.app.GATE)) > 0.6) f = Math.floor(pos);
          const at = (u, v) => R.project(f - pos - 0.5 + u + (ctx.off || 0), 1 - 2 * v), a = at(0, 0.5), b = at(1, 0.5), c = at(0.5, 0.5);
          const k0 = Math.hypot(b.x - a.x, b.y - a.y) / s.w, kc = F / (F - c.z);
          ctx.pos = pos;
          origin(ctx, (u, v) => { const q = at(u, v), D = F / (k0 * (F / (F - q.z)) / kc); return [(q.x - W / 2) * D / F, (q.y - H / 2) * D / F, D]; });
          ctx.page = F / k0;
          // its place on the reel is empty from the moment the sheet is drawn
          ctx.lift = () => { R.morph = { frame: f, k: 1, rect: [-9000, -9000, 1, 1], others: 1, crop: [0, 0, 1, 1], ribbon: 0 }; R.render(pos); };
          // the living cover: the sheet leaves with the picture of the film it had, and goes to the still on the way
          const lv = R.live;
          if (lv && lv.shown && lv.k > 0 && lv.video && lv.video.readyState >= 2) {
            try {
              gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, g.t[2]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, lv.video); gl.generateMipmap(gl.TEXTURE_2D);
              ctx.film = lv.k;
            } catch (e) { ctx.film = 0; }
          }
        } else {
          // from a landing: the sheet comes over it from the side we go to
          ctx.side = -ctx.dirn;
          // its first edge stands just outside the screen, a little nearer to the eye than the page
          const far = ctx.dirn * (W / 2 + 6) * (F - 330) / F - (ctx.dirn > 0 ? s.x : s.x + s.w);
          origin(ctx, (u, v) => { const c = ctx.dirn > 0 ? u : 1 - u; return [s.x + u * s.w + far + ctx.dirn * 0.1 * W * c, s.y + v * s.h + H * (0.10 - 0.16 * c), F - 330 - 160 * c]; });
          ctx.page = F;
        }

        ctx.mix = 0; ctx.got = 0; ctx.texAt = null; ctx.fullAt = null; ctx.over = false;
        const near = small(p), full = p.frames[0];
        const load = (url, i) => put(url, i).then(() => { if (!ctx.over) ctx.got |= 1 << i; });
        if (G.kept === near) ctx.got |= 1; else { G.coming = near; load(near, 0).then(() => { G.kept = near; }).catch(() => { ctx.got |= 1; }); }
        if (near !== full) load(full, 1).catch(() => {});

        ctx.t0 = null; ctx.gone = false;
        ctx.T = M.fly.up + M.fly.on + M.fly.down + M.lag + M.belly + (next ? 30 : 44);
        ctx.swap = 1e9;
        ctx.t2 = null; ctx.backAt = null;
        ctx.clock = 0; ctx.seen = null; ctx.wait = 0; ctx.air = 0;
        ctx.onClick = (e) => {
          const a = $$('.pv-bar a[href^="#"]').find((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom; });
          if (a && ctx.app.press) ctx.app.press(a);
        };
        g.cv.addEventListener('click', ctx.onClick);
        ctx.layer(g.cv);
        ctx.cleanups.push(() => { ctx.over = true; g.cv.removeEventListener('click', ctx.onClick); rest(); });
      },
      mounted(ctx) {
        ctx.a = arrival(ctx);
        if (ctx.rc) ctx.set(ctx.rc.cv, 'visibility', 'hidden');
      },
      frame(t, ctx) {
        // the breath runs on the frames drawn: after a long one it goes on from where it was
        const dt = ctx.seen === null ? 0 : Math.min(t - ctx.seen, 34);
        ctx.seen = t; ctx.clock += dt;
        if (innerWidth !== ctx.w0 || Math.abs(innerHeight - ctx.h0) > 120) {
          ctx.w0 = innerWidth; ctx.h0 = innerHeight; ctx.vw = ctx.html.clientWidth; ctx.vh = innerHeight;
          size(ctx); lay(ctx, ctx.to.p.id);
        }
        if ((ctx.got & 1) && ctx.texAt === null) ctx.texAt = t;
        if ((ctx.got & 2) && ctx.fullAt === null) ctx.fullAt = t;
        ctx.mix = ctx.fullAt === null ? 0 : ctx.fullAt < 60 ? 1 : seg(t - ctx.fullAt, 0, 160);
        // nothing moves before the picture is on the sheet: a few ms, it is in the cache (and asked for as the button goes down)
        if (ctx.t0 === null) {
          if (ctx.texAt === null && t < 400) return;
          ctx.t0 = t; ctx.swap = t + ctx.T - 90;
          if (ctx.lift) ctx.lift();
        }
        if (ctx.t2 === null) {
          let x = t - ctx.t0;
          if (ctx.aborted) {
            if (ctx.backAt === null) { ctx.backAt = t; ctx.x1 = Math.min(x, ctx.T); ctx.D = t + 480; }
            const u = (t - ctx.backAt) / 1000, w = M.back;
            x = Math.max(0, (ctx.x1 + (0.5 * 1000 + w * ctx.x1) * u) * Math.exp(-w * u)) * (1 - smooth(300, 450, t - ctx.backAt));
            // back in its place: the reel shows it again before the sheet goes
            if (x < 0.5 && ctx.lift) { ctx.lift = null; ctx.rc.R.morph = { frame: -1e6, k: 0, rect: [0, 0, 1, 1], others: 1, crop: [0, 0, 1, 1], ribbon: 0 }; ctx.rc.R.render(ctx.pos); }
          }
          const fly = clamp(x / ctx.T, 0, 1);
          const deep = ctx.side ? 1 : 1 - smooth(0.25, 0.8, fly);
          if (ctx.mounted && !ctx.aborted && x >= ctx.T) { ctx.wait += dt; ctx.air = smooth(M.air, M.air + 900, ctx.wait); }
          draw(ctx, { fly: true, t: x, g: 0, clock: ctx.clock, air: ctx.air, page: ctx.page, sun: ctx.side ? 0.32 : 0.15, soft: ctx.side ? 2.6 : lerp(0.6, 3, fly), dark: (ctx.side ? 0.3 : 0.5 * smooth(0, 0.1, fly) * (1 - smooth(0.62, 1, fly))), deep: 0.72, lit: ctx.side ? 1 : smooth(0, 130, x), film: ctx.film * (1 - smooth(60, 330, x)) });
          if (ctx.mounted && ctx.a && ctx.a.tick(t, x >= ctx.T - 110, x >= ctx.T - 40)) { ctx.t2 = t; ctx.D = t + ctx.out; }
          return;
        }
        const u = t - ctx.t2;
        draw(ctx, { t: t - ctx.t0, g: Math.max(hand(ctx, u), 1e-4), clock: ctx.clock, air: ctx.air, page: F, sun: 0.42, soft: 2.2, dark: 0.36 * smooth(0, 90, u), deep: lerp(0.56, 0.86, smooth(0, 160, u)), lit: 1 });
      },
    };
  }

  /* What can go wrong with the graphics card. No WebGL2 (or a shader it refuses): the curtain the site has today. The
     context lost on the way: the page changes at once with nothing over it, and never ends before it has changed. */
  let broken = false;
  function able() {
    if (broken) return false;
    try { return !!glass(); } catch (e) { broken = true; if (e.message !== 'no webgl2') console.warn(e); return false; }
  }
  function guard(d, key) {
    return {
      dur: d.dur,
      back: d.back,
      begin(ctx) {
        if (able()) { d.begin(ctx); return; }
        ctx.fb = SQUARES[key]; ctx.fb.begin(ctx);
      },
      mounted(ctx) { (ctx.fb || d).mounted(ctx); },
      frame(t, ctx) {
        if (ctx.fb) { ctx.fb.frame(t, ctx); return; }
        if (G.gl.isContextLost()) { if (ctx.mounted || ctx.aborted) ctx.D = t; else ctx.swap = 0; return; }
        d.frame(t, ctx);
      },
      end(ctx) { if (ctx.fb && ctx.fb.end) ctx.fb.end(ctx); },
    };
  }

  TR.squares = SQUARES;
  TR.voile = { project: guard(def(false), 'project'), next: guard(def(true), 'next') };
  Object.assign(TR.by, TR.voile);
})();
