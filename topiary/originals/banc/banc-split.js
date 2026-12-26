// Banc : le recoupement. Quand les sources se contredisent, le banc se partage en deux autour des deux
// réponses que donne le web ; puis Banc tranche : le banc de la réponse périmée pâlit et se défait,
// celui du texte en vigueur se resserre. Même matière que le hero (banc-school.js), sur un second canevas,
// créé quand la section approche.
//
// Le cas est vrai : avant la loi n° 2024-364 du 22 avril 2024, un arrêt maladie non professionnel
// n'ouvrait aucun congé payé ; depuis, l'article L3141-5-1 du Code du travail en donne 2 jours
// ouvrables par mois (24 au plus par période de référence). Vérifié le 2026-11-06. Les nombres de
// pages (9 et 4) sont ceux de la démonstration.
//
// Le film n'avance que dans la boucle : il s'arrête avec la pause, hors écran et onglet caché.
import { createSchool, whenMono, P } from './banc-school.js';

const params = new URLSearchParams(location.search);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SHARE = 9 / 14;                   // part du banc qui suit la réponse périmée : 9 pages sur 14 (au téléphone, la moitié : chaque anneau a sa largeur)
const T_FIGS = [0.42, 0.8];             // s après le partage : chaque chiffre s'écrit, sa place se libère avec lui
const T_FACTS = 0.6;                    // s après le partage : les faits s'écrivent sous les chiffres
const PER_CHAR = 0.009;                 // s par caractère
const T_VERDICT = P('verdict', 2.7);    // s après le partage : les deux bancs sont formés, Banc tranche

