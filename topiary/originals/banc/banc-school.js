// Banc: the school of fish, in characters (WebGL2).
// Every fish is a small solid: dark back, silver flank, pale belly, fins, a forked tail that beats, an eye.
// It swims in depth: close fish are large and dark, far ones small and pale, and they hide one another.
// Pass 1 draws the fish as instances into a field (how much ink, how close). Pass 2 reads the field cell by cell and
// picks the character whose own ink falls in the same six places. Pass 3 sets the characters inside the bodies.
// Nothing is computed ahead: each fish has a place in its mill and swims after it, so the cost grows with the number
// of fish and not with its square, and the school is there on the first frame.

const params = new URLSearchParams(location.search);
const bench = params.toString() ? params : null;
export const P = (k, d) => (bench && bench.has(k) ? Number(bench.get(k)) : d);   // bench settings
// calls back if JetBrains Mono arrives after the characters were drawn: its stylesheet does not hold the page back
const mine = (f) => /JetBrains/.test(f.family) && f.status === 'loaded', mono = () => [...document.fonts].some(mine);
export function whenMono(fn) {
  if (mono()) return;
  const on = (ev) => { if ([...ev.fontfaces].some(mine)) { document.fonts.removeEventListener('loadingdone', on); fn(); } };
  document.fonts.addEventListener('loadingdone', on);
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const TAU = Math.PI * 2;
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/* ---------- the fish, drawn once: s along the body (0 snout, 1 tail tip), y up, z sideways, in body lengths ---------- */
const S_END = 0.82;
const bell = (u, p) => Math.pow(Math.max(0, 1 - Math.pow(1 - u, p)), 0.62);
const up = (s) => (s < 0.3 ? 0.092 * bell(s / 0.3, 2.1) : 0.02 + 0.072 * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * (s - 0.3) / (S_END - 0.3)), 0.9));
const down = (s) => (s < 0.35 ? 0.116 * bell(s / 0.35, 2.2) : 0.02 + 0.096 * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * (s - 0.35) / (S_END - 0.35)), 0.95));
const wide = (s) => (s < 0.28 ? 0.056 * bell(s / 0.28, 2) : 0.007 + 0.049 * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * (s - 0.28) / (S_END - 0.28)), 1.1));

function fishMesh() {
  const v = [];                                       // s, y, z, v | nf, ny, nz, part
  const J = 15, M = 12, e = 1e-3;
  const ring = (j) => {
    const s = 0.004 + (S_END - 0.004) * Math.pow(j / J, 1.35), out = [];
    const du = (up(s + e) - up(s - e < 0 ? 0 : s - e)) / (2 * e), dd = (down(s + e) - down(s - e < 0 ? 0 : s - e)) / (2 * e), dw = (wide(s + e) - wide(s - e < 0 ? 0 : s - e)) / (2 * e);
    for (let m = 0; m <= M; m++) {
      const a = (m / M) * TAU, c = Math.cos(a), q = Math.sin(a), top = c >= 0;
      const h = Math.max(1e-4, top ? up(s) : down(s)), w = Math.max(1e-4, wide(s));
      const ny = c / h, nz = q / w, l = Math.hypot(ny, nz) || 1;
      const nf = clamp((top ? du : dd) * Math.abs(ny / l) + dw * Math.abs(nz / l), -1.5, 1.5);
      const k = Math.hypot(nf, 1);
      out.push([s, h * c, w * q, c, nf / k, ny / l / k, nz / l / k, 0]);
    }
    return out;
  };
  let prev = ring(0);
  for (let j = 1; j <= J; j++) {
    const cur = ring(j);
    for (let m = 0; m < M; m++) v.push(...prev[m], ...cur[m], ...prev[m + 1], ...prev[m + 1], ...cur[m], ...cur[m + 1]);
    prev = cur;
  }
  // the fins: thin sheets, in the plane of the body
  const sheet = (pts, part = 1) => { for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) v.push(p[0], p[1], p[2] || 0, p[3] ?? 0, 0, 0, 1, part); };
  sheet([[0.795, 0.019], [0.865, 0.066], [0.935, 0.116], [1.03, 0.158], [0.972, 0.092], [0.93, 0.042], [0.9, 0.0]], 1);
  sheet([[0.795, -0.019], [0.9, 0.0], [0.93, -0.044], [0.97, -0.098], [1.02, -0.166], [0.93, -0.12], [0.865, -0.068]], 1);
  sheet([[0.795, 0.019], [0.9, 0], [0.795, -0.019]], 1);
  sheet([[0.36, up(0.36) - 0.006], [0.405, up(0.4) + 0.052], [0.455, up(0.455) + 0.03], [0.53, up(0.53) + 0.006], [0.53, up(0.53) - 0.008]], 1);
  sheet([[0.6, -down(0.6) + 0.006], [0.645, -down(0.645) - 0.036], [0.72, -down(0.72) - 0.008], [0.735, -down(0.735) + 0.004]], 1);
  sheet([[0.43, -down(0.43) + 0.006], [0.5, -down(0.5) - 0.036], [0.505, -down(0.505) + 0.004]], 1);
  for (const side of [-1, 1]) sheet([[0.235, -0.03, 0.054 * side], [0.35, -0.078, 0.074 * side], [0.325, -0.045, 0.066 * side], [0.25, -0.02, 0.055 * side]], 2);
  return new Float32Array(v);
}

