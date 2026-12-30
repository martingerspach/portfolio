/* Quart : planches isométriques dessinées en code, démo de la nuit. */
(async () => {
  'use strict';

  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const NB = ' ';
  const C = Math.cos(Math.PI / 6);
  const NS = 'http://www.w3.org/2000/svg';
  const q = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  // La grammaire de Quart : un trait que l'on trace. Vitesse constante, départ et arrivée courts (part a du temps, de chaque côté).
  const trait = (x, a = 0.12) => { x = clamp(x); const v = 1 / (1 - a); return x < a ? v * x * x / (2 * a) : x > 1 - a ? 1 - v * (1 - x) * (1 - x) / (2 * a) : v * (x - a / 2); };
  const TRAIT = 'cubic-bezier(.16, .04, .84, .96)'; // la même, pour les animations de la page (--e-trait)
  const r2 = (n) => Math.round(n * 100) / 100;
  const params = new URLSearchParams(location.search);
  const HTML = document.documentElement;
  const TWIN = HTML.classList.contains('is-twin'); // on arrive de l'autre langue (lang.js) : la planche est déjà dessinée

  /* ---------- textes ---------- */

  // La page porte ses textes (index.html en français, en.html en anglais) ; ceux que ce fichier écrit sont ici, et à côté
  // de leurs données pour la nuit (TASKS, LOG, SAY : { fr, en }).
  const LANG = HTML.lang === 'fr' ? 'fr' : 'en';
  const h12 = (h) => h % 12 || 12, ampm = (h) => (h < 12 ? 'AM' : 'PM'), mm = (m) => String(m).padStart(2, '0');
  const TXT = {
    fr: {
      allHours: 520, // largeur de la piste, en px, à partir de laquelle chaque heure tient sous elle
      hour: (h) => h + NB + 'h',
      time: (h, m) => h + NB + 'h' + NB + mm(m),
      logTime: (h, m) => String(h).padStart(2, '0') + ':' + mm(m),
      noteAgent: ['l’agent', 'travaille'],
      notePr: ['une PR', 'est prête'],
      noteKeys: ['vos clés', 'restent ici'],
      noteGone: ['la machine', 'est supprimée'],
      off: 'démarrage', working: 'en' + NB + 'cours', waiting: 'attend votre réponse',
      starting: 'Démarrage des machines',
      facts: (f, n) => '<span class="pr__fich">' + f + NB + (f > 1 ? 'fichiers' : 'fichier') + ', </span>' + n + NB + 'tests passent',
      added: 'Ajoutée au coffre',
      span: (m) => Math.floor(m / 60) + NB + 'h' + NB + mm(m % 60),
      dort: 'en' + NB + 'veille',
      money: (c) => Math.floor(c / 100) + ',' + mm(c % 100) + NB + '€',
      count: (n) => (n === 0 ? 'Aucune machine active' : n === 1 ? '1 machine active' : n + ' machines actives'),
      asleep: ', 1' + NB + 'en' + NB + 'veille',
      play: 'Lancer la démo', pause: 'Mettre la démo en pause', replay: 'Rejouer la démo',
      emailError: 'Indiquez une adresse e-mail complète, par exemple nom@entreprise.fr.',
      thanks: 'Merci',
      sent: 'Rien n’a été envoyé' + NB + ': Quart est une marque fictive conçue par Topiary.',
    },
    en: {
      allHours: 720,
      hour: (h) => h12(h) + NB + ampm(h),
      time: (h, m) => h12(h) + ':' + mm(m) + NB + ampm(h),
      logTime: (h, m) => h12(h) + ':' + mm(m) + NB + ampm(h),
      noteAgent: ['the agent', 'at work'],
      notePr: ['a PR', 'is waiting'],
      noteKeys: ['your keys', 'stay here'],
      noteGone: ['the machine', 'is gone'],
      off: 'starting up', working: 'working', waiting: 'waiting on you',
      starting: 'Machines starting up',
      facts: (f, n) => '<span class="pr__fich">' + f + NB + (f > 1 ? 'files' : 'file') + ', </span>' + n + NB + 'tests passed',
      added: 'Added to vault',
      span: (m) => Math.floor(m / 60) + NB + 'h' + NB + mm(m % 60) + NB + 'min',
      dort: 'asleep',
      money: (c) => '$' + Math.floor(c / 100) + '.' + mm(c % 100),
      count: (n) => (n === 0 ? 'No machines running' : n === 1 ? '1 machine running' : n + ' machines running'),
      asleep: ', 1 asleep',
      play: 'Play the demo', pause: 'Pause the demo', replay: 'Replay the demo',
      emailError: 'Enter a full email address, like name@company.com.',
      thanks: 'Thank you',
      sent: 'Nothing was sent. Quart is a fictional brand designed by Topiary.',
    },
  }[LANG];
  const unlock = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('q-load')));
  if (document.readyState === 'complete') unlock(); else addEventListener('load', unlock, { once: true });
  setTimeout(() => document.documentElement.classList.remove('q-load'), 2500);

  /* ---------- projection ---------- */

  // Isométrie vraie : x vers le bas à droite, y vers le bas à gauche, z vers le haut.
  const U = (x, y, z = 0) => [(x - y) * C, (x + y) * 0.5 - z];

  // Ajuste l'échelle pour que les arêtes verticales tombent sur des colonnes de pixels.
  function projector(pts, W, H, box) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of pts) {
      const [X, Y] = U(p[0], p[1], p[2] || 0);
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const bw = x1 - x0, bh = y1 - y0;
    const L = box.l || 0, R = box.r || 0, T = box.t || 0, B = box.b || 0;
    let s = Math.min((W - L - R) / bw, (H - T - B) / bh);
    if (box.maxS) s = Math.min(s, box.maxS);
    let k = Math.max(2, Math.floor(s * C));
    if (k % 2) k -= 1; // demi-unités entières
    s = k / C;
    const ax = box.ax == null ? 0.5 : box.ax, ay = box.ay == null ? 0.5 : box.ay;
    const ox = Math.round(L + (W - L - R - bw * s) * ax - x0 * s) + 0.5;
    const oy = Math.round(T + (H - T - B - bh * s) * ay - y0 * s) + Math.round(box.dy || 0);
    const P = (x, y, z = 0) => [ox + (x - y) * k, oy + ((x + y) * 0.5 - z) * s];
    return { P, s, k };
  }

  /* ---------- briques SVG ---------- */

  const pt = (p) => r2(p[0]) + ' ' + r2(p[1]);
  const poly = (ps, close) => 'M' + ps.map(pt).join('L') + (close ? 'Z' : '');
  // Pointillés précalculés (tiret 2 px, blanc 3 px) : stroke-dasharray coûtait ~120 ms au premier rendu du hero.
  const DG = [2, 3];
  const dashed = (ps, close) => {
    const pts = close ? ps.concat([ps[0]]) : ps;
    let d = '', carry = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!len) continue;
      const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
      let s = carry;
      while (s < len) {
        const e = Math.min(len, s + DG[0]);
        d += 'M' + pt([a[0] + ux * s, a[1] + uy * s]) + 'L' + pt([a[0] + ux * e, a[1] + uy * e]);
        s += DG[0] + DG[1];
      }
      carry = s - len;
    }
    return d || poly(ps, close);
  };
  let clipSeq = 0;
  function Sheet() { this.out = []; }
  Sheet.prototype = {
    push(s) { this.out.push(s); return this; },
    line(a, b, cls) { return this.path([a, b], false, cls); },
    path(ps, close, cls) {
      // Lignes cachées : un tiret = un trait simple (un tracé à plusieurs contours fait passer le premier rendu par un chemin lent).
      if (/\bln-h\b/.test(cls)) return this.push(`<g class="${cls}">${dashed(ps, close).split('M').filter(Boolean).map((x) => `<path d="M${x}"/>`).join('')}</g>`);
      return this.push(`<path class="${cls}" d="${poly(ps, close)}"/>`);
    },
    face(ps, cls) { return this.push(`<path class="${cls}" d="${poly(ps, true)}"/>`); },
    clip(ps) { const id = 'qc' + (++clipSeq); return this.push(`<clipPath id="${id}"><path d="${poly(ps, true)}"/></clipPath><g clip-path="url(#${id})">`); },
    unclip() { return this.push('</g>'); },
    text(x, y, str, cls, extra = '') { return this.push(`<text class="${cls}" x="${r2(x)}" y="${r2(y)}"${extra}>${str}</text>`); },
    toString() { return this.out.join(''); },
  };

  // Boîte : faces (dessus, gauche +y, droite +x), arêtes intérieures, contour.
  function box(S, P, x, y, z, w, d, h, o = {}) {
    // Arêtes verticales au milieu d'une colonne de pixels (x = n + 0,5) : largeurs arrondies au pixel, position recalée
    // (décalage de moins d'un demi-pixel). Sans cela, un contour de 1,5 px s'étale sur deux colonnes grises.
    const kk = P(1, 0)[0] - P(0, 0)[0];
    if (kk >= 4) {
      w = Math.round(w * kk) / kk; d = Math.round(d * kk) / kk;
      const fx = P(x, y, z)[0] - 0.5;
      x -= (fx - Math.round(fx)) / kk;
    }
    const A = P(x, y, z + h), B = P(x + w, y, z + h), Cc = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
    const E = P(x + w, y, z), F = P(x + w, y + d, z), G = P(x, y + d, z), H = P(x, y, z);
    if (o.hidden) {
      S.line(H, E, 'ln ln-h', 200); S.line(H, G, 'ln ln-h', 200); S.line(H, A, 'ln ln-h', 200);
    }
    const fc = o.fill === undefined ? ['f-t', 'f-l', 'f-r'] : o.fill;
    if (fc) { S.face([A, B, Cc, D], fc[0]); S.face([D, Cc, F, G], fc[1]); S.face([Cc, B, E, F], fc[2]); }
    if (o.after) o.after(S, { A, B, Cc, D });
    if (o.glassFill) {
      S.face([A, B, Cc, D], 'glass'); S.face([D, Cc, F, G], 'glass'); S.face([Cc, B, E, F], 'glass');
    }
    const ci = o.inner || 'ln ln-i';
    S.path([A, B, E, F, G, D], true, o.outer || 'ln ln-o', o.dur || 520);
    S.line(D, Cc, ci, 160); S.line(Cc, B, ci, 160); S.line(Cc, F, ci, 160);
    return { A, B, Cc, D, E, F, G, H };
  }

  // Le quart blanc sur le dessus du cube de l'agent : le logo inversé, de 12 h à 3 h, cerné d'un trait fin sur ses deux bords.
  function agentQuarter(S, c) {
    const F = [(c.A[0] + c.Cc[0]) / 2, (c.A[1] + c.Cc[1]) / 2];
    S.face([c.A, c.B, F], 'o-q');
    S.path([c.A, F, c.B], false, 'ln ln-i', 200);
  }

  // Verre devant le cube : les arêtes avant du dessus du verre, redessinées en clair sur la seule silhouette du cube.
  function glassOver(S, cube, glass) {
    S.clip([cube.D, cube.Cc, cube.B, cube.E, cube.F, cube.G]);
    S.path([glass.D, glass.Cc, glass.B], false, 'ln-glass', 200);
    S.unclip();
  }

  // Évents d'une machine sur la face +y.
  function vents(S, P, x, y, z, w, d, h) {
    const yy = y + d;
    for (let i = 0; i < 3; i++) {
      const zz = z + h - 0.32 - i * 0.16;
      S.line(P(x + 0.28, yy, zz), P(x + 0.28 + w * 0.32, yy, zz), 'ln ln-d', 90);
    }
  }

  // Feuille de PR posée au sol, trois lignes de texte.
  function prSheet(S, P, x, y, z, w = 1.5, d = 1.1) {
    box(S, P, x, y, z, w, d, 0.05, { fill: ['f-t', 'f-l', 'f-r'], dur: 260 });
    for (let i = 0; i < 3; i++) {
      const yy = y + 0.3 + i * 0.22;
      S.line(P(x + 0.22, yy, z + 0.05), P(x + 0.22 + (i === 2 ? 0.5 : 0.95), yy, z + 0.05), 'ln ln-d', 80);
    }
  }

  // Clé à plat : la tige et ses deux dents d'un seul contour, l'anneau percé posé dessus.
  function key(S, P, cx, cy, z, sc = 1) {
    const at = (x, y) => P(cx + x * sc, cy + y * sc, z), t = 0.055;
    const tige = [at(0.2, -t), at(1.16, -t), at(1.16, 0.25), at(1.02, 0.25), at(1.02, t), at(0.9, t), at(0.9, 0.19), at(0.76, 0.19), at(0.76, t), at(0.2, t)];
    S.face(tige, 'f-t'); S.path(tige, true, 'ln ln-i', 260);
    const anneau = isoCircle(P, 'z', [cx, cy, z], 0.27 * sc, 40), trou = isoCircle(P, 'z', [cx, cy, z], 0.13 * sc, 28);
    S.face(anneau, 'f-t'); S.path(anneau, true, 'ln ln-i', 240);
    S.face(trou, 'f-r'); S.path(trou, true, 'ln ln-i', 120);
  }

  /* ---------- détails des planches (v7) ---------- */

  // Cercle posé sur un plan : 'z' (horizontal), 'x' (face droite) ou 'y' (face gauche).
  function isoCircle(P, plane, c, r, n = 36) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
      if (plane === 'z') out.push(P(c[0] + u, c[1] + v, c[2]));
      else if (plane === 'x') out.push(P(c[0], c[1] + u, c[2] + v));
      else out.push(P(c[0] + u, c[1], c[2] + v));
    }
    return out;
  }

  // Machine fermée : joint du couvercle, plinthe, deux rangées de fentes sur la face gauche, deux ports et un témoin à droite.
  // Les détails s'effacent sous 26 px par unité (trop serrés au téléphone).
  function machineDetails(S, P, x, y, z, w, d, h, s, ouverte) {
    if (s < 26) { vents(S, P, x, y, z, w, d, h); return; }
    const i = 0.15;
    if (!ouverte) S.path([P(x + i, y + i, z + h), P(x + w - i, y + i, z + h), P(x + w - i, y + d - i, z + h), P(x + i, y + d - i, z + h)], true, 'ln ln-f', 220);
    const pz = z + 0.14;
    S.line(P(x, y + d, pz), P(x + w, y + d, pz), 'ln ln-f', 160);
    S.line(P(x + w, y, pz), P(x + w, y + d, pz), 'ln ln-f', 160);
    const n = 5, span = w - 0.56, step = span / n;
    const rows = h < 1.2 ? [z + h * 0.6] : [z + h - 0.34, z + h - 0.54];
    for (const zz of rows) for (let k = 0; k < n; k++) {
      const x0 = x + 0.28 + k * step;
      S.line(P(x0, y + d, zz), P(x0 + step * 0.6, y + d, zz), 'ln ln-d', 50);
    }
    const port = (y0, z0, pw, ph) => S.path([P(x + w, y0, z0), P(x + w, y0 + pw, z0), P(x + w, y0 + pw, z0 + ph), P(x + w, y0, z0 + ph)], true, 'ln ln-d', 90);
    port(y + 0.3, z + 0.36, 0.34, 0.13);
    port(y + 0.74, z + 0.36, 0.34, 0.13);
    S.path(isoCircle(P, 'x', [x + w, y + d - 0.36, z + h - 0.38], 0.07, 20), true, 'ln ln-d', 90);
  }

  // Porte de coffre sur la face gauche : cadre, deux charnières, cadran gradué, poignée.
  function vaultDoor(S, P, x, y, w, d, h, s) {
    const yy = y + d, m = 0.2;
    S.path([P(x + m, yy, h - m), P(x + w - m, yy, h - m), P(x + w - m, yy, m), P(x + m, yy, m)], true, 'ln ln-d', 200);
    if (s < 26) { S.line(P(x + w - 0.48, yy, h * 0.64), P(x + w - 0.48, yy, h * 0.36), 'ln ln-i', 80); return; }
    for (const zz of [h - m - 0.2, m + 0.2]) S.line(P(x + m - 0.06, yy, zz - 0.08), P(x + m - 0.06, yy, zz + 0.08), 'ln ln-i', 60);
    const c = [x + w * 0.58, yy, h * 0.52], r = Math.min(w, h) * 0.19;
    S.path(isoCircle(P, 'y', c, r, 40), true, 'ln ln-i', 220);
    S.path(isoCircle(P, 'y', c, r * 0.32, 20), true, 'ln ln-d', 90);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      S.line(P(c[0] + Math.cos(a) * r * 0.78, yy, c[2] + Math.sin(a) * r * 0.78), P(c[0] + Math.cos(a) * r * 0.92, yy, c[2] + Math.sin(a) * r * 0.92), 'ln ln-f', 40);
    }
    S.line(P(x + w - m - 0.12, yy, h * 0.66), P(x + w - m - 0.12, yy, h * 0.38), 'ln ln-i', 80);
  }

  /* ---------- trait de crayon (annotations à la main) ---------- */

  function rnd(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  /* Encre : chaque geste de plume est UN contour rempli, calculé autour d'une ligne médiane dense (un point tous les 1,2 px),
     avec une épaisseur continue (la pression) : attaque fine, plein, relâché. Pas de segments juxtaposés, donc ni bosses
     ni raccords ; une annotation entière (courbe et pointe) tient dans un seul <path>. Le tracé progressif recalcule le
     contour jusqu'à la longueur parcourue, terminé par un bout rond : la plume est là où le trait s'arrête. */
  const sstep = (a, b, x) => smooth((x - a) / (b - a));

  function pen(pts, wFn) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1] || 1;
    return { pts, cum, L, ws: Array.isArray(wFn) ? wFn : cum.map((c, i) => wFn(c / L, i)) };
  }

  // Contour du geste jusqu'à la longueur len (bouts ronds : arcs de demi-cercle, tous les contours tournent dans le même sens).
  function penOutline(st, len) {
    if (len <= 0.05) return '';
    const { pts, ws, cum } = st;
    const P = [pts[0]], W = [ws[0]];
    for (let i = 1; i < pts.length; i++) {
      if (cum[i] <= len) { P.push(pts[i]); W.push(ws[i]); continue; }
      const f = (len - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
      P.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]);
      W.push(ws[i - 1] + (ws[i] - ws[i - 1]) * f);
      break;
    }
    if (P.length < 2) return '';
    const n = P.length, Lf = [], Rt = [];
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const h = W[i] / 2;
      Lf.push([P[i][0] - ty * h, P[i][1] + tx * h]);
      Rt.push([P[i][0] + ty * h, P[i][1] - tx * h]);
    }
    const he = r2(Math.max(0.2, W[n - 1] / 2)), hs = r2(Math.max(0.2, W[0] / 2));
    return 'M' + Lf.map(pt).join('L') + `A${he} ${he} 0 0 0 ${pt(Rt[n - 1])}` + 'L' + Rt.reverse().map(pt).join('L') + `A${hs} ${hs} 0 0 0 ${pt(Lf[0])}Z`;
  }

  // Une annotation = des gestes enchaînés ; p de 0 à 1 parcourt leur longueur totale dans l'ordre.
  function inkD(strokes, p = 1) {
    let rest = p * strokes.reduce((s, st) => s + st.L, 0), d = '';
    for (const st of strokes) {
      if (rest <= 0) break;
      d += penOutline(st, Math.min(st.L, rest));
      rest -= st.L;
    }
    return d;
  }

  // Quadratique de a vers b, arquée de bend (fraction de la longueur), avec une ondulation lente qui s'éteint aux deux bouts.
  function inkCurvePts(a, b, bend, seed) {
    const R = rnd(seed);
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const c = [(a[0] + b[0]) / 2 + nx * bend * len, (a[1] + b[1]) / 2 + ny * bend * len];
    const n = Math.max(16, Math.round(len * (1 + Math.abs(bend)) / 1.2));
    const ph = R() * 6, amp = 0.28 + R() * 0.12;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0];
      const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1];
      const wob = Math.sin(t * 7.5 + ph) * amp * Math.sin(Math.PI * t);
      pts.push([x + nx * wob, y + ny * wob]);
    }
    return pts;
  }

  // Flèche au crayon : la courbe (attaque fine, plein, relâché vers la pointe), puis la pointe en deux gestes qui se rejoignent.
  function inkArrow(from, to, bend, seed, wMax = 1.6, headK = 1) {
    const R = rnd(seed + 101);
    const ph = R() * 6;
    const body = pen(inkCurvePts(from, to, bend, seed), (t) => wMax * (0.3 + 0.7 * sstep(0, 0.2, t)) * (1 - 0.34 * sstep(0.6, 1, t)) * (1 + 0.05 * Math.sin(t * 6 + ph)));
    const n = body.pts.length;
    const back = body.pts[Math.max(0, n - 7)];
    const ang = Math.atan2(to[1] - back[1], to[0] - back[0]);
    const size = (7.5 + wMax * 0.8) * headK, spread = 0.46;
    const barb = (da) => [to[0] - Math.cos(ang + da) * size, to[1] - Math.sin(ang + da) * size];
    const b1 = barb(spread), b2 = barb(-spread);
    const wTip = wMax * 0.86;
    const h1 = pen(inkCurvePts(b1, to, 0.05, seed + 7), (t) => wTip * (0.4 + 0.6 * sstep(0, 1, t)));
    const h2 = pen(inkCurvePts(to, b2, -0.05, seed + 11), (t) => wTip * (1 - 0.6 * sstep(0, 1, t)));
    return [body, h1, h2];
  }

  // La réserve autour d'un trait à la plume : le même contour, élargi de 2 px de chaque côté.
  const haloOf = (strokes) => strokes.map((st) => ({ ...st, ws: st.ws.map((w) => w + 4) }));

  // Les hachures sont définies une seule fois, dans le sprite du document (index.html) : aucun identifiant en double.
  function svgEl(inner, W, H, cls = '') {
    return `<svg xmlns="${NS}"${cls ? ` class="${cls}"` : ''} width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" focusable="false">${inner}</svg>`;
  }
  function mount(host, inner, W, H) { host.innerHTML = svgEl(inner, W, H); return host.firstChild; }

  /* ---------- canevas : un dessin enregistré une fois, peint à l'encre du jour ou de la nuit ---------- */

  // Le hero et la scène de la nuit sont des canevas : redessinés en entier à chaque image utile, déplacés par le
  // compositeur au défilement. Rien n'y est rastérisé à nouveau pendant qu'on fait défiler la page.
  const VIOLET = ['#C7B8FB', '#A991F5', '#8B70E4'];
  const JOUR = {
    ln: '#1A1B19', soft: '#6E7068', grid: '#B9BAB2', dash: '#6E7068', lead: '#6E7068', glass: 'rgba(251,250,247,.6)', verre: 'rgba(251,250,247,.16)',
    'f-t': '#FBFAF7', 'f-l': '#ECEAE3', 'f-r': '#E2E0D8', 'f-p': '#F4F3EE', 'o-q': '#FBFAF7',
    hl: '#ECEAE3', hr: '#E2E0D8', hi: '#8E9088', lab: '#1A1B19', ink: '#2B2C28',
    papier: ['#FBFAF7', '#ECEAE3', '#E2E0D8'], bord: '#1A1B19', mots: '#1A1B19', coupe: ['#FBFAF7', '#55574F'], branche: '#8B70E4', 'o-dot': '#C7B8FB',
    'd-plus': '#D9CFFC', 'd-moins': '#E2E0D8', sol: '#FBFAF7', carreau: '#CFCEC6', 'mur-g': '#E2E0D8', 'mur-d': '#ECEAE3', code: '#55574F',
  };
  const NUIT = {
    ln: '#D9D8D1', soft: '#6B6D66', grid: '#2A2B26', dash: '#64665F', lead: '#6B6D66', glass: 'rgba(230,229,222,.34)', verre: 'rgba(236,235,228,.035)',
    'f-t': '#1F201C', 'f-l': '#191A17', 'f-r': '#141512', 'f-p': '#121311', 'o-q': '#F1EDFF',
    hl: '#1A1B18', hr: '#151613', hi: '#83857D', lab: '#ECEBE4', ink: '#E6E5DE',
    papier: ['#E6E4DC', '#BDBBB2', '#A5A39A'], bord: '#F4F3EE', mots: '#4A4B45', coupe: ['#1A1B18', '#83857D'], 
    'd-plus': '#3A3159', 'd-moins': '#2A2B26', sol: '#22231F', carreau: '#33342E', 'mur-g': '#171815', 'mur-d': '#1D1E1A', code: '#A5A79F', branche: '#A991F5', 'o-dot': '#C7B8FB',
  };
  const TRAITS = { 'ln-o': [1.5, 'ln'], 'ln-i': [1, 'ln'], 'ln-d': [0.75, 'ln'], 'ln-f': [0.5, 'soft'], 'ln-g': [0.5, 'grid'], 'ln-h': [0.75, 'dash', 1], 'ln-l': [1, 'lead'], 'ln-a': [1, 'hi'], 'ln-c': [0.75, 'carreau'], 'ln-v': [1.5, 'branche'], 'ln-glass': [1, 'glass'] };
  const TIRETS = [2.5, 3.5];

  function fitCanvas(cv, w, h, x = 0, y = 0, cpu) {
    const d = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    Object.assign(cv.style, { width: w + 'px', height: h + 'px', left: x + 'px', top: y + 'px' });
    // Les bandes du tarif, petites, se tracent sans la carte graphique : leur première hachure y coûterait 150 ms de compilation.
    const ctx = cv.getContext('2d', { willReadFrequently: !!cpu });
    ctx.setTransform(d, 0, 0, d, -x * d, -y * d);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const v of ['1px', '0px']) ctx.letterSpacing = ctx.wordSpacing = v; // l'espacement forcé par le lecteur entre dans un dessin et y coupe les mots
    return ctx;
  }
  function wipe(ctx) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
  }
  const trail = (ctx, ps, close) => {
    ctx.beginPath(); ctx.moveTo(ps[0][0], ps[0][1]);
    for (let i = 1; i < ps.length; i++) ctx.lineTo(ps[i][0], ps[i][1]);
    if (close) ctx.closePath();
  };
  function area(ctx, ps, col) { trail(ctx, ps, true); ctx.fillStyle = col; ctx.fill(); }
  function seg(ctx, ps, w, col, close, dash) {
    trail(ctx, ps, close); ctx.lineWidth = w; ctx.strokeStyle = col;
    if (dash) { ctx.lineCap = 'butt'; ctx.setLineDash(TIRETS); }
    ctx.stroke();
    if (dash) { ctx.setLineDash([]); ctx.lineCap = 'round'; }
  }
  // Hachures à 45°, calées sur le canevas : elles se suivent d'une face à l'autre.
  function hatch(ctx, ps, bg, ink, gap = 5, w = 0.6) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of ps) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    ctx.save(); trail(ctx, ps, true);
    if (bg) { ctx.fillStyle = bg; ctx.fill(); }
    ctx.clip(); ctx.beginPath();
    const st = gap * Math.SQRT2, h = y1 - y0;
    for (let c = Math.floor((x0 + y0) / st) * st; c <= x1 + y1; c += st) { ctx.moveTo(c - y0, y0); ctx.lineTo(c - y0 - h, y1); }
    ctx.lineWidth = w; ctx.strokeStyle = ink; ctx.stroke(); ctx.restore();
  }

  // Même interface que Sheet, mais pour le canevas.
  function Rec() { this.it = []; this.sols = []; this.t = 0; this.fix = false; }
  Rec.prototype = {
    timed: false,
    add(o) { o.t = this.fix ? -1 : this.t; this.it.push(o); return this; },
    at(t) { this.t = t; return this; },
    wait(dt) { this.t += dt; return this; },
    line(a, b, cls, d = 260) { return this.path([a, b], false, cls, d); },
    path(ps, close, cls, d = 420) {
      const pts = close ? ps.concat([ps[0]]) : ps, cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return this.add({ k: 'l', ps, pts, close, cum, L: cum[cum.length - 1], d, st: TRAITS[cls.split(' ').pop()] || TRAITS['ln-i'] });
    },
    face(ps, cls) { return this.add({ k: 'f', ps, cls }); },
    clip(ps) { return this.add({ k: 'c', ps }); },
    unclip() { return this.add({ k: 'u' }); },
    text(x, y, str, anchor) { return this.add({ k: 't', x, y, str, anchor }); },
    ink(strokes, d) { return this.add({ k: 'i', strokes, d }); },
    call(fn) { return this.add({ k: 'x', fn }); },
  };

  // Peint l'enregistrement à l'instant e (ms) de l'ouverture ; Infinity : dessin fini.
  function paintRec(ctx, rec, pal, e) {
    for (const o of rec.it) {
      const done = e === Infinity || o.t < 0;
      if (o.k === 'l') {
        const p = done ? 1 : trait((e - o.t) / o.d);
        if (p <= 0) continue;
        const [w, key, dash] = o.st;
        if (p >= 1) { seg(ctx, o.ps, w, pal[key], o.close, dash); continue; }
        const L = o.L * p, part = [o.pts[0]];
        for (let i = 1; i < o.pts.length; i++) {
          if (o.cum[i] <= L) { part.push(o.pts[i]); continue; }
          const f = (L - o.cum[i - 1]) / ((o.cum[i] - o.cum[i - 1]) || 1), a = o.pts[i - 1], b = o.pts[i];
          part.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); break;
        }
        seg(ctx, part, w, pal[key], false, dash);
        continue;
      }
      if (o.k === 'c') { ctx.save(); trail(ctx, o.ps, true); ctx.clip(); continue; }
      if (o.k === 'u') { ctx.restore(); continue; }
      const a = done ? 1 : smooth((e - o.t) / 420);
      if (o.k === 'x') { o.fn(ctx, pal, a, done ? Infinity : e - o.t); continue; }
      if (o.k === 'i') {
        const p = done ? 1 : trait((e - o.t) / o.d);
        if (p <= 0) continue;
        // Le trait à la plume interrompt de 2 px ce qu'il croise : dehors il efface, sur la dalle il rend la teinte du sol.
        ctx.save(); ctx.globalCompositeOperation = 'destination-out'; const h = new Path2D(inkD(haloOf(o.strokes), p)); ctx.fill(h); ctx.restore();
        for (const on of rec.sols) { ctx.save(); trail(ctx, on, true); ctx.clip(); ctx.fillStyle = pal['f-t']; ctx.fill(h); ctx.restore(); }
        ctx.fillStyle = pal.ink; ctx.fill(new Path2D(inkD(o.strokes, p)));
        continue;
      }
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      if (o.k === 'f') {
        if (o.cls === 'hatch-l' || o.cls === 'hatch-r') hatch(ctx, o.ps, o.cls === 'hatch-l' ? pal.hl : pal.hr, pal.hi);
        else if (o.cls === 'hatch-s') hatch(ctx, o.ps, pal.coupe[0], pal.coupe[1], 4, 0.7);
        else if (o.cls === 'glass') area(ctx, o.ps, pal.verre);
        else area(ctx, o.ps, pal[o.cls]);
      } else if (o.k === 't') {
        ctx.font = '400 15px "Fragment Mono", "Mono Repli", monospace'; ctx.textAlign = o.anchor; ctx.fillStyle = pal.lab; ctx.fillText(o.str, o.x, o.y);
      }
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- la machine, vivante : cube de l'agent, cage, PR ---------- */

  const mixHex = (a, b, t) => {
    const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return 'rgb(' + [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)).join(',') + ')';
  };
  function block(ctx, P, x, y, z, w, d, h, cols, ln, wo = 1.5, wi = 1) {
    const A = P(x, y, z + h), B = P(x + w, y, z + h), Cc = P(x + w, y + d, z + h), D = P(x, y + d, z + h), E = P(x + w, y, z), F = P(x + w, y + d, z), G = P(x, y + d, z);
    if (cols) { area(ctx, [A, B, Cc, D], cols[0]); area(ctx, [D, Cc, F, G], cols[1]); area(ctx, [Cc, B, E, F], cols[2]); }
    if (ln) { seg(ctx, [A, B, E, F, G, D], wo, ln, true); seg(ctx, [D, Cc, B], wi, ln); seg(ctx, [Cc, F], wi, ln); }
    return { A, B, Cc, D, E, F, G };
  }
  // Le quart : un secteur de 90° du dessus, posé de 12 h à 3 h comme dans le logo, tourné de th (radians).
  function quarter(P, x, y, z, w, d, th) {
    const h = 1, at = (a) => { const c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(s)); return P(x + w / 2 + (c / m) * w / 2, y + d / 2 + (s / m) * d / 2, z); };
    const a0 = -0.75 * Math.PI + th, out = [P(x + w / 2, y + d / 2, z), at(a0)];
    for (let k = Math.ceil((a0 + 0.75 * Math.PI) / (Math.PI / 2) + 1e-6); k * Math.PI / 2 - 0.75 * Math.PI < a0 + Math.PI / 2 - 1e-6; k++) out.push(at(k * Math.PI / 2 - 0.75 * Math.PI));
    out.push(at(a0 + Math.PI / 2));
    return out;
  }
  // Le cube de l'agent : lv, le niveau de violet (1 au travail, 0 en veille : le cube se vide et reste hachuré).
  function agentCube(ctx, P, pal, x, y, z, cs, lv, th) {
    if (lv < 1) {
      const A = P(x, y, z + cs), B = P(x + cs, y, z + cs), Cc = P(x + cs, y + cs, z + cs), D = P(x, y + cs, z + cs), E = P(x + cs, y, z), F = P(x + cs, y + cs, z), G = P(x, y + cs, z);
      hatch(ctx, [A, B, E, F, G, D], pal['f-l'], pal.hi, 5, 0.75);
      seg(ctx, [A, B, E, F, G, D], 1.25, pal.ln, true); seg(ctx, [D, Cc, B], 1, pal.ln); seg(ctx, [Cc, F], 1, pal.ln);
    }
    if (lv <= 0.004) return;
    const h = cs * lv;
    block(ctx, P, x, y, z, cs, cs, h, VIOLET, null);
    const q = quarter(P, x, y, z + h, cs, cs, th), a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * smooth((lv - 0.55) / 0.45);
    area(ctx, q, pal['o-q']); seg(ctx, [q[1], q[0], q[q.length - 1]], 1, pal.ln);
    ctx.globalAlpha = a0;
    block(ctx, P, x, y, z, cs, cs, h, null, pal.ln, 1.5, 1);
  }
  // La cage de verre, quatre coins de hauteurs libres (A arrière, B droite, C avant, D gauche) : elle se dresse et se replie coin après coin.
  function cageBack(ctx, P, pal, x, y, M, hA) {
    seg(ctx, [P(x, y + M), P(x, y), P(x + M, y)], 0.75, pal.dash, false, 1);
    if (hA > 0.02) seg(ctx, [P(x, y, 0), P(x, y, hA)], 0.75, pal.dash, false, 1);
  }
  function cageFront(ctx, P, pal, x, y, M, [a, b, c, d]) {
    const A = P(x, y, a), B = P(x + M, y, b), Cc = P(x + M, y + M, c), D = P(x, y + M, d), E = P(x + M, y), F = P(x + M, y + M), G = P(x, y + M);
    seg(ctx, [A, B, E, F, G, D], 1.5, pal.ln, true); seg(ctx, [D, Cc, B], 1, pal.ln); seg(ctx, [Cc, F], 1, pal.ln);
    return { D, Cc, B };
  }
  // Devant le cube, les arêtes du verre passent en clair.
  function glassEdges(ctx, P, pal, c, x, y, z, cs, h) {
    ctx.save(); trail(ctx, [P(x, y, z + h), P(x + cs, y, z + h), P(x + cs, y, z), P(x + cs, y + cs, z), P(x, y + cs, z), P(x, y + cs, z + h)], true); ctx.clip();
    seg(ctx, [c.D, c.Cc, c.B], 1, pal.glass); ctx.restore();
  }
  const footprint = (ctx, P, pal, x, y, M) => seg(ctx, [P(x, y), P(x + M, y), P(x + M, y + M), P(x, y + M)], 0.75, pal.dash, true, 1);
  // La PR : une feuille, trois lignes ; ecrit de 0 à 1.
  function sheetInk(ctx, P, pal, x, y, z, w, d, ecrit) {
    for (let i = 0; i < 3; i++) {
      const p = clamp(ecrit * 1.6 - i * 0.25), yy = y + d * (0.27 + i * 0.21);
      if (p > 0) seg(ctx, [P(x + w * 0.14, yy, z), P(x + w * (0.14 + (i === 2 ? 0.32 : 0.62) * p), yy, z)], 1, pal.mots);
    }
  }

  /* ---------- planche d'accueil ---------- */

  let mctx = null;
  const monoW = (s) => {
    if (!mctx) mctx = document.createElement('canvas').getContext('2d');
    mctx.font = '400 15px "Fragment Mono", "Mono Repli", monospace';
    return mctx.measureText(s).width;
  };
  // Largeur d'un libellé de cote (Hanken Grotesk 15 px, chiffres tabulaires).
  const sansW = (s) => {
    if (!mctx) mctx = document.createElement('canvas').getContext('2d');
    mctx.font = '400 15px "Hanken Grotesk", "Hanken Repli", sans-serif';
    return mctx.measureText(s).width;
  };

  // Un rectangle touche-t-il un polygone convexe (séparation des axes) ?
  function hitsConvex(poly, b, m) {
    const R = [[b.x0 - m, b.y0 - m], [b.x1 + m, b.y0 - m], [b.x1 + m, b.y1 + m], [b.x0 - m, b.y1 + m]];
    const axes = [[1, 0], [0, 1]];
    for (let i = 0; i < poly.length; i++) { const a = poly[i], c = poly[(i + 1) % poly.length]; axes.push([a[1] - c[1], c[0] - a[0]]); }
    for (const ax of axes) {
      let p0 = Infinity, p1 = -Infinity, q0 = Infinity, q1 = -Infinity;
      for (const v of poly) { const d = v[0] * ax[0] + v[1] * ax[1]; p0 = Math.min(p0, d); p1 = Math.max(p1, d); }
      for (const v of R) { const d = v[0] * ax[0] + v[1] * ax[1]; q0 = Math.min(q0, d); q1 = Math.max(q1, d); }
      if (p1 < q0 || q1 < p0) return false;
    }
    return true;
  }
  const boxesHit = (a, b, m) => !(a.x1 + m < b.x0 || b.x1 + m < a.x0 || a.y1 + m < b.y0 || b.y1 + m < a.y0);

  const Hero = { jour: null, nuit: null, e: Infinity, raf: 0, cubes: [], th: [0, 0, 0], line: 0, cle: '' };
  const SLAB = { w: 12, d: 8, z: -0.46 }, HM = 2;

  function buildHero() {
    const fixe = q('.passage__fixe'), W = fixe.clientWidth, H = fixe.clientHeight;
    if (!W || !H) return;
    // Reconstruite seulement si la place, la densité ou la largeur des lettres ont changé.
    const cle = [W, H, innerWidth, window.devicePixelRatio, monoW(TXT.noteAgent[1] + TXT.noteKeys[0]), q('.hero__copy').offsetTop, q('.lead').offsetHeight].join();
    if (cle === Hero.cle) return;
    Hero.cle = cle;
    const side = matchMedia('(min-width: 1024px)').matches, framed = innerWidth > 760;
    const cs0 = getComputedStyle(fixe), pose = parseFloat(cs0.marginTop);
    const text = q('.hero__text'), max = parseFloat(getComputedStyle(text).maxWidth) || 1312;
    const gutter = parseFloat(getComputedStyle(text).paddingLeft), lead = q('.lead');
    q('.hero').style.setProperty('--texte', side ? Math.round(lead.offsetTop + lead.offsetHeight - 0.3 * parseFloat(getComputedStyle(q('#crepuscule'), '::after').height)) + 'px' : '0px');
    const fx = framed ? Math.floor(Math.max(gutter / 2, (W - max) / 2)) : 0;
    const X1 = framed ? W - fx - 26 : W - 14, X0 = framed ? fx + 26 : 14;
    const Z0 = SLAB.z, w = SLAB.w, d = SLAB.d;
    // Le texte, dans le repère de la dalle au repos : elle grandit jusqu'à lui sans le toucher.
    const rects = [];
    if (side) for (const el of [q('.hero h1'), q('.lead'), q('.hero__actions .btn')]) {
      let x = 0, y = 0, n = el; while (n && n !== text) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      rects.push({ x0: x + text.offsetLeft, y0: y - pose, x1: x + text.offsetLeft + (el.tagName === 'H1' ? Math.max(...[...el.children].map((c) => { const r = document.createRange(); r.selectNodeContents(c); return r.getBoundingClientRect().width; })) : el.offsetWidth), y1: y - pose + el.offsetHeight });
    }
    let P, s, k;
    for (k = 90; k >= 12; k -= 2) {
      s = k / C;
      const wide = (w + d) * k, top = 1.55 * s, tall = top + (w + d) / 2 * s - Z0 * s;
      if (wide > X1 - X0 || tall > H - (side ? 24 : 8)) continue;
      const ox = Math.round(side ? X1 - w * k : (W - wide) / 2 + d * k) + 0.5, oy = Math.round((H - tall) / 2 + top);
      P = (x, y, z = 0) => [ox + (x - y) * k, oy + ((x + y) * 0.5 - z) * s];
      const slab = [P(0, 0), P(w, 0), P(w, 0, Z0), P(w, d, Z0), P(0, d, Z0), P(0, d)];
      const glass = [P(1.5, 1.2, HM), P(3.5, 1.2, HM), P(3.5, 1.2), P(3.5, 3.2), P(1.5, 3.2), P(1.5, 3.2, HM)];
      if (rects.some((r) => hitsConvex(slab, r, 22) || hitsConvex(glass, r, 26))) continue;
      break;
    }
    const col = (x, y) => y + Math.round((x - y) * k) / k, sz = (v) => Math.round(v * k) / k;
    const M = sz(HM);
    Hero.cubes = [];

    const build = (nuit) => {
      const S = new Rec(), sil = [];
      const hex = (x, y, z, ww, dd, h) => [P(x, y, z + h), P(x + ww, y, z + h), P(x + ww, y, z), P(x + ww, y + dd, z), P(x, y + dd, z), P(x, y + dd, z + h)];
      // La dalle est là dès la première image.
      S.fix = true;
      const A = P(0, 0), B = P(w, 0), Cc = P(w, d), D = P(0, d), E = P(w, 0, Z0), F = P(w, d, Z0), G = P(0, d, Z0);
      S.face([A, B, Cc, D], 'f-t'); S.face([D, Cc, F, G], 'hatch-l'); S.face([Cc, B, E, F], 'hatch-r');
      S.fix = false; S.at(0);
      for (let i = 1; i < w; i++) S.line(P(i, 0), P(i, d), 'ln ln-g', 420).wait(14);
      for (let j = 1; j < d; j++) S.line(P(0, j), P(w, j), 'ln ln-g', 420).wait(14);
      S.fix = true;
      S.path([A, B, E, F, G, D], true, 'ln ln-o'); S.path([D, Cc, B], false, 'ln ln-i'); S.line(Cc, F, 'ln ln-i');
      S.fix = false;
      sil.push([A, B, E, F, G, D]); S.sols.push([A, B, Cc, D]);

      // Machine au travail : verre, cube violet. Machine close : la même, fermée.
      let cs = Math.round(1.08 * k); if ((Math.round(M * k) - cs) % 2) cs -= 1; cs /= k;
      const co = (M - cs) / 2;
      const verre = (x, y, i) => {
        S.face([P(x, y), P(x + M, y), P(x + M, y + M), P(x, y + M)], 'f-p');
        S.path([P(x + co - 0.14, y + co - 0.14), P(x + co + cs + 0.14, y + co - 0.14), P(x + co + cs + 0.14, y + co + cs + 0.14), P(x + co - 0.14, y + co + cs + 0.14)], true, 'ln ln-f', 200);
        S.call((ctx, pal, a) => { ctx.globalAlpha = a; cageBack(ctx, P, pal, x, y, M, M); ctx.globalAlpha = 1; });
        S.face(hex(x, y, 0, M, M, M), 'glass');
        S.path(hex(x, y, 0, M, M, M), true, 'ln ln-o', 460);
        S.path([P(x, y + M, M), P(x + M, y + M, M), P(x + M, y, M)], false, 'ln ln-i', 260); S.line(P(x + M, y + M, M), P(x + M, y + M), 'ln ln-i', 200);
        S.call((ctx, pal, a) => {
          if (a <= 0) return;
          ctx.globalAlpha = a;
          agentCube(ctx, P, pal, x + co, y + co, 0.22, cs, 1, Hero.th[i]);
          glassEdges(ctx, P, pal, { D: P(x, y + M, M), Cc: P(x + M, y + M, M), B: P(x + M, y, M) }, x + co, y + co, 0.22, cs, cs);
          ctx.globalAlpha = 1;
        });
        if (nuit) Hero.cubes[i] = P(x + co + cs / 2, y + co + cs / 2, 0.22 + cs / 2)[1];
      };
      const machine = (x, y, i) => {
        x = col(x, y); sil.push(hex(x, y, 0, M, M, M));
        if (nuit || i === 0) { verre(x, y, i); return; }
        box(S, P, x, y, 0, M, M, M, { dur: 460 }); machineDetails(S, P, x, y, 0, M, M, M, s);
      };
      S.at(160); machine(1.5, 1.2, 0);
      S.at(330); machine(5, 1.2, 1);

      // Le coffre et sa clé, au fond à droite.
      S.at(480);
      const vy = 1.3, vx = col(9.1, vy), vw = sz(1.7), vh = 1.3;
      sil.push(hex(vx, vy, 0, vw, vw, vh)); box(S, P, vx, vy, 0, vw, vw, vh, { dur: 420 });
      vaultDoor(S, P, vx, vy, vw, vw, vh, s); S.sols.push([P(vx, vy, vh), P(vx + vw, vy, vh), P(vx + vw, vy + vw, vh), P(vx, vy + vw, vh)]);
      key(S, P, vx + 0.44, vy + 0.86, vh, 0.8);
      // Les clés prêtées : un chemin en tirets, du coffre à la machine de verre, par l'allée.
      if (s >= 26) {
        const ay = 3.82, kxs = vx + vw * 0.5, gxe = 1.5 + M * 0.62;
        S.path([P(kxs, vy + vw + 0.14), P(kxs, ay), P(gxe, ay), P(gxe, 1.2 + M + 0.2)], false, 'ln ln-h', 700);
        const tip = P(gxe, 1.2 + M + 0.14), bk = P(gxe, 1.2 + M + 0.42), ang = Math.atan2(tip[1] - bk[1], tip[0] - bk[0]);
        S.wait(500);
        S.path([[tip[0] - Math.cos(ang + 0.45) * 7, tip[1] - Math.sin(ang + 0.45) * 7], tip, [tip[0] - Math.cos(ang - 0.45) * 7, tip[1] - Math.sin(ang - 0.45) * 7]], false, 'ln ln-d', 80);
      }

      // Devant : deux machines effacées, leur PR posée devant, une machine close.
      S.at(560);
      const pr = (x, y) => {
        S.path([P(x, y), P(x + M, y), P(x + M, y + M), P(x, y + M)], true, 'ln ln-h', 360);
        const px = col(x + 0.1, 6.6), pw = sz(1.8), pd = sz(0.95);
        S.wait(90);
        S.call((ctx, pal, a) => {
          if (a <= 0) return;
          ctx.globalAlpha = a; block(ctx, P, px, 6.6, 0, pw, pd, 0.05, pal.papier, pal.bord, 1.25, 0.75);
          sheetInk(ctx, P, pal, px, 6.6, 0.05, pw, pd, a); ctx.globalAlpha = 1;
        });
        S.wait(90);
      };
      pr(col(1.5, 4.45), 4.45); pr(col(5, 4.45), 4.45);
      S.at(700); machine(8.5, 4.45, 2);

      // Trois notes à la plume. Chacune essaie ses places et prend la première qui tient hors du dessin et du texte.
      if (s >= 18) {
        S.at(1050);
        const LH = 19, placed = [];
        const lim0 = framed ? fx + 20 : 8, lim1 = framed ? W - fx - 18 : W - 8;
        const blockOf = (lines, anchor, x, y) => {
          const tw = Math.max(...lines.map(monoW)), x0 = anchor === 'right' ? x - tw : x;
          return { lines, anchor, x, y, w: tw, b: { x0, y0: y - 12, x1: x0 + tw, y1: y + LH * (lines.length - 1) + 4 } };
        };
        const startOf = (nb, sd) => {
          const b = nb.b, my = (b.y0 + b.y1) / 2, ins = Math.min(22, nb.w / 3);
          if (sd === 'right') return [b.x1 + 9, my];
          if (sd === 'left') return [b.x0 - 9, my];
          const x = nb.anchor === 'right' ? b.x1 - ins : b.x0 + ins;
          return sd === 'top' ? [x, b.y0 - 7] : [x, b.y1 + 7];
        };
        const fits = (nb, from, tip) => {
          const b = nb.b;
          if (b.x0 < lim0 || b.x1 > lim1 || b.y0 < 2 || b.y1 > H - 2) return false;
          if (rects.some((r) => boxesHit(b, r, 14)) || sil.some((pl) => hitsConvex(pl, b, 8)) || placed.some((o) => boxesHit(b, o.b, 14))) return false;
          const L = Math.hypot(tip[0] - from[0], tip[1] - from[1]);
          return L >= 24 && L <= 190;
        };
        const gx = col(1.5, 1.2), top = P(gx, 1.2 + M * 0.5, M);
        const cube = P(gx + co, 1.2 + co + cs, 0.22 + cs * 0.55);
        const px = col(1.6, 6.6), pe = P(px + 0.55, 6.6 + sz(0.95), 0.05), kp = P(vx + 0.44, vy + 0.86, vh), pw0 = P(px, 6.6 + sz(0.95) * 0.7, 0.05), pm = P(px, 6.6 + sz(0.95) * 0.4, 0.05), pw1 = [pm[0] - 3, pm[1] - 5];
        const cm = P(gx + co + cs * 0.3, 1.2 + co + cs * 0.5, 0.22 + cs), ct = [cm[0], cm[1] - 5], cq = P(gx + co + cs, 1.2 + co, 0.22 + cs), cr = [cq[0] + 6, cq[1] - 3], pg = [pw0[0] - 5, pw0[1]];
        const u = Math.min(s, 40); // la distance des notes ne grandit pas avec la dalle
        const notes = [
          { text: TXT.noteAgent, ref: [top[0] - 4, top[1] - 5], tip: [cube[0] - 5, cube[1]], tries: [['right', -1.1, -0.7, 'right', 0.2], ['right', -0.7, -1.2, 'right', 0.22], ['right', -1.5, -0.1, 'right', 0.16], ['left', 4.7, -0.1, 'left', -0.2, cr], ['left', 5.6, -0.1, 'left', -0.2, cr], ['left', -0.9, -2.7, 'bottom', -0.14, ct]] },
          { text: TXT.notePr, tip: side ? [pw0[0] - 5, pw0[1]] : [pe[0] - 4.3, pe[1] + 2.6], tries: [['right', -3.0, -1.15, 'right', -0.2], ['right', -3.0, -0.5, 'right', -0.16], ['right', -2.8, -1.95, 'right', -0.2, pg], ['right', -2.8, -2.3, 'right', -0.2, pg], ['left', -2.1, -2.5, 'bottom', 0.2, pw1], ['left', -2.3, -3.1, 'bottom', 0.2, pw1], ['right', -1.0, 1.0, 'right', -0.2], ['right', -1.6, 1.4, 'right', -0.2], ['left', -1.4, 2.2, 'top', 0.2], ['left', -1.0, 3.2, 'top', 0.16]] },
          { text: TXT.noteKeys, tip: [kp[0] + 0.1 * s, kp[1] - 0.17 * s - 5], tries: [['left', 0.7, -2.6, 'bottom', -0.18], ['left', 0.25, -3, 'bottom', -0.16], ['right', -0.25, -3, 'bottom', 0.16], ['right', 1.5, -3, 'bottom', 0.16]] },
        ];
        notes.forEach((nt, i) => {
          for (const [anchor, ux, uy, sd, bend, tip = nt.tip] of nt.tries) {
            const ref = nt.ref || tip, nb = blockOf(nt.text, anchor, Math.round(ref[0] + ux * u), Math.round(ref[1] + uy * u)), from = startOf(nb, sd);
            if (!fits(nb, from, tip)) continue;
            placed.push(nb);
            S.at(1000 + i * 160);
            nt.text.forEach((ln, j) => S.text(nb.x, nb.y + j * LH, ln, anchor));
            S.ink(inkArrow(from, tip, bend, 7 + i * 13, 1.6, 0.9), 480);
            break;
          }
        });
      }
      S.box = placedBox(S, sil);
      return S;
    };
    const jour = build(false), nuit = build(true);
    // Les deux canevas couvrent la même emprise : la dalle et ses notes, pas tout l'écran.
    const b = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(jour.box[i], nuit.box[i]));
    const x = Math.max(0, Math.floor(b[0] - 6)), y = Math.floor(b[1] - 6), cw = Math.min(W, Math.ceil(b[2] + 6)) - x, ch = Math.ceil(b[3] + 6) - y;
    Hero.jour = { ctx: fitCanvas(q('#plan-jour'), cw, ch, x, y), rec: jour, pal: JOUR };
    Hero.nuit = { ctx: fitCanvas(q('#plan-nuitee'), cw, ch, x, y), rec: nuit, pal: NUIT };
    Hero.geo = { pose, tenue: parseFloat(cs0.top) };
    paintHero(Hero.e);
  }
  function placedBox(S, sil) {
    const b = [1e9, 1e9, -1e9, -1e9], put = (x, y) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); };
    sil.flat().forEach((p) => put(p[0], p[1]));
    for (const o of S.it) if (o.k === 't') { const w = monoW(o.str), x0 = o.anchor === 'right' ? o.x - w : o.x; put(x0 - 2, o.y - 14); put(x0 + w + 2, o.y + 6); }
    return b;
  }
  function paintHero(e, only) {
    for (const l of only ? [only] : [Hero.jour, Hero.nuit]) if (l) { wipe(l.ctx); paintRec(l.ctx, l.rec, l.pal, e); }
  }
  // Ouverture au traceur : la dalle est déjà posée, les machines se dessinent dessus en 1,8 s.
  const INTRO = 1800;
  function playHero() {
    // Le tracé part quand les images s'enchaînent (le tout premier affichage peut retenir l'écran), 0,5 s d’attente au plus ;
    // une image en retard le ralentit, elle ne le fait pas sauter.
    let last = 0, calm = 0, wait = 0;
    const step = (now) => {
      const dt = last ? now - last : 0; last = now;
      if (calm < 2 && wait < 500) { wait += dt; calm = dt && dt < 40 ? calm + 1 : 0; requestAnimationFrame(step); return; }
      Hero.e += Math.min(34, dt);
      if (Hero.e >= INTRO) Hero.e = Infinity;
      paintHero(Hero.e);
      if (Hero.e !== Infinity) requestAnimationFrame(step); else repos();
    };
    requestAnimationFrame(step);
  }
  // La carte graphique met 200 à 300 ms à apprendre le survol d'un bouton. Elle le répète au repos, sur un double caché derrière
  // le bouton du héros : le premier clic part sans accroc.
  const repos = () => {
    if (RM.matches || !matchMedia('(hover: hover)').matches) return;
    setTimeout(() => {
      const b = q('.hero__actions .btn'), d = b.cloneNode(true);
      d.inert = true; d.setAttribute('aria-hidden', 'true');
      d.style.cssText = 'position:absolute;z-index:-1;left:0;top:0';
      b.after(d);
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-hover')));
      setTimeout(() => d.remove(), 900);
    }, 200);
  };
  // Quand la nuit atteint une machine, son agent se met au travail : le quart tourne d'un cran (et revient au jour).
  function wakeHero() {
    const on = [false, false, false], from = [0, 0, 0], t0 = [0, 0, 0];
    let raf = 0;
    const T = 620, Q = Math.PI / 2;
    const step = (now) => {
      raf = 0; let busy = false;
      for (let i = 0; i < 3; i++) {
        const p = clamp((now - t0[i]) / T), to = on[i] ? Q : 0;
        Hero.th[i] = from[i] + (to - from[i]) * trait(p);
        if (p < 1) busy = true;
      }
      if (Hero.nuit) paintHero(Hero.e, Hero.nuit);
      if (busy) raf = requestAnimationFrame(step);
    };
    return (sy) => {
      if (!Hero.geo || RM.matches) return;
      const line = Hero.line - sy - Math.max(Hero.geo.tenue, Hero.geo.pose + Hero.top - sy);
      Hero.cubes.forEach((cy, i) => {
        const v = line < cy - 6;
        if (v === on[i]) return;
        on[i] = v; from[i] = Hero.th[i]; t0[i] = performance.now();
        if (!raf) raf = requestAnimationFrame(step);
      });
    };
  }

  /* ---------- l'encre qui convient à une teinte de la page ---------- */

  // Entre le jour et la nuit, la page passe par tous les gris. Un texte posé dessus prend l'encre la plus douce qui tient
  // 4,6:1 : du gris du texte courant à l'encre pleine, puis jusqu'au noir (ou au blanc) à l'approche de la ligne où les deux
  // encres se valent (4,58:1 des deux côtés). p : part de nuit, de 0 (papier) à 1 (nuit).
  const Encre = {
    stops: [], ligne: 0.5,
    tons: { jour: [[85, 87, 79], [26, 27, 25], [0, 0, 0]], nuit: [[180, 182, 174], [236, 235, 228], [255, 255, 255]] },
    lum: (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); },
    fond(p) {
      const S = this.stops, n = S.length - 1, i = Math.min(n - 1, Math.floor(clamp(p) * n)), f = clamp(p) * n - i;
      return S[i].map((v, j) => v + (S[i + 1][j] - v) * f);
    },
    init() {
      this.stops = [...getComputedStyle(HTML).getPropertyValue('--fondu').matchAll(/#([\da-f]{6})/gi)].map((m) => [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)));
      let a = 0, b = 1;
      for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (this.lum(this.fond(m)) > 0.1791) a = m; else b = m; }
      this.ligne = a;
    },
    // Rend [texte courant, texte fort].
    pour(nuit, p) {
      const T = nuit ? this.tons.nuit : this.tons.jour, b = this.lum(this.fond(p)) + 0.05, ton = (i) => { const k = Math.min(1, i >> 4), f = i / 16 - k; return T[k].map((v, j) => Math.round(v + (T[k + 1][j] - v) * f)); };
      let i = 0;
      for (; i < 32; i++) { const l = this.lum(ton(i)) + 0.05; if ((nuit ? l / b : b / l) >= 4.6) break; }
      return [i, Math.max(16, i)].map((n) => 'rgb(' + ton(n) + ')');
    },
    mettre(el, nuit, p) {
      const [doux, fort] = this.pour(nuit, p), k = doux + fort;
      if (el.dataset.encre === k) return;
      el.dataset.encre = k; el.style.setProperty('--c-text-2', doux); el.style.setProperty('--c-text', fort);
    },
    oter(el) { if (el.dataset.encre) { delete el.dataset.encre; el.style.removeProperty('--c-text-2'); el.style.removeProperty('--c-text'); } },
  };

  /* ---------- la machine en coupe ---------- */

  /* Une seule machine, toit et cloisons avant retirés, dans la nuit : les deux parois du fond, les tranches hachurées, et dedans
     l'agent, le diff qu'il écrit (celui de la pagination, dans TASKS), le dépôt et la clé. Dessin immobile.
     Au bureau, le titre et les quatre légendes occupent les coins ; la machine grandit jusqu'à eux sans les toucher, et chaque
     légende est reliée à son objet par un trait d'équerre. Sous 1 024 px, le dessin porte des numéros, la liste est dessous. */
  const Coupe = { cle: '' };
  const CP = { w: 6.2, d: 6.8, h: 1.8, bas: 0.5, t: 0.24, z: -0.3 };
  const hautCoupe = (s) => (CP.w + CP.d) / 2 * s + (CP.h - CP.z) * s;
  // Empilé : au téléphone, le dessin déborde dans les marges de la page. Rend sa largeur, son échelle et sa hauteur.
  function tailleCoupe(W) {
    const fen = HTML.clientWidth, large = fen > 760 ? W : fen - 20; // la largeur de la page, pas innerWidth : après une rotation, Android l'élargit au dessin d'avant
    const k = Math.floor(Math.min((large - 2) / (CP.w + CP.d), Math.max(260, innerHeight - 200) * C / hautCoupe(1))); // entière dans la fenêtre, titre compris
    return [large, k, Math.ceil(hautCoupe(k / C)) + 16];
  }
  function drawCoupe() {
    const box0 = q('#coupe'), cv = q('#plan-coupe'), notes = q('#coupe-notes'), h2 = q('#machine-titre');
    const lis = Object.fromEntries([...notes.children].map((li) => [li.dataset.k, li]));
    const empile = matchMedia('(max-width: 1023px)').matches, W = box0.clientWidth;
    if (!W) return;
    const cle = [W, empile ? 0 : box0.clientHeight, window.devicePixelRatio, monoW('1'), h2.offsetWidth, notes.offsetHeight].join();
    if (cle === Coupe.cle) return;
    Coupe.cle = cle;
    const { w, d, h, bas, t, z: Z0 } = CP;
    const o0 = box0.getBoundingClientRect();
    const boite = (el, m) => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return { x0: b.left - o0.left, y0: b.top - o0.top, x1: b.right - o0.left, y1: b.bottom - o0.top, m }; };
    const rects = empile ? [] : [boite(h2, 26), ...Object.values(lis).map((li) => boite(q('.coupe__txt', li), 26))];
    // La plus grande machine qui tient entre les textes, au plus près du milieu.
    let P, k, s, H = box0.clientHeight, large = W;
    const vise = (kk, ox, oy) => { k = kk; s = k / C; P = (x, y, z = 0) => [ox + (x - y) * k, oy + ((x + y) * 0.5 - z) * s]; };
    if (empile) {
      [large, k, H] = tailleCoupe(W); s = k / C;
      vise(k, Math.round((W - (w + d) * k) / 2 + d * k) + 0.5, Math.round(h * s) + 2);
    } else {
      trouve: for (let kk = 170; kk >= 30; kk -= 1) {
        const ss = kk / C, L = (w + d) * kk, T = hautCoupe(ss);
        if (L > W || T > H) continue;
        for (let i = 0; i <= 24; i++) for (const sg of i ? [1, -1] : [1]) {
          const x0 = (W - L) / 2 + sg * i * 8;
          if (x0 < 0 || x0 + L > W) continue;
          for (let y0 = H - T; y0 >= 0; y0 -= 8) {
            vise(kk, Math.round(x0 + d * kk) + 0.5, Math.round(y0 + h * ss));
            const sil = [P(0, 0, h), P(w, 0, h), P(w, 0, Z0), P(w, d, Z0), P(0, d, Z0), P(0, d, h)];
            if (!rects.some((r) => hitsConvex(sil, r, r.m))) break trouve;
          }
        }
      }
    }
    const S = new Rec(); S.fix = true;
    const quad = (a, b, c, e, cls) => S.face([a, b, c, e], cls);

    // Le fond de la machine : son épaisseur, son plancher quadrillé.
    quad(P(0, d, 0), P(w, d, 0), P(w, d, Z0), P(0, d, Z0), 'f-l'); quad(P(w, d, 0), P(w, 0, 0), P(w, 0, Z0), P(w, d, Z0), 'f-r');
    quad(P(t, t), P(w - t, t), P(w - t, d - t), P(t, d - t), 'sol');
    for (let x = 1; x < w - t; x++) S.line(P(x, t), P(x, d - t), 'ln ln-c');
    for (let y = 1; y < d - t; y++) S.line(P(t, y), P(w - t, y), 'ln ln-c');
    // Les deux parois du fond, à pleine hauteur ; tranches hachurées.
    quad(P(t, t, h), P(t, d, h), P(t, d, 0), P(t, t, 0), 'mur-g'); quad(P(t, t, h), P(w, t, h), P(w, t, 0), P(t, t, 0), 'mur-d');
    const L6 = [P(0, 0, h), P(w, 0, h), P(w, t, h), P(t, t, h), P(t, d, h), P(0, d, h)];
    S.face(L6, 'hatch-s'); quad(P(0, d, h), P(t, d, h), P(t, d, bas), P(0, d, bas), 'hatch-s'); quad(P(w, t, h), P(w, 0, h), P(w, 0, bas), P(w, t, bas), 'hatch-s');
    S.path([P(t, d - t, 0), P(t, t, 0), P(w - t, t, 0)], false, 'ln ln-i'); S.line(P(t, t, 0), P(t, t, h), 'ln ln-i');

    // Contenu : le diff au mur, le dépôt et la clé au sol, l'agent.
    contenuCoupe(S, P, s);

    // Les deux cloisons avant, coupées bas.
    quad(P(0, d, bas), P(w, d, bas), P(w, d, Z0), P(0, d, Z0), 'f-l'); quad(P(w, d, bas), P(w, 0, bas), P(w, 0, Z0), P(w, d, Z0), 'f-r');
    S.face([P(w - t, t, bas), P(w, t, bas), P(w, d, bas), P(t, d, bas), P(t, d - t, bas), P(w - t, d - t, bas)], 'hatch-s');
    S.path([P(0, d, bas), P(t, d, bas), P(t, d - t, bas), P(w - t, d - t, bas), P(w - t, t, bas), P(w, t, bas), P(w, 0, bas)], false, 'ln ln-i');
    S.path([P(t, d, bas), P(w, d, bas), P(w, t, bas)], false, 'ln ln-i'); S.line(P(w, d, bas), P(w, d, Z0), 'ln ln-i');
    S.path([P(t, d, bas), P(t, d, h), P(t, t, h), P(w, t, h), P(w, t, bas)], false, 'ln ln-i'); S.line(P(0, d, h), P(t, d, h), 'ln ln-i'); S.line(P(w, 0, h), P(w, t, h), 'ln ln-i');
    S.path([P(0, 0, h), P(w, 0, h), P(w, 0, Z0), P(w, d, Z0), P(0, d, Z0), P(0, d, h)], true, 'ln ln-o');
    machineDetails(S, P, 0, 0, Z0, w, d, bas - Z0, s, true);

    // Traits d'attache : à l'horizontale depuis le titre de la légende, puis d'équerre jusqu'à l'objet.
    const bout = { agent: P(3.4, 1.05, 1.92), repo: P(1.35, 5.9, 0.1), keys: P(5.3, 4.05, 0.1), box: P(w, d - 2.35, Z0) };
    // Le trait du dépôt part de l'arête de sa plaque, toujours à droite de la légende.
    if (!empile) {
      const X = Math.max(bout.repo[0], boite(q('strong', lis.repo), 0).x1 + 54); bout.repo = P(Math.min(3.2, (X - P(0, 0)[0]) / k + 5.9), 5.9, 0.1);
      // Celui de l'agent, à gauche de la sienne.
      const xa = boite(q('strong', lis.agent), 0).x0 - 46; if (bout.agent[0] > xa) bout.agent = P(Math.max(2.6, 3.4 - (bout.agent[0] - xa) / k), 1.05, 1.92);
      // Celui de la machine reste sous le trait des clés.
      const yc = boite(q('strong', lis.keys), 0).y0 + 34; for (let v = d - 2.35; v < d - 0.5 && (bout.box[1] < yc || Math.abs(bout.box[0] - bout.keys[0]) < 22); v += 0.1) bout.box = P(w, v, Z0);
    }
    const point = (x, y) => S.call((ctx, pal) => { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fillStyle = pal.ln; ctx.fill(); });
    if (!empile) for (const [nom, li] of Object.entries(lis)) {
      const r = q('strong', li).getBoundingClientRect(), y = Math.round(r.top - o0.top + r.height / 2) + 0.5, a = bout[nom], x = Math.round(a[0]) + 0.5;
      const x1 = r.left - o0.left > x ? r.left - o0.left - 14 : r.right - o0.left + 14;
      S.path([[x1, y], [x, y], [x, a[1]]], false, 'ln ln-a');
      point(x, a[1]);
    } else {
      // Les mêmes traits, tout droits, jusqu'à un numéro posé hors de la machine : au-dessus pour l'agent, dessous pour le reste.
      bout.box = P(w, 2, Z0);
      [...notes.children].forEach((li, i) => {
        const a = bout[li.dataset.k], x = Math.round(a[0]) + 0.5, e = i ? P(w, d, Z0) : P(0, 0, h), y = e[1] + (i ? -1 : 1) * Math.abs(x - e[0]) * 0.5 / C + (i ? 14 : -14);
        S.line([x, y], [x, a[1]], 'ln ln-a'); point(x, a[1]); S.text(x, y + (i ? 14 : -5), String(i + 1), 'center');
      });
    }
    const clair = matchMedia('(forced-colors: active) and (prefers-color-scheme: light)').matches;
    paintRec(fitCanvas(cv, large, H, Math.round((W - large) / 2)), S, clair ? JOUR : NUIT, Infinity);
    if (Page.measure) Page.measure();
  }

  // Un texte à plat sur un plan de la machine : (a, b) les deux directions du plan à l'écran, pour une unité.
  function surPlan(ctx, o, a, b, s, fn) {
    ctx.save(); ctx.transform(a[0] / s, a[1] / s, b[0] / s, b[1] / s, o[0], o[1]); fn(ctx); ctx.restore();
  }
  function contenuCoupe(S, P, s) {
    const { t } = CP, vec = (a, b) => [b[0] - a[0], b[1] - a[1]], O = P(0, 0), X = vec(O, P(1, 0)), Y = vec(O, P(0, 1)), Z = vec(O, P(0, 0, 1));
    const police = (ctx, px) => { ctx.font = `400 ${r2(px)}px "Fragment Mono", "Mono Repli", monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; };
    // Au mur : le diff de la pagination, celui de « Ce matin ».
    const L = TASKS[1].diff, r = 0.215, zh = 1.6, zb = zh - r * (L.length + 0.7), y1 = 5.95, y0 = 1.6, at = (y, z) => P(t, y, z), hautL = (i) => zh - r * (i + 0.35);
    S.face([at(y1, zh), at(y0, zh), at(y0, zb), at(y1, zb)], 'f-p');
    L.forEach((l, i) => { if (l[0] !== ' ') S.face([at(y1, hautL(i)), at(y0, hautL(i)), at(y0, hautL(i + 1)), at(y1, hautL(i + 1))], l[0] === '+' ? 'd-plus' : 'd-moins'); });
    S.path([at(y1, zh), at(y0, zh), at(y0, zb), at(y1, zb)], true, 'ln ln-i');
    if (s >= 72) S.call((ctx, pal) => surPlan(ctx, at(y1, zh), [-Y[0], -Y[1]], [-Z[0], -Z[1]], s, () => {
      police(ctx, r * s * 0.68);
      L.forEach((l, i) => { ctx.fillStyle = l[0] === '+' ? pal.lab : pal.code; ctx.fillText(l.replace('-', '−'), 0.16 * s, r * s * (i + 0.88)); });
    }));
    else L.forEach((l, i) => { const a = 0.35 + (l.length - l.slice(1).trimStart().length) * 0.09; S.line(at(y1 - a, hautL(i + 0.5)), at(y1 - a - l.trim().length * 0.075, hautL(i + 0.5)), l[0] === '+' ? 'ln ln-i' : 'ln ln-a'); });

    // Au sol : le dépôt. main d'un bord à l'autre, la branche de l'agent à côté, et la PR qui demande à la rejoindre.
    const h = 0.1, x0 = 0.85, v0 = 3.7, u = (x, y) => P(x0 + x, v0 + y, h);
    box(S, P, x0, v0, 0, 2.6, 2.2, h);
    const ym = 0.72, yb = 1.5, courbe = [];
    for (let i = 0; i <= 20; i++) { const e = i / 20; courbe.push(u(0.6 + e * 0.5, ym + (yb - ym) * e * e * (3 - 2 * e))); }
    S.line(u(0.22, ym), u(2.38, ym), 'ln ln-i'); S.path(courbe.concat([u(2, yb)]), false, 'ln ln-v');
    const pt0 = Math.min(7, 0.075 * s), pa = u(2, yb - 0.16), pb = u(2, ym + 0.2), g = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
    S.line(pa, pb, 'ln ln-h');
    S.path([0.5, 0, -0.5].map((e) => (e ? [pb[0] - Math.cos(g + e) * pt0, pb[1] - Math.sin(g + e) * pt0] : pb)), false, 'ln ln-d');
    const rond = (x, y, mien) => { const c = isoCircle(P, 'z', [x0 + x, v0 + y, h], 0.085, 24); S.face(c, mien ? 'o-dot' : 'sol'); S.path(c, true, mien ? 'ln ln-v' : 'ln ln-i'); };
    [0.32, 0.6, 2.24].forEach((x) => rond(x, ym)); [1.2, 1.6, 2].forEach((x) => rond(x, yb, true));
    if (s >= 72) S.call((ctx, pal) => surPlan(ctx, u(0, 0), X, Y, s, () => {
      police(ctx, 0.16 * s); ctx.fillStyle = pal.lab;
      ctx.fillText('main', 0.24 * s, (ym - 0.27) * s); ctx.fillText('quart/pagination', 0.82 * s, (yb + 0.29) * s);
    }));

    // La clé prêtée.
    box(S, P, 3.9, 4.05, 0, 1.4, 1.4, h);
    key(S, P, 4.25, 4.68, h, 0.76);

    // L'agent.
    const cs = 1.7, x = 2.55, y = 1.05, m = 0.2;
    S.path([P(x - m, y - m), P(x + cs + m, y - m), P(x + cs + m, y + cs + m), P(x - m, y + cs + m)], true, 'ln ln-f');
    S.call((ctx, pal) => agentCube(ctx, P, pal, x, y, 0.22, cs, 1, 0));
  }

  /* ---------- la nuit ---------- */

  const hm = (t) => {
    const h = (22 + Math.floor(t / 60)) % 24, m = Math.floor(t % 60);
    return TXT.time(h, m);
  };
  const hmLog = (t) => {
    const h = (22 + Math.floor(t / 60)) % 24, m = Math.floor(t % 60);
    return TXT.logTime(h, m);
  };

  // La nuit, tâche par tâche : tout le reste (scène, phrases, PR du matin, note du tarif) se calcule d'ici.
  // on : la machine s'allume ; pr : la PR est ouverte ; stop : la machine se met en veille ; reprise : minutes de travail
  // une fois la réponse du visiteur reçue, au matin.
  const TASKS = [
    { name: { fr: 'formulaires', en: 'forms' }, on: 2, pr: 312, n: '#214', files: 6, tests: 58, path: 'src/forms/contact.tsx', diff: [
      '-const [email, setEmail] = useState("")', '+const form = useForm(contactSchema)', '-<form onSubmit={send}>', '+<form onSubmit={form.submit(send)}>', '-  <Field value={email} onChange={setEmail} />', '+  <Field {...form.email} />'] },
    { name: { fr: 'pagination', en: 'pagination' }, on: 3, pr: 168, n: '#213', files: 1, tests: 31, path: 'src/catalog/page.ts', diff: [
      ' export function page(list, p, n) {', '   const i = (p - 1) * n', '-  return list.slice(i, i + n).filter(live)', '+  const all = list.filter(live)', '+  return all.slice(i, i + n)', ' }'] },
    { name: { fr: 'tests du panier', en: 'cart tests' }, on: 4, pr: 455, n: '#215', files: 3, tests: 47, path: 'src/cart/total.ts', diff: [
      ' const net = sum(lines.map((l) => l.net))', '-const vat = lines.map((l) => round(l.net * rate))', '-return net + sum(vat)', '+const vat = round(net * rate)', '+return net + vat'].map((l) => (LANG === 'fr' ? l : l.replace(/\bvat\b/g, 'tax'))) },
    { name: { fr: 'webhooks Stripe', en: 'Stripe webhooks' }, on: 5, stop: 82, reprise: 12, n: '#216', files: 1, tests: 19, path: 'src/payments/webhook.ts', diff: [
      '-const event = JSON.parse(body)', '+const key = process.env.STRIPE_WEBHOOK_SECRET', '+const event = stripe.webhooks.constructEvent(', '+  body, signature, key)', ' await handle(event)'] },
  ];
  const RATE = 10; // centimes de l'heure de machine
  // Minutes facturées d'une tâche à la minute t de la nuit (suite : part faite de la reprise du matin), et la somme due.
  const minutes = (T, t, suite) => clamp(t - T.on, 0, (T.pr != null ? T.pr : T.stop) - T.on) + (T.reprise ? T.reprise * suite : 0);
  const centimes = (t, suite) => Math.round(TASKS.reduce((s, T) => s + minutes(T, t, suite), 0) * RATE / 60);

  const LOG = [
    [0, '', { fr: 'quart › 4 tâches, 4 machines', en: 'quart › 4 tickets, 4 machines' }],
    [2, 1, { fr: 'machine prête, dépôt acme/boutique cloné', en: 'machine ready, cloned acme/storefront' }],
    [3, 2, { fr: 'machine prête, branche quart/pagination', en: 'machine ready, branch quart/pagination' }],
    [4, 3, { fr: 'machine prête, npm ci', en: 'machine ready, npm ci' }],
    [5, 4, { fr: 'machine prête, branche quart/stripe', en: 'machine ready, branch quart/stripe' }],
    [9, 1, { fr: 'claude › 38 fichiers lus dans src/forms', en: 'claude › read src/forms, 38 files' }],
    [12, 2, { fr: 'codex › bug reproduit, page\u00a02 vide', en: 'codex › reproduced the bug: page\u00a02\u00a0empty' }],
    [16, 4, { fr: 'aider › src/payments/webhook.ts lu', en: 'aider › read src/payments/webhook.ts' }],
    [19, 3, { fr: 'vitest › 12 tests passent', en: 'vitest › 12 tests passed' }],
    [25, 2, { fr: 'codex › cause : offset avant le filtre', en: 'codex › cause: offset before filter' }],
    [33, 1, { fr: 'claude › contact.tsx migré', en: 'claude › migrated contact.tsx' }],
    [41, 2, { fr: 'codex › 1 fichier corrigé', en: 'codex › fixed 1\u00a0file' }],
    [48, 3, { fr: 'claude › cart.add.test.ts écrit', en: 'claude › wrote cart.add.test.ts' }],
    [56, 1, { fr: 'claude › devis.tsx migré', en: 'claude › migrated quote.tsx' }],
    [64, 4, { fr: 'aider › STRIPE_WEBHOOK_SECRET introuvable', en: 'aider › STRIPE_WEBHOOK_SECRET not\u00a0found' }],
    [72, 4, { fr: 'aider › aucune valeur dans le coffre', en: 'aider › no value for it in the vault' }],
    [82, 4, { fr: 'quart › tâche en attente, machine\u00a0en\u00a0veille', en: 'quart › waiting on you, machine\u00a0asleep' }, 'k'],
    [96, 2, { fr: 'vitest › 31 tests passent', en: 'vitest › 31 tests passed' }],
    [112, 1, { fr: 'claude › inscription.tsx migré', en: 'claude › migrated signup.tsx' }],
    [128, 3, { fr: 'vitest › 2 tests sur 24 échouent', en: 'vitest › 2 of 24 tests failed' }],
    [141, 3, { fr: 'claude › arrondi de la TVA corrigé', en: 'claude › fixed sales tax rounding' }],
    [152, 2, { fr: 'git › push quart/pagination', en: 'git › push quart/pagination' }],
    [168, 2, { fr: 'quart › PR #213 ouverte, machine\u00a0supprimée', en: 'quart › PR #213 opened, machine\u00a0deleted' }, 'o'],
    [186, 1, { fr: 'claude › adresse.tsx migré', en: 'claude › migrated address.tsx' }],
    [205, 3, { fr: 'vitest › 33 tests passent', en: 'vitest › 33 tests passed' }],
    [227, 1, { fr: 'claude › paiement.tsx migré', en: 'claude › migrated payment.tsx' }],
    [249, 1, { fr: 'claude › retour.tsx migré', en: 'claude › migrated returns.tsx' }],
    [266, 1, { fr: 'tsc › aucune erreur', en: 'tsc › no errors' }],
    [283, 1, { fr: 'vitest › 58 tests passent', en: 'vitest › 58 tests passed' }],
    [300, 1, { fr: 'git › push quart/formulaires', en: 'git › push quart/forms' }],
    [312, 1, { fr: 'quart › PR #214 ouverte, machine\u00a0supprimée', en: 'quart › PR #214 opened, machine\u00a0deleted' }, 'o'],
    [331, 3, { fr: 'claude › cas limite : panier vide', en: 'claude › edge case: empty cart' }],
    [358, 3, { fr: 'claude › cas limite : code promo expiré', en: 'claude › edge case: expired promo\u00a0code' }],
    [386, 3, { fr: 'vitest › 47 tests passent', en: 'vitest › 47 tests passed' }],
    [411, 3, { fr: 'claude › couverture du panier : 91 %', en: 'claude › cart coverage: 91%' }],
    [433, 3, { fr: 'git › push quart/tests-panier', en: 'git › push quart/cart-tests' }],
    [455, 3, { fr: 'quart › PR #215 ouverte, machine\u00a0supprimée', en: 'quart › PR #215 opened, machine\u00a0deleted' }, 'o'],
    [470, '', { fr: 'quart › plus aucune tâche en\u00a0cours', en: 'quart › no tickets in\u00a0progress' }],
    [538, '', { fr: 'quart › résumé envoyé : 3 PR, 1 en attente', en: 'quart › summary sent: 3 PRs, 1 waiting' }, 'k'],
  ];

  const SAY = [
    [0, { fr: 'Vous lancez quatre tâches et quatre machines démarrent.', en: 'You hand off four tickets and four machines start up.' }],
    [42, { fr: 'Quatre agents travaillent, chacun sur sa machine.', en: 'Four agents are working, each on its own machine.' }],
    [82, { fr: 'Il manque une variable pour\u00a0Stripe. La machine se met en veille.', en: 'The Stripe ticket needs an\u00a0env\u00a0var. Its machine goes to sleep.' }],
    [168, { fr: 'La pagination est corrigée. La première PR est prête.', en: 'Pagination is fixed. The\u00a0PR\u00a0is ready for review.' }],
    [312, { fr: 'Les formulaires sont migrés. Deux PR sont prêtes.', en: 'The forms are migrated. Two\u00a0PRs\u00a0are ready for review.' }],
    [455, { fr: 'Les tests du panier sont\u00a0écrits. Trois PR sont prêtes.', en: 'The cart tests are written. Three of four PRs are ready.' }],
    [539.5, { fr: 'Il est 7\u00a0h. Trois PR sont prêtes et une tâche attend votre réponse.', en: 'It’s 7\u00a0AM. Three PRs are ready and one ticket is waiting on you.' }],
    [null, { fr: 'La variable est dans le coffre et la machine\u00a04 sort de veille.', en: 'The env\u00a0var is in the vault. Machine\u00a04 wakes up.' }],
    [null, { fr: 'Les quatre PR sont prêtes.', en: 'Four PRs are ready for review.' }],
  ];

  // Instants où chaque machine écrit dans le journal : à chaque ligne, le quart de son agent tourne d'un cran.
  const ACT = [0, 1, 2, 3].map((i) => LOG.filter((l) => l[1] === i + 1 && !(TASKS[i].pr && l[0] >= TASKS[i].pr) && !(TASKS[i].stop && l[0] >= TASKS[i].stop)).map((l) => l[0]));
  // Le matin, une fois la variable reçue : la machine 4 se rallume, écrit trois fois, ouvre sa PR (minutes de la démo).
  const REPRISE = { plein: 14, act: [15, 25, 35], pr: 48, fin: 74 };
  const MATIN = 531; // 6 h 51 : le journal cède la place à « Ce matin »

  function stateWord(i, t) {
    const T = TASKS[i];
    if (t < T.on) return TXT.off;
    if (T.stop != null && t >= T.stop) return Night.ans ? (Night.a >= REPRISE.pr ? 'PR ' + T.n : TXT.working) : TXT.waiting;
    if (T.pr != null && t >= T.pr) return 'PR ' + T.n;
    return TXT.working;
  }

  const Night = {
    t: 0, target: 0, playing: false, auto: false, last: 0, raf: 0, visible: false, interacted: false,
    u: 0, uv: 0, tv: 0, // u : position du curseur (heure affichée) ; uv, tv : vitesses des deux ressorts
    rewind: null, cache: new Map(),
    ans: false, a: 0,           // réponse du visiteur, et minutes de démo écoulées depuis
    k: null, mix: [1, 1, 1, 1], // tâche suivie, présence de chaque tâche dans la scène
  };

  const MAT = 48, T4 = () => TASKS[3]; // le mât d'une machine, en px : deux lignes de texte
  function buildNight(host) {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    const M0 = 2.2, gapU = 3.6, flag = matchMedia('(min-width: 1024px)').matches, labZ = flag ? M0 : M0 + 1.15;
    const xs0 = [0, 1, 2, 3].map((i) => i * gapU);
    const X1 = xs0[3] + M0 + 0.8, Y1 = M0 + 2.5;
    const pts = [[-0.8, -0.8, 0], [X1, -0.8, 0], [X1, Y1, -0.3], [-0.8, Y1, -0.3], [0, 0, labZ + (flag ? 0 : 0.35)]];
    const pad = W < 460 ? 14 : 26;
    // Au bureau, le nom et l'état de chaque tâche sont accrochés au mât de sa machine : le dessin laisse la place du dernier.
    const large = flag ? Math.max(...[T4().name[LANG], TXT.waiting].map(sansW)) + 34 : 0;
    let pr, serre = 0;
    do pr = projector(pts, W, H, { l: pad, r: pad + serre, t: flag ? pad + MAT : pad - 6, b: pad, ay: 0.5 });
    while (flag && pr.P(xs0[3], 0)[0] + large > W - 6 && (serre += 4) < 160);
    const { P, s, k } = pr;
    // Positions et tailles recalées au pixel : arêtes verticales nettes, fils des repères sur la même colonne que les sommets.
    const xs = xs0.map((x) => Math.round(x * k) / k), M = Math.round(M0 * k) / k;
    let cs = Math.round(1.2 * k); if ((Math.round(M * k) - cs) % 2) cs -= 1; cs /= k;
    const slab = new Rec(); slab.fix = true;
    box(slab, P, -0.8, -0.8, -0.3, X1 + 0.8, Y1 + 0.8, 0.3, { fill: ['f-t', 'hatch-l', 'hatch-r'] });
    for (let i = 1; i < X1 + 0.8; i++) slab.line(P(-0.8 + i, -0.8), P(-0.8 + i, Y1), 'ln ln-g');
    for (let j = 1; j < Y1 + 0.8; j++) slab.line(P(-0.8, -0.8 + j), P(X1, -0.8 + j), 'ln ln-g');
    Night.geo = { P, s, k, xs, M, cs, co: (M - cs) / 2, slab, flag, W, H, lab: flag ? MAT : Math.max(16, 0.62 * s) };
    Night.ctx = fitCanvas(q('#scene'), W, H);
    Aube.mesurer();
    renderNight(true);
  }

  // Une hauteur de coin de la cage ; p de 0 (couchée) à 1 (dressée), chaque coin avec son retard.
  const LAG = 0.2;
  const corner = (p, lag) => { const x = clamp((p - lag) / (1 - LAG)); return trait(x); };
  // L'état d'une machine à l'heure t (et a minutes après la réponse) : une fonction pure, qu'on lise la nuit à l'endroit ou à l'envers.
  function machineAt(i, t, a, ans) {
    const T = TASKS[i], o = { up: clamp((t - T.on + 2) / 12), lv: trait((t - T.on - 2) / 9), th: 0, fold: 0, sheet: 0 };
    for (const tl of ACT[i]) o.th += trait((t - tl) / 8);
    let end = T.pr != null ? t - T.pr : -99;
    if (T.stop != null) {
      o.lv *= 1 - trait((t - T.stop) / 12);
      if (ans) { o.lv = trait((a - 2) / (REPRISE.plein - 2)); for (const tl of REPRISE.act) o.th += trait((a - tl) / 8); end = a - REPRISE.pr; }
    }
    o.th *= Math.PI / 2;
    // Fin de tâche : le cube s'aplatit, glisse devant et devient la PR ; la cage se replie coin après coin.
    o.plat = trait((end + 5) / 7); o.glisse = trait((end + 0.5) / 15); o.ecrit = clamp((end - 9) / 12);
    o.fold = clamp((end - 1) / 15);
    return o;
  }

  // La scène entière, à l'encre de la nuit ou du jour ; pendant l'aube, les deux, fondues sur une bande autour de la ligne
  // (le procédé du crépuscule du hero).
  const BANDE = 88;
  let ombre = null;
  function paintScene(t, a, ans) {
    const { ctx, geo } = Night; if (!ctx) return;
    // La ligne tombe sur un rang de pixels entier : aucune des deux peintures ne laisse de filet à son bord.
    const d = ctx.getTransform().a, l = Math.round((Aube.ligne - Aube.scene) * d) / d, b = Math.round(BANDE / 2 * d) / d;
    wipe(ctx);
    if (Aube.p <= 0 || l - b >= geo.H) { paintTasks(ctx, NUIT, t, a, ans); poserNumeros(ctx); return; }
    if (Aube.p >= 1 || l + b <= 0) { paintTasks(ctx, JOUR, t, a, ans); poserNumeros(ctx); return; }
    if (!ombre) ombre = document.createElement('canvas');
    if (ombre.width !== ctx.canvas.width || ombre.height !== ctx.canvas.height) { ombre.width = ctx.canvas.width; ombre.height = ctx.canvas.height; }
    const bis = ombre.getContext('2d'); wipe(bis);
    [[ctx, NUIT, 1, 0, l + b], [bis, JOUR, 0, l - b, geo.H]].forEach(([c, pal, haut, y0, y1]) => {
      c.save(); c.setTransform(ctx.getTransform()); c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath(); c.rect(0, y0, geo.W, y1 - y0); c.clip();
      paintTasks(c, pal, t, a, ans);
      const g = c.createLinearGradient(0, l - b, 0, l + b);
      for (let i = 0; i <= 8; i++) { const v = smooth(i / 8); g.addColorStop(i / 8, `rgba(0,0,0,${haut ? 1 - v : v})`); }
      c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, y0, geo.W, y1 - y0);
      c.restore();
    });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(ombre, 0, 0); ctx.restore();
    poserNumeros(ctx);
  }
  // Les numéros du téléphone se posent en dernier, à l'encre qui tient à leur hauteur.
  let numeros = [];
  function poserNumeros(ctx) {
    ctx.font = '400 15px "Fragment Mono", "Mono Repli", monospace'; ctx.textAlign = 'center';
    for (const [n, x, y, o] of numeros) {
      const Y = Aube.scene + y - 5, nuit = Aube.etat === 'nuit' || (Aube.etat === 'entre' && Y < Aube.ligne);
      ctx.globalAlpha = o; ctx.fillStyle = Aube.etat === 'entre' ? Encre.pour(nuit, clamp(1 - (Y - Aube.y) / Aube.F))[0] : (nuit ? NUIT : JOUR).lab;
      ctx.fillText(n, x, y);
    }
    ctx.globalAlpha = 1;
  }
  function paintTasks(ctx, pal, t, a, ans) {
    numeros = [];
    const { P, s, xs, M, cs, co, slab, lab, flag } = Night.geo;
    paintRec(ctx, slab, pal, Infinity);
    TASKS.forEach((T, i) => {
      const x = xs[i], y = 0, m = machineAt(i, t, a, ans), mix = Night.mix[i];
      const up = m.up * (1 - m.fold), ghost = smooth(Math.max(1 - m.up, m.fold) * 3 - 1.6);
      // Dressée : le coin arrière d'abord ; repliée : le coin avant d'abord.
      const hs = [0, LAG / 2, LAG, LAG / 2].map((l) => M * corner(m.up, l) * (1 - corner(m.fold, LAG - l)));
      ctx.globalAlpha = 0.22 + 0.78 * mix; const A0 = ctx.globalAlpha;
      if (up > 0.001) area(ctx, [P(x, y), P(x + M, y), P(x + M, y + M), P(x, y + M)], pal['f-p']);
      if (ghost > 0) { ctx.globalAlpha = A0 * ghost; footprint(ctx, P, pal, x, y, M); ctx.globalAlpha = A0; }
      const solidA = 1 - ghost;
      if (solidA > 0) { ctx.globalAlpha = A0 * solidA; cageBack(ctx, P, pal, x, y, M, hs[0]); ctx.globalAlpha = A0; }
      const front = () => { if (solidA <= 0) return null; ctx.globalAlpha = A0 * solidA; const c = cageFront(ctx, P, pal, x, y, M, hs); ctx.globalAlpha = A0; return c; };
      if (m.plat <= 0) {
        const c = front();
        if (m.up > 0.3) {
          const inn = smooth((m.up - 0.3) / 0.5);
          ctx.globalAlpha = A0 * inn;
          agentCube(ctx, P, pal, x + co, y + co, 0.28, cs, m.lv, m.th);
          if (c && m.up >= 1) glassEdges(ctx, P, pal, c, x + co, y + co, 0.28, cs, cs);
          ctx.globalAlpha = A0;
        }
      } else {
        const g = m.glisse, w = cs + (1.95 - cs) * g, d = cs + (1.35 - cs) * g, tx = x + co + (0.125 - co) * g, ty = y + co + (M + 0.4 - co) * g;
        const z = 0.28 * (1 - m.plat), h = cs * (1 - m.plat) + 0.06 * m.plat, tint = smooth((g - 0.25) / 0.6);
        const cols = VIOLET.map((v, j) => mixHex(v, pal.papier[j], tint));
        const inside = g < 0.5;
        if (!inside) front();
        block(ctx, P, tx, ty, z, w, d, h, cols, null);
        if (tint < 1) {
          const qv = quarter(P, tx, ty, z + h, w, d, m.th); ctx.globalAlpha = A0 * (1 - tint);
          area(ctx, qv, pal['o-q']); seg(ctx, [qv[1], qv[0], qv[qv.length - 1]], 1, pal.ln); ctx.globalAlpha = A0;
        }
        block(ctx, P, tx, ty, z, w, d, h, null, pal.bord, 1.5 - 0.5 * g, 1 - 0.25 * g);
        if (m.ecrit > 0) sheetInk(ctx, P, pal, tx, ty, z + h, w, d, m.ecrit);
        if (inside) front();
      }
      // Le repère : son fil est pendu au coin arrière. Au bureau, le nom ne bouge pas : la cage se replie, le fil s'allonge, et les
      // quatre noms gardent leur pas. Le haut du fil est tracé par la page, à l'encre du nom (li::before).
      const v = P(x, y, hs[0]), fx = Math.round(v[0] - 0.5) + 0.5, ly = flag ? P(x, y, M)[1] - 5 : v[1] - lab - (0.8 * s + 6 - lab) * (1 - Math.min(1, hs[0] / 0.6)); // couchée : le numéro reste au-dessus de la dalle
      if (v[1] - 5 > ly) seg(ctx, [[fx, ly], [fx, v[1] - 5]], 1, pal.lead);
      ctx.beginPath(); ctx.arc(fx, v[1], 3, 0, 7); ctx.fillStyle = pal.ln; ctx.fill();
      if (!flag) numeros.push([String(i + 1), fx, ly - 6, A0]);
      ctx.globalAlpha = 1;
    });
  }

  /* ---------- l'aube dans la fenêtre ---------- */

  // De 5 h 52 à 6 h 51, le jour monte du pied à la barre. Tout se calcule de l'heure : on peut la glisser, la rejouer, la
  // rembobiner. La couche claire est déplacée par transformation ; la scène se peint à deux encres ; chaque zone de texte
  // (barre, pied, repères, lignes du journal) prend l'encre qui tient 4,6:1 à sa hauteur, et change de camp sur la ligne.
  const TONS = ['--pale', '--lien', '--piste', '--trait-fort'];
  const Aube = {
    D: 472, p: 0, H: 0, F: 300, y: 1e4, ligne: 1e4, scene: 0, cote: 0, zones: [], mats: [], etat: '',
    part(t) { const x = clamp((t - this.D) / (MATIN - this.D)); return x * x * (3 - 2 * x); },
    mesurer() {
      const app = q('.app'), r = app.getBoundingClientRect(), y = (el) => el.getBoundingClientRect().top - r.top;
      this.H = app.clientHeight; this.F = Math.round(clamp(this.H * 0.4, 260, 420));
      this.el = q('#aube'); this.el.parentNode.style.setProperty('--aube-h', this.F + 'px');
      this.scene = y(q('#plan-nuit')); this.cote = y(q('#cote'));
      this.bouton = y(q('.rule__thumb'));
      this.flag = Night.geo.flag; this.lis = [...q('#legend').children];
      const plein = (el) => ({ el, a: y(el), b: y(el) + el.offsetHeight });
      this.zones = [q('.app__bar'), q('.app__foot'), ...(this.flag ? [] : this.lis)].map(plein);
      const { P, xs, M, lab } = Night.geo;
      this.mats = this.lis.map((li, i) => {
        const v = P(xs[i], 0, M), x = Math.round(v[0] - 0.5) + 1, m = Math.round(v[1] - lab);
        li.style.transform = this.flag ? `translate(${x}px,${m}px)` : '';
        return this.scene + m;
      });
      this.etat = '';
    },
    // Avance l'aube à l'heure t ; rend vrai si les encres sont à revoir.
    regler(t) {
      this.p = Night.ans ? 1 : this.part(t);
      this.y = this.H - (this.H + this.F) * this.p;
      this.ligne = this.y + (1 - Encre.ligne) * this.F;
      const etat = this.p <= 0 ? 'nuit' : this.p >= 1 ? 'jour' : 'entre';
      if (etat === this.etat && etat !== 'entre') return false;
      this.etat = etat;
      setAttr(this.el.closest('.app'), 'jour', etat === 'jour'); // au repos, toute la fenêtre est au jour, fond compris
      this.el.style.transform = `translate3d(0,${etat === 'nuit' ? this.H + 2 : r2(this.y)}px,0)`;
      return true;
    },
    // L'encre d'un élément entre les hauteurs a et b de la fenêtre.
    encre(el, a, b, fond) {
      const nuit = this.etat === 'nuit' || (this.etat === 'entre' && (a + b) / 2 < this.ligne);
      setAttr(el, 'jour', !nuit);
      if (this.etat !== 'entre') { Encre.oter(el); for (const v of TONS) setAttr(el, v, ''); if (fond) el.style.removeProperty('--fen'); return; }
      const part = (y) => clamp(1 - (y - this.y) / this.F);
      const p = Math.round(part(nuit ? b : a) * 40) / 40, [doux, fort] = Encre.pour(nuit, p), loin = nuit ? p > 0.94 : p < 0.06;
      Encre.mettre(el, nuit, p);
      for (const v of TONS) setAttr(el, v, loin ? '' : v === '--lien' ? fort : doux); // en plein fondu, une seule encre
      if (fond) el.style.setProperty('--fen', `rgb(${Encre.fond(part(this.bouton)).map(Math.round)})`); // l'anneau du curseur : le fond exact derrière lui
    },
    teinter() {
      this.zones.forEach((z, i) => this.encre(z.el, z.a, z.b, i === 1));
      if (this.flag) this.lis.forEach((li, i) => this.encre(li, this.mats[i], this.mats[i] + 40));
    },
  };

  const ETATS = { jour: 'est-jour', now: 'is-now', suivi: 'is-suivi', la: 'is-la' };
  function setAttr(el, name, v) {
    const key = el;
    let c = Night.cache.get(key);
    if (!c) { c = {}; Night.cache.set(key, c); }
    if (c[name] === v) return;
    c[name] = v;
    if (name === 'text') el.textContent = v; else if (name in ETATS) el.classList.toggle(ETATS[name], v); else if (name === 'opacity') el.style.opacity = v; else if (name[0] === '-') el.style.setProperty(name, v); else el.setAttribute(name, v);
  }

  let logEls = [], logLH = 34, logH = [], logViewH = 0, sayIdx = -1, lastPaint = '';

  function renderNight(force) {
    const t = Night.t;
    const key = t.toFixed(3) + '|' + Night.a.toFixed(3) + '|' + Night.mix.map((m) => m.toFixed(3));
    const teinte = !!Night.ctx && (Aube.regler(t) || !!force);
    if (Night.ctx && (force || key !== lastPaint)) { lastPaint = key; paintScene(t, Night.a, Night.ans); }
    if (teinte) Aube.teinter();
    if (Night.legend) TASKS.forEach((T, i) => setAttr(Night.legend[i], 'text', stateWord(i, t)));

    // Journal : chaque ligne entre en glissant ; le décalage dépend seulement de l'heure (et de la hauteur réelle des lignes).
    // En haut du volet, les lignes s'effacent l'une après l'autre.
    let shown = 0, now = -1;
    const entre = LOG.map(([h], i) => { const e = trait((t - h) / 2.2); shown += e * (logH[i] || logLH); if (e > 0.5) now = i; return e; });
    if (logEls.length) {
      const y = Math.min(8, logViewH - 10 - shown);
      setAttr(logList, 'style', `transform:translateY(${r2(y)}px)`);
      let haut = y;
      logEls.forEach((el, i) => {
        const h = logH[i] || logLH, vu = haut + h > 0 && entre[i] > 0;
        setAttr(el, 'opacity', vu ? String(r2(entre[i] * (y >= 8 ? 1 : 0.12 + 0.88 * smooth((haut + 6) / Math.min(96, logViewH * 0.24))))) : '0');
        setAttr(el, 'now', i === now); setAttr(el, 'suivi', !!Night.k && LOG[i][1] === Night.k);
        if (teinte && (vu || Aube.etat !== 'entre')) Aube.encre(el, Aube.cote + haut + 8, Aube.cote + haut + h - 8);
        haut += h;
      });
    }

    if (appCount) {
      let work = 0, wait = 0;
      TASKS.forEach((T) => {
        if (t < T.on) return;
        if (T.stop != null && t >= T.stop) { if (!Night.ans) wait++; else if (Night.a < REPRISE.pr) work++; return; }
        if (T.pr != null && t >= T.pr) return;
        work++;
      });
      setAttr(appCount, 'text', t < 2 ? TXT.starting : TXT.count(work) + (wait ? TXT.asleep : ''));
    }

    Matin.show(t >= MATIN);
    let idx = 0;
    for (let i = 0; i < SAY.length; i++) if (SAY[i][0] != null && t >= SAY[i][0]) idx = i;
    if (Night.ans) idx = Night.a >= REPRISE.pr + 4 ? SAY.length - 1 : SAY.length - 2;
    if (idx !== sayIdx) {
      const first = sayIdx === -1;
      sayIdx = idx;
      if (first || RM.matches || !say.animate) say.textContent = SAY[idx][1][LANG];
      else swapSay(SAY[idx][1][LANG]);
      setAttr(q('#aller'), 'la', SAY[idx][0] === 539.5); // empilée, la fenêtre a la question sous l'écran : un lien y mène
    }
  }

  /* ---------- « Ce matin » : les PR de la nuit, un vrai diff, une question ---------- */

  const Matin = {
    on: false, app: null, box: null, list: null, ask: null,
    show(v) {
      if (v === this.on || !this.app) return;
      this.on = v;
      // Fenêtre très basse : la première PR reste repliée, les trois lignes et la question tiennent sans défiler.
      if (v && !Night.ans && matchMedia('(min-width: 1024px) and (max-height: 632px)').matches) { const f = this.list.firstElementChild; if (!q('.pr__corps', f).hidden) this.open(f, false); }
      this.volet(v);
      this.box.inert = !v;
      if (!v && Night.ans) this.reset();
    },
    // Sous 1 024 px, le volet du matin est plus haut que le journal : la fenêtre s'ouvre, la suite de la page glisse avec son bord.
    volet(v) {
      const side = q('#cote'), h = side.offsetHeight;
      HTML.style.overflowAnchor = 'none'; // la scène reste où elle est : le navigateur ne rattrape pas ce qui bouge dessous
      this.app.classList.toggle('is-matin', v);
      const d = side.offsetHeight - h, fin = () => { HTML.style.overflowAnchor = ''; Page.measure(); };
      if (!d || RM.matches || !this.app.animate) { requestAnimationFrame(fin); return; }
      const o = { duration: 460, easing: TRAIT }, fond = `0 ${-d}px 0 var(--night)`;
      if (d > 0) this.app.animate([{ clipPath: `inset(-1px -1px ${d}px)` }, { clipPath: 'inset(-1px)' }], o);
      else q('#nuit').animate([{ boxShadow: fond }, { boxShadow: fond }], o); // refermée, la nuit garde le fond jusqu'à la suite qui remonte
      for (const el of [q('#machine'), q('#tarif')]) el.animate([{ transform: `translateY(${-d}px)` }, { transform: 'none' }], o).onfinish = fin;
    },
    reset() {
      Night.ans = false; Night.a = 0; this.ask.hidden = false;
      const btn = q('#coffre'); btn.textContent = this.label; btn.removeAttribute('aria-disabled');
      const li = q('li[data-k="4"]', this.list); if (li) li.remove();
      const f = this.list.firstElementChild; if (q('.pr__corps', f).hidden) this.open(f, false); drawBill();
    },
    row(i) {
      const T = TASKS[i], id = 'pr' + (i + 1), li = document.createElement('li');
      li.dataset.k = i + 1;
      const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const kind = { '+': 'plus', '-': 'moins', ' ': '' };
      li.innerHTML = `<button class="pr__tete" type="button" aria-expanded="false" aria-controls="${id}"><span class="pr__n">${T.n}</span><span class="pr__nom">${T.name[LANG]}</span><span class="pr__faits">${TXT.facts(T.files, T.tests)}</span><span class="pr__signe" aria-hidden="true"></span></button>`
        + `<div class="pr__corps" id="${id}" hidden><p class="pr__fichier">${T.path}</p><code class="diff" translate="no">${T.diff.map((l) => `<span${kind[l[0]] ? ` class="${kind[l[0]]}"` : ''}>${esc(l[0].replace('-', '−') + ' ' + l.slice(1)).replace(/[\w.]{22,}/g, (w) => w.replace(/\./g, '.<wbr>'))}</span>`).join('')}</code></div>`;
      return li;
    },
    // Une seule PR dépliée à la fois. Les lignes voisines glissent à leur nouvelle place (transform seulement).
    open(li, move = true) {
      const box = this.box, at = (r) => r.offsetTop - box.scrollTop, rows = [...this.list.children, this.ask], y0 = rows.map(at);
      const old = q('.pr__corps:not([hidden], .is-parti)', this.list);
      for (const r of this.list.children) {
        const g = q('.is-parti', r); if (g) g.remove();
        const v = r === li && q('.pr__corps', r).hidden;
        q('.pr__corps', r).hidden = !v; q('.pr__tete', r).setAttribute('aria-expanded', String(v));
      }
      // Volet court : la PR dépliée remonte au-dessus de la question, d'un seul mouvement avec les autres lignes.
      box.scrollTop = q('.pr__corps:not([hidden], .is-parti)', li) ? li.offsetTop + li.offsetHeight - box.clientHeight + this.ask.offsetHeight : 0;
      if (!move || RM.matches) return;
      const ease = TRAIT, D = 260;
      // Le diff qu'on referme s'enroule sous les lignes qui montent : une copie, retirée à la fin.
      if (old && old.hidden) {
        const g = old.cloneNode(true); g.hidden = false; g.removeAttribute('id'); g.classList.add('is-parti'); g.setAttribute('aria-hidden', 'true');
        old.after(g);
        g.animate([{ opacity: 1, clipPath: 'inset(0 -8px 0 -8px)' }, { opacity: 0, clipPath: 'inset(0 -8px 100% -8px)' }], { duration: D, easing: ease }).finished.then(() => g.remove(), () => g.remove());
      }
      rows.forEach((r, i) => { const d = y0[i] - at(r); if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: D, easing: ease }); });
      const c = q('.pr__corps:not([hidden], .is-parti)', this.list);
      if (c) c.animate([{ opacity: 0, clipPath: 'inset(0 -8px 100% -8px)' }, { opacity: 1, clipPath: 'inset(0 -8px 0 -8px)' }], { duration: D, easing: ease });
    },
    answer() {
      if (Night.ans) return;
      Night.ans = true; Night.a = RM.matches ? REPRISE.fin : 0; Night.last = 0;
      say.setAttribute('aria-live', 'polite');
      const btn = q('#coffre'), had = document.activeElement === btn; btn.textContent = TXT.added; btn.setAttribute('aria-disabled', 'true');
      const swap = () => {
        if (!Night.ans) return;
        const li = this.row(3), y = this.ask.offsetTop;
        this.ask.hidden = true; this.list.append(li);
        if (!RM.matches) li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: TRAIT });
        this.open(li); drawBill();
        if (had) q('.pr__tete', li).focus({ preventScroll: true });
      };
      this.swap = swap;
      if (RM.matches) { swap(); this.swap = null; }
      renderNight(true); renderRule(); kick();
      // La machine 4 se rallume plus haut que l'écran (téléphone) : la page y remonte, le visiteur peut l'interrompre.
      const r = q('#plan-nuit').getBoundingClientRect();
      if (r.top < Page.h - 40) {
        const y = () => q('.nuit').getBoundingClientRect().top + scrollY - Page.h;
        if (RM.matches) scrollTo({ top: y(), behavior: 'instant' }); else glide(y, () => {}, 900);
      }
    },
    init() {
      this.app = q('.app'); this.box = q('#matin'); this.list = q('#matin-liste'); this.ask = q('#matin-ask');
      this.label = q('#coffre').textContent; q('#coffre').dataset.long = TXT.added;
      TASKS.map((T, i) => i).filter((i) => TASKS[i].pr != null).sort((a, b) => TASKS[a].pr - TASKS[b].pr).forEach((i) => this.list.append(this.row(i)));
      this.open(this.list.firstElementChild, false);
      this.list.addEventListener('click', (e) => { const b = e.target.closest('.pr__tete'); if (b) this.open(b.closest('li')); });
      q('#coffre').addEventListener('click', () => this.answer());
    },
  };

  let clock, cout, say, input, logList, play, appCount;
  // La phrase s'efface, la suivante s'écrit mot après mot, à vitesse constante. Seule l'opacité bouge : un masque en dégradé
  // coûterait 350 à 450 ms de compilation à la carte graphique, la première fois. Une bascule en cours repart de l'état affiché.
  let sayAnim = null;
  function swapSay(text) {
    const from = getComputedStyle(say).opacity;
    if (sayAnim) { sayAnim.onfinish = null; sayAnim.cancel(); }
    sayAnim = say.animate([{ opacity: from }, { opacity: 0 }], { duration: 130, easing: TRAIT, fill: 'forwards' });
    sayAnim.onfinish = () => {
      sayAnim.cancel(); sayAnim = null;
      const ligne = document.createElement('span'), fs = parseFloat(getComputedStyle(say).fontSize), v = fs * 0.055; // la phrase tient en un bloc, .nuit__say est en flex
      ligne.append(...text.split(' ').flatMap((m, i) => { const el = document.createElement('span'); el.textContent = m; return i ? [' ', el] : [el]; }));
      say.replaceChildren(ligne);
      let fait = 0;
      for (const [el, w] of [...ligne.children].map((el) => [el, el.offsetWidth])) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { delay: fait / v, duration: 90 + w / v, easing: 'linear', fill: 'backwards' });
        fait += w + fs * 0.25;
      }
    };
  }

  // La place de la phrase est réservée pour la plus longue : rien ne saute sous elle quand elle change (téléphone compris).
  function sizeSay() {
    const w = say.clientWidth;
    if (!w) return;
    const probe = say.cloneNode(false);
    probe.removeAttribute('id'); probe.removeAttribute('aria-live');
    probe.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;width:${w}px;min-height:0`;
    say.parentNode.appendChild(probe);
    let hmax = 0;
    for (const [, t] of SAY) { probe.textContent = t[LANG]; hmax = Math.max(hmax, probe.offsetHeight); }
    probe.remove();
    say.style.minHeight = hmax + 'px';
  }

  function buildLog() {
    logList = q('#log-list');
    appCount = q('#app-count');
    logList.innerHTML = LOG.map(([t, m, x, c]) => {
      // « outil › action » reste d'un tenant ; les deux-points, le pour cent et les nombres gardent leur espace insécable.
      // Les noms de fichiers et de branches ne se coupent jamais (passage à la ligne entre les mots seulement).
      const txt = x[LANG].replace(/ › (?=\S{18})/, NB + '› ').replace(' › ', NB + '›' + NB) // un très long nom peut passer à la ligne, entier
       .replace(' : ', NB + ': ').replace(' %', NB + '%').replace(/((?:[,›:]|\b(?:et|sur|of|and))\s\d+) /g, '$1' + NB)
        .replace(/(\S*[\/._-]\S*)/g, (w) => (/[a-z]/i.test(w) && w.length > 2 ? `<span class="nw">${w.replace(/\//g, '/</span><wbr><span class="nw">')}</span>` : w));
      return `<li${m ? ` data-k="${m}"` : ''}><span class="t">${hmLog(t)}</span><span class="m">${m}</span><span class="x${c ? ' ' + c : ''}">${txt}</span></li>`;
    }).join('');
    logEls = [...logList.children];
    measureLog();
    new ResizeObserver(() => { measureLog(); if (Night.ctx) Aube.mesurer(); renderNight(true); }).observe(q('.app__log'));
  }
  function measureLog() {
    const v = q('.app__log');
    logViewH = v.clientHeight;
    logH = logEls.map((el) => el.offsetHeight);
    logLH = logH[0] || 34;
    Night.cache.delete(logList);
  }

  // Les heures posées sous la piste, sans crans : toutes les heures au bureau, une sur trois au téléphone.
  let hourEls = [];
  function drawTicks() {
    const box = q('#hours');
    const W = box.clientWidth;
    if (!W) return;
    const step = W < TXT.allHours ? 3 : 1;
    let html = '';
    for (let k = 0; k <= 9; k += step) {
      const m = k * 60;
      html += `<span data-m="${m}" style="left:${(m / 540 * 100).toFixed(3)}%">${TXT.hour((22 + k) % 24)}</span>`;
    }
    box.innerHTML = html;
    hourEls = [...box.children].map((el) => ({ el, m: +el.dataset.m, past: null }));
  }


  /* ---------- la note : la nuit en quatre bandes, puis son addition ---------- */

  // Les minutes de TASKS, au tarif affiché. Une seule horloge pour tout : elle va de 22 h à 7 h, chaque bande avance tant que
  // sa machine tourne et s'arrête à son heure ; les durées et le total se comptent avec elle. Une fois, à la première vue.
  const Note = {
    t: 540, suite: 0, rows: [], raf: 0,
    init() {
      const box = q('#note-liste');
      box.innerHTML = TASKS.map((T, i) => `<div data-k="${i + 1}"><dt>${T.name[LANG]}</dt><dd class="note__bande" aria-hidden="true"><canvas></canvas><span class="note__mot">${T.pr != null ? 'PR' + NB + T.n : TXT.dort}</span></dd><dd class="note__duree"><span aria-hidden="true"></span><span class="sr"></span></dd></div>`).join('');
      this.rows = [...box.children].map((el) => ({ el, cv: q('canvas', el), mot: q('.note__mot', el), duree: q('.note__duree span', el), dit: q('.note__duree .sr', el) }));
      this.somme = q('#somme-duree'); this.total = q('#somme-total');
      // Les nombres qui se comptent sont pour l'œil ; un lecteur d'écran lit tout de suite leur valeur finale.
      this.dits = [this.somme, this.total].map((b) => { const s = document.createElement('span'); s.className = 'sr'; b.setAttribute('aria-hidden', 'true'); b.after(s); return s; });
      this.ecrire(540);
      const bande = this.rows[0].cv.parentNode;
      const mesurer = () => {
        // Les nombres de l'addition gardent la place de leur valeur finale pendant qu'ils se comptent. Elle est en em : les bandes
        // se calent dessus (une seule grille) et suivent la fenêtre d'un trait.
        const t = this.t, nb = [this.somme, this.total];
        for (const b of nb) b.style.minWidth = '';
        this.ecrire(540); this.dire();
        const larg = nb.map((b) => b.getBoundingClientRect().width / parseFloat(getComputedStyle(b).fontSize));
        nb.forEach((b, i) => { b.style.minWidth = (Math.ceil(larg[i] * 200) / 200) + 'em'; });
        this.ecrire(t);
        this.w = bande.clientWidth; this.h = bande.clientHeight; if (!this.w || !this.h) return;
        this.e = innerWidth <= 640 ? 22 : Math.round(Math.min(32, this.h * 0.46) / 2) * 2; // épaisseur d'une bande
        this.mot = getComputedStyle(this.rows[3].mot).display === 'none' ? 0 : Math.ceil(sansW(TXT.dort)) + 24;
        for (const r of this.rows) r.ctx = fitCanvas(r.cv, this.w + (this.suite ? Math.ceil(TASKS[3].reprise / 540 * this.w) + 84 : 0), this.h, 0, 0, true);
        this.peindre();
      };
      this.mesurer = mesurer;
      new ResizeObserver(mesurer).observe(bande);
      if (RM.matches || TWIN || !('IntersectionObserver' in window)) return;
      this.t = 0; this.ecrire(0);
      // Le total compte aussi si l'on arrive droit sur le formulaire, sans passer par les bandes.
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); this.jouer(); } }, { threshold: innerWidth <= 640 ? 0.3 : 0.6 });
      io.observe(q('#note')); io.observe(q('#somme'));
    },
    jouer() {
      let last = 0, e = 0;
      const step = (now) => {
        if (last) e += Math.min(34, now - last); last = now;
        const p = Math.min(1, e / 2200);
        this.t = 540 * trait(p); this.ecrire(this.t); this.peindre();
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    dire() { for (const r of this.rows) r.dit.textContent = r.duree.textContent; this.dits[0].textContent = this.somme.textContent; this.dits[1].textContent = this.total.textContent; },
    ecrire(t) {
      let sum = 0; const suite = t >= 540 ? this.suite : 0;        // the minutes of the resumed ticket come with its block, once the night is over
      TASKS.forEach((T, i) => { const m = Math.floor(minutes(T, t, suite) + 1e-6); sum += m; setAttr(this.rows[i].duree, 'text', TXT.span(m)); });
      setAttr(this.somme, 'text', TXT.span(sum)); setAttr(this.total, 'text', TXT.money(centimes(t, suite)));
    },
    peindre() {
      const { w, h, e } = this, X = (m) => m / 540 * w, y0 = Math.round((h - e) / 2) + 0.75, y1 = y0 + e - 1.5;
      TASKS.forEach((T, i) => {
        const { ctx, mot } = this.rows[i]; if (!ctx) return;
        wipe(ctx);
        const fin = T.pr != null ? T.pr : T.stop, x0 = 0.75, // les machines démarrent à deux ou trois minutes d'écart : moins d'un trait, les bandes partent ensemble
           bout = (m) => Math.max(x0, Math.round(X(m)) - 0.75), x1 = bout(Math.min(this.t, fin));
        const rect = (a, b) => [[a, y0], [b, y0], [b, y1], [a, y1]];
        if (this.t <= T.on) { setAttr(mot, 'la', false); return; }
        if (T.stop != null && this.t > fin) {
          const x2 = bout(this.t), r = rect(x1, x2), L = this.mot, a = Math.round((x1 + bout(540) - L) / 2);
          hatch(ctx, r, JOUR['f-t'], JOUR.hi, 6, 1);
          if (L && x2 > a) area(ctx, rect(a, Math.min(x2, a + L)), JOUR['f-t']); // le mot se loge dans une réserve de la hachure
          seg(ctx, r, 1.5, JOUR.ln, true);
          mot.style.left = a + 'px'; mot.style.width = L + 'px';
          setAttr(mot, 'la', x2 >= a + L);
        }
        area(ctx, rect(x0, x1), VIOLET[1]); seg(ctx, rect(x0, x1), 1.5, JOUR.ln, true);
        if (this.suite && this.t >= 540) { const r = rect(bout(540), bout(540 + T.reprise)); if (T.reprise) { area(ctx, r, VIOLET[1]); seg(ctx, r, 1.5, JOUR.ln, true);
          if (innerWidth >= 1360) { const c = getComputedStyle(mot); ctx.font = '400 15px ' + c.fontFamily; ctx.textBaseline = 'middle'; ctx.fillStyle = c.color; ctx.fillText('PR' + NB + T.n, r[1][0] + 12, this.h / 2); } } }
        if (T.stop == null) { mot.style.left = Math.round(X(fin)) + 12 + 'px'; setAttr(mot, 'la', this.t >= fin); }
        else if (this.t <= fin) setAttr(mot, 'la', false);
      });
    },
  };
  // La réponse du visiteur dans la démo ajoute les douze minutes de la reprise.
  function drawBill() { Note.suite = Night.ans ? 1 : 0; q('#note').classList.toggle('is-suite', Night.ans); if (Note.mesurer) Note.mesurer(); }

  /* ---------- la fin : la dalle au matin ---------- */

  // La dalle du héros, au jour : les machines sont parties, leurs emplacements restent en pointillé, et les quatre PR de la nuit
  // sont posées devant, chacune avec son vrai diff (TASKS). Le dessin grandit jusqu'au titre et au formulaire sans les toucher.
  const Fin = { ctx: null, rec: null, e: Infinity, cle: '', T: 2100 };
  function buildFin() {
    const sec = q('#acces'), fig = q('#plan-fin'), W = fig.clientWidth, H = fig.clientHeight;
    if (!W || !H) return;
    const h2 = q('#fin-titre'), form = q('#demande'), cle = [W, H, innerWidth, window.devicePixelRatio, h2.offsetWidth, h2.offsetHeight, form.offsetTop].join();
    if (cle === Fin.cle) return;
    Fin.cle = cle;
    const side = matchMedia('(min-width: 1024px)').matches, w = SLAB.w, d = SLAB.d, Z0 = SLAB.z;
    const X1 = side ? W - parseFloat(getComputedStyle(sec).paddingRight) / 2 - 26 : W - 14, X0 = side ? 26 : 14;
    const rects = [];
    if (side) {
      const r = document.createRange(), o = fig.getBoundingClientRect(); r.selectNodeContents(h2); const t = r.getBoundingClientRect();
      rects.push({ x0: t.left - o.left, x1: t.right - o.left, y0: t.top - o.top, y1: t.bottom - o.top - 0.14 * t.height, m: 24 });
      const f = q('.acces__row', form).getBoundingClientRect(), l = q('.champ__label', form).getBoundingClientRect();
      rects.push({ x0: f.left - o.left, x1: f.right - o.left, y0: l.top - o.top, y1: H, m: 26 });
    }
    let P, s, k;
    trouve: for (k = 90; k >= 12; k -= 2) {
      s = k / C;
      const wide = (w + d) * k, tall = (w + d) / 2 * s - Z0 * s;
      if (wide > X1 - X0 || tall > H - (side ? 40 : 4)) continue;
      const ox = Math.round(side ? X1 - w * k : (W - wide) / 2 + d * k) + 0.5;
      for (let oy = side ? H - 24 - Math.ceil(tall) : Math.round(H - tall - 6); oy >= 0; oy -= 4) {
        P = (x, y, z = 0) => [ox + (x - y) * k, oy + ((x + y) * 0.5 - z) * s];
        const slab = [P(0, 0), P(w, 0), P(w, 0, Z0), P(w, d, Z0), P(0, d, Z0), P(0, d)];
        if (!rects.some((r) => hitsConvex(slab, r, r.m))) break trouve;
        if (!side) break trouve;
      }
    }
    const sz = (v) => Math.round(v * k) / k, col = (x, y) => y + Math.round((x - y) * k) / k, M = sz(HM);
    const S = new Rec(); S.fix = true;
    const A = P(0, 0), B = P(w, 0), Cc = P(w, d), D = P(0, d), E = P(w, 0, Z0), F = P(w, d, Z0), G = P(0, d, Z0);
    S.face([A, B, Cc, D], 'f-t'); S.face([D, Cc, F, G], 'hatch-l'); S.face([Cc, B, E, F], 'hatch-r');
    for (let i = 1; i < w; i++) S.line(P(i, 0), P(i, d), 'ln ln-g');
    for (let j = 1; j < d; j++) S.line(P(0, j), P(w, j), 'ln ln-g');
    S.path([A, B, E, F, G, D], true, 'ln ln-o'); S.path([D, Cc, B], false, 'ln ln-i'); S.line(Cc, F, 'ln ln-i');
    const vy = 0.45, vx = col(9.2, vy), vw = sz(1.7), vh = 1.3;
    box(S, P, vx, vy, 0, vw, vw, vh); vaultDoor(S, P, vx, vy, vw, vw, vh, s); key(S, P, vx + 0.44, vy + 0.86, vh, 0.8);
    const fw = sz(2.15), fd = sz(2.55), h = 0.06, r = fd / 7.6, xs = [0, 1, 2, 3].map((i) => col(0.65 + i * 2.85, 2.55));
    for (const x of xs) S.path([P(x, 2.55), P(x + M, 2.55), P(x + M, 2.55 + M), P(x, 2.55 + M)], true, 'ln ln-h');
    S.fix = false;
    [1, 0, 2, 3].forEach((t, i) => {
      const x = xs[i], y = 4.95, L = TASKS[t].diff, at = (u, v) => P(x + u, y + v, h), haut = (fd - r * L.length) / 2;
      S.at(i * 260).call((ctx, pal, a, dt) => {
        block(ctx, P, x, y, 0, fw, fd, h, pal.papier, pal.bord, s < 26 ? 1 : 1.5, s < 26 ? 0.75 : 1);
        // Une ligne retirée sur gris, une ligne ajoutée sur violet pâle, comme dans la démo ; à l'arrivée, elles s'écrivent l'une après l'autre.
        L.forEach((l, n) => {
          const p = trait((dt - n * 110) / 420), y0 = haut + r * n, u0 = 0.045, u1 = fw - 0.045;
          if (p <= 0) return;
          if (l[0] !== ' ') { const u = u0 + (u1 - u0) * p; area(ctx, [at(u0, y0), at(u, y0), at(u, y0 + r), at(u0, y0 + r)], l[0] === '+' ? '#D9CFFC' : pal['f-r']); }
          const txt = l.slice(1), re = txt.length - txt.trimStart().length, a0 = fw * (0.1 + re * 0.03), a1 = a0 + (fw * 0.88 - a0) * clamp(txt.trim().length / 42, 0.09, 1);
          seg(ctx, [at(a0, y0 + r / 2), at(a0 + (a1 - a0) * p, y0 + r / 2)], s < 26 ? 0.75 : 1, pal.mots);
        });
      });
    });
    // Une note à la plume, comme sur la dalle du héros : ce que veut dire le pointillé.
    // Au téléphone, elle part de la colonne du texte et reste au-dessus du bord de la dalle.
    const tip = P(xs[0] + 0.3, 2.55 + M * 0.5), tw = Math.ceil(Math.max(...TXT.noteGone.map(monoW)));
    const tx = side ? Math.round(P(0, d * 0.62)[0]) : parseFloat(getComputedStyle(sec).paddingLeft) + tw, ty = Math.round(side ? A[1] + 0.9 * s : A[1] + Math.min(-2, (A[0] - tx - 8) * 0.577 - 31));
    // En couleurs forcées, elle serait à l'encre sur un fond noir : la légende du dessin la dit déjà.
    if (!matchMedia('(forced-colors: active)').matches) {
      S.sols.push([A, B, Cc, D]); S.at(1350);
      TXT.noteGone.forEach((ln, n) => S.text(tx, ty + n * 19, ln, 'right'));
      S.ink(inkArrow(side ? [tx + 10, ty + 4] : [tx + 7, ty + 8], [tip[0] - 4, tip[1] - 3], -0.2, 23, 1.6, 0.9), 480);
    }
    const x = Math.min(Math.floor(D[0]) - 4, tx - tw - 4), y = Math.floor(Math.min(A[1] - 6, ty - 16));
    Fin.rec = S; Fin.ctx = fitCanvas(q('#fin-dessin'), Math.ceil(B[0]) + 4 - x, Math.ceil(F[1]) + 6 - y, x, y);
    paintFin(Fin.e);
  }
  // Une fois, quand la dalle est à l'écran : les quatre PR s'écrivent. Avant, les fiches sont posées, blanches.
  function initFin() {
    const fig = q('#plan-fin');
    if (!RM.matches && !TWIN && 'IntersectionObserver' in window) {
      Fin.e = 0;
      const io = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect(); let last = 0;
        const step = (now) => { if (last) Fin.e += Math.min(34, now - last); last = now; if (Fin.e >= Fin.T) Fin.e = Infinity; paintFin(Fin.e); if (Fin.e !== Infinity) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }, { threshold: 0.4 });
      io.observe(fig);
    }
    new ResizeObserver(buildFin).observe(fig);
  }
  function paintFin(e) { if (Fin.ctx) { wipe(Fin.ctx); paintRec(Fin.ctx, Fin.rec, JOUR, e); } }

  /* ---------- boucle ---------- */

  const SPEED = 540 / 26000; // minutes de nuit par milliseconde
  // Le pas de la lecture. Elle prend son temps quand les machines s'allument, quand l'une d'elles finit ou pose sa question, et
  // quand le jour se lève ; les heures sans événement filent. Horloge, coût et journal se lisent toujours de l'heure atteinte.
  const TEMPS = TASKS.map((T) => (T.pr != null ? T.pr : T.stop));
  function allure(t) {
    if (t < 20) return 0.45;
    if (t > Aube.D && t < MATIN) return 0.6;
    if (t < Math.min(...TEMPS) - 8) return 1;
    const loin = Math.min(...TEMPS.map((m) => (t < m ? m - 8 - t : t - m - 22))); // minutes qui séparent du plus proche événement
    return 0.75 + 1.85 * smooth(loin / 16);
  }
  // Deux ressorts amortis au plus juste (jamais de rebond) : le curseur suit la cible (le doigt, le clavier, la lecture),
  // la scène suit le curseur. Solution exacte à chaque image : stable quel que soit l'écart entre deux images.
  // Pendant un glissé, le ressort du curseur se raidit (il colle au doigt sans reprendre ses à-coups).
  const W_U = 22, W_U_DRAG = 120, W_T = 30;
  function spring(x, v, to, w, dt) {
    const x0 = x - to, e = Math.exp(-w * dt), k = v + w * x0;
    return [to + (x0 + k * dt) * e, (v - w * k * dt) * e];
  }
  function loop(now) {
    Night.raf = 0;
    const dt = Night.last ? Math.min(64, now - Night.last) / 1000 : 1 / 120;
    Night.last = now;
    if (Night.rewind) {
      const r = Night.rewind, p = clamp((now - r.t0) / r.d);
      Night.target = r.from + (r.to - r.from) * trait(p);
      if (p >= 1) { Night.rewind = null; if (r.then) r.then(); }
    } else if (Night.playing) {
      Night.target = Math.min(540, Night.target + dt * 1000 * SPEED * allure(Night.target));
      if (Night.target >= 540) setPlaying(false);
    }
    if (RM.matches) { Night.u = Night.t = Night.target; Night.uv = Night.tv = 0; }
    else {
      [Night.u, Night.uv] = spring(Night.u, Night.uv, Night.target, Rule.drag ? W_U_DRAG : W_U, dt);
      [Night.t, Night.tv] = spring(Night.t, Night.tv, Night.u, W_T, dt);
      if (Math.abs(Night.u - Night.target) < 0.003 && Math.abs(Night.uv) < 0.03) { Night.u = Night.target; Night.uv = 0; }
      if (Math.abs(Night.t - Night.u) < 0.003 && Math.abs(Night.tv) < 0.03) { Night.t = Night.u; Night.tv = 0; }
    }
    // Après la réponse : la machine 4 travaille au même pas que la nuit, puis sa PR remplace la question.
    if (Night.ans && Night.a < REPRISE.fin) {
      Night.a = Math.min(REPRISE.fin, Night.a + dt * 1000 * SPEED);
      if (Night.a >= REPRISE.pr + 2 && Matin.swap) { const f = Matin.swap; Matin.swap = null; f(); }
    }
    let shift = false;
    for (let i = 0; i < 4; i++) {
      const to = Night.k && Night.k !== i + 1 ? 0 : 1;
      Night.mix[i] = RM.matches || Math.abs(to - Night.mix[i]) < 0.004 ? to : to + (Night.mix[i] - to) * Math.exp(-11 * dt);
      if (Night.mix[i] !== to) shift = true;
    }
    renderNight();
    renderRule();
    if (Night.rewind || Night.playing || Night.u !== Night.target || Night.t !== Night.u || shift || (Night.ans && Night.a < REPRISE.fin)) kick();
    else Night.last = 0; // au repos : la prochaine reprise part d'un pas d'image, pas d'un écart de plusieurs secondes
  }
  function kick() {
    if (!Night.raf && (Night.visible || (Night.ans && Night.a < REPRISE.fin)) && !document.hidden) Night.raf = requestAnimationFrame(loop);
  }

  const Rule = { el: null, thumb: null, fill: null, tip: null, tipIn: null, w: 1, drag: false, tipAt: null, x: '', min: -1, vt: '', du: '' };
  // Le curseur, la part violette, l'heure et la bulle suivent u (la position du curseur), la scène suit t.
  function renderRule() {
    if (!Rule.el) return;
    const u = clamp(Night.u, 0, 540), p = u / 540;
    const xs = (p * Rule.w).toFixed(2);
    if (xs !== Rule.x) {
      Rule.x = xs;
      Rule.thumb.style.transform = `translate3d(${xs}px,0,0)`;
      Rule.fill.style.transform = `scaleX(${p.toFixed(5)})`;
      const debut = p * Rule.w < 27; // le bout de piste derrière le curseur serait plus court que son écart
      if (debut !== Rule.debut) { Rule.debut = debut; Rule.el.classList.toggle('is-debut', debut); }
      if (Rule.tipAt === 'thumb') Rule.tip.style.transform = `translate3d(${xs}px,0,0)`;
    }
    const suite = Night.ans ? clamp(Night.a / REPRISE.pr) : 0, mn = Math.round(u) + Math.floor(TASKS[3].reprise * suite); // arrondi : 7 h s'affiche avec sa phrase
    if (mn !== Rule.min) {
      Rule.min = mn;
      clock.textContent = hm(mn);
      // Ce que la nuit coûte à cette heure-ci : les mêmes minutes que la note du tarif.
      const du = TXT.money(centimes(Math.round(u), suite));
      if (du !== Rule.du) { Rule.du = du; cout.textContent = du; }
      if (Rule.tipAt === 'thumb') Rule.tipIn.textContent = hm(mn);
      for (const h of hourEls) { const past = u >= h.m - 0.5; if (past !== h.past) { h.past = past; h.el.classList.toggle('is-past', past); } }
    }
    // Un lecteur d'écran lit l'heure choisie dès le geste, pas celles que le curseur traverse pour y aller.
    const v = Math.round((Night.playing || Night.rewind ? u : clamp(Night.target, 0, 540)) / 15) * 15, vt = suite ? hm(mn) : hm(v);
    if (vt !== Rule.vt) { Rule.vt = vt; input.value = String(v); input.setAttribute('aria-valuetext', vt + ', ' + TXT.money(centimes(v, suite))); }
  }
  function initRule() {
    const track = q('#rule');
    Object.assign(Rule, { el: track, thumb: q('.rule__thumb', track), fill: q('.rule__fill', track), tip: q('.rule__tip', track), tipIn: q('.rule__tip-in', track) });
    const measure = () => { Rule.w = Math.max(1, track.clientWidth - 22); Rule.x = ''; Rule.min = -1; renderRule(); };
    new ResizeObserver(measure).observe(track);
    measure();
    const valAt = (cx) => clamp((cx - track.getBoundingClientRect().left - 11) / Rule.w) * 540;
    const showTip = (at, cx) => {
      Rule.tipAt = at;
      if (at === 'thumb') { Rule.tip.style.transform = `translate3d(${Rule.x}px,0,0)`; Rule.tipIn.textContent = hm(Math.round(clamp(Night.u, 0, 540))); }
      else { const v = valAt(cx); Rule.tip.style.transform = `translate3d(${(v / 540 * Rule.w).toFixed(2)}px,0,0)`; Rule.tipIn.textContent = hm(Math.round(v)); }
      track.classList.add('is-tip');
    };
    const hideTip = () => { Rule.tipAt = null; track.classList.remove('is-tip'); };
    const interact = () => {
      Night.interacted = true; Night.rewind = null;
      if (Night.playing) setPlaying(false);
    };
    let id = null, sx = 0, sy = 0, off = 0, bas = false, armed = false, moved = false, fromPointer = false;
    const bord = (v) => (v < 9 ? 0 : v > 531 ? 540 : v); // au ras d'un bout de la piste, l'heure est celle du bout
    const seek = (cx) => {
      const v = bord(valAt(cx - off));
      Night.target = bas && !Rule.drag ? Math.round(v / 60) * 60 : v; // clic sur un libellé d'heure : cette heure, pile
      syncPlay();
      kick();
    };
    const saisir = () => {
      track.classList.remove('is-focus');
      fromPointer = true; input.focus({ preventScroll: true }); fromPointer = false;
      // Saisi sur le curseur : il ne saute pas sous le doigt (on garde l'écart). Ailleurs sur la piste : il glisse jusqu'au point.
      const thumbX = track.getBoundingClientRect().left + 11 + clamp(Night.u, 0, 540) / 540 * Rule.w;
      off = Math.abs(sx - thumbX) <= 16 ? sx - thumbX : 0;
      interact();
    };
    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || id !== null) return;
      bas = e.clientY > q('.rule__rail', track).getBoundingClientRect().bottom + 6;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false;
      if (e.pointerType === 'touch') { armed = true; return; } // au toucher, on attend de savoir si le geste est horizontal : la page qui défile n'arrête pas la nuit
      saisir();
      e.preventDefault();
      track.setPointerCapture(id);
      track.classList.add('is-press');
      seek(e.clientX);
      showTip('thumb');
    });
    track.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) { if (e.pointerType === 'mouse' && id === null) showTip('pointer', e.clientX); return; }
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (armed) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        armed = false; saisir(); track.setPointerCapture(id); showTip('thumb');
      }
      if (!moved && Math.abs(dx) > 2) { moved = true; Rule.drag = true; track.classList.add('is-drag'); }
      seek(e.clientX);
    });
    const end = (e, tap) => {
      if (e.pointerId !== id) return;
      if (armed && tap) { saisir(); seek(e.clientX); } // toucher bref : le curseur glisse jusqu'au point
      armed = false; id = null; Rule.drag = false;
      track.classList.remove('is-drag', 'is-press');
      kick();
      if (e.pointerType === 'mouse' && track.matches(':hover')) showTip('pointer', e.clientX); else hideTip();
    };
    track.addEventListener('pointerup', (e) => end(e, true));
    track.addEventListener('pointercancel', (e) => end(e, false));
    track.addEventListener('pointerleave', () => { if (id === null) hideTip(); });
    // Anneau de focus : à l'arrivée au clavier (Tab), ou dès qu'une touche règle l'heure ; jamais après un geste du pointeur.
    input.addEventListener('focus', () => track.classList.toggle('is-focus', !fromPointer && input.matches(':focus-visible')));
    input.addEventListener('keydown', () => track.classList.add('is-focus'));
    input.addEventListener('blur', () => track.classList.remove('is-focus'));
  }

  function syncPlay() {
    if (Night.playing || Night.rewind) return;
    const end = Night.target >= 539.5;
    play.dataset.state = end ? 'ended' : 'paused';
    play.setAttribute('aria-label', end ? TXT.replay : TXT.play);
  }
  function setPlaying(v) {
    Night.playing = v;
    play.dataset.state = v ? 'playing' : (Night.target >= 540 ? 'ended' : 'paused');
    play.setAttribute('aria-label', v ? TXT.pause : (Night.target >= 540 ? TXT.replay : TXT.play));
    say.setAttribute('aria-live', v ? 'off' : 'polite'); // pas d'annonces en rafale pendant la lecture
    if (v) { Night.last = 0; kick(); }
  }

  // Sous 1 024 px, les quatre boutons de la légende sont posés avant la première image : ils prennent leur place dans la page.
  function poserLegende() {
    q('#legend').innerHTML = TASKS.map((T, i) => `<li><button class="suivre" type="button" aria-pressed="false" data-k="${i + 1}"><span class="n">${i + 1}</span><span class="nm">${T.name[LANG]}</span><span class="st">${stateWord(i, 0)}</span></button></li>`).join('');
  }
  function initNight() {
    clock = q('#clock'); cout = q('#cout'); say = q('#say'); input = q('#heure'); play = q('#play');
    // Suivre une tâche : les quatre boutons de la légende (survol, toucher, clavier) ; au survol, une ligne du journal ou une PR.
    const lg = q('#legend'), app = q('.app');
    if (!lg.firstChild) poserLegende();
    Night.legend = [...lg.querySelectorAll('.st')];
    const btns = [...lg.querySelectorAll('.suivre')];
    let held = null;
    const follow = (k) => {
      if (Night.k === k) return;
      Night.k = k;
      if (k) app.dataset.k = k; else delete app.dataset.k;
      btns.forEach((b, i) => b.classList.toggle('is-suivi', i + 1 === k));
      renderNight(); kick();
    };
    btns.forEach((b, i) => b.addEventListener('click', () => {
      held = held === i + 1 ? null : i + 1;
      btns.forEach((x, j) => x.setAttribute('aria-pressed', String(j + 1 === held)));
      follow(held);
    }));
    for (const z of [lg, q('#log-list'), q('#matin-liste')]) {
      // pointermove : seul un vrai geste compte, pas une ligne qui arrive sous un pointeur immobile.
      // Sans survol possible, une « souris » n'est que l'écho d'un toucher.
      z.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && matchMedia('(any-hover: hover)').matches) { const el = e.target.closest('[data-k]'); follow(el ? +el.dataset.k : held); } });
      z.addEventListener('pointerleave', () => follow(held));
    }
    Matin.init();
    buildLog();
    drawTicks();
    sizeSay();
    let sayW = say.clientWidth;
    const place = () => { if (say.clientWidth !== sayW) { sayW = say.clientWidth; sizeSay(); } };
    addEventListener('resize', place); // avant l'observateur : il ne change plus la hauteur de la page pendant qu'il la mesure
    new ResizeObserver(place).observe(say);
    const host = q('#plan-nuit');

    const fixed = params.get('t');
    // La démo attend à 22 h, les quatre emplacements en pointillé : les machines s'allument sous les yeux du visiteur.
    Night.t = Night.u = Night.target = 0;
    if (RM.matches) { Night.t = Night.u = Night.target = 540; Night.interacted = true; }
    if (fixed != null) { Night.t = Night.u = Night.target = clamp(+fixed, 0, 540); Night.interacted = true; }
    buildNight(host);
    initRule();
    setPlaying(false);

    input.addEventListener('input', () => {
      Night.interacted = true; Night.rewind = null;
      if (Night.playing) setPlaying(false);
      Night.target = +input.value;
      syncPlay();
      renderRule();
      kick();
    });
    input.addEventListener('keydown', (e) => {
      const map = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 };
      let to = null;
      if (e.key in map) {
        const base = Math.round(Night.target / 15) * 15;
        to = base + map[e.key];
      } else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = 540;
      if (to == null) return;
      e.preventDefault();
      Night.interacted = true; Night.rewind = null;
      if (Night.playing) setPlaying(false);
      Night.target = clamp(to, 0, 540);
      syncPlay();
      renderRule();
      kick();
    });
    play.addEventListener('click', () => {
      Night.interacted = true;
      // Arrêt en plein rembobinage : la cible devient le point d'arrêt naturel du curseur (il ralentit sans revenir en arrière).
      if (Night.rewind) { Night.rewind = null; Night.target = clamp(Night.u + Night.uv / W_U, 0, 540); setPlaying(false); return; }
      if (Night.playing) { setPlaying(false); return; }
      if (Night.target >= 539.5) {
        if (RM.matches) { Night.t = Night.u = Night.target = 0; kick(); setPlaying(true); return; }
        Night.rewind = { from: Night.u, to: 0, t0: performance.now(), d: 1400, then: () => setPlaying(true) };
        play.dataset.state = 'playing';
        play.setAttribute('aria-label', TXT.pause);
        kick();
        return;
      }
      setPlaying(true);
    });

    // La nuit démarre quand la scène elle-même est à l'écran, pas la section. Téléphone couché, un tiers suffit : la phrase prend le haut.
    Night.lancer = () => { if (Night.interacted) return; Night.interacted = true; setTimeout(() => { if (Night.playing) return; play.classList.add('is-net'); setPlaying(true); setTimeout(() => play.classList.remove('is-net'), 100); }, 350); };
    new IntersectionObserver(([e]) => {
      Night.visible = e.isIntersecting;
      if (e.intersectionRatio >= (innerHeight < 500 ? 0.3 : 0.6)) Night.lancer();
      if (Night.visible) { Night.last = 0; kick(); }
    }, { threshold: [0, 0.3, 0.6, 0.9] }).observe(host);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { Night.last = 0; kick(); } });

    new ResizeObserver(() => { buildNight(host); measureLog(); drawTicks(); renderNight(true); Rule.min = -1; renderRule(); }).observe(host);
  }

  /* ---------- formulaire ---------- */

  function initForm() {
    const f = q('#demande');
    const msg = q('#acces-msg');
    const email = q('#email');
    const btn = q('.btn--submit', f);
    const champ = email.closest('.champ');
    let busy = false, timer = 0;
    const setMsg = (text, kind) => {
      // « e-mail » ne se coupe jamais à son trait d'union.
      msg.textContent = '';
      text.split(/(e-mail)/).forEach((part) => {
        if (part === 'e-mail') { const w = document.createElement('span'); w.className = 'nw'; w.textContent = part; msg.appendChild(w); }
        else if (part) msg.appendChild(document.createTextNode(part));
      });
      msg.classList.toggle('is-error', kind === 'error');
      msg.classList.toggle('is-ok', kind === 'ok');
    };
    // Clavier du téléphone ouvert, le message est sous lui : la page remonte juste assez pour qu'il se lise.
    const montrer = () => {
      const v = window.visualViewport, bas = msg.getBoundingClientRect().bottom + 12 - (v ? v.offsetTop + v.height : innerHeight);
      if (bas > 0) scrollBy({ top: bas, behavior: RM.matches ? 'instant' : 'smooth' });
    };
    if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (msg.textContent && document.activeElement === email) montrer(); });
    const label = q('.btn__label', btn);
    const LABEL = label.textContent;
    const reset = () => {
      if (!btn.classList.contains('is-done')) return;
      btn.classList.remove('is-done'); btn.removeAttribute('aria-disabled'); label.textContent = LABEL; btn.style.width = '';
    };
    email.addEventListener('input', () => {
      if (email.getAttribute('aria-invalid') === 'true' && email.checkValidity() && email.value) {
        email.removeAttribute('aria-invalid'); setMsg('', null);
      }
      if (champ.classList.contains('is-ok')) { champ.classList.remove('is-ok'); setMsg('', null); }
      reset();
    });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (busy || btn.classList.contains('is-done')) return;
      if (!email.value || !email.checkValidity()) {
        setMsg(TXT.emailError, 'error');
        email.setAttribute('aria-invalid', 'true');
        champ.classList.remove('is-ok');
        email.focus();
        montrer();
        return;
      }
      email.removeAttribute('aria-invalid');
      busy = true;
      btn.classList.add('is-busy');
      btn.setAttribute('aria-disabled', 'true');
      f.setAttribute('aria-busy', 'true');
      setMsg('', null);
      clearTimeout(timer);
      timer = setTimeout(() => {
        busy = false;
        btn.classList.remove('is-busy');
        btn.removeAttribute('aria-disabled');
        f.removeAttribute('aria-busy');
        champ.classList.add('is-ok');
        // « C'est noté » : le bouton garde sa largeur et ne se rejoue pas tant que l'adresse ne change pas.
        btn.style.width = btn.offsetWidth + 'px';
        label.textContent = TXT.thanks;
        btn.classList.add('is-done'); btn.setAttribute('aria-disabled', 'true');
        setMsg(TXT.sent, 'ok');
        montrer();
      }, RM.matches ? 0 : 900);
    });
  }

  /* ---------- en-tête : posé au défilement, fond de la page, ton de nuit, section courante ---------- */

  // Les repères de la page (fondus, sections), mesurés quand sa hauteur change, jamais pendant le défilement.
  const Page = { h: 64, vh: 0, dusk: [0, 1], dawn: [0, 1], tops: [], measure: null };

  function initHead() {
    const head = q('#tete'), fond = q('#tete-fond'), nuit = q('#nuit'), machine = q('#machine'), crep = q('#crepuscule'), acces = q('#acces');
    const links = [...document.querySelectorAll('.lien-nav')];
    const MARK = { '#nuit': '#say', '#machine': '#machine-titre' };
    const secs = links.map((a) => { const h = a.getAttribute('href'); return { s: q(h), m: q(MARK[h] || h) }; });
    const linked = CSS.supports('animation-timeline: scroll()');
    const wake = wakeHero();
    if (linked) fond.classList.add('is-lie');
    // Deux encres dans l'en-tête aussi : la ligne où la nuit tombe le traverse, une copie muette dessine l'autre côté.
    const dessus = q('.tete__in', head), dessous = dessus.cloneNode(true);
    dessous.classList.add('tete__in--bis'); dessous.inert = true; dessous.setAttribute('aria-hidden', 'true');
    dessous.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    head.append(dessous);
    const bis = [...dessous.querySelectorAll('.lien-nav')];
    // Part de nuit du fond, à la hauteur y de la page.
    const nuitA = (y) => (y < Page.dawn[0] ? (y - Page.dusk[0]) / Page.dusk[1] : 1 - (y - Page.dawn[0]) / Page.dawn[1]);
    const T0 = 22, T1 = 42; // le texte de l'en-tête, en hauteur
    let raf = 0, avant = null;
    const update = () => {
      raf = 0;
      const sy = scrollY, at = sy + Page.h / 2;
      if (!linked) fond.style.transform = `translate3d(0,${-sy}px,0)`;
      head.classList.toggle('is-pose', sy > 8);
      // Où passent les deux lignes, vues de l'en-tête ; son bord haut est-il dans la nuit ?
      const soir = Page.dusk[0] + Encre.ligne * Page.dusk[1] - sy, matin = Page.dawn[0] + (1 - Encre.ligne) * Page.dawn[1] - sy;
      const nuit = soir <= 0 && matin > 0, l = soir > 0 && soir < Page.h ? soir : matin > 0 && matin < Page.h ? matin : null;
      const fondu = (at > Page.dusk[0] - 64 && sy < Page.dusk[0] + Page.dusk[1]) || (sy + Page.h > Page.dawn[0] && sy < Page.dawn[0] + Page.dawn[1] + 64);
      head.classList.toggle('is-fondu', fondu || nuit !== avant);
      if (nuit !== avant && !fondu) ask();
      avant = nuit;
      dessus.classList.toggle('is-nuit', nuit); dessous.classList.toggle('is-nuit', !nuit);
      head.classList.toggle('is-croise', l !== null); head.classList.toggle('is-bas-nuit', l === null ? nuit : !nuit);
      if (l !== null) head.style.setProperty('--l', Math.round(l * devicePixelRatio) / devicePixelRatio + 'px');
      const encre = (el, n, a, b) => { const p = nuitA(sy + a), r = nuitA(sy + b); Encre.mettre(el, n, n ? Math.min(p, r) : Math.max(p, r)); };
      encre(dessus, nuit, T0, l === null ? T1 : clamp(l, T0, T1));
      if (l !== null) encre(dessous, !nuit, clamp(l, T0, T1), T1);
      // Section courante : la dernière dont le contenu a passé 40 % de la fenêtre ; aucune une fois la scène finale à cette hauteur.
      let cur = -1;
      Page.tops.forEach(([a, b], i) => { if (a < sy + Page.vh * 0.4 && b > sy + (i === secs.length - 1 ? Page.vh * 0.4 : Page.h)) cur = i; });
      links.forEach((a, i) => { if ((a.getAttribute('aria-current') === 'true') !== (i === cur)) for (const b of [a, bis[i]]) { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } });
      wake(sy);
    };
    const measure = () => {
      const sy = scrollY, box = (el) => { const r = el.getBoundingClientRect(); return [r.top + sy, r.bottom + sy]; };
      const len = (el, at) => parseFloat(getComputedStyle(el, at).height) || 1;
      Page.h = head.offsetHeight; Page.vh = innerHeight;
      const c = box(crep), dh = len(crep, '::after'), m = box(machine), mh = len(machine, '::after');
      m[0] += parseFloat(getComputedStyle(machine, '::after').top) || 0; // le début du fondu de l'aube
      Page.dusk = [c[0], dh]; Page.dawn = [m[0], mh];
      Page.tops = secs.map((s) => [box(s.m)[0], box(s.s)[1]]);
      Hero.top = box(q('.hero__plan'))[0];
      Hero.line = c[0] + dh / 2;
      const total = HTML.scrollHeight, n0 = c[0] + dh;
      fond.style.height = total + 'px';
      // Un bloc par fondu : empilés dans un seul arrière-plan, ils coûtent 150 à 300 ms de compilation à leur entrée dans l'en-tête.
      if (!fond.firstChild) fond.append(...['var(--night)', 'linear-gradient(to bottom, var(--fondu))', 'linear-gradient(to top, var(--fondu))'].map((bg) => { const el = document.createElement('i'); el.style.background = bg; return el; }));
      [[n0 - 1, m[0] - n0 + 2], [c[0], dh], [m[0], mh]].forEach(([y, h], i) => { Object.assign(fond.children[i].style, { top: y + 'px', height: h + 'px' }); });
      fond.style.setProperty('--course', Math.max(0, total - innerHeight) + 'px');
      // « Demander une invitation » s'arrête où le formulaire est entier, message compris : le titre reste, sauf si l'écran est trop bas.
      const [f0] = box(acces), bas = box(q('.btn--submit', acces))[1] - f0 + Page.h - innerHeight, titre = box(q('h2', acces))[0] - f0 - 12;
      acces.style.scrollMarginTop = -Math.max(0, bas + 16 <= titre ? Math.min(titre, bas + 56) : bas + 56) + 'px';
      update();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', ask, { passive: true });
    new ResizeObserver(measure).observe(document.body);
    addEventListener('resize', measure);
    Encre.init(); Page.measure = measure;
    measure();

    // « Voir une nuit de travail » : la page descend d'un seul geste, la nuit tombe sur la dalle, la démo se pose.
    // Le moindre geste du visiteur (molette, doigt, touche) reprend la main.
    q('.hero__actions .btn').addEventListener('click', (e) => {
      if (RM.matches || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      glide(() => nuit.getBoundingClientRect().top + scrollY - Page.h, () => { nuit.tabIndex = -1; nuit.classList.add('is-quiet'); nuit.focus({ preventScroll: true }); Night.lancer(); });
    });

    // Sous la phrase de 7 h : la page descend sur « Ce matin », question et bouton à l'écran.
    q('#aller a').addEventListener('click', (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const cote = q('#cote'), y = () => { const c = cote.getBoundingClientRect(); return scrollY + Math.max(c.top - Page.h, c.bottom - innerHeight); };
      const fin = () => (e.detail === 0 ? q('#coffre').focus({ preventScroll: true }) : quiet(q('#matin')));
      if (RM.matches) { scrollTo({ top: y(), behavior: 'instant' }); fin(); } else glide(y, fin, 900);
    });

    // Menu du téléphone : dialogue modal (focus gardé dedans, Échap ferme), aria-expanded tenu à jour.
    const btn = q('#menu-btn'), menu = q('#menu'), close = q('#menu-close');
    let closing = 0;
    // Au doigt (click.detail > 0), le focus suit sans anneau et ne va jamais dans un champ : Safari dessinait l'anneau
    // après un toucher, et « Tarif » focalisait le champ e-mail (clavier du téléphone). Au clavier, rien ne change.
    let byKey = true;
    const quiet = (el) => {
      if (!el.matches('a[href], button, input, [tabindex]')) el.tabIndex = -1;
      el.classList.add('is-quiet');
      el.addEventListener('blur', () => el.classList.remove('is-quiet'), { once: true });
      el.focus({ preventScroll: true });
    };
    const finish = (thenGo) => {
      clearTimeout(closing); closing = 0;
      menu.classList.remove('is-closing');
      if (menu.open) menu.close();
      btn.setAttribute('aria-expanded', 'false');
      if (!thenGo) { if (byKey) btn.focus(); else quiet(btn); return; }
      const target = q(thenGo);
      if (!target) return;
      target.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth' });
      const f = !byKey ? target : target.matches('input, a, button') ? target : q('input, a, button, [tabindex]', target);
      if (f) setTimeout(() => (byKey ? f.focus({ preventScroll: true }) : quiet(f)), RM.matches ? 0 : 600);
    };
    const shut = (thenGo) => {
      if (!menu.open || closing) return;
      if (RM.matches) { finish(thenGo); return; }
      menu.classList.add('is-closing');
      closing = setTimeout(() => finish(thenGo), 340);
    };
    btn.addEventListener('click', (e) => {
      if (menu.open) return;
      byKey = e.detail === 0;
      menu.showModal();
      drawMenuPlan(q('#plan-menu'));
      btn.setAttribute('aria-expanded', 'true');
      if (byKey) q('.menu__nav a', menu).focus(); else quiet(menu);
    });
    close.addEventListener('click', (e) => { byKey = e.detail === 0; shut(); });
    menu.addEventListener('cancel', (e) => { e.preventDefault(); byKey = true; shut(); });
    // Le focus boucle dans le menu (sans sortir vers le navigateur).
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [...menu.querySelectorAll('a[href], button')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); byKey = e.detail === 0; shut(a.getAttribute('href')); }));
    // Au-delà du seuil du téléphone, le menu n'a plus de bouton : on le referme sans animation.
    matchMedia('(min-width: 761px)').addEventListener('change', (e) => {
      if (e.matches && menu.open) { clearTimeout(closing); closing = 0; menu.classList.remove('is-closing'); menu.close(); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Planche du menu : un extrait du hero, sans annotations (immobile).
  function drawMenuPlan(host) {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H || host.dataset.w === String(W) + 'x' + H) return;
    host.dataset.w = String(W) + 'x' + H;
    const M = 2, Z0 = -0.3;
    const pts = [[0, 0, Z0], [7.4, 0, Z0], [7.4, 4.6, Z0], [0, 4.6, Z0], [0.8, 0.8, M + 0.2]];
    const { P, s } = projector(pts, W, H, { l: 4, r: 4, t: 4, b: 4 });
    const S = new Sheet();
    const A = P(0, 0, 0), B = P(7.4, 0, 0), Cc = P(7.4, 4.6, 0), Dd = P(0, 4.6, 0);
    const E = P(7.4, 0, Z0), F = P(7.4, 4.6, Z0), G = P(0, 4.6, Z0);
    S.face([A, B, Cc, Dd], 'f-t'); S.face([Dd, Cc, F, G], 'hatch-l'); S.face([Cc, B, E, F], 'hatch-r');
    S.path([A, B, E, F, G, Dd], true, 'ln ln-o'); S.line(Dd, Cc, 'ln ln-i'); S.line(Cc, B, 'ln ln-i'); S.line(Cc, F, 'ln ln-i');
    for (let i = 1; i < 7; i++) S.line(P(i, 0), P(i, 4.6), 'ln ln-g');
    for (let j = 1; j < 5; j++) S.line(P(0, j), P(7.4, j), 'ln ln-g');
    const gx = 0.8, gy = 0.8, cs = 1.1, co = (M - cs) / 2;
    S.face([P(gx, gy), P(gx + M, gy), P(gx + M, gy + M), P(gx, gy + M)], 'f-p');
    const glass = box(S, P, gx, gy, 0, M, M, M, { fill: null, glassFill: true });
    const cube = box(S, P, gx + co, gy + co, 0.2, cs, cs, cs, { fill: ['o-t', 'o-l', 'o-r'], after: agentQuarter });
    glassOver(S, cube, glass);
    box(S, P, 4.2, 0.8, 0, 1.6, 1.6, 1.2);
    vaultDoor(S, P, 4.2, 0.8, 1.6, 1.6, 1.2, s);
    prSheet(S, P, 1.0, 3.3, 0, 1.6, 0.9);
    mount(host, S.toString(), W, H);
  }

  // Descente en 1,7 s, à vitesse constante : la nuit traverse la dalle, puis la démo arrive et se pose.
  function glide(where, then, T = 1700) {
    const y0 = scrollY, y1 = where(), d = y1 - y0;
    const EV = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    let on = true, last = 0, e = 0;
    const stop = () => { on = false; for (const n of EV) removeEventListener(n, stop); };
    for (const n of EV) addEventListener(n, stop, { passive: true });
    const step = (now) => {
      if (!on) return;
      // Une image en retard ralentit la descente, elle ne la fait pas sauter.
      if (last) e += Math.min(34, now - last);
      last = now;
      const p = Math.min(1, e / T);
      scrollTo({ top: y0 + d * trait(p, 0.2), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step); else { stop(); then(); }
    };
    requestAnimationFrame(step);
  }

  /* ---------- démarrage ---------- */

  // Ouverte dans le portfolio, la page attend que le rideau parte pour jouer son ouverture (4 s au plus) ; seule, elle part aussitôt.
  const cue = new Promise((go) => {
    if (window.parent === window) { go(); return; }
    let held = false;
    const done = () => { removeEventListener('message', on); go(); };
    const on = (e) => {
      const k = e.source === parent && e.data && e.data.type;
      if (k === 'portfolio:hold' && !held) { held = true; setTimeout(done, 4000); } else if (k === 'portfolio:reveal') done();
    };
    addEventListener('message', on);
    try { parent.postMessage({ type: 'landing:hello' }, '*'); } catch (e) { done(); }
    setTimeout(() => { if (!held) done(); }, 150);
  });

  // Safari peut lancer ce script avant que la feuille de style soit arrivée : tout ce qui suit se mesure dans la page, on l'attend.
  // Toutes les feuilles comptent : tant qu'il en manque une, Safari rend des mesures fausses (3 s au plus, une police lente ne retient pas la page).
  const feuilles = [...document.querySelectorAll('link[rel="stylesheet"]')].filter((l) => !l.sheet && matchMedia(l.media || 'all').matches);
  if (feuilles.length) await Promise.race([new Promise((ok) => setTimeout(ok, 3000)), Promise.all(feuilles.map((l) => new Promise((ok) => { l.addEventListener('load', ok, { once: true }); l.addEventListener('error', ok, { once: true }); })))]);

  const intro = !RM.matches && !TWIN && !params.has('t') && params.get('intro') !== '0' && !location.hash && scrollY < 40;
  Hero.e = intro ? 0 : Infinity;
  const place = new ResizeObserver(buildHero);
  place.observe(q('.passage__fixe')); place.observe(q('.hero__text')); // un texte espacé par le lecteur prend plus de place : la dalle s'écarte
  buildHero();
  // La légende et la machine en coupe prennent leur place dès la première image : rien ne descend quand elles se montent.
  if (matchMedia('(max-width: 1023px)').matches) { poserLegende(); Object.assign(q('#plan-coupe').style, { width: '1px', height: tailleCoupe(q('#coupe').clientWidth)[2] + 'px' }); }
  initForm();
  initHead();
  Note.init();
  if (intro) cue.then(playHero); else repos();
  // Les notes à la plume se placent sur la largeur réelle de leur police : redessinées quand elle arrive.
  if (document.fonts) Promise.all([document.fonts.ready, document.fonts.load('400 15px "Fragment Mono"').catch(() => {})]).then(() => { buildHero(); if (Night.ctx) buildNight(q('#plan-nuit')); if (Fin.ctx) { Fin.cle = ''; buildFin(); } if (Coupe.cle) { Coupe.cle = ''; drawCoupe(); } });
  // Le reste se monte une fois la première image partie, une planche par image : rien ne la retarde.
  const reste = [initNight,
    () => { drawCoupe(); addEventListener('resize', drawCoupe); new ResizeObserver(drawCoupe).observe(q('#coupe')); },
    initFin];
  const monter = () => requestAnimationFrame(() => setTimeout(() => { reste.shift()(); if (reste.length) monter(); }, 0));
  monter();
  // Ouverte sur une ancre : la section reprend sa place quand la police et le chargement ont fini de bouger la page, sauf si
  // le visiteur a déjà pris la main.
  const nav = performance.getEntriesByType('navigation')[0], but = !TWIN && nav && nav.type === 'navigate' && location.hash && document.getElementById(location.hash.slice(1));
  if (but) {
    let libre = true;
    for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(n, () => { libre = false; }, { passive: true, once: true });
    const viser = () => { if (libre) but.scrollIntoView({ behavior: 'instant' }); };
    if (document.fonts) document.fonts.ready.then(viser);
    if (document.readyState === 'complete') viser(); else addEventListener('load', () => requestAnimationFrame(viser), { once: true });
  }
})();