export function mountSplit({ texts, isReduced, cssOn, isPaused, onPause, onScreen }) {
  const sec = document.getElementById('recoupement');
  if (!sec) return;
  window.__bancSplit = true;            // la page a son script : la classe « js » posée en tête peut rester
  const $ = (s) => sec.querySelector(s);
  const canvas = $('.split-school');
  const stage = $('.split-stage');
  const nums = [...sec.querySelectorAll('.claim-n')];
  const units = [...sec.querySelectorAll('.claim-u')];
  const caps = [...sec.querySelectorAll('.claim-cap')];
  const facts = [...sec.querySelectorAll('.claim-f')];

  let school = null, failed = false;
  // des poissons plus petits que ceux du hero : deux bancs tiennent dans la place d'un
  function create() {
    if (school || failed) return;
    try {
      school = createSchool(canvas, { seed: 23, count: (W) => P('sn', W >= 1024 ? 150 : W >= 601 ? 120 : 76), size: (W, H) => P('sl', W >= 1024 ? clamp(H * 0.135, 100, 150) : W >= 601 ? 92 : 80) });
    } catch (e) { console.warn('banc, recoupement', e); }
    if (!school) { failed = true; canvas.remove(); }
  }
  if (isReduced()) create();

  const forced = params.has('coupe') ? clamp(Number(params.get('coupe')) || 0, 0, 2) : -1;
  // le film ne se joue qu'une fois, à l'arrivée ; sinon (mouvement réduit, état posé) tout est déjà là
  const armed = !isReduced() && forced < 0;
  let phase = 0;                        // 0 : un seul banc ; 1 : partagé ; 2 : verdict
  let started = false;
  const clear = [false, false];         // la place de chaque chiffre est libre

  /* ---------- l'écriture des faits : chaque caractère à sa place, révélé par l'opacité ----------
     (le texte entier est lu par les lecteurs d'écran dans un .sr ; cette copie leur est cachée) */
  let t0 = T_FACTS;
  const chars = facts.map((el) => {
    if (!armed) return { list: [], at: 0, k: 0 };
    const list = [];
    const walk = (node) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType !== 3) { walk(n); continue; }
        const frag = document.createDocumentFragment();
        for (const ch of n.data) { const sp = document.createElement('span'); sp.className = 'c'; sp.textContent = ch; frag.append(sp); list.push(sp); }
        n.replaceWith(frag);
      }
    };
    walk(el);
    const at = t0;
    t0 += list.length * PER_CHAR + 0.25;
    return { list, at, k: 0 };
  });

  /* ---------- la mise en page : zones calmes, zones évitées, anneaux ---------- */
  const rel = (r, s) => [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top];
  const textRect = (el, s) => { const range = document.createRange(); range.selectNodeContents(el); return rel(range.getBoundingClientRect(), s); };
  const pad = (r, p) => [r[0] - p, r[1] - p, r[2] + p, r[3] + p];
  const union = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  const zone = (r, level, fade) => [...r, level, fade];

  let geo = null;
  function measure() {
    const s = sec.getBoundingClientRect();
    const q = textRect($('.split-q'), s);
    // la réponse en grand : le chiffre (sa boîte de ligne, serrée) et son unité
    const figs = nums.map((n, i) => union(rel(n.getBoundingClientRect(), s), textRect(units[i], s)));
    const capR = caps.map((c) => rel(c.getBoundingClientRect(), s));
    const W = s.width, H = s.height;
    const small = W < 601;
    // un anneau par réponse : il tourne autour du chiffre et de son unité, entre la question et la légende
    // au téléphone les deux réponses sont l'une sous l'autre : chaque anneau prend toute la largeur
    const dist = small ? Infinity : Math.abs((figs[1][0] + figs[1][2]) - (figs[0][0] + figs[0][2])) / 2;
    const spill = small ? 1.16 : 1.17;                 // les couloirs débordent de l'anneau d'autant
    const rings = figs.map((f, i) => {
      const hw = (f[2] - f[0]) / 2, hh = (f[3] - f[1]) / 2;
      const cx = small ? W / 2 : (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2 + (small ? 4 : 6);
      const lim = Math.min(cx - (small ? 14 : 40), W - cx - (small ? 14 : 40), dist / 2 - 30);
      const rx = small ? lim / spill : Math.min(hw + P('srx', 170), lim / spill);
      const top = small && i ? capR[0][3] : q[3], room = Math.min(cy - top, capR[i][1] - cy) - (small ? 15 : 2);
      return { cx, cy, rx, ry: Math.min(hh + (small ? 60 : 90), room / spill) };
    });
    // un seul banc, avant le partage : une ellipse qui enveloppe les deux places
    const [a, b] = rings;
    const one = small ? { cx: W / 2, cy: (a.cy + b.cy) / 2, rx: a.rx * 0.94, ry: (b.cy - a.cy) / 2 + a.ry * 0.62 }
      : { cx: (a.cx + b.cx) / 2, cy: (a.cy + b.cy) / 2, rx: Math.min((b.cx - a.cx) / 2 + a.rx * 0.8, (W / 2 - 24) / 1.24), ry: Math.max(a.ry, b.ry) * 0.94 };
    geo = { W, H, small, rings, one, q, figs, capR };
    return geo;
  }
  // zones calmes : au-dessus de la question, sous les légendes, et sur chaque chiffre quand il s'écrit (un ovale doux,
  // pas un rectangle : la zone est petite, son fondu est large)
  function rects() {
    const { W, H, small, q, figs, capR } = geo, far = 6000, f = small ? 24 : 44, last = small ? capR[1][1] : Math.min(capR[0][1], capR[1][1]);
    return [
      zone([-far, -far, W + far, q[3] + 2], 0, f), zone([-far, last - 6, W + far, H + far], 0, f),
      ...figs.map((r, i) => [...pad(r, small ? -4 : -8), clear[i] ? 0 : 1, small ? 30 : 56, 4.5]),
      ...(small ? [[-far, capR[0][1] - 2, W + far, capR[0][3] + 2, phase ? 0 : 1, 14, 5]] : []),
    ];
  }

  // avant le partage, un seul banc ; ensuite un par réponse. Au verdict, le banc écarté ralentit, s'élargit et
  // dérive ; le banc retenu se resserre
  function aim(opts) {
    if (!school || !geo) return;
    const { rings, one, small } = geo, v = phase >= 2;
    const base = { dir: -1, rz: small ? 120 : P('srz', 230), thick: P('sth', 0.8) };
    if (phase < 1) { school.set([{ ...base, ...one, thick: 0.9 }], opts); return; }
    school.set([
      { ...base, ...rings[0], rx: rings[0].rx * (v ? 1.05 : 1), speed: v ? 0.5 : 1.1, thick: v ? 1 : 0.8, drift: v ? (small ? 8 : 16) : 0 },
      { ...base, ...rings[1], rx: rings[1].rx * (v ? (small ? 0.88 : 0.93) : 1), ry: rings[1].ry * (v ? 0.95 : 1), speed: v ? 1.15 : 1.1, thick: v ? 0.62 : 0.8 },
    ], opts);
  }
  function layout(opts) {
    if (!school || !cssOn()) return;
    const g = measure();
    school.resize(Math.round(g.W), Math.round(g.H));
    school.st.foot = 60;
    school.st.rects = rects();
    const first = !school.mills.length;
    aim(opts || (first ? { now: true } : { rate: 3 }));
    if (first) school.seat();
  }

  /* ---------- les temps du film ---------- */
  // le partage : les poissons de gauche (9 sur 14) suivent la réponse périmée, les autres le texte en vigueur ;
  // dans chaque banc, chacun prend la place libre la plus proche sur son anneau
  function split(now) {
    phase = Math.max(phase, 1);
    sec.classList.add('is-split');
    if (!school) return;
    layout({ rate: now ? 60 : 2.6 });
    const { small } = geo, order = [...school.fish].sort((a, b) => (small ? a.y - b.y : a.x - b.x));
    const n = order.length, k = Math.round(n * (small ? 0.5 : SHARE));
    order.forEach((f, i) => { f.g = i < k ? 0 : 1; });
    school.seat();
    if (!now) { school.rush(0.8); school.wave(geo.W / 2, geo.one.cy, { speed: 1500, amp: 1, len: 0.6 }); }   // le banc se fend d'un coup
  }
  // le verdict : le banc de la réponse périmée pâlit, s'estompe et se défait ; l'autre se resserre
  function verdict(now) {
    phase = 2;
    sec.classList.add('is-verdict');
    if (!school) return;
    aim({ rate: 1.7 });
    school.dim(0, 0.3, now);
    if (!now) school.rush(0.4, 1);
  }
  function showAll() { for (const c of chars) { c.list.forEach((sp) => sp.classList.add('on')); c.k = c.list.length; } }

  // un état posé d'un coup (mouvement réduit, pause, captures) : le banc s'installe hors écran
  function pose(p) {
    started = true;
    phase = p;
    clear.fill(p > 0);
    layout();                       // le banc naît à la première mise en page : il faut ses poissons avant de les répartir
    if (p >= 1) split(true);
    if (p >= 2) verdict(true);
    showAll();
    still(1.5);
  }
  // une image arrêtée, dès que les programmes sont prêts
  function still(sec2) {
    if (!school) return;
    school.snap();
    if (sec2) school.settle(sec2);
    (function draw(n) { if (!school.render() && n < 200) setTimeout(draw, 30, n + 1); })(0);
  }

  let film = null;                      // { t : temps du film (s), v : verdict rendu }
  function start() {
    if (started) return;
    started = true;
    if (!armed || isPaused() || !school) { pose(2); return; }
    split();
    film = { t: 0, v: false };
  }
  function tickFilm(dt) {
    if (!film) return;
    film.t += dt;
    T_FIGS.forEach((at, i) => { if (!clear[i] && film.t >= at) { clear[i] = true; if (school) school.st.rects = rects(); } });
    for (const c of chars) {
      while (c.k < c.list.length && film.t >= c.at + c.k * PER_CHAR) c.list[c.k++].classList.add('on');
    }
    if (!film.v && film.t >= T_VERDICT) { film.v = true; verdict(); }
    if (film.v && chars.every((c) => c.k >= c.list.length)) film = null;
  }

  /* ---------- la boucle : à chaque image de l'écran ; arrêtée hors écran, onglet caché ou en pause ---------- */
  let running = !isReduced() && !params.has('fige');
  let visible = false, last = 0, raf = 0, wantAt = 0;
  function loop(now) {
    raf = 0;
    if (!running || isPaused() || !visible || document.hidden) { last = 0; return; }
    raf = requestAnimationFrame(loop);
    if (!last) { last = now; return; }
    const dt = Math.min(now - last, 40) / 1000;
    last = now;
    // le banc entier se voit un instant (420 ms à l'écran) avant de se partager
    if (!started && wantAt && now - wantAt >= 420 && school.ready()) start();
    school.step(dt);
    school.render();
    tickFilm(dt);
  }
  function wake() { if (school && running && !isPaused() && visible && !document.hidden && !raf) raf = requestAnimationFrame(loop); }

  // la section approche : le banc se crée, sa première image est prête avant d'entrer à l'écran
  let up = false;
  function mount() {
    if (up) return;
    if (!cssOn()) { addEventListener('load', mount, { once: true }); return; }
    up = true;
    create();
    if (!school) { if (!started) pose(2); return; }
    layout();
    if (forced >= 0) pose(forced);
    else if (!armed) pose(2);
    else still(0.5);
    new ResizeObserver(() => { layout(); if (!running || isPaused()) still(); }).observe(sec);
    whenMono(() => { school.font(); if (!running || isPaused()) school.render(); });
    school.back = () => { if (!running || isPaused()) still(); };
    document.fonts.ready.then(() => { layout(); if (!running || isPaused()) still(); });
    wake();
  }
  const near = new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); mount(); } }, { rootMargin: '900px 0px' });
  Promise.resolve(window.__gl).then(() => near.observe(sec));       // never before the worker has opened WebGL (index.html)
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; onScreen(es[0].intersectionRatio > 0.3 && running && !failed); wake(); }, { threshold: [0, 0.3] }).observe(sec);
  document.addEventListener('visibilitychange', wake);

  // le film part quand la scène est bien à l'écran, et y reste : un passage au défilement ne le lance pas
  if (forced < 0 && armed) {
    const io = new IntersectionObserver((es) => {
      if (started) { io.disconnect(); return; }
      if (!es[0].isIntersecting) { wantAt = 0; return; }
      mount();
      // en pause (ou sans banc), l'état final est posé d'un coup
      if (isPaused() || !school) { start(); io.disconnect(); return; }
      wantAt = performance.now();
      wake();
    }, { threshold: P('seuil', 0.5) });
    io.observe(stage);
  }

  // la pause est celle de la page ; mise avant le partage, la scène à l'écran : l'état final, sans mouvement
  onPause((p) => { if (p && !started && wantAt) start(); wake(); });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
    running = !isReduced() && !params.has('fige');
    if (!running) { film = null; create(); pose(2); }
    wake();
  });

  // banc d'essai : ?shot expose le banc du recoupement
  if (params.has('shot')) {
    window.__split = {
      get school() { return school; }, start, pose, mount,
      stop() { running = false; },
      tick(dt) { school.step(dt); school.render(); tickFilm(dt); },
      frame() { return canvas.toDataURL('image/png'); },
      phase: () => phase,
      filmT: () => (film ? film.t : -1),
    };
  }
  return { warm: create };
}
