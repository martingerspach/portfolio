// Iris, fond du pied « L'horizon » : la lumière du héros finit ici. À gauche, des filets de caustique descendent de l'arc
// de la planche et se rejoignent deux à deux, comme un delta à l'envers, jusqu'à ne plus faire qu'une ligne ; elle entre
// blanche dans le champ e-mail, qui fait office de prisme, et ressort après le bouton décomposée en sept filets, autant que
// d'étapes dans l'exécution de la page, aux teintes de leurs types : écriture (ambre), lecture (vert), modèle (bleu).
// 26 décembre 2026 : la sortie est le miroir de l'entrée. Les mêmes filets s'ouvrent jusqu'au bord droit de la fenêtre, du
// haut au bas, avec entre eux une nappe faible et striée ; le plus haut contourne la boîte du titre.
// 30 décembre 2026 : au téléphone et sur tablette debout, un seul geste sur l'axe de la page. Les filets descendent de toute la largeur de l'arc, prennent
// le relais des caustiques, se resserrent au-dessus du titre, passent derrière les mots, entrent dans le champ par le haut et
// s'ouvrent sous le bouton : l'entrée et la sortie sont en miroir.
// Une inscription acceptée lance une impulsion le long de la lumière (ctx.sent() : secondes depuis l'envoi) ; le message du
// formulaire (B.msg) éteint la lumière sous ses mots.
const VERT = `#version 300 es
layout(location = 0) in vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;
const NS = 6;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uK, uT, uLit;
uniform vec4 uA[${NS}], uB[${NS}], uC[${NS}], uD[${NS}];
uniform vec4 uBox; uniform float uR; uniform vec4 uHot; uniform vec4 uPulse; uniform vec4 uFan, uOpen;
uniform vec3 uShot; uniform vec4 uMsg; uniform vec4 uTree; uniform vec2 uGrow, uSide; uniform float uSag;
out vec4 o;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float sdBox(vec2 p, vec2 c, vec2 h, float r){ vec2 q = abs(p - c) - h + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
// un filet : son écart à la ligne, cumulé de branche en branche, en deux points voisins (l'écart des deux donne sa pente).
// u : 0 au point de jonction, 1 au bord gauche
vec2 arm(vec2 x, float xm, float a, float p, float ph){
  vec2 u = clamp((xm - x) / (xm + 60.0), 0.0, 1.0);
  return a * pow(u, vec2(p)) + (sin(x * 0.0105 + ph + uT * 0.21) * 9.0 + sin(x * 0.023 - ph * 1.7 - uT * 0.16) * 3.5) * u * u;
}
// son éclat : un coeur net et un voile d'un côté ; les teintes se séparent à mesure qu'on remonte vers la source
vec3 glow(float d, float slope, float u, float k){
  float n = 1.0 / sqrt(1.0 + slope * slope), w = 0.85 + 1.1 * u, c = 0.15 + 2.4 * u; d *= n;
  vec3 q = vec3(d - c, d, d + c) / w;
  vec3 g = exp(-q * q) + 0.07 * exp(-abs(q) / 3.5) + 0.10 * u * smoothstep(-26.0, 0.0, q) * step(q, vec3(0.0));
  return (vec3(1.0, 0.651, 0.329) * 0.36 * g.x + vec3(0.949, 0.949, 0.933) * 0.30 * g.y + vec3(0.486, 0.588, 1.0) * 0.38 * g.z) / vec3(0.84, 0.75, 0.80) * k * pow(0.85 / w, 0.6) * 3.0;
}
vec3 leg(vec2 p, vec2 y, float xm, float e, float i){
  float u = max(xm - p.x, 0.0) / (xm + 60.0);
  // l'éclat varie le long du filet, lentement, comme sous l'eau
  float v = 0.72 + 0.28 * sin(p.x * 0.013 + i * 2.3 + uT * 0.3);
  return glow(p.y - uTree.y - y.x, y.y - y.x, u, e * v * smoothstep(0.0, 0.06, u));
}
// (écrit à plat : des tableaux indexés par une boucle coûtaient 0,8 s à la compilation sous Windows)
// au téléphone, le même delta à la verticale, sur l'axe du champ : deux bras en miroir, dont les filets se rejoignent deux à
// deux, puis une ligne qui s'efface derrière les mots et revient au-dessus du champ. uTree : -(hauteur de jonction), axe,
// envergure, haut du champ ; uSide : haut et bas du texte
vec3 fall(vec2 p){
  // sous le champ, rien ; sous la jonction, la ligne seule : chaque pixel ne paie que ce qu'il montre
  if (p.y > uTree.w + 1.0) return vec3(0.0);
  float X = -uTree.x, E = uTree.z; vec3 s = vec3(0.0);
  if (p.y < X) {
    vec2 P = p.yx, y = vec2(p.y, p.y + 1.0);
    vec2 a = arm(y, X, E, 1.75, 0.4), b = arm(y, X, -0.92 * E, 1.65, 2.1);
    s = leg(P, a, X, 0.95, 0.0) + leg(P, b, X, 0.9, 1.0)
      + leg(P, a + arm(y, X * 0.8, -0.52 * E, 1.6, 1.3), X * 0.8, 0.72, 2.0) + leg(P, b + arm(y, X * 0.72, 0.5 * E, 1.6, 3.9), X * 0.72, 0.68, 3.0)
      + leg(P, a + arm(y, X * 0.52, 0.42 * E, 1.5, 5.2), X * 0.52, 0.5, 4.0) + leg(P, b + arm(y, X * 0.58, -0.36 * E, 1.5, 0.9), X * 0.58, 0.5, 5.0)
      + leg(P, arm(y, X * 0.9, 0.1 * E, 1.5, 4.4), X * 0.9, 0.55, 6.0);
    s *= smoothstep(0.0, 0.36, p.y / X);
  }
  float d = p.x - uTree.y;
  float stem = smoothstep(X * 0.72, X, p.y) * (1.0 - smoothstep(uSide.x - 58.0, uSide.x - 10.0, p.y))
    + smoothstep(uSide.y + 10.0, uTree.w - 6.0, p.y) * (1.0 - smoothstep(uTree.w - 0.5, uTree.w + 0.5, p.y));
  s += vec3(0.96, 0.96, 0.94) * 1.7 * (exp(-d * d / 0.72) + 0.08 * exp(-abs(d) / 4.2)) * stem;
  return s * (1.0 - smoothstep(uGrow.x - 160.0, uGrow.x, p.y)) * uGrow.y;
}
vec3 tree(vec2 p){
  if (uTree.x < 0.0) return fall(p);
  float X = uTree.x; if (p.x > X || uGrow.y <= 0.0) return vec3(0.0);
  float T = -uTree.z, B = uTree.w; vec2 x = vec2(p.x, p.x + 1.0);
  vec2 a = arm(x, X, T, 2.1, 0.4), b = arm(x, X * 0.9, B, 2.3, 2.1);
  vec3 s = leg(p, a, X, 1.0, 0.0) + leg(p, b, X * 0.9, 0.8, 1.0)
    + leg(p, a + arm(x, X * 0.74, T * 0.62, 1.9, 1.3), X * 0.74, 0.72, 2.0) + leg(p, a + arm(x, X * 0.5, -T * 0.4, 1.8, 3.9), X * 0.5, 0.5, 3.0)
    + leg(p, b + arm(x, X * 0.66, B * 0.55, 1.9, 5.2), X * 0.66, 0.55, 4.0) + leg(p, b + arm(x, X * 0.44, -B * 0.42, 1.8, 0.9), X * 0.44, 0.42, 5.0)
    + leg(p, arm(x, X * 0.8, -T * 0.13, 1.6, 4.4), X * 0.8, 0.5, 6.0);
  return s * smoothstep(-20.0, 40.0, p.x) * (1.0 - smoothstep(uGrow.x - 160.0, uGrow.x, p.x)) * uGrow.y;
}
// la sortie. uFan : départ (px), longueur jusqu'au bord, front ; uOpen : ouverture en haut et en bas (px, à cette longueur),
// 1 = à la verticale (téléphone), éclat. Un filet est une place v entre -1 (en haut) et 1 (en bas)
const float PW = 1.62;
vec3 tone(float v){
  vec3 am = vec3(0.955, 0.655, 0.275), gr = vec3(0.290, 0.790, 0.480), bl = vec3(0.440, 0.560, 1.0);
  return mix(mix(am, gr, smoothstep(-0.52, -0.22, v)), bl, smoothstep(0.08, 0.36, v));
}
vec3 out1(vec2 q, float u, float sp, float dsp, float v, float k){
  float E = v < 0.0 ? uOpen.x : uOpen.y, a = u * u;
  float w0 = sin(q.x * 0.0095 + v * 7.0 + uT * 0.21) * 7.0 + sin(q.x * 0.021 - v * 11.0 - uT * 0.16) * 2.6;
  float d = (q.y - v * E * sp - w0 * a) / sqrt(1.0 + pow(v * E * dsp, 2.0)), w = 0.8 + 1.0 * u;
  float g = exp(-d * d / (w * w)) + 0.10 * exp(-abs(d) / (3.0 + 5.0 * u)) + 0.05 * u * exp(-abs(d) / 22.0);
  // blanc à la sortie du verre, puis sa teinte ; l'éclat varie le long du filet, comme sous l'eau
  float b = 0.80 + 0.20 * sin(q.x * 0.012 + v * 9.0 + uT * 0.3);
  return mix(vec3(0.96, 0.96, 0.94), tone(v), smoothstep(0.0, 0.16, u) * 0.94) * g * k * b;
}
vec3 opened(vec2 p){
  vec2 q = uOpen.z > 0.5 ? p.yx - uFan.yx : p - uFan.xy;
  if (q.x <= 0.0) return vec3(0.0);
  float u = q.x / uFan.z, sp = pow(u, PW), dsp = PW * pow(max(u, 1e-3), PW - 1.0) / uFan.z;
  vec3 s = out1(q, u, sp, dsp, -1.0, 1.0) + out1(q, u, sp, dsp, -0.60, 0.72) + out1(q, u, sp, dsp, -0.06, 0.9)
    + out1(q, u, sp, dsp, 0.42, 0.66) + out1(q, u, sp, dsp, 0.64, 1.0) + out1(q, u, sp, dsp, 0.80, 0.6) + out1(q, u, sp, dsp, 1.0, 0.86);
  // la nappe entre les filets : des stries fines, qui s'étalent et perdent de l'éclat à mesure
  float v = q.y / (max(sp, 1e-4) * (q.y < 0.0 ? uOpen.x : uOpen.y) + 0.6);
  float win = smoothstep(-1.02, -0.94, v) * (1.0 - smoothstep(0.94, 1.02, v));
  float fine = pow(0.5 + 0.5 * sin(v * 29.0 + 2.4 * sin(v * 6.3 + uT * 0.07) + u * 1.6), 5.0) * 0.6 + pow(0.5 + 0.5 * sin(v * 53.0 - 3.1 * sin(v * 4.1 - uT * 0.05)), 7.0) * 0.4;
  s += tone(v) * win * (0.045 + 0.20 * fine) / (0.35 + 1.5 * u) * smoothstep(0.0, 0.05, u);
  return s * uOpen.w * (uOpen.z > 0.5 ? 1.0 - smoothstep(0.58, 1.0, u) : mix(1.0, 0.76, smoothstep(0.2, 1.0, u))) * (1.0 - smoothstep(uFan.w - 170.0, uFan.w, q.x));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uK;
  vec3 acc = vec3(0.0);
  // l'inscription acceptée : une impulsion vive, une fois, de gauche à droite. Le cœur de la ligne est déjà presque
  // blanc : c'est son halo qui la fait voir passer
  float sx = ((uOpen.z > 0.5 ? p.y : p.x) - uShot.x) / uShot.y, shot = uShot.z * exp(-sx * sx);
  for (int i = 0; i < ${NS}; i++) {
    vec2 o0 = uA[i].xy, dr = uA[i].zw;
    vec2 v = p - o0;
    float sa = dot(v, dr), qd = abs(v.x * dr.y - v.y * dr.x);
    float len = uB[i].x, front = uB[i].y, w0 = uB[i].z, dv = uB[i].w;
    float m = smoothstep(-0.6, 0.6, sa) * (1.0 - smoothstep(len - 0.6, len + 0.6, sa));
    m *= 1.0 - smoothstep(front - 50.0, front, sa);
    m *= smoothstep(0.0, max(uD[i].x, 1e-3), sa);
    float w = w0 + dv * max(sa, 0.0);
    float core = exp(-(qd * qd) / (w * w)) * (w0 / w);
    float skirt = exp(-qd / (w * 5.0)) * uD[i].y * (w0 / w);
    // une impulsion lente parcourt la ligne (une exécution qui passe)
    float pl = 1.0 + uD[i].z * exp(-pow((dot(p, uPulse.xy) - uPulse.z) / uPulse.w, 2.0));
    float halo = exp(-qd / (w * 6.0)) * (w0 / w) * 0.5 * shot;
    acc += uC[i].rgb * ((core + skirt) * (pl + shot) + halo) * exp(-max(sa, 0.0) / uC[i].w) * m;
  }
  // l'arête du champ s'allume là où la lumière entre et sort (le biseau de verre du champ la réfracte au-dessus)
  float d = sdBox(p, uBox.xy, uBox.zw, uR);
  float rim = exp(-pow(d / 0.9, 2.0)) + 0.3 * exp(-abs(d) / 3.5);
  float near = exp(-length(p - uHot.xy) / 42.0) * 1.1 + exp(-length(p - uHot.zw) / 56.0) * 1.5;
  acc += vec3(0.95, 0.95, 0.93) * rim * near * uLit;
  acc += opened(p) * (1.0 + shot);
  // les filets d'entrée prennent le relais de la nappe sous l'arc : les deux ne se croisent pas en haut à gauche
  acc += tree(p) * (uTree.x < 0.0 ? 1.0 + shot : smoothstep(uRes.y / uK * 0.09, uRes.y / uK * 0.27, p.y));
  // sous le message du formulaire, la lumière se retire (boîte douce)
  if (uMsg.z > 0.0) acc *= mix(0.08, 1.0, smoothstep(0.0, 26.0, sdBox(p, uMsg.xy, uMsg.zw, 8.0)));
  // le canevas monte derrière l'arc de la planche : la lumière sort de dessous le papier, sans coupe droite
  float u = p.x * uK / uRes.x, dy = p.y - uSag * 4.0 * u * (1.0 - u);
  acc *= smoothstep(1.0, 2.5, dy) * mix(0.35, 1.0, smoothstep(0.0, 46.0, dy));
  float mx = max(acc.r, max(acc.g, acc.b));                         // compression qui garde la teinte des raies
  acc *= (1.0 - exp(-mx * 1.08)) / max(mx, 1e-4);
  acc += (hash(gl_FragCoord.xy + fract(uT * 7.13) * 91.0) - 0.5) / 255.0 * smoothstep(0.0, 0.01, mx);
  // la lumière seule, en alpha prémultiplié : le noir et son grain viennent de la page
  acc = max(acc, 0.0); o = vec4(acc, max(acc.r, max(acc.g, acc.b)));
}`;

