/* The darkroom: a slow, careful exposure, then an instant development.

   A piece is an extruded outline (signed distance) with one or more stress fields (Q = sx - sy, U = 2 txy, in fringe orders at 560 nm).
   Exposing sends rays through a lens into the slab: they refract, walk through the thickness adding up the stress they meet, and leave
   for the light table. Between two filters turned by psi, the light that gets through is A + cos(2 psi) B + sin(2 psi) D. The exposure keeps
   A, B and D, so the filter, the lamp and the sheets can then move over a finished photograph at the cost of three texture reads. */

const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`;

const EXPOSE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 v; out uvec4 o;
uniform sampler2D F0, F1, S;
uniform vec4 box, load, crop; uniform vec2 fn, sn, fov, px; uniform float H, ior, rim, ortho, gap, cone, room, absorb, wave, aper, zf;
uniform vec3 cam; uniform mat3 rot; uniform vec4 pool; uniform vec3 poolB; uniform vec4 win; uniform vec2 winB; uniform vec4 pin;
uniform vec4 press[12]; uniform int np, from; uniform float table, amb;

vec4 cub(sampler2D T, vec2 uv, vec2 n){                       // smooth B-spline lookup, four bilinear reads
  vec2 x = uv * n - .5, i = floor(x), f = x - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1. - 3. * f + 3. * f2 - f3) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w2 = (1. + 3. * f + 3. * f2 - 3. * f3) / 6., w3 = f3 / 6.;
  vec2 a = w0 + w1, b = w2 + w3, ca = (i - .5 + w1 / a) / n, cb = (i + 1.5 + w3 / b) / n;
  return (textureLod(T, ca, 0.) * a.x + textureLod(T, vec2(cb.x, ca.y), 0.) * b.x) * a.y + (textureLod(T, vec2(ca.x, cb.y), 0.) * a.x + textureLod(T, cb, 0.) * b.x) * b.y;
}
vec2 shape(vec2 p){ vec2 t = (p - box.xy) / box.zw, q = clamp(t, .002, .998); vec2 s = cub(S, q, sn).rg; s.r -= length((t - q) * box.zw); return s; }
float sd(vec2 p){ return shape(p).r; }
vec2 gd(vec2 p){ float e = .3; vec2 g = vec2(sd(p + vec2(e, 0.)) - sd(p - vec2(e, 0.)), sd(p + vec2(0., e)) - sd(p - vec2(0., e))); return g / max(length(g), 1e-4); }
// how far the moulded face sits below the plate's top: recessed panels, the round rim, the faint disc an ejector pin leaves
float mark(vec2 p){ return pin.w * smoothstep(pin.z + .12, pin.z - .12, length(p - pin.xy)); }
float rel(vec2 p){ vec2 t = shape(p); float a = rim - clamp(t.r, 0., rim); return t.g + mark(p) + rim - sqrt(max(rim * rim - a * a, 0.)); }
float dip(vec2 p){ return shape(p).g + mark(p); }
vec2 ripple(vec2 p){ return wave * vec2(sin(p.x * .31 + 1.7 * sin(p.y * .17)) + .5 * sin(p.y * .53 + p.x * .11), sin(p.y * .37 + 1.3 * sin(p.x * .21)) + .5 * sin(p.x * .47 - p.y * .13)); }   // moulded plastic is never quite flat
vec3 face(vec2 p, float s){
  float a = clamp(1. - s / rim, 0., 1.), b = sqrt(max(1. - a * a, 0.)), e = .16;
  vec2 g = (vec2(dip(p + vec2(e, 0.)) - dip(p - vec2(e, 0.)), dip(p + vec2(0., e)) - dip(p - vec2(0., e))) / (2. * e) + ripple(p)) * b;
  if (a > 0.) g -= gd(p) * a; return normalize(vec3(g, b + 1e-3));
}
vec2 stress(vec2 p){
  vec2 uv = (p - box.xy) / box.zw; vec4 a = cub(F0, uv, fn), w = load;
  if (np > 0) { w = vec4(0.); for (int k = 0; k < np; k++) if (p.x >= press[k].x && p.x < press[k].y) w = vec4(press[k].z, press[k].w, 0., 0.); }
  vec2 s = a.xy * w.x + a.zw * w.y;
  if (w.z != 0. || w.w != 0.) { vec4 b = cub(F1, uv, fn); s += b.xy * w.z + b.zw * w.w; }
  return s;
}
float tableLight(vec3 p, vec3 d){                              // where a ray lands on the light table; the lamp under it fades outwards
  if (d.z > -.02) return amb;
  float g = smoothstep(cone, mix(.8, 1., smoothstep(.05, .4, cone)), -d.z); vec2 q = p.xy + d.xy / -d.z * (p.z + H * .5 + gap);
  if (pool.z > 0.) { float c = cos(poolB.y), s = sin(poolB.y); vec2 e = q - pool.xy; e = vec2(e.x * c + e.y * s, e.y * c - e.x * s) / pool.zw; float r = length(e); g *= mix(poolB.z, 1., exp(-pow(r, poolB.x))); }
  return mix(amb, 1., g);                                      // amb: what the walls of a lit room send into the sides of the plastic
}
float roomLight(vec3 r){                                       // one long window, edges soft, brighter towards its middle; a dim ceiling behind it
  float up = smoothstep(.02, .5, r.z); vec2 q = vec2(r.x * cos(winB.x) + r.y * sin(winB.x), r.y * cos(winB.x) - r.x * sin(winB.x)) - win.xy, k = smoothstep(win.zw + winB.y, win.zw - winB.y, abs(q));
  return (k.x * k.y * (.72 + .28 * cos(q.y / max(win.w, .01) * 1.4)) + .035) * up;
}
struct Hit { float A, M, P, c, n, th; };
Hit shoot(vec2 uv, vec2 lens){
  vec3 ro, rd; Hit z = Hit(0., 0., 0., 0., 0., 0.);
  if (ortho > .5) { ro = cam + rot * vec3(uv * fov, 0.); rd = rot * vec3(0., 0., -1.); }
  else { vec3 l = vec3(lens * aper, 0.), t = vec3(uv * fov, -1.) * zf; ro = cam + rot * l; rd = normalize(rot * (t - l)); }
  if (rd.z > -.004) return z;
  float h = H * .5, t = (h - ro.z) / rd.z; vec3 p = ro + rd * t, n; bool hit = false;
  float run = H / max(-rd.z, .02), lat = length(rd.xy), a = 0., last = 0.;
  for (int k = 0; k < 48; k++) {                               // walk down through the plate's thickness until plastic
    vec3 q = p + rd * a; vec2 sh = shape(q.xy); float s = sh.r, w = rim - clamp(s, 0., rim), top = h - (sh.g + mark(q.xy) + rim - sqrt(max(rim * rim - w * w, 0.)));
    if (s > 0. && q.z <= top + .004 && q.z >= -top) { hit = true; break; }
    last = a; if (a >= run) break;
    float st = s > 0. ? max((q.z - top) / max(-rd.z, .05) * .6, .012) : max(-s * .95, .03) / max(lat, .02);
    a = min(a + st, run);
  }
  if (!hit) { z.A = table > 1.5 ? .5 : .5 * tableLight(ro + rd * ((-h - ro.z) / rd.z), rd) * table; return z; }      // the bare table: glass without stress (table 2: evenly lit, edge to edge)
  if (a > 0.) for (int k = 0; k < 8; k++) { float m = .5 * (a + last); vec3 q = p + rd * m; float top = h - rel(q.xy); if (sd(q.xy) > 0. && abs(q.z) <= top) a = m; else last = m; }
  p += rd * a; float s0 = sd(p.xy), top0 = h - rel(p.xy);
  n = face(p.xy, s0); if (p.z < top0 - .02) n = mix(n, vec3(-gd(p.xy), 0.), smoothstep(.02, .12, top0 - p.z) * smoothstep(.3, .1, s0)); if (dot(n, rd) > 0.) n = normalize(n - rd * dot(n, rd) * 1.02); n = normalize(n);
  vec3 r = reflect(rd, n); float c0 = clamp(-dot(rd, n), 0., 1.), fr = .046 + .954 * pow(1. - c0, 5.);
  vec3 d = refract(rd, n, 1. / ior); if (dot(d, d) < .1) d = rd;
  vec2 sum = vec2(0.); float w = 1., len = 0.; vec3 q = p; const int K = 14; int bounce = 0;
  float ds = min((H - rel(p.xy)) / max(-d.z, .12), 3. * H) / float(K - 2);
  for (int k = 0; k < K + 8; k++) {
    vec3 m = q + d * ds; float sm = sd(m.xy), back = -h + rel(m.xy);
    if (m.z <= back) { float f0 = 0., f1 = 1., f = .5; for (int j = 0; j < 6; j++) { f = .5 * (f0 + f1); vec3 c = mix(q, m, f); if (c.z <= -h + rel(c.xy)) f1 = f; else f0 = f; } sum += stress(m.xy) * ds * f / H; len += ds * f; q = mix(q, m, f); break; }
    if (sm < 0. && bounce < 3) { float s1 = sd(q.xy), f = clamp(s1 / max(s1 - sm, 1e-4), 0., 1.); m = mix(q, m, f); vec3 gn = vec3(gd(m.xy), 0.); sum += stress(m.xy) * ds * f / H; len += ds * f; q = m; if (dot(d, gn) < 0.) { d = reflect(d, gn); q += gn * .01; bounce++; w *= .9; } continue; }
    sum += stress(m.xy) * ds / H; len += ds; q = m;
  }
  vec3 ne = face(q.xy, sd(q.xy)); ne.xy = -ne.xy; vec3 e = refract(d, ne, ior); float out1 = 0.;
  if (dot(e, e) < .1) e = vec3(d.xy, 0.); else out1 = 1. - pow(1. - clamp(-dot(e, ne), 0., 1.), 3.);
  float K1 = tableLight(q, e) * (1. - fr) * .96 * w * out1 * smoothstep(.0, .22, c0) + amb * (1. - out1) * (1. - fr) * mix(.012, .13, smoothstep(-.7, .9, p.z / h + .5 * d.y));   // light trapped in the slab comes back dimmer, from the walls
  z.c = 1.; z.A = .5 * K1; z.P = K1 * (1. - exp(-absorb * len)); z.M = fr * roomLight(r) * room; z.n = length(sum); z.th = .5 * atan(sum.y, sum.x);
  return z;
}
float hash(uvec2 q){ q = 1103515245u * ((q >> 1u) ^ (q.yx)); uint n = 1103515245u * (q.x ^ (q.y >> 3u)); return float(n) * (1. / float(0xffffffffu)); }
float tent(float u){ u = 2. * u - 1.; return sign(u) * (1. - sqrt(1. - abs(u))); }
void main(){                                                   // one ray: what it met goes into four half-size numbers (transmission, order, direction, then reflection, tint and coverage together)
  uvec2 g = uvec2(gl_FragCoord.xy); vec4 j0 = vec4(hash(g), hash(g + 71u), hash(g + 139u), hash(g + 211u));
  float k = float(from) + .5; vec4 u = fract(j0 + k * vec4(.8566748838545, .7338918566271, .6287067210378, .5385972572236));
  float a = 6.2831853 * u.w; Hit h = shoot(v * crop.xy + crop.zw + vec2(tent(u.x), tent(u.y)) * 2. * px, sqrt(u.z) * vec2(cos(a), sin(a)));
  uint x = packHalf2x16(vec2(h.A, h.n)); o = uvec4(x & 65535u, x >> 16u, packHalf2x16(vec2(h.th, 0.)) & 65535u, uint(clamp(sqrt(h.M * .5) * 255. + u.x, 0., 255.)) | uint(clamp(h.P * 127. + u.y, 0., 127.)) << 8u | uint(h.c) << 15u);
}`;
/* Up to four rays per pixel are turned into light and added to the plate. This second, small program is the only one that writes three pictures at once:
   on Windows a program is translated again, on the thread that also scrolls the page, the first time it writes more than one. For the long one above that took over a second. */