const VS_FISH = `#version 300 es
in vec4 aV; in vec4 aN;
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iD;   // x y z length | heading, phase | roll bend flash ink | amp dim seed bank
uniform vec2 uSize; uniform float uTilt;
out vec3 vN; out vec3 vS; flat out vec4 vC; flat out float vPart;
void main(){
  float s = aV.x, L = iA.w;
  // a fish leans into its turn: going up or down the side of the ring it shows its silver flank, not its dark back
  vec3 f = normalize(iB.xyz), wu = vec3(0.0, -1.0, uTilt) + iD.w * abs(f.y) / max(length(f.xy), 0.2) * vec3(f.y, -f.x, 0.0);
  vec3 u = normalize(wu - dot(wu, f) * f), w = cross(f, u);
  float cr = cos(iC.x), sr = sin(iC.x);
  vec3 u2 = u * cr + w * sr, w2 = w * cr - u * sr;
  // the beat runs from head to tail and grows; a turn bends the whole body
  float k = 6.2, ph = k * s - iB.w, env = 0.014 + 0.1 * s * s, q = s - 0.28;
  float lat = iD.x * env * sin(ph) + iC.y * q * abs(q);
  float dl = iD.x * (0.2 * s * sin(ph) + env * k * cos(ph)) + 2.0 * iC.y * abs(q);
  vec3 p = f * (0.42 - s) + u2 * aV.y + w2 * (aV.z + lat);
  vec3 f2 = normalize(f - w2 * dl), w3 = normalize(w2 + f * dl);
  vN = f2 * aN.x + u2 * aN.y + w3 * aN.z;
  vS = vec3(s, aV.w, aV.y); vPart = aN.w; vC = vec4(iC.z, iC.w * iD.y, L, iD.z);
  vec2 xy = iA.xy + p.xy * L;
  gl_Position = vec4(xy.x / uSize.x * 2.0 - 1.0, 1.0 - xy.y / uSize.y * 2.0, clamp(-(iA.z + p.z * L) / 1600.0, -1.0, 1.0), 1.0);
}`;

