/* The portfolio's Contact page, « L'empreinte », v3 (December 2026). Edited here directly; contact-letter.js holds the
   letter's press and the fold.
   The page is a sheet of thick mould-made cotton on a desk by a south window, in the light of Metz: the sun (NOAA
   position) throws the window's patch across it, hour by hour; after dusk a desk lamp takes over.
   home: a monumental @ hot-foil stamped in Corail metal, which mirrors the covers of the reel (media/contact/reflets.webp,
   built by outils/reflets.mjs). A click strikes it and copies the address.
   letter: the cotton lets go of the @, the visitor writes on the sheet, each character is struck in ink.
   sealed: the sheet folds like a locked letter, the @ seals it; the mail app (or the clipboard) takes it from there.
   WebGL2, drawn on demand only: no frame at rest. The paper's fine relief is baked once per canvas size.
   Without WebGL the same page works in CSS, the letter as plain text. Nothing is sent or stored by the page.
   Capture parameters: ?heure=HH:MM forces Metz's time, ?arrivee=0..1 freezes the shutters, ?gl=0 shows the CSS fallback,
   ?mesure=1 records GPU times. Review: window.EMPREINTE.setHeure('HH:MM' | null). */
(function () {
  'use strict';

  /* ---------- What the piste took from the review bench's kit (kit.js), on the portfolio's page ---------- */
  const CK = (function () {
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ICONS = {
      arrow: '<path d="M7 17 17 7"/><path d="M8.5 7H17v8.5"/>',
      copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
      check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    };
    const ico = (n, cls = 'ico') => `<svg class="${cls}${n === 'arrow' ? ' go' : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
    const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
    function toast(msg) {
      const t = document.getElementById('toast');
      if (!t) return;
      t.textContent = msg;
      t.classList.add('is-on');
      clearTimeout(toast.t);
      toast.t = setTimeout(() => t.classList.remove('is-on'), 2200);
    }
    async function copy(text, opts = {}) {
      const { select = null, quiet = false, done = window.I18N.t('Email address copied'), fallback = window.I18N.t('Address selected, now copy it') } = opts;
      try { await navigator.clipboard.writeText(text); if (!quiet) toast(done); return true; }
      catch (e) {
        if (select) { const r = document.createRange(); r.selectNodeContents(select); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
        if (!quiet) toast(fallback);
        return false;
      }
    }
    const mailto = () => 'mailto:' + window.SITE.email;
    // the portfolio always sets data-theme (light unless the visitor chose dark) and says so with mg:theme
    const isDark = () => document.documentElement.dataset.theme === 'dark';
    function onTheme(fn) { document.addEventListener('mg:theme', fn); return () => document.removeEventListener('mg:theme', fn); }
    const token = (name, el = document.documentElement) => getComputedStyle(el).getPropertyValue(name).trim();
    return { esc, ico, ICONS, get REDUCE() { return mqReduce.matches; }, toast, copy, mailto, isDark, onTheme, token };
  })();

  const QS = new URLSearchParams(location.search);
  const LAT = 49.1193, LON = 6.1757;
  const RAD = Math.PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const mix3 = (a, b, t) => [0, 1, 2].map((i) => mix(a[i], b[i], t));

  /* ---------- The sun over Metz: NOAA's solar position equations ---------- */
  function solar(ms) {
    const T = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
    const L0 = (((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360) + 360) % 360;
    const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const Mr = M * RAD;
    const C = Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) + Math.sin(3 * Mr) * 0.000289;
    const om = (125.04 - 1934.136 * T) * RAD;
    const lam = (L0 + C - 0.00569 - 0.00478 * Math.sin(om)) * RAD;
    const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    const eps = (eps0 + 0.00256 * Math.cos(om)) * RAD;
    const decl = Math.asin(Math.sin(eps) * Math.sin(lam));
    const y = Math.tan(eps / 2) ** 2, L0r = L0 * RAD;
    const eqt = (4 / RAD) * (y * Math.sin(2 * L0r) - 2 * e * Math.sin(Mr) + 4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) - 0.5 * y * y * Math.sin(4 * L0r) - 1.25 * e * e * Math.sin(2 * Mr));
    return { decl, eqt };
  }
  /* Azimuth (degrees from north, clockwise) and apparent elevation (with NOAA's refraction) at an instant. */
  function sunAt(ms) {
    const { decl, eqt } = solar(ms);
    const utcMin = (((ms % 86400000) + 86400000) % 86400000) / 60000;
    let tst = (utcMin + eqt + 4 * LON) % 1440;
    if (tst < 0) tst += 1440;
    const ha = tst / 4 - 180;
    const lat = LAT * RAD;
    const cz = clamp(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha * RAD), -1, 1);
    const zen = Math.acos(cz);
    const den = Math.cos(lat) * Math.sin(zen);
    let az = 180;
    if (Math.abs(den) > 1e-9) {
      const a = Math.acos(clamp((Math.sin(lat) * cz - Math.sin(decl)) / den, -1, 1)) / RAD;
      az = ha > 0 ? (a + 180) % 360 : (540 - a) % 360;
    }
    const el0 = 90 - zen / RAD;
    let r = 0;
    if (el0 <= 85) {
      const te = Math.tan(el0 * RAD);
      if (el0 > 5) r = 58.1 / te - 0.07 / te ** 3 + 0.000086 / te ** 5;
      else if (el0 > -0.575) r = 1735 + el0 * (-518.2 + el0 * (103.4 + el0 * (-12.79 + el0 * 0.711)));
      else r = -20.772 / te;
    }
    return { az, el: el0 + r / 3600 };
  }
  /* The UTC instant of a Metz calendar day when the sun's centre reaches a zenith angle (sign -1 morning, +1 evening). */
  function crossAt(y, m, d, zen, sign) {
    const day0 = Date.UTC(y, m - 1, d);
    let t = day0 + 12 * 3600000;
    for (let k = 0; k < 3; k++) {
      const { decl, eqt } = solar(t);
      const lat = LAT * RAD;
      const c = Math.cos(zen * RAD) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl);
      if (c < -1 || c > 1) return null;
      const noon = 720 - 4 * LON - eqt;
      t = day0 + (noon + sign * 4 * Math.acos(c) / RAD) * 60000;
    }
    return t;
  }
  /* A day's events: civil dawn and dusk (zenith 96°), the blue hour's middle (95°), sunrise and sunset (90.833°). */
  function eventsOn(y, m, d) {
    return {
      dawn: crossAt(y, m, d, 96, -1), rise: crossAt(y, m, d, 90.833, -1),
      set: crossAt(y, m, d, 90.833, 1), dusk: crossAt(y, m, d, 96, 1), blue: crossAt(y, m, d, 95, 1),
    };
  }

  /* ---------- Metz's wall clock ---------- */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' });
  function wall(ms) {
    const p = {};
    for (const x of fmt.formatToParts(new Date(ms))) p[x.type] = x.value;
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
  }
  const offsetMin = (ms) => { const w = wall(ms); return Math.round((Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s) - ms) / 60000); };
  // a time in a sentence, kept on the line of the word before it
  const I18N = window.I18N, say = I18N.t;      // the page's two languages (i18n.js)
  const hm = (ms) => { const w = wall(ms); return '\u00a0' + I18N.time(w.h, w.mi); };
  /* 'HH:MM' -> today's instant in Metz at that time. */
  function instantOf(hhmm) {
    const q = /^(\d{1,2})[:h](\d{2})$/.exec(hhmm || '');
    if (!q || +q[1] > 23 || +q[2] > 59) return null;
    const w = wall(Date.now());
    const guess = Date.UTC(w.y, w.m - 1, w.d, +q[1], +q[2]);
    return guess - offsetMin(guess) * 60000;
  }

  /* ---------- The light at an instant: the sun's course over Metz, then the desk lamp ----------
     The patch follows the sun's real azimuth and elevation. Two liberties: around the solstice the sun rises and sets
     behind the window's wall, so the day's arc is eased to the 66 degrees the window sees on either side (the panes
     never leave the sheet by day); and the last sun stays at 2.2 degrees while the twilight hands over to the lamp. */
  const ARC = 66, LAST = 2.2;
  function lightAt(t) {
    const w = wall(t), ev = eventsOn(w.y, w.m, w.d), s = sunAt(t);
    const half = ev.rise != null ? Math.max(Math.abs(sunAt(ev.rise).az - 180), Math.abs(sunAt(ev.set).az - 180)) : 90;
    const az = 180 + clamp((s.az - 180) * Math.min(1, ARC / half), -ARC, ARC);
    const night = sstep(-1.2, -6.2, s.el);
    return { t, mode: s.el > -0.833 ? 'day' : night < 0.5 ? 'evening' : 'night', az, el: Math.max(s.el, LAST), night, ev };
  }
  function nextRise(t, ev) {
    if (ev.rise == null || t <= ev.rise) return ev.rise;
    const n = wall(t + 86400000);
    return eventsOn(n.y, n.m, n.d).rise;
  }
  function captionOf(t, L) {
    const rise = nextRise(t, L.ev);
    const up = rise == null ? '' : say(' Sunrise at{0}.', hm(rise));
    let s;
    if (L.mode === 'day') s = say('The light on this page follows the sun over Metz.') + say(' It sets at{0}.', hm(L.ev.set));
    else if (L.mode === 'night') s = say('It’s dark in Metz, so I’ve turned on the desk lamp.') + up;
    else s = t < L.ev.rise ? say('The sun rises over Metz at{0}.', hm(L.ev.rise)) : say('The sun has just set over Metz.') + up;
    // a visitor on another clock: theirs and mine, side by side
    if (offsetMin(t) !== -new Date(t).getTimezoneOffset()) {
      const d = new Date(t);
      s += say(' It’s {0} where you are and{1} here.', I18N.time(d.getHours(), d.getMinutes()), hm(t));
    }
    return s;
  }
  const lerpObj = (a, b, t) => { const o = {}; for (const k in b) o[k] = Array.isArray(b[k]) ? b[k].map((v, i) => mix(a[k][i], v, t)) : mix(a[k], b[k], t); return o; };
  // a scene whose exposure is already in its lights: two of them can be crossed without burning the sheet
  function exposed(s) {
    for (const k of ['sunC', 'skyC', 'lampC', 'amb', 'room']) s[k] = s[k].map((c, i) => c * s.expo[i]);
    s.expo = [1, 1, 1];
    return s;
  }
  // the day's light and the lamp's, crossed by the twilight
  function sceneAt(Lt, G, M) {
    if (Lt.night <= 0) return exposed(scene({ ...Lt, lamp: 0 }, G, M));
    if (Lt.night >= 1) return exposed(scene({ ...Lt, lamp: 1 }, G, M));
    return lerpObj(exposed(scene({ ...Lt, lamp: 0 }, G, M)), exposed(scene({ ...Lt, lamp: 1 }, G, M)), Lt.night);
  }

  /* ---------- Shaders ---------- */
  const VS = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const NOISE = `
// integer hash (PCG-like): a sine hash loses precision on large coordinates and draws bands
float hash(vec2 p) { uvec2 q = uvec2(ivec2(floor(p)) + 32768); uint v = q.x * 1664525u + q.y * 1013904223u; v ^= v >> 16u; v *= 0x7feb352du; v ^= v >> 15u; v *= 0x846ca68bu; v ^= v >> 16u; return float(v) * (1.0 / 4294967295.0); }
vec2 grd(vec2 i) { float a = hash(i) * 6.2831853; return vec2(cos(a), sin(a)); }
// gradient noise with its derivatives (value noise shows its grid under raking light)
vec3 gnd(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  vec2 ga = grd(i), gb = grd(i + vec2(1, 0)), gc = grd(i + vec2(0, 1)), gd = grd(i + vec2(1, 1));
  float va = dot(ga, f), vb = dot(gb, f - vec2(1, 0)), vc = dot(gc, f - vec2(0, 1)), vd = dot(gd, f - vec2(1, 1));
  float k = va - vb - vc + vd;
  float v = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
  vec2 d = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) + du * (vec2(vb - va, vc - va) + u.yx * k);
  return vec3(v, d);
}
const mat2 R1 = mat2(0.8, -0.6, 0.6, 0.8), R2 = mat2(0.28, -0.96, 0.96, 0.28);
`;

  /* The paper's fine relief, baked once per canvas size: the felt of a mould-made sheet and its couched fibres.
     Output (RGBA8): slope x and y (0.5 = flat, full range +-SLOPE css px per css px), albedo, felt height. */
  const SLOPE = 0.9;
  const FS_BAKE = `#version 300 es
precision highp float;
precision highp int;
uniform float uDpr, uOct, uFelt, uFib;
out vec4 o;
${NOISE}
// the felt: its 1 mm tooth, a finer weave, the grain of the pulp (css px); value and slope
vec3 felt(vec2 q) {
  vec3 a = gnd(q / 10.0 + 3.1); a.yz /= 10.0;
  vec3 b = gnd(R1 * q / 4.4 + 7.7); b.yz = transpose(R1) * b.yz / 4.4;
  vec3 c = gnd(R2 * q / 2.0 + 1.3); c.yz = transpose(R2) * c.yz / 2.0;
  vec3 d = gnd(R1 * q / 1.05 + 5.2); d.yz = transpose(R1) * d.yz / 1.05;
  return 0.50 * a + 0.30 * b + 0.17 * c + 0.07 * uOct * d;
}
// couched fibres: short bent strands lying in the surface, a little raised and a little lighter
vec3 fibres(vec2 q, out float lift) {
  const float C = 5.0;
  vec2 ci = floor(q / C);
  vec3 acc = vec3(0.0);
  lift = 0.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 c = ci + vec2(float(i), float(j));
    if (hash(c + 711.0) > 0.78) continue;
    vec2 ctr = (c + vec2(hash(c + 13.0), hash(c + 29.0))) * C;
    float a = hash(c + 47.0) * 3.14159265;
    float hl = 0.5 * (3.0 + 14.0 * pow(hash(c + 61.0), 1.8));
    vec2 dir = vec2(cos(a), sin(a)), nrm = vec2(-dir.y, dir.x);
    vec2 dq = q - ctr;
    float t = dot(dq, dir);
    if (abs(t) > hl) continue;
    float tt = t / hl;
    float bend = (hash(c + 83.0) - 0.5) * 0.7 * hl;
    float off = dot(dq, nrm) - bend * (1.0 - tt * tt);
    float wid = 0.5 + 0.4 * hash(c + 97.0);
    float x = off / wid;
    if (abs(x) >= 1.0) continue;
    float taper = smoothstep(hl, hl - 1.4, abs(t));
    float k = 1.0 - x * x;
    float ht = (0.3 + 0.7 * hash(c + 101.0)) * taper;
    acc.x += ht * k * k;
    acc.yz += ht * (2.0 * k * (-2.0 * x / wid)) * (nrm + bend * 2.0 * tt / hl * dir);
    lift += ht * k;
  }
  return acc;
}
void main() {
  vec2 base = gl_FragCoord.xy;   // the texture's first row is the top of the sheet: a taller one serves a shorter page
  vec2 sl = vec2(0.0);
  float alb = 0.0, fh = 0.0;
  // supersampled once and for all: no aliasing of the fibres at density 1
  int N = uDpr < 1.5 ? 4 : 2;
  for (int k = 0; k < 4; k++) {
    if (k >= N) break;
    vec2 j = N == 4 ? vec2(float(k & 1), float(k >> 1)) * 0.5 - 0.25 : vec2(float(k) * 0.5 - 0.25, 0.25 - float(k) * 0.5) * 0.7;
    vec2 q = (base + j) / uDpr;
    vec3 f = felt(q);
    float lift;
    vec3 b = fibres(q, lift);
    sl += uFelt * f.yz + uFib * b.yz;
    alb += 0.022 * (0.6 * gnd(q / 46.0 + 11.0).x + 0.4 * gnd(R2 * q / 17.0 + 5.0).x) + 0.02 * uFib / 0.12 * min(lift, 1.2);
    fh += 0.5 + 0.9 * f.x;
  }
  sl /= float(N); alb /= float(N); fh /= float(N);
  float dth = (hash(gl_FragCoord.xy + 5.0) - 0.5) / 255.0;
  o = vec4(clamp(0.5 + sl / (2.0 * ${SLOPE.toFixed(2)}) + dth, 0.0, 1.0), clamp(0.5 + alb * 5.0 + dth, 0.0, 1.0), clamp(fh + dth, 0.0, 1.0));
}`;

  const FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uPT;   // the plate: height at full press (css px), its slope x and y, signed distance (css px, > 0 inside)
uniform sampler2D uET;   // the covers of the reel, blurred (the foil mirrors them)
uniform sampler2D uFT;   // the paper's fine relief, baked at the canvas's pixels
uniform vec2 uRes;
uniform float uDpr;
uniform vec4 uPlate;     // the plate texture's rectangle, css px: x0 y0 w h
uniform vec4 uAt;        // the foil's box (css px: x0 y0 x1 y1)
uniform float uFade;     // the sheet fades into the page under the header (css px)
uniform float uPress, uFoil, uInk, uDepth, uBev;
uniform vec3 uSunL, uSunC;   // toward the sun (x right, y down, z up); colour x intensity
uniform float uSunA;         // the sun's apparent radius in the relief's shadows (tan)
uniform float uOpen;          // the shutters: 0 closed, 1 open (the window's panes widen from the mullion)
uniform vec4 uGW, uGB, uGP;  // the window: opening (u0 u1 v0 v1), bars (mullion u, half width, transom v, half height),
uniform float uGX, uGPen;    //   projection (wall y, unit, shear, tan of the elevation); its centre x; its penumbra
uniform vec3 uSkyP, uSkyC;   // the window's centre (css px, z above the sheet); the sky's light at the reference point
uniform vec2 uSkyF;          // the sky's falloff away from the wall and along it
uniform vec3 uLampP, uLampC;  // the lamp: its bulb (css px, z above the sheet), colour x intensity
uniform vec4 uLampK;          // its reflector throws forward (1/cos^k); the shade's rim cuts the pool: y at the lamp's x, curvature, softness
uniform float uLampA;
uniform vec3 uAmb, uRoom;    // the room's bounce; what the foil mirrors overhead
uniform vec3 uPaper, uDesk, uCoral, uInkC;
uniform vec3 uExpo;
uniform float uKnee, uFine, uCockle, uSheen, uRough;
uniform float uCovK;         // the covers' part in the reflections
uniform vec2 uCovO, uCovS;   // where they hang (css px), the size of their wall
uniform float uGoboK;        // below 0: the window's patch as it falls; 0 or 1: none of it, all of it (for the fold)
uniform float uWipe;         // the foil's passage along the light: 0 to 1 it leaves the sheet, 0 to -1 it is laid on it
uniform vec4 uWet[24];       // the characters just struck: left, right, baseline (css px), how fresh
uniform int uWetN;
uniform float uWetS;         // their size
uniform vec3 uCovZ;          // a small print mirrors the covers from closer: its centre, how much closer
out vec4 o;
${NOISE}
vec4 plate(vec2 q) {
  vec2 uv = (q - uPlate.xy) / uPlate.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0, 0.0, 0.0, -64.0);
  return textureLod(uPT, uv, 0.0);
}
float plateH(vec2 q) { vec2 uv = (q - uPlate.xy) / uPlate.zw; return (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? 0.0 : uPress * textureLod(uPT, uv, 0.0).r; }
float plateS(vec2 q) { vec2 uv = (q - uPlate.xy) / uPlate.zw; return (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? -64.0 : textureLod(uPT, uv, 0.0).a; }
float inBox(vec2 p, vec4 b) { return step(b.x, p.x) * step(p.x, b.z) * step(b.y, p.y) * step(p.y, b.w); }
float sst(float x, float r) { return smoothstep(-r, r, x); }
// a band of half width w around 0, seen through a blur of radius r: the box convolved, so a thin bar fades as it blurs
float band(float x, float w, float r) { return sst(x + w, r) - sst(x - w, r); }
float rectSoft(vec2 q, vec4 b, float r) { return (sst(q.x - b.x, r) - sst(q.x - b.z, r)) * (sst(q.y - b.y, r) - sst(q.y - b.w, r)); }

// the window's opening across (u0, u1): the shutters fold back from the mullion, each leaf uncovering its pane
vec2 openU() { float k = uOpen; return vec2(mix(uGB.x, uGW.x, k), mix(uGB.x, uGW.y, k)); }
// the window's patch: how much of the sun a point of the sheet sees through the opening, between the bars
float gobo(vec2 p) {
  float d = (p.y - uGP.x) / uGP.y;
  if (d <= 0.0) return 0.0;
  float u = (p.x - uGX) / uGP.y + d * uGP.z;
  float v = d * uGP.w;
  float r = d * uGPen + 0.003;       // the farther from the window, the softer
  vec2 wu = openU();
  float m = band(u - 0.5 * (wu.x + wu.y), 0.5 * (wu.y - wu.x), r) * band(v - 0.5 * (uGW.z + uGW.w), 0.5 * (uGW.w - uGW.z), r);
  m *= 1.0 - band(u - uGB.x, uGB.y, r);
  m *= 1.0 - band(v - uGB.z, uGB.w, r);
  return m;
}
// the sky through the window: brightest near the wall, falling off away from it and along it
float skyFall(vec2 p) {
  vec2 q = vec2((p.x - uSkyP.x) / uSkyF.y, (p.y - uSkyP.y) / uSkyF.x);
  return 1.0 / ((1.0 + q.y * q.y) * sqrt(1.0 + q.x * q.x));
}
// the fine relief under a light: a bounded relative change, so raking light raises the grain without turning it to stucco
float fineMod(vec2 g, vec3 L, float amp) {
  float x = -dot(g, L.xy) / max(L.z, 0.03);
  return 1.0 + amp * tanh(x / amp);
}
// light seen from a point at the bottom of the impression: through the flat floor by the distance field, then across
// the bevel in fine steps; the clearance over the wall gives a penumbra as wide as the light (no noise, no streaks)
float vis(vec2 p, float h, vec3 L, float tanA) {
  if (h > -0.02 || L.z <= 0.0) return 1.0;
  float lxy = length(L.xy);
  if (lxy < 1e-4) return 1.0;
  vec2 d = L.xy / lxy;
  float rise = L.z / lxy;
  float t = 0.0, hb = 0.5 * uBev;
  for (int i = 0; i < 10; i++) {
    float st = plateS(p + d * t) - hb;
    if (st < 0.3) break;
    t += st;
  }
  float res = 1e3;
  // fine steps, started on a fixed lattice along the ray so neighbouring pixels sample the wall alike (no stair-steps)
  float dt = 0.22 * max(1.0, uBev / 7.0);   // a deep impression: longer steps, the wall is as much wider
  t = max(0.0, floor(t / dt) * dt - dt);
  for (int i = 0; i < 48; i++) {
    float hr = h + rise * t;
    if (hr > 0.2 * uDepth * uPress + 0.05) break;
    float hq = plateH(p + d * t);
    // only what stands above the point occludes it: the floor it starts on is not a wall (counting it drew a
    // darker band of fixed width along every wall, read as an inline)
    if (hq > h + 0.015) res = min(res, (hr - hq) / (t * tanA + 0.55 * rise + 0.02));
    t += dt;
  }
  return smoothstep(-1.0, 1.0, res);
}
float ggx(float nh, float a) { float a2 = a * a; float d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
// a light's specular lobe (scalar, without Fresnel), stretched along the foil's grain when an > 0
float lobe(vec3 n, vec3 L, float rough, float an) {
  vec3 Hh = normalize(L + vec3(0, 0, 1));
  float nl = max(dot(n, L), 0.0);
  if (nl <= 0.0) return 0.0;
  float nh = max(dot(n, Hh), 0.0), nv = max(n.z, 0.25);
  float a = rough * rough;
  float D = ggx(nh, a);
  if (an > 0.0) {
    vec3 t = normalize(vec3(1, 0, 0) - n * n.x), b = cross(n, t);
    float ax = a * (1.0 - 0.5 * an), ay = a * (1.0 + 0.8 * an);
    float th = dot(t, Hh), bh = dot(b, Hh);
    float dd = th * th / (ax * ax) + bh * bh / (ay * ay) + nh * nh;
    D = mix(D, 1.0 / (3.14159 * ax * ay * dd * dd), an);
  }
  float kk = a * 0.5;
  float G = (nl / (nl * (1.0 - kk) + kk)) * (nv / (nv * (1.0 - kk) + kk));
  return D * G / (4.0 * nv);
}
float lum3(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// a long shoulder above the knee: the sun's patch keeps its grain instead of burning to white
vec3 tone(vec3 x) { vec3 k = vec3(uKnee); vec3 u = max(x - k, 0.0); return mix(x, k + u / (1.0 + u / (1.0 - k)), step(k, x)); }
vec3 enc(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float sheet = smoothstep(0.0, uFade, p.y);
  if (sheet <= 0.0) { o = vec4(enc(uDesk), 1.0); return; }

  // ---- matter
  vec4 F = texelFetch(uFT, ivec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), 0);
  vec2 gf = (F.xy - 0.5) * ${(2 * SLOPE).toFixed(2)};
  float albF = 1.0 + (F.z - 0.5) * 0.2;
  float feltH = F.w;
  vec4 P = plate(p);
  float s = P.w;
  float h = uPress * P.x;
  vec2 gm = uPress * P.yz;
  float pr = clamp(-P.x / max(uDepth, 1e-3), 0.0, 1.0) * clamp(uPress, 0.0, 1.0);
  // the sheet's cockle: long low waves, seen only when the light rakes
  vec3 c1 = gnd(p / 300.0 + 4.7), c2 = gnd(R2 * p / 120.0 + 8.1);
  vec2 gc = uCockle * (c1.yz / 300.0 + 0.4 * (transpose(R2) * c2.yz) / 120.0);
  float inAt = inBox(p, uAt);
  // the print's edge: one pixel of the screen, with the faintest tooth of the cotton in it
  float rag = gnd(p / 2.1 + 17.0).x;
  float foil = uFoil * inAt * clamp((s + 0.05 * rag) * uDpr + 0.5, 0.0, 1.0);
  float edge = 0.0;
  if (uWipe != 0.0 && foil > 0.0) {
    // it crosses the print along the light, the cotton's tooth breaking its edge
    vec2 w = (p - uPlate.xy) / uPlate.zw;
    float front = 0.66 * w.x + 0.34 * w.y + 0.03 * gnd(p / 30.0 + 5.0).x + 0.012 * gnd(p / 5.0 + 9.0).x;
    float x = front - mix(-0.12, 1.04, abs(uWipe)), k = smoothstep(0.0, 0.09, x);
    foil *= uWipe > 0.0 ? k : 1.0 - k;
    edge = 4.0 * k * (1.0 - k);
  }
  float ink = uInk * (1.0 - inAt) * clamp((s + 0.1 * uBev + 0.04 * rag) * uDpr * 0.9 + 0.5, 0.0, 1.0);
  // the press flattens the felt; the ink film fills its valleys; the foil irons it down
  float keep = mix(1.0, 0.36, pr);
  keep = mix(keep, 0.5, ink);
  keep = mix(keep, 0.16, foil);
  vec2 gF = uFine * keep * gf;
  vec3 n = normalize(vec3(-(gm + gc), 1.0));
  vec3 nS = normalize(vec3(-gm, 1.0));   // the sky is too broad to show the cockle
  vec3 alb = uPaper * albF * (1.0 - 0.035 * pr);
  // opaque white ink, a little irregular at 1:1: thinner where the felt stands proud, a touch denser at the edges
  float mot = 0.55 * gnd(p / 7.0 + 23.0).x + 0.3 * gnd(R1 * p / 2.4 + 41.0).x;
  float inkA = ink * clamp(0.978 + 0.016 * mot - 0.035 * smoothstep(0.75, 0.98, feltH) + 0.02 * smoothstep(1.2, 0.2, s), 0.0, 1.0);
  // fresh ink is darker, and wet
  float wet = 0.0;
  if (inkA > 0.01) for (int i = 0; i < 24; i++) {
    if (i >= uWetN) break;
    vec4 c = uWet[i];
    wet = max(wet, c.w * step(c.x, p.x) * step(p.x, c.y) * step(c.z - 0.98 * uWetS, p.y) * step(p.y, c.z + 0.34 * uWetS));
  }
  alb = mix(alb, uInkC * (1.0 - 0.5 * wet * step(lum3(uInkC), 0.3)), inkA);
  vec3 P3 = vec3(p, h);
  float ao = 1.0 - 0.09 * pr * (1.0 - smoothstep(0.0, 2.6 * uBev, s));

  // ---- light
  vec3 E = vec3(0.0), S = vec3(0.0);
  // the sky, a large soft source at the window
  vec3 Ls = normalize(uSkyP - P3);
  // a window's sky is a broad but directional light: it models the walls like a portrait lit by a window
  float skyN = (0.12 + 0.88 * max(dot(nS, Ls), 0.0)) / (0.12 + 0.88 * Ls.z);
  float skyV = h < -0.02 ? mix(1.0, vis(p, h, Ls, 0.28), 0.75) : 1.0;
  E += uSkyC * skyFall(p) * skyN * skyV * fineMod(gF, Ls, 0.14) * ao;
  // the room's bounce
  E += uAmb * ao * (0.8 + 0.2 * nS.z);
  // the sun through the window
  vec3 sunLit = vec3(0.0);
  if (uSunC.r + uSunC.g + uSunC.b > 0.0) {
    float g = uGoboK < 0.0 ? gobo(p) * smoothstep(0.0, 0.3, uOpen) : uGoboK;
    if (g > 0.0005) {
      // in the hollows, a sun lower than 12 deg would leave only thin lit wedges between long shadows (it reads as
      // hatching): the hollows' shadows take the sun at 12 deg at least, the paper keeps the true raking light
      vec3 sunH = uSunL.z < 0.2079 ? vec3(normalize(uSunL.xy + 1e-6) * 0.9781, 0.2079) : uSunL;
      float v = vis(p, h, sunH, uSunA);
      sunLit = uSunC * g * v;
      E += sunLit * max(dot(n, uSunL), 0.0) * fineMod(gF, uSunL, 0.34);
    }
  }
  // the desk lamp: inverse square, the shade's soft cut
  vec3 Ll = vec3(0, 0, 1), lampLit = vec3(0.0);
  if (uLampC.r + uLampC.g + uLampC.b > 0.0) {
    vec3 lv = uLampP - P3;
    float r2 = dot(lv, lv);
    Ll = lv * inversesqrt(r2);
    float dx = p.x - uLampP.x;
    float yc = uLampK.y - uLampK.z * dx * dx;
    float beam = pow(max(Ll.z, 0.05), -uLampK.x) * smoothstep(yc + uLampK.w, yc - uLampK.w, p.y);
    if (beam > 0.0) {
      float v = vis(p, h, Ll, uLampA);
      lampLit = uLampC * beam / r2 * v;
      E += lampLit * max(dot(n, Ll), 0.0) * fineMod(gF, Ll, 0.38);
    }
  }
  // the cotton's sheen (black cotton shows its relief by it), the ink's slight gloss
  vec3 nF = normalize(vec3(-(gm + gc + 0.5 * gF), 1.0));
  float rough = mix(uRough, mix(0.64, 0.34, wet), inkA);
  float sheen = mix(uSheen, mix(0.35, 0.22, wet), inkA);
  // the window, or the lamp, in the wet ink: along its bevels, as they turn to it
  if (wet > 0.0) {
    vec3 hv = normalize(normalize(uSkyP - P3) + vec3(0.0, 0.25, 1.0)), hl = normalize(Ll + vec3(0.0, 0.25, 1.0));
    S += wet * inkA * (9.0 * uSkyC * skyFall(p) * pow(max(dot(nF, hv), 0.0), 34.0) + (dot(lampLit, vec3(1.0)) > 0.0 ? 7.0 * lampLit * pow(max(dot(nF, hl), 0.0), 34.0) : vec3(0.0)));
  }
  S += sunLit * lobe(nF, uSunL, rough, 0.0) + lampLit * lobe(nF, Ll, rough, 0.0);
  vec3 col = alb * E + 0.04 * sheen * S;

  // ---- the foil: a coral metal mirrors the room, the window or the lamp's shade, and the lights themselves
  if (foil > 0.0) {
    // a photograph of a desk is taken from in front of it: the foil mirrors what lies toward the window
    vec3 V = normalize(vec3(0.0, 0.62, 1.0));
    float lit = dot(uRoom, vec3(0.2126, 0.7152, 0.0722));
    vec3 env = vec3(0.0), spec = vec3(0.0);
    // four looks inside the pixel: a polished bevel turns so fast that a single one draws saw teeth
    for (int k = 0; k < 4; k++) {
      vec2 q = p + (k == 0 ? vec2(-0.125, -0.375) : k == 1 ? vec2(0.375, -0.125) : k == 2 ? vec2(0.125, 0.375) : vec2(-0.375, 0.125)) / uDpr;
      vec2 gq = uPress * plate(q).yz;
      float flatK = 1.0 - smoothstep(0.05, 0.6, length(gq));   // the floor of the print, against its walls
      // the foil lies over the cotton like a skin: long soft swells, a finer orange peel, the felt barely through it
      vec3 w1 = gnd(q / 34.0 + 31.0), w2 = gnd(R1 * q / 11.0 + 12.0), w3 = gnd(R2 * q / 3.4 + 57.0);
      vec2 gG = 0.16 * w1.yz / 34.0 + 0.03 * (transpose(R1) * w2.yz) / 11.0 + 0.012 * (transpose(R2) * w3.yz) / 3.4;
      vec2 gk = gq + gc + (0.35 + 0.65 * flatK) * gG + 0.04 * gf;
      vec3 nf = normalize(vec3(-gk, 1.0));
      vec3 R = reflect(-V, nf);
      // the room as the foil sees it: the ceiling, darker walls; the window itself on the wall beyond the top edge,
      // its cross softened by the satin finish (more along the roll's grain); the lamp's shade at night
      vec3 Ws = normalize(uSkyP - P3);
      float up = 0.45 + 0.55 * smoothstep(-0.2, 1.0, R.z);
      vec3 e = uRoom * up * (1.0 + 0.8 * dot(R.xy, normalize(Ws.xy + 1e-5)));
      if (R.y < -0.02) {
        float t = (uGP.x - P3.y) / R.y;
        vec2 qw = vec2((P3.x + R.x * t - uGX) / uGP.y, (P3.z + R.z * t) / uGP.y);
        float r = 0.06 + 0.2 * t / uGP.y;
        vec2 wu = openU();
        float wv = band(qw.x - 0.5 * (wu.x + wu.y), 0.5 * (wu.y - wu.x), 1.8 * r) * band(qw.y - 0.5 * (uGW.z + uGW.w), 0.5 * (uGW.w - uGW.z), r);
        wv *= (1.0 - band(qw.x - uGB.x, uGB.y, 1.8 * r)) * (1.0 - band(qw.y - uGB.z, uGB.w, r));
        e += uSkyC * wv * 2.2;
      }
      if (uLampC.r + uLampC.g + uLampC.b > 0.0) {
        float aL = acos(clamp(dot(R, Ll), -1.0, 1.0));
        e += uLampC / dot(uLampP - P3, uLampP - P3) * exp(-aL * aL / 0.07) * 2.6;
      }
      // the covers of the reel, hung over the sheet: what the polished foil mirrors, softened along its roll. The metal
      // keeps its own hue: a cover gives its light, and a part of its colour
      if (uCovK > 0.0) {
        vec2 cuv = (uCovZ.xy + (q - uCovZ.xy) * uCovZ.z + R.xy / max(R.z, 0.2) * 420.0 + uCovO) / uCovS;
        float bl = mix(3.6, 2.7, flatK);
        vec3 cov = 0.5 * textureLod(uET, cuv, bl).rgb + 0.25 * textureLod(uET, cuv + vec2(0.018, 0.004), bl + 0.5).rgb + 0.25 * textureLod(uET, cuv - vec2(0.018, 0.004), bl + 0.5).rgb;
        float cl = dot(cov, vec3(0.2126, 0.7152, 0.0722));
        e = mix(e, e * 0.26 + lit * (0.33 + 3.5 * mix(vec3(cl), cov, 0.7)), uCovK);
      }
      env += 0.25 * max(e, 0.0);
      spec += 0.25 * (sunLit * lobe(nf, uSunL, 0.34, 0.5) + lampLit * lobe(nf, Ll, 0.36, 0.5));
    }
    // a sparse glitter, only where a light strikes it
    vec2 cell = floor(p * 1.7);
    if (hash(cell + 71.0) > 0.991) {
      vec3 ng = normalize(vec3(-(gm + gc + (vec2(hash(cell + 3.0), hash(cell + 9.0)) - 0.5) * 0.4), 1.0));
      spec += 0.5 * (sunLit * lobe(ng, uSunL, 0.3, 0.0) + lampLit * lobe(ng, Ll, 0.32, 0.0));
    }
    // a metal's contrast: its darks deeper, its lights kept
    float eL = dot(env, vec3(0.2126, 0.7152, 0.0722)), pv = 1.05 * lit;
    env *= pow(max(eL, 1e-4) / max(pv, 1e-4), 0.22);
    // the die squeezes the foil's very edge: a satin, darker rim
    float rim = 1.0 - 0.16 * smoothstep(1.8, 0.0, s);
    // in its darks a metal mirrors itself: the light it gives back has met it more than once, and is more its colour
    vec3 tint = pow(uCoral, vec3(1.0 + 0.55 * exp(-0.9 * dot(env + spec, vec3(0.2126, 0.7152, 0.0722)) / max(lit, 1e-4))));
    vec3 fcol = tint * (env + spec) * rim * (1.0 + 0.5 * edge);   // its lifted edge catches the light
    col = mix(col, fcol, foil);
  }

  col = tone(col * uExpo);
  vec3 c = enc(mix(uDesk, col, sheet));
  // dither: no banding in the slow falloffs
  c += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 41.0) - 1.0) * 0.9 / 255.0;
  o = vec4(c, 1.0);
}`;

  /* ---------- The plate: the address drawn at 2x, a signed distance field, a smoothed height and its slopes ----------
     computePlate is self-contained: it runs in a worker (no long task on the page), or here if workers are refused. */
  function computePlate(job) {
    const INF = 1e20;
    const clampN = (x, a, b) => Math.min(b, Math.max(a, x));
    // every pass reads along the rows (a pass down the columns waits for memory, not for the processor)
    function turn(a, w, h) { const t = new Float32Array(a.length); for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) t[x * h + y] = a[o + x]; } return t; }
    /* The signed distance to the outline (texels, > 0 inside). Each texel the outline crosses gives a point of it and its
       direction there, read from its coverage and its gradient (after Gustavson and Strand); every other texel finds the
       nearest of them (Felzenszwalb) and measures its distance to the outline's tangent. A distance to whole texels
       rounds a nearly vertical wall to its column: a long, faint wave along it, which raking light showed as grey marks. */
    function signed(a, w, h, lim) {
      const n = w * h, nx = new Float32Array(n), ny = new Float32Array(n), df = new Float32Array(n), near = new Int32Array(n).fill(-1);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x, c = a[i];
        if (c <= 0 || (c >= 1 && a[i - 1] > 0 && a[i + 1] > 0 && a[i - w] > 0 && a[i + w] > 0)) continue;
        const nw = a[i - w - 1], ne = a[i - w + 1], sw = a[i + w - 1], se = a[i + w + 1];
        let gx = ne + se - nw - sw + Math.SQRT2 * (a[i + 1] - a[i - 1]), gy = sw + se - nw - ne + Math.SQRT2 * (a[i + w] - a[i - w]);
        const l = Math.hypot(gx, gy);
        if (l < 1e-6) continue;
        gx /= l; gy /= l;
        // how far the outline is from the texel's centre, along the gradient, for this coverage
        const p = Math.max(Math.abs(gx), Math.abs(gy)), q = Math.min(Math.abs(gx), Math.abs(gy)), a1 = 0.5 * q / p;
        df[i] = c < a1 ? 0.5 * (p + q) - Math.sqrt(2 * p * q * c) : c < 1 - a1 ? (0.5 - c) * p : -0.5 * (p + q) + Math.sqrt(2 * p * q * (1 - c));
        nx[i] = gx; ny[i] = gy; near[i] = i;
      }
      // along the rows: the nearest crossed texel, from the left, then from the right
      for (let y = 0; y < h; y++) {
        const o = y * w;
        for (let x = 1; x < w; x++) if (near[o + x] < 0) near[o + x] = near[o + x - 1];
        for (let x = w - 2; x >= 0; x--) {
          const r = near[o + x + 1];
          if (r >= 0 && (near[o + x] < 0 || r - (o + x) < o + x - near[o + x])) if (near[o + x] !== o + x) near[o + x] = r;
        }
      }
      // down the columns: the lower envelope of the parabolas
      const out = new Float32Array(n), v = new Int32Array(h), z = new Float64Array(h + 1), f = new Float64Array(h), reach = (lim + 2) * (lim + 2);
      for (let x = 0; x < w; x++) {
        let k = -1;
        for (let q = 0; q < h; q++) {
          const m = near[q * w + x];
          if (m < 0) continue;
          const dx = m - q * w - x;
          f[q] = dx * dx;
          if (f[q] > reach) continue;
          let e = -INF;
          while (k >= 0) { const r = v[k]; e = (f[q] + q * q - f[r] - r * r) / (2 * (q - r)); if (e > z[k]) break; k--; e = -INF; }
          k++; v[k] = q; z[k] = e; z[k + 1] = INF;
        }
        const last = k;
        for (let y = 0, j = 0; y < h; y++) {
          const i = y * w + x, side = a[i] > 0.5 ? 1 : -1;
          if (last < 0) { out[i] = side * lim; continue; }
          while (z[j + 1] < y) j++;
          const r = v[j], m = near[r * w + x], ux = x - (m - r * w), uy = y - r;
          const al = ux * nx[m] + uy * ny[m] - df[m], ta = Math.max(0, Math.abs(uy * nx[m] - ux * ny[m]) - 1);
          // past a corner the outline's nearest point is the corner itself
          out[i] = clampN(ta > 0 ? (al < 0 ? -1 : 1) * Math.hypot(al, ta) : al, -lim, lim);
        }
      }
      return out;
    }
    // a gaussian along the rows: three running means (the same to the eye, at any radius, for the price of one)
    function smooth(a, w, h, sig) {
      const ideal = Math.sqrt(4 * sig * sig + 1);
      let lo = Math.floor(ideal); if (lo % 2 === 0) lo--;
      const m = Math.round((12 * sig * sig - 3 * lo * lo - 12 * lo - 9) / (-4 * lo - 4));
      const line = new Float32Array(w);
      for (let k = 0; k < 3; k++) {
        const r = ((k < m ? lo : lo + 2) - 1) / 2, q = 1 / (2 * r + 1);
        if (r < 1) continue;
        for (let y = 0, o = 0; y < h; y++, o += w) {
          for (let x = 0; x < w; x++) line[x] = a[o + x];
          const first = line[0], last = line[w - 1];
          let sum = first * (r + 1);
          for (let x = 0; x < r; x++) sum += x < w ? line[x] : last;
          for (let x = 0; x < w; x++) { sum += (x + r < w ? line[x + r] : last) - (x - r - 1 >= 0 ? line[x - r - 1] : first); a[o + x] = sum * q; }
        }
      }
    }
    function blur(a, w, h, sig) {
      smooth(a, w, h, sig);
      const t = turn(a, w, h);
      smooth(t, h, w, sig);
      for (let x = 0; x < w; x++) { const o = x * h; for (let y = 0; y < h; y++) a[y * w + x] = t[o + y]; }
    }
    // the bevel's profile across the edge (u: 0 where the paper breaks, 1 on the floor): a clean break at the top, then
    // a curve easing into a soft fillet (a constant ramp shades as a flat grey band, like a drawn outline); the paper pushed
    // aside rises in a low lip just outside the break
    const prof = (u) => { u = clampN(u, 0, 1); const v = 1 - u; return 0.5 * u * u * u * (u * (6 * u - 15) + 10) + 0.5 * (1 - v * v * v); };
    const { px, tw, th, S, lim } = job;
    const a = new Float32Array(tw * th), hh = new Float32Array(tw * th);
    for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255;
    const sd = signed(a, tw, th, lim * S);
    for (let i = 0; i < sd.length; i++) sd[i] /= S;
    // smoothed once: every iso-line, the foil's edge first, is a clean curve
    blur(sd, tw, th, 1.35);
    const D = job.depth, bv = job.bev;
    for (let i = 0; i < a.length; i++) {
      const s = sd[i];
      if (s >= bv) { hh[i] = -D; continue; }
      const lip = (s + 0.75 * bv) / (0.75 * bv);
      hh[i] = (s > -0.5 * bv ? -D * prof(s / bv + 0.5) : 0) + (lip > -3 && lip < 3 ? 0.016 * D * Math.exp(-lip * lip) : 0);
    }
    // a light blur: the distance field keeps sub-texel steps that would streak a raking light
    blur(hh, tw, th, Math.max(1.3, 0.15 * job.bev * S));   // at the bevel's scale: inner corners rounded, no crease
    // half floats: what the GPU keeps, and half as much to send it
    const out = new Uint16Array(tw * th * 4), fl = new Float32Array(1), bits = new Int32Array(fl.buffer);
    const half = (v) => { fl[0] = v; const b = bits[0], e = b & 0x7fffffff; return ((b >> 16) & 0x8000) | (e < 0x38800000 ? 0 : (e - 0x38000000 + 0x1000) >> 13); };
    for (let py = 0; py < th; py++) {
      const up = Math.max(0, py - 1) * tw, dn = Math.min(th - 1, py + 1) * tw;
      for (let px = 0; px < tw; px++) {
        const i = py * tw + px;
        out[i * 4] = half(hh[i]);
        out[i * 4 + 1] = half((hh[py * tw + Math.min(tw - 1, px + 1)] - hh[py * tw + Math.max(0, px - 1)]) * S / 2);
        out[i * 4 + 2] = half((hh[dn + px] - hh[up + px]) * S / 2);
        out[i * 4 + 3] = half(sd[i]);
      }
    }
    return { data: out, tw, th, id: job.id };
  }
  // computed in a worker, the page never blocks on it (or here, when there is no worker)
  let WORKER = null, jobs0 = 0;
  const JOBS = new Map();
  function plateWorker() {
    if (WORKER !== null) return WORKER;
    try {
      const url = URL.createObjectURL(new Blob([`const computePlate = ${computePlate.toString()};\nself.onmessage = (e) => { const r = computePlate(e.data); self.postMessage(r, [r.data.buffer]); };`], { type: 'text/javascript' }));
      WORKER = new Worker(url);
      WORKER.onmessage = (e) => { const cb = JOBS.get(e.data.id); JOBS.delete(e.data.id); if (cb) cb(e.data); };
      WORKER.onerror = () => { WORKER = false; const all = [...JOBS.values()]; JOBS.clear(); all.forEach((cb) => cb(null)); };
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (e) { WORKER = false; }
    return WORKER;
  }
  function compute(job, cb) {
    const w = plateWorker();
    if (!w) { cb(computePlate(job)); return; }
    job.id = ++jobs0;
    JOBS.set(job.id, cb);
    w.postMessage(job, [job.px.buffer]);
  }
  const hasLS = (() => { try { return 'letterSpacing' in document.createElement('canvas').getContext('2d'); } catch (e) { return false; } })();
  const FONT = (px, wt = 600) => `${wt} ${px}px Onest, "Segoe UI", system-ui, sans-serif`;
  const TRACK = 0.004;   // a hair open: the bevels need room between the letters

  function measure(ctx, text, px, wt = 600, track = TRACK) {
    ctx.font = FONT(px, wt);
    if (hasLS) ctx.letterSpacing = (track * px) + 'px';
    const m = ctx.measureText(text);
    return { l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, adv: m.width };
  }

  /* The @'s drawn box, per pixel of its size, read from its own ink: browsers do not agree on measureText's boxes
     (Safari's are the font's, not the glyph's). Read once, when the font is there. */
  let INK = null;
  function inkBox(loaded) {
    if (INK && (INK.loaded || !loaded)) return INK;
    const P = 240, M = 72, N = P + 2 * M;
    const cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const x = cv.getContext('2d', { willReadFrequently: true });
    x.font = FONT(P); x.fillStyle = '#000';
    x.fillText('@', M, M + 0.78 * P);
    const d = x.getImageData(0, 0, N, N).data;
    const at = (i, j) => d[(j * N + i) * 4 + 3] / 255;
    // each side to a fraction of a pixel: the strongest coverage of the first row or column that holds ink
    const side = (n, get) => { for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < N; j++) m = Math.max(m, get(i, j)); if (m > 0.04) return i + 1 - m; } return -1; };
    const l = side(N, (i, j) => at(i, j)), t = side(N, (i, j) => at(j, i)), r = side(N, (i, j) => at(N - 1 - i, j)), b = side(N, (i, j) => at(j, N - 1 - i));
    if (l < 0) return null;
    INK = { loaded, l: (M - l) / P, r: (N - r - M) / P, a: (M + 0.78 * P - t) / P, d: (N - b - M - 0.78 * P) / P };
    return INK;
  }

  const mctx = document.createElement('canvas').getContext('2d');
  // an @ fitted in a rectangle (css px): the plate's description
  function atLayout(r, left, loaded) {
    const P = 1, m = inkBox(loaded) || measure(mctx, '@', P);
    const w = m.l + m.r, h = m.a + m.d;
    let size = Math.min((r.x1 - r.x0) / w, (r.y1 - r.y0) / h) * P;
    size = Math.floor(size * 4) / 4;
    const k = size / P;
    const x = left ? r.x0 : (r.x0 + r.x1 - w * k) / 2, y = (r.y0 + r.y1 - h * k) / 2;
    const ln = { text: '@', x: x + m.l * k, base: y + m.a * k, top: y, bottom: y + h * k };
    return {
      size, lines: [ln], box: { x0: x, y0: y, x1: x + w * k, y1: y + h * k },
      depth: clamp(0.022 * size, 1.2, 13), bev: clamp(0.046 * size, 2.4, 26),
    };
  }

  /* The characters drawn large: the coverage the distance field is built from. The plate knows its size, not its
     place on the sheet. */
  function rasterPlate(L) {
    const S = L.size > 260 ? 1.5 : 2;   // a monumental character needs no finer field: the bevel is as much wider
    const pad = Math.ceil(L.bev * 1.6 + 6), B = L.box;
    const w = 2 * Math.ceil((B.x1 - B.x0 + 2 * pad) / 2), h = 2 * Math.ceil((B.y1 - B.y0 + 2 * pad) / 2);   // whole texels at 1.5x
    const tw = w * S, th = h * S;
    const cv = document.createElement('canvas');
    cv.width = tw; cv.height = th;
    const x = cv.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff';
    x.font = FONT(L.size * S);
    if (hasLS) x.letterSpacing = (TRACK * L.size * S) + 'px';
    for (const ln of L.lines) x.fillText(ln.text, (ln.x - B.x0 + pad) * S, (ln.base - B.y0 + pad) * S);
    return { px: x.getImageData(0, 0, tw, th).data, tw, th, w, h, pad, S, lim: L.bev * 1.6 + 5, depth: L.depth, bev: L.bev };
  }

  /* ---------- Materials, per theme ---------- */
  const toLin = (c) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  function colorOf(str) {
    str = (str || '').trim();
    if (str[0] === '#') {
      let h = str.slice(1);
      if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      return toLin([0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
    }
    const m = str.match(/[\d.]+/g);
    return m ? toLin(m.slice(0, 3).map((v) => +v / 255)) : [0.9, 0.9, 0.9];
  }
  function material(stage) {
    const dark = CK.isDark();
    return {
      dark: dark ? 1 : 0,
      paper: colorOf(CK.token('--pe-paper', stage)),
      desk: colorOf(CK.token('--bg')),
      coral: colorOf(CK.token('--accent')),
      ink: colorOf(CK.token('--pe-ink', stage)),
      // white cotton shows the relief by its shadows; black cotton by its sheen and the white ink in the hollows
      rough: dark ? 0.62 : 0.85, sheen: dark ? 0.9 : 0.5, fine: dark ? 0.5 : 1, knee: dark ? 0.86 : 0.72,
    };
  }

  /* ---------- The scene's light for the layout G (css px) ---------- */
  function scene(Lt, G, M) {
    const W = G.W, Hs = G.Hl;                                     // the light is hung for the whole sheet, also when it scrolls
    const el = Lt.el;
    // the sun, seen from the desk: the window faces south, beyond the top of the screen (east on the left)
    const off = Lt.az - 180;
    const behind = sstep(84, 97, Math.abs(off));                  // gone round behind the window's wall
    const shear = Math.tanh(Math.tan(clamp(off, -89, 89) * RAD));  // the patch's slant, eased at the extremes
    const dA = Math.atan(shear);
    const elR = Math.max(el, 0.8) * RAD;
    const sunL = [Math.cos(elR) * Math.sin(dA), -Math.cos(elR) * Math.cos(dA), Math.sin(elR)];
    const e0 = Math.max(el, 0);
    const am = 1 / (Math.sin(e0 * RAD) + 0.50572 * (e0 + 6.07995) ** -1.6364);
    const tr = [0.12, 0.2, 0.36].map((k) => Math.exp(-k * am) / Math.exp(-k * 2.2));
    const lt = lum(tr);
    const sunHue = tr.map((c) => mix(1, c / lt, 0.72));
    const on = (1 - behind) * sstep(-0.8, 1.2, el);

    // the sky: its strength (relative to the day), its colour with the hour
    const skyAbs = el >= 0 ? 0.07 + 0.93 * sstep(0, 32, el) : 0.07 * Math.exp(el / 1.05);
    let skyHue;
    if (el >= 2) skyHue = mix3([0.9, 0.95, 1.09], [0.94, 0.97, 1.05], sstep(4, 30, el));
    else if (el >= -1) skyHue = mix3([1.04, 0.88, 0.98], [0.9, 0.95, 1.09], sstep(-0.5, 2, el));
    else skyHue = mix3([0.44, 0.6, 1.0], [1.04, 0.88, 0.98], sstep(-4.6, -1, el));
    const lampOn = Lt.lamp ? 1 : 0;

    // the window: its foot on the wall just beyond the sheet's top, its centre over the sheet's middle
    const unit = Hs, wallY = -0.1 * Hs, xc = W * 0.54;
    const skyP = [xc, wallY, 0.45 * Hs];
    // dusk leaves only the window: the light falls off faster from it
    const tw = sstep(1, -4.5, el) * (1 - lampOn);
    const skyF = [mix(1.0, 0.78, tw) * Hs, mix(1.7, 1.35, tw) * Hs];
    const fallAt = (x, y) => { const qy = (y - skyP[1]) / skyF[0], qx = (x - skyP[0]) / skyF[1]; return 1 / ((1 + qy * qy) * Math.sqrt(1 + qx * qx)); };
    const ref = [xc, G.fadeTop + 0.04 * Hs];
    const fRef = fallAt(ref[0], ref[1]);
    // the patch: the window projected along the sun; its elevation eased so the patch stays on the sheet
    const f = clamp(el / 62, 0, 1);
    const tanE = 0.28 + 0.5 * (1 - (1 - f) ** 1.6);
    const gp = [wallY, unit, shear, tanE / Math.cos(dA)];
    // on a sheet narrower than the patch only its top edge would show, a line across the page: the sill goes down, out of sight
    const gw = [-0.52, 0.52, mix(0.13, 0.07 * gp[3], sstep(0.95, 0.76, W / Hs)), 0.7];
    const gb = [0.0, 0.019, 0.53, 0.016];   // the mullion; the transom high, under a short upper light
    const pen = Math.tan(1.5 * RAD) / (Math.cos(dA) * Math.cos(Math.atan(tanE)));

    // the lamp: a desk lamp beyond the top edge, its reflector throwing the light forward over the sheet, its shade's
    // rim cutting the pool in a soft arc across the lower page
    const lampP = [W * 0.42, -1.25 * Hs, 1.0 * Hs];
    const cutY = 1.34 * Hs;
    const lampK = [1.7, cutY, 0.3 / Hs, 0.1 * Hs];
    const lampFlat = (x, y) => {
      const lv = [lampP[0] - x, lampP[1] - y, lampP[2]];
      const r2 = lv[0] * lv[0] + lv[1] * lv[1] + lv[2] * lv[2], cz = lv[2] / Math.sqrt(r2);
      const dx = x - lampP[0], yc = lampK[1] - lampK[2] * dx * dx;
      return Math.max(cz, 0.05) ** -lampK[0] * sstep(yc + lampK[3], yc - lampK[3], y) * cz / r2;
    };
    const lampHue = [1.0, 0.74, 0.47];

    // what each light gives at the reference point (the top of the sheet, flat paper, out of the patch)
    let skyC, amb, lampC = [0, 0, 0], sunC = [0, 0, 0], room;
    if (lampOn) {
      const L0 = lampFlat(ref[0], ref[1]);
      const k = 1 / L0;
      lampC = lampHue.map((c) => c * k);
      skyC = [0.36, 0.46, 0.78].map((c) => c * 0.1 / fRef);     // the night through the window, faint and cold
      amb = lampHue.map((c) => c * 0.36);                         // the lamp's light back from the walls
      room = lampHue.map((c) => c * 0.45);
    } else {
      skyC = skyHue.map((c) => c * skyAbs);
      amb = [1.0, 0.98, 0.95].map((c) => c * mix(0.25, 0.12, tw) * skyAbs * fRef);
      room = skyHue.map((c) => c * 0.9 * skyAbs * fRef);
      const R = mix(1.6, 1.1, sstep(5, 25, el)) * on;        // the patch's flat light, against the sky at the top
      const iDir = R * skyAbs * fRef / Math.max(Math.sin(elR), 0.07);
      sunC = sunHue.map((c) => c * iDir);
    }
    const Eref = [0, 1, 2].map((i) => skyC[i] * fRef + amb[i] + (lampOn ? lampC[i] * lampFlat(ref[0], ref[1]) : 0));
    // the exposure brings the top of the sheet to the paper's own tone (it meets the page under the header); the
    // white balance follows the light only in part, so dusk stays blue and the lamp warm
    const adapt = lampOn ? 0.68 : mix(0.15, 0.38, sstep(0, -4, el));
    const le = lum(Eref);
    const expo = Eref.map((c) => (1 / le) * (le / c) ** adapt);
    // the tone curve's knee would darken the paper a touch: lift the exposure so the reference lands on the paper
    const y = lum(M.paper), k = M.knee;
    const xNeed = y <= k ? y : k + (y - k) / (1 - (y - k) / (1 - k));
    const ex = expo.map((v) => v * xNeed / y);
    return {
      sunL, sunC, sunA: 0.009,
      gw, gb, gp, gx: xc, gpen: pen,
      skyP, skyC, skyF,
      lampP, lampC, lampK, lampA: 0.03,
      amb, room, expo: ex,
    };
  }

  /* ---------- The engine, kept ----------
     The canvas, its context and the compiled programs outlive a visit: made at idle before the first one (prewarm), given
     to the page when it mounts, taken back when it leaves. No compilation, and no first draw, under the page change.
     What it has worked out stays with it: the paper's relief, the @'s plate, the covers. */
  let POOL = null, FINE = false;   // the engine at rest; whether this GPU draws the sheet at twice a plain screen's pixels
  const CTX = { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: true };
  function engine(w = 4, h = 4) {
    const canvas = document.createElement('canvas');
    canvas.className = 'pe-gl';
    canvas.width = w; canvas.height = h;   // at its size from the start when it is known: changing it stalls the page
    canvas.setAttribute('aria-hidden', 'true');
    let gl = null;
    try { gl = canvas.getContext('webgl2', CTX); } catch (e) { gl = null; }
    if (!gl) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    const start = (fs) => { const p = gl.createProgram(), v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); return { p, v, f }; };
    const E = { canvas, gl, par, sheet: start(FS), bake: start(FS_BAKE), U: null, UB: null, failed: false, plates: {}, wait: {}, papers: [], covers: false, onCovers: null, sleep: 0 };
    // compiled in the background when the browser can: asked without blocking; the uniforms are read once
    E.done = () => {
      if (E.U) return true;
      if (E.failed || gl.isContextLost()) { E.failed = true; return true; }
      if (par && ![E.sheet, E.bake].every((x) => gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR))) return false;
      for (const x of [E.sheet, E.bake]) if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(x.f) || gl.getProgramInfoLog(x.p)); E.failed = true; return true; }
      const names = (p) => { const m = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); m[u.name] = gl.getUniformLocation(p, u.name); } return m; };
      E.U = names(E.sheet.p); E.UB = names(E.bake.p);
      gl.useProgram(E.sheet.p);
      gl.uniform1i(E.U.uPT, 0); gl.uniform1i(E.U.uFT, 1); gl.uniform1i(E.U.uET, 2);
      return true;
    };

    const texture = (unit, min = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    E.tex = {};
    for (const k of ['at', 'seal', 'none']) {
      E.tex[k] = texture(0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array([0, 0, 0, -64]));
    }
    // the covers the foil mirrors, hung over the sheet
    E.tex.covers = texture(2, gl.LINEAR_MIPMAP_LINEAR, gl.MIRRORED_REPEAT);
    const hang = (...data) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, E.tex.covers); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, ...data); gl.generateMipmap(gl.TEXTURE_2D); };
    hang(1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 150, 150, 255]));
    const im = new Image();
    im.onload = () => {
      if (gl.isContextLost()) return;
      hang(gl.RGBA, gl.UNSIGNED_BYTE, im);
      E.covers = true;
      if (E.onCovers) E.onCovers();
    };
    im.src = 'media/contact/reflets.webp';

    /* A character's plate at its size: true when it is there; else it is computed, and cb called. */
    E.plate = (kind, L, cb) => {
      const have = E.plates[kind], w = E.wait[kind];
      if (have && have.size === L.size) return true;
      if (w && w.size === L.size) { w.cb = cb; return false; }
      const me = E.wait[kind] = { size: L.size, cb }, job = rasterPlate(L), { w: pw, h: ph, pad } = job;
      compute(job, (r) => {
        if (E.wait[kind] !== me) return;   // a newer size is on its way
        E.wait[kind] = null;
        if (r && !gl.isContextLost()) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, E.tex[kind]);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, r.tw, r.th, 0, gl.RGBA, gl.HALF_FLOAT, r.data);
          E.plates[kind] = { size: L.size, w: pw, h: ph, pad, depth: L.depth, bev: L.bev };
        }
        if (me.cb) me.cb(!!r);
      });
      return false;
    };

    /* The paper's fine relief, baked at the canvas's pixels from the sheet's top left corner: one texture serves every
       canvas of its density that fits in it. Two densities are kept (a slow device goes from one to the other). */
    const fbo = gl.createFramebuffer();
    function sheetFor(d, cw, ch) {
      const same = (x) => Math.abs(x.d - d) < 2e-3;
      let p = E.papers.find((x) => same(x) && x.w >= cw && x.h >= ch);
      if (p) return p;
      const up = (n) => 256 * Math.ceil(n / 256);
      p = { d, w: up(cw), h: up(ch), y: 0, tex: texture(1) };
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, p.w, p.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const kept = E.papers.find((x) => !same(x));
      E.papers.forEach((x) => { if (x !== kept) { x.gone = true; gl.deleteTexture(x.tex); } });
      E.papers = kept ? [p, kept] : [p];
      return p;
    }
    function band(p, rows) {
      if (p.y >= p.h) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.tex, 0);
      gl.viewport(0, 0, p.w, p.h);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, p.y, p.w, rows);
      gl.useProgram(E.bake.p);
      gl.uniform1f(E.UB.uDpr, p.d);
      gl.uniform1f(E.UB.uOct, sstep(1.25, 2.0, p.d));
      gl.uniform1f(E.UB.uFelt, 0.28);
      gl.uniform1f(E.UB.uFib, 0.085);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      p.y += rows;
    }
    E.paper = (d, cw, ch) => { const p = sheetFor(d, cw, ch); band(p, p.h - p.y); return p.tex; };
    // ahead of time: a band per frame, then cb
    E.paperSoon = (d, cw, ch, cb) => {
      const p = sheetFor(d, cw, ch);
      const step = () => { if (p.gone || gl.isContextLost()) return; if (p.y >= p.h) { cb(); return; } band(p, 128); requestAnimationFrame(step); };
      step();
    };
    return E;
  }

  /* ---------- The page ----------
     Three states on one sheet: home (the @ in hot foil, the address, the light of the day), letter (the visitor
     writes, each character is struck into the cotton) and sealed (the sheet folds, the @ seals it). */
  const OPENERS = [
    { label: 'A role', subject: 'A role', text: 'Hello Martin,\nI’m writing about a role.' },
    { label: 'A project', subject: 'A project', text: 'Hello Martin,\nI have a project in mind.' },
    { label: 'A question', subject: 'A question', text: 'Hello Martin,\nI have a question.' },
  ];
  let DRAFT = { text: '', subject: '' };   // kept while the visitor moves around the site

  // a sentence that changes in place with the language (I18N.set repaints data-t)
  const word = (s) => `<span data-t="${s}">${say(s)}</span>`;

  function markup() {
    const SITE = window.SITE, { esc, ico } = CK, email = SITE.email;
    return `
      <section class="pe" data-state="home" aria-labelledby="peTitle">
        <canvas class="pe-gl" aria-hidden="true"></canvas>
        <h1 class="sr" id="peTitle">Contact</h1>
        <div class="pe-home wrap">
          <div class="pe-at" aria-hidden="true"><span class="pe-css">@</span></div>
          <div class="pe-side">
            <p class="pe-ink"><a class="pe-addr" id="peAddr" href="${esc(CK.mailto())}">${esc(email)}</a></p>
            <p class="pe-acts"><button class="pe-copy" type="button" aria-describedby="peAddr">${ico('copy')}<span data-label>${say('Copy the address')}</span></button></p>
            <p class="pe-lead">${word('Tell me about your project or the role you’re filling: what you need, by when, and what’s already in place. I’ll ask a few questions, then send you a plan.')}</p>
            <p class="pe-acts"><button class="btn btn--accent pe-write" type="button">${word('Write me a letter')}</button></p>
            <div class="pe-more">
              <div class="pe-facts">
                <p data-site="availability">${esc(SITE.availability)}</p>
                <p data-site="where">${esc(SITE.where)}</p>
                <p>${word('We can work together in French or English.')}</p>
              </div>
              <ul class="pe-links">${SITE.links.map((l, i) => `<li><a class="lnk" href="${esc(l.url)}" target="_blank" rel="noopener"><span data-site="links.${i}.label">${esc(l.label)}</span> ${ico('arrow')}<span class="sr">${word(' (opens in a new tab)')}</span></a></li>`).join('')}</ul>
            </div>
          </div>
          <div class="pe-day">
            <p class="pe-cap" data-caption></p>
          </div>
        </div>
        <form class="pe-letter wrap" novalidate hidden>
          <div class="pe-bar">
            <div class="pe-open" role="group" aria-labelledby="peOpen"><span class="pe-hint" id="peOpen">${word('What’s it about?')}</span>${OPENERS.map((o, i) => `<button type="button" data-open="${i}">${word(o.label)}</button>`).join('')}</div>
            <button class="pe-back" type="button">${word('Back')}</button>
          </div>
          <div class="pe-page">
            <label class="sr" for="peText">${word('Your letter to Martin')}</label>
            <textarea class="pe-ta" id="peText" aria-describedby="peNote" maxlength="600" spellcheck="false" autocapitalize="sentences" placeholder="${say('Write here')}"></textarea>
            <div class="pe-mirror" aria-hidden="true"></div>
          </div>
          <div class="pe-bar pe-bar--end">
            <p class="pe-note" id="peNote" data-note></p>
            <button class="btn btn--accent pe-fold" type="submit">${word('Fold and seal')}</button>
          </div>
        </form>
        <div class="pe-sealed wrap" hidden>
          <div class="pe-packet" aria-hidden="true"></div>
          <div class="pe-side">
            <p class="pe-lead" tabindex="-1" data-sealed>${word('Your letter is sealed but not sent yet.')} ${word('Open it in your mail app, or copy it and send it however you like.')}</p>
            <p class="pe-acts pe-acts--row">
              <a class="btn btn--accent pe-send" href="${esc(CK.mailto())}">${word('Open in your mail app')}</a>
              <button class="btn btn--line pe-copyletter" type="button"><span data-label>${say('Copy the letter')}</span></button>
            </p>
            <p class="pe-acts"><button class="pe-unfold" type="button">${word('Unfold and edit')}</button></p>
          </div>
        </div>
        <p class="sr" role="status" data-live></p>
      </section>`;
  }

  function mount(stage) {
    const CL = window.ContactLetter || null;
    const email = window.SITE.email;
    stage.innerHTML = markup();

    const $ = (s) => stage.querySelector(s);
    const sec = $('.pe');
    // the engine made ready beforehand, or a new one
    let E = null;
    if (QS.get('gl') !== '0') {
      E = POOL && !POOL.gl.isContextLost() && !POOL.failed ? POOL : engine();
      POOL = null;
      if (E) { clearTimeout(E.sleep); E.canvas.style.cssText = ''; $('.pe-gl').replaceWith(E.canvas); }
    }
    const canvas = $('.pe-gl');
    const home = $('.pe-home'), atBox = $('.pe-at'), side = $('.pe-home .pe-side'), css = $('.pe-css'), addr = $('.pe-addr');
    const btn = $('.pe-copy'), label = $('.pe-copy [data-label]'), live = $('[data-live]'), cap = $('[data-caption]');
    const write = $('.pe-write');
    const form = $('.pe-letter'), page = $('.pe-page'), ta = $('.pe-ta'), mirror = $('.pe-mirror'), note = $('[data-note]');
    let clipped = false;   // the last paste was cut at 600 characters (said in the note until the next key)
    const sealed = $('.pe-sealed'), packet = $('.pe-packet'), send = $('.pe-send'), copyLetter = $('.pe-copyletter');
    const reduce = () => CK.REDUCE;
    const MESURE = QS.get('mesure') === '1';

    let disposed = false, raf = 0, G = null, bakeT = 0, labelT = 0, letterT = 0;
    let state = 'home', view = 'at';      // the page's state; what the canvas shows: 'at', 'letter', 'fold'
    let press = 0, wipe = 0, light = null, full = true, override = QS.get('heure') || null;
    // the shutters: closed at first, opened once the sheet can be drawn (a page change opens them on its cue)
    let openK = 0, opened = false;
    const mountT = performance.now();
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const offs = [];
    const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); offs.push(() => el.removeEventListener(ev, fn, o)); };
    const now = () => (override && instantOf(override)) || Date.now();

    /* ----- WebGL ----- */
    let gl = null, U = {}, ftex = null, tq = null, glReady = false;
    let pressGL = null, fold = null, plain = false;
    let quality = 0;   // 0: density 2; 1: 1.5; 2: 1
    const gpuTimes = [];
    let slowGpu = 0;
    function initGL() {
      if (!E) return false;
      gl = E.gl;
      // the drawing buffer at its final size from the start: resizing it at the first frame stalls 20 ms, in the motion
      const sb = sec.getBoundingClientRect(), d0 = Math.min(2, Math.max(window.devicePixelRatio || 1, FINE ? 2 : 0));
      const w0 = Math.round(sb.width * d0), h0 = Math.round(sb.height * d0);
      if (w0 && h0 && (canvas.width !== w0 || canvas.height !== h0)) { canvas.width = w0; canvas.height = h0; }
      // the sheet is drawn once the programs are ready
      const finish = () => {
        if (disposed || !gl) return;
        if (!E.done()) { later(finish, 16); return; }
        if (E.failed) { noGL(); return; }
        U = E.U;
        glReady = true;
        if (MESURE) canvas._readyMs = performance.now() - tInit;
        kick(true);
        ready();
      };
      if (E.U) { U = E.U; glReady = true; } else later(finish, E.par ? 16 : 0);
      if (E.covers) coverK = 1;
      else E.onCovers = () => { if (opened && !reduce()) animate(900, (k) => { coverK = easeSoft(k); }); else { coverK = 1; kick(); } };
      const tqe = gl.getExtension('EXT_disjoint_timer_query_webgl2');
      if (tqe) tq = { ext: tqe, pending: [] };
      on(canvas, 'webglcontextlost', onLost);
      return true;
    }
    function noGL() { gl = null; glReady = false; later(() => refit(true), 0); pressGL = null; fold = null; plain = true; openK = 1; canvas.style.opacity = ''; stage.classList.add('is-nogl'); form.classList.add('is-plain'); }
    function onLost(e) { if (disposed) return; e.preventDefault(); noGL(); if (view === 'fold') showSealed(); }

    /* ----- Layout: the @ fitted to its box ----- */
    let fontsReady = false, tall = 1;   // the home's sheet, in screens: the letter keeps the same light
    function layout() {
      const b = sec.getBoundingClientRect();
      if (b.width < 10) return null;
      const vh = window.innerHeight || b.height;
      const Hs = clamp(vh - Math.max(0, b.top + (window.scrollY || 0)), 320, Math.max(320, b.height));
      const top = parseFloat(getComputedStyle(sec).paddingTop) || 0;
      if (state === 'home' && !home.hidden) tall = Math.max(1, b.height / Hs);
      const g = { W: b.width, H: b.height, Hs, Hl: Hs * tall, fadeTop: clamp(top * 0.5, 24, 56), at: G ? G.at : null };
      if (state === 'home' || !g.at) {
        const a = atBox.getBoundingClientRect();
        // beside the words, the @ starts on the page's margin; above them, it stands in the middle
        if (a.width > 10) g.at = atLayout({ x0: a.left - b.left, y0: a.top - b.top, x1: a.right - b.left, y1: a.bottom - b.top }, a.width < 0.7 * b.width && a.right < side.getBoundingClientRect().left, fontsReady);
      }
      g.box = (g.at && g.at.box) || { x0: 0, y0: 0, x1: b.width, y1: Hs };
      // the seal is printed at the middle of the folded letter
      const sides = b.width / b.height > 1.15;
      const ph = b.height / 3, pw = sides ? b.width / 3 : b.width, sz = Math.min(ph, pw) * 0.42;
      g.sides = sides;
      g.seal = atLayout({ x0: b.width / 2 - sz / 2, y0: b.height / 2 - sz / 2, x1: b.width / 2 + sz / 2, y1: b.height / 2 + sz / 2 }, false, fontsReady);
      return g;
    }
    // a plate in its place on the sheet; until its new size is computed, the one there is stretched to it
    function plate(kind) {
      const p = E && E.plates[kind], L = G && G[kind];
      if (!p || !L) return null;
      const k = L.size / p.size;
      return { tex: E.tex[kind], rect: [L.box.x0 - p.pad * k, L.box.y0 - p.pad * k, p.w * k, p.h * k], depth: p.depth, bev: p.bev };
    }

    /* ----- Uniforms ----- */
    let M = null, Mfrom = null, Mk = 1;
    let Lfrom = null, Lk = 1, LU = null;
    let coverK = 0;                                   // the covers' part in the foil's reflections
    const refl = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, run: false, way: 0 };   // way: what is left of the covers' way as the foil is laid
    const mat = () => (Mk < 1 && Mfrom ? lerpObj(Mfrom, M, Mk) : M);
    function lights(m) {
      const target = sceneAt(light, G, m);
      return Lk < 1 && Lfrom ? lerpObj(Lfrom, target, Lk) : target;
    }
    let renders = 0;
    /* The sheet, lit, into a framebuffer. o: plate texture and rectangle, its depth and bevel, press, foil, ink. */
    function renderSheet(l, m, cw, ch, d, o) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, o.fb || null);
      gl.viewport(0, 0, cw, ch);
      gl.useProgram(E.sheet.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ftex);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, E.tex.covers);
      const f1 = (n, v) => U[n] && gl.uniform1f(U[n], v);
      const f2 = (n, a, b) => U[n] && gl.uniform2f(U[n], a, b);
      const f3 = (n, v) => U[n] && gl.uniform3f(U[n], v[0], v[1], v[2]);
      const f4 = (n, v) => U[n] && gl.uniform4f(U[n], v[0], v[1], v[2], v[3]);
      f2('uRes', cw, ch);
      f1('uDpr', d);
      f1('uFade', o.fade === undefined ? G.fadeTop : o.fade);
      f4('uPlate', o.rect);
      f4('uAt', o.foil ? [-9, -9, 99999, 99999] : [-99, -99, -98, -98]);
      f1('uDepth', o.depth); f1('uBev', o.bev); f1('uPress', o.press);
      f1('uFoil', o.foil ? (o.wipe ? 1 : sstep(0.0, 0.5, o.press)) : 0); f1('uInk', o.ink || 0);
      f3('uSunL', l.sunL); f3('uSunC', l.sunC); f1('uSunA', l.sunA);
      f4('uGW', l.gw); f4('uGB', l.gb); f4('uGP', l.gp); f1('uGX', l.gx); f1('uGPen', l.gpen); f1('uOpen', openK);
      f3('uSkyP', l.skyP); f3('uSkyC', l.skyC); f2('uSkyF', l.skyF[0], l.skyF[1]);
      f3('uLampP', l.lampP); f3('uLampC', l.lampC); f4('uLampK', l.lampK); f1('uLampA', l.lampA);
      f3('uAmb', l.amb); f3('uRoom', l.room); f3('uExpo', l.expo);
      f3('uPaper', m.paper); f3('uDesk', m.desk); f3('uCoral', m.coral); f3('uInkC', m.ink);
      f1('uKnee', m.knee); f1('uFine', m.fine); f1('uCockle', 1.6); f1('uSheen', m.sheen); f1('uRough', m.rough);
      f1('uGoboK', o.gobo === undefined ? -1 : o.gobo); const wet = o.wet || [];
      if (U.uWetN) gl.uniform1i(U.uWetN, wet.length / 4);
      if (wet.length && U['uWet[0]']) { gl.uniform4fv(U['uWet[0]'], wet); f1('uWetS', LT.size); }
      f1('uWipe', o.wipe || 0); f3('uCovZ', o.near || [0, 0, 1]);
      f1('uCovK', coverK); f2('uCovO', refl.x + refl.way, refl.y); f2('uCovS', clamp(1.05 * G.W, 900, 2200), clamp(1.05 * G.W, 900, 2200) * 0.515);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const none = () => ({ tex: E.tex.none, rect: [-10, -10, 1, 1], depth: 2, bev: 4, press: 0 });
    const atOpt = () => { const p = plate('at'); return p ? { ...p, press, foil: true, wipe } : none(); };
    function letterOpt() {
      if (!pressGL || !LT.rect) return none();
      return { tex: pressGL.texture, rect: LT.rect, depth: LT.depth, bev: LT.bev, press: 1, ink: 1, wet: LT.wet };
    }
    // on a plain screen, when the GPU has room, the sheet is drawn at twice its pixels and averaged: cleaner edges
    let fine = FINE;
    // a slow device draws fewer pixels while something moves, and all of them once it is still
    let still = false, stillT = 0;
    function density() { return Math.min([2, 1.5, 1][still ? 0 : quality], Math.max(window.devicePixelRatio || 1, fine ? 2 : 0)); }
    function rest() {
      clearTimeout(stillT);
      stillT = later(() => { if (!disposed && gl && quality && !still && !anims.size && !refl.run && !LT.busy) { still = true; sheetsStale = true; kick(true); } }, view === 'fold' ? 1200 : 600);
    }
    function refine() {
      const dpr = window.devicePixelRatio || 1;
      if (fine || disposed || !gl || quality || dpr >= 1.75 || !G || G.W * G.H > 4.2e6) return;
      const t = gpuTimes.filter((x) => x.full).slice(-24).map((x) => x.ms).sort((a, b) => a - b);
      if (t.length < 8) return;
      if (anims.size || refl.run || LT.busy || view === 'fold') { later(refine, 600); return; }
      // the paper of that density is baked first, a band per frame: only the sheet is left to draw when it changes
      if (t[t.length >> 1] * (4 / (dpr * dpr)) < 6) E.paperSoon(2, Math.round(G.W * 2), Math.round(G.H * 2), () => { if (!disposed && gl && !quality) { fine = FINE = true; kick(true); } });
    }
    function draw() {
      if (!gl || !G || disposed || !glReady) return;
      const dpr = density();
      const cw = Math.max(1, Math.round(G.W * dpr)), ch = Math.max(1, Math.round(G.H * dpr));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; full = true; }
      const d = cw / G.W;
      ftex = E.paper(d, cw, ch);
      const m = mat(), l = lights(m);
      LU = l;
      const wasFull = full;
      if (view === 'fold') { drawFold(l, m, cw, ch); full = false; canvas._renders = ++renders; return; }
      const o = view === 'letter' ? letterOpt() : atOpt();
      if (view === 'letter') strikeLetter();
      // what moves stays in the plate's rectangle: the rest of the sheet is kept
      if (!full && o.rect[2] > 2) {
        const [x0, y0, w, h] = o.rect;
        const sx0 = clamp(Math.floor(x0 * d) - 2, 0, cw), sx1 = clamp(Math.ceil((x0 + w) * d) + 2, 0, cw);
        const sy0 = clamp(Math.floor(ch - (y0 + h) * d) - 2, 0, ch), sy1 = clamp(Math.ceil(ch - y0 * d) + 2, 0, ch);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(sx0, sy0, Math.max(0, sx1 - sx0), Math.max(0, sy1 - sy0));
      } else gl.disable(gl.SCISSOR_TEST);
      full = false;
      let q = null;
      if (tq && tq.pending.length < 4) { q = gl.createQuery(); gl.beginQuery(tq.ext.TIME_ELAPSED_EXT, q); }
      renderSheet(l, m, cw, ch, d, o);
      if (q) { gl.endQuery(tq.ext.TIME_ELAPSED_EXT); tq.pending.push({ q, full: wasFull }); }
      canvas._renders = ++renders;
      // read back later, outside the frame: a query read in the frame that issued the draw waits for the GPU
      if (tq && tq.pending.length && !pollT) pollT = later(() => { pollT = 0; pollTimes(); }, 60);
    }
    /* GPU time of each frame (when the browser gives it): a full frame over 16 ms lowers the density. Only results
       already there are read (availability first: the disjoint flag is a synchronous read, asked once per batch). */
    let pollT = 0;
    function pollTimes() {
      if (!tq || !gl) return;
      let disjoint = null;
      while (tq.pending.length) {
        const it = tq.pending[0];
        if (!gl.getQueryParameter(it.q, gl.QUERY_RESULT_AVAILABLE)) break;
        if (disjoint === null) disjoint = gl.getParameter(tq.ext.GPU_DISJOINT_EXT);
        tq.pending.shift();
        const ns = gl.getQueryParameter(it.q, gl.QUERY_RESULT);
        gl.deleteQuery(it.q);
        if (disjoint) continue;
        const ms = ns / 1e6;
        gpuTimes.push({ ms, full: it.full });
        if (gpuTimes.length > 400) gpuTimes.shift();
        // two heavy full frames in a row (not one stray spike) lower the density one step
        if (it.full) slowGpu = ms > 16 ? slowGpu + 1 : 0;
        if (slowGpu >= 2 && (fine || quality < 2)) { if (fine) fine = FINE = false; else quality++; slowGpu = 0; full = true; kick(true); }
      }
      if (tq.pending.length && !pollT) pollT = later(() => { pollT = 0; pollTimes(); }, 60);
    }
    if (MESURE) { canvas._gpu = gpuTimes; Object.defineProperty(canvas, '_quality', { get: () => quality, configurable: true }); }

    /* ----- On-demand frames: one rAF while something moves, none at rest ----- */
    const anims = new Set();
    let lastT = 0, slow = 0;
    function animate(dur, fn, done) { const a = { t0: performance.now(), dur, fn, done }; anims.add(a); fn(0); kick(); return a; }
    const cancel = (a) => { if (a) anims.delete(a); return null; };
    function kick(all) { if (all) full = true; if (!raf && !disposed) raf = requestAnimationFrame(frame); }
    function frame(ts) {
      raf = 0;
      const t0 = performance.now();
      const moving = anims.size || refl.run || LT.busy;
      const dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 1 / 60;
      // without GPU timers: frames that keep coming late also lower the density
      // (the page change itself may hold a few: more of them are asked for then)
      if (moving && still) { still = false; full = true; sheetsStale = true; }
      if (!tq && lastT && moving) { slow = ts - lastT > 28 ? slow + 1 : 0; if (slow >= (t0 - mountT < 1600 ? 8 : 4) && quality < 2) { quality++; slow = 0; full = true; } }
      if (view === 'fold' && lastT && moving) { foldLate = ts - lastT > 25 ? foldLate + 1 : Math.max(0, foldLate - 0.25); if (foldLate >= 5 && foldQ < 2) { foldQ++; foldLate = 0; } }
      lastT = moving ? ts : 0;
      const t = performance.now();
      for (const a of [...anims]) {
        const k = clamp((t - a.t0) / a.dur, 0, 1);
        a.fn(k);
        if (k >= 1) { anims.delete(a); if (a.done) a.done(); }
      }
      if (refl.run) glide(dt);
      draw();
      if (anims.size || refl.run || LT.busy) kick(); else if (quality && !still) rest();
    }
    const bez = (x1, y1, x2, y2) => (x) => {
      let t = x;
      for (let i = 0; i < 8; i++) {
        const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
        const dx = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
        if (Math.abs(cx) < 1e-5 || !dx) break;
        t = clamp(t - cx / dx, 0, 1);
      }
      return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
    };
    const easeSoft = bez(0.22, 0.7, 0.18, 1);
    const easeOpen = bez(0.55, 0, 0.2, 1);
    const OPEN_MS = 900;

    /* ----- The light comes in: the sheet fades up already printed, then the shutters fold back from the mullion and
       the sun's panes widen across it (no patch popping in with the first frame). Under a page change
       (transitions.js « contact ») they open on its cue, 300 ms after the click, while the room's shade lifts. */
    function ready() {
      if (opened || disposed || (gl && !glReady) || !fontsReady) return;
      opened = true;
      // the type is set ahead of the first letter: making it at the click held the page
      later(() => { if (!disposed && gl && CL && !pressGL) CL.warm(gl, 500, idle, () => { if (!disposed && gl && !pressGL) pressGL = CL.Press(gl, 500); }); }, 1700);
      later(refine, 2600);
      press = 1;
      if (!gl || reduce() || QS.has('arrivee')) { openK = QS.has('arrivee') ? clamp(parseFloat(QS.get('arrivee')) || 0, 0, 1) : 1; canvas.style.opacity = ''; kick(true); return; }
      kick(true);
      canvas.style.transition = 'opacity .6s cubic-bezier(.22, .7, .18, 1)';
      // under a page change the print waits for the page we leave to be gone (never both at once)
      const under = !!(window.TR && window.TR.running);
      if (!under) canvas.style.opacity = '1';
      const cue = under ? 300 : 140;
      const go = () => {
        canvas.style.opacity = '1';
        animate(OPEN_MS, (k) => { openK = easeOpen(k); full = true; }, () => { openK = 1; canvas.style.transition = ''; });
        print(250);
      };
      press = 0;
      const wait = mountT + cue - performance.now();
      if (wait > 8) later(go, wait); else go();
    }

    let toPrint = false;
    function print(wait) { if (plate('at')) gild(wait); else toPrint = true; }

    /* ----- The @ is printed: the die bites the cotton blind, then the foil is laid along the light. It leaves the other
       way round: the foil lifts off, and the cotton comes back. ----- */
    let laying = null;
    function gild(wait) {
      moving = cancel(moving); laying = cancel(laying);
      laying = animate(wait + 1500, (k) => { refl.way = -170 * (1 - easeSoft(clamp((k * (wait + 1500) - wait - 70) / 1430, 0, 1))); }, () => { laying = null; refl.way = 0; });
      press = 0; wipe = -1e-3;
      const T = wait + 1000;
      moving = animate(T, (k) => {
        const t = k * T - wait;
        press = t <= 0 ? 0 : t < 150 ? 1.22 * (t / 150) ** 2 : mix(1.22, 1, easeSoft(clamp((t - 150) / 620, 0, 1)));
        const w = clamp((t - 70) / 760, 0, 1);
        wipe = w >= 1 ? 0 : -Math.max(1e-3, w * w * (3 - 2 * w));
        if (t <= 0) press = 0;
      }, () => { moving = null; press = 1; wipe = 0; });
    }
    function lift(done) {
      moving = cancel(moving);
      const p0 = press, T = 520;
      moving = animate(T, (k) => {
        const t = k * T;
        wipe = Math.max(1e-3, sstep(0, 400, t));
        press = p0 * (1 - sstep(100, 520, t));
      }, () => { moving = null; press = 0; wipe = 0; done(); });
    }

    /* ----- The @: struck by a click, and a mirror for the covers of the reel, which glide with the pointer ----- */
    let striking = null;
    function strike() {
      if (reduce() || !gl || !glReady || !plate('at') || view !== 'at' || moving) return;
      striking = cancel(striking);
      const from = press, x0 = refl.tx;
      // the type bites once more, at once, and the cotton settles back; the foil's reflections jump with it
      striking = animate(620, (k) => {
        press = k < 0.09 ? mix(from, 1.75, sstep(0, 0.09, k)) : mix(1.75, 1, easeSoft((k - 0.09) / 0.91));
        refl.y = refl.ty + 70 * (press - 1);
      }, () => { striking = null; press = 1; });
      refl.tx = x0;
    }
    function glide(dt) {
      const w = 7, step = (p, v, T) => { const c = p - T, e = Math.exp(-w * dt), q = v + w * c; return [T + (c + q * dt) * e, (v - q * w * dt) * e]; };
      [refl.x, refl.vx] = step(refl.x, refl.vx, refl.tx);
      if (!striking) [refl.y, refl.vy] = step(refl.y, refl.vy, refl.ty);
      if (Math.abs(refl.x - refl.tx) + Math.abs(refl.y - refl.ty) < 0.15 && Math.abs(refl.vx) + Math.abs(refl.vy) < 1) refl.run = false;
    }
    function onPointer(e) {
      if (view !== 'at' || !gl || !opened || reduce()) return;
      const b = sec.getBoundingClientRect();
      refl.tx = (0.5 - (e.clientX - b.left) / b.width) * 0.62 * Math.min(b.width, 1600);
      refl.ty = (0.5 - (e.clientY - b.top) / Math.max(1, G ? G.Hs : b.height)) * 320;
      if (!refl.run) { refl.run = true; kick(); }
    }
    on(sec, 'pointermove', onPointer, { passive: true });
    on(window, 'scroll', () => { if (view === 'at' && gl && opened && !reduce()) { refl.ty = -0.6 * window.scrollY; if (!refl.run) { refl.run = true; kick(); } } }, { passive: true });

    // a control's words and icon go, and the next ones come, in place
    const turn = new WeakMap();
    function swap(els, change) {
      const n = (turn.get(els[0]) || 0) + 1;
      turn.set(els[0], n);
      if (reduce() || !els[0].animate) { change(); return; }
      const out = els.map((el) => el.animate({ opacity: [1, 0] }, { duration: 110, easing: 'ease-out', fill: 'forwards' }));
      out[0].onfinish = () => {
        out.forEach((a) => a.cancel());
        if (disposed || turn.get(els[0]) !== n) return;
        change();
        els.forEach((el) => el.animate({ opacity: [0, 1] }, { duration: 240, easing: 'ease-out' }));
      };
    }
    function setLabel(text, icon) {
      const svg = btn.querySelector('svg');
      if (label.textContent === text) return;
      swap([label, svg], () => { label.textContent = text; svg.innerHTML = CK.ICONS[icon]; btn.classList.toggle('is-done', icon === 'check'); });
    }
    async function onCopy() {
      strike();
      const ok = await CK.copy(email, { select: addr, quiet: true });
      if (disposed) return;
      setLabel(say(ok ? 'Copied' : 'Selected, now copy it'), ok ? 'check' : 'copy');
      live.textContent = say(ok ? 'Email address copied.' : 'Your browser blocked the copy. The address is selected, so you can copy it yourself.');
      clearTimeout(labelT);
      labelT = later(() => { setLabel(say('Copy the address'), 'copy'); live.textContent = ''; }, 2600);
    }
    on(btn, 'click', onCopy);
    on(atBox, 'click', onCopy);

    /* ----- The light of the day ----- */
    let lightAnim = null;
    const near = (a, b) => { for (const k in a) { const x = a[k], y = b[k]; if (Array.isArray(x)) { for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 1e-4 * (1 + Math.abs(x[i]))) return false; } else if (Math.abs(x - y) > 1e-4 * (1 + Math.abs(x))) return false; } return true; };
    function updateLight(animated, dur = 1600) {
      const t = now(), next = lightAt(t);
      const text = captionOf(t, next);
      if (cap.textContent !== text) cap.textContent = text;
      stage.dataset.light = next.mode;
      if (!light || !G || !M) { light = next; kick(true); return; }
      // nothing to draw when the light has not moved
      if (LU && near(sceneAt(next, G, M), LU) && Lk >= 1) { light = next; return; }
      lightAnim = cancel(lightAnim);
      if (view === 'fold') sheetsStale = true;
      if (animated && !reduce() && LU) {
        Lfrom = LU; Lk = 0; light = next;
        lightAnim = animate(dur, (k) => { Lk = easeSoft(k); full = true; if (view === 'fold') sheetsStale = true; }, () => { Lfrom = null; Lk = 1; lightAnim = null; });
      } else { light = next; Lfrom = null; Lk = 1; kick(true); }
    }
    function scheduleMinute() {
      later(() => { updateLight(true); scheduleMinute(); }, 60000 - (Date.now() % 60000) + 80);
    }
    on(document, 'visibilitychange', () => { if (document.visibilityState === 'visible') updateLight(true); });

    /* ----- The letter: the characters are laid out by the browser (the mirror has the field's own text box), then
       struck one by one into the plate ----- */
    const LT = { hold: 1, wet: [], items: [], ghosts: [], rect: null, depth: 1.4, bev: 2.4, size: 0, S: 2, busy: false, dirty: false, queue: 0 };
    const segr = window.Intl && Intl.Segmenter ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
    const graphemes = (s) => (segr ? [...segr.segment(s)].map((x) => x.segment) : Array.from(s));
    let fitted = -1;
    function fitText() {
      const b = page.getBoundingClientRect();
      if (b.height < 20) return false;
      const phone = b.width < 620;
      const max = phone ? clamp(b.width * 0.086, 24, 40) : clamp(b.width * 0.052, 34, 92), min = phone ? 17 : 22;
      mirror.textContent = ta.value + '​';
      let size = max;
      for (;;) {
        mirror.style.fontSize = size + 'px';
        if (mirror.scrollHeight <= b.height + 1 || size <= min) break;
        size = Math.max(min, size * 0.9);
      }
      size = Math.round(size * 2) / 2;
      mirror.style.fontSize = ta.style.fontSize = size + 'px';
      fitted = size;
      return true;
    }
    function placeLetter(cascade) {
      if (!fitText()) return;
      mirror.scrollTop = 0;
      const sb = sec.getBoundingClientRect(), pb = page.getBoundingClientRect();
      const scroll = ta.scrollTop;
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;width:0;height:0';
      const node = mirror.firstChild, range = document.createRange();
      range.setStart(node, 0); range.setEnd(node, 1);
      mirror.insertBefore(probe, node);
      const asc = probe.getBoundingClientRect().bottom - range.getBoundingClientRect().top;
      probe.remove();
      const t = performance.now();
      const next = [];
      let i = 0;
      for (const ch of graphemes(ta.value)) {
        const a = i; i += ch.length;
        let r = null;
        if (ch.trim()) { range.setStart(node, a); range.setEnd(node, i); r = range.getClientRects()[0]; }
        next.push({ ch, x: r ? r.left - sb.left : 0, base: r ? r.top - sb.top + asc - scroll : 0, w: r ? r.width : 0, size: fitted, t0: 0, vis: !!r });
      }
      // what the keystroke changed: the characters before and after it stay struck
      const old = LT.items;
      let p = 0;
      while (p < old.length && p < next.length && old[p].ch === next[p].ch) { next[p].t0 = old[p].t0; p++; }
      let q = 0;
      while (q < old.length - p && q < next.length - p && old[old.length - 1 - q].ch === next[next.length - 1 - q].ch) { next[next.length - 1 - q].t0 = old[old.length - 1 - q].t0; q++; }
      const gone = old.slice(p, old.length - q).filter((x) => x.vis);
      if (!reduce() && gone.length < 120) LT.ghosts.push(...gone.map((x) => ({ ...x, out: t })));
      let n = 0;
      const step = cascade ? 26 : Math.min(26, 300 / Math.max(1, next.length - p - q));
      for (let j = p; j < next.length - q; j++) next[j].t0 = t + (next[j].vis ? n++ : n) * step;
      LT.items = next;
      const pad = 10, x0 = pb.left - sb.left - pad, y0 = pb.top - sb.top - pad;
      const rect = [Math.floor(x0), Math.floor(y0), Math.ceil(pb.width + 2 * pad), Math.ceil(pb.height + 2 * pad)];
      // the plate moved or changed size (a keyboard opening, a line more): the whole sheet is drawn once, or the
      // part of the old plate outside the new one stayed painted
      if (!LT.rect || rect.some((v, k) => v !== LT.rect[k])) full = true;
      LT.rect = rect;
      LT.depth = clamp(0.034 * fitted, 0.9, 2.6); LT.bev = clamp(0.055 * fitted, 1.5, 4.4);
      LT.S = Math.min(2, 4000 / Math.max(LT.rect[2], LT.rect[3]));
      LT.dirty = LT.busy = true;
      note.textContent = clipped ? say('Letters stop at 600 characters, so the end of what you pasted was cut off.')
        : ta.value.length > 520 ? (ta.value.length === 599 ? say('1 character left') : ta.value.length > 599 ? say('0 characters left') : say('{0} characters left', 600 - ta.value.length)) : '';
      kick();
    }
    // a character's press: it bites, then the cotton gives a little of it back
    const bite = (u) => (u <= 0 ? 0 : u < 0.2 ? 1.45 * sstep(0, 0.2, u) : mix(1.45, 1, easeSoft(clamp((u - 0.2) / 0.8, 0, 1))));
    function strikeLetter() {
      if (!pressGL || !LT.rect || !LT.dirty) return;
      const t = performance.now(), red = reduce();
      let busy = false;
      const out = [], wet = [];
      LT.size = fitted;
      for (const g of LT.ghosts) { const k = 1 - clamp((t - g.out) / 150, 0, 1); if (k > 0) { busy = true; out.push({ ch: g.ch, x: g.x, base: g.base, size: g.size, k }); } }
      LT.ghosts = LT.ghosts.filter((g) => t - g.out < 150);
      for (const it of LT.items) {
        if (!it.vis) continue;
        const u = red ? 1 : (t - it.t0) / 260;
        if (u < 1) busy = true;
        // it dries in a second
        if (!red && it.t0 && t > it.t0 && t - it.t0 < 1100 && view === 'letter') { busy = true; wet.push([it.x - 0.04 * it.size, it.x + it.w, it.base, (1 - (t - it.t0) / 1100) ** 1.6, it.t0]); }
        out.push({ ch: it.ch, x: it.x, base: it.base, size: it.size, k: (red ? 1 : bite(u)) * LT.hold });
      }
      if (!pressGL.draw(out, LT.rect, LT.S, LT.depth, LT.bev)) { plain = true; form.classList.add('is-plain'); }
      LT.wet = wet.sort((a, b) => b[4] - a[4]).slice(0, 24).flatMap((v) => v.slice(0, 4));
      LT.busy = busy; LT.dirty = busy;
    }
    on(ta, 'input', () => { DRAFT.text = ta.value; if (state === 'letter') placeLetter(false); });
    on(ta, 'scroll', () => { if (state === 'letter') placeLetter(false); });
    on(ta, 'keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); seal(); } });
    on(form, 'keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); goHome(); } });
    form.querySelectorAll('[data-open]').forEach((b) => on(b, 'click', () => {
      const o = OPENERS[+b.dataset.open], cur = ta.value;
      const text = say(o.text), used = OPENERS.map((x) => say(x.text)).find((x) => cur.startsWith(x));
      // the opener replaces another opener; whatever was written after it stays
      ta.value = (text + (used ? cur.slice(used.length) : cur.trim() ? '\n' + cur : '')).slice(0, 600);
      DRAFT = { text: ta.value, subject: o.subject };
      marks();
      ta.focus({ preventScroll: true });
      ta.setSelectionRange(ta.value.length, ta.value.length);
      placeLetter(true);
    }));
    function marks() { form.querySelectorAll('[data-open]').forEach((b) => b.setAttribute('aria-pressed', String(OPENERS[+b.dataset.open].subject === DRAFT.subject))); }

    /* ----- From one state to another ----- */
    let moving = null;
    function setState(s) {
      state = s;
      sec.dataset.state = s;
      home.hidden = s !== 'home'; form.hidden = s !== 'letter'; sealed.hidden = s !== 'sealed';
      window.scrollTo(0, 0);
      refit(true);
    }
    function prepareLetter() {
      if (!gl || !glReady || plain) { plain = true; form.classList.add('is-plain'); return; }
      if (!CL) { plain = true; form.classList.add('is-plain'); return; }
      if (!pressGL) pressGL = CL.Press(gl, 500);
      if (!pressGL) { plain = true; form.classList.add('is-plain'); return; }
      if (!fold) later(() => idle(() => {
        if (disposed || !gl || fold || state !== 'letter') return;
        fold = CL.Fold(gl);
        if (!fold || !LU || !G) return;
        foldPace();
        fold.size(...foldSize(canvas.width, canvas.height));
        idle(() => { if (!disposed && gl && fold && view === 'letter') { fold.draw(0.5, { ...foldOpts(LU, mat(), canvas.width, canvas.height), dry: true }); sheetsStale = true; } });
      }), 900);
    }
    let waiting = 0;
    on(window, 'keydown', (e) => { if (e.key === 'Escape' && waiting) { clearTimeout(waiting); waiting = 0; } });
    function goLetter() {
      if (state !== 'home' || form.classList.contains('is-coming')) return;
      // the first seconds of a first visit: the sheet is still being made ready
      clearTimeout(waiting); waiting = 0;
      if (gl && !glReady) { waiting = later(goLetter, 40); return; }
      prepareLetter();
      ta.value = DRAFT.text;
      marks();
      const enter = () => {
        if (disposed) return;
        form.classList.remove('is-coming', 'is-near');
        sec.classList.remove('is-leaving', 'is-back');
        view = plain ? 'at' : 'letter';
        press = 0; wipe = 0;
        LT.items = []; LT.ghosts = []; LT.hold = 1;
        setState('letter');
        kick(true);
        placeLetter(true);
        keyboard();
        if (wantHome) { wantHome = false; goHome(); }
      };
      striking = cancel(striking);
      if (!gl || reduce()) { enter(); ta.focus({ preventScroll: true }); return; }
      // the field takes the focus within the click (a phone opens its keyboard only then), unseen under the sheet
      toPrint = false;
      form.classList.add('is-coming');
      form.hidden = false;
      fitText();
      ta.focus({ preventScroll: true });
      sec.classList.add('is-leaving');
      later(() => form.classList.add('is-near'), 280);   // its words come up while the relief sinks back
      lift(enter);
    }
    let wantHome = false;
    function goHome() {
      if (form.classList.contains('is-coming')) { wantHome = true; return; }
      if (state === 'home' || moving) return;
      const arrive = () => {
        moving = null;
        LT.hold = 1;
        sec.classList.remove('is-leaving', 'is-folding');
        view = 'at'; press = 0; wipe = 0;
        if (gl && !reduce()) sec.classList.add('is-back');
        setState('home');
        write.focus({ preventScroll: true });
        if (!gl || reduce()) { press = 1; kick(true); return; }
        full = true;
        gild(60);
        later(() => sec.classList.remove('is-back'), 1200);
      };
      if (!gl || reduce() || view !== 'letter') { arrive(); return; }
      // the cotton lets go of the letters, and the page of its words
      sec.classList.add('is-folding');
      moving = animate(280, (k) => { LT.hold = 1 - sstep(0, 1, k); LT.dirty = true; }, arrive);
    }
    // a phone's keyboard covers the bottom of the sheet: the letter's own room shrinks to what is left
    const vv = window.visualViewport;
    let kb = 0;
    function keyboard() {
      let h = 0;
      if (vv && state === 'letter' && vv.scale < 1.05) { h = Math.round(window.innerHeight - vv.height - vv.offsetTop); if (h < 90) h = 0; }
      if (h === kb) return;
      kb = h;
      form.style.setProperty('--kb', kb + 'px');
      if (state === 'letter') placeLetter(false);
    }
    if (vv) { on(vv, 'resize', keyboard); on(vv, 'scroll', keyboard); }
    on(write, 'click', goLetter);
    // a paste longer than the room left is cut by the field (maxlength): said where the count is, and announced
    on(ta, 'paste', (e) => {
      const add = (e.clipboardData && e.clipboardData.getData('text')) || '';
      clipped = add.length > 600 - ta.value.length + Math.abs(ta.selectionEnd - ta.selectionStart);
      if (clipped) later(() => { live.textContent = say('Letters stop at 600 characters, so the end of what you pasted was cut off.'); }, 120);
    });
    on(ta, 'keydown', () => { clipped = false; });
    on($('.pe-back'), 'click', goHome);

    /* ----- The fold ----- */
    let foldK = 0, sealK = 0, sheetsStale = true, sealDone = -1;
    const mailHref = () => `mailto:${email}?subject=${encodeURIComponent(say(DRAFT.subject || 'A letter from your portfolio'))}&body=${encodeURIComponent((DRAFT.text || ta.value).trim().replace(/\n/g, '\r\n'))}`;
    function foldTo() {
      // the packet's box, measured where the sealed state will show it
      const was = [home.hidden, form.hidden, sealed.hidden];
      home.hidden = form.hidden = true; sealed.hidden = false;
      const b = sec.getBoundingClientRect(), r = packet.getBoundingClientRect();
      [home.hidden, form.hidden, sealed.hidden] = was;
      const pw = G.sides ? G.W / 3 : G.W, ph = G.H / 3;
      return { x: (r.left + r.right) / 2 - b.left, y: (r.top + r.bottom) / 2 - b.top, s: Math.min(G.sides ? 1.1 : 1, r.width / pw, r.height / ph) };
    }
    let foldTarget = null;
    // the fold keeps six sheets in memory and casts its shadows: bounded on a large screen, smaller on a slow GPU (its
    // first full frames told, or its late ones)
    let foldQ = 0, foldLate = 0;
    const FOLD_PX = [5.2e6, 2.6e6, 1.4e6];
    function foldSize(cw, ch) { const r = Math.min(1, Math.sqrt(FOLD_PX[foldQ] / (cw * ch))); return [2 * Math.round(cw * r / 2), 2 * Math.round(ch * r / 2)]; }
    function foldPace() {
      const t = gpuTimes.filter((x) => x.full).slice(-30).map((x) => x.ms).sort((a, b) => a - b), m = t.length > 4 ? t[t.length >> 1] : 0;
      foldQ = Math.max(foldQ, quality, m > 9 ? 2 : m > 5 ? 1 : 0);
    }
    function foldOpts(l, m, cw, ch) {
      // the light that casts: the sun (never lower than 27 degrees here, or a flap's shadow would cross the room), or the lamp
      const s = l.sunL, night = light.night, z = Math.max(s[2], 0.5), n1 = Math.hypot(s[0], s[1], z), pl = plate('seal');
      const lv = [l.lampP[0] - G.W / 2, l.lampP[1] - G.H / 2, l.lampP[2]], ln = Math.hypot(...lv);
      const L = [0, 1, 2].map((i) => mix([s[0], s[1], z][i] / n1, lv[i] / ln, night)), lz = Math.max(L[2], 0.5), far = Math.hypot(L[0], L[1]) / lz, kl = Math.min(1, 1.3 / Math.max(far, 1e-3)) / lz;
      return {
        W: G.W, H: G.H, cw, ch, sides: G.sides, to: foldTarget || { x: G.W / 2, y: G.H / 2, s: 1 }, thud, die, dieR: pl ? Math.max(pl.rect[2], pl.rect[3]) : 0,
        win: { gw: l.gw, gb: l.gb, gp: l.gp, gx: l.gx, gpen: l.gpen, open: openK },
        sun: [L[0], L[1], Math.max(L[2], 0.2)], sky: [0, -0.6, 0.8], slant: [L[0] * kl, L[1] * kl], lamp: night,
        seal: pl && sealK > 0 ? [pl.rect[2] / 2 - 3, pl.rect[3] / 2 - 3] : [0, 0], dark: m.dark > 0.5,
      };
    }
    let thud = 0, sealW = 0, die = 0;                 // the seal's blow on the packet, its foil's passage, the die coming down
    function drawFold(l, m, cw, ch) {
      const [fw, fh] = foldSize(cw, ch), d = fw / G.W;
      if (fold.size(fw, fh)) sheetsStale = true;
      gl.disable(gl.SCISSOR_TEST);
      if (sheetsStale) {
        LT.dirty = true;
        strikeLetter();
        for (const k of [0, 1]) {
          renderSheet(l, m, fw, fh, d, { ...letterOpt(), fb: fold.target('front' + k), fade: 1, gobo: k });
          renderSheet(l, m, fw, fh, d, { ...none(), fb: fold.target('desk' + k), fade: 1, gobo: k });
        }
        sheetsStale = false; sealDone = -1;
      }
      const pl = plate('seal'), mark = sealK + 10 * sealW;
      if (sealDone !== mark && pl && sealK > 0) {
        // the seal only: the rest of these two sheets is never read
        const [x0, y0, w, h] = pl.rect;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(Math.max(0, Math.floor(x0 * d) - 2), Math.max(0, Math.floor(fh - (y0 + h) * d) - 2), Math.ceil(w * d) + 4, Math.ceil(h * d) + 4);
        for (const k of [0, 1]) renderSheet(l, m, fw, fh, d, { ...pl, press: sealK, foil: true, wipe: sealW, near: [G.W / 2, G.H / 2, 3.4], fb: fold.target('back' + k), fade: 1, gobo: k });
        gl.disable(gl.SCISSOR_TEST);
        sealDone = mark;
      }
      fold.draw(foldK, foldOpts(l, m, cw, ch));
    }
    /* The hand-over: the mail app takes the letter, and the page says so (it cannot know whether one opened). */
    const sealedLead = $('[data-sealed]'), lead = (a, b) => word(a) + ' ' + word(b);
    on(send, 'click', () => later(() => {
      if (disposed || state !== 'sealed') return;
      sealedLead.innerHTML = lead('Your mail app should be open now.', 'If nothing opened, copy the letter: my email address is copied with it.');
      live.textContent = say('Your mail app should be open now. If nothing opened, copy the letter.');
    }, 700));
    function showSealed() {
      sec.classList.remove('is-folding');
      form.inert = false;
      sealedLead.innerHTML = lead('Your letter is sealed but not sent yet.', 'Open it in your mail app, or copy it and send it however you like.');
      send.href = mailHref();
      setState('sealed');
      const p = $('[data-sealed]');
      p.focus({ preventScroll: true });
      live.textContent = say('Your letter is sealed but not sent yet.');
    }
    function seal() {
      if (state !== 'letter' || moving) return;
      if (!ta.value.trim()) { ta.focus(); note.textContent = live.textContent = say('Write a few words first.'); return; }
      DRAFT.text = ta.value;
      ta.blur();
      if (!plain && gl && !fold && CL) fold = CL.Fold(gl);
      if (plain || !gl || !fold) { showSealed(); return; }
      foldPace();
      foldLate = 0;
      foldTarget = foldTo();
      for (const it of LT.items) it.t0 = 0;
      LT.ghosts = [];
      sheetsStale = true; sealK = 0; foldK = 0;
      view = 'fold';
      if (reduce()) { foldK = 1; sealK = 1; showSealed(); kick(true); return; }
      sealW = die = thud = 0;
      sec.classList.add('is-folding');
      // the letter folds as it was: nothing more can be typed into it, nor focused under the fold
      form.inert = true;
      moving = animate(G.sides ? 3100 : 2500, (k) => { foldK = k; full = true; }, () => { foldK = 1; showSealed(); stamp(); });
    }
    // the die comes down (its shadow first), strikes the packet blind, and the foil is laid along the light
    function stamp() {
      const T = 1080, hit = 170;
      moving = animate(T, (k) => {
        const t = k * T;
        die = t < hit ? (t / hit) ** 1.6 : 1 - sstep(hit, hit + 120, t);
        sealK = t < hit ? 0.0021 * (t > 0) : t < hit + 55 ? 1.45 * sstep(hit, hit + 55, t) : mix(1.45, 1, easeSoft(clamp((t - hit - 55) / 520, 0, 1)));
        thud = t < hit ? 0 : t < hit + 55 ? sstep(hit, hit + 55, t) : 1 - easeSoft(clamp((t - hit - 55) / 420, 0, 1));
        const w = clamp((t - hit - 60) / 620, 0, 1);
        sealW = t < hit + 60 ? -1e-3 : w >= 1 ? 0 : -Math.max(1e-3, w * w * (3 - 2 * w));
        full = true;
      }, () => { sealK = 1; sealW = die = thud = 0; moving = null; });
    }
    // seen already, or in a hurry: a click or a key ends the fold at once, without cutting it
    function hurry() {
      const a = moving;
      if (!a || !sec.classList.contains('is-folding') || a.hurried) return;
      const t = performance.now();
      if (t - a.t0 < 260) return;   // the gesture that started it is not over
      const k = clamp((t - a.t0) / a.dur, 0, 0.999), left = a.dur * (1 - k);
      if (left < 420) return;
      a.hurried = true;
      a.dur = 420 / (1 - k); a.t0 = t - k * a.dur;
    }
    on(sec, 'pointerdown', hurry);
    on(document, 'keydown', (e) => { if (!e.repeat && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') && sec.classList.contains('is-folding') && moving) { e.preventDefault(); hurry(); } });
    on(form, 'submit', (e) => { e.preventDefault(); seal(); });
    function unfold() {
      if (state !== 'sealed') return;
      moving = cancel(moving);
      const back = () => {
        moving = null;
        view = plain ? 'at' : 'letter';
        press = 0;
        sec.classList.remove('is-folding');
        form.classList.remove('is-coming', 'is-near'); form.inert = false;
        sealK = sealW = 0;
        setState('letter');
        kick(true);
        placeLetter(false);
        for (const it of LT.items) it.t0 = 0;
        ta.focus({ preventScroll: true });
      };
      if (plain || !gl || !fold || reduce()) { back(); return; }
      sealed.hidden = true;
      sec.classList.add('is-folding');
      const s0 = sealK, T = G.sides ? 2100 : 1800;
      die = thud = 0;
      // the controls come back while the sheet lies down
      later(() => { form.classList.add('is-coming', 'is-near'); form.inert = true; form.hidden = false; sec.classList.remove('is-folding'); }, T - 320);
      moving = animate(T, (k) => {
        const t = k * T;
        sealW = t < 300 ? Math.max(1e-3, sstep(0, 300, t)) : 1;
        sealK = s0 * (1 - sstep(140, 380, t));
        // it opens the way it closed, the other way round, a little faster than it was folded
        const u = clamp((t - 260) / (T - 260), 0, 1);
        foldK = 1 - (u < 0.5 ? 0.5 * (2 * u) ** 1.35 : 1 - 0.5 * (2 - 2 * u) ** 1.5);
        full = true;
      }, () => { sealW = 0; back(); });
    }
    on($('.pe-unfold'), 'click', unfold);
    on(copyLetter, 'click', async () => {
      const sp = copyLetter.querySelector('[data-label]');
      const ok = await CK.copy(`${(DRAFT.text || ta.value).trim()}\n\n${email}`, { quiet: true });
      if (disposed) return;
      copyLetter.style.minWidth = copyLetter.offsetWidth + 'px';   // the button keeps its size under a shorter word
      swap([sp], () => { sp.textContent = say(ok ? 'Copied' : 'Copy failed'); });
      live.textContent = say(ok ? 'Letter copied, with my address under it.' : 'Your browser blocked the copy. Unfold the letter, then select the text and copy it yourself.');
      if (!ok) sealedLead.innerHTML = lead('Your browser blocked the copy.', 'Unfold the letter, then select the text and copy it yourself.');
      clearTimeout(letterT);
      letterT = later(() => swap([sp], () => { sp.textContent = say('Copy the letter'); copyLetter.style.minWidth = ''; }), 2600);
    });

    /* ----- Review: force an hour of the day (kept in memory: the artifact keeps only the #hash) ----- */
    function setHeure(v) {
      override = v && instantOf(v) ? v : null;
      updateLight(true, 1100);
      return override;
    }
    window.EMPREINTE = { setHeure, get heure() { return override; }, open: () => openK, get etat() { return { state, view, plain, size: fitted, items: LT.items.length, quality, foldK, sealK }; } };
    if (MESURE) {
      // GPU cost of n frames, full sheet or the plate only (ms per frame)
      window.EMPREINTE.mesure = async (n = 30, all = true) => {
        if (!gl || !tq || !glReady) return null;
        const q = gl.createQuery();
        gl.finish();
        gl.beginQuery(tq.ext.TIME_ELAPSED_EXT, q);
        const keepTq = tq; tq = null;
        for (let i = 0; i < n; i++) { full = all; if (view === 'fold') sealDone = -1; draw(); }
        tq = keepTq;
        gl.endQuery(tq.ext.TIME_ELAPSED_EXT);
        for (let i = 0; i < 200; i++) {
          await new Promise((r) => requestAnimationFrame(r));
          if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
        }
        const ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
        return { ms: ns / 1e6 / n, w: canvas.width, h: canvas.height, disjoint: gl.getParameter(tq.ext.GPU_DISJOINT_EXT) };
      };
      // one frame of the fold at k, for frame-by-frame films
      window.EMPREINTE.poincon = (d, s, w) => { die = d; sealK = s; sealW = w; thud = 0; full = true; draw(); };
      window.EMPREINTE.pli = (k, s = 0) => { sealW = die = thud = 0; if (!fold) fold = CL.Fold(gl); moving = cancel(moving); if (view !== 'fold') { foldTarget = foldTo(); view = 'fold'; sheetsStale = true; for (const it of LT.items) it.t0 = 0; sec.classList.add('is-folding'); } foldK = k; sealK = s; full = true; draw(); };
    }

    /* ----- The other language: the words marked data-t have changed (I18N.set), here are the others. An opener still
       at the head of the letter changes too; what the visitor wrote never does. ----- */
    on(document, 'mg:lang', () => {
      setLabel(say('Copy the address'), 'copy');
      clearTimeout(letterT);
      copyLetter.style.minWidth = '';
      copyLetter.querySelector('[data-label]').textContent = say('Copy the letter');
      ta.placeholder = say('Write here');
      if (state !== 'sealed' && view !== 'fold') {
        for (const o of OPENERS) for (const was of I18N.both(o.text)) {
          if (!ta.value.startsWith(was)) continue;
          ta.value = DRAFT.text = (say(o.text) + ta.value.slice(was.length)).slice(0, 600);
          break;
        }
      }
      send.href = mailHref();
      note.textContent = '';
      updateLight(false);
      refit(true);
      if (state === 'letter') placeLetter(true);
    });

    /* ----- Theme: the paper changes with the page, at the page's pace ----- */
    offs.push(CK.onTheme(() => {
      const next = material(stage);
      const stale = () => { if (view === 'fold') sheetsStale = true; };
      if (reduce() || !M) { M = next; Mfrom = null; Mk = 1; stale(); kick(true); return; }
      Mfrom = Mk < 1 && Mfrom ? lerpObj(Mfrom, M, Mk) : M;
      M = next; Mk = 0;
      animate(500, (k) => { Mk = easeSoft(k); full = true; stale(); }, () => { Mfrom = null; Mk = 1; stale(); kick(true); });
    }));

    /* ----- The plates, computed when their size changes ----- */
    function bake(kind) {
      const L = G && G[kind], t0 = performance.now();
      if (disposed || !gl || !L) return;
      E.plate(kind, L, (ok) => {
        if (disposed || !gl) return;
        if (!ok) { bake(kind); return; }   // no worker any more: computed here
        if (MESURE) canvas._bakeMs = performance.now() - t0;
        if (kind === 'seal') sealDone = -1;
        kick(true);
        if (kind === 'at' && toPrint) { toPrint = false; if (view === 'at' && state === 'home' && !moving) gild(0); }
      });
    }

    /* ----- Resize: refit at once, rebake the plates when the size settles ----- */
    function refit(immediate) {
      const L = layout();
      if (!L) return;
      const moved = !G || G.W !== L.W || G.H !== L.H;
      G = L;
      if (G.at && !gl) {
        // the plain @ stands exactly where the printed one would
        mctx.font = FONT(1000);
        const f = mctx.measureText('@'), up = (f.fontBoundingBoxAscent || 970) / 1000, dn = (f.fontBoundingBoxDescent || 305) / 1000, ln = G.at.lines[0], z = G.at.size;
        css.style.cssText = `font-size:${z}px;left:${ln.x.toFixed(2)}px;top:${(ln.base - z * (0.5 + (up - dn) / 2)).toFixed(2)}px`;
      }
      if (moved && state === 'letter') placeLetter(false);
      if (moved && view === 'fold') { foldTarget = foldTo(); sheetsStale = true; }
      if (fontsReady && gl) {
        clearTimeout(bakeT);
        const go = () => { bake('at'); if (state !== 'home') bake('seal'); };
        if (immediate || !plate('at')) go(); else bakeT = later(go, 160);
      }
      kick(true);
    }
    const ro = new ResizeObserver(() => refit(false));

    /* ----- Start ----- */
    M = material(stage);
    const tInit = performance.now();
    if (!initGL()) noGL();
    else if (!reduce() && !QS.has('arrivee')) canvas.style.opacity = '0';   // until the sheet and its print are ready
    if (MESURE) canvas._initMs = performance.now() - tInit;
    G = layout();
    updateLight(false);
    refit(false);
    ro.observe(sec);
    scheduleMinute();
    Promise.race([
      Promise.all([document.fonts.load(FONT(100)), document.fonts.load(FONT(16, 500))]).then(() => document.fonts.ready),
      new Promise((r) => setTimeout(r, 2500)),
    ]).then(() => {
      if (disposed) return;
      fontsReady = true;
      refit(true);
      ready();
    });

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      anims.clear();
      for (const t of timers) clearTimeout(t);
      timers.clear();
      ro.disconnect();
      offs.forEach((f) => f());
      if (window.EMPREINTE && window.EMPREINTE.setHeure === setHeure) delete window.EMPREINTE;
      if (gl) {
        try {
          if (pressGL) pressGL.dispose();
          if (fold) fold.dispose();
          if (tq) tq.pending.forEach((x) => gl.deleteQuery(x.q));
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          // the engine goes back to its place, ready for a quick return; its canvas gives its memory back a little later
          E.onCovers = null;
          if (!gl.isContextLost()) { const keep = POOL = E; keep.sleep = setTimeout(() => { if (POOL === keep) { keep.canvas.remove(); keep.canvas.width = keep.canvas.height = 4; } }, 120000); }
        } catch (e) { /* the context may be gone */ }
      }
      gl = null;
    };
  }

  /* ---------- The portfolio's Contact page: app.js mounts it in <main> and keeps its teardown ---------- */
  window.ContactPage = {
    mount(main) {
      main.innerHTML = '<div class="page-contact p-empreinte"></div>';
      return mount(main.firstElementChild);
    },
    // for the page change (transitions.js « contact »): the scene of the moment, and how far the shutters are open
    mood() { const el = document.querySelector('.page-contact'); const l = (el && el.dataset.light) || 'day'; return l === 'night' ? 'evening' : l; },
    openK() { return window.EMPREINTE && window.EMPREINTE.open ? window.EMPREINTE.open() : 1; },
  };
  /* The first visit to Contact would compile its shaders while the page changes, the GPU's driver would finish them at
     the first draw, and the @ would be measured, drawn and computed under the motion. All of it is made ready before,
     one piece per idle moment; the page takes the engine at whatever point it is. */
  function prewarm() {
    let E = null, gl = null, at = null, d = 1;
    const next = (fn) => idle(() => { if (POOL !== E || E.failed || gl.isContextLost()) return; try { fn(); } catch (e) { /* the page will do it itself */ } });
    // the page laid out once, unseen: the size of its sheet and of its @
    function make() {
      if (POOL || document.querySelector('.page-contact')) return;
      const box = document.createElement('div');
      box.className = 'page-contact p-empreinte';
      box.inert = true;
      box.style.cssText = 'position:fixed;inset:0;overflow:hidden;visibility:hidden;pointer-events:none';
      box.innerHTML = markup();
      document.body.appendChild(box);
      const b = box.firstElementChild.getBoundingClientRect();
      at = box.querySelector('.pe-at').getBoundingClientRect();
      box.remove();
      d = Math.min(2, window.devicePixelRatio || 1);
      E = POOL = engine(Math.round(b.width * d), Math.round(b.height * d));
      if (!E) return;
      gl = E.gl;
      next(compiled);
    }
    const compiled = () => { if (!E.done()) { setTimeout(() => next(compiled), 60); return; } if (!E.failed) next(firstDraw); };
    function firstDraw() {
      const target = () => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 4, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return x; };
      gl.viewport(0, 0, 4, 4);
      gl.useProgram(E.sheet.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, E.tex.none);
      const U = E.U, f = (n, ...v) => U[n] && gl['uniform' + v.length + 'f'](U[n], ...v);
      f('uRes', 4, 4); f('uDpr', 1); f('uFade', 0.5); f('uPlate', 0, 0, 4, 4); f('uAt', -9, -9, 99, 99); f('uPress', 1); f('uFoil', 1); f('uInk', 1); f('uDepth', 4); f('uBev', 4);
      f('uSunL', 0, -0.7, 0.7); f('uSunC', 1, 1, 1); f('uSunA', 0.01); f('uGoboK', 1); f('uSkyP', 2, -9, 9); f('uSkyC', 1, 1, 1); f('uSkyF', 9, 9); f('uLampP', 2, -9, 9); f('uLampC', 1, 1, 1); f('uLampK', 1, 9, 0, 1);
      f('uAmb', 1, 1, 1); f('uRoom', 1, 1, 1); f('uExpo', 1, 1, 1); f('uPaper', 1, 1, 1); f('uCoral', 1, 0.2, 0.1); f('uInkC', 0, 0, 0); f('uKnee', 0.7); f('uGP', -1, 4, 0, 0.5); f('uCovK', 1); f('uCovS', 9, 9); f('uCovZ', 0, 0, 1); f('uOpen', 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const fb = gl.createFramebuffer(), out = target();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, out, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fb); gl.deleteTexture(out);
      gl.flush();
      next(() => { inkBox(true); next(shapes); });
    }
    // the paper at the sheet's size, then the @'s plate
    function shapes() {
      const L = atLayout({ x0: 0, y0: 0, x1: at.width, y1: at.height }, false, true);
      E.paperSoon(d, E.canvas.width, E.canvas.height, () => next(() => E.plate('at', L, null)));
    }
    document.fonts.load(FONT(100)).then(() => idle(make), () => {});
  }
  const idle = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 3000 }) : (fn) => setTimeout(fn, 600);
  // a phone's memory is short: there, it waits for a finger on the menu or on a way to Contact
  if (window.matchMedia('(pointer: coarse)').matches) {
    const soon = (e) => { if (!e.target.closest || !e.target.closest('#menuBtn, [data-nav="contact"], a[href="#contact"]')) return; removeEventListener('pointerdown', soon, true); prewarm(); };
    addEventListener('pointerdown', soon, true);
  } else {
    // never during the opening: it would stop its pictures for a tenth of a second or more
    const rest = () => { if (document.documentElement.classList.contains('op-wip') || document.querySelector('.op-layer')) setTimeout(rest, 500); else idle(prewarm); };
    addEventListener('load', () => setTimeout(rest, 1500), { once: true });
  }
})();