const ease = (x) => { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); };

function scene(W, H, B, t, sent) {
  const f = B.field;
  // au téléphone, et sur une tablette debout, la lumière descend au lieu de traverser
  const phone = f.w > W * 0.8 || (W <= 1100 && B.bar.y - f.y - f.h > 170);
  // la lumière entre (600 ms), traverse le champ (250 ms), s'ouvre (900 ms)
  const eIn = ease((t - 0.1) / 0.6), eFan = ease((t - 0.95) / 0.9);
  let lit = ease((t - 0.62) / 0.33);
  // l'impulsion d'une inscription : elle part juste avant le champ (la réponse se voit dès l'envoi), le traverse et
  // sort par la droite à 1 300 px/s, en 0,7 à 1,5 s ; les arêtes du champ s'allument quand elle y entre et en sort
  // (au téléphone, de haut en bas : du dessus du champ au bout de l'ouverture)
  const x0 = phone ? f.y - 120 : Math.max(-60, f.x - 260), x1 = phone ? B.bar.y + 60 : W + 160, dur = Math.min(1.5, Math.max(0.7, (x1 - x0) / 1300));
  const shot = sent >= 0 && sent < dur ? [x0 + (sent / dur) * (x1 - x0), 110, 1.5] : [-1e4, 110, 0];
  if (shot[2]) { const g = (x) => Math.exp(-(((shot[0] - x) / 130) ** 2)); lit *= 1 + 1.4 * Math.max(g(phone ? f.y : f.x), g(phone ? f.y + f.h : f.x + f.w)); }
  const m = B.msg, msg = m && m.w > 0 ? [m.x + m.w / 2, m.y + m.h / 2, m.w / 2 + 6, m.h / 2 + 4] : [0, 0, 0, 0];
  const segs = [];
  const add = (o, d, len, front, w0, dv, rgb, k, fall, fadeIn = 0, skirt = 0.04, pulse = 0) =>
    segs.push({ o, d, len, front, w0, dv, rgb: rgb.map((x) => x * k), fall, fadeIn, skirt, pulse });
  const breathe = 1 + 0.08 * Math.sin((2 * Math.PI * t) / 31 - Math.PI / 2);
  let hot, pulse, fan, open, tree = [0, 0, 0, 0], grow = [0, 0], side = [0, 0];
  if (!phone) {
    const y = f.y + f.h / 2, x1 = f.x + f.w;
    add([-4, y], [1, 0], f.x + 4, (f.x + 60) * eIn, 0.9, 0, [0.96, 0.96, 0.94], 1.7, 1e6, f.x * 0.92, 0.08, 0.4);
    // l'entrée : les filets se rejoignent peu avant le champ. Ceux du haut passent sous la boîte du titre, ceux du bas sont
    // libres jusqu'à la barre de fin
    const X = Math.max(0, f.x - 56), u = Math.min(1, Math.max(0, (X - B.title.x + 30) / (X + 60))), free = u > 0.02 ? (y - B.title.y - B.title.h - 14) / Math.pow(u, 2.1) : 1e4;
    tree = [X, y, Math.max(40, Math.min(y + 70, X * 1.25, free)), Math.max(0, Math.min(B.bar.y - y - 10, X * 0.95))]; grow = [(X + 200) * eIn, Math.min(1, X / 200)];
    // l'ouverture : en bas jusqu'à l'angle de la fenêtre, en haut autant que le permet la boîte du titre
    const L = W - x1, edge = Math.max(0.12, (B.title.x + B.title.w + 24 - x1) / L), up = edge < 1 ? (y - B.title.y - B.title.h - 22) / Math.pow(edge, 1.62) : 160;
    fan = [x1 - 1, y, L, (L + 180) * eFan]; open = [Math.max(60, Math.min(y - 70, up)), H - y + 30, 0, 1.25 * breathe];
    hot = [f.x, y, x1, y];
    // l'impulsion avance de gauche à droite toutes les 9 s
    const ph = ((t - 2.6) / 9) % 1, run = ph < 0 ? -1e4 : -300 + ph * (W + 900);
    pulse = [1, 0, run, 140];
  } else {
    // la lumière descend de l'arc, se resserre au-dessus du titre, passe derrière les mots et entre dans le champ par le haut ;
    // elle ressort par la face du bas, sous le bouton
    const xo = f.x + f.w * 0.5, yo = f.y + f.h, T = B.title;
    // les filets sont là dès que l'arc se lève ; le reste suit, de la jonction au champ
    const X = Math.max(60, T.y - 62);
    tree = [-X, xo, W * 0.5 * Math.pow((X + 60) / X, 1.7), f.y]; side = [T.y, B.text.y + B.text.h]; grow = [X + 190 + (f.y - X) * eIn, 1];
    const L = Math.max(80, B.bar.y - yo - 6);
    fan = [xo, yo - 1, L, (L + 180) * eFan]; open = [xo + 40, xo + 40, 1, 1.1 * breathe * (0.25 + 0.75 * eFan)];
    hot = [xo, f.y, xo, yo];
    pulse = [1, 0, -1e4, 100];
  }
  return { segs, hot, pulse, lit, fan, open, shot, msg, tree, grow, side, box: [f.x + f.w / 2, f.y + f.h / 2, f.w / 2, f.h / 2] };
}