const SETTLE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
in vec2 v; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
uniform usampler2D R0, R1, R2, R3; uniform sampler2D L; uniform float alpha, mono; uniform int aa;
void one(uvec4 r){
  vec2 a = unpackHalf2x16(r.x | r.y << 16u); float A = a.x, n = a.y, th = unpackHalf2x16(r.z).x, M = float(r.w & 255u) / 255.;
  float q = clamp(n / 16., 0., 1.), soft = exp(-pow(n / 60., 2.)), s2 = sin(2. * (th - alpha)), dm = 6.2831853 * n * mono;
  o0 += vec4(A, M * M * 2., float((r.w >> 8u) & 127u) / 127., float(r.w >> 15u)); o1 += A * vec4(texture(L, vec2(q, .25)).rgb, cos(dm) * soft); o2 += A * s2 * vec4(texture(L, vec2(q, .75)).rgb, sin(dm) * soft);
}
void main(){
  o0 = o1 = o2 = vec4(0.); ivec2 p = ivec2(gl_FragCoord.xy); one(texelFetch(R0, p, 0)); if (aa > 1) one(texelFetch(R1, p, 0)); if (aa > 2) one(texelFetch(R2, p, 0)); if (aa > 3) one(texelFetch(R3, p, 0));
  float f = 1. / float(aa); o0 *= f; o1 *= f; o2 *= f;
}`;

/* Development. Lengths are pixels of the finished print. What lies beyond `sheet` (a point, a normal; `band` closes it with a second
   edge), inside `rect` (left, top, right, bottom) or inside `disc` takes the second look (B); the rest takes the first (A). tone 0: white light, in colour. tone 1: one wavelength, in greys.
   fall: [x, inner, outer], the lamp over the belt lights only what passes near x. dusk: the light goes out between these two heights. */
const DEVELOP = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 v; out vec4 o; uniform sampler2D T0, T1, T2;
uniform vec4 uv, sheet, rect; uniform float band; uniform vec2 res; uniform vec3 disc, lampA, lampB, leak, tint, sky; uniform vec2 psi, tone, inn; uniform vec3 lift, fall; uniform vec2 dusk; uniform float gain, alphaOut, shoulder, edges;
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(12.92 * c, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 look(vec4 a, vec4 b, vec4 d, float ps, float tn, float in1, vec3 lamp){
  float c2 = cos(2. * ps), s2 = sin(2. * ps); vec3 B = mix(b.rgb, vec3(b.a), tn), D = mix(d.rgb, vec3(d.a), tn);
  vec3 on = max(a.r + c2 * B + s2 * D, 0.) + 2. * a.r * leak, off = 2. * a.r - a.b * (1. - tint);
  return mix(off, on, in1) * lamp + a.g * sky;
}
void main(){
  vec2 P = vec2(v.x * .5 + .5, .5 - v.y * .5) * res, t = uv.xy + vec2(P.x / res.x, 1. - P.y / res.y) * uv.zw; vec4 a = texture(T0, t), b = texture(T1, t), d = texture(T2, t); float k = 0.;
  if (dot(sheet.zw, sheet.zw) > 0.) { float e = dot(P - sheet.xy, sheet.zw); k = smoothstep(-.6, .6, e); if (band > 0.) k *= smoothstep(.6, -.6, e - band); }
  if (rect.z > 0.) { vec2 e = smoothstep(vec2(-.5), vec2(.5), P - rect.xy) * smoothstep(vec2(.5), vec2(-.5), P - rect.zw); k = e.x * e.y; }
  if (disc.z > 0.) k = smoothstep(.6, -.6, length(P - disc.xy) - disc.z);
  vec3 c = vec3(0.); if (k < 1.) c += (1. - k) * look(a, b, d, psi.x, tone.x, inn.x, lampA); if (k > 0.) c += k * look(a, b, d, psi.y, tone.y, inn.y, lampB);
  if (fall.z > 0.) { float e = smoothstep(fall.z, fall.y, abs(P.x - fall.x)); c *= mix(.045, 1., e * e); }
  if (dusk.y > 0.) { float e = smoothstep(dusk.y, dusk.x, P.y / res.y); c *= e * e; }
  c = c * gain + lift; if (shoulder > 0.) { vec3 x = max(c - shoulder, 0.); c = min(c, shoulder) + (1. - shoulder) * (1. - exp(-x / (1. - shoulder))); }
  float n = hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 17.3) - 1.; vec3 s = srgb(c); float A = alphaOut > .5 ? clamp(a.a, 0., 1.) : 1.; o = vec4(s + n / 255. * step(.0005, max(s.r, max(s.g, s.b))), A);
  if (alphaOut > .5) o.rgb = min(o.rgb, vec3(A));
}`;