// out: how much ink (0 paper, 1 full), how strong the fish is (depth), alpha
const FS_FISH = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vS; flat in vec4 vC; flat in float vPart;
uniform vec4 uTone;
out vec4 o;
void main(){
  vec3 n = normalize(vN); if (n.z < 0.0 && vPart > 0.5) n = -n;
  float s = vS.x, v = vS.y, L = vC.z, t, eye = 0.0;
  if (vPart < 0.5) {
    float back = smoothstep(0.1, 0.62, v), belly = smoothstep(0.0, -0.75, v);
    t = mix(uTone.x, 1.0, back);
    t = mix(t, uTone.y, belly);
    // silver: the flank answers the light as it turns
    float d = dot(n, normalize(vec3(-0.28, -0.78, 0.56)));
    float shine = smoothstep(0.66, 0.96, d) * (1.0 - 0.75 * back);
    t *= 1.0 - 0.82 * shine;
    t = mix(t, t * mix(0.12, 0.7, back), vC.x);
    // the outline: a body closes itself against the paper
    float rim = 1.0 - smoothstep(0.08, 0.5, n.z);
    t = max(t, rim * uTone.z);
    // the gill, a pale arc; the eye, a dark disc in a pale ring
    if (L > 84.0) t = mix(t, t * 0.35, (1.0 - smoothstep(0.35, 1.1, abs(s - 0.2 + 0.028 * v * v) * L)) * step(abs(v), 0.72));
    float r = length(vec2(s - 0.082, vS.z - 0.02)) * L, R = max(0.95, L * 0.0118);
    eye = L > 60.0 ? 1.0 - smoothstep(R * 1.6, R * 1.6 + 0.8, r) : 0.0;
    t = mix(t, 0.0, eye);
    t = mix(t, 1.0, 1.0 - smoothstep(R - 0.2, R + 0.5, r));
  } else if (vPart < 1.5) t = mix(uTone.w, uTone.w * 1.35, smoothstep(0.9, 1.0, s));
  else t = 0.62;
  o = vec4(t, vC.y, eye, 1.0);
}`;

const VS_QUAD = `#version 300 es
in vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }`;

// a word standing in the water, at depth 0: fish pass behind it and in front. Shaded like them, dark above, pale below
const FS_WORD = `#version 300 es
precision highp float;
uniform sampler2D uWord; uniform vec2 uField, uSpan; uniform float uPale;
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy / uField;
  float a = texture(uWord, vec2(uv.x, 1.0 - uv.y)).a;
  if (a < 0.02) discard;
  float t = mix(1.0, uPale, smoothstep(uSpan.x, uSpan.y, 1.0 - uv.y));
  o = vec4(t * a, a, 0.0, a);
}`;

// one texel per cell: which character, how dark, how strong, how full
const NG = 40;
const FS_PICK = `#version 300 es
precision highp float;
uniform sampler2D uField, uPrev;
uniform vec2 uCell, uFieldSize; uniform float uK, uGain, uKeep; uniform int uN;
uniform vec3 uGa[${NG}]; uniform vec3 uGb[${NG}]; uniform float uPen[${NG}]; uniform float uMix;
out vec4 o;
void main(){
  vec2 c0 = floor(gl_FragCoord.xy) * uCell * uK, sub = uCell * uK / vec2(2.0, 3.0);
  float q[6]; float cov = 0.0, tone = 0.0, ink = 0.0;
  for (int j = 0; j < 3; j++) for (int i = 0; i < 2; i++) {
    vec2 c = c0 + (vec2(float(i), float(j)) + 0.5) * sub, d = sub * 0.22;
    vec4 a = 0.5 * (texture(uField, vec2(c.x - d.x, uFieldSize.y - c.y + d.y) / uFieldSize) + texture(uField, vec2(c.x + d.x, uFieldSize.y - c.y - d.y) / uFieldSize));
    float t = a.a > 0.0 ? a.r / a.a : 0.0;
    q[j * 2 + i] = clamp(a.a * (0.07 + uGain * pow(t, 1.15)), 0.0, 1.0);
    cov += a.a; tone += a.r; ink += a.g;
  }
  if (cov < 0.06) { o = vec4(0.0); return; }
  vec3 A = vec3(q[0], q[1], q[2]), B = vec3(q[3], q[4], q[5]);
  int was = int(texelFetch(uPrev, ivec2(gl_FragCoord.xy), 0).r * 255.0 + 0.5) - 1, best = 0;
  float sb = 1e3, sw = 1e3;
  for (int k = 0; k < uN; k++) {
    vec3 da = A - uGa[k], db = B - uGb[k];
    // cells of the same tone do not all choose the same mark
    float e = dot(da, da) + dot(db, db) + uPen[k] + uMix * fract(sin(dot(vec3(gl_FragCoord.xy, float(k)), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    if (e < sb) { sb = e; best = k; }
    if (k == was) sw = e;
  }
  if (sw < sb + uKeep) best = was;                    // a character stays while it still fits: no shimmer
  o = vec4((float(best) + 1.0) / 255.0, tone / cov, ink / cov, clamp(cov / 6.0, 0.0, 1.0));
}`;

const FS_SET = `#version 300 es
precision highp float;
uniform sampler2D uField, uPick, uAtlas;
uniform vec2 uCell, uCanvas; uniform float uN, uRn, uUnder, uFoot;
uniform vec4 uR[8]; uniform vec2 uRL[8];
uniform vec3 uC0, uC1, uC2, uPaper, uSilver;
out vec4 o;
void main(){
  vec4 a = texture(uField, gl_FragCoord.xy / uCanvas);
  if (a.a < 0.01) { o = vec4(0.0); return; }
  vec2 p = vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y);
  float calm = 1.0;
  for (int k = 0; k < 8; k++) {
    if (float(k) >= uRn) break;
    vec2 qd = max(max(uR[k].xy - p, p - uR[k].zw), 0.0);
    calm = min(calm, mix(uRL[k].x, 1.0, smoothstep(0.0, uRL[k].y, length(qd))));
  }
  calm *= smoothstep(0.0, uFoot, uCanvas.y - p.y);
  if (calm < 0.004) { o = vec4(0.0); return; }
  vec2 cell = floor(p / uCell), f = p - cell * uCell;
  vec4 pk = texelFetch(uPick, ivec2(cell), 0);
  float idx = floor(pk.r * 255.0 + 0.5) - 1.0;
  float g = idx < 0.0 ? 0.0 : texelFetch(uAtlas, ivec2(idx * uCell.x + f.x, f.y), 0).a;
  float t = a.r / a.a, ink = a.g / a.a, eye = a.b / a.a;
  g *= 1.0 - eye;
  // the body under the characters: silver paper, a little darker on the back
  vec3 body = mix(mix(uSilver, uC1, pow(t, 1.4) * uUnder), uC2, eye * t);
  float k = clamp(mix(pk.g, t, 0.35) * 1.08, 0.0, 1.0);
  vec3 c = k < 0.45 ? mix(uC0, uC1, k / 0.45) : mix(uC1, uC2, (k - 0.45) / 0.55);
  vec3 col = mix(uPaper, mix(body, c, g), ink);
  float A = a.a * calm;
  o = vec4(col * A, A);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// the characters: no letters, only the marks a terminal draws with
const CHARS = [...' .,:;\'`"-_~=+*^|/\\()<>?%#&$@'];
// upright bars and brackets only where the shape really asks for them
const PEN = new Float32Array(NG); CHARS.forEach((c, i) => { PEN[i] = '|()'.includes(c) ? 0.5 : '?"^'.includes(c) ? 0.07 : 0; });

const INK = {};
/* opts: count(W, H), size(W, H) = fish length in px, seed, word(W, H) = { text, font(px), x, y, width } */
export function createSchool(canvas, opts = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: params.has('shot') });
  if (!gl) return null;
  let par = null;

  const build = (vs, fs) => {
    const p = gl.createProgram(), sh = [];
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); sh.push(s);
    }
    gl.linkProgram(p); p.sh = sh;
    return p;
  };
  let progs, pFish, pPick, pSet, pWord, lost = false;
  function compile() {
    par = gl.getExtension('KHR_parallel_shader_compile');      // asked again after a loss
    progs = [build(VS_FISH, FS_FISH), build(VS_QUAD, FS_PICK), build(VS_QUAD, FS_SET)];
    if (opts.word) progs.push(build(VS_QUAD, FS_WORD));
    [pFish, pPick, pSet, pWord] = progs;
  }
  compile();
  // the graphics driver can take the context away (sleep, update, too many tabs): the school stops, then is built again
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; ready = false; });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false; msFbo = atlas = wordTex = null;
    compile();
    if (W) { surfaces(); makeAtlas(); if (pWord) makeWord(); }
    api.back?.();
  });
  let uF, uP, uS, uW, wordTex = null, span = [0, 1], vaoFish, vaoQ, inst, ready = false, dead = false;
  const compiled = () => !par || progs.every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR));

  let N = 0, IN = new Float32Array(0), meshCount = 0;
  function link() {
    for (const p of progs) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { dead = true; throw new Error(gl.getProgramInfoLog(p) || p.sh.map((s) => gl.getShaderInfoLog(s)).join('\n')); }
    const all = (p) => { const m = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); m[a] = gl.getUniformLocation(p, a); } return m; };
    uF = all(pFish); uP = all(pPick); uS = all(pSet); if (pWord) uW = all(pWord);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    vaoQ = [pPick, pSet, pWord].filter(Boolean).map((p) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const a = gl.getAttribLocation(p, 'aP'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); return v; });
    const m = fishMesh(); meshCount = m.length / 8;
    vaoFish = gl.createVertexArray(); gl.bindVertexArray(vaoFish);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, m, gl.STATIC_DRAW);
    ['aV', 'aN'].forEach((n, i) => { const a = gl.getAttribLocation(pFish, n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 32, i * 16); });
    inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    ['iA', 'iB', 'iC', 'iD'].forEach((n, i) => { const a = gl.getAttribLocation(pFish, n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(a, 1); });
    gl.bindVertexArray(null);
    ready = true;
  }

  /* ---------- the surfaces ---------- */
  let W = 0, H = 0, dpr = 1, cw = 6, ch = 9, cols = 0, rows = 0, fk = 1;   // cw, ch in device px ; fk = field texels per device px
  let msFbo = null, msCol, msDep, fieldFbo, fieldTex, pickFbo = [], pickTex = [], flip = 0, atlas = null, glyphs = null;
  const tex = (w, h, filter) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const fboOf = (t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
  let fw = 0, fh = 0, level = 0, slow = 0, seen = 0;
  // a graphics chip that cannot follow draws the bodies with fewer points; the characters stay as sharp
  function tune(dt) {
    if (st.entry || level > 1 || P('fk', 0)) return;
    seen++; if (dt > 0.0205) slow++;
    if (seen < 90) return;
    if (slow > 50) { level++; fk *= 0.7; surfaces(); }
    seen = slow = 0;
  }
  function surfaces() {
    if (msFbo) { gl.deleteFramebuffer(msFbo); gl.deleteRenderbuffer(msCol); gl.deleteRenderbuffer(msDep); gl.deleteFramebuffer(fieldFbo); gl.deleteTexture(fieldTex); pickFbo.forEach((f) => gl.deleteFramebuffer(f)); pickTex.forEach((t) => gl.deleteTexture(t)); }
    fw = Math.max(1, Math.round(canvas.width * fk)); fh = Math.max(1, Math.round(canvas.height * fk));
    const s = P('aa', 4);                          // every WebGL2 has four samples: asking would wait for the graphics process
    msCol = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, msCol); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA8, fw, fh);
    msDep = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, msDep); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT16, fw, fh);
    msFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, msFbo);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msCol);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msDep);
    fieldTex = tex(fw, fh, gl.LINEAR); fieldFbo = fboOf(fieldTex);
    pickTex = [tex(cols, rows, gl.NEAREST), tex(cols, rows, gl.NEAREST)]; pickFbo = pickTex.map(fboOf);
    for (const f of pickFbo) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // the atlas, and for each character where its ink falls: two columns, three rows. Read once for all the schools of the page
  function makeAtlas() {
    const key = `${cw}x${ch}`;
    if (!INK[key] || INK[key].mono !== mono()) INK[key] = { mono: mono(), ...readInk() };
    const { cv } = INK[key];
    glyphs = INK[key].glyphs;
    if (!atlas) atlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  function readInk() {
    const n = CHARS.length, font = (px) => `${P('gw', 500)} ${px}px "JetBrains Mono", "Mono Repli", ui-monospace, monospace`;
    const draw = (w, h) => {
      const cv = document.createElement('canvas'); cv.width = w * n; cv.height = h;
      const x = cv.getContext('2d', { willReadFrequently: true });
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = font((w / 0.6) * P('gs', 1.06));
      CHARS.forEach((g, i) => { x.save(); x.beginPath(); x.rect(i * w, 0, w, h); x.clip(); x.fillText(g, i * w + w / 2, h * 0.79); x.restore(); });
      return cv;
    };
    const cv = draw(cw, ch), big = draw(cw * 6, ch * 6), bw = cw * 6, bh = ch * 6;
    const d = big.getContext('2d').getImageData(0, 0, big.width, big.height).data;
    const glyphs = { a: new Float32Array(NG * 3), b: new Float32Array(NG * 3) }, z = []; let max = 0;
    for (let i = 0; i < n; i++) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      let sum = 0, cnt = 0;
      for (let y = Math.floor(r * bh / 3); y < (r + 1) * bh / 3; y++) for (let x = Math.floor(c * bw / 2); x < (c + 1) * bw / 2; x++) { sum += d[(y * big.width + i * bw + x) * 4 + 3]; cnt++; }
      z.push(sum / cnt / 255); max = Math.max(max, sum / cnt / 255);
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) (k < 3 ? glyphs.a : glyphs.b)[i * 3 + (k % 3)] = Math.min(1, z[i * 6 + k] / (max * 0.86));
    return { cv, glyphs };
  }

  // the word is set to the width of the surface; its top and bottom drive the shading
  function makeWord() {
    const cv = document.createElement('canvas'); cv.width = canvas.width; cv.height = canvas.height;
    const x = cv.getContext('2d', { willReadFrequently: true }), o = opts.word(W, H);
    x.font = o.font(100 * dpr); const m = x.measureText(o.text), k = (o.width * dpr) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    x.font = o.font(100 * dpr * k); x.textBaseline = 'alphabetic';
    x.fillText(o.text, (o.x + o.width / 2) * dpr - ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) * k) / 2, o.y * dpr);
    span = [(o.y * dpr - m.actualBoundingBoxAscent * k) / cv.height, (o.y * dpr) / cv.height];
    if (wordTex) gl.deleteTexture(wordTex);
    wordTex = tex(cv.width, cv.height, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  }

  function resize(w, h) {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (w === W && h === H && d === dpr && msFbo) return false;
    const first = !W, sx = W ? w / W : 1, sy = H ? h / H : 1;
    W = w; H = h; dpr = d;
    // the character cell: smaller on a phone, where the fish are, and the screen is dense enough to keep it sharp
    const small = W < 601 && dpr > 1.4;
    cw = Math.max(4, Math.round(P('cw', small ? 4.5 : 6) * dpr)); ch = Math.max(6, Math.round(P('ch', small ? 7 : 9) * dpr));
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
    cols = Math.ceil(canvas.width / cw); rows = Math.ceil(canvas.height / ch);
    fk = P('fk', dpr > 1.5 ? 0.75 : 1) * [1, 0.72, 0.5][level];
    surfaces(); makeAtlas(); if (pWord) makeWord();
    if (first) populate(); else for (const f of fish) { f.x *= sx; f.y *= sy; }
    return true;
  }

  /* ---------- the school ---------- */
  const fish = [], mills = [];
  const st = { t: 0, rects: [], shown: null, waves: [], entry: null, foot: 90, out: [] };
  function populate() {
    const r = rng(opts.seed ?? 11);
    N = Math.round(P('n', opts.count ? opts.count(W, H) : W >= 1024 ? 230 : W >= 700 ? 150 : 60));
    const base = P('ls', opts.size ? opts.size(W, H) : W >= 1024 ? 128 : W >= 700 ? 108 : 78);
    IN = new Float32Array(N * 16);
    fish.length = 0;
    for (let i = 0; i < N; i++) {
      const k = 0.78 + 0.42 * r();
      fish.push({ i, x: 0, y: 0, z: 0, hx: 1, hy: 0, hz: 0, u: 0, base: base * k, phase: r() * TAU, roll: 0, bend: 0, flash: 0, dim: 1, dimTo: 1, seed: r(), g: 0, a: 0, r: 0, q: 0, off: 0, born: false });
    }
    if (mills.length) api.seat();
  }

  /* A mill: an ellipse seen from above and in front. Its near side passes low on the screen, large and dark; its far
     side passes behind the text, small and pale. { cx cy rx ry rz thick far size speed dir } move smoothly to their targets.
     far: how thin the far side is, next to the near one. flank: how wide the lanes are on the left and on the right */
  const KEYS = ['cx', 'cy', 'rx', 'ry', 'rz', 'z', 'thick', 'far', 'size', 'speed', 'sq', 'drift', 'bank', 'flank'];
  const DEF = { rz: 300, z: 0, thick: 1, far: 1, size: 1, speed: 1, sq: 1, drift: 0, bank: P('bank', 1.5), flank: 1 };
  const pow = (c, q) => (q === 1 ? c : Math.sign(c) * Math.pow(Math.abs(c), q));
  // the fish keep even distances along the way, whatever its shape: a share of the lap (0 to 1) gives an angle
  const LAP = 96;
  function measureLap(m) {
    const key = m.rx / m.ry * 1000 + m.sq;
    if (m.lap && Math.abs(key - m.lapKey) < 4) return;
    m.lapKey = key; m.lap = m.lap || new Float32Array(LAP + 1);
    let x0 = m.rx, y0 = 0, sum = 0;
    for (let i = 1; i <= LAP; i++) {
      const a = (i / LAP) * TAU, x = m.rx * pow(Math.cos(a), m.sq), y = m.ry * pow(Math.sin(a), m.sq);
      sum += Math.hypot(x - x0, y - y0); m.lap[i] = sum; x0 = x; y0 = y;
    }
    for (let i = 1; i <= LAP; i++) m.lap[i] /= sum;
  }
  function angleOf(m, u) {
    u -= Math.floor(u);
    let a = 0, b = LAP;
    while (b - a > 1) { const c = (a + b) >> 1; if (m.lap[c] <= u) a = c; else b = c; }
    return ((a + (u - m.lap[a]) / (m.lap[b] - m.lap[a] || 1)) / LAP) * TAU;
  }
  function shareOf(m, a) { const x = (a / TAU - Math.floor(a / TAU)) * LAP, i = Math.min(LAP - 1, Math.floor(x)); return m.lap[i] + (m.lap[i + 1] - m.lap[i]) * (x - i); }
  // a path: an open line { x, y, d } the fish swim along in lanes, thick = half its width. Used to write a number. A fish that
  // reaches the end of the stroke goes away in the distance and comes back at its beginning: the number stays alive
  function onPath(m, f, t, out) {
    const p = m.path, n = p.d.length, end = m.thick * 2.2;
    let d = f.a * p.len + m.slide; d -= Math.floor(d / p.len) * p.len; f.end = Math.min(1, d / end, (p.len - d) / end);
    let i = 0; while (i < n - 2 && p.d[i + 1] < d) i++;
    const l = p.d[i + 1] - p.d[i] || 1, ux = (p.x[i + 1] - p.x[i]) / l, uy = (p.y[i + 1] - p.y[i]) / l, k = d - p.d[i];
    const lane = (f.r + 0.1 * Math.sin(t * 0.5 + f.seed * 57)) * m.thick;
    out[0] = p.x[i] + ux * k - uy * lane; out[1] = p.y[i] + uy * k + ux * lane; out[2] = m.z + f.q * 30;
  }
  function place(m, f, t, out) {
    if (m.path) { onPath(m, f, t, out); return; }
    const a = angleOf(m, f.a + f.off + m.phase / TAU + 0.016 * Math.sin(t * 0.21 + f.seed * 31));
    // sq < 1 squares the path, to go round a page
    const c = pow(Math.cos(a), m.sq), s = pow(Math.sin(a), m.sq), thick = m.thick * (m.far + (1 - m.far) * (0.5 + 0.5 * s));
    const lane = f.r + 0.12 * Math.sin(t * 0.33 + f.seed * 57), e = st.entry ? st.entry.k : 0;
    // the lanes are as far apart at the sides as above and below: a wide ring does not get fat flanks
    const wide = 0.27 * lane * thick, rho = e * (1.05 + 0.55 * f.seed), rim = Math.min(m.rx, m.ry * 1.5) * m.flank;
    out[0] = m.cx + (m.rx * (1 + rho) + rim * wide) * c + Math.sin(t * 0.31 + m.i) * m.drift;
    out[1] = m.cy + m.ry * (1 + rho + wide) * s + f.q * 0.16 * m.ry * thick + Math.cos(t * 0.23 + m.i) * m.drift * 0.6;
    out[2] = m.z + m.rz * (1 + rho + wide) * s + f.q * 170 * m.thick;
  }

  const A = [0, 0, 0], ease = (x) => 1 - Math.pow(1 - x, 3.2);
  // the calm places open and close softly: never a rectangle cut out of the school at once
  function glide(dt) {
    if (!st.shown || st.shown.length !== st.rects.length) { st.shown = st.rects.map((r) => [r[0], r[1], r[2], r[3], r[4] ?? 0, r[5] ?? 60]); return; }
    const open = 1 - Math.exp(-dt * 16), close = 1 - Math.exp(-dt * 6);      // quick to free a word, slow to come back
    st.rects.forEach((r, i) => {
      const s = st.shown[i], hidden = s[4] > 0.97, k = (r[4] ?? 0) <= s[4] ? (r[6] ? 1 - Math.exp(-dt * r[6]) : open) : close;
      for (let j = 0; j < 4; j++) s[j] = hidden ? r[j] : s[j] + (r[j] - s[j]) * k;
      s[4] += ((r[4] ?? 0) - s[4]) * k; s[5] = r[5] ?? 60;
      if (s[4] < 0.004) s[4] = 0;
    });
  }
  // towards a path each fish has a course of its own, a curve from where it swims to its place, then it keeps to the line:
  // the number is exact while it stays
  function write(f, m, ax, ay, az, dt, t) {
    const w = f.fly; w.t += dt;
    const vx = (ax - f.tx) / dt, vy = (ay - f.ty) / dt; f.tx = ax; f.ty = ay; f.tz = az;
    const k = clamp(w.t / w.d, 0, 1), e = k * k * (3 - 2 * k), h1 = k * (1 - k) * (1 - k), h2 = k * k * (k - 1), ox = f.x, oy = f.y, oz = f.z;
    const v = Math.hypot(vx, vy) || 1, jump = v > 2600;
    if (!jump) { w.ux = vx / v; w.uy = vy / v; }
    f.x = w.x + (ax - w.x) * e + w.vx * h1 + (w.ux || 0) * w.end * h2;
    f.y = w.y + (ay - w.y) * e + w.vy * h1 + (w.uy || 0) * w.end * h2;
    f.z = w.z + (az - w.z) * e;
    // on its way it looks where it goes ; once on the line, along the line
    const on = k >= 1, dx = on ? w.ux || 1 : f.x - ox, dy = on ? w.uy || 0 : f.y - oy, dz = on ? 0 : (f.z - oz) * 0.4, l = Math.hypot(dx, dy, dz) || 1, kt = Math.min(1, dt * 16), ohx = f.hx, ohy = f.hy;
    f.hx += (dx / l - f.hx) * kt; f.hy += (dy / l - f.hy) * kt; f.hz += (dz / l - f.hz) * kt;
    const hl = Math.hypot(f.hx, f.hy, f.hz) || 1; f.hx /= hl; f.hy /= hl; f.hz /= hl;
    f.bend += (clamp(((ohx * f.hy - ohy * f.hx) / dt) * 0.1, -0.3, 0.3) - f.bend) * Math.min(1, dt * 7);
    f.u = on ? m.speed * 60 : Math.min(l / dt, 900);
    f.size += (m.size - f.size) * Math.min(1, dt * 3.4);
    f.L = f.base * f.size / (1 - clamp(f.z, -900, 560) / 1250);
    f.roll += (0.1 * Math.sin(t * 0.55 + f.seed * 23) - f.roll) * Math.min(1, dt * 6);
    f.flash += -f.flash * Math.min(1, dt * 16);
    f.bank += (-m.dir * m.bank - f.bank) * Math.min(1, dt * 3);
    f.dim += (f.dimTo * (1 - e + e * clamp(f.end, 0, 1)) - f.dim) * Math.min(1, dt * 12);
    f.phase += dt * TAU * (1.15 + 0.75 * Math.min(4, f.u / f.base));
    f.amp = 0.62 + 0.3 * Math.min(1.4, f.u / f.base);
  }
  function step(dt, real = dt) {
    if (!mills.length || !N) return;
    tune(dt); glide(real);
    st.t += dt;
    const t = st.t;
    if (st.entry) { st.entry.t += dt; const x = clamp(st.entry.t / st.entry.d, 0, 1); st.entry.k = 1 - ease(x); if (x >= 1) st.entry = null; }
    for (const m of mills) {
      const k = 1 - Math.exp(-dt * m.rate);
      for (const key of KEYS) m[key] += (m.to[key] - m[key]) * k;
      measureLap(m);
      m.vel = (P('v', 92) * m.speed) / ((m.rx + Math.hypot(m.ry, m.rz)) / 2);      // rad/s
      m.phase += m.dir * m.vel * dt; m.slide += m.speed * 60 * dt;
      m.rush = Math.max(0, m.rush - dt * 0.9);
    }
    st.waves = st.waves.filter((w) => t - w.t0 < 4);
    for (const m of st.out) m.slide += m.speed * 60 * dt;
    for (const f of fish) {
      const s = f.stay;                                 // still on the stroke it is about to leave
      if (s) {
        s.t -= dt;
        if (s.t > 0) { place(s.m, s, t, A); f.end = s.end; write(f, s.m, A[0], A[1], A[2], dt, t); continue; }
        f.stay = null;
      }
      const m = mills[f.g] || mills[0];
      f.off *= Math.exp(-dt * 1.9); if (Math.abs(f.off) < 1e-4) f.off = 0;      // on its way to its own place along the ring
      place(m, f, t, A); const ax = A[0], ay = A[1], az = A[2];
      if (m.path && f.born) { write(f, m, ax, ay, az, dt, t); continue; }
      if (!f.born) {
        f.born = true; place(m, { ...f, a: f.a + m.dir * 0.004 }, t, A);
        f.x = ax; f.y = ay; f.z = az; f.tx = ax; f.ty = ay; f.tz = az;
        const l = Math.hypot(A[0] - ax, A[1] - ay, A[2] - az) || 1; f.hx = (A[0] - ax) / l; f.hy = (A[1] - ay) / l; f.hz = (A[2] - az) / l; f.u = f.base;
        f.dim = f.dimTo; f.bank = -m.dir * m.bank; f.size = m.size;
      }
      // where the place is going, plus a pull towards it
      const vx = (ax - f.tx) / dt, vy = (ay - f.ty) / dt, vz = (az - f.tz) / dt; f.tx = ax; f.ty = ay; f.tz = az;
      const jump = Math.hypot(vx, vy, vz) > 2600;       // a new place: only the pull counts on that frame
      const pull = 1.5 + 2.4 * m.rush;
      let gx = (jump ? 0 : vx) + (ax - f.x) * pull, gy = (jump ? 0 : vy) + (ay - f.y) * pull, gz = (jump ? 0 : vz) + (az - f.z) * pull;
      let sp = Math.hypot(gx, gy, gz) || 1; const top = st.entry ? 2600 : 190 + 900 * m.rush + 260;
      let gl2 = sp; if (sp > top) sp = top;
      gx /= gl2; gy /= gl2; gz /= gl2;
      // each one hesitates a little, never at the same time as its neighbour
      const wa = 0.16 * Math.sin(t * 0.7 + f.seed * 40) + 0.09 * Math.sin(t * 1.7 + f.seed * 91);
      gx += -gy * wa; gy += gx * wa;
      // a wave of turns crosses the school: the fish roll as it reaches them, and their flanks catch the light
      let wr = 0, wf = 0;
      for (const w of st.waves) {
        const d = Math.hypot(f.x - w.x, (f.y - w.y) * 1.2, (f.z - (w.z || 0)) * 0.5), tau = (t - w.t0 - d / w.speed) / w.len;
        if (tau > 0 && tau < 1) { const b = Math.sin(Math.PI * Math.pow(tau, 0.62)); wr += b * b * w.amp; wf = Math.max(wf, b * b * Math.min(1, w.amp)); }
      }
      if (wf > 0) { gx += gy * 0.5 * wf * (f.seed > 0.5 ? 1 : 0.6); gy -= gx * 0.3 * wf; }
      // the heading turns towards it, no faster than a fish can
      const tn = Math.hypot(gx, gy, gz) || 1; gx /= tn; gy /= tn; gz /= tn;
      const dot = clamp(gx * f.hx + gy * f.hy + gz * f.hz, -1, 1), ang = Math.acos(dot);
      const maxTurn = (st.entry ? 9 : 2.6 + 5 * m.rush + 2 * wf) * dt, kt = ang > 1e-4 ? Math.min(1, Math.min(maxTurn, ang * dt * (st.entry ? 14 : 5.5)) / ang) : 0;
      const ohx = f.hx, ohy = f.hy;
      if (dot < -0.995) { gx += 0.2 * (f.seed - 0.5); gy += 0.2; }
      f.hx += (gx - f.hx) * kt * (1 + ang * 0.2); f.hy += (gy - f.hy) * kt * (1 + ang * 0.2); f.hz += (gz - f.hz) * kt * (1 + ang * 0.2);
      const hl = Math.hypot(f.hx, f.hy, f.hz) || 1; f.hx /= hl; f.hy /= hl; f.hz /= hl;
      const yaw = (ohx * f.hy - ohy * f.hx) / dt;
      f.bend += (clamp(yaw * 0.16, -0.3, 0.3) - f.bend) * Math.min(1, dt * 7);
      f.u += (sp * (0.55 + 0.45 * Math.max(0, dot)) - f.u) * Math.min(1, dt * (st.entry ? 12 : 3.4));
      f.x += f.hx * f.u * dt; f.y += f.hy * f.u * dt; f.z += f.hz * f.u * dt;
      f.z += (az - f.z) * Math.min(1, dt * 0.8);
      const scale = 1 / (1 - clamp(f.z, -900, 560) / 1250);
      f.size += (m.size - f.size) * Math.min(1, dt * 3);
      f.L = f.base * scale * f.size;
      f.roll += (0.22 * Math.sin(t * 0.55 + f.seed * 23) - f.bend * 0.7 - wr * 0.95 - f.roll) * Math.min(1, dt * 9);
      f.flash += (wf - f.flash) * Math.min(1, dt * 16);
      f.bank += (-m.dir * m.bank - f.bank) * Math.min(1, dt * 3);
      f.dim += (f.dimTo - f.dim) * Math.min(1, dt * 1.6);
      f.phase += dt * TAU * (1.15 + 0.75 * f.u / f.base);
      f.amp = 0.62 + 0.42 * Math.min(1.4, f.u / f.base) + 0.3 * m.rush;
    }
  }

  // true once the programs are compiled and linked; asking costs nothing meanwhile
  function prepare() {
    if (ready) return true;
    if (dead || lost || !compiled()) return false;
    link();
    return true;
  }
  const INK = { near: 1, far: P('far', 0.34) };
  function render() {
    if (!prepare() || !msFbo) return false;
    let n = 0;
    for (const f of fish) {
      if (!f.born || f.dim < 0.012) continue;
      const m = f.L;
      if (f.x < -m || f.x > W + m || f.y < -m || f.y > H + m) continue;
      const near = clamp((f.z + 420) / 640, 0, 1), o = n * 16;
      IN[o] = f.x; IN[o + 1] = f.y; IN[o + 2] = f.z; IN[o + 3] = f.L;
      IN[o + 4] = f.hx; IN[o + 5] = f.hy; IN[o + 6] = f.hz; IN[o + 7] = f.phase;
      IN[o + 8] = f.roll; IN[o + 9] = f.bend; IN[o + 10] = f.flash; IN[o + 11] = INK.far + (INK.near - INK.far) * near;
      IN[o + 12] = f.amp; IN[o + 13] = f.dim; IN[o + 14] = f.seed; IN[o + 15] = f.bank;
      n++;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, msFbo);
    gl.viewport(0, 0, fw, fh);
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (n) {
      gl.useProgram(pFish);
      gl.uniform2f(uF.uSize, W, H); gl.uniform1f(uF.uTilt, P('tilt', 0.34));
      gl.uniform4f(uF.uTone, P('t0', 0.34), P('t1', 0.08), P('t2', 0.62), P('t3', 0.5));
      gl.bindVertexArray(vaoFish);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      gl.bufferData(gl.ARRAY_BUFFER, IN.subarray(0, n * 16), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, meshCount, n);
    }
    if (wordTex) {
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.useProgram(pWord);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, wordTex);
      gl.uniform1i(uW.uWord, 0); gl.uniform2f(uW.uField, fw, fh); gl.uniform2f(uW.uSpan, span[0], span[1]); gl.uniform1f(uW.uPale, W < 601 ? 0.72 : 0.42);
      gl.bindVertexArray(vaoQ[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msFbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fieldFbo);
    gl.blitFramebuffer(0, 0, fw, fh, 0, 0, fw, fh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);

    flip ^= 1;
    gl.bindFramebuffer(gl.FRAMEBUFFER, pickFbo[flip]);
    gl.viewport(0, 0, cols, rows);
    gl.useProgram(pPick);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pickTex[flip ^ 1]);
    gl.uniform1i(uP.uField, 0); gl.uniform1i(uP.uPrev, 1);
    gl.uniform2f(uP.uCell, cw, ch); gl.uniform1f(uP.uK, fk); gl.uniform2f(uP.uFieldSize, fw, fh);
    gl.uniform1i(uP.uN, CHARS.length); gl.uniform1f(uP.uGain, P('gain', 0.95)); gl.uniform1f(uP.uKeep, P('keep', 0.12));
    gl.uniform1fv(uP.uPen, PEN); gl.uniform1f(uP.uMix, P('mix', 0.1)); gl.uniform3fv(uP.uGa, glyphs.a); gl.uniform3fv(uP.uGb, glyphs.b);
    gl.bindVertexArray(vaoQ[0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pSet);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pickTex[flip]);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.uniform1i(uS.uField, 0); gl.uniform1i(uS.uPick, 1); gl.uniform1i(uS.uAtlas, 2);
    gl.uniform2f(uS.uCell, cw, ch); gl.uniform2f(uS.uCanvas, canvas.width, canvas.height);
    gl.uniform1f(uS.uUnder, P('under', 0.6)); gl.uniform1f(uS.uFoot, Math.max(1, st.foot * dpr));
    R.fill(0); RL.fill(0);
    if (!st.shown) glide(0);
    const rs = st.shown.slice(0, 8);
    rs.forEach((r, i) => { R.set([r[0] * dpr, r[1] * dpr, r[2] * dpr, r[3] * dpr], i * 4); RL.set([r[4], r[5] * dpr], i * 2); });
    if (uS.uR) { gl.uniform4fv(uS.uR, R); gl.uniform2fv(uS.uRL, RL); }
    gl.uniform1f(uS.uRn, rs.length);
    gl.uniform3fv(uS.uC0, C0); gl.uniform3fv(uS.uC1, C1); gl.uniform3fv(uS.uC2, C2); gl.uniform3fv(uS.uPaper, PAPER); gl.uniform3fv(uS.uSilver, SILVER);
    gl.bindVertexArray(vaoQ[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    return true;
  }
  const C0 = hex('#94a0ad'), C1 = hex('#4e6276'), C2 = hex('#0f151c'), PAPER = hex('#f8f8f6'), SILVER = hex('#ffffff');
  const R = new Float32Array(32), RL = new Float32Array(16);

  /* ---------- what the page asks of it ---------- */
  const frac = (x) => x - Math.floor(x);
  const api = {
    resize, step, render, prepare, tune, fish, st, mills,
    // the characters again, once their font is there
    font() { if (msFbo) { makeAtlas(); if (pWord) makeWord(); } },
    size: () => [W, H],
    // the mills, one per group; a mill already there glides to its new place
    set(list, { now = false, rate = 2.6 } = {}) {
      list.forEach((o, i) => {
        const to = { ...DEF, ...o };
        if (!mills[i]) { const from = mills[0] ? { ...to } : to; mills[i] = { i, phase: mills[0] ? mills[0].phase : 0, rush: 0, slide: 0, dir: o.dir ?? 1, ...from }; }
        const m = mills[i];
        m.path = o.path || null; if (o.path) m.slide = o.slide || 0;
        m.to = {}; for (const k of KEYS) m.to[k] = to[k]; m.rate = rate; if (o.dir) m.dir = o.dir;
        if (now) for (const k of KEYS) m[k] = to[k];
        measureLap(m);
      });
      mills.length = list.length;
      for (const f of fish) if (f.g >= mills.length) f.g = 0;
    },
    // seats: evenly spread over the mill, in depth too. In each group the fish keep their order around the centre.
    // along: each one joins the ring where it is, then swims along it to its seat; nobody crosses the middle
    seat(groupOf, { along = false } = {}) {
      if (groupOf) for (const f of fish) f.g = groupOf(f);
      mills.forEach((m, gi) => {
        const g = fish.filter((f) => f.g === gi), n = g.length;
        if (m.path) {
          // three lanes, their fish side by side in quincunx; each place takes the nearest fish left
          const left = new Set(g);
          for (let i = 0; i < n; i++) {
            const p = { a: (i + 0.5) / n, r: ((i * 2) % 3) - 1, q: frac(i * 0.57) * 2 - 1, seed: 0 };
            place(m, { ...p, seed: 0 }, 0, A);
            let best = null, bd = 1e12;
            for (const f of left) { const d = (f.x - A[0]) ** 2 + (f.y - A[1]) ** 2; if (d < bd) { bd = d; best = f; } }
            left.delete(best); best.a = p.a; best.r = p.r; best.q = p.q; best.off = 0;
            best.fly = { x: best.x, y: best.y, z: best.z, vx: best.hx * 260, vy: best.hy * 260, ux: 0, uy: 0, t: 0, d: 0.95 + 0.5 * p.a, end: 420 };
          }
          return;
        }
        // small groups with water between them, rather than a rope
        const knot = (u) => u + P('knot', 1) * (0.021 * Math.sin(u * TAU * 3 + 0.7) + 0.013 * Math.sin(u * TAU * 7 + 2.1));
        const seats = g.map((_, i) => ({ a: knot((i + 0.5) / n), r: frac(i * 0.7548777 + 0.3) * 2 - 1, q: frac(i * 0.5698403 + 0.1) * 2 - 1 }));
        const ang = (f) => frac(shareOf(m, Math.atan2((f.y - m.to.cy) / (m.to.ry || 1), (f.x - m.to.cx) / (m.to.rx || 1))) - m.phase / TAU);
        const at = new Map(g.map((f) => [f, n && f.born ? ang(f) : 0]));
        if (n && g[0].born) g.sort((p, q) => at.get(p) - at.get(q));
        g.forEach((f, i) => { f.a = seats[i].a; f.r = seats[i].r; f.q = seats[i].q; f.off = along ? at.get(f) - f.a : 0; });
      });
    },
    // called before the new mills are set: the fish of the strokes leave them one after the other, the end of the stroke first
    leave(spread) {
      st.out = mills.filter((m) => m.path).map((m) => ({ ...m }));
      for (const f of fish) {
        const m = mills[f.g]; if (!m?.path) continue;
        const o = st.out.find((x) => x.i === m.i), d = f.a + m.slide / m.path.len;
        f.stay = { m: o, a: f.a, r: f.r, q: f.q, seed: f.seed, t: spread * (1 - frac(d)) }; f.g = 0;
      }
    },
    enter(d = 1.4) { st.entry = { t: 0, d, k: 1 }; for (const f of fish) f.born = false; },
    rush(v, g) { mills.forEach((m, i) => { if (g === undefined || g === i) m.rush = Math.max(m.rush, v); }); },
    wave(x, y, { amp = 1, speed = 900, len = 0.75, z = 0 } = {}) { st.waves.push({ x, y, z, t0: st.t, amp, speed, len }); },
    dim(g, v, now) { for (const f of fish) if (f.g === g) { f.dimTo = v; if (now) f.dim = v; } },
    // jumps to rest: used for the still image
    settle(sec = 0) {
      st.entry = null; st.shown = null;
      for (const m of mills) { for (const k of KEYS) m[k] = m.to[k]; m.rush = 0; }
      for (const f of fish) { f.born = false; f.stay = null; f.dim = f.dimTo; }
      for (let i = 0; i < 1 + sec * 30; i++) step(1 / 30);
    },
    ready: () => ready,
    snap() { st.shown = null; },                                 // for a still image: the calm places at once
    lost: () => gl.isContextLost(),
    gl,
  };
  return api;
}