export default {
  id: 'f-horizon',
  kind: 'foot',
  layout: 'center',
  name: 'L’horizon',
  tech: 'WebGL2 · shader, rayons analytiques',
  idea: 'Une ligne de lumière traverse le champ d’inscription et en ressort décomposée, comme une exécution dans Iris.',
  still: 8,
  mount(host, ctx) {
    const cv = document.createElement('canvas');
    host.appendChild(cv);
    const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) { cv.remove(); return {}; }
    // la compilation se fait en parallèle (KHR_parallel_shader_compile) : tant qu'elle court, rien n'est demandé au
    // programme, donc rien ne bloque la page ; `frame` repasse quand il est prêt
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(), parts = [sh(gl.VERTEX_SHADER, VERT), sh(gl.FRAGMENT_SHADER, FRAG)];
    parts.forEach((s) => gl.attachShader(pr, s)); gl.linkProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    let u = null, wait = 0, dead = false;
    const ready = () => {
      if (u || dead) return !dead;
      if (gl.isContextLost()) return false;
      if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) { clearTimeout(wait); wait = setTimeout(() => ctx.redraw && ctx.redraw(), 50); return false; }
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(parts.map((s) => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(pr)); dead = true; cv.remove(); return false; }
      gl.useProgram(pr);
      const U = (n) => gl.getUniformLocation(pr, n);
      u = { res: U('uRes'), k: U('uK'), t: U('uT'), lit: U('uLit'), a: U('uA'), b: U('uB'), c: U('uC'), d: U('uD'), box: U('uBox'), r: U('uR'), hot: U('uHot'), pulse: U('uPulse'), fan: U('uFan'), open: U('uOpen'), shot: U('uShot'), msg: U('uMsg'), tree: U('uTree'), grow: U('uGrow'), side: U('uSide'), sag: U('uSag') };
      return true;
    };
    const A = new Float32Array(NS * 4), Bf = new Float32Array(NS * 4), C = new Float32Array(NS * 4), D = new Float32Array(NS * 4);
    let k = 1, W = 1, H = 1, sag = 0;
    return {
      ready,
      resize(w, h) {
        W = w; H = h; sag = Math.max(0, -host.offsetTop);
        k = Math.min(ctx.dpr(), 1.5);
        cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
        gl.viewport(0, 0, cv.width, cv.height);
      },
      frame(t) {
        if (!ready()) return;
        const sc = scene(W, H, ctx.boxes(), t, ctx.sent ? ctx.sent() : -1);
        A.fill(0); Bf.fill(0); C.fill(0); D.fill(0);
        sc.segs.slice(0, NS).forEach((g, i) => {
          A.set([g.o[0], g.o[1], g.d[0], g.d[1]], i * 4);
          Bf.set([g.len, g.front, g.w0, g.dv], i * 4);
          C.set([g.rgb[0], g.rgb[1], g.rgb[2], g.fall], i * 4);
          D.set([g.fadeIn, g.skirt, g.pulse, 0], i * 4);
        });
        for (let i = sc.segs.length; i < NS; i++) { Bf[i * 4 + 2] = 1; C[i * 4 + 3] = 1; }
        gl.uniform2f(u.res, cv.width, cv.height); gl.uniform1f(u.k, k); gl.uniform1f(u.t, t); gl.uniform1f(u.lit, sc.lit);
        gl.uniform4fv(u.a, A); gl.uniform4fv(u.b, Bf); gl.uniform4fv(u.c, C); gl.uniform4fv(u.d, D);
        gl.uniform4f(u.box, ...sc.box); gl.uniform1f(u.r, 18);
        gl.uniform4f(u.hot, ...sc.hot); gl.uniform4f(u.pulse, ...sc.pulse);
        gl.uniform4f(u.fan, ...sc.fan); gl.uniform4f(u.open, ...sc.open);
        gl.uniform3f(u.shot, ...sc.shot); gl.uniform4f(u.msg, ...sc.msg); gl.uniform4f(u.tree, ...sc.tree); gl.uniform2f(u.grow, ...sc.grow); gl.uniform2f(u.side, ...sc.side); gl.uniform1f(u.sag, sag);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); },
    };
  },
};