/* --- light ------------------------------------------------------------------------------------------------------ */
const gau = (l, m, a, b) => Math.exp(-.5 * ((l - m) / (l < m ? a : b)) ** 2);
const cmf = l => [1.056 * gau(l, 599.8, 37.9, 31) + .362 * gau(l, 442, 16, 26.7) - .065 * gau(l, 501.1, 20.4, 26.2),
  .821 * gau(l, 568.8, 46.9, 40.5) + .286 * gau(l, 530.9, 16.3, 31.1), 1.217 * gau(l, 437, 11.8, 36) + .681 * gau(l, 459, 26, 13.8)];
const toRGB = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z];
function spectrum(n) {                                          // row 0: white light times cos(retardation), row 1: times sin, orders 0 to 16
  const l = Array.from({ length: 76 }, (_, i) => 400 + 4 * i), c = l.map(cmf), sum = [0, 1, 2].map(k => c.reduce((a, b) => a + b[k], 0));
  const out = new Float32Array(n * 2 * 4), wp = [.9505, 1, 1.089];
  for (let i = 0; i < n; i++) for (let row = 0; row < 2; row++) {
    const N = 16 * i / (n - 1), v = [0, 0, 0];
    l.forEach((w, j) => { const d = 2 * Math.PI * N * 560 / w, f = row ? Math.sin(d) : Math.cos(d); for (let k = 0; k < 3; k++) v[k] += f * c[j][k]; });
    out.set([...toRGB(v.map((x, k) => x / sum[k] * wp[k])), 1], (row * n + i) * 4);
  }
  return out;
}

