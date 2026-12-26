/* Redline v4. The page is a design file; Redline's agents work in it like expert collaborators.
   Each agent has a track: aimed moves timed by Fitts' law (a fast primary movement that lands a little short,
   then a small correction), dwells before clicks, double-clicks, drags with snapping, keystrokes at human intervals.
   A scene is a pure function of time: render(t) sets every cursor, selection, redline, picker and edit,
   so pause, replay, seek and reduced motion all show exact states. */
(() => {
'use strict';

const RM = matchMedia('(prefers-reduced-motion: reduce)');
const PHONE = matchMedia('(max-width: 699px)');
const NS = 'http://www.w3.org/2000/svg';
const H = document.documentElement;
H.classList.add('js');
{ const sp = new URLSearchParams(location.search); for (const k of ["look", "foot", "hov"]) if (sp.get(k)) H.dataset[k] = sp.get(k); }   /* grid bench */

/* ---------- every text this script writes, in the page's language; NB is a no-break space ---------- */
const NB = '\u00a0';
const TX = {
  en: {
    who: { tone: 'Tone', color: 'Color', layout: 'Layout', type: 'Type', image: 'Image' },
    /* the billboard: the banned word, its replacement (typed at the pace of the gaps, one per letter), what follows it */
    board: { bad: 'Unleash', good: 'Start', rest: 'the weekend', gaps: [0, .12, .085, .15, .095], name: 'Duskrail billboard, 400 × 110 cm', ready: 'Ready to print' },
    hero: {
      tone: ['Your tone guide bans “Unleash.”', 'Changed it to “Start.”'],
      color: ['Your guide wants Lamp orange flat, no gradients.', 'Set it to Lamp, F09A3A.'],
      layout: [`The logo needs 7${NB}cm of clear space. It has 3${NB}cm.`, `Now 15${NB}cm from both edges.`],
    },
    /* the agents' small panels */
    panel: { fill: 'Fill', gradient: 'Linear', solid: 'Solid', case: 'Type', font: 'Font', docColors: 'Document colors', selColors: 'Selection colors', night: 'Night', lamp: 'Lamp' },
    poster: {
      caps: ['WAKE UP', 'IN BERLIN.'], set: ['Wake up', 'in Berlin.'],
      type: ['The headline is in capitals.', 'Set in sentence case, as your guide asks.'],
      layout: [`The logo is 138${NB}mm. Posters need 300${NB}mm.`, `Now it is 331${NB}mm wide.`],
      image: [`This photo is 44${NB}px wide, far too small to print.`, `Found the original in your library. It prints at 300${NB}ppi.`],
    },
    post: {
      book: 'Book tonight', bang: '!!', stop: '.',
      layout: ['The logo is stretched to 118%.', 'Back to its true proportions.'],
      color: ['Contrast is 1.4:1. Your minimum is 4.5:1.', 'Set in Night. Contrast is now 13.7:1.'],
      tone: ['Your guide bans “!”.', 'Changed to a period.'],
    },
    slide: {
      type: ['The title fell back to Arial.', 'Set in Fraunces, your display face.'],
      color: ['The chart uses the app’s default colors.', 'Night and Lamp, from your palette.'],
      layout: [`The caption runs past the right margin by 36${NB}px.`, 'Moved back inside the grid.'],
    },
    /* the inspector: names, then values */
    ins: {
      none: 'Nothing selected yet',
      text: 'Text', headline: 'Headline', cta: 'Call to action', case: 'Case', upper: 'Upper', sentence: 'Sentence', logo: 'Logo', width: 'Width', min: 'Minimum',
      image: 'Image', printed: 'Printed', res: 'Resolution', ppi: n => `${n}${NB}ppi`, n: v => String(v).replace(/(\d)(?=(\d{3})+$)/g, '$1,'), scaleX: 'Scale X', pct: n => `${n}%`, fill: 'Fill', contrast: 'Contrast', low: '1.4:1', high: '13.7:1',
      ends: 'Ends with', period: 'Period', font: 'Font', size: 'Size', series: 'Series', caption: ['Text', 'Caption'], past: 'Past margin',
    },
    ctl: { pause: 'Pause', play: 'Play', replay: 'Replay', hero: 'the agents on the billboard', demo: 'the agents on the file', aria: (what, where) => `${what} ${where}` },
    /* the open file: its name and true format, its layers, the client's photo library, what is said once it is right */
    file: {
      poster: { name: `Poster, 120 × 176${NB}cm`, done: ['Ready to print', 'Three fixes. Ready to print.'], layers: { logo: 'Logo', times: 'Timetable', line: 'Line', head: 'Headline', photo: 'Photo' } },
      post: { name: `Post, 1080 × 1080${NB}px`, done: ['Ready to post', 'Three fixes. Ready to post.'], layers: { logo: 'Logo', window: 'Window', times: 'Timetable', cta: 'Call to action', head: 'Headline' } },
      slide: { name: `Slide, 800 × 450${NB}px`, done: ['Ready to present', 'Three fixes. Ready to present.'], layers: { logo: 'Logo', text: 'Text', chart: 'Chart', legend: 'Legend', head: 'Title' } },
    },
    layers: 'Layers', lib: ['Duskrail library', '4 photos'],
    /* the export window of each tool; the first one is in the page */
    tools: {
      canva: { go: 'Download', file: 'duskrail-post.png', rows: ['PNG', `1080 × 1080${NB}px`], log: [['layout', 'restored the logo’s proportions.'], ['color', 'set the timetable in Night, for 13.7:1 contrast.'], ['tone', 'took out the exclamation marks.']] },
      slides: { go: 'Download', file: 'duskrail-slide.pptx', rows: ['PowerPoint', '16:9'], log: [['type', 'set the title back in Fraunces.'], ['color', 'set the chart in Night and Lamp.'], ['layout', 'moved the text back inside the grid.']] },
      express: { go: 'Download', file: 'duskrail-poster.pdf', rows: ['PDF, print', `120 × 176${NB}cm`], log: [['image', `put the original photo back, at 300${NB}ppi.`], ['type', 'set the headline in sentence case.'], ['layout', `enlarged the logo to 331${NB}mm.`]] },
    },
    colon: ': ',
    form: { ok: 'Thanks. This is a fictional product, so nothing was sent.', bad: 'Please enter a work email.' },
  },
  fr: {
    who: { tone: 'Rédaction', color: 'Couleur', layout: 'Mise en page', type: 'Typo', image: 'Image' },
    board: { bad: 'Boostez', good: 'Passez', rest: 'votre', gaps: [0, .12, .085, .1, .15, .095], name: `Affiche Duskrail, 400 × 110${NB}cm`, ready: 'Prêt à imprimer' },
    hero: {
      tone: [`Votre charte interdit «${NB}Boostez${NB}».`, `Remplacé par «${NB}Passez${NB}».`],
      color: ['Votre charte veut l’orange Lampe en aplat.', 'Dégradé remplacé par l’aplat Lampe, F09A3A.'],
      layout: [`Zone de protection du logo${NB}: 7${NB}cm. Ici, 3${NB}cm.`, `Logo replacé à 15${NB}cm des deux bords.`],
    },
    panel: { fill: 'Remplissage', gradient: 'Dégradé', solid: 'Aplat', case: 'Casse', font: 'Police', docColors: 'Couleurs du document', selColors: 'Couleurs de la sélection', night: 'Nuit', lamp: 'Lampe' },
    poster: {
      caps: ['RÉVEIL', 'À BERLIN.'], set: ['Réveil', 'à Berlin.'],
      type: ['L’accroche est en capitales.', 'Passée en bas de casse, selon votre charte.'],
      layout: [`Le logo fait 138${NB}mm. Sur une affiche, il en faut${NB}300.`, `Agrandi à 331${NB}mm.`],
      image: [`Cette photo fait 44${NB}px de large, bien trop peu pour l’impression.`, `Original retrouvé dans votre photothèque. Il s’imprime à 300${NB}ppp.`],
    },
    post: {
      book: 'Réservez ce soir', bang: `${NB}!!`, stop: '.',
      layout: [`Le logo est étiré à 118${NB}%.`, 'Proportions d’origine rétablies.'],
      color: ['Contraste de 1,4:1. Votre minimum est de 4,5:1.', 'Texte passé en Nuit, contraste de 13,7:1.'],
      tone: ['Points d’exclamation interdits.', 'Remplacés par un point.'],
    },
    slide: {
      type: ['Le titre s’affiche en Arial, la police de substitution.', 'Remis en Fraunces, votre police de titrage.'],
      color: ['Le graphique a gardé ses couleurs par défaut.', 'Passé en Nuit et Lampe, deux couleurs de votre charte.'],
      layout: [`Ce texte dépasse la marge de droite de 36${NB}px.`, 'Replacé dans la grille.'],
    },
    ins: {
      none: 'Aucune sélection',
      text: 'Texte', headline: 'Accroche', cta: 'Appel à l’action', case: 'Casse', upper: 'Capitales', sentence: 'Capitale initiale', logo: 'Logo', width: 'Largeur', min: 'Minimum',
      image: 'Image', printed: 'Imprimée', res: 'Résolution', ppi: n => `${n}${NB}ppp`, n: v => String(v).replace(/(\d)(?=(\d{3})+$)/g, `$1${NB}`), scaleX: 'Échelle X', pct: n => `${n}${NB}%`, fill: 'Remplissage', contrast: 'Contraste', low: '1,4:1', high: '13,7:1',
      ends: 'Ponctuation', period: 'Point', font: 'Police', size: 'Corps', series: 'Série', caption: ['Élément', 'Texte'], past: 'Dépassement',
    },
    ctl: { pause: 'Pause', play: 'Lecture', replay: 'Rejouer', hero: 'les agents sur l’affiche', demo: 'les agents sur le fichier', aria: (what, where) => `${what}${NB}: ${where}` },
    file: {
      poster: { name: `Affiche, 120 × 176${NB}cm`, done: ['Prêt à imprimer', 'Trois corrections. Prêt à imprimer.'], layers: { logo: 'Logo', times: 'Horaires', line: 'Ligne', head: 'Accroche', photo: 'Photo' } },
      post: { name: `Post, 1080 × 1080${NB}px`, done: ['Prêt à publier', 'Trois corrections. Prêt à publier.'], layers: { logo: 'Logo', window: 'Fenêtre', times: 'Horaires', cta: 'Appel à l’action', head: 'Accroche' } },
      slide: { name: `Diapo, 800 × 450${NB}px`, done: ['Prêt à présenter', 'Trois corrections. Prêt à présenter.'], layers: { logo: 'Logo', text: 'Texte', chart: 'Graphique', legend: 'Légende', head: 'Titre' } },
    },
    layers: 'Calques', lib: ['Photothèque Duskrail', '4 photos'],
    tools: {
      canva: { go: 'Télécharger', file: 'post-duskrail.png', rows: ['PNG', `1080 × 1080${NB}px`], log: [['layout', 'Proportions du logo rétablies.'], ['color', 'Horaires passés en Nuit, contraste de 13,7:1.'], ['tone', 'Points d’exclamation retirés.']] },
      slides: { go: 'Télécharger', file: 'diapo-duskrail.pptx', rows: ['PowerPoint', '16:9'], log: [['type', 'Titre remis en Fraunces.'], ['color', 'Graphique passé en Nuit et Lampe.'], ['layout', 'Texte replacé dans la grille.']] },
      express: { go: 'Télécharger', file: 'affiche-berlin.pdf', rows: ['PDF pour l’impression', `120 × 176${NB}cm`], log: [['image', `Photo d’origine remise, à 300${NB}ppp.`], ['type', 'Accroche passée en bas de casse.'], ['layout', `Logo agrandi à 331${NB}mm.`]] },
    },
    colon: `${NB}: `,
    form: { ok: `Merci. Ce produit est fictif${NB}: rien n’a été envoyé.`, bad: 'Saisissez votre e-mail professionnel.' },
  },
}[H.lang === 'fr' ? 'fr' : 'en'];

/* ---------- maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const mj = x => { x = clamp(x); return x * x * x * (10 - 15 * x + 6 * x * x); };          // minimum jerk
const out3 = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const in2 = x => { x = clamp(x); return x * x; };
/* a critically damped spring for things that come into place (handles, pickers): no overshoot, settled in 0.25 s */
const pop = dt => dt <= 0 ? 0 : 1 - Math.exp(-dt * 30) * (1 + dt * 30);
const fitts = (D, W) => clamp(.17 + .11 * Math.log2(D / Math.max(W, 6) + 1), .22, .82);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const toLin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
const toS = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
function oklab([r, g, b]) {
  r = toLin(r); g = toLin(g); b = toLin(b);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function rgb([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
    .map(c => Math.round(clamp(toS(clamp(c))) * 255));
}
const mix = (a, b, t) => { const A = oklab(hex(a)), B = oklab(hex(b)); const c = rgb(A.map((v, i) => lerp(v, B[i], t))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); };
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const q = (root, k) => root.querySelector(`[data-el="${k}"]`);
const textLen = (group, str) => { const t = el('text', { x: 0, y: -1000 }, group); t.textContent = str; const L = t.getComputedTextLength(); t.remove(); return L; };
/* the space between the billboard's first two words, kerning included */
const spaceLen = g => { const { bad, rest } = TX.board, w = rest.split(' ')[0]; return textLen(g, `${bad} ${w}`) - textLen(g, bad) - textLen(g, w); };
/* write only what changed: the scenes touch dozens of attributes per frame */
const sa = (n, k, v) => { const c = n._c || (n._c = {}); if (c[k] !== v) { c[k] = v; n.setAttribute(k, v); } };
const ss = (n, k, v) => { const c = n._s || (n._s = {}); if (c[k] !== v) { c[k] = v; n.style[k] = v; } };
const f2 = v => (+v).toFixed(2);
const inBox = (p, b, m = 0) => p && b && p[0] >= b[0] - m && p[0] <= b[0] + b[2] + m && p[1] >= b[1] - m && p[1] <= b[1] + b[3] + m;
const win = (t, a, b) => t >= a && t < b;

/* ---------- the poster sits in the photo: a homography onto the measured face ---------- */
const FACE = [[.093468, .116772], [.91813, .116381], [.918649, .521455], [.093219, .520705]];
/* the print runs .5 px under the frame, as a real backlit print does: its blurred edge then covers the lit edge of the
   face, with no bright rim (measured: no light hairline and no dark line at DPR 1 and 2, from 1024 to 1920) */
const BLEED = .5;
function fit(stage, svgs) {
  const W = stage.clientWidth, Hh = stage.clientHeight;
  if (!W || !Hh) return;
  const P = FACE.map(([x, y], i) => [x * W + (i === 1 || i === 2 ? BLEED : -BLEED), y * Hh + (i > 1 ? BLEED : -BLEED)]);
  /* a composited box with a 3D transform is snapped to whole pixels: keep the box whole and put the fraction in the matrix */
  const bx = Math.floor(Math.min(P[0][0], P[3][0])), by = Math.floor(Math.min(P[0][1], P[1][1]));
  const bw = Math.ceil(Math.max(P[1][0], P[2][0]) - bx), bh = Math.ceil(Math.max(P[2][1], P[3][1]) - by);
  const [x0, y0] = [P[0][0] - bx, P[0][1] - by], [x1, y1] = [P[1][0] - bx, P[1][1] - by], [x2, y2] = [P[2][0] - bx, P[2][1] - by], [x3, y3] = [P[3][0] - bx, P[3][1] - by];
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  const m = [a / bw, d / bw, 0, g / bw, b / bh, e / bh, 0, h / bh, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(7)).join(',');
  svgs.forEach(s => s && Object.assign(s.style, { left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px', transform: `matrix3d(${m})` }));
}

/* ---------- a track: how one expert hand moves, clicks, drags and types ---------- */
class Track {
  constructor(p, t = 0) { this.p0 = this.p = p; this.tIn = this.t = t; this.segs = []; this.pr = []; this.holds = []; this.sh = [[-9, 'arrow']]; this.ev = {}; this.tOut = 1e9; }
  /* an aimed move: Fitts time; the primary movement curves a little and lands short and slightly off, a correction finishes it */
  go(qq, w = 30, o = {}) {
    const p = this.p, dx = qq[0] - p[0], dy = qq[1] - p[1], D = Math.hypot(dx, dy);
    if (D < .5) return this;
    const T = o.T ?? fitts(D, w), ux = dx / D, uy = dy / D, nx = -uy, ny = ux;
    const side = o.side ?? (Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? -1 : 1) : (dy > 0 ? -1 : 1));
    const under = o.under ?? clamp(3 / D + .03, .025, .08);
    const aim = [qq[0] - dx * under + nx * side * D * .01, qq[1] - dy * under + ny * side * D * .01];
    const bow = side * D * (o.bow ?? .07);
    const c = [(p[0] + aim[0]) / 2 + nx * bow, (p[1] + aim[1]) / 2 + ny * bow];
    this.segs.push({ k: 'go', t0: this.t, t1: this.t + T, p0: p, q: qq, aim, c });
    this.t += T; this.p = qq; return this;
  }
  /* a drag keeps the button down; the hand slows down early to place things precisely */
  drag(qq, T, key) {
    const p = this.p;
    this.holds.push([this.t - .05, this.t + T + .04]);
    if (key) { this.ev[key + '0'] = this.t; this.ev[key + '1'] = this.t + T; }
    this.segs.push({ k: 'drag', t0: this.t, t1: this.t + T, p0: p, q: qq });
    this.t += T + .04; this.p = qq; return this;
  }
  wait(s) { this.t += s; return this; }
  mark(k) { this.ev[k] = this.t; return this; }
  click(k, dwell = .1) { this.t += dwell; this.pr.push(this.t); if (k) this.ev[k] = this.t; this.t += .085; return this; }
  dbl(k) { this.pr.push(this.t, this.t + .15); if (k) this.ev[k] = this.t + .15; this.t += .24; return this; }
  keys(key, gaps) { const T = []; gaps.forEach(g => { this.t += g; T.push(this.t); }); this.ev[key] = T; this.t += .04; return this; }
  shift(d) {
    this.t += d; this.tIn += d; if (this.tOut < 1e8) this.tOut += d;
    this.segs.forEach(g => { g.t0 += d; g.t1 += d; }); this.pr = this.pr.map(x => x + d); this.holds.forEach(h => { h[0] += d; h[1] += d; });
    this.sh.forEach(g => { if (g[0] > -5) g[0] += d; });
    for (const k in this.ev) { const v = this.ev[k]; if (Array.isArray(v)) v.forEach((x, i) => { v[i] = x + d; }); else this.ev[k] = v + d; }
    return this;
  }
  insert(at, d) {
    if (!(d > 0)) return this;
    const f = x => x > at + 1e-6 ? x + d : x;
    this.segs.forEach(g => { if (g.t0 >= at - 1e-6) { g.t0 += d; g.t1 += d; } else if (g.t1 > at) g.t1 += d; });
    this.pr = this.pr.map(f); this.holds.forEach(h => { h[0] = f(h[0]); h[1] = f(h[1]); }); this.sh.forEach(g => { g[0] = f(g[0]); });
    for (const k in this.ev) { const v = this.ev[k]; if (Array.isArray(v)) v.forEach((x, i) => { v[i] = f(x); }); else this.ev[k] = f(v); }
    this.t = f(this.t); if (this.tOut < 1e8) this.tOut = f(this.tOut);
    return this;
  }
  shape(s, at = this.t) { this.sh.push([at, s]); this.sh.sort((a, b) => a[0] - b[0]); return this; }
  /* to the spot where it speaks, when that is not where it already stands */
  to(a) { if (a.far > 1) this.go(a.p, 40, { T: clamp(.2 + a.far / 700, .24, .48) }); return this; }
  leave(qq, w = 60) { this.go(qq, w, { under: 0 }); this.tOut = this.t - .32; return this; }
  pos(t) {
    let p = this.p0;
    for (const s of this.segs) {
      if (t < s.t0) break;
      if (t >= s.t1) { p = s.q; continue; }
      const u = (t - s.t0) / (s.t1 - s.t0);
      if (s.k === 'go') {
        const w1 = mj(Math.pow(clamp(u / .82), .88)), w2 = mj((u - .58) / .42);
        const a = [lerp(lerp(s.p0[0], s.c[0], w1), lerp(s.c[0], s.aim[0], w1), w1), lerp(lerp(s.p0[1], s.c[1], w1), lerp(s.c[1], s.aim[1], w1), w1)];
        return [a[0] + (s.q[0] - s.aim[0]) * w2, a[1] + (s.q[1] - s.aim[1]) * w2];
      }
      const w = mj(Math.pow(u, .78));
      return [lerp(s.p0[0], s.q[0], w), lerp(s.p0[1], s.q[1], w)];
    }
    return p;
  }
  at(t) {
    let press = 0;
    for (const p of this.pr) press = Math.max(press, clamp((t - p + .02) / .02) * (1 - clamp((t - p - .07) / .03)));
    for (const [a, b] of this.holds) if (t >= a && t <= b) press = Math.max(press, clamp((t - a) / .03) * (1 - clamp((t - b + .03) / .03)));
    let shape = 'arrow'; for (const [a, s] of this.sh) if (t >= a) shape = s;
    const vis = clamp((t - this.tIn) / .18) * (1 - clamp((t - this.tOut) / .3));
    return { pos: this.pos(t), press, shape, vis, born: t - this.tIn };
  }
}

/* ---------- cursors: a pointer that changes with the job, a name, and a chat bubble that unfolds from the name ---------- */
const CUR = `<svg class="cur" viewBox="-12 -12 24 24"><g class="c-arrow"><path d="M0 0v16.4l4.2-4.1 3 6.7 2.8-1.2-3-6.6h6.1z"/></g>
<g class="c-ibeam"><path d="M-4.2-9h2.6L0-8l1.6-1h2.6v1.8H1V7.2h3.2V9H1.6L0 8l-1.6 1h-2.6V7.2H-1V-7.2h-3.2z"/></g>
<g class="c-nwse"><path transform="rotate(45)" d="M-9.4 0l4.4-4.4v2.8H5v-2.8L9.4 0 5 4.4V1.6H-5v2.8z"/></g>
<g class="c-ew"><path d="M-9.4 0l4.4-4.4v2.8H5v-2.8L9.4 0 5 4.4V1.6H-5v2.8z"/></g></svg>`;
function makeAgent(layer, name) {
  const a = document.createElement('div');
  a.className = 'agent'; a.dataset.shape = 'arrow';
  a.innerHTML = `${CUR}<div class="lab"><b class="nm">${name}</b><span class="msg"><span class="ca"></span><span class="cb"></span></span></div>`;
  layer.appendChild(a);
  return { el: a, cur: a.querySelector('.cur'), lab: a.querySelector('.lab'), nm: a.querySelector('.nm'), msg: a.querySelector('.msg'), ca: a.querySelector('.ca'), cb: a.querySelector('.cb'), name, step: undefined, left: false, W: 0, Hh: 0, tw: 0, th: 0 };
}
/* the size of a bubble for its phrases at a width, read on an agent */
function readChat(A, say, maxW) {
  A.ca.textContent = say?.[0] || ''; A.cb.textContent = say?.[1] || '';
  A.lab.style.width = A.msg.style.width = ''; A.msg.style.maxWidth = maxW + 'px'; A.msg.style.display = say ? '' : 'none';
  const lw1 = sp => { const r = document.createRange(); r.selectNodeContents(sp); let a = 1e9, b = -1e9; for (const q of r.getClientRects()) { a = Math.min(a, q.left); b = Math.max(b, q.right); } return b > a ? b - a : 0; };
  const wa = say ? Math.ceil(lw1(A.ca)) : 0, wb = say ? Math.ceil(lw1(A.cb)) : 0, bare = !(wa || wb);
  const mw = bare ? 0 : Math.max(wa, wb) + 23; if (mw) A.msg.style.width = mw + 'px';
  const tw = A.nm.offsetWidth, th = A.nm.offsetHeight, W = A.lab.offsetWidth, Hh = A.lab.offsetHeight, ha = A.ca.offsetHeight, hb = A.cb.offsetHeight, hm = Math.max(ha, hb);
  return { say, maxW, mw, bare, tw, th, W, Hh, Wa: Math.max(tw, wa + 23), Wb: Math.max(tw, wb + 23), Ha: Hh - (hm - ha), Hb: Hh - (hm - hb) };
}
/* a hand takes the bubble planned for this phrase: nothing is measured while the scene plays */
function setChat(A, s, plan) {
  A.step = s; A.plan = plan;
  const d = plan ? plan.d : readChat(A, null, 200), c = plan?.at || { left: false, up: false, mid: false };
  if (plan) { A.ca.textContent = d.say?.[0] || ''; A.cb.textContent = d.say?.[1] || ''; }
  ss(A.msg, 'display', d.mw ? '' : 'none'); ss(A.msg, 'maxWidth', d.maxW + 'px'); ss(A.msg, 'width', d.mw ? d.mw + 'px' : ''); ss(A.lab, 'width', d.W + 'px');
  Object.assign(A, { W: d.W, Hh: d.Hh, Wa: d.Wa, Wb: d.Wb, Ha: d.Ha, Hb: d.Hb, tw: d.tw, th: d.th, left: c.left, up: c.up, mid: c.mid });
  A.el.classList.toggle('is-left', !!c.left); A.el.classList.toggle('is-up', !!c.up); A.el.classList.toggle('is-mid', !!c.mid);
  if (c.mid) A.el.style.setProperty('--mt', `${c.mt}px`);
}
const hit = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; };
/* below the hand, above it or beside it at five heights, on both sides */
function chatPlaces(W, Hc, wantLeft) {
  const out = [];
  for (const left of [wantLeft, !wantLeft]) {
    const far = left === wantLeft ? 0 : .06;
    out.push({ left, dx: left ? -4 - W : 13, dy: 19, c: far }, { left, up: true, dx: left ? -4 - W : 13, dy: -14 - Hc, c: far + .3 });
    for (const f of [.5, .25, .75, 0, 1]) { const mt = Math.round(-Hc * f + (f ? 2 : -10)); out.push({ left, mid: true, mt, dx: left ? -10 - W : 24, dy: mt, c: far + .08 }); }
  }
  return out;
}
/* the box a hand's name or open bubble takes on screen, from the point it aims at */
const labRect = (x, y, at, W, Hc, full) => { const x0 = x + (at.left ? (at.mid ? -10 : -4) - W : at.mid ? 24 : 13), y0 = y + (at.mid ? at.mt : at.up ? -14 - Hc : 19); return [x0, y0, x0 + W, y0 + Hc]; };
/* a name never sits on a word, not even in passing: it fades out just before and comes back just after, and never shows
   for less than .3 s. T: the times sampled, O: where it would cover one */
const veil = (T, O, dt) => {
  for (let i = 0; i < O.length;) { if (O[i]) { i++; continue; } let k = i; while (k < O.length && !O[k]) k++; if ((k - i) * dt < .3) O.fill(true, i, k); i = k; }
  const bad = T.filter((_, i) => O[i]);
  return t => { let m = 9; for (const b of bad) m = Math.min(m, Math.abs(b - t)); return clamp((m - .05) / .1); };
};
function drawAgent(A, st, x, y, chat) {
  ss(A.el, 'transform', `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`);
  ss(A.el, 'opacity', st.vis.toFixed(3));
  if (A.el.dataset.shape !== st.shape) A.el.dataset.shape = st.shape;
  ss(A.cur, 'transform', st.press ? `scale(${(1 - st.press * .14).toFixed(3)})` : '');
  /* the name tag pops in as the agent joins, then unfolds into the bubble; the bubble eases to the size of each phrase */
  const o = chat.o, f = out3(chat.fix);
  const Wc = lerp(A.Wa ?? A.W, A.Wb ?? A.W, f), Hc = lerp(A.Ha ?? A.Hh, A.Hb ?? A.Hh, f);
  const ix = A.W - (A.tw + (Wc - A.tw) * o), iy = A.Hh - (A.th + (Hc - A.th) * o), born = .86 + .14 * pop(st.born);
  const r = A.left ? `0 0 ${f2(iy)}px ${f2(ix)}px` : `0 ${f2(ix)}px ${f2(iy)}px 0`;
  const u = A.left ? `${f2(iy)}px 0 0 ${f2(ix)}px` : `${f2(iy)}px ${f2(ix)}px 0 0`;
  ss(A.lab, 'clipPath', ix < .2 && iy < .2 ? 'none' : `inset(${A.up ? u : r} round 4px)`);
  ss(A.lab, 'transform', born < .999 ? `scale(${born.toFixed(3)})` : '');
  ss(A.msg, 'transform', A.left && Wc < A.W - .5 ? `translateX(${f2(A.W - Wc)}px)` : '');
  ss(A.msg, 'opacity', (chat.shut ? o : clamp((o - .45) / .55)).toFixed(3));
  ss(A.lab, 'opacity', (chat.tag ?? 1).toFixed(3));
  ss(A.ca, 'opacity', chat.fix > 0 ? '0' : '1'); ss(A.cb, 'opacity', chat.fix > 0 ? (.35 + .65 * chat.fix).toFixed(3) : '0');
}
/* how far a bubble is open, and which of its two phrases shows; box and text close together */
const chatOf = (s, t) => {
  if (!s?.say || s.ev.say0 == null) return { o: 0, fix: 0, shut: false };
  const shut = s.ev.shut ?? 1e9, closing = t >= shut;
  /* a hand that leaves its spot to work closes its bubble (hush0), and opens it again where it reports (say1) */
  if (s.ev.hush0 != null && t >= s.ev.hush0 && t < shut) {
    if (t < s.ev.say1) return { o: 1 - in2((t - s.ev.hush0) / .22), fix: 0, shut: true, tag: 1 - in2((t - s.ev.hush0) / .17) };
    return { o: out3(clamp((t - s.ev.say1) / .3)), fix: 1, shut: false, tag: out3(clamp((t - s.ev.say1) / .16)) };
  }
  return { o: closing ? 1 - in2((t - shut) / .22) : out3(clamp((t - s.ev.say0) / .3)), fix: clamp((t - (s.ev.say1 ?? 1e9)) / .16), shut: closing };
};
/* reading: a phrase stays whole at least 1.2 s, and 0.22 s per word (k); less in the demo, where it also stays in the comments */
const RD = (str, k = .22) => Math.max(k < .2 ? 1.05 : 1.2, k * str.trim().split(/\s+/).filter(w => !/^[«»:%!?;]+$/.test(w)).length);   /* French marks that stand alone are not words */
/* each step gets the time its phrases need, then the next agent speaks once the last bubble has closed */
function pace(steps, k, S) {
  let prev = null;
  steps.forEach(s => {
    const e = s.ev;
    if (s.say && e.say0 != null && e.say1 != null) {
      s.tr.insert(e.say0, e.say0 + .3 + RD(s.say[0], k) - (e.hush0 ?? e.say1));
      if (e.shut != null) s.tr.insert(e.say1, e.say1 + .16 + RD(s.say[1], k) - e.shut);
    }
    if (prev && e.say0 != null) { let d = prev.ev.shut + .08 - e.say0; if (prev.ev.pclose != null && e.pclose != null) d = Math.max(d, prev.ev.pclose + .1 - e.sel);
      /* where the view travels to the next agent, the hand lands once it has arrived */
      if (S?.travel?.()) d = Math.max(d, prev.ev.shut + S.travel() - (e.sel ?? e.edit)); s.tr.shift(d);
      /* two hands never cross: the next one waits until its name clears the bubble still being read */
      for (let i = 0; S && i < 30 && S.tangled(prev, s); i++) s.tr.shift(.04); }
    prev = s;
  });
  return steps;
}

/* ---------- a small picker, laid out in fixed pixels so the hands can aim at its items ----------
   two: its values side by side; dock: on a phone, the same across the foot of the canvas, like the photo library;
   line: where there is little room, the colours and the value on one line */
const PK = { w: 228, pad: 14, head: 20, gap: 12, row: 30, sw: 26, swg: 10, cap: 18 };
function pickerLayout(spec) {
  const items = {}, w = spec.w || PK.w;
  if (spec.line) { spec.rows[0].items.forEach((it, i) => { items[it.id] = [12 + i * (PK.sw + 8), 12, PK.sw, PK.sw]; }); return { w: 258, h: 50, items }; }
  if (spec.two) {
    let y = 12 + PK.head + 8; const cw = (w - 2 * PK.pad + 8) / 2;
    spec.rows.filter(r => r.type === 'val').forEach((r, i) => { r.y = y; items[r.id] = [PK.pad - 6 + i * (cw + 4), y, cw, PK.row]; });
    if (spec.rows[0].type === 'val') y += PK.row + 8;
    spec.rows.forEach(r => r.items?.forEach((it, i) => { items[it.id] = r.type === 'sw' ? [PK.pad + i * (PK.sw + PK.swg), y, PK.sw, PK.sw] : [PK.pad - 6 + i * (cw + 4), y, cw, 32]; }));
    return { w, h: y + (spec.rows.some(r => r.type === 'sw') ? PK.sw : 32) + 12, items };
  }
  let y = PK.pad + PK.head + PK.gap;
  spec.rows.forEach(r => {
    r.y = y;
    if (r.type === 'val') { items[r.id] = [PK.pad - 6, y, PK.w - 2 * PK.pad + 12, PK.row]; y += PK.row + 6; }
    else if (r.type === 'sw') { const y2 = y + (r.cap ? PK.cap + 8 : 0); r.items.forEach((it, i) => { items[it.id] = [PK.pad + i * (PK.sw + PK.swg), y2, PK.sw, PK.sw]; }); y = y2 + PK.sw + 12; }
    else if (r.type === 'seg') { const n = r.items.length, w = (PK.w - 2 * PK.pad) / n; r.items.forEach((it, i) => { items[it.id] = [PK.pad + i * w, y, w, 32]; }); y += 32 + 12; }
    else if (r.type === 'list') { r.items.forEach((it, i) => { items[it.id] = [PK.pad - 6, y + i * 32, PK.w - 2 * PK.pad + 12, 32]; }); y += r.items.length * 32 + 12; }
  });
  return { w, h: y - 12 + PK.pad, items };
}
class Picker {
  constructor(layer) { this.el = document.createElement('div'); this.el.className = 'picker'; this.el.setAttribute('aria-hidden', 'true'); layer.appendChild(this.el); this.key = ''; this.n = {}; }
  draw(p) {
    if (!p) { if (this.warm) return; ss(this.el, 'opacity', '0'); ss(this.el, 'visibility', 'hidden'); return; }
    const spec = p.spec;
    const key = spec.key + (spec.w || '') + (spec.line ? 'l' : '');
    if (key !== this.key) {
      this.key = key; const L = pickerLayout(spec); this.L = L; let h = spec.line ? '' : `<p class="pk-head" style="top:${spec.two ? 12 : PK.pad}px">${spec.head}</p>`;
      this.el.classList.toggle('is-dock', !!spec.dock); this.el.classList.toggle('is-two', !!spec.two); this.el.classList.toggle('is-tight', !!spec.two && spec.w < 316); ss(this.el, 'width', L.w + 'px');
      if (spec.hv) h += `<p class="pk-hv" data-i="${spec.hv}" style="top:${spec.line ? 15 : PK.pad}px"><span class="pk-sw"></span><span class="pk-a"></span></p>`;
      spec.rows.forEach(r => {
        if (r.type === 'val') h += `<div class="pk-val" data-i="${r.id}" style="left:${L.items[r.id][0]}px;top:${r.y}px;width:${L.items[r.id][2]}px;height:${PK.row}px"><span class="pk-sw"></span><span class="pk-a"></span><span class="pk-b"></span></div>`;
        if (r.type === 'sw') { if (r.cap && !spec.two) h += `<p class="pk-cap" style="top:${r.y}px">${r.cap}</p>`; r.items.forEach(it => { const b = L.items[it.id]; h += `<span class="pk-chip" data-i="${it.id}" style="left:${b[0]}px;top:${b[1]}px;background:${it.c}"></span>`; }); }
        if (r.type === 'seg') r.items.forEach(it => { const b = L.items[it.id]; h += `<span class="pk-seg" data-i="${it.id}" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px">${it.label}</span>`; });
        if (r.type === 'list') r.items.forEach(it => { const b = L.items[it.id]; h += `<span class="pk-item" data-i="${it.id}" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;${it.font ? 'font-family:' + it.font : ''}">${it.label}</span>`; });
      });
      this.el.innerHTML = h; ss(this.el, 'height', L.h + 'px'); this.n = {};
      this.el.querySelectorAll('[data-i]').forEach(n => { this.n[n.dataset.i] = n; });
    }
    ss(this.el, 'visibility', 'visible');
    ss(this.el, 'opacity', p.a.toFixed(3));
    /* docked, it rises out of the foot of the canvas, cut at its edge */
    const up = (1 - p.a) * (spec.dock ? 18 : 6);
    ss(this.el, 'transform', `translate3d(${p.x.toFixed(1)}px,${(p.y + up).toFixed(1)}px,0)`);
    ss(this.el, 'clipPath', spec.dock ? `inset(-2px 0 ${up.toFixed(1)}px)` : '');
    for (const id in this.n) { const n = this.n[id]; n.classList.toggle('is-hover', p.hover === id); n.classList.toggle('is-sel', (p.sel || []).includes(id)); }
    if (spec.hv && p.vals?.[spec.hv]) { const n = this.n[spec.hv], v = p.vals[spec.hv]; ss(n.querySelector('.pk-sw'), 'background', v.sw); const a = n.querySelector('.pk-a'); const s = v.b || v.a; if (a.textContent !== s) a.textContent = s; }
    (spec.rows || []).forEach(r => { if (r.type === 'val') { const n = this.n[r.id], v = p.vals?.[r.id]; if (v) { ss(n.querySelector('.pk-sw'), 'background', v.sw); const a = n.querySelector('.pk-a'), b = n.querySelector('.pk-b'); if (a.textContent !== v.a) a.textContent = v.a; if (b.textContent !== v.b) b.textContent = v.b; } } });
  }
}

/* the true width of a label in em, measured once per word (figures all have the width of a zero) */
const EM = {};
function emOf(parent, text, word) {
  const key = word ? text : '0'.repeat(text.length);
  if (EM[key] == null) { const g = el('g', { class: 'ui-lab ' + (word ? 'word' : '') }, parent), t = el('text', { 'font-size': 100, x: 0, y: -9000 }, g); t.textContent = key; EM[key] = t.getComputedTextLength() / 100; g.remove(); }
  return EM[key];
}
/* ---------- what an agent draws on the file: hover, selection with handles, text selection, caret, marquee, redlines ---------- */
class Overlay {
  constructor(parent) {
    const g = this.g = el('g', {}, parent);
    this.grid = el('g', {}, g);
    this.hov = el('rect', { class: 'ui-hov' }, g);
    this.mq = el('rect', { class: 'ui-mq' }, g);
    this.hl = el('rect', { class: 'ui-hl' }, g);
    this.sel = el('rect', { class: 'ui-sel' }, g);
    this.hs = [0, 1, 2, 3, 4, 5, 6, 7].map(() => el('rect', { class: 'ui-h' }, g));
    this.caret = el('line', { class: 'ui-caret' }, g);
    this.guides = el('g', {}, g);
    this.red = el('g', {}, g);
    this.labs = el('g', {}, g);
    this.name = el('text', { class: 'ui-name' }, g);
  }
  rect(n, b, a) { if (!b || !a) { ss(n, 'opacity', '0'); return; } sa(n, 'x', f2(b[0])); sa(n, 'y', f2(b[1])); sa(n, 'width', f2(Math.max(0, b[2]))); sa(n, 'height', f2(Math.max(0, b[3]))); ss(n, 'opacity', (+a).toFixed(3)); }
  label(n, text, cx, cy, fs, kk, cls, anchor = 'c') {
    let r = n.firstChild, tx = n.lastChild;
    if (!r) { r = el('rect', {}, n); tx = el('text', {}, n); }
    const pad = 8 / kk, w = this.em(String(text), cls) * fs + 2 * pad, x = anchor === 'l' ? cx : anchor === 'r' ? cx - w : cx - w / 2;
    if (tx.textContent !== String(text)) tx.textContent = text;
    sa(n, 'class', 'ui-lab ' + (cls || ''));
    sa(tx, 'font-size', f2(fs)); sa(r, 'x', f2(x)); sa(r, 'y', f2(cy - fs * .78)); sa(r, 'width', f2(w)); sa(r, 'height', f2(fs * 1.55)); sa(r, 'rx', f2(2 / kk));
    sa(tx, 'x', f2(x + pad)); sa(tx, 'y', f2(cy + fs * .36));
  }
  em(text, cls) { return emOf(this.labs, text, /word/.test(cls)); }
  draw(s, kk) {
    const fs = 15.2 / kk;   /* labels and names on the file read at 15 px, like the rest of the page (the poster plane is .4 % smaller on screen) */
    this.rect(this.hov, s.hover, s.hover ? 1 : 0);
    this.rect(this.mq, s.mq, s.mq ? 1 : 0);
    this.rect(this.hl, s.hl, s.hl ? 1 : 0);
    const sel = s.sel, pad = 2 / kk;
    if (sel) {
      const b = sel.box, X = [b[0] - pad, b[0] + b[2] / 2, b[0] + b[2] + pad], Y = [b[1] - pad, b[1] + b[3] / 2, b[1] + b[3] + pad];
      this.rect(this.sel, [X[0], Y[0], X[2] - X[0], Y[2] - Y[0]], sel.a ?? 1);
      const hs = 7 / kk * (.5 + .5 * (sel.hp ?? 1));
      [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]].forEach(([i, j], n) => {
        const h = this.hs[n];
        if (!sel.handles || ((sel.corners || b[2] * kk < 52 || b[3] * kk < 30) && (i === 1 || j === 1))) { ss(h, 'opacity', '0'); return; }
        this.rect(h, [X[i] - hs / 2, Y[j] - hs / 2, hs, hs], (sel.a ?? 1) * clamp((sel.hp ?? 1) * 3));
      });
    } else { this.rect(this.sel, null, 0); this.hs.forEach(h => ss(h, 'opacity', '0')); }
    if (s.caret) { const [x, y0, y1, a] = s.caret; sa(this.caret, 'x1', f2(x)); sa(this.caret, 'x2', f2(x)); sa(this.caret, 'y1', f2(y0)); sa(this.caret, 'y2', f2(y1)); ss(this.caret, 'opacity', String(a)); } else ss(this.caret, 'opacity', '0');
    /* layout grid of the file, when the agent needs it */
    if (s.cols && !this.grid.firstChild) { const [x0, y0, w, h, n, gut] = s.cols, cw = (w - (n - 1) * gut) / n; for (let i = 0; i < n; i++) el('rect', { class: 'ui-col', x: f2(x0 + i * (cw + gut)), y: y0, width: f2(cw), height: h }, this.grid); }
    ss(this.grid, 'opacity', String(s.gridA || 0));
    /* guides and redlines */
    const G = s.guides || [];
    while (this.guides.childNodes.length < G.length) el('path', { class: 'ui-guide' }, this.guides);
    [...this.guides.childNodes].forEach((n, i) => { const g = G[i]; if (!g) { ss(n, 'opacity', '0'); return; } const tk = 3 / kk; sa(n, 'd', `M${f2(g[0])} ${f2(g[1])}L${f2(g[2])} ${f2(g[3])}M${f2(g[0] - tk)} ${f2(g[1] - tk)}l${f2(tk * 2)} ${f2(tk * 2)}m0 ${f2(-tk * 2)}l${f2(-tk * 2)} ${f2(tk * 2)}M${f2(g[2] - tk)} ${f2(g[3] - tk)}l${f2(tk * 2)} ${f2(tk * 2)}m0 ${f2(-tk * 2)}l${f2(-tk * 2)} ${f2(tk * 2)}`); ss(n, 'opacity', '1'); });
    const R = s.red || [];
    while (this.red.childNodes.length < R.length) el('path', { class: 'ui-red' }, this.red);
    while (this.labs.childNodes.length < R.length + 1) el('g', {}, this.labs);
    [...this.red.childNodes].forEach((n, i) => {
      const r = R[i]; if (!r) { ss(n, 'opacity', '0'); return; }
      const tick = 4 / kk, vert = Math.abs(r.x1 - r.x2) < .02;
      sa(n, 'd', vert ? `M${f2(r.x1)} ${f2(r.y1)}V${f2(r.y2)}M${f2(r.x1 - tick)} ${f2(r.y1)}h${f2(tick * 2)}M${f2(r.x1 - tick)} ${f2(r.y2)}h${f2(tick * 2)}` : `M${f2(r.x1)} ${f2(r.y1)}H${f2(r.x2)}M${f2(r.x1)} ${f2(r.y1 - tick)}v${f2(tick * 2)}M${f2(r.x2)} ${f2(r.y1 - tick)}v${f2(tick * 2)}${r.lead ? `M${f2(r.x2)} ${f2(r.y1)}h${f2(r.lead)}` : ''}`);
      n.classList.toggle('ok', !!r.ok); ss(n, 'opacity', String(r.a ?? 1));
    });
    [...this.labs.childNodes].forEach((n, i) => {
      const r = R[i];
      if (r) { this.label(n, r.label, r.lx ?? (r.x1 + r.x2) / 2, r.ly ?? (r.y1 + r.y2) / 2, fs, kk, r.ok ? 'ok' : '', r.anchor); ss(n, 'opacity', String(r.a ?? 1)); }
      else if (i === R.length && s.size) { this.label(n, s.size.text, s.size.x, s.size.y, fs, kk, 'size ' + (s.size.cls || ''), s.size.anchor); ss(n, 'opacity', String(s.size.a ?? 1)); }
      else ss(n, 'opacity', '0');
    });
    if (s.name) { const [txt, x, y, a] = s.name; if (this.name.textContent !== txt) this.name.textContent = txt; sa(this.name, 'x', f2(x)); sa(this.name, 'y', f2(y)); sa(this.name, 'font-size', f2(fs)); ss(this.name, 'opacity', String(a)); } else ss(this.name, 'opacity', '0');
  }
}

/* shared pieces of an agent's state */
const selS = (t, a, b, box, o = {}) => win(t, a, b) ? { box, hp: pop(t - a), handles: o.handles !== false, corners: o.corners, a: o.a ?? 1 } : null;
const caretBlink = (t, last) => (t - last < .5 || Math.floor((t - last - .5) / .53) % 2 === 1) ? 1 : 0;

/* ---------- a scene: agents with their tracks, rendered from t ---------- */
class Scene {
  constructor(o) {
    Object.assign(this, o);
    this.ui.innerHTML = '';
    this.agents = {};
    this.layer.querySelectorAll('.agent:not(.is-probe), .picker').forEach(n => n.remove());
    this.picker = new Picker(this.layer);
    this.probe = this.layer._probe || (this.layer._probe = makeAgent(this.layer, '')); this.probe.el.classList.add('is-probe');
    this.layout();
  }
  frame() {
    const r = this.svg.getBoundingClientRect(), L = this.layer.getBoundingClientRect();
    this.k = r.width / this.vbw; this.ky = r.height / this.vbh;
    this.ox = r.left - L.left; this.oy = r.top - L.top; this.lw = L.width; this.lh = L.height;
  }
  /* tracks are rebuilt on resize: positions in the picker depend on pixels, times never do */
  layout() {
    /* the file goes back to its first state, so the places are always read on the same drawing */
    this.steps?.forEach(s => s.edit?.(-1));
    this.prep?.(); this.frame();
    /* a logo is read like a word: nothing covers it either */
    this.words = [...this.svg.querySelectorAll('text, use[href="#dr-logo"]')].map(n => { const r = n.getBoundingClientRect(), L = this.layer.getBoundingClientRect(), a = this.toFile(r.left - L.left, r.top - L.top); return [a[0], a[1], r.width / this.k, r.height / this.ky]; }).filter(b => b[2] * this.k > 1);
    /* so is the name above it */
    const nm = this.svg.parentNode.querySelector('.sheet-name');
    if (nm) { const r = nm.getBoundingClientRect(), L = this.layer.getBoundingClientRect(), a = this.toFile(r.left - L.left, r.top - L.top); if (r.width) this.words.push([a[0], a[1], r.width / this.k, r.height / this.ky]); }
    this.steps = this.build(this);
    if (this.paced !== false) pace(this.steps.filter(z => z.agent), this.read, this);
    if (this.finish) this.steps.push(this.finish(this));
    this.ui.innerHTML = '';
    this.steps.forEach(s => { s.ov = new Overlay(this.ui); if (s.agent && !this.agents[s.agent]) this.agents[s.agent] = makeAgent(this.layer, s.agent); });
    for (const n in this.agents) this.agents[n].step = undefined;
    /* names in passing: speak() places the open bubbles, this looks after the closed ones */
    const hard = this.words.map(b => this.pxBox(b)).concat(this.keepOff?.() || []);
    this.steps.forEach(s => { if (!s.talk) return; const T = [], dt = .03; for (let t = s.tr.tIn; t < s.tr.t; t += dt) T.push(t);
      s.seen = veil(T, T.map(t => { const c = chatOf(s, t), plan = this.planOf(s, t), d = plan.d, out = c.shut, st = s.tr.at(t); if (!plan.quiet && c.o > .1 && !out || st.vis < .1) return false;
        const [x, y] = this.toPx(st.pos), big = out && !plan.quiet && c.o > .1, r = labRect(x, y, plan.at || {}, big ? d.W : d.tw, big ? d.Hh : d.th); return hard.some(k => hit(k, [r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3]) > 0); }), dt); });
    const ends = this.steps.map(s => Math.max(s.tr.t, s.end ?? 0));
    this.total = Math.max(...ends, this.tail ?? 0) + (this.pad ?? .6);
  }
  toPx(p) { return [this.ox + p[0] * this.k, this.oy + p[1] * this.ky]; }
  toFile(x, y) { return [(x - this.ox) / this.k, (y - this.oy) / this.ky]; }
  pxBox(b) { const a = this.toPx(b); return [a[0], a[1], a[0] + b[2] * this.k, a[1] + b[3] * this.ky]; }
  /* the box of a label drawn on the file, in the file's units */
  labBox(text, word, cx, cy, anchor = 'c') { const w = (emOf(this.ui, String(text), word) * 15.2 + 16) / this.k, h = 23.6 / this.k; return [anchor === 'l' ? cx : anchor === 'r' ? cx - w : cx - w / 2, cy - 11.9 / this.k, w, h]; }
  /* the first place where a label hides no word and stays in the frame */
  labAt(text, word, places) {
    const W = this.words.map(b => this.pxBox(b)).concat(this.keepOff?.() || []);
    const cost = p => { const r = this.pxBox(this.labBox(text, word, p.lx, p.ly, p.anchor)); return W.reduce((n, k) => n + hit(r, k), 0) + (r[0] < 2 || r[2] > this.lw - 2 || r[1] < 2 || r[3] > this.lh - 2 ? 1e5 : 0); };
    return places.find(p => cost(p) < 1) || places.map(p => [cost(p), p]).sort((a, b) => a[0] - b[0])[0][1];
  }
  dims(who, say, w) {
    const key = `${who}|${say ? say.join('|') : ''}|${w}`, S = this.layer._sizes?.w === innerWidth ? this.layer._sizes : (this.layer._sizes = { w: innerWidth });
    if (!S[key]) { this.probe.nm.textContent = who; S[key] = readChat(this.probe, say, w); }
    return S[key];
  }
  /* where a hand speaks: the spot nearest to p where its bubble hides no word, no measure, nothing it speaks of, and stays
     in the frame. clear: more boxes it keeps off; soft: what it would rather not cover; when no spot is free the agent
     keeps its name only, and its phrase reads in the comments beside the file */
  speak(p, who, say, o = {}) {
    const c = this.toPx(p), hard = [...this.words, ...(o.clear || [])].map(b => this.pxBox(b)).concat(this.keepOff?.() || []), soft = (o.soft || []).map(b => this.pxBox(b));
    const top = this.top?.() ?? 4, maxW = this.chatW?.(this) ?? 250, on = b => hard.some(k => hit(b, k) > 0), cx = [c[0] - 2, c[1] - 2, c[0] + 13, c[1] + 20];
    const search = (list, far) => {
      let best = null;
      for (const R of [0, 26, 44, 66, 92, 122, 156, 196, 240]) {
        if (R > far || (best && best.cost < R / 90)) break;
        for (let i = 0, n = R ? 20 : 1; i < n; i++) {
          const x = c[0] + R * Math.cos(i / n * 6.2832), y = c[1] + R * Math.sin(i / n * 6.2832);
          if (R && (x < 6 || x > this.lw - 20 || y < top || y > this.lh - 24 || on([x - 3, y - 3, x + 14, y + 21]))) continue;
          for (const [d, dc] of list) for (const at of chatPlaces(d.W, d.Hh, o.side === 'l')) {
            const b = [x + at.dx, y + at.dy, x + at.dx + d.W, y + at.dy + d.Hh];
            if (b[0] < 4 || b[2] > this.lw - 4 || b[1] < top || b[3] > this.lh - 4 || on([b[0] - 5, b[1] - 4, b[2] + 5, b[3] + 4])) continue;
            let cost = R / 90 + at.c + dc + (R ? 0 : on(cx) ? .6 : 0);
            for (const k of soft) cost += hit(b, k) / (d.W * d.Hh) * (o.softW ?? .5);
            if (!best || cost < best.cost) best = { cost, p: this.toFile(x, y), d, at, d0: R };
          }
        }
      }
      return best;
    };
    const L = [maxW, Math.round(maxW * .82), Math.round(maxW * 1.35), 148].filter(w => w < this.lw - 24).map((w, i) => [this.dims(who, say, w), i * .05]), tag = this.dims(who, null, maxW);
    const a = (!L.length || L[0][0].bare ? null : search(L, 240)) || search([[tag, 0]], 92);
    return a ? { p: a.p, d: a.d, at: a.at, far: a.d0, quiet: !a.d.mw } : { p, d: tag, at: null, far: 0, quiet: true, hide: true };
  }
  /* what a hand covers at t: its pointer, and its name or its open bubble */
  covers(s, t) {
    const st = s.tr.at(t); if (st.vis < .25 || !s.talk) return null;
    const plan = this.planOf(s, t), c = plan.quiet ? { o: 0, tag: chatOf(s, t).tag } : chatOf(s, t), open = c.o > .25, [x, y] = this.toPx(st.pos), at = plan.at || {}, d = plan.d;
    return { open, hand: [x - 2, y - 2, x + 13, y + 20], lab: (c.tag ?? 1) < .2 ? null : open ? labRect(x, y, at, d.W, d.Hh) : labRect(x, y, at, d.tw, d.th) };
  }
  planOf(s, t) { return s.talk?.[s.ev.hush0 != null && t >= s.ev.hush0 + .24 ? 1 : 0] || s.talk?.[0] || null; }
  tangled(a, b) {
    for (let t = b.tr.tIn; t < a.tr.t; t += .04) { const A = this.covers(a, t), B = this.covers(b, t); if (!A || !B || !(A.open || B.open)) continue;
      const g = r => r && [r[0] - 6, r[1] - 6, r[2] + 6, r[3] + 6];
      if (A.open && A.lab && ((B.lab && hit(g(A.lab), B.lab)) || hit(g(A.lab), B.hand)) || B.open && B.lab && ((A.lab && hit(g(B.lab), A.lab)) || hit(g(B.lab), A.hand))) return true; }
    return false;
  }
  render(t, pinned = false) {
    this.preRender?.(t, pinned);
    /* the file only moves on a phone, with the camera: elsewhere its place is read when it is laid out, never per frame */
    if (this.moves?.() !== false) this.frame();
    const kk = this.k, T = pinned ? 1e6 : t;
    this.steps.forEach(s => s.edit?.(T));
    let pk = null;
    this.steps.forEach(s => {
      const st = pinned ? (s.pinned?.() || {}) : s.ui(t, s.tr.at(t).pos);
      s.ov.draw(st, kk);
      if (st.pick) pk = st.pick;
    });
    this.picker.draw(pk);
    for (const name in this.agents) {
      const A = this.agents[name], s = this.steps.find(z => z.agent === name);
      const st = pinned ? { pos: s.tr.p, press: 0, shape: 'arrow', vis: 0, born: 1 } : s.tr.at(t), [x, y] = this.toPx(st.pos);
      /* a step that falls silent (hush0) and reports later has its own place for the second phrase */
      const plan = pinned ? null : this.planOf(s, t);
      if (A.step !== (pinned ? null : s) || A.plan !== plan) setChat(A, pinned ? null : s, plan);
      const chat = pinned ? { o: 0, fix: 0 } : chatOf(s, t);
      if (plan?.quiet) { chat.o = 0; chat.shut = false; if (plan.hide && t >= (s.ev.sel ?? 0) && t < s.ev.shut) chat.tag = 0; }
      if (s?.seen && !pinned && (chat.o < .1 || chat.shut)) chat.tag = (chat.tag ?? 1) * s.seen(t);
      if (this.roof && !pinned && plan && (chat.o < .1 || chat.shut)) chat.tag = (chat.tag ?? 1) * clamp((labRect(x, y, plan.at || {}, plan.d.tw, plan.d.th)[1] - this.roof()) / 14);
      drawAgent(A, st, x, y, chat);
    }
    this.onRender?.(t, pinned);
  }
}

/* ---------- the billboard: three agents correct Duskrail's poster, then the file is approved ---------- */
function heroSteps(board, S) {
  const bad = q(board, 'w-bad'), good = q(board, 'w-good'), rest = q(board, 'w-rest'), l2 = q(board, 'w-2'), logo = q(board, 'logo');
  const sunBad = q(board, 'sun-bad'), sunGood = q(board, 'sun-good');
  const g = bad.parentNode, x0 = 44, base = 132;
  const B = TX.board, wBad = textLen(g, B.bad), sp = spaceLen(g), wRest = textLen(g, B.rest);
  const W = [0, ...B.good.split('').map((_, i) => textLen(g, B.good.slice(0, i + 1)))], N = B.good.length;
  good.removeAttribute('opacity');
  const bb = bad.getBBox(), b2 = l2.getBBox(), dep = board.querySelector('.dr-text text').getBBox();
  const layer = n => { const w1 = (n < 0 ? wBad : W[n]) + sp + wRest; return [x0, bb.y, Math.max(w1, b2.x + b2.width - x0), b2.y + b2.height - bb.y]; };
  const narrow = S.lw < 700;
  const steps = [];
  if (!board._lines) board._lines = W.map((_, n) => {
    const ln = el('g', { 'aria-hidden': 'true' }, g); ln.style.opacity = 0;
    const word = el('text', { x: x0, y: base }, ln); word.textContent = n ? B.good.slice(0, n) : B.bad;
    const r2 = el('text', { x: (x0 + (n ? W[n] : wBad) + sp).toFixed(2), y: base }, ln); r2.textContent = B.rest;
    return ln; });
  const lines = board._lines;

  /* Tone: selects the headline, double-clicks the banned word, moves the hand away (its bubble clears the departure
     time under the headline) and retypes it */
  {
    const tr = new Track([-70, 380], 0);
    tr.go([bb.x + bb.width * .62, bb.y + bb.height * .64], bb.height).click('sel', .1).wait(.12).dbl('edit').shape('ibeam', tr.ev.edit).wait(.1);
    /* everything the headline will be while it is retyped */
    const all = [x0, bb.y, Math.max(wBad, W[N]) + sp + wRest, b2.y + b2.height - bb.y];
    const a1 = S.speak([Math.max(196, dep.x + dep.width - 4), 232], TX.who.tone, TX.hero.tone, { clear: [all] });
    tr.shape('arrow', tr.t + .12).go(a1.p, 40, { T: .34 }).mark('say0').wait(.6)
      .keys('k', B.gaps).wait(.3).mark('say1').wait(.85).mark('esc').wait(.2).mark('desel').mark('shut').wait(.05).leave([-60, 400]);
    const e = tr.ev, K = e.k;
    const typed = t => K.filter(x => t >= x).length;
    steps.push({ agent: TX.who.tone, tr, ev: e, say: TX.hero.tone, talk: [a1],
      /* each typing state is its own line, drawn once and never moved */
      edit(t) { const n = typed(t); if (this._n === n) return; this._n = n;
        bad.style.opacity = 0; good.style.opacity = 0; rest.style.opacity = 0;
        lines.forEach((ln, i) => { ln.style.opacity = i === n ? 1 : 0; }); },
      ui(t, p) {
        const n = typed(t), box = layer(n ? n : -1), last = n ? K[n - 1] : e.edit;
        const sel = selS(t, e.sel, e.desel, box, { handles: !win(t, e.edit, e.esc) }); if (sel) sel.hp = t >= e.esc ? pop(t - e.esc) : pop(t - e.sel);
        return {
          hover: t < e.sel && inBox(p, box, 2) ? box : null, sel,
          hl: win(t, e.edit, K[0]) ? [bb.x - 1, bb.y + 3, wBad + 2, bb.height - 4] : null,
          caret: win(t, K[0], e.esc) ? [x0 + W[n] + 2.5, base - 52, base + 12, caretBlink(t, last)] : null,
        };
      } });
  }
  /* Colour: clicks the setting sun, opens the fill beside it, hovers the document colours and picks Lamp */
  const sun = [923, 138, 124, 62];
  {
    S.look?.(985);
    const sunL = S.k > .55 ? [S.labBox('41 × 21 cm', false, 985, 138 - 16 / S.k)] : [];
    const tr = new Track([1262, 410], 0), a1 = S.speak([1003, 172], TX.who.color, [TX.hero.color[0]], { clear: [sun, ...sunL], side: narrow ? 'r' : 'l' });
    tr.go([1003, 172], 50).click('sel', .09).to(a1).mark('say0').wait(.12).mark('hush0').wait(.04);
    const spec = HERO_FILL(); let L = pickerLayout(spec); const foot = S.oy + 330.4 * S.ky + 14;   /* 14: the frame of the box */
    if (narrow && foot + L.h > S.lh - 6) { spec.line = true; L = pickerLayout(spec); }
    const pw = L.w / S.k, ph = L.h / S.ky;
    let ax = sun[0] - 10 / S.k - pw, ay = sun[1] - 24 / S.ky;
    /* on a phone the camera frames the sun: the picker lies under the board, inside the frame; elsewhere too when a longer
       headline reaches its place */
    const under = [985 - pw / 2, (Math.min(foot, S.lh - 6 - L.h) - S.oy) / S.ky], off = S.words.map(b => S.pxBox(b)).concat(S.keepOff());
    const hides = (x, y) => { const r = S.pxBox([x, y, pw, ph]); return off.reduce((n, b) => n + hit(r, b), 0); };
    if (narrow || S.k < .62 || hides(ax, ay) > hides(...under)) [ax, ay] = under;
    const it = L.items.lamp, lamp = [ax + (it[0] + it[2] / 2) / S.k, ay + (it[1] + it[3] / 2) / S.ky];
    const a2 = S.speak(lamp, TX.who.color, ['', TX.hero.color[1]], { clear: [sun, ...sunL], side: narrow ? 'r' : 'l' });
    tr.go(lamp, 26, { T: .46 }).wait(.24).click('pick', 0).wait(.3).mark('pclose').wait(.12).to(a2).mark('say1').wait(.62).mark('shut').wait(.14).mark('desel').wait(.05).leave([1250, 430]);
    const e = tr.ev;
    steps.push({ agent: TX.who.color, tr, ev: e, say: TX.hero.color, talk: [a1, a2],
      edit(t) { const a = clamp((t - e.pick) / .1); if (this._a === a) return; this._a = a; sunBad.style.opacity = a >= 1 ? 0 : 1; sunGood.style.opacity = a; },
      ui(t, p) {
        const open = clamp((t - e.hush0 - .16) / .14) * (1 - clamp((t - e.pclose) / .14));
        let pick = null;
        if (open > 0) {
          const [px, py] = S.toPx([ax, ay]), rel = [(p[0] - ax) * S.k, (p[1] - ay) * S.ky];
          const hov = Object.keys(L.items).find(id => inBox(rel, L.items[id])) || null, done = t >= e.pick;
          pick = { spec, a: out3(open), x: px, y: py, hover: hov, sel: done ? ['lamp'] : [],
            vals: { fill: done ? { sw: '#F09A3A', a: 'F09A3A' } : { sw: 'url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAUCAIAAADDbMD2AAAAM0lEQVR42kXIyQ0AIAwDQctdUj5VkANhHomUl8cL7UV4Eh5E5Nizf9svYSKOak2EvXH1DyWgJ5RFKxb8AAAAAElFTkSuQmCC) 0 0/100% 100%', a: TX.panel.gradient } } };
        }
        return {
          hover: t < e.sel && inBox(p, sun) ? sun : null,
          sel: selS(t, e.sel, e.desel, sun),
          size: win(t, e.sel, e.desel) && S.k > .55 ? { text: '41 × 21 cm', x: sun[0] + sun[2] / 2, y: sun[1] - 16 / S.k } : null,
          pick,
        };
      } });
  }
  /* Layout: lassoes the logo, reads the clear space, drags it until it snaps to the margins */
  const cm = u => Math.round(u * 400 / 1197);
  {
    S.look?.(1060);
    const L0 = [1032, 9, 152, 25.8], dest = [1001, 44], L1 = [dest[0], dest[1], L0[2], L0[3]];
    /* the hand comes in and leaves by the right edge, under the header */
    const edge = 1197 + (S.lw - S.ox - 1197 * S.k) / S.k + 30, tr = new Track([narrow ? 1240 : edge, narrow ? -60 : 72], 0);
    /* the measure to the right edge is read on the wall beside the box; where the wall is too narrow, under the logo */
    const wall = !narrow && (S.lw - S.ox) / S.k - 1197 > 84 / S.k;
    const labR = b => wall ? { lx: 1197 + 16 / S.k, ly: b[1] + b[3] / 2, anchor: 'l', lead: 16 / S.k } : { lx: 1197 - 6 / S.k, ly: b[1] + b[3] + 24 / S.k, anchor: 'r' };
    const topY = y => Math.min(y / 2, y - 15 / S.k);
    const marks = b => { const r = labR(b); return [b, S.labBox(`${NB}${NB}${NB}cm`, false, b[0] + b[2] / 2 - 10 / S.k, topY(b[1]), 'r'), S.labBox(`${NB}${NB}${NB}cm`, false, r.lx, r.ly, r.anchor)]; };
    /* the hand steps aside to talk, so its bubble never sits on the measures; it closes while the hand works and opens
       again to report */
    const a1 = S.speak([1016, 60], TX.who.layout, [TX.hero.layout[0]], { clear: [sun, ...marks(L0)], side: 'l' });
    tr.go([1192, 3], 20).drag([1016, 60], .34, 'mq').mark('sel').wait(.05).to(a1).mark('say0').wait(.12).mark('hush0')
      .go([narrow ? 1046 : 1104, wall ? 26 : 13], 34, { T: .38 }).wait(.3);
    const grab = tr.p, slip = [1.4, 1.1];
    tr.drag([grab[0] + dest[0] - L0[0] + slip[0], grab[1] + dest[1] - L0[1] + slip[1]], .8, 'mv').wait(.1);
    const a2 = S.speak(tr.p, TX.who.layout, ['', TX.hero.layout[1]], { clear: [sun, ...marks(L1)], side: 'l' });
    tr.to(a2).mark('say1').wait(1.05).mark('desel').mark('shut').wait(.05).leave(narrow ? [1250, -50] : [edge, 120]);
    const e = tr.ev;
    const at = t => {    /* where the logo is: it follows the hand, and snaps within 4 units of the margin */
      if (t < e.mv0) return { x: L0[0], y: L0[1], sx: false, sy: false };
      const p = tr.pos(Math.min(t, e.mv1)), x = L0[0] + p[0] - grab[0], y = L0[1] + p[1] - grab[1];
      const sx = Math.abs(x - dest[0]) < 4, sy = Math.abs(y - dest[1]) < 4;
      return { x: sx ? dest[0] : x, y: sy ? dest[1] : y, sx, sy };
    };
    steps.push({ agent: TX.who.layout, tr, ev: e, say: TX.hero.layout, talk: [a1, a2],
      edit(t) { const a = at(t), k = `${a.x.toFixed(2)},${a.y.toFixed(2)}`; if (this._k === k) return; this._k = k; logo.setAttribute('transform', `translate(${(a.x - L0[0]).toFixed(2)} ${(a.y - L0[1]).toFixed(2)})`); },
      ui(t, p) {
        const a = at(t), box = [a.x, a.y, L0[2], L0[3]];
        const mq = win(t, e.mq0, e.mq1) ? (() => { const c = tr.pos(t); return [Math.min(1192, c[0]), Math.min(3, c[1]), Math.abs(c[0] - 1192), Math.abs(c[1] - 3)]; })() : null;
        const touching = mq && mq[0] < L0[0] + L0[2] && mq[1] + mq[3] > L0[1];
        const top = Math.round(a.y), right = Math.round(1197 - a.x - L0[2]);
        const show = win(t, e.sel, e.desel) ? 1 : 0, cx = a.x + L0[2] / 2, cy = a.y + L0[3] / 2;
        const red = show ? [
          { x1: cx, y1: 0, x2: cx, y2: a.y, label: `${cm(a.y)} cm`, ok: top >= 20, lx: cx - 10 / S.k, ly: topY(a.y), anchor: 'r' },
          { x1: a.x + L0[2], y1: cy, x2: 1197, y2: cy, label: `${cm(1197 - a.x - L0[2])} cm`, ok: right >= 20, ...labR(box) },
        ] : [];
        const guides = show && t >= e.mv0 && a.sx ? [[1153, a.y + L0[3] + 4, 1153, 284]] : [];
        const gridA = show ? clamp((t - e.sel) / .3) * (1 - clamp((t - e.desel + .35) / .35)) : 0;
        return { hover: (t < e.sel && inBox(p, box)) || touching ? box : null, mq, sel: selS(t, e.sel, e.desel, box), red, guides, cols: [44, 0, 1109, 330.4, 12, 16], gridA };
      } });
  }
  pace(steps, undefined, S);
  /* the camera on a phone moves only once the last bubble has closed */
  steps[0].focus = [0, 260]; steps[1].focus = [steps[0].ev.shut, 985]; steps[2].focus = [steps[1].ev.shut, 1060];
  /* the file is approved: the whole frame is selected and marked ready to print; on a phone the camera comes back to the title */
  {
    const t0 = steps[2].ev.desel + .12, frame = [0, 0, 1197, 330.4]; S.look?.(300);
    const ok = S.labAt(TX.board.ready, true, [{ lx: narrow ? 330 : 598.5, ly: 330.4 + 20 / S.ky }, { lx: 1197, ly: 330.4 + 20 / S.ky, anchor: 'r' }, { lx: 1197, ly: -20 / S.ky, anchor: 'r' }]);
    S.fin = t0;
    steps.push({ agent: null, tr: { t: t0 + 2.1, at: () => ({}), pos: () => null }, ev: { fin: t0 }, end: t0 + 2.1, focus: [t0, 300],
      ui(t) {
        const a = clamp((t - t0) / .12) * (1 - clamp((t - t0 - 1.75) / .35));
        if (a <= 0) return {};
        return { sel: { box: frame, hp: pop(t - t0), handles: true, a }, name: narrow ? null : [TX.board.name, 0, -9 / S.ky, a], size: { text: TX.board.ready, x: ok.lx, y: ok.ly, a, cls: 'word', anchor: ok.anchor } };
      } });
  }
  return steps;
}
const HERO_FILL = () => ({ key: 'fill', head: TX.panel.fill, hv: 'fill', rows: [{ type: 'sw', items: [{ id: 'night', c: '#1C2045' }, { id: 'lamp', c: '#F09A3A' }, { id: 'dusk', c: '#8F90B6' }, { id: 'linen', c: '#F4EFE5' }] }] });

/* ---------- the demo files ---------- */
const DOC = [{ id: 'night', c: '#1C2045' }, { id: 'lamp', c: '#F09A3A' }, { id: 'dusk', c: '#8F90B6' }, { id: 'linen', c: '#F4EFE5' }];
/* a picker placed beside a box, inside the work area; returns its origin in file units and item centres */
function placePicker(S, box, spec, prefer = 'r') {
  if (spec.dock) spec.w = Math.round(S.lw);
  const L = pickerLayout(spec), pw = L.w, ph = L.h, m = 14, p0 = S.toPx([box[0], box[1]]), p1 = S.toPx([box[0] + box[2], box[1] + box[3]]), words = S.words.map(b => S.pxBox(b));
  const X = v => clamp(v, 8, S.lw - pw - 8), Y = v => clamp(v, 8, S.lh - ph - 8), mx = (p0[0] + p1[0]) / 2 - pw / 2;
  /* beside the element, over it or under it: the place that hides the fewest words, and never the element itself */
  const down = Array.from({ length: Math.max(1, Math.floor((S.lh - ph - 16) / 16) + 1) }, (_, i) => 8 + i * 16);
  const C = [[p1[0] + m, p0[1]], [p0[0] - m - pw, p0[1]], [p0[0], p0[1] - m - ph], [mx, p0[1] - m - ph], [mx, p1[1] + m], [p0[0], p1[1] + m], ...down.flatMap(y => [[p1[0] + m, y], [p0[0] - m - pw, y], [mx, y]])].map(([x, y], i) => {
    const b = [X(x), Y(y)], r = [b[0] - 4, b[1] - 4, b[0] + pw + 4, b[1] + ph + 4];
    return { b, cost: words.reduce((n, k) => n + hit(r, k), 0) + hit(r, [...p0, ...p1]) * 3 + (i === (prefer === 'r' ? 0 : 1) ? 0 : 40 + Math.min(i, 6)) + Math.abs(b[1] - p0[1]) * .4 };
  }).reduce((a, c) => c.cost < a.cost ? c : a);
  const [ax, ay] = spec.dock ? S.toFile(0, S.lh - ph) : S.toFile(...C.b);
  const c = id => { const b = L.items[id]; return [ax + (b[0] + b[2] / 2) / S.k, ay + (b[1] + b[3] / 2) / S.ky]; };
  return { ax, ay, L, c };
}
function pickState(S, P, spec, t, p, open, close, extra) {
  const a = clamp((t - open) / .16) * (1 - clamp((t - close) / .14));
  if (a <= 0) return null;
  const [x, y] = S.toPx([P.ax, P.ay]), rel = [(p[0] - P.ax) * S.k, (p[1] - P.ay) * S.ky];
  return { spec, a: out3(a), x, y, hover: Object.keys(P.L.items).find(id => inBox(rel, P.L.items[id])) || null, ...extra };
}
const DEMO = {
  poster(svg, S) {
    const c1 = q(svg, 'caps-1'), c2 = q(svg, 'caps-2'), logo = q(svg, 'logo');
    logo.style.transformBox = 'view-box'; logo.style.transformOrigin = '376px 556px';
    const cb1 = c1.getBBox(), cb2 = c2.getBBox(), head = [cb1.x - 2, cb1.y, Math.max(cb1.width, cb2.width) + 4, cb2.y + cb2.height - cb1.y];
    const steps = [], photo = [24, 24, 352, 318], route = [24, 498, 352, 24];
    /* Image: selects the poor photo, opens the client's library, tries the shots, brings back the one the poster was made
       from; where it lets go, every square of the poor copy splits in four until the photo is whole */
    {
      const ph = photo, lib = S.lib, low = q(svg, 'photo'), hd = q(svg, 'photo-hd');
      /* where the library opens over the poster (under 1000 px), the view rises just enough to keep the headline whole */
      const up = S.up = lib.wide ? 0 : Math.max(0, Math.ceil(S.oy + 468 * S.ky + 6 - S.lh + lib.el.offsetHeight));
      const cards = lib.cards.map(c => lib.at(c)).map(([x, y]) => S.toFile(x, y + up)), drop = [ph[0] + ph[2] * .37, ph[1] + ph[3] * .5];   /* on the tower: it comes back first, the moon last */
      const hold = [ph[0] + ph[2] * .7, ph[1] + ph[3] * .52], rest = [ph[0] + ph[2] * .74, ph[1] + ph[3] * .66], tr = new Track([-60, 330], .1);
      const a1 = S.speak(hold, TX.who.image, [TX.poster.image[0]], { soft: [ph], softW: .9 }), a2 = S.speak(rest, TX.who.image, ['', TX.poster.image[1]], { soft: [ph], softW: 1.2 });
      tr.go(hold, 150).click('sel', .08).to(a1).mark('say0').wait(.5).mark('hush0')
        .go(cards[0], 60, { T: .52 }).wait(.2).go(cards[1], 50, { T: .26 }).wait(.18).go(cards[2], 50, { T: .3 }).wait(.24).mark('grab');
      tr.drag(drop, .66, 'mv').wait(.16).go(a2.p, 60, { T: .7 }).wait(.66).mark('say1').wait(.8).mark('desel').mark('shut').leave([-60, 380]);
      const e = tr.ev, dT = () => e.mv1 + .02;
      /* the original lies under the poor copy from the start, hidden by it: its first decoding falls before the scene, not in the grab */
      hd.setAttribute('opacity', 1);
      /* what the inspector reads: the size of the picture in the box and what it gives at 1056 mm wide */
      const state = t => { const n = lib.resolve.level(t - dT(), (drop[0] - ph[0]) / ph[2], (drop[1] - ph[1]) / ph[3]), w = n < 4 ? 44 << n : 12480, h = n < 4 ? 40 << n : 11274; return { w, h, ppi: Math.round(w / 1056 * 25.4) }; };
      S.rise = t => mj((t - e.sel - .18) / .46) * (1 - mj((t - dT() - Resolve.T) / .5));
      steps.push({ agent: TX.who.image, layer: 'photo', tr, ev: e, say: TX.poster.image, talk: [a1, a2],
        inspect: t => { const v = state(t); return [{ k: TX.ins.image, v: `${TX.ins.n(v.w)} × ${TX.ins.n(v.h)}${NB}px` }, { k: TX.ins.printed, v: `106${NB}cm` }, { k: TX.ins.res, v: TX.ins.ppi(v.ppi), cls: v.ppi >= 300 ? 'good' : 'bad' }]; },
        edit(t) {
          const on = t >= dT();
          if (this._o !== on) { this._o = on; low.style.opacity = on ? 0 : 1; }
          lib.draw(t, { open: e.sel + .3, close: dT() + .1, grab: e.grab, drop: dT(), pos: v => S.toPx(tr.pos(v)) });
          lib.resolve.draw(t - dT(), (drop[0] - ph[0]) / ph[2], (drop[1] - ph[1]) / ph[3]);
        },
        ui(t, p) { return { hover: t < e.sel && inBox(p, ph) ? ph : null, sel: selS(t, e.sel, e.desel, ph) }; } });
    }
    {
      const CASE = { key: 'case', head: TX.panel.case, rows: [{ type: 'seg', items: [{ id: 'up', label: 'AG' }, { id: 'sent', label: 'Ag' }, { id: 'low', label: 'ag' }] }] };
      const P = placePicker(S, head, CASE);
      const tr = new Track([470, 640], .35);
      /* it names the fault at the headline, opens the panel, picks, closes it and reports from there */
      const from = [head[0] + head[2] - 14, head[1] + head[3] - 6], a1 = S.speak(from, TX.who.type, [TX.poster.type[0]], { clear: [head], soft: [photo] }), a2 = S.speak(P.c('sent'), TX.who.type, ['', TX.poster.type[1]], { clear: [head], soft: [photo] });
      tr.go(from, 34).click('sel', .09).to(a1).mark('say0').wait(.12).mark('hush0').wait(.04).go(P.c('sent'), 28, { T: .44 }).wait(.2).click('pick', 0).wait(.24).mark('pclose').wait(.14).to(a2).mark('say1').wait(.65).mark('desel').mark('shut').leave([470, 300]);
      const e = tr.ev;
      steps.push({ agent: TX.who.type, tr, ev: e, say: TX.poster.type, talk: [a1, a2], layer: 'head',
        inspect: t => [{ k: TX.ins.text, v: TX.ins.headline }, { k: TX.ins.case, v: t >= e.pick ? TX.ins.sentence : TX.ins.upper, cls: t >= e.pick ? 'good' : 'bad' }],
        edit(t) { const on = t >= e.pick; if (this._o === on) return; this._o = on; [c1.textContent, c2.textContent] = on ? TX.poster.set : TX.poster.caps; [c1, c2].forEach(n => n.setAttribute('letter-spacing', on ? 0 : 1)); },
        ui(t, p) { return { hover: t < e.sel && inBox(p, head) ? head : null, sel: selS(t, e.sel, e.desel, head), pick: pickState(S, P, CASE, t, p, e.hush0 + .14, e.pclose, { sel: [t >= e.pick ? 'sent' : 'up'] }) }; } });
    }
    {
      const L0 = [330, 548.2, 46, 7.8], s1 = 2.4, w1 = 46 * s1, h1 = 7.8 * s1;
      const tr = new Track([500, 690], 2.95);
      /* the measure reads left of the logo, or where it hides no word of the poster */
      const spots = (w, h) => { const y = 556 - h - 12 / S.k; return [{ lx: 376 - w - 16 / S.k, ly: 556 - h / 2, anchor: 'r' }, { lx: 376 - w / 2, ly: y - 16 / S.k }, { lx: 376 + 8 / S.k, ly: y - 16 / S.k, anchor: 'r' }, { lx: 376 + 8 / S.k, ly: 556 + 18 / S.k, anchor: 'r' }]; };
      /* the same side for both sizes: the one that suits the large logo suits the small one */
      const big = spots(w1, h1), i0 = big.indexOf(S.labAt('331 mm', false, big)), marks = (w, h) => spots(w, h)[i0], m0 = marks(46, 7.8), m1 = marks(w1, h1), keep = (w, h, m) => [[376 - w, 556 - h - 18 / S.k, w, h + 18 / S.k], S.labBox('000 mm', false, m.lx, m.ly, m.anchor)];
      const a1 = S.speak([374, 557], TX.who.layout, [TX.poster.layout[0]], { clear: keep(46, 7.8, m0), soft: [photo, route] });
      tr.go([374, 557], 12).click('sel', .1).to(a1).mark('say0').wait(.12).mark('hush0').go([L0[0] - 1.5, L0[1] - 1.5], 7, { T: .46 }).shape('nwse').wait(.22);
      const grab = tr.p;
      tr.drag([grab[0] - 46 * (s1 - 1) - 1.2, grab[1] - 7.8 * (s1 - 1) - .8], .82, 'rs').wait(.08).shape('arrow');
      const a2 = S.speak(tr.p, TX.who.layout, ['', TX.poster.layout[1]], { clear: keep(w1, h1, m1), soft: [photo, route], side: 'l' });
      tr.to(a2).mark('say1').wait(.9).mark('desel').mark('shut').leave([480, 640]);
      const e = tr.ev;
      const sc = t => { if (t < e.rs0) return 1; const p = tr.pos(Math.min(t, e.rs1)), v = clamp(1 + (grab[0] - p[0]) / 46, 1, s1); return s1 - v < .03 ? s1 : v; };
      steps.push({ agent: TX.who.layout, tr, ev: e, say: TX.poster.layout, talk: [a1, a2], layer: 'logo',
        inspect: t => { const mm = Math.round(138 * sc(t)); return [{ k: TX.ins.logo, v: 'Duskrail' }, { k: TX.ins.width, v: `${mm} mm`, cls: mm >= 300 ? 'good' : 'bad' }, { k: TX.ins.min, v: '300 mm' }]; },
        edit(t) { const s = sc(t).toFixed(4); if (this._s === s) return; this._s = s; logo.style.transform = `scale(${s})`; },
        ui(t, p) {
          const s = sc(t), w = 46 * s, h = 7.8 * s, box = [376 - w, 556 - h, w, h], mm = Math.round(138 * s), y = box[1] - 12 / S.k, m = marks(w, h);
          const on = win(t, e.sel, e.desel);
          return { hover: t < e.sel && inBox(p, box, 3) ? box : null, sel: selS(t, e.sel, e.desel, box),
            red: on ? [{ x1: box[0], y1: y, x2: 376, y2: y, label: `${mm} mm`, ok: mm >= 300, ...m }] : [] };
        } });
    }
    return steps;
  },
  post(svg, S) {
    const book = q(svg, 'book'), bang = q(svg, 'bang'), info = q(svg, 'info'), logo = q(svg, 'logo');
    const C = TX.post, bx = 40 + textLen(book.parentNode, C.book), wb = textLen(book.parentNode, C.bang), wd = textLen(book.parentNode, C.stop);
    bang.setAttribute('x', bx.toFixed(1));
    logo.style.transformBox = 'view-box'; logo.style.transformOrigin = '500px 505px';
    const ib = info.getBBox(), bb = bang.getBBox(), steps = [];
    {
      const s0 = 1.18;
      const tr = new Track([620, 640], .35);
      const lab = w => { const cx = 500 - w / 2, t = `${Math.round(w * 2)} × 50`; return S.labAt(t, false, [{ lx: cx, ly: 492.4 - 16 / S.k }, { lx: cx, ly: 517.5 + 18 / S.k }, { lx: 500, ly: 492.4 - 16 / S.k, anchor: 'r' }, { lx: 500, ly: 517.5 + 18 / S.k, anchor: 'r' }]); };
      const l0 = lab(148 * s0), l1 = lab(148), keep = (w, l) => [[500 - w, 492.4, w, 25.1], S.labBox('000 × 50', false, l.lx, l.ly, l.anchor)];
      const from = [486, 515], a1 = S.speak(from, TX.who.layout, [C.layout[0]], { clear: keep(148 * s0, l0) });
      tr.go(from, 32).click('sel', .1).to(a1).mark('say0').wait(.12).mark('hush0').go([500 - 148 * s0 - 2, 505], 8, { T: .44 }).shape('ew').wait(.4);
      const grab = tr.p;
      tr.drag([grab[0] + 148 * (s0 - 1) + .9, grab[1] + .6], .62, 'rs').wait(.06).shape('arrow');
      const a2 = S.speak(tr.p, TX.who.layout, ['', C.layout[1]], { clear: keep(148, l1), side: 'l' });
      tr.to(a2).mark('say1').wait(.85).mark('desel').mark('shut').leave([620, 420]);
      const e = tr.ev;
      const sx = t => { if (t < e.rs0) return s0; const p = tr.pos(Math.min(t, e.rs1)), v = s0 - (p[0] - grab[0]) / 148; return Math.abs(v - 1) < .012 ? 1 : clamp(v, 1, s0); };
      steps.push({ agent: TX.who.layout, tr, ev: e, layer: 'logo', say: C.layout, talk: [a1, a2],
        inspect: t => [{ k: TX.ins.logo, v: 'Duskrail' }, { k: TX.ins.scaleX, v: TX.ins.pct(Math.round(sx(t) * 100)), cls: sx(t) <= 1.001 ? 'good' : 'bad' }],
        edit(t) { const s = sx(t).toFixed(4); if (this._s === s) return; this._s = s; logo.style.transform = `scaleX(${s})`; },
        ui(t, p) { const w = 148 * sx(t), box = [500 - w, 492.4, w, 25.1];
          return { hover: t < e.sel && inBox(p, box) ? box : null, sel: selS(t, e.sel, e.desel, box), size: win(t, e.sel, e.desel) ? { text: `${Math.round(w * 2)} × 50`, x: l0.anchor ? 500 : 500 - w / 2, y: l0.ly, anchor: l0.anchor } : null }; } });
    }
    {
      const FILL = PHONE.matches ? { key: 'pfill', line: true, hv: 'fill', rows: [{ type: 'sw', items: DOC }] } : { key: 'pfill', head: TX.panel.fill, rows: [{ type: 'val', id: 'fill' }, { type: 'sw', cap: TX.panel.docColors, items: DOC }] };
      const box = [ib.x - 1, ib.y, ib.width + 2, ib.height], P = placePicker(S, box, FILL, 'r');
      const tr = new Track([-60, 300], 2.75);
      const from = [box[0] + box[2] - 6, box[1] + box[3] - 3], a1 = S.speak(from, TX.who.color, [C.color[0]], { clear: [box] }), a2 = S.speak(P.c('night'), TX.who.color, ['', C.color[1]], { clear: [box] });
      tr.go(from, 20).click('sel', .1).to(a1).mark('say0').wait(.12).mark('hush0').wait(.04).go(P.c('night'), 26, { T: .44 }).wait(.24).click('pick', 0).wait(.3).mark('pclose').wait(.14).to(a2).mark('say1').wait(.6).mark('desel').mark('shut').leave([-60, 260]);
      const e = tr.ev;
      const a = t => clamp((t - e.pick) / .1);
      steps.push({ agent: TX.who.color, tr, ev: e, layer: 'times', say: C.color, talk: [a1, a2],
        inspect: t => [{ k: TX.ins.fill, v: t >= e.pick ? '1C2045' : 'EBC593' }, { k: TX.ins.contrast, v: t >= e.pick ? TX.ins.high : TX.ins.low, cls: t >= e.pick ? 'good' : 'bad' }],
        edit(t) { const v = a(t); if (this._v === v) return; this._v = v; info.setAttribute('fill', mix('#EBC593', '#1C2045', v)); },
        ui(t, p) { const done = t >= e.pick;
          return { hover: t < e.sel && inBox(p, box, 3) ? box : null, sel: selS(t, e.sel, e.desel, box),
            pick: pickState(S, P, FILL, t, p, e.hush0 + .14, e.pclose, { sel: done ? ['night'] : [], vals: { fill: done ? { sw: '#1C2045', a: TX.panel.solid, b: '1C2045' } : { sw: '#EBC593', a: TX.panel.solid, b: 'EBC593' } } }) }; } });
    }
    {
      const tr = new Track([620, 260], 5.25);
      const word = [bx - 1, bb.y + 2, wb + 2, bb.height - 4];
      const from = [bx + wb * .55, bb.y + bb.height * .45], a1 = S.speak([bx + wb + 10, bb.y + bb.height - 2], TX.who.tone, C.tone, { clear: [[40, bb.y, bx - 40 + wb, bb.height]] });
      tr.go(from, 14).dbl('edit').shape('ibeam').wait(.12).shape('arrow').go(a1.p, 40, { T: .34 }).mark('say0').wait(.8).keys('k', [0]).wait(.25).mark('say1').wait(.8).mark('esc').mark('desel').mark('shut').leave([620, 210]);
      const e = tr.ev;
      steps.push({ agent: TX.who.tone, tr, ev: e, layer: 'cta', say: C.tone, talk: [a1],
        inspect: t => [{ k: TX.ins.text, v: TX.ins.cta }, { k: TX.ins.ends, v: t >= e.k[0] ? TX.ins.period : '!!', cls: t >= e.k[0] ? 'good' : 'bad' }],
        edit(t) { const on = t >= e.k[0]; if (this._o === on) return; this._o = on; bang.textContent = on ? C.stop : C.bang; },
        ui(t, p) { const done = t >= e.k[0];
          return { hover: t < e.edit && inBox(p, word, 3) ? word : null, sel: selS(t, e.edit, e.esc, [40, bb.y, bx - 40 + (done ? wd : wb), bb.height], { handles: false }),
            hl: win(t, e.edit, e.k[0]) ? word : null, caret: win(t, e.k[0], e.esc) ? [bx + wd + 1.5, bb.y + 3, bb.y + bb.height - 1, caretBlink(t, e.k[0])] : null }; } });
    }
    return steps;
  },
  slide(svg, S) {
    const tb = q(svg, 't-bad'), tg = q(svg, 't-good'), cap = q(svg, 'caption'), grid = q(svg, 'grid');
    const A = [q(svg, 'bars-a'), q(svg, 'sw-a')], B = [q(svg, 'bars-b'), q(svg, 'sw-b')];
    cap.style.transform = 'none';
    const cb = cap.getBBox(), shift = 752 + 36 - (cb.x + cb.width), t = tb.getBBox(), steps = [];
    S.words.push([Math.min(cb.x, cb.x + shift), cb.y, cb.width + Math.abs(shift), cb.height]);
    tg.removeAttribute('opacity');
    {
      const FONT = { key: 'font', dock: PHONE.matches, two: PHONE.matches, head: TX.panel.font, rows: [{ type: 'list', items: [{ id: 'arial', label: 'Arial Bold', font: 'Arial, sans-serif' }, { id: 'fr', label: 'Fraunces Soft', font: 'Fraunces, Georgia, serif' }] }] };
      const g = tg.getBBox(), box = [t.x - 2, t.y, t.width + 4, t.height], box2 = [g.x - 2, g.y, g.width + 4, g.height];
      const u = [Math.min(box[0], box2[0]), Math.min(box[1], box2[1])], all = [u[0], u[1], Math.max(box[0] + box[2], box2[0] + box2[2]) - u[0], Math.max(box[1] + box[3], box2[1] + box2[3]) - u[1]];
      const fx = box2[0] + box2[2] / 2; S.look?.(fx, 1);
      const P = placePicker(S, all, FONT, 'r');
      const tr = new Track([860, 520], .35);
      const from = [box[0] + box[2] - 12, box[1] + box[3] - 5], a1 = S.speak(from, TX.who.type, [TX.slide.type[0]], { clear: [all], soft: [[48, 120, 380, 266]] }), a2 = S.speak(P.c('fr'), TX.who.type, ['', TX.slide.type[1]], { clear: [all], soft: [[48, 120, 380, 266]] });
      tr.go(from, 30).click('sel', .1).to(a1).mark('say0').wait(.12).mark('hush0').wait(.04).go(P.c('fr'), 30, { T: .44 }).wait(.22).click('pick', 0).wait(.3).mark('pclose').wait(.14).to(a2).mark('say1').wait(.6).mark('desel').mark('shut').leave([860, 560]);
      const e = tr.ev;
      steps.push({ agent: TX.who.type, tr, ev: e, layer: 'head', say: TX.slide.type, talk: [a1, a2], fx, fy: 1,
        inspect: t2 => [{ k: TX.ins.font, v: t2 >= e.pick ? 'Fraunces Soft' : 'Arial Bold', cls: t2 >= e.pick ? 'good' : 'bad' }, { k: TX.ins.size, v: '38' }],
        edit(t2) { const on = t2 >= e.pick; if (this._o === on) return; this._o = on; tb.style.opacity = on ? 0 : 1; tg.style.opacity = on ? 1 : 0; },
        ui(t2, p) { /* the frame follows the reset title, on the same quick ease as the panel */
          const f = out3(clamp((t2 - e.pick) / .2)), cur = box.map((v, i) => v + (box2[i] - v) * f);
          return { hover: t2 < e.sel && inBox(p, box) ? box : null, sel: selS(t2, e.sel, e.desel, cur), pick: pickState(S, P, FONT, t2, p, e.hush0 + .14, e.pclose, { sel: [t2 >= e.pick ? 'fr' : 'arial'] }) }; } });
    }
    {
      const SEL = { key: 'selc', dock: PHONE.matches, two: true, w: 340, head: TX.panel.selColors, rows: [{ type: 'val', id: 's1' }, { type: 'val', id: 's2' }, { type: 'sw', items: DOC }] };
      const chart = [40, 118, 396, 298], fx = chart[0] + chart[2] / 2; S.look?.(fx, 1);
      const P = placePicker(S, chart, SEL, 'r');
      const tr = new Track([-60, 480], 3.05);
      /* it names the fault at the chart's corner, works in the panel without a bubble, then reports beside the chart */
      const a1 = S.speak([430, 412], TX.who.color, [TX.slide.color[0]], { soft: [chart], softW: 1.5 }), a2 = S.speak([452, 330], TX.who.color, ['', TX.slide.color[1]], { soft: [chart], softW: 1.5 });
      tr.go([430, 412], 60).click('sel', .1).to(a1).mark('say0').wait(.1).mark('hush0').wait(.04).go(P.c('night'), 26, { T: .42 }).wait(.3).click('p1', 0).wait(.12).go(P.c('s2'), 30, { T: .3 }).click('row2', .05).go(P.c('lamp'), 26, { T: .3 }).click('p2', .04).wait(.2).mark('pclose').wait(.1).go(a2.p, 30, { T: .36 }).mark('say1').wait(.65).mark('desel').mark('shut').leave([-60, 520]);
      const e = tr.ev;
      steps.push({ agent: TX.who.color, tr, ev: e, layer: 'chart', say: TX.slide.color, talk: [a1, a2], fx, fy: 1,
        inspect: t2 => [{ k: `${TX.ins.series} 1`, v: t2 >= e.p1 ? '1C2045' : '4285F4', cls: t2 >= e.p1 ? 'good' : 'bad' }, { k: `${TX.ins.series} 2`, v: t2 >= e.p2 ? 'F09A3A' : '34A853', cls: t2 >= e.p2 ? 'good' : 'bad' }],
        edit(t2) { const k = (t2 >= e.p1) + 2 * (t2 >= e.p2); if (this._k === k) return; this._k = k; A.forEach(n => n.setAttribute('fill', t2 >= e.p1 ? '#1C2045' : '#4285F4')); B.forEach(n => n.setAttribute('fill', t2 >= e.p2 ? '#F09A3A' : '#34A853')); },
        ui(t2, p) { const r2 = t2 >= e.row2;
          return { hover: t2 < e.sel && inBox(p, chart) ? chart : null, sel: selS(t2, e.sel, e.desel, chart),
            pick: pickState(S, P, SEL, t2, p, e.hush0 + .14, e.pclose, { sel: [r2 ? 's2' : 's1', ...(t2 >= e.p1 && !r2 ? ['night'] : []), ...(t2 >= e.p2 ? ['lamp'] : [])],
              vals: { s1: t2 >= e.p1 ? { sw: '#1C2045', a: TX.panel.night, b: '1C2045' } : { sw: '#4285F4', a: '', b: '4285F4' }, s2: t2 >= e.p2 ? { sw: '#F09A3A', a: TX.panel.lamp, b: 'F09A3A' } : { sw: '#34A853', a: '', b: '34A853' } } }) }; } });
    }
    {
      const tr = new Track([860, 120], 6.45);
      const vt = 752 - (cb.x + cb.width), past = v => Math.max(0, Math.round(cb.x + cb.width + v - 752));
      const at = t2 => { if (t2 < (tr.ev.mv0 ?? 1e9)) return shift; const p = tr.pos(Math.min(t2, tr.ev.mv1)); const v = shift + (p[0] - grab[0]); return Math.abs(v - vt) < 4 ? vt : v; };
      /* the hand takes the caption by its lower edge, so its words stay readable while it moves */
      const fx = cb.x + vt + cb.width / 2; S.look?.(fx);
      const y0 = cb.y - 18, l0 = S.labAt(`36${NB}px`, false, [{ lx: 752, ly: y0 - 16 / S.k, anchor: 'r' }, { lx: 770, ly: y0 - 16 / S.k }]), keep = [[cb.x + vt, cb.y, cb.width + shift - vt, cb.height], S.labBox(`36${NB}px`, false, l0.lx, l0.ly, l0.anchor)];
      const from = [cb.x + shift + cb.width * .42, cb.y + cb.height], a1 = S.speak(from, TX.who.layout, [TX.slide.layout[0]], { clear: keep, side: 'l' });
      tr.go(from, 40).click('sel', .1).to(a1).mark('say0').wait(.12).mark('hush0').go(from, 30, { T: .3 }).wait(.12);
      const grab = tr.p;
      tr.drag([grab[0] - (shift - vt) - 1.3, grab[1] + .9], .66, 'mv').wait(.1);
      const a2 = S.speak(tr.p, TX.who.layout, ['', TX.slide.layout[1]], { clear: keep, side: 'l' });
      tr.to(a2).mark('say1').wait(.85).mark('desel').mark('shut').leave([860, 80]);
      const e = tr.ev;
      steps.push({ agent: TX.who.layout, tr, ev: e, layer: 'text', say: TX.slide.layout, talk: [a1, a2], fx, fy: 0,
        inspect: t2 => [{ k: TX.ins.caption[0], v: TX.ins.caption[1] }, { k: TX.ins.past, v: `${past(at(t2))} px`, cls: past(at(t2)) <= 0 ? 'good' : 'bad' }],
        edit(t2) { const v = at(t2).toFixed(2); if (this._v === v) return; this._v = v; cap.style.transform = `translateX(${v}px)`; },
        ui(t2, p) { const v = at(t2), box = [cb.x + v, cb.y, cb.width, cb.height], on = win(t2, e.sel, e.desel), over = past(v), y = cb.y - 18;
          grid.style.opacity = on ? 1 : 0;
          return { hover: t2 < e.sel && inBox(p, box) ? box : null, sel: selS(t2, e.sel, e.desel, box),
            red: on && t2 < e.mv1 + .05 ? [{ x1: 752, y1: y, x2: Math.max(752.03, cb.x + cb.width + v), y2: y, label: `${over}${NB}px`, ok: over <= 0, lx: l0.lx, ly: l0.ly, anchor: l0.anchor }] : [],
            guides: on && v === vt ? [[752, 30, 752, 420]] : [] }; } });
    }
    return steps;
  },
};

/* the file is right: the whole sheet is selected and says so; it stays that way until the visitor moves on */
function finStep(S, k) {
  const last = S.steps[S.steps.length - 1], t0 = last.ev.shut + .12, box = [0, 0, S.vbw, S.vbh], text = TX.file[k].done[0], name = S.svg.parentNode.querySelector('.sheet-name');
  const st = (hp, a) => { const lw = S.steps[0].ov.em(text, 'word') * 15.2 + 16, min = (name?.offsetWidth ?? 0) + 14, over = min + lw > S.vbw * S.k; name?.classList.toggle('is-out', over && a > 0);
    return { sel: { box, hp, handles: true, a }, size: { text, x: over ? 0 : S.vbw + 2 / S.k, y: -17 / S.ky, a, cls: 'word', anchor: over ? 'l' : 'r' } }; };
  return { agent: null, tr: { t: t0 + .9, at: () => ({}) }, ev: { fin: t0 }, end: t0 + .9, inspect: () => [TX.file[k].name.split(', ')].map(([a, b]) => ({ k: a, v: b })), ui: t => t < t0 ? (name?.classList.remove('is-out'), {}) : st(pop(t - t0), clamp((t - t0) / .1)), pinned: () => st(1, 1) };
}

/* ---------- the client's photo library, the thumbnail in the hand, the photo that comes back ---------- */
/* each square of the poor copy splits in four, four times (44, 88, 176, 352 squares across), then lets the original through:
   four waves follow each other from where the hand let go, and the first one shows the pixel grid of the squares it is about
   to split, as an editor does up close. level(u) is the resolution the whole picture has reached: the counter reads it.
   A square's state comes from t alone; only the squares that changed are redrawn */
class Resolve {
  constructor(sheet, box, vw, vh) {
    this.cv = document.createElement('canvas'); this.cv.className = 'resolve'; this.cv.setAttribute('aria-hidden', 'true');
    Object.assign(this.cv.style, { left: box[0] / vw * 100 + '%', top: box[1] / vh * 100 + '%', width: box[2] / vw * 100 + '%', height: box[3] / vh * 100 + '%' });
    sheet.insertBefore(this.cv, sheet.querySelector('.demo-ui')); this.g = this.cv.getContext('2d');
    this.lv = new Int8Array(44 * 40).fill(-1); this.src = [];
  }
  /* the finer copies are made off the main thread */
  async load(low, hd) {
    const get = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, [a, b] = await Promise.all([get(low), get(hd)]);
    this.src = [a, ...await Promise.all([2, 4, 8].map(n => createImageBitmap(b, { resizeWidth: 44 * n, resizeHeight: 40 * n, resizeQuality: 'high' })))];
    if (this.last) this.draw(...this.last);
  }
  size() {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(this.cv.offsetWidth * d), h = Math.round(this.cv.offsetHeight * d);
    if (w === this.cv.width && h === this.cv.height) return;
    this.cv.width = w; this.cv.height = h; this.lv.fill(-1); this.px = Math.max(1, Math.round(d));
    this.X = Array.from({ length: 45 }, (_, i) => Math.round(i * w / 44)); this.Y = Array.from({ length: 41 }, (_, i) => Math.round(i * h / 40));
  }
  /* the resolution every square has reached at u: how many times the last square to change has split */
  level(u, cx, cy) {
    if (this.at !== cx + cy) { this.at = cx + cy; this.end = 0; this.squares(cx, cy, (n, w) => { this.end = Math.max(this.end, w); }); }
    return u < this.end ? 0 : Math.min(4, 1 + Math.floor((u - this.end) / Resolve.P));
  }
  /* when the first wave reaches each square */
  squares(cx, cy, fn) {
    const far = Math.hypot(Math.max(cx, 1 - cx) * 44, Math.max(cy, 1 - cy) * 40);
    for (let j = 0, n = 0; j < 40; j++) for (let i = 0; i < 44; i++, n++) { const r = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; fn(n, Resolve.G + Resolve.F * Math.pow(Math.hypot(i + .5 - cx * 44, j + .5 - cy * 40) / far, .9) + Resolve.J * (r - Math.floor(r)), i, j); }
  }
  draw(u, cx, cy) {
    this.last = [u, cx, cy];
    if (!(u >= 0 && u < Resolve.T) || !this.src.length) { ss(this.cv, 'visibility', 'hidden'); return; }
    if (!this.X) this.size();
    const g = this.g;
    g.imageSmoothingEnabled = false;
    this.squares(cx, cy, (n, wait, i, j) => {
      const v = u - wait;
      /* k: how many times this square has split (4: the original). st tells the grid too: 1 and 2 before the first split, 3 just after */
      const k = v < 0 ? 0 : Math.min(4, 1 + Math.floor(v / Resolve.P)), st = k > 1 ? k + 3 : k ? (v < .1 ? 3 : 4) : v < -Resolve.G ? 0 : v < -Resolve.G * .5 ? 1 : 2;
      if (st === this.lv[n]) return;
      this.lv[n] = st; const x = this.X[i], y = this.Y[j], w = this.X[i + 1] - x, h = this.Y[j + 1] - y, z = 1 << k;
      if (k === 4) g.clearRect(x, y, w, h); else g.drawImage(this.src[k], i * z, j * z, z, z, x, y, w, h);
      if (st > 0 && st < 4) { const p = this.px; g.fillStyle = `rgba(244,239,229,${[0, .13, .28, .18][st]})`;
        for (let c = 0; c < z; c++) { g.fillRect(x + Math.round(c * w / z), y, p, h); g.fillRect(x, y + Math.round(c * h / z), w, p); } }
    });
    ss(this.cv, 'visibility', 'visible');
  }
}
/* G: the grid before the split, F: the time a wave takes to cross, J: its uneven edge, P: from one wave to the next */
Object.assign(Resolve, { G: .15, F: .6, J: .07, P: .22 }); Resolve.T = Resolve.G + Resolve.F + Resolve.J + 3 * Resolve.P;
class Library {
  constructor(side, table, layer, sheet, svg) {
    this.side = side; this.table = table; this.layer = layer;
    const n = this.el = document.createElement('div'); n.className = 'lib'; n.setAttribute('aria-hidden', 'true');
    n.innerHTML = `<p class="lib-head"><span>${TX.lib[0]}</span><span>${TX.lib[1]}</span></p><div class="lib-grid">${['1', '2', 't', '3'].map(k => `<span class="lib-ph"><canvas data-src="img/berlin-${k}.webp"></canvas></span>`).join('')}</div>`;
    this.cards = [...n.querySelectorAll('.lib-ph')]; this.hit = 2;
    this.ghost = document.createElement('div'); this.ghost.className = 'ghost'; this.ghost.innerHTML = '<canvas data-src="img/berlin-t.webp"></canvas>'; layer.appendChild(this.ghost);
    const low = q(svg, 'photo'), hd = q(svg, 'photo-hd');
    this.resolve = new Resolve(sheet, ['x', 'y', 'width', 'height'].map(k => +low.getAttribute(k)), svg.viewBox.baseVal.width, svg.viewBox.baseVal.height);
    this.resolve.load(low.getAttribute('href'), hd.getAttribute('href')).catch(() => {});
    this.dock();
  }
  /* beside the file under the inspector; on a small screen at the foot of the canvas */
  dock() {
    const wide = this.wide = matchMedia('(min-width: 1000px)').matches;
    if (wide && this.el.parentNode !== this.side) this.side.appendChild(this.el);
    if (!wide && this.el.parentNode !== this.table) this.table.insertBefore(this.el, this.layer);
    const c = this.cards[this.hit]; this.gw = c.offsetWidth; this.gh = c.offsetHeight; ss(this.ghost, 'width', this.gw + 'px'); ss(this.ghost, 'height', this.gh + 'px');
    this.resolve.size(); this.fill();
  }
  /* the shots are decoded and cut to their size ahead of time, off the main thread: opening the library and picking one up
     cost no decoding */
  fill() {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(this.gw * d), h = Math.round(this.gh * d), key = w + 'x' + h;
    if (!w || !h || this.cut === key) return; this.cut = key;
    [...this.el.querySelectorAll('canvas'), this.ghost.firstChild].forEach(async c => {
      const i = new Image(); i.src = c.dataset.src;
      try {
        await i.decode(); const W = i.naturalWidth, H = i.naturalHeight, z = Math.min(W / w, H / h), sw = w * z, sh = h * z;
        const b = await createImageBitmap(i, (W - sw) / 2, (H - sh) / 2, sw, sh, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' });
        if (this.cut !== key) return; c.width = w; c.height = h; c.getContext('bitmaprenderer').transferFromImageBitmap(b);
      } catch (e) { i.alt = ''; c.replaceWith(i); }
    });
  }
  at(c) { const k = this.el.style.transform; this.el.style.transform = 'none'; const L = this.layer.getBoundingClientRect(), r = c.getBoundingClientRect(); this.el.style.transform = k; return [r.left - L.left + r.width * .5, r.top - L.top + r.height * .56]; }
  draw(t, o) {
    const a = out3(clamp((t - o.open) / .34)) * (1 - in2((t - o.close) / .24)), on = t >= o.open && a > .001;
    ss(this.el, 'visibility', on ? 'visible' : 'hidden');
    const lib = t >= o.open && t < o.close; if (this.shown !== lib) { this.shown = lib; this.side.classList.toggle('has-lib', lib); }
    if (on) { ss(this.el, 'opacity', clamp(a * 1.6).toFixed(3)); ss(this.el, 'transform', `translate3d(0,${f2((1 - a) * 26)}px,0)`); }
    const p = on ? o.pos(t) : null, L = this.box;
    if (p && !L) this.box = this.cards.map(c => { const [x, y] = this.at(c); return [x - c.offsetWidth / 2, y - c.offsetHeight * .56, c.offsetWidth, c.offsetHeight]; });
    this.cards.forEach((c, i) => { c.classList.toggle('is-hover', !!p && t < o.drop && (i === this.hit && t >= o.grab ? false : inBox(p, this.box[i]) && t < o.grab + .01)); c.classList.toggle('is-out', i === this.hit && t >= o.grab && t < o.close + .3); });
    /* the thumbnail hangs from the hand a little late, as a real one does, and melts into the photo where it is dropped */
    const g = this.ghost, live = t >= o.grab && t < o.drop + .16;
    ss(g, 'visibility', live ? 'visible' : 'hidden');
    if (!live) return;
    let x = 0, y = 0, w = 0; for (let i = 0; i < 6; i++) { const k = 6 - i, v = o.pos(Math.min(t, o.drop) - .012 - i * .016); x += v[0] * k; y += v[1] * k; w += k; }
    const f = clamp((t - o.drop) / .16), z = 1 + .05 * pop(t - o.grab) + .1 * f;
    ss(g, 'transform', `translate3d(${f2(x / w - this.gw / 2)}px,${f2(y / w - this.gh * .56)}px,0) scale(${z.toFixed(4)})`);
    ss(g, 'opacity', (1 - f).toFixed(3));
  }
}

/* ---------- a player: clock, pause, seek, replay ---------- */
const ICON = { pause: '#i-pause', play: '#i-play', replay: '#i-replay' };
class Player {
  constructor(ctl, fadeEls, label) {
    this.ctl = ctl; this.fadeEls = fadeEls; this.label = label;
    this.scene = null; this.t = 0; this.running = false; this.paused = false; this.visible = false; this.raf = 0; this.done = false; this.busy = false;
    ctl?.addEventListener('click', () => this.toggle());
  }
  load(scene) { this.scene = scene; this.t = 0; this.done = false; this.paused = false; this.running = false; if (RM.matches) { scene.render(scene.total, true); this.done = true; } else scene.render(0); this.setCtl(); }
  play() { if (!this.scene || RM.matches) return; this.running = true; this.kick(); this.setCtl(); }
  kick() { if (!this.raf && this.running && !this.paused && this.visible) { this.last = performance.now(); this.raf = requestAnimationFrame(n => this.frame(n)); } }
  frame(now) {
    this.raf = 0;
    if (!this.running || this.paused || !this.visible) return;
    const dt = now - this.last;
    this.last = now; this.t = Math.min(this.scene.total, this.t + Math.min(dt, 64) / 1000);
    this.onTick?.(this.t, Math.min(dt, 64) / 1000);
    this.scene.render(this.t);
    if (this.t >= this.scene.total) { this.running = false; this.done = true; this.setCtl(); this.onEnd?.(); this.settle(); return; }
    this.raf = requestAnimationFrame(n => this.frame(n));
  }
  settle() {
    if (!this.onSettle || this.onSettle()) return;
    let last = performance.now(), n = 0;
    const go = now => { if (!this.done || this.busy) return; const dt = Math.min(now - last, 64) / 1000; last = now; this.onTick?.(this.t, dt); this.scene.render(this.t); if (!this.onSettle() && n++ < 400) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }
  seek(t) { this.paused = true; this.t = t; this.onTick?.(t, 0); this.scene.render(t); this.setCtl(); }
  setVisible(v) { this.visible = v; this.kick(); }
  toggle() { if (this.busy) return; if (this.done) { this.replay(); return; } this.paused = !this.paused; this.setCtl(); this.kick(); }
  /* no rewind: the fixed file leaves, the faulty one comes back, the agents start again */
  replay(next) {
    if (this.busy) { if (next) this.queued = next; return; }   // a second choice during the change: shown right after
    this.busy = true; this.running = false;
    const reset = () => { if (next) next(); else { this.t = 0; this.onTick?.(0, 0); this.scene.render(0); } };
    const resume = () => { this.busy = false; const q = this.queued; if (q) { this.queued = null; this.replay(q); return; } this.done = false; this.paused = false; if (RM.matches) { this.done = true; this.setCtl(); } else this.play(); };
    if (this.swap) { this.swap(reset).then(resume); return; }
    const els = this.fadeEls().filter(Boolean);
    const outs = els.map(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }));
    outs[0].finished.then(() => {
      reset(); outs.forEach(a => a.cancel());
      const ins = this.fadeEls().filter(Boolean).map(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.4,0,.6,1)' }));
      (ins[0]?.finished || Promise.resolve()).then(resume);
    });
  }
  setCtl() {
    const c = this.ctl; if (!c) return;
    c.hidden = RM.matches;
    const st = this.done ? 'replay' : this.paused ? 'play' : 'pause';
    const lab = TX.ctl[st];
    c.querySelector('span').textContent = lab;
    c.querySelector('use').setAttribute('href', ICON[st]);
    c.setAttribute('aria-label', TX.ctl.aria(lab, this.label));
  }
}

function seen(elm, fn, threshold = .3) {
  let on = false;
  new IntersectionObserver(es => es.forEach(e => fn(on = e.isIntersecting)), { threshold }).observe(elm);
  document.addEventListener('visibilitychange', () => fn(on && !document.hidden));
}
const wait = ms => new Promise(r => setTimeout(r, ms));
/* ---------- small scenes in pixels: the brand book read, the export checked ---------- */
class PxScene {
  constructor(layer, build) { this.layer = layer; this.build = build; this.agents = {}; this.layout(); }
  layout() {
    this.steps = this.build(); this.steps.forEach(s => { if (!this.agents[s.agent]) this.agents[s.agent] = makeAgent(this.layer, s.agent); });
    this.total = Math.max(...this.steps.map(s => s.tr.t)) + .3; this.lw = this.layer.offsetWidth; this.steps.forEach(s => { s.at = null; });
  }
  /* what is written around the hands: one box per line, as high as its letters */
  read() {
    const L = this.layer.getBoundingClientRect(), root = this.layer.parentNode, out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), r = document.createRange();
    const put = b => out.push([b.left - L.left - 5, b.top - L.top - 5, b.right - L.left + 5, b.bottom - L.top + 5]);
    for (let n; (n = w.nextNode());) { const e = n.parentElement; if (!n.data.trim() || e.closest('.agents, .sr')) continue;
      const f = parseFloat(getComputedStyle(e).fontSize) * (e.ownerSVGElement ? e.getScreenCTM().a : 1) * .37; r.selectNodeContents(n);
      for (const b of r.getClientRects()) if (b.width > 1) { const m = (b.top + b.bottom) / 2; put({ left: b.left, right: b.right, top: m - f, bottom: m + f }); } }
    root.querySelectorAll('use[href="#dr-logo"]').forEach(u => put(u.getBoundingClientRect()));
    this.words = out;
  }
  /* the side of the hand where its name covers the fewest words while it works; where it would still cover one, it fades out
     before. In the list a name stands above the end of the rule's line */
  place(s, A) {
    const e = s.tr.ev, d = A.tag ??= readChat(A, null, 200), dt = .02, t1 = s.list = e.mq1 == null ? 1e9 : e.keep - .2, T = [];
    for (let t = s.tr.tIn; t < s.tr.t; t += dt) T.push(t);
    const bad = (t, at) => { const p = s.tr.at(t).pos, r = labRect(p[0], p[1], at, d.tw, d.th); return r[0] < 3 || r[2] > this.lw - 3 || this.words.some(k => hit(k, r) > 0); };
    const over = at => T.map(t => bad(t, t < t1 ? at : PxScene.LIST)), sides = [{}, { left: true }, { up: true }, { left: true, up: true }].map(at => ({ at, over: over(at) }));
    const best = sides.reduce((a, b) => b.over.filter(Boolean).length < a.over.filter(Boolean).length ? b : a);
    s.at = best.at; s.seen = veil(T, best.over, dt);
  }
  render(t, pinned) {
    this.steps.forEach(s => s.draw(pinned ? 1e6 : t, pinned));
    if (!pinned && !this.steps[0]?.at) { this.read(); this.steps.forEach(s => this.place(s, this.agents[s.agent])); }
    for (const n in this.agents) {
      const A = this.agents[n], s = this.steps.find(z => z.agent === n), st = pinned ? { pos: [0, 0], press: 0, shape: 'arrow', vis: 0, born: 1 } : s.tr.at(t);
      const at = pinned ? {} : t >= s.list ? PxScene.LIST : s.at;
      if (!pinned && A.side !== at) { A.side = at; setChat(A, null, { d: A.tag, at }); }
      drawAgent(A, st, st.pos[0], st.pos[1], { o: 0, fix: 0, tag: pinned ? 0 : s.seen(t) });
    }
  }
}
PxScene.LIST = { left: true, up: true };

/* ---------- boot ---------- */
/* the layout grid of a band switches on when its agents start */
const gridOn = k => document.querySelector(`.zone--${k}`)?.classList.add('is-on');
document.querySelectorAll('.zone .lg').forEach(lg => { const f = lg.cloneNode(true); f.classList.add('lg--flash'); lg.after(f); });
/* acts only when the size has really changed: an observer also calls once when it starts */
const onSize = (n, fn) => { let w = n.offsetWidth, h = n.offsetHeight; new ResizeObserver(() => { if (n.offsetWidth === w && n.offsetHeight === h) return; w = n.offsetWidth; h = n.offsetHeight; fn(); }).observe(n); };
const rest = () => H.classList.contains('is-twin') || location.hash ? null : new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
/* the set-up runs section by section, each in its own short task; a visitor who lands lower down gets it in one go */
async function boot() {
  /* header: light over the photo, ink on the page */
  const top = document.querySelector('[data-top]'), hero = document.querySelector('.hero');
  /* the page is one light: the box shines on the first section, the night comes back at the foot. The header paints the
     slice of light it stands on, and turns to ink where the light passes the middle; places are read on resize only */
  const rulesB = document.querySelector('.rules'), footW = document.querySelector('.foot-wrap'); let G = null, was = '', ty = null, veil = '';
  const measure = () => { const y = scrollY, px = (n, k) => parseFloat(getComputedStyle(n).backgroundSize.split(',')[1]?.trim().split(' ')[1]) || 0;
    const cs = getComputedStyle(H), len = k => { const d = document.createElement('i'); d.style.cssText = `position:absolute;visibility:hidden;height:var(${k})`; document.body.appendChild(d); const v = d.offsetHeight; d.remove(); return v; };
    G = { h: top.offsetHeight, a: rulesB.getBoundingClientRect().top + y, b: footW.getBoundingClientRect().top + y, sa: len('--seam-1'), sb: len('--seam-2') }; };
  const onScroll = () => {
    const y = scrollY, foot = y + G.h, mid = y + G.h * .5, ua = (mid - G.a) / G.sa, ub = (mid - G.b) / G.sb;
    const at = y >= G.b + G.sb ? 'night' : foot > G.b ? 'up' : y >= G.a + G.sa ? 'paper' : foot > G.a ? 'down' : '';
    const dark = top.classList.contains('is-solid'), solid = ua > (dark ? .44 : .47) && ub < (dark ? .56 : .53);
    if (at !== was) { was = at; for (const k of ['down', 'paper', 'up', 'night']) top.classList.toggle('at-' + k, k === at); }
    if (solid !== dark) top.classList.toggle('is-solid', solid);
    const by = at === 'down' ? G.a - y : at === 'up' ? G.b - y : 0;
    if (by !== ty) { ty = by; top.style.backgroundPositionY = by + 'px'; top.classList.toggle('is-in', by <= 0); }
    const v = clamp(y / 40).toFixed(3); if (v !== veil) { veil = v; top.style.setProperty('--veil', v); }
  };
  const remeasure = () => { measure(); onScroll(); };
  addEventListener('resize', remeasure); new ResizeObserver(remeasure).observe(document.querySelector('main'));
  addEventListener('scroll', onScroll, { passive: true }); remeasure();
  document.querySelectorAll('.top-nav a').forEach(a => {
    const s = document.querySelector(a.getAttribute('href'));
    if (s) new IntersectionObserver(es => es.forEach(e => a.classList.toggle('is-current', e.isIntersecting)), { rootMargin: '-45% 0px -50% 0px' }).observe(s);
  });

  /* hero */
  const stage = document.querySelector('[data-stage]'), view = document.querySelector('[data-view]');
  const board = document.querySelector('[data-board]'), ui = document.querySelector('[data-ui]'), layer = document.querySelector('[data-agents]');
  const off = document.querySelector('[data-off]');
  const fitAll = () => fit(stage, [board, ui, off]);
  fitAll();
  /* the title in lines, each in its own mask; rebuilt when the width changes the breaks */
  const h1 = hero.querySelector('.display'), h1Text = h1.textContent;
  const splitLines = () => {
    h1.textContent = h1Text;
    const words = h1Text.split(' '); h1.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
    const lines = []; let y = null;
    h1.querySelectorAll('.w').forEach(w => { const t = Math.round(w.getBoundingClientRect().top); if (t !== y) { lines.push([]); y = t; } lines[lines.length - 1].push(w.textContent); });
    h1.innerHTML = lines.map((l, i) => `<span class="ln" style="--l:${i}"><span>${l.join(' ')}</span></span>`).join(' ');
    h1.setAttribute('aria-label', h1Text);
  };
  splitLines(); hero.classList.add('has-lines');
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; splitLines(); } });
  /* phone: the camera follows the agent at work, on a critically damped spring */
  const cam = { x: 0, v: 0, on: false };
  const camX = fx => { const Ws = stage.clientWidth, Wv = view.clientWidth; return clamp(Wv / 2 - (FACE[0][0] + fx / 1197 * (FACE[1][0] - FACE[0][0])) * Ws, Wv - Ws, 0); };
  const placeCam = () => { stage.style.transform = cam.on ? `translate3d(${cam.x.toFixed(2)}px,0,0)` : ''; };
  const camMode = () => { cam.on = stage.clientWidth > view.clientWidth * 1.2 && !RM.matches; if (!cam.on) cam.x = 0; placeCam(); };
  camMode(); if (cam.on) { cam.x = camX(260); placeCam(); }
  const heroScene = new Scene({ svg: board, ui, layer, vbw: 1197, vbh: 330.4, build: S => heroSteps(board, S), paced: false, pinAgents: false, chatW: S => S.lw < 700 ? Math.min(190, Math.round(S.lw * .46)) : Math.min(250, Math.round(S.lw * .2)), pad: .2, moves: () => cam.on,
    prep() { this.base = null; }, travel: () => cam.on ? .5 : 0,
    /* where the board stands once the camera has reached an agent */
    look(fx) { this.base ??= [this.ox, cam.x]; if (cam.on) this.ox = this.base[0] - this.base[1] + camX(fx); },
    top: () => (top.getBoundingClientRect().height || 0) + 6, roof: () => top.offsetHeight - 10,
    /* the copy under the board is words too */
    keepOff: () => { const L = layer.getBoundingClientRect(); return [...hero.querySelectorAll('.display, .lede, .actions')].map(n => n.getBoundingClientRect()).map(r => [r.left - L.left - 8, r.top - L.top - 8, r.right - L.left + 8, r.bottom - L.top + 8]); } });
  /* the fill panel is drawn once, unseen, while the light box is still off: its first raster (about 40 ms of GPU at
     DPR 2) no longer lands in the middle of the scene */
  heroScene.picker.warm = true;
  heroScene.picker.draw({ spec: HERO_FILL(), a: .01, x: 0, y: 0, hover: null, sel: [], vals: {} });
  setTimeout(() => { heroScene.picker.warm = false; heroScene.picker.draw(null); }, 350);
  const logEl = document.querySelector('[data-log="hero"]'), said = new Set();
  heroScene.onRender = (t, pinned) => {
    heroScene.steps.forEach(s => { if (s.say && (pinned || t >= s.ev.say1) && !said.has(s.agent)) { said.add(s.agent); const li = document.createElement('li'); li.textContent = `${s.say[0]} ${s.say[1]}`; logEl.appendChild(li); } });
  };
  const focusAt = t => { let fx = 260; heroScene.steps.forEach(s => { if (s.focus && t >= s.focus[0]) fx = s.focus[1]; }); return fx; };
  const camTarget = t => camX(focusAt(t));
  const heroPlayer = new Player(document.querySelector('[data-ctl="hero"]'), () => [board, ui, layer], TX.ctl.hero);
  heroPlayer.onSettle = () => !cam.on || (Math.abs(cam.x - camTarget(heroPlayer.t)) < .5 && Math.abs(cam.v) < 5);
  heroPlayer.onTick = (t, dt) => {
    if (!cam.on) return;
    const target = camTarget(t);
    if (!dt) { cam.x = target; cam.v = 0; }
    else { const w = 3.6; const x0 = cam.x - target, e = Math.exp(-w * dt), k = cam.v + w * x0; cam.x = target + (x0 + k * dt) * e; cam.v = (cam.v - w * k * dt) * e; }
    placeCam();
  };
  /* replay: the light box switches off, the faulty poster goes back in, it lights up again */
  heroPlayer.swap = async reset => {
    hero.classList.add('is-off'); await wait(340);
    said.clear(); logEl.innerHTML = '';
    camMode(); reset();
    hero.classList.remove('is-off', 'is-lit'); void hero.offsetWidth; hero.classList.add('is-lit');
    await wait(1050);
  };
  heroPlayer.load(heroScene);
  if (cam.on) { cam.x = camTarget(0); placeCam(); }
  seen(hero, v => heroPlayer.setVisible(v), .15);
  /* entrance: the light box switches on, then the agents join the file. From the other language (lang.js sets is-twin),
     the box is already lit and the copy is there */
  let lit = false; const TWIN = H.classList.contains('is-twin');
  const startHero = () => { if (lit) return; lit = true; document.documentElement.classList.add('is-struck'); hero.classList.add('is-ready'); if (TWIN && !RM.matches) { hero.classList.add('is-on', 'is-copy'); setTimeout(() => heroPlayer.play(), 400); return; } if (RM.matches) { hero.classList.add('is-copy'); return; } hero.classList.add('is-lit'); setTimeout(() => hero.classList.add('is-copy'), 380); setTimeout(() => heroPlayer.play(), 1000); };
  const img = hero.querySelector('img');
  /* the box strikes once the page's own set-up and first paint are behind it, so its first frames are not dropped */
  const strike = () => requestAnimationFrame(() => requestAnimationFrame(startHero));
  /* the page's largest drawings (the footer's inspected logo, the tool names and the price) are drawn once, unseen,
     while the light box is still off: their first draw costs the GPU 15 to 30 ms once per browser, which otherwise
     lands on the first jump to Pricing */
  let warmed; { const w = document.createElement('div'), parts = [];
    w.setAttribute('aria-hidden', 'true'); w.inert = true;
    w.style.cssText = 'position:fixed;left:0;top:0;z-index:1;opacity:.004;pointer-events:none;color:var(--ink);white-space:nowrap';
    for (const q of ['.where .tools', '.cost .price']) { const n = document.querySelector(q); if (!n) continue; const c = n.cloneNode(true);
      const big = n.querySelector('.price-n');
      /* the price keeps its own size here: as large as that, its figures are drawn as shapes, which is what costs the first time */
      c.style.cssText = `display:grid;margin:0;width:${n.getBoundingClientRect().width}px${big ? ';--fs:' + getComputedStyle(big).fontSize : ''}`; parts.push(c); }
    const foot = document.querySelector('.foot-wrap');
    if (foot) { const c = foot.cloneNode(true); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); c.style.width = document.documentElement.clientWidth + 'px'; parts.push(c); }
    /* one drawing at a time, after the first paint: each has its own frames */
    document.body.appendChild(w); const next = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    warmed = (async () => { await next(); for (const c of parts) { w.appendChild(c); await next(); } setTimeout(() => w.remove(), 300); })(); }
  /* opened in the portfolio, the box waits until the portfolio's curtain leaves, so the visitor sees it strike: the page
     asks its parent; told to hold, it waits for the cue (4 s at most); with no answer within 150 ms (alone, or in any
     other frame) it starts as before */
  const cue = new Promise(go => {
    if (window.parent === window || TWIN) return go();
    let held = false;
    const done = () => { removeEventListener('message', on); go(); };
    const on = e => { const k = e.source === parent && e.data && e.data.type;
      if (k === 'portfolio:hold' && !held) { held = true; setTimeout(done, 4000); } else if (k === 'portfolio:reveal') done(); };
    addEventListener('message', on);
    try { parent.postMessage({ type: 'landing:hello' }, '*'); } catch (e) { done(); }
    setTimeout(() => { if (!held) done(); }, 150);
  });
  let setUp; const allSet = new Promise(r => { setUp = r; }), go = () => Promise.all([cue, allSet, warmed]).then(strike);
  if (img.complete && img.naturalWidth) go(); else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', go, { once: true }); }
  onSize(view, () => { fitAll(); camMode(); if (cam.on) { cam.x = camTarget(heroPlayer.t); cam.v = 0; placeCam(); } heroScene.layout(); heroScene.render(RM.matches ? heroScene.total : heroPlayer.t, RM.matches); });
  await rest();

  /* the brand book: four agents lasso what they read, then keep the rule: it is readable from the start, they ink it */
  const bookBand = document.querySelector('.rules'), book = document.querySelector('[data-book]');
  const rlayer = document.createElement('div'); rlayer.className = 'agents agents--px'; rlayer.setAttribute('aria-hidden', 'true'); bookBand.appendChild(rlayer);
  const reads = [...book.querySelectorAll('.read')], ruleEls = [...document.querySelectorAll('[data-rules] li')];
  const who = ['layout', 'color', 'type', 'tone'].map(k => TX.who[k]);
  const bookScene = new PxScene(rlayer, () => {
    const L = bookBand.getBoundingClientRect();
    return reads.map((g, i) => {
      const svg = g.ownerSVGElement, r = svg.getBoundingClientRect(), k = r.width / 440, rc = g.querySelector('rect');
      const x = +rc.getAttribute('x'), y = +rc.getAttribute('y'), w = +rc.getAttribute('width'), h = +rc.getAttribute('height');
      const P = (a, b) => [r.left - L.left + a * k, r.top - L.top + b * k];
      const start = P(x + w, y - 0), end = P(x, y + h), t0 = .15 + i * .5;
      const from = i % 2 ? [L.width + 30, start[1] + 60] : [start[0] + 140, -30];
      const tr = new Track(from, t0);
      tr.go(start, 24, { T: .42 }).drag(end, .34, 'mq').mark('sel').wait(.08);
      /* then it takes what it read to the list and clicks at the end of the rule's line: the cobalt runs back to its number */
      const rr = ruleEls[i].getBoundingClientRect(), at = [rr.right - L.left - 12, rr.top - L.top + 1];
      tr.go(at, 18, { T: .54 }).click('keep', .06).wait(.4).leave([L.width + 40, at[1] + 90]);
      const e = tr.ev, hs = [...g.querySelectorAll('.h')], box = g.querySelector('rect');
      let mqEl = g.querySelector('.mq'); if (!mqEl) { mqEl = el('rect', { class: 'mq' }, g); }
      const sx0 = start[0] - (x + w) * k + x * k, sx1 = start[0];
      return { agent: who[i], tr, span: [Math.min(sx0, sx1), Math.max(sx0, sx1)], svg, rx: [x, x + w], ev: e, draw(t, pinned) {
        const on = pinned || win(t, e.sel, e.keep + .5);
        box.style.opacity = on ? 1 : 0; hs.forEach(hh => { hh.style.opacity = on ? (pinned ? 1 : clamp((t - e.sel) / .08)).toFixed(3) : 0; });
        if (!pinned && win(t, e.mq0, e.mq1)) { const c = tr.pos(t); const cx = x + w, cy = y, px = (c[0] - (r.left - L.left)) / k, py = (c[1] - (r.top - L.top)) / k; sa(mqEl, 'x', f2(Math.min(cx, px))); sa(mqEl, 'y', f2(Math.min(cy, py))); sa(mqEl, 'width', f2(Math.abs(cx - px))); sa(mqEl, 'height', f2(Math.abs(py - cy))); mqEl.style.opacity = 1; } else mqEl.style.opacity = 0;
        ruleEls[i].classList.toggle('is-kept', pinned || t >= e.keep);
      } };
    });
  });
  bookBand.classList.add('is-scripted');
  /* the layout grid as the agents' tool: on the page being read, the page's own six columns show where the selection lies */
  const pageCols = new Map();
  book.querySelectorAll('svg').forEach(svg => { const gg = el('g', { class: 'pg-cols' }); svg.insertBefore(gg, svg.querySelector('.reads'));
    pageCols.set(svg, [0, 1, 2, 3, 4, 5].map(c => el('rect', { x: 40 + c * 62, y: 0, width: 50, height: 560 }, gg))); });
  const baseBook = bookScene.render.bind(bookScene);
  bookScene.render = (t, pinned) => { baseBook(t, pinned);
    const hot = new Map([...pageCols.keys()].map(k => [k, new Set()]));
    if (!pinned) bookScene.steps.forEach(s => { if (!win(t, s.ev.sel, s.ev.keep + .3)) return;
      pageCols.get(s.svg).forEach((r, n) => { const a = 40 + n * 62, b = a + 50; if (b > s.rx[0] && a < s.rx[1]) hot.get(s.svg).add(n); }); });
    pageCols.forEach((rs, svg) => rs.forEach((r, n) => r.classList.toggle('on', hot.get(svg).has(n)))); };
  let bookT = 0, bookRaf = 0, bookLast = 0, held = false, bookOn = false, bookGo = false;
  const bookTick = now => { bookRaf = 0; if (held || !bookOn) return; const dt = now - bookLast; bookLast = now; bookT = Math.min(bookScene.total, bookT + Math.min(dt, 64) / 1000); bookScene.render(bookT); if (bookT < bookScene.total) bookRaf = requestAnimationFrame(bookTick); };
  bookScene.render(0);
  if (RM.matches) bookScene.render(0, true);
  else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); gridOn('book'); bookGo = bookOn = true; bookLast = performance.now(); if (!bookRaf) bookRaf = requestAnimationFrame(bookTick); } }), { threshold: .35 }).observe(book);
  if (!RM.matches) seen(book, v => { bookOn = v; if (v && bookGo && !bookRaf && bookT < bookScene.total) { bookLast = performance.now(); bookRaf = requestAnimationFrame(bookTick); } }, .02);
  onSize(bookBand, () => { bookScene.layout(); bookScene.render(RM.matches ? 1e6 : bookT, RM.matches); });
  await rest();

  /* the demo: a file view */
  const proof = document.querySelector('[data-proof]'), dlayer = document.querySelector('[data-agents-demo]');
  const ibody = document.querySelector('[data-inspect-body]'), list = document.querySelector('[data-findings]');
  const svgOf = k => proof.querySelector(`[data-visual="${k}"]`);
  const uiOf = k => { const sh = proof.querySelector(`[data-sheet="${k}"]`); let u = sh.querySelector('.demo-ui'); if (!u) { u = el('svg', { class: 'demo-ui', viewBox: svgOf(k).getAttribute('viewBox'), 'aria-hidden': 'true' }); sh.appendChild(u); } return u; };
  const scenes = {}, filesEl = document.querySelector('[data-picker]');
  let curK = 'poster';
  /* the name and the true format of each file over its sheet, and the layers of the open one in the left column */
  proof.querySelectorAll('[data-sheet]').forEach(sh => { const p = document.createElement('p'); p.className = 'sheet-name'; p.setAttribute('aria-hidden', 'true'); p.textContent = TX.file[sh.dataset.sheet].name; sh.appendChild(p); uiOf(sh.dataset.sheet); });
  const LI = { t: '<path d="M2.5 4V2.5h10V4M7.5 2.5v10M5.5 12.5h4"/>', i: '<path d="M1.75 2.25h11.5v10.5H1.75zM1.75 10.5l3.5-3.75 2.75 3 1.75-2 3.5 3.5"/>', v: '<path d="M2 11.5C5 11.5 5 3.5 8 3.5s2 4 5 4"/><path d="M1 10.5h2v2H1zM12 6.5h2v2h-2z"/>' };
  const kind = { times: 't', cta: 't', text: 't', head: 't', legend: 't', photo: 'i', window: 'i' };
  const layersEl = document.createElement('div'); layersEl.className = 'layers'; layersEl.setAttribute('aria-hidden', 'true'); filesEl.appendChild(layersEl);
  const fillLayers = k => { layersEl.innerHTML = `<p class="panel-head">${TX.layers}</p>` + Object.entries(TX.file[k].layers).map(([id, n]) => `<div class="layer" data-l="${id}"><svg viewBox="0 0 15 15">${LI[kind[id] || 'v']}</svg>${n}</div>`).join(''); };
  let libP = null;
  const libOf = () => libP || (libP = new Library(document.querySelector('.side'), proof, dlayer, proof.querySelector('[data-sheet="poster"]'), svgOf('poster')));
  const sceneOf = k => {
    if (!scenes[k]) { const svg = svgOf(k), vb = svg.viewBox.baseVal; scenes[k] = new Scene({ svg, ui: uiOf(k), layer: dlayer, vbw: vb.width, vbh: vb.height, build: S => DEMO[k](svg, S), finish: S => finStep(S, k), read: .11, quiet: true, chatW: S => Math.max(160, Math.min(206, Math.round(S.lw * .3))), pinAgents: false, moves() { return PHONE.matches || this.up > 0; },
      ...(k === 'poster' ? { lib: libOf(), prep() { this.lib.dock(); this.lib.box = null; svg.parentNode.style.transform = ''; } } : {}),
      /* the slide is measured in its larger view on a phone; look() stands where the view will be for each agent */
      ...(k === 'slide' ? { travel: () => PHONE.matches ? .62 : 0, prep() { this.sheet = svg.parentNode; this.base = null; this.sheet.style.transform = PHONE.matches ? 'translate3d(0,0,0) scale(1.25)' : ''; },
        /* up: a panel opens at the foot of the canvas, the slide stands at the top (its name keeps 8 px of air) */
        look(fx, up) { this.base ??= [this.ox, this.oy]; this.lift = Math.min(0, 38 - this.base[1]); if (PHONE.matches) { this.ox = this.base[0] - clamp(fx - 320, 0, 160) * this.k; this.oy = this.base[1] + (up ? this.lift : 0); } } } : {}) }); }
    const s = scenes[k];
    /* on a phone the slide opens 1.25 times larger and the view glides to what each agent fixes, once the previous bubble
       has closed; once it is right, it comes back whole. The view is a function of the scene time, so pause and seek stay exact */
    if (k === 'slide') { const sheet = proof.querySelector('[data-sheet="slide"]'), name = sheet.querySelector('.sheet-name');
      s.preRender = (t, pinned) => {
        if (!PHONE.matches) { if (sheet.style.transform) sheet.style.transform = name.style.transform = ''; return; }
        const st = s.steps.filter(z => z.fx != null), end = s.steps[s.steps.length - 1].ev.fin; let x = st[0].fx, y = st[0].fy;
        for (let i = 1; i < st.length; i++) { const g = mj((t - st[i - 1].ev.shut) / .8); x = lerp(x, st[i].fx, g); y = lerp(y, st[i].fy, g); }
        const m = pinned ? 1 : mj((t - end + .75) / .8), Z = lerp(1.25, 1, m), W = 800 / Z, left = lerp(clamp(x - W / 2, 0, 800 - W), 0, m);
        const v = `translate3d(${(-left * Z * sheet.offsetWidth / 800).toFixed(2)}px,${(y * (1 - m) * (s.lift || 0)).toFixed(2)}px,0) scale(${Z.toFixed(4)})`;
        /* the name and the size of the file stay whole at the edge of the canvas while the view travels */
        if (sheet.style.transform !== v) { sheet.style.transform = v; name.style.transform = `translateX(${(left * sheet.offsetWidth / 800).toFixed(2)}px)`; } }; }
    if (k === 'poster') { const sheet = proof.querySelector('[data-sheet="poster"]'), name = sheet.querySelector('.sheet-name');
      s.preRender = (t, pinned) => { const a = pinned || !s.up ? 0 : s.rise(t); ss(sheet, 'transform', a ? `translate3d(0,${f2(-a * s.up)}px,0)` : ''); ss(name, 'opacity', a ? f2(1 - Math.min(1, a * 2)) : ''); }; }
    s.onRender = (t, pinned) => {
      const T = pinned ? 1e6 : t;
      const cur = [...s.steps].reverse().find(z => T >= (z.ev.fin ?? z.ev.sel ?? z.ev.edit ?? 1e9)) || null;
      const rows = cur?.inspect ? cur.inspect(T) : null;
      inspectRows(rows);
      const open = pinned || !cur || t >= (cur.ev.desel ?? 1e9) ? null : cur.layer ?? null;
      if (open !== layersEl._l) { layersEl._l = open; layersEl.querySelectorAll('.layer').forEach(n => n.classList.toggle('is-on', n.dataset.l === open)); }
      let done = 0;
      [...list.children].forEach((li, i) => { const z = s.steps[i]; if (!z.agent) { li.classList.toggle('is-wait', !(pinned || t >= z.ev.fin)); return; } const f = pinned || t >= z.ev.say1; done += f; li.classList.toggle('is-wait', !(pinned || t >= z.ev.say0)); li.classList.toggle('is-fixed', f); });
      window2();
      /* the file list shows each file as it stands: its thumbnail follows every fix */
      if (s._done !== done) { s._done = done; thumb(k); }
    };
    return s;
  };
  /* the inspector writes only the values that change: a value climbs without laying the panel out again */
  const inspectRows = rows => {
    const key = rows ? rows.map(r => r.k).join('|') : '';
    if (ibody._h !== key) { ibody._h = key; ibody.innerHTML = rows ? rows.map(r => `<div class="irow"><b>${r.k}</b><span class="v"></span></div>`).join('') : `<p class="inspect-empty">${TX.ins.none}</p>`; ibody._v = [...ibody.querySelectorAll('.v')]; }
    rows?.forEach((r, i) => { const n = ibody._v[i], c = `v ${r.cls || ''}${/\d/.test(r.v) ? '' : ' w'}`; if (n.className !== c) n.className = c; if (n.textContent !== r.v) n.textContent = r.v; });
  };
  const TICK = '<svg class="tk" viewBox="0 0 14 12" aria-hidden="true"><path d="M1.5 6.2l3.8 3.9L12.5 1.6"/></svg>';
  const TEAM = { poster: ['image', 'type', 'layout'], post: ['layout', 'color', 'tone'], slide: ['type', 'color', 'layout'] };
  const fill = k => { list.innerHTML = TEAM[k].map(w => `<li class="is-wait"><span class="who">${TX.who[w]}${TICK}</span><br><span class="sr">${TX.colon}</span><span class="fault">${TX[k][w][0]}</span> <span class="fix">${TX[k][w][1]}</span></li>`).join('') + `<li class="is-wait verdict">${TX.file[k].done[1]}</li>`; };
  /* on a phone the list is a window on two comments: when the third agent speaks the first one leaves, so the file, the
     words and the values hold on one screen. The whole list stays in the page for screen readers */
  const two = () => PHONE.matches && !RM.matches;
  const window2 = () => { const c = [...list.children], from = two() ? Math.max(0, c.filter(li => !li.classList.contains('is-wait')).length - 2) : 0; if (list._from === from && list._first === c[0]) return; list._from = from; list._first = c[0]; list.style.setProperty('--up', c[0].offsetTop - c[from].offsetTop + 'px'); c.forEach((li, i) => li.classList.toggle('is-past', i < from)); };
  let listW = '';
  const evenList = () => { const w = list.offsetWidth + '|' + two(); if (w === listW) return; listW = w; const old = list.innerHTML; list.style.height = ''; list.style.minHeight = '0'; let h = 0; for (const k in TEAM) { fill(k); const c = [...list.children]; h = Math.max(h, two() ? Math.max(...c.slice(1).map((li, i) => li.offsetTop + li.offsetHeight - c[i].offsetTop)) : list.offsetHeight); } list.innerHTML = old; list._first = null; list.style.minHeight = h + 'px'; if (two()) list.style.height = h + 'px'; };
  const demoPlayer = new Player(document.querySelector('[data-ctl="demo"]'), () => [proof.querySelector('.sheet.is-on'), dlayer], TX.ctl.demo);
  const thumb = k => { const span = document.querySelector(`[data-thumb="${k}"]`), c = svgOf(k).cloneNode(true);
    c.removeAttribute('data-visual'); c.querySelector('[data-el="grid"]')?.remove(); c.querySelectorAll('[data-el]').forEach(n => n.removeAttribute('data-el')); span.replaceChildren(c); };
  ['post', 'slide'].forEach(thumb);
  const show = k => {
    curK = k; evenList(); fill(k);
    Object.keys(scenes).forEach(n => { if (n !== k) { scenes[n].steps.forEach(s => { s._n = s._o = s._a = s._k = s._s = s._v = s._u = undefined; s.edit?.(-1); }); scenes[n].steps.forEach(s => s.ov.draw({}, scenes[n].k || 1)); } });
    proof.querySelectorAll('[data-sheet]').forEach(s => s.classList.toggle('is-on', s.dataset.sheet === k));
    dlayer.querySelectorAll('.agent:not(.is-probe), .picker').forEach(n => n.remove()); fillLayers(k); layersEl._l = undefined;
    if (scenes[k]) { scenes[k].agents = {}; scenes[k].picker = new Picker(dlayer); scenes[k].layout(); }
    demoPlayer.load(sceneOf(k));
  };
  evenList(); await rest();
  show('poster');
  let started = false;
  filesEl.addEventListener('change', e => {
    started = true;
    if (RM.matches) { show(e.target.value); return; }
    demoPlayer.replay(() => show(e.target.value));
  });
  seen(proof, v => { demoPlayer.setVisible(v); if (v) gridOn('app'); if (v && !started) { started = true; demoPlayer.play(); } }, .45);
  onSize(proof, () => { const s = demoPlayer.scene; if (!s) return; evenList(); s.layout(); s.render(RM.matches ? s.total : demoPlayer.t, RM.matches); });
  await rest();

  /* the export: the chosen tool opens its own window; the agents check the file line by line, then it is ready to leave */
  const where = document.querySelector('.where'), win2 = document.querySelector('.export-win'), elayer = document.createElement('div');
  elayer.className = 'agents agents--px'; elayer.setAttribute('aria-hidden', 'true'); win2.appendChild(elayer);
  const state = win2.querySelector('[data-export-state]'), check = win2.querySelector('[data-export]'), logL = win2.querySelector('.export-log'), body = win2.querySelector('.export-body');
  const bar = win2.querySelector('.export-bar'), vals = [...win2.querySelectorAll('.export-row span:last-child')], goBtn = win2.querySelector('.export-btn'), cap = document.getElementById('export-cap');
  const board0 = win2.querySelector('.export-thumb'), pre = document.createElement('div'); pre.className = 'export-pre'; body.prepend(pre); pre.appendChild(board0);
  const te = (n, k) => n.querySelector(`[data-te="${k}"]`), op = (n, on) => { n.style.opacity = on ? 1 : 0; };
  const tg = te(board0, 'w-bad').parentNode, tw0 = textLen(tg, TX.board.bad), tw1 = textLen(tg, TX.board.good), tsp = spaceLen(tg);
  te(board0, 'w-good').removeAttribute('opacity');
  /* the three other previews are drawn from the demo's files, as they were sent */
  const copyOf = (k, vb) => { const src = svgOf(k), c = src.cloneNode(true); c.removeAttribute('data-visual'); c.setAttribute('class', 'export-thumb'); c.style.aspectRatio = vb; c.querySelectorAll('[data-el]').forEach(n => { n.dataset.te = n.dataset.el; n.removeAttribute('data-el'); n.removeAttribute('style'); }); pre.appendChild(c); return c; };
  const TOOL = {};
  const lines0 = [...logL.children].map((li, i) => ({ who: ['tone', 'color', 'layout'][i], text: li.querySelector('.tw').textContent }));
  TOOL.figma = { svg: board0, go: goBtn.textContent, bar: bar.children[0].textContent, file: bar.children[1].textContent, rows: vals.map(v => v.textContent), cap: cap.textContent, log: lines0, fix: [
    on => { op(te(board0, 'w-bad'), !on); op(te(board0, 'w-good'), on); te(board0, 'w-rest').setAttribute('x', (44 + (on ? tw1 : tw0) + tsp).toFixed(2)); },
    on => { op(te(board0, 'sun-bad'), !on); op(te(board0, 'sun-good'), on); },
    on => te(board0, 'logo').setAttribute('transform', on ? 'translate(-31 35)' : '')] };
  const addTool = (id, svg, fix) => { const t = TX.tools[id], log = t.log.map(([who, text]) => ({ who, text })); TOOL[id] = { svg, go: t.go, bar: t.go, file: t.file, rows: t.rows, log, fix, cap: `${t.file}. ${log.map(l => `${TX.who[l.who]}${TX.colon}${l.text}`).join(' ')}` }; };
  { const c = copyOf('post', '1 / 1'), g = te(c, 'book').parentNode, bx = 40 + textLen(q(svgOf('post'), 'book').parentNode, TX.post.book), logo = te(c, 'logo'); te(c, 'bang').setAttribute('x', bx.toFixed(1)); logo.style.transformBox = 'view-box'; logo.style.transformOrigin = '500px 505px';
    addTool('canva', c, [on => { logo.style.transform = `scaleX(${on ? 1 : 1.18})`; }, on => te(c, 'info').setAttribute('fill', on ? '#1C2045' : '#EBC593'), on => { te(c, 'bang').textContent = on ? TX.post.stop : TX.post.bang; }]); }
  { const c = copyOf('slide', '16 / 9'), src = q(svgOf('slide'), 'caption'), keep = src.style.transform; src.style.transform = 'none'; const b = src.getBBox(); src.style.transform = keep;
    te(c, 't-good').removeAttribute('opacity'); te(c, 'grid').remove();
    addTool('slides', c, [on => { op(te(c, 't-bad'), !on); op(te(c, 't-good'), on); }, on => { ['bars-a', 'sw-a'].forEach(k => te(c, k).setAttribute('fill', on ? '#1C2045' : '#4285F4')); ['bars-b', 'sw-b'].forEach(k => te(c, k).setAttribute('fill', on ? '#F09A3A' : '#34A853')); }, on => { te(c, 'caption').style.transform = `translateX(${(752 + (on ? 0 : 36) - b.x - b.width).toFixed(2)}px)`; }]); }
  { const c = copyOf('poster', '400 / 586.667'), logo = te(c, 'logo'), hd = te(c, 'photo-hd'); logo.style.transformBox = 'view-box'; logo.style.transformOrigin = '376px 556px'; hd.setAttribute('opacity', 1);
    addTool('express', c, [on => op(te(c, 'photo'), !on), on => ['caps-1', 'caps-2'].forEach((k, i) => { const n = te(c, k); n.textContent = (on ? TX.poster.set : TX.poster.caps)[i]; n.setAttribute('letter-spacing', on ? 0 : 1); }), on => { logo.style.transform = on ? 'scale(2.4)' : 'none'; }]); }
  const ready = on => { check.classList.toggle('is-done', on); state.children[0].setAttribute('aria-hidden', on); state.children[1].setAttribute('aria-hidden', !on); };
  let toolK = 'figma';
  /* every tool's three lines take the same height, so the window never moves when the choice changes */
  const writeTool = k => { const T = TOOL[k]; bar.children[0].textContent = T.bar; bar.children[1].textContent = T.file; vals.forEach((v, i) => { v.textContent = T.rows[i]; }); goBtn.textContent = T.go; cap.textContent = T.cap;
    logL.innerHTML = T.log.map(l => `<li><b>${TX.who[l.who]}</b> <span class="tw">${l.text}</span>${TICK}</li>`).join('');
    for (const n in TOOL) TOOL[n].svg.classList.toggle('is-on', n === k); };
  const evenLog = () => { logL.style.minHeight = body.style.minHeight = '0'; let h = 0, b = 0; for (const k in TOOL) { writeTool(k); h = Math.max(h, logL.offsetHeight); b = Math.max(b, body.offsetHeight); } logL.style.minHeight = h + 'px'; body.style.minHeight = b + 'px'; writeTool(toolK); };
  evenLog();
  const expScene = new PxScene(elayer, () => {
    const W = win2.getBoundingClientRect(), T = TOOL[toolK];
    return [...logL.children].map((li, i) => {
      const r = li.querySelector('.tk').getBoundingClientRect(), y = r.top - W.top + 8, tr = new Track([W.width + 70, y + 40 + i * 14], .1 + i * .62);
      tr.go([r.left - W.left + 6, y], 16, { T: .5 }).click('keep', .06).wait(.2).leave([W.width + 90, y - 70]);
      const e = tr.ev;
      return { agent: TX.who[T.log[i].who], tr, draw(t, pinned) { const on = pinned || t >= e.keep; if (this._on === on) return; this._on = on; li.classList.toggle('is-fixed', on); T.fix[i](on); } };
    });
  });
  check.classList.add('is-scripted');
  let expT = 0, expRaf = 0, expLast = 0, expSeen = false, expOn = false;
  const drawExp = t => { expScene.render(t); const k = expScene.steps[2].tr.ev.keep + .4; ready(t >= k); };
  const expTick = now => { expRaf = 0; if (held || !expOn) return; expT = Math.min(expScene.total + .4, expT + Math.min(now - expLast, 64) / 1000); expLast = now; drawExp(expT); if (expT < expScene.total + .4) expRaf = requestAnimationFrame(expTick); else TOOL[toolK].done = true; };
  const runExp = () => { if (!expRaf) { expLast = performance.now(); expRaf = requestAnimationFrame(expTick); } };
  /* a tool already checked shows its result at once */
  const loadExp = () => { elayer.replaceChildren(); expScene.agents = {}; expScene.layout(); if (RM.matches || TOOL[toolK].done) { expT = 1e6; expScene.render(1e6, true); ready(true); } else { expT = 0; drawExp(0); if (expSeen) runExp(); } };
  loadExp();
  const toolsEl = where.querySelector('.tools'), btns = [...toolsEl.querySelectorAll('.tool')], swap = [bar, body, logL];
  const link = document.createElement('i'), dot = document.createElement('i'); link.className = 'tool-link'; dot.className = 'tool-end'; link.setAttribute('aria-hidden', 'true'); dot.setAttribute('aria-hidden', 'true'); where.append(link, dot);
  const placeLink = () => { const B = btns.find(b => b.dataset.tool === toolK).getBoundingClientRect(), O = where.getBoundingClientRect(), W = win2.getBoundingClientRect(), x0 = Math.round(B.right - O.left + 12), x1 = Math.round(W.left - O.left), y = Math.round(B.top - O.top + B.height / 2);
    link.style.transform = `translate(${x0}px,${y}px) scaleX(${(x1 - x0) / 100})`; dot.style.transform = `translate(${x1}px,${y + .75}px)`; };
  let swapId = 0;
  const pick = k => { if (k === toolK) return; toolK = k; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === k)); placeLink();
    const id = ++swapId; cancelAnimationFrame(expRaf); expRaf = 0; swap.forEach(n => n.classList.add('is-out'));
    setTimeout(() => { if (id !== swapId) return; writeTool(k); loadExp(); swap.forEach(n => n.classList.remove('is-out')); }, RM.matches ? 0 : 130); };
  swap.forEach(n => n.classList.add('export-swap'));
  toolsEl.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(li.querySelector('.tool').dataset.tool); });
  if (!RM.matches) new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); expSeen = expOn = true; runExp(); }), { threshold: .5 }).observe(win2);
  if (!RM.matches) seen(win2, v => { expOn = v; if (v && expSeen && !TOOL[toolK].done && expT < 1e5) runExp(); }, .02);
  { let w0 = 0; new ResizeObserver(() => { const w = win2.offsetWidth; if (w !== w0) { w0 = w; evenLog(); const t = expT; loadExp(); if (!RM.matches && t < 1e5) { expT = t; drawExp(t); } } placeLink(); }).observe(win2); }

  await rest();
  /* the price is selected and measured: its true size on this screen, and the space to the words beside it */
  { const cost = document.querySelector('.cost'), n = cost.querySelector('.price-n'), t = cost.querySelector('.price-t'), sel = document.createElement('span'), gap = document.createElement('span');
    sel.className = 'price-sel'; sel.innerHTML = '<i></i>'.repeat(8) + '<b class="price-size"></b>'; gap.className = 'price-gap'; gap.innerHTML = '<b></b>'; [sel, gap].forEach(x => x.setAttribute('aria-hidden', 'true')); n.append(sel, gap);
    new ResizeObserver(() => { const s = sel.getBoundingClientRect(), b = n.getBoundingClientRect(), x = t.getBoundingClientRect(), w = Math.round(x.left - s.right);
      sel.lastChild.textContent = `${Math.round(s.width)} × ${Math.round(s.height)}`; gap.style.left = `${s.right - b.left}px`; gap.style.width = Math.max(0, x.left - s.right) + 'px'; gap.style.top = Math.round(x.top + x.height / 2 - b.top) + 'px'; gap.firstChild.textContent = w; gap.style.display = w > 60 ? '' : 'none'; }).observe(cost);
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); cost.classList.add('is-seen'); } }), { threshold: .6 }).observe(n); }

  /* hover: the lasso starts from the corner the pointer came in by; a selected button shows its size */
  document.querySelectorAll('.sel').forEach(n => {
    n.addEventListener('pointerenter', e => { const r = n.getBoundingClientRect();
      n.style.setProperty('--ox', e.clientX < r.left + r.width / 2 ? '0%' : '100%'); n.style.setProperty('--oy', e.clientY < r.top + r.height / 2 ? '0%' : '100%');
      if (n.classList.contains('btn')) n.dataset.size = `${Math.round(r.width)} × ${Math.round(r.height)}`; });
    n.addEventListener('focus', () => { if (n.classList.contains('btn')) { const r = n.getBoundingClientRect(); n.dataset.size = `${Math.round(r.width)} × ${Math.round(r.height)}`; } });
  });

  /* the close: one red line, drawn by hand under the words. When the address is wrong it comes down and marks the field, as the
     agents mark a file; once it is right it goes back up and a cobalt line takes its place.
     Two edges, not a stroke: the end keeps the cut of the logo's own line all the way */
  const endB = document.querySelector('.end'), form = document.querySelector('[data-form]'), out = form.querySelector('[data-out]'), mail = form.mail, field = form.querySelector('.field');
  const line = (() => {
    const svg = el('svg', { class: 'redline', 'aria-hidden': 'true' }), base = el('path', { class: 'r' }, svg), over = el('path', {}, svg), rl = endB.querySelector('.rl'), rafs = {}; endB.prepend(svg);
    let A, B, m = -1, d = 0, top2 = null;   /* m: how much is drawn, d: how far it has come down, in seconds */
    const read = () => { const O = endB.getBoundingClientRect(), a = rl.getBoundingClientRect(), f = field.getBoundingClientRect(), fs = parseFloat(getComputedStyle(rl).fontSize), h = fs * .085;
      A = { x0: a.left - O.left + fs * .02, x1: a.right - O.left, y: a.bottom - O.top - h / 2, h, fs }; B = { x0: f.left - O.left, x1: f.right - O.left, y: f.bottom - O.top - 1.5, h: 3 }; };
    /* x0..x1 at heights yl and yr, h thick, cut at 45 degrees; rough: how much of the hand is left in it (1 to 0) */
    const shape = (x0, x1, yl, yr, h, rough) => { const N = rough > .001 ? 28 : 1, up = [], dn = [], L = Math.max(x1 - x0, .01), c = Math.min(h, L), full = Math.max(A.x1 - A.x0, 1);
      for (let i = 0; i <= N; i++) { const u = i / N, x = x0 + L * u, v = L * u / full, y = lerp(yl, yr, u), w = rough * h * (.075 * Math.sin(1.1 + v * 5.3) + .035 * Math.sin(.4 + v * 12.7)), t = h / 2 * (1 + rough * (.05 * Math.sin(2 + v * 7.9) - .07 * Math.exp(-v * 26)));
        up.push(`${f2(x)} ${f2(y + w - t)}`); dn.push(`${f2(x - c * u)} ${f2(y + w + t)}`); }
      return `M${up.join('L')}L${dn.reverse().join('L')}Z`; };
    /* the hand: it starts slowly, runs, and slows into the end, with the small unevenness of a real stroke */
    const hand = u => { u = clamp(u); return clamp(mj(Math.pow(u, .86)) + .014 * Math.sin(u * 14) * Math.sin(Math.PI * u)); };
    const T1 = .95, T2 = .56, lag = .07, FT = T2 + lag;
    const paint = () => { field.classList.toggle('has-line', d >= FT - .06);
      if (d <= 0) { base.setAttribute('d', shape(A.x0, lerp(A.x0, A.x1, hand(m / T1)), A.y, A.y, A.h, 1)); return; }
      const r = mj(d / T2), l = mj((d - lag) / T2);   /* the end leaves first, the start follows: the line leans, then lands level */
      base.setAttribute('d', shape(lerp(A.x0, B.x0, l), lerp(A.x1, B.x1, r), lerp(A.y, B.y, l), lerp(A.y, B.y, r), lerp(A.h, B.h, mj(d / (T2 * .9))), 1 - l)); };
    const run = (k, T, fn) => { cancelAnimationFrame(rafs[k]); if (RM.matches || T <= 0) { fn(Math.max(T, 0)); return; }
      let t = 0, last = performance.now(); const go = now => { t = Math.min(T, t + clamp((now - last) / 1000, 0, .064)); last = now; fn(t); if (t < T) rafs[k] = requestAnimationFrame(go); }; rafs[k] = requestAnimationFrame(go); };
    const stroke = u => { const [, h] = top2, y = B.y - (h - 3) / 2; over.setAttribute('d', shape(B.x0, lerp(B.x0, B.x1, hand(u)), y, y, h, .5)); field.classList.toggle('is-ruled', u >= .98); };
    const again = (cls, T, h) => { top2 = [cls, h]; over.setAttribute('class', cls); run('over', T, t => stroke(t / T)); };
    const clear = () => { cancelAnimationFrame(rafs.over); top2 = null; over.setAttribute('d', ''); field.classList.remove('is-ruled'); };
    const full = () => { cancelAnimationFrame(rafs.base); m = T1; };
    const down = () => { clear(); full(); if (d >= FT) { again('r', .4, 6); return; } const d0 = d; run('base', FT - d0, t => { d = d0 + t; paint(); }); };   /* already there: it strikes again */
    const up = () => { if (d <= 0) return; const d0 = d; run('base', d0, t => { d = d0 - t; paint(); }); };
    new ResizeObserver(() => { read(); if (m >= 0) paint(); if (top2) stroke(1); }).observe(endB);
    read();
    return { play: () => run('base', T1, t => { m = t; paint(); }), rest: () => { full(); paint(); }, down, up, clear,
      done: () => { up(); again('k', .45, 4); }, at: t => { cancelAnimationFrame(rafs.base); m = Math.min(t, T1); d = clamp(t - T1, 0, FT); paint(); } };
  })();
  if (RM.matches) line.rest();
  else {   /* it plays when the words are there, or as soon as the field shows; if the words went by, the line is already in place */
    const words = endB.querySelector('.title'), io = new IntersectionObserver(es => es.forEach(e => {
      if (e.target === words && !e.isIntersecting && e.boundingClientRect.bottom < 0) { io.disconnect(); line.rest(); }
      else if (e.intersectionRatio >= (e.target === words ? .9 : .5)) { io.disconnect(); line.play(); } }), { threshold: [0, .5, .9] });
    io.observe(words); io.observe(field);
  }

  /* the footer measures its own logo, as an agent would */
  const mk = document.querySelector('.mk');
  if (mk) new ResizeObserver(() => { const r = mk.getBoundingClientRect(), x = Math.round(r.left - mk.querySelector('.mk-space').getBoundingClientRect().left);
    mk.querySelectorAll('.mk-cote b').forEach(b => { b.textContent = x; });
    mk.querySelector('.mk-size').textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`; }).observe(mk);

  /* the form answers honestly, and the line answers with it */
  out.id = 'mail-out'; mail.setAttribute('aria-describedby', 'mail-out');
  const okMail = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim());
  const say = k => { out.textContent = k ? TX.form[k] : ''; out.classList.toggle('is-ok', k === 'ok'); out.classList.toggle('is-bad', k === 'bad'); if (k === 'bad') mail.setAttribute('aria-invalid', 'true'); else mail.removeAttribute('aria-invalid'); };
  form.addEventListener('submit', e => { e.preventDefault(); if (okMail()) { say('ok'); line.done(); } else { say('bad'); line.down(); mail.focus(); } });
  mail.addEventListener('input', () => { if (out.textContent && (!mail.getAttribute('aria-invalid') || okMail())) { say(''); line.clear(); line.up(); } });
  RM.addEventListener?.('change', () => location.reload());
  setUp();
  /* frame-exact review: holds the two small scenes at a given time */
  window.__rl = { hero: heroPlayer, demo: demoPlayer, show, heroScene, bookScene, expScene, scenes, book: t => { held = true; bookScene.render(t); }, exp: t => { held = true; drawExp(t); }, pick, line };
}

const ready = Promise.race([Promise.all(['600 60px "Mona Sans"', '330 70px Fraunces', '430 22px Fraunces', '450 15px "Martian Mono"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]);
const start = () => ready.then(boot).then(() => H.classList.add('is-live')).catch(e => { H.classList.replace('js', 'nojs'); console.error(e); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
