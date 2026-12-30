// lumiere : la nappe de caustiques du héros, étendue à toute la page (v11). Dérivée de h-caustiques.js, gardé intact pour
// la planche des fonds. Un seul canvas fixe plein écran sous le contenu (iris.css, .lumiere) ; la composition suit le
// défilement : au héros, la nappe tient le haut et les côtés et tombe sur le titre ; dans les sections sombres, elle se
// retire vers les gouttières, plus faible, et ses flaques glissent avec une parallaxe douce. Les textes sont protégés par
// des boîtes douces (en px de la vue, fournies par iris.js à chaque image). Sous la planche et le pied : rien n'est peint
// (ciseaux), et iris.js met la boucle en pause quand ils couvrent la vue.
// Technique (inchangée) : grille posée sur la surface d'eau, chaque sommet réfracté vers le sol (décalage -L·∇h), son
// éclairement vaut 1/|det(I - L·Hess h)| ; trois passes additives (ambre, lumière, bleu) qui frangent les filets.
const CV = `#version 300 es
precision highp float;
uniform mat4 uVP; uniform vec4 uZX, uTh; uniform ivec2 uN; uniform float uT, uL, uU, uWedge, uFlip;
uniform vec2 uOff; uniform float uPool, uArr;
uniform vec4 uW[6]; uniform float uPh[6];
out float vD, vP;
// l'arrivée : la mise au point descend du haut de la vue vers le titre (0 : flou, 1 : net)
float arrive(float y){ float a = 1.0 - clamp(uArr * 1.75 - y * 0.75, 0.0, 1.0); return 1.0 - a * a * a; }
void main(){
  // grille indexée : un sommet par nœud, partagé par six triangles (le cache des sommets évite de le recalculer)
  int ix = gl_VertexID % (uN.x + 1), iy = gl_VertexID / (uN.x + 1);
  // v12 : la grille suit la vue et non le sol. Une grille régulière sur le sol donnait, en haut de l'image (le sol proche,
  // retourné), des mailles de 8 px de haut et 10 de large, dont les facettes perlaient au bord des filets. Les colonnes
  // couvrent à chaque profondeur la seule largeur visible (bords de la vue : droites du sol), les rangées mêlent un pas
  // régulier en profondeur et un pas régulier en angle (uTh.z) : 4,6 px près, 2,3 px loin, au lieu de 8,2 et 1,3.
  vec2 q = vec2(ix, iy) / vec2(uN);
  float z = mix(mix(uZX.x, uZX.y, q.y), uTh.w / tan(mix(uTh.x, uTh.y, q.y)), uTh.z);
  vec2 p = vec2((q.x * 2.0 - 1.0) * mix(uZX.z, uZX.w, (z - uZX.x) / (uZX.y - uZX.x)), z);
  vec2 r = (p - uOff) / uU;
  vec2 g = vec2(0.0); vec3 H = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    vec2 k = uW[i].xy; float th = dot(k, r) - uW[i].w * uT + uPh[i];
    float s = sin(th), co = cos(th);
    g += uW[i].z * co * k; H -= uW[i].z * s * vec3(k.x * k.x, k.x * k.y, k.y * k.y);
  }
  float foc = mix(0.4, 1.0, arrive(q.y)), F = uL * foc;
  vec2 P = p - uU * F * g + vec2(uU * uWedge * foc, 0.0);
  float a11 = 1.0 - F * H.x, a12 = -F * H.y, a22 = 1.0 - F * H.z;
  // 2026-12-26 : on interpole le déterminant, pas l'éclairement. 1/|det| calculé aux sommets plaçait ses pics sur les
  // noeuds de la maille : un perlé le long des filets au DPR 1. Le pli (det = 0) se lit maintenant au fragment.
  vD = a11 * a22 - a12 * a12;
  // flaques : un champ lent sur le sol, qui glisse avec le motif (la lumière n'est pas un papier peint)
  float pool = 0.5 + 0.5 * sin(r.x * 0.83 + 0.6 * sin(r.y * 0.51 + 1.3)) * sin(r.y * 0.69 + 0.9 + 0.5 * sin(r.x * 0.37));
  vP = mix(uPool, 1.0, smoothstep(0.1, 0.9, pool));
  gl_Position = uVP * vec4(P.x, 0.0, P.y, 1.0);
  gl_Position.y *= uFlip;
}`;
const CF = `#version 300 es
precision highp float;
uniform vec3 uCol; uniform float uTop; in float vD, vP; out vec4 o;
void main(){ o = vec4(uCol * vP * min(1.0 / max(abs(vD), 1e-3), uTop), 1.0); }`;
const QV = `#version 300 es
layout(location = 0) in vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;
const NB = 12;
const LIB = `#version 300 es
precision highp float;
uniform sampler2D uC; uniform vec2 uRes, uTx; uniform float uT, uE, uS, uFloor, uGain, uDim;
uniform vec4 uBox[${NB}]; uniform vec2 uBoxF[${NB}]; uniform int uNB;
out vec4 o;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// v12 : échantillonnage B-spline cubique (quatre lectures bilinéaires) au lieu du flou à cinq points. Même douceur
// (écart type 0,58 texel dans les deux cas), mais une reconstruction continue jusqu'à la dérivée seconde : au DPR 2, le
// tampon (1 texel par px CSS) est agrandi et le seuil qui suit dessinait les coudes de l'interpolation bilinéaire.
vec3 bspl(sampler2D s, vec2 uv, vec2 n){
  vec2 st = uv * n - 0.5, i = floor(st), f = st - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0, w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0;
  vec2 w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0, w3 = f3 / 6.0;
  vec2 g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) / n, h1 = (i + 1.5 + w3 / g1) / n;
  return g0.y * (g0.x * texture(s, h0).rgb + g1.x * texture(s, vec2(h1.x, h0.y)).rgb)
       + g1.y * (g0.x * texture(s, vec2(h0.x, h1.y)).rgb + g1.x * texture(s, h1).rgb);
}
float box(vec2 p, vec4 b, float f){ vec2 c = b.xy + b.zw * 0.5; vec2 q = abs(p - c) - b.zw * 0.5; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); float u = 1.0 - smoothstep(0.0, f, d); return u * u * (3.0 - 2.0 * u); }
float texts(vec2 px){ float m = 0.0; for (int i = 0; i < ${NB}; i++) { if (i >= uNB) break; m = max(m, uBoxF[i].x * box(px, uBox[i], uBoxF[i].y)); } return m; }
// les filets sur une ardoise : l'éclairement moyen (1) tombe au noir, seules les concentrations restent
vec3 expose(vec3 c){ return 1.0 - exp(-pow(max(c - uFloor, 0.0) * uGain, vec3(1.35)) * 1.05); }
// 2026-12-26, passe 2 : la nuit garde de la réserve au-dessus des filets. Ils montent à 0,84 ; seul un noeud, où
// plusieurs plis se croisent, va jusqu'au blanc : c'est toujours le point le plus vif de la nappe
vec3 dens(vec3 c){ return pow(max(c - uFloor, 0.0) * uGain, vec3(1.6)) * 1.05; }
vec3 film(vec3 x){ return 0.84 * (1.0 - exp(-x)) + 0.5 * x / (x + 14.0); }`;
// la nuit : le héros et les sections sombres
const QF = LIB + `
uniform vec4 uTitle;   // titre du héros (px du canvas, origine en haut à gauche)
uniform vec4 uFoot;    // le pied, sous l'arc du bas : x : l'arc (px), y : profondeur de la nappe, z : demi-colonne, w : ce que la nappe déborde sous le papier (0 : pas en vue)
uniform float uArr;    // l'arrivée : 0 au premier rayon, 1 une fois la nappe au point
uniform vec4 uRow;     // la ligne de la trace que la lumière traverse (px du canvas) : le panneau s'ouvre dessus, la nappe passe dessous
uniform vec3 uGo;      // la course du fil le long de la ligne (px du canvas) : son front, sa queue, leur fondu (0 : pas de fil)
uniform vec2 uEnds;    // le début de la piste et le bout de la barre : pas de lumière sous les textes
uniform vec3 uFace;    // la teinte du panneau, à peindre dans l'ouverture
uniform vec4 uEnv;     // x : poids du héros (0 en bas de page), y : niveau des sections, z : demi-colonne (px), w : 1 = portrait
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  // héros : la nappe tient le haut et les côtés, et quitte le titre. Une seule zone, une ellipse posée sur lui : la lumière
  // y décroît sur une demi-largeur de titre au moins, donc un filet s'éteint le long de sa course au lieu d'être coupé
  vec2 tc = uTitle.xy + uTitle.zw * vec2(0.5, 0.62);
  float pt = uEnv.w;
  vec2 rd = vec2(uTitle.z * mix(0.5, 0.42, pt), uTitle.w * mix(0.62, 0.7, pt));
  vec2 dv = (px - tc) / rd;
  float far = length(vec2(max(abs(dv.x) - 0.35, 0.0), dv.y < 0.0 ? dv.y : dv.y * 0.72));
  float eh = smoothstep(0.62, mix(2.35, 2.1, pt), far);
  // sections : un fond plus vivant dans les gouttières, de part et d'autre de la colonne, et rien dans la colonne
  float es = uEnv.y * smoothstep(uEnv.z * 1.02, uEnv.z * 1.5, abs(px.x - uRes.x * 0.5));
  float e = mix(es, eh, uEnv.x);
  // le pied : la nappe reprend sous le papier et s'éteint en descendant, plus tôt au centre, au-dessus du titre
  // elle commence plus haut, sous la planche qui la couvre : quand la page devance le canevas d'une image, l'arc découvre une
  // nappe déjà peinte, jamais un vide noir au-dessus d'une ligne droite
  if (uFoot.w > 0.5 && px.y > uFoot.x - uFoot.w) {
    float c = smoothstep(uFoot.z * 0.55, uFoot.z * 1.1, abs(px.x - uRes.x * 0.5));
    e = 0.92 * (1.0 - smoothstep(0.0, uFoot.y * mix(0.5, 1.0, c), px.y - uFoot.x)) * smoothstep(-uFoot.w, -0.45 * uFoot.w, px.y - uFoot.x);
  }
  // la composition baisse la densité de lumière, avant la courbe : un filet ou un noeud qui s'éloigne reste entier, garde
  // ses franges et perd de l'éclat. Appliquée après, elle ternissait les noeuds saturés en pastilles grises
  float q = 1.0 - texts(px);
  vec3 L = film(dens(bspl(uC, gl_FragCoord.xy / uRes, 1.0 / uTx) * uS) * e * e * q) * mix(1.0, q, 0.6) * smoothstep(0.0, 0.07, e * q);
  float ar = 1.0 - clamp(uArr * 1.75 - 0.75 * px.y / uRes.y, 0.0, 1.0);
  vec3 col = vec3(0.031, 0.031, 0.035) + L * mix(0.34, 1.0, 1.0 - ar * ar * ar) * vec3(0.92, 0.92, 0.9) * uDim;
  if (uGo.z > 0.0) {
    float g = (1.0 - smoothstep(uGo.x - uGo.z, uGo.x, px.x)) * smoothstep(uGo.y - uGo.z, uGo.y, px.x)
      * smoothstep(uEnds.x, uEnds.x + uGo.z * 0.6, px.x) * (1.0 - smoothstep(uEnds.y - uGo.z * 0.12, uEnds.y, px.x));
    float v = min(0.5, abs((px.y - uRow.y) / uRow.w - 0.5)); g *= 1.0 - smoothstep(0.3, 0.5, v);
    // la teinte du panneau déborde sous lui : l'ouverture peut devancer la nappe d'une image au défilement
    float inside = step(uRow.x, px.x) * step(px.x, uRow.x + uRow.z) * step(uRow.y - 2.0 * uRow.w, px.y) * step(px.y, uRow.y + 3.0 * uRow.w);
    vec3 R = film(dens(bspl(uC, gl_FragCoord.xy / uRes, 1.0 / uTx) * uS) * g);
    col = mix(col, uFace + R, inside);
  }
  col += (hash(gl_FragCoord.xy + fract(uT * 7.13) * 91.0) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}`;
// la planche : la même nappe, au même endroit de la vue, en positif sur le papier. Le fond d'un bassin au soleil : les
// mailles un rien plus sombres, les filets plus clairs que la feuille, leurs franges à peine teintées. Un filet continue
// d'un bord à l'autre de l'arc, clair sur la nuit au-dessus, blanc sur le papier au-dessous.
// Passe 3 : le canevas colle à la vue (sticky, posé par le compositeur) et la planche ne fait que le découper. Il
// défilait avec elle : dès que la page prenait une image de retard, une bande de papier nu entrait dans la vue.
const QP = LIB + `
uniform vec4 uView;    // x : haut de la planche dans la vue, y : sa hauteur, z : flèche de l'arc (tous en px du canvas), w : ombre
uniform vec3 uAmt;     // x : force des filets, y : part de la teinte, z : avance du défilement (px)
void main(){
  // px : dans la planche ; la nappe, elle, se lit dans la vue
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y - uView.x);
  float t = px.x / uRes.x, bow = uView.z * 4.0 * t * (1.0 - t), up = px.y - (uView.z - bow) - 0.5, dn = (uView.y - uView.z + bow) - px.y - 0.5;
  // au repos, seuls les deux coins sous les arcs sont évidés ; hors de la planche la lumière est peinte d'avance, sa
  // découpe la cache (iris.css) et le premier cran de défilement la découvre. En mouvement elle déborde aussi les arcs, de
  // ce que la page parcourt en 40 ms, puis s'éteint en fondu
  float m = 0.2 * uAmt.z, s = clamp(m, 1.0, 24.0);
  float edge = max(clamp((up + m + s - 1.0) / s, 0.0, 1.0), step(px.y, -3.0)) * max(clamp((dn + m + s - 1.0) / s, 0.0, 1.0), step(uView.y + 3.0, px.y));
  if (edge <= 0.0) { o = vec4(0.0); return; }
  vec3 L = expose(bspl(uC, gl_FragCoord.xy / uRes, 1.0 / uTx) * uS);
  float lum = dot(L, vec3(0.3, 0.5, 0.2));
  float calm = 1.0 - texts(px);
  vec3 f = mix(vec3(lum), L, uAmt.y) * uAmt.x * calm;
  float l = max(f.r, max(f.g, f.b)), sh = uView.w * (1.0 - lum);
  float n = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  o = vec4(f + n * l, 1.0 - (1.0 - l) * (1.0 - sh)) * edge * uE;
}`;

// six ondes : longueur d'onde (unités du sol), direction (degrés), courbure relative σ, vitesse de phase (unités/s)
const WAVES = [[1.15, 14, 0.36, 0.040], [0.86, 79, 0.33, 0.034], [0.69, 143, 0.29, 0.046], [0.57, 205, 0.24, 0.038], [0.48, 263, 0.19, 0.050], [0.41, 321, 0.15, 0.044]];
const AMBER = [1.0, 0.651, 0.329], LIGHT = [0.949, 0.949, 0.933], BLUE = [0.486, 0.588, 1.0];
const DISP = [[AMBER, 0.92, 0.36, -0.024], [LIGHT, 1.0, 0.28, 0], [BLUE, 1.08, 0.36, 0.024]];  // teinte, indice relatif, poids, coin

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function camera(eye, tgt, fovy, asp) {
  const f = nrm(sub(tgt, eye)), s = nrm(cross(f, [0, 1, 0])), u = cross(s, f);
  const t = 1 / Math.tan(fovy / 2), n = 0.1, fa = 60;
  const V = [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1];
  const P = [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0];
  const M = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let k = 0; k < 4; k++) v += P[k * 4 + r] * V[c * 4 + k]; M[c * 4 + r] = v; }
  const ray = (nx, ny) => { const th = Math.tan(fovy / 2); const d = [0, 1, 2].map((i) => f[i] + nx * th * asp * s[i] + ny * th * u[i]); const k = -eye[1] / d[1]; return [eye[0] + k * d[0], eye[2] + k * d[2]]; };
  return { M, ray };
}

// « La voûte » (choisie le 2026-11-04 sur le rendu) : la nappe vue comme un plafond, retournée dans l'image : proche et
// large en haut, elle s'affine en descendant vers le titre. [paysage, portrait]
// v12 : dim 0,83, la lumière atténuée d'un sixième (demande de l'utilisateur : « légèrement »)
// 2026-12-26 : téléphone, échelle 4,4 -> 2,8 : trois mailles franches au lieu d'une poussière.
// L 1,32 -> 1,75 : les plis se forment (deux bords nets, un voile entre eux) au lieu de larges bandes floues ; exposition
// plus basse, plafond plus haut : le bord d'un pli reste plus vif que son coeur, à l'échelle 1.
const LOOK = { flip: -1, pitch: [48, 50], fov: [46, 56], scale: [7, 2.8], L: 1.75, floor: 0.66, gain: 0.6, dim: 0.88, top: 10, pool: 0.62 };

// ce que l'on peint au-delà des bords de la planche, au repos (px) : cinq crans de molette d'un coup
export const AHEAD = 640;
export default {
  id: 'lumiere',
  kind: 'page',
  still: 8,
  // ctx.paper : le canevas de la planche (fond transparent, arcs découpés)
  mount(host, ctx) {
    const paper = !!ctx.paper;
    const cv = document.createElement('canvas');
    host.appendChild(cv);
    const gl = cv.getContext('webgl2', { antialias: false, alpha: paper, premultipliedAlpha: paper });
    if (!gl) { cv.remove(); return {}; }
    const half = !!gl.getExtension('EXT_color_buffer_float');
    // la planche compile en parallèle, sans bloquer la page ; la nuit, elle, doit être là à la première image
    const par = paper && gl.getExtension('KHR_parallel_shader_compile');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = (v, f) => { const p = gl.createProgram(), parts = [sh(gl.VERTEX_SHADER, v), sh(gl.FRAGMENT_SHADER, f)]; parts.forEach((s) => gl.attachShader(p, s)); gl.linkProgram(p); const u = {}; return { p, parts, u: (n) => (u[n] ??= gl.getUniformLocation(p, n)) }; };
    const PC = prog(CV, CF), PQ = prog(QV, paper ? QP : QF);
    // un programme refusé : la nuit le dit à mount() ; la planche retire son canevas et garde son papier uni
    let ok = false, dead = false;
    let wiped = 0;
    const ready = () => {
      if (ok || dead) return ok;
      if (gl.isContextLost()) return false;
      if (par && ![PC, PQ].every((q) => gl.getProgramParameter(q.p, par.COMPLETION_STATUS_KHR))) return false;
      for (const q of [PC, PQ]) if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) {
        const e = new Error(q.parts.map((s) => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(q.p));
        if (!paper) throw e;
        console.error(e); dead = true; cv.remove(); return false;
      }
      return (ok = true);
    };
    if (!paper) ready();
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const empty = gl.createVertexArray(), ibuf = gl.createBuffer();
    gl.bindVertexArray(vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // 2026-12-26 : trame à quatre échantillons par pixel. Aux plis, les triangles deviennent plus minces qu'un pixel et
    // échappaient à la trame une fois sur deux : l'autre cause des pointillés
    const fmt = half ? gl.RGBA16F : gl.RGBA8;
    const smp = gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES), ms = smp && smp.length ? Math.max(0, ...[...smp].filter((n) => n <= 4)) : 0;
    const tex = gl.createTexture(), fb = gl.createFramebuffer(), rb = ms ? gl.createRenderbuffer() : null, fbm = ms ? gl.createFramebuffer() : null;
    const sum = [0, 1, 2].map((i) => DISP.reduce((a, [c, , w]) => a + c[i] * w, 0));
    const W = new Float32Array(24), PH = new Float32Array(6);
    WAVES.forEach(([lam, deg, sig, v], i) => { const k = (2 * Math.PI) / lam, r = (deg * Math.PI) / 180; W.set([Math.cos(r) * k, Math.sin(r) * k, sig / (k * k), v * k], i * 4); PH[i] = i * 2.399; });
    const look = LOOK;
    // g : le palier de finesse, baissé par iris.js quand la carte graphique ne suit pas ; f : texels du tampon par px CSS
    let g = 1, f = 1, vw = 1, k = 1, bw = 1, bh = 1, cam = null, zx = [0, 1, 1, 1], tq = [0, 1, 0, 1], N = [0, 0], U = 1, off0 = [0, 0], dz = 0, tall = false, vh = 1;
    const boxU = new Float32Array(NB * 4), boxF = new Float32Array(NB * 2);
    return {
      canvas: cv, ready,
      // w, h : la vue (px CSS), que le canevas couvre
      resize(w, h) {
        vw = w; vh = h;
        // 2026-12-26 : au DPR 1, un texel par pixel (0,75 avant : c'est l'écran où le perlé se voyait) ; au-delà, 1,5 au plus
        k = Math.max(1, ctx.dpr() * 0.75) * g; f = g;
        const W1 = Math.max(1, Math.round(w * k)), H1 = Math.max(1, Math.round(h * k));
        if (cv.width !== W1 || cv.height !== H1) { cv.width = W1; cv.height = H1; }
        // le tampon des caustiques reste à un texel par px CSS ; la passe finale l'agrandit au DPR 2
        const b0 = Math.max(1, Math.round(w * f)), b1 = Math.max(1, Math.round(h * f));
        if (b0 !== bw || b1 !== bh) {
          bw = b0; bh = b1;
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, fmt, bw, bh, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
          if (ms) {
            gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, fmt, bw, bh);
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbm); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb);
          }
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        }
        const asp = w / h; tall = asp < 0.9;
        const pitch = look.pitch[tall ? 1 : 0] * Math.PI / 180, fov = look.fov[tall ? 1 : 0] * Math.PI / 180, ht = 1.7;
        cam = camera([0, ht, 0], [0, 0, ht / Math.tan(pitch)], fov, asp);
        // le sol vu par les quatre coins (avec une marge pour la réfraction) : la grille couvre toute la vue
        // (sans roulis, une rangée de la vue est une profondeur constante du sol, et ses bords des droites)
        const near = cam.ray(1.15, -1.15), far = cam.ray(1.15, 1.15);
        zx = [near[1], far[1], Math.abs(near[0]), Math.abs(far[0])];
        tq = [Math.atan(ht / near[1]), Math.atan(ht / far[1]), 0.6, ht];
        // échelle du motif : la largeur du sol au milieu de la vue
        const mid = [cam.ray(-1, 0), cam.ray(1, 0)];
        U = Math.abs(mid[1][0] - mid[0][0]) / look.scale[tall ? 1 : 0];
        off0 = cam.ray(0.12, 0.25);
        // parallaxe : un pixel de défilement fait glisser le motif de 0,28 px au milieu de la vue
        const e = 0.02, a = cam.ray(0, -e), b = cam.ray(0, e);
        dz = (b[1] - a[1]) / (e * h) * 0.28 * look.flip;
        // la maille : une densité constante en px (4 px de large, 3,6 de haut en moyenne), quelle que soit la vue ; plus fine,
        // elle ne changeait plus rien à l'image (le déterminant s'évalue au fragment) et doublait le coût
        const n0 = [Math.round(Math.min(640, Math.max(140, w * 1.15 / 4)) * g), Math.round(Math.min(420, Math.max(220, h * 1.15 / 3.6)) * g)];
        if (n0[0] !== N[0] || n0[1] !== N[1]) {
          N = n0;
          const I = new Uint32Array(N[0] * N[1] * 6), r = N[0] + 1;
          for (let y = 0, j = 0; y < N[1]; y++) for (let x = 0; x < N[0]; x++) { const a = y * r + x; I.set([a, a + 1, a + r, a + 1, a + r + 1, a + r], j); j += 6; }
          gl.bindVertexArray(empty); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
          gl.bindVertexArray(null);
        }
      },
      finesse(v) { if (v === g) return; g = v; this.resize(vw, vh); },
      // sc : { sy, boxes:[[x,y,w,h,s,f]], still (pas de parallaxe) } et
      //   nuit : { title:{x,y,w,h}, heroW (0..1), level, col (demi-colonne px), cut (px de la vue où la planche commence à couvrir), cut2 (où elle finit), foot (profondeur de la nappe sous elle), under (ce qu'elle déborde sous le papier) }
      //   planche : { top (haut de la planche dans la vue), ph (sa hauteur), sag (flèche des arcs), shade, amount, tint }
      //   les deux : lead (px), l'avance que le défilement peut prendre sur la page
      frame(t, sc) {
        if (!ready()) return;
        // 2026-12-26 : la première image est déjà éclairée (un tiers de l'exposition, mise au point molle) ; en 1,2 s la mise au
        // point descend du haut de la vue vers le titre. La planche, elle, est au point
        const arr = paper ? 1 : Math.min(1, Math.max(0, t / 1.2));
        // la part de la vue à peindre, du haut (a) au bas (b), en px CSS
        let a = 0, b = vh;
        // sous la planche, rien n'est visible : on ne peint que jusqu'à son arc, plus une marge (le compositeur peut
        // devancer d'une image le défilement que lit la page)
        const m = AHEAD + (sc.lead || 0);
        if (paper) { a = Math.max(0, sc.top - m); b = Math.min(vh, sc.top + sc.ph + m); } else {
          const up = (sc.cut ?? vh) + m > 0, low = sc.foot && sc.cut2 - m < vh;
          a = up ? 0 : Math.max(0, sc.cut2 - m); b = low ? Math.min(vh, sc.cut2 + sc.foot + 80 + (sc.lead || 0)) : Math.min(vh, (sc.cut ?? vh) + m);
        }
        // rien à peindre : la dernière image s'efface (elle resterait sous le pied quand aucune autre ne la suit)
        if (b <= a) {
          if (!paper && wiped < 2) { wiped++; gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0.031, 0.031, 0.035, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
          return;
        }
        wiped = 0;
        const foot = !paper && sc.foot && sc.cut2 - sc.under < vh;
        const sa = Math.floor(a * f), sb = Math.ceil(b * f);
        gl.enable(gl.SCISSOR_TEST); gl.scissor(0, bh - sb, bw, sb - sa);
        // 1. caustiques
        gl.bindFramebuffer(gl.FRAMEBUFFER, ms ? fbm : fb); gl.viewport(0, 0, bw, bh);
        gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(PC.p); gl.bindVertexArray(empty);
        gl.uniformMatrix4fv(PC.u('uVP'), false, cam.M);
        gl.uniform4f(PC.u('uZX'), ...zx); gl.uniform4f(PC.u('uTh'), ...tq); gl.uniform2i(PC.u('uN'), N[0], N[1]);
        gl.uniform1f(PC.u('uT'), t); gl.uniform1f(PC.u('uFlip'), look.flip); gl.uniform1f(PC.u('uTop'), look.top); gl.uniform1f(PC.u('uPool'), look.pool); gl.uniform1f(PC.u('uArr'), arr);
        const py = sc.still ? 0 : sc.sy * dz;
        gl.uniform2f(PC.u('uOff'), off0[0], off0[1] + py);
        gl.uniform4fv(PC.u('uW'), W); gl.uniform1f(PC.u('uU'), U); gl.uniform1fv(PC.u('uPh'), PH);
        const s = half ? 1 : 0.25;
        const cast = (L, rows) => {
          for (const [c, n, wgt, wedge] of DISP) {
            gl.uniform1f(PC.u('uL'), L * n); gl.uniform1f(PC.u('uWedge'), wedge);
            gl.uniform3f(PC.u('uCol'), (c[0] * wgt / sum[0]) * s, (c[1] * wgt / sum[1]) * s, (c[2] * wgt / sum[2]) * s);
            gl.drawElements(gl.TRIANGLES, N[0] * rows * 6, gl.UNSIGNED_INT, 0);
          }
        };
        cast(look.L, N[1]);
        // la ligne fautive : la même eau, vue de tout près et couchée le long de la ligne. Un de ses plis y devient un long
        // fil, toujours le même, qui vient mourir sur la barre. Peint dans le tampon à la place de la ligne, que le panneau
        // couvre le reste du temps.
        if (sc.row && !paper) {
          const r = sc.row, y = Math.floor(bh - (r.y + r.h) * f) - 2, h = Math.ceil(r.h * f) + 4, m = 0.2;
          gl.viewport(Math.round(r.vx * f), y, Math.round(r.vw * f), h); gl.scissor(Math.max(0, Math.floor(r.x * f)), y, Math.ceil(r.w * f), h); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniformMatrix4fv(PC.u('uVP'), false, new Float32Array([1 / 0.6, 0, 0, 0, 0, 1, 0, 0, 0, 1 / 0.17, 0, 0, 0, 0, 0, 1]));
          gl.uniform4f(PC.u('uZX'), -0.17 - m, 0.17 + m, 0.6 + m, 0.6 + m); gl.uniform4f(PC.u('uTh'), 1, 1, 0, 1); gl.uniform2i(PC.u('uN'), N[0], 110);
          gl.uniform1f(PC.u('uT'), 8); gl.uniform1f(PC.u('uFlip'), 1); gl.uniform1f(PC.u('uPool'), 1); gl.uniform1f(PC.u('uU'), 1); gl.uniform2f(PC.u('uOff'), -18.25 + r.drift, -0.58);
          cast(look.L, 110);
        }
        gl.disable(gl.BLEND);
        if (ms) {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbm); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb);
          gl.blitFramebuffer(0, 0, bw, bh, 0, 0, bw, bh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbm); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);
        }
        // 2. passe finale : composition, textes protégés, tonalité, tramage
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
        gl.scissor(0, Math.floor(cv.height - b * k), cv.width, Math.ceil((b - a) * k) + 1);
        if (paper) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
        else if (foot) { gl.disable(gl.SCISSOR_TEST); gl.clearColor(0.031, 0.031, 0.035, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); }
        gl.useProgram(PQ.p); gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(PQ.u('uC'), 0);
        gl.uniform2f(PQ.u('uRes'), cv.width, cv.height); gl.uniform2f(PQ.u('uTx'), 1 / bw, 1 / bh); gl.uniform1f(PQ.u('uT'), t);
        gl.uniform1f(PQ.u(paper ? 'uE' : 'uArr'), paper ? 1 : arr); gl.uniform1f(PQ.u('uS'), 1 / s);
        gl.uniform1f(PQ.u('uFloor'), look.floor); gl.uniform1f(PQ.u('uGain'), look.gain); gl.uniform1f(PQ.u('uDim'), look.dim);
        if (paper) {
          gl.uniform4f(PQ.u('uView'), sc.top * k, sc.ph * k, sc.sag * k, sc.shade); gl.uniform3f(PQ.u('uAmt'), sc.amount, sc.tint, (sc.lead || 0) * k);
        } else {
          const T = sc.title;
          gl.uniform4f(PQ.u('uTitle'), T.x * k, T.y * k, T.w * k, T.h * k);
          gl.uniform4f(PQ.u('uFoot'), (sc.cut2 ?? 0) * k, (sc.foot || 0) * k, sc.col * k, foot ? sc.under * k : 0);
          const r = sc.row;
          gl.uniform3f(PQ.u('uGo'), ...(r ? r.go.map((v) => v * k) : [0, 0, 0]));
          if (r) { gl.uniform4f(PQ.u('uRow'), r.x * k, r.y * k, r.w * k, r.h * k); gl.uniform2f(PQ.u('uEnds'), r.ends[0] * k, r.ends[1] * k); gl.uniform3f(PQ.u('uFace'), ...r.face); }
          gl.uniform4f(PQ.u('uEnv'), sc.heroW, sc.level, sc.col * k, tall ? 1 : 0);
        }
        const n = Math.min(NB, sc.boxes.length);
        sc.boxes.forEach((b, i) => { if (i >= NB) return; boxU.set([b[0] * k, b[1] * k, b[2] * k, b[3] * k], i * 4); boxF.set([b[4], b[5] * k], i * 2); });
        gl.uniform4fv(PQ.u('uBox'), boxU); gl.uniform2fv(PQ.u('uBoxF'), boxF); gl.uniform1i(PQ.u('uNB'), n);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.SCISSOR_TEST);
      },
      destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); },
    };
  },
};