/* Fields are unpacked off the main thread; where workers are refused, the same code runs here. */
let worker, calls = 0; const wait = new Map();
async function fetchField(url) {
  const here = async () => (await import('./unpack.js')).decode(await (await fetch(url)).arrayBuffer());
  if (worker === undefined) try {
    worker = new Worker(new URL('./unpack.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data: { id, o, error } }) => { if (!id) return; const w = wait.get(id); wait.delete(id); error ? w.here().then(w.ok, w.no) : w.ok(o); };
    worker.onerror = () => { worker = null; for (const w of wait.values()) w.here().then(w.ok, w.no); wait.clear(); };
  } catch { worker = null; }
  const r = await fetch(url); if (!r.ok) throw new Error(url); const buf = await r.arrayBuffer(); if (!worker) return (await import('./unpack.js')).decode(buf);
  return new Promise((ok, no) => { wait.set(++calls, { ok, no, here }); worker.postMessage({ id: calls, buf }, [buf]); });
}

/* Camera frame in piece space: x right, y down on screen, z towards the viewer. */
export function frame(o) {
  const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0), cr = Math.cos(o.roll || 0), sr = Math.sin(o.roll || 0);
  const mul = (A, B) => A.map((_, i) => { const r = i / 3 | 0, k = i % 3; return A[r * 3] * B[k] + A[r * 3 + 1] * B[k + 3] + A[r * 3 + 2] * B[k + 6]; });
  const M = mul(mul([cr, -sr, 0, sr, cr, 0, 0, 0, 1], [cy, 0, sy, 0, 1, 0, -sy, 0, cy]), [1, 0, 0, 0, cp, -sp, 0, sp, cp]);
  const col = k => [M[k], M[k + 3], M[k + 6]], X = col(0), Y = col(1), Z = col(2), or = !o.dist, D = o.dist || 1e4;
  return { X, Y, Z, or, D, cam: [0, 1, 2].map(i => (i ? i === 1 ? o.y : 0 : o.x) + Z[i] * (or ? 900 : D)) };
}
/* Where a point of the piece (mm) lands on a W x H print. */
export function project(v, p, W, H) {
  const { X, Y, Z, or, D, cam } = frame(v), d = [p[0] - cam[0], p[1] - cam[1], (p[2] || 0) - cam[2]], dot = a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
  const k = W / 2 / (v.w / 2) * (or ? 1 : D / -dot(Z)); return [W / 2 + dot(X) * k, H / 2 + dot(Y) * k];
}

const BASE = { yaw: 0, pitch: 0, roll: 0, dist: 0, alpha: 0, ior: 1.585, gap: 14, cone: .05, room: 1, absorb: .004, table: 1, amb: 0, wave: .004, aper: 0, mono: 560 / 589.3, pool: null, win: [.34, 0, .11, .7], winB: [-.32, .1], pin: [0, 0, 0, 0] };
export const SODIUM = [1, .565, 0], CROSSED = Math.PI / 2;

export class Lab {
  constructor(canvas) {
    const c = this.canvas = canvas || document.createElement('canvas');
    const gl = this.gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float') || !gl.getExtension('OES_texture_float_linear')) throw new Error('no webgl2');
    this.pieces = {}; this.fb = gl.createFramebuffer(); this.used = 0;
  }
  async ready() {
    const gl = this.gl, par = gl.getExtension('KHR_parallel_shader_compile'), nap = ms => new Promise(r => setTimeout(r, ms));
    const make = f => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
    this.progs = { develop: make(DEVELOP), settle: make(SETTLE), expose: make(EXPOSE) }; gl.flush(); await nap(30);
    if (par) for (const p of Object.values(this.progs)) while (!gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await nap(20);
    for (const p of Object.values(this.progs)) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p)); p.u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); p.u[n] = gl.getUniformLocation(p, n); } }
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.lut = this.tex(1024, 2, gl.RGBA16F, gl.RGBA, spectrum(1024)); return this;
  }
  tex(w, h, fi, f, data, type = this.gl.FLOAT) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, fi, w, h, 0, f, type, data);
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t;
  }
  load(name) {
    return this.pieces[name] ||= (async () => {
      const o = await fetchField(new URL(`fields/${name}.bin`, import.meta.url)), gl = this.gl, t = (n, fi, f, a) => this.tex(...n, fi, f, a, gl.HALF_FLOAT);
      return { ...o, F0: t(o.n, gl.RGBA16F, gl.RGBA, o.T0), F1: o.T1 && t(o.n, gl.RGBA16F, gl.RGBA, o.T1), S: t(o.sn, gl.RG16F, gl.RG, o.S), T0: null, T1: null };
    })();
  }
  /* Principal stress difference at a point of the piece, in orders. */
  at(pc, x, y, load) {
    const [bx, by, bw, bh] = pc.box, [w, h] = pc.n, X = Math.min(w - 1.001, Math.max(0, (x - bx) / bw * w - .5)), Y = Math.min(h - 1.001, Math.max(0, (y - by) / bh * h - .5)), i = X | 0, j = Y | 0, a = X - i, b = Y - j, k = j * w + i;
    const g = f => (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + w] * (1 - a) + f[k + w + 1] * a) * b;
    let q = 0, u = 0; load.forEach((m, c) => { if (m && pc.f[2 * c]) { q += m * g(pc.f[2 * c]); u += m * g(pc.f[2 * c + 1]); } }); return Math.hypot(q, u);
  }
  /* A new plate. v: { x, y: point looked at (mm), w: width seen (mm), yaw, pitch, roll, dist, load, ... }, W x H: size in pixels */
  open(pc, v, W, H, old) {
    const gl = this.gl; W = Math.max(1, Math.round(W)); H = Math.max(1, Math.round(H)); let e = old;
    if (!e || e.W !== W || e.H !== H) { if (e) this.free(e); e = { W, H, t: [0, 1, 2].map(() => this.tex(W, H, gl.RGBA16F, gl.RGBA, null, gl.HALF_FLOAT)), b: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, e.b); e.t.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([0, 1, 2].map(i => gl.COLOR_ATTACHMENT0 + i)); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    e.pc = pc; e.v = v; e.n = 0; return e;
  }
  free(e) { const gl = this.gl; e.t.forEach(t => gl.deleteTexture(t)); gl.deleteFramebuffer(e.b); }
  /* aa more rays through every pixel, or through the rows [y, h] only. v.tile: [x, y, w, h], the part of the plate this view fills, from the top left. */
  /* four sheets of rough notes, one ray per pixel each, shared by all plates */
  raw(W, H) {
    const gl = this.gl, r = this.rough; if (r && r.W >= W && r.H >= H) return r; if (r) { r.t.forEach(t => gl.deleteTexture(t)); r.b.forEach(b => gl.deleteFramebuffer(b)); } const w = Math.max(W, r ? r.W : 0), h = Math.max(H, r ? r.H : 0), t = [0, 1, 2, 3].map(() => this.tex(w, h, gl.RGBA16UI, gl.RGBA_INTEGER, null, gl.UNSIGNED_SHORT));
    return this.rough = { W: w, H: h, t, b: t.map(t => { gl.bindTexture(gl.TEXTURE_2D, t); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return b; }) };
  }
  add(e, aa = 4, rows) {
    const gl = this.gl, p = this.progs.expose, u = p.u, pc = e.pc, o = { ...BASE, ...e.v }, [tx, ty, W, H] = o.tile ? [o.tile[0], e.H - o.tile[1] - o.tile[3], o.tile[2], o.tile[3]] : [0, 0, e.W, e.H], f1 = (n, x) => gl.uniform1f(u[n], x); gl.useProgram(p); this.used++;
    gl.viewport(tx, ty, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(tx, ty + (rows ? rows[0] : 0), W, rows ? rows[1] : H);
    const raw = this.raw(e.W, e.H), st = this.progs.settle;
    [pc.F0, pc.F1 || pc.F0, pc.S, this.lut, ...raw.t].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); ['F0', 'F1', 'S'].forEach((n, i) => gl.uniform1i(u[n], i));
    const { X, Y, Z, cam, or, D } = frame(o), hw = o.w / 2 / (or ? 1 : D); gl.uniform3fv(u.cam, cam); gl.uniformMatrix3fv(u.rot, false, [...X, ...Y.map(a => -a), ...Z]); gl.uniform2f(u.fov, hw, hw * H / W); f1('ortho', or ? 1 : 0);
    gl.uniform4fv(u.crop, o.crop || [1, 1, 0, 0]); gl.uniform4fv(u.box, pc.box); gl.uniform2f(u.fn, ...pc.n); gl.uniform2f(u.sn, ...pc.sn); gl.uniform4fv(u.load, [...(o.load || [1]), 0, 0, 0, 0].slice(0, 4));
    gl.uniform1i(u.np, o.press ? o.press.length : 0); if (o.press) gl.uniform4fv(u.press, o.press.flat());
    f1('H', o.thick || pc.thick); f1('rim', pc.rim); for (const n of ['ior', 'gap', 'cone', 'room', 'absorb', 'wave', 'aper', 'table', 'amb']) f1(n, o[n]);
    const F = o.focus || [o.x, o.y]; f1('zf', -[0, 1, 2].reduce((a, i) => a + ((i < 2 ? F[i] : F[2] || 0) - cam[i]) * Z[i], 0));
    const L = o.pool || [0, 0, 0, 0, 2, 0, 0]; gl.uniform4f(u.pool, L[0], L[1], L[2], L[3]); gl.uniform3f(u.poolB, L[4] ?? 2, L[5] || 0, L[6] || 0); gl.uniform4fv(u.win, o.win); gl.uniform2fv(u.winB, o.winB); gl.uniform4fv(u.pin, o.pin);
    gl.uniform2f(u.px, .5 / W * (o.crop ? o.crop[0] : 1), .5 / H * (o.crop ? o.crop[1] : 1));
    gl.useProgram(st); ['L', 'R0', 'R1', 'R2', 'R3'].forEach((n, i) => gl.uniform1i(st.u[n], 3 + i)); gl.uniform1f(st.u.alpha, o.alpha); gl.uniform1f(st.u.mono, o.mono); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    for (let i = 0; i < aa; i += 4) {
      const m = Math.min(4, aa - i); gl.disable(gl.BLEND); gl.useProgram(p); for (let j = 0; j < m; j++) { gl.bindFramebuffer(gl.FRAMEBUFFER, raw.b[j]); gl.uniform1i(u.from, e.n + i + j); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, m / (e.n + i + m)); gl.useProgram(st); gl.uniform1i(st.u.aa, m); gl.bindFramebuffer(gl.FRAMEBUFFER, e.b); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (!rows || rows[0] + rows[1] >= H) e.n += aa; return e;
  }
  /* Prints a plate on this lab's own canvas, bottom left corner, w x h pixels. part: [x, y, w, h] of the plate, from its top left, in pixels. */
  develop(e, k = {}, w = e.W, h = e.H, part) {
    const gl = this.gl, p = this.progs.develop, u = p.u, c = this.canvas; if (!this.fixed && (c.width < w || c.height < h)) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
    gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, c.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, c.height - h, w, h); gl.disable(gl.BLEND);
    e.t.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u['T' + i], i); }); const q = part || [0, 0, e.W, e.H];
    gl.uniform4f(u.uv, q[0] / e.W, 1 - (q[1] + q[3]) / e.H, q[2] / e.W, q[3] / e.H); gl.uniform2f(u.res, w, h);
    const two = (n, x, d) => { const a = x === undefined ? d : x; gl.uniform2fv(u[n], Array.isArray(a) ? a : [a, a]); }, v3 = (n, x, d) => gl.uniform3fv(u[n], x || d);
    two('psi', k.psi, CROSSED); two('tone', k.tone, 0); two('inn', k.inn, 1); gl.uniform4fv(u.sheet, k.sheet || [0, 0, 0, 0]); gl.uniform1f(u.band, k.band || 0); gl.uniform4fv(u.rect, k.rect || [0, 0, 0, 0]); v3('disc', k.disc, [0, 0, 0]);
    v3('lampA', k.lampA || k.lamp, [1, 1, 1]); v3('lampB', k.lampB || k.lamp, [1, 1, 1]); v3('leak', k.leak, [0, 0, 0]); v3('lift', k.lift, [0, 0, 0]); v3('fall', k.fall, [0, 0, 0]); gl.uniform2fv(u.dusk, k.dusk || [0, 0]); v3('tint', k.tint, [.62, .8, .84]); v3('sky', k.sky, [.93, .97, 1]);
    gl.uniform1f(u.gain, k.gain ?? 1); gl.uniform1f(u.alphaOut, k.cut ? 1 : 0); gl.uniform1f(u.shoulder, k.shoulder ?? 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); return c;
  }
  /* Prints straight onto a page canvas. */
  print(e, k, cv, part) { const c = this.develop(e, k, cv.width, cv.height, part), x = cv._x ||= cv.getContext('2d', { alpha: !!k.cut }); if (k.cut) x.clearRect(0, 0, cv.width, cv.height); x.drawImage(c, 0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height); }
}

/* The room keeps the page's prints: it exposes the ones on screen a few rays at a time, inside a budget set by the browser's own frame times,
   and develops a print again only when its look has changed. A print shows itself once it is clean enough to replace the picture under it. */
export class Room {
  constructor(lab) { this.lab = lab; this.prints = new Map(); this.budget = 4e6; this.slow = this.good = 0; this.io = new IntersectionObserver(es => es.forEach(e => { const p = this.prints.get(e.target); if (p) { p.seen = e.isIntersecting; if (p.seen) this.wake?.(); } }), { rootMargin: '30% 0px' }); this.ro = new ResizeObserver(es => es.forEach(e => { const p = this.prints.get(e.target); if (p) p.fit = true; this.wake?.(); })); }
  /* o: { piece, view(w, h) -> view or list of views, look() -> look, spp, first: rays per pixel before it shows, once: the plate is thrown away when finished, max: pixels } */
  add(cv, o) { const p = { cv, spp: 128, first: 24, max: 3.6e6, seen: false, fit: true, ...o }; this.prints.set(cv, p); this.io.observe(cv); this.ro.observe(cv); return p; }
  pace(ms) { if (ms > 250) return; if (ms > 21) { this.good = 0; if (++this.slow >= 2) { this.budget = Math.max(4e5, this.budget * .55); this.slow = 0; } } else { this.slow = 0; this.good++; } }
  /* never hand the graphics card a second load before it has finished the first: a queue there would hold back the next scroll */
  free(tick) { const gl = this.lab.gl; if (!this.fence) return true; if (tick) this.waits++; if (gl.getSyncParameter(this.fence, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(this.fence); this.fence = null; this.budget = this.waits > 1 ? Math.max(4e5, this.budget * .7) : Math.min(8e6, this.budget * 1.08); return true; }
  mark() { const gl = this.lab.gl; if (this.fence) return; this.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); this.waits = 0; }
  retake(p) { p.stale = true; this.wake?.(); }
  size(p) { const r = p.cv.getBoundingClientRect(), W = p.cv.offsetWidth || r.width, H = p.cv.offsetHeight || r.height; if (!W || !H) return false; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(p.max / (W * H))), w = Math.round(W * d), h = Math.round(H * d); p.fit = false; if (p.w === w && p.h === h) return true; p.w = w; p.h = h; p.d = d; p.stale = true; return true; }
  /* Returns true while there is something left to do. */
  step(ms) {
    this.pace(ms); let left = this.free(true) ? this.budget : 0, more = false; const L = this.lab, all = left;
    for (const p of this.prints.values()) {
      if (!p.seen || p.off) continue; if (p.fit && !this.size(p)) continue; if (!p.pc) { if (!p.asked) { p.asked = true; L.load(p.piece).then(pc => { p.pc = pc; this.wake?.(); }, () => { p.off = true; }); } continue; }
      if (p.stale) { p.stale = false; p.done = false; p.vs = [].concat(p.view(p.w, p.h, p)); p.i = 0; p.row = 0; p.next = L.open(p.pc, p.vs[0], p.w, p.h, p.next || (p.e && p.shown ? null : p.e)); if (p.next === p.e) p.e = null; }
      if (p.next) {
        while (left > 0 && p.next) {
          const v = p.vs[p.i], n = p.next, w = v.tile ? v.tile[2] : p.w, h = v.tile ? v.tile[3] : p.h, room = Math.min(left, p.max * 4), aa = w * h * 4 <= room ? 4 : w * h * 2 <= room ? 2 : 1, rows = Math.min(h - p.row, Math.max(8, Math.floor(room / (w * aa))));
          n.v = v; const k = n.n; L.add(n, aa, rows < h ? [p.row, rows] : null); left -= w * rows * aa; p.row += rows; if (p.row < h) { n.n = k; break; } p.row = 0;
          if (p.i < p.vs.length - 1) { p.i++; n.n = k; continue; } p.i = 0; n.n = k + aa;
          if (n.n >= (p.quick ? p.quick : p.first) && !(p.e && p.shown && n.n < p.spp && !p.live)) { if (p.e && p.e !== n) L.free(p.e); p.e = n; p.dirty = true; }
          if (n.n >= p.spp) { p.next = null; p.done = true; p.dirty = true; p.ondone?.(); }
        }
        more = more || !!p.next;
      }
      if (p.e && (p.dirty || p.moving)) { const cv = p.cv; if (cv.width !== p.e.W || cv.height !== p.e.H) { cv.width = p.e.W; cv.height = p.e.H; } L.print(p.e, p.look(p), cv); p.dirty = false; if (!p.shown) { p.shown = true; cv.classList.add('is-printed'); p.onshow?.(p); } if (p.done && p.once) { L.free(p.e); p.e = null; p.off = true; p.ended = true; } }
    }
    if (left < all) this.mark(); this.busy = more; return more;
  }
}
