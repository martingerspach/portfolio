// Banc : le recoupement. Quand les sources se contredisent, le banc se partage en deux autour des deux
// réponses que donne le web ; puis Banc tranche : le 0 tombe dans sa légende, son banc le quitte et rejoint
// l'autre. Il reste un seul anneau autour d'un seul chiffre. Même matière que le hero (banc-school.js), sur un second canevas,
// créé quand la section approche.
//
// Le cas est vrai : avant la loi n° 2024-364 du 22 avril 2024, un arrêt maladie non professionnel
// n'ouvrait aucun congé payé ; depuis, l'article L3141-5-1 du Code du travail en donne 2 jours
// ouvrables par mois (24 au plus par période de référence). Vérifié le 2026-11-06. Les nombres de
// pages (9 et 4) sont ceux de la démonstration.
//
// Le film n'avance que dans la boucle : il s'arrête avec la pause, hors écran et onglet caché.
import { createSchool, whenMono, P } from './banc-school.js?v=6';

const params = new URLSearchParams(location.search);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SHARE = 9 / 14;                   // part du banc qui suit la réponse périmée : 9 pages sur 14 (au téléphone, la moitié : chaque anneau a sa largeur)
const T_FIGS = [0.42, 0.8];             // s après le partage : chaque chiffre s'écrit, sa place se libère avec lui
const T_FACTS = 0.6;                    // s après le partage : les faits s'écrivent sous les chiffres
const PER_CHAR = 0.009;                 // s par caractère
const T_VERDICT = P('verdict', 2.7);    // s après le partage : les deux bancs sont formés, Banc tranche

export function mountSplit({ texts, isReduced, cssOn, isPaused, onPause }) {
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
      school = createSchool(canvas, { seed: 23, count: (W) => P('sn', W >= 1024 ? 168 : W >= 601 ? 130 : 84), size: (W, H) => P('sl', W >= 1024 ? clamp(H * 0.13, 100, 140) : W >= 601 ? 92 : 74) });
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

  /* ---------- la mise en page : zones calmes, anneaux ---------- */
  const rel = (r, s) => [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top];
  const textRect = (el, s) => { const range = document.createRange(); range.selectNodeContents(el); return rel(range.getBoundingClientRect(), s); };
  // une boîte telle qu'elle est posée, sans les transformations en cours
  const laid = (el) => { let x = 0, y = 0; for (let e = el; e && e !== sec; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y, x + el.offsetWidth, y + el.offsetHeight]; };
  const BEFORE = Number(getComputedStyle(document.documentElement).getPropertyValue('--before')) || 0.74;
  const mid = (r) => (r[0] + r[2]) / 2;

  let geo = null;
  function measure() {
    const s = sec.getBoundingClientRect(), W = s.width, H = s.height, small = W < 601;
    const q = textRect($('.split-q'), s), n = nums.map(laid), u = units.map(laid), capT = Math.min(...caps.map((c) => laid(c)[1]));
    // avant le verdict : le chiffre réduit sur sa ligne de base, et son unité
    const figs = n.map((r, i) => { const w = (r[2] - r[0]) * BEFORE / 2, h = (r[3] - r[1]) * BEFORE, c = mid(r); return [Math.min(c - w, u[i][0]), r[3] - h, Math.max(c + w, u[i][2]), u[i][3]]; });
    const top = q[3] + (small ? 6 : 10), low = capT - (small ? 10 : 14), size = small ? 74 : clamp(innerHeight * 0.13, 92, 140);
    // un anneau par réponse
    const dist = small ? Infinity : Math.abs(mid(figs[1]) - mid(figs[0]));
    const rings = figs.map((f, i) => {
      const cx = small ? W / 2 : mid(f), cy = (f[1] + f[3]) / 2;
      const lim = Math.min(cx - (small ? 24 : 40), dist / 2 - 14);
      const lid = small && i ? (figs[0][3] + f[1]) / 2 : top, floor = small && !i ? (f[3] + figs[1][1]) / 2 : low;
      return { cx, cy: (cy + (lid + floor) / 2) / 2, rx: small ? Math.min(W * 0.4, W / 2 - 40) : Math.min((f[2] - f[0]) / 2 + 150, lim * 0.86), ry: Math.min(cy - lid, floor - cy) - size * (small ? 0.14 : 0.5) };
    });
    // un seul banc, avant le partage : une ellipse qui enveloppe les deux places
    const [a, b] = rings, half = (low - top) / 2, cy = (top + low) / 2;
    const one = small ? { cx: W / 2, cy, rx: Math.min(W * 0.4, W / 2 - 40), ry: half * 0.8 } : { cx: W / 2, cy, rx: Math.min((b.cx - a.cx) / 2 + a.rx, W / 2 - 60), ry: half * 0.7 };
    // après : un anneau pour toute la section. Le devant du banc est plus épais que le fond, le chiffre est un peu au-dessus du milieu
    const last = small ? { cx: W / 2, cy, rx: W / 2 - 41, ry: half - 26, thick: 0.5, far: 0.8 } : { cx: W / 2, cy: cy - 6, rx: Math.min(W * P('lrx', 0.375), 780), ry: half - size * P('lry', 0.45), thick: P('lth', 0.7), far: P('lfar', 0.4) };
    // le trajet des deux chiffres
    const st = sec.style, on = [n[1][0], n[1][1], n[1][2], u[1][3]];
    const slide = small ? cy - (on[1] + on[3]) / 2 : W / 2 - mid(on), dx = small ? 0 : slide, dy = small ? slide : 0;
    st.setProperty('--slide', `${Math.round(slide)}px`);
    // le 0 se pose sur celui de la légende : même corps, même ligne de base (0,78 : la part haute de Manrope dans sa ligne)
    const zEl = $('.claim-z'), z = laid(zEl), hz = z[3] - z[1], px = (el) => parseFloat(getComputedStyle(el).fontSize), k = px(zEl) / px(nums[0]);
    const foot = (n[0][1] + n[0][3]) / 2 + (0.78 - 0.5) * hz / k, zy = z[1] + 0.78 * hz - (n[0][3] + k * (foot - n[0][3]));
    st.setProperty('--zk', k.toFixed(4)); st.setProperty('--zx', `${(mid(z) - mid(n[0])).toFixed(1)}px`); st.setProperty('--zy', `${zy.toFixed(1)}px`);
    const fin = [Math.min(on[0], u[1][0]) + dx - 4, on[1] + dy - 4, Math.max(on[2], u[1][2]) + dx + 4, on[3] + dy + 4];
    geo = { W, H, small, rings, one, last, q, figs, capT, ends: [z, fin] };
    return geo;
  }
  // zones calmes : au-dessus de la question, sous les légendes, et sur chaque chiffre quand il s'écrit. La zone d'un chiffre
  // est lue sur lui à chaque image : elle voyage avec lui
  const digit = (i) => {
    // hors du film, là où il se posera
    if (!film) return phase < 2 ? [geo.figs[i][0] - 4, geo.figs[i][1] - 4, geo.figs[i][2] + 4, geo.figs[i][3] + 4] : geo.ends[i];
    const s = sec.getBoundingClientRect(), a = rel(nums[i].getBoundingClientRect(), s), b = rel(units[i].getBoundingClientRect(), s), p = geo.small ? -2 : 4, x = geo.small ? 8 : 4;
    return phase >= 2 && !i ? [a[0] - p, a[1] - p, a[2] + p, a[3] + p] : [Math.min(a[0], b[0]) - x, a[1] - p, Math.max(a[2], b[2]) + x, b[3] + p];
  };
  function rects() {
    const { W, H, small, q, capT } = geo, far = 6000, f = small ? 18 : 30;
    return [
      [-far, -far, W + far, q[3] + 2, 0, f], [-far, capT - 2, W + far, H + far, 0, f],
      ...nums.map((_, i) => [...digit(i), clear[i] ? 0 : 1, small ? 20 : 30, 3.2]),
    ];
  }

  // avant le partage, un seul banc ; ensuite un par réponse ; au verdict, un seul de nouveau
  function aim(opts) {
    if (!school || !geo) return;
    const { rings, one, last, small } = geo, base = { dir: -1, rz: small ? 100 : 250, sq: 0.84, flank: small ? 0.4 : 1 };
    if (phase < 1) school.set([{ ...base, ...one, thick: 0.8, far: 0.6 }], opts);
    else if (phase < 2) school.set(rings.map((r) => ({ ...base, ...r, thick: small ? 0.5 : 0.72, far: 0.7, speed: 1.1, sq: 0.94 })), opts);
    else school.set([{ ...base, ...last, speed: 1.1 }], opts);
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
  // le verdict : le 0 tombe dans sa légende, son banc le quitte ; tous gagnent le grand anneau par le chemin le plus court,
  // puis nagent le long de l'anneau jusqu'à leur place : personne ne traverse le chiffre
  function verdict(now) {
    phase = 2;
    sec.classList.add('is-verdict');
    if (!school) return;
    for (const f of school.fish) f.g = 0;
    aim({ now: true });
    school.seat(null, { along: !now });
    if (!now) { school.rush(0.95); school.wave(geo.rings[0].cx, geo.rings[0].cy, { speed: 1300, amp: 1, len: 0.7 }); }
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
    if (school) school.st.rects = rects();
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
    if (school) { const z = school.st; z.rects = rects(); if (z.shown && z.shown.length === 4) for (const i of [2, 3]) if (clear[i - 2]) for (let j = 0; j < 4; j++) z.shown[i][j] = z.rects[i][j]; }
    T_FIGS.forEach((at, i) => { if (!clear[i] && film.t >= at) { clear[i] = true; if (school) school.st.rects = rects(); } });
    for (const c of chars) {
      while (c.k < c.list.length && film.t >= c.at + c.k * PER_CHAR) c.list[c.k++].classList.add('on');
    }
    if (!film.v && film.t >= T_VERDICT) { film.v = true; verdict(); }
    if (film.t >= T_VERDICT + 1.6 && chars.every((c) => c.k >= c.list.length)) film = null;
  }

  /* ---------- la boucle : à chaque image de l'écran ; arrêtée hors écran, onglet caché ou en pause ---------- */
  let running = !isReduced() && !params.has('fige');
  let visible = false, last = 0, raf = 0, wantAt = 0;
  function loop(now) {
    raf = 0;
    if (!running || isPaused() || !visible || document.hidden) { last = 0; return; }
    raf = requestAnimationFrame(loop);
    if (!last) { last = now; return; }
    const real = Math.min(now - last, 250) / 1000, dt = Math.min(real, 0.04);      // the words follow the clock, even on a slow screen
    last = now;
    // le banc entier se voit un instant (420 ms à l'écran) avant de se partager
    if (!started && wantAt && now - wantAt >= 420 && school.ready()) start();
    school.step(dt, real);
    school.render();
    tickFilm(real);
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
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; wake(); }).observe(sec);
  document.addEventListener('visibilitychange', wake);

  // le film part quand la scène est bien à l'écran, et y reste : un passage au défilement ne le lance pas
  if (forced < 0 && armed) {
    const half = P('seuil', 0.5);
    // half of the scene, or two thirds of a window too low to show half of it (400 % zoom, split screen)
    const seen = (e) => e.isIntersecting && e.intersectionRect.height >= Math.min(e.boundingClientRect.height * half - 1, innerHeight * 0.66);
    const io = new IntersectionObserver((es) => {
      if (started) { io.disconnect(); return; }
      if (!seen(es[es.length - 1])) { wantAt = 0; return; }
      if (wantAt) return;
      mount();
      // en pause (ou sans banc), l'état final est posé d'un coup
      if (isPaused() || !school) { start(); io.disconnect(); return; }
      wantAt = performance.now();
      wake();
    }, { threshold: [0.1, 0.2, 0.3, 0.4, half] });
    io.observe(stage);
    // passed without a stop, or reached from below: the answer is there, nothing waits for a film that will not play
    let gone = 0;
    const past = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      clearTimeout(gone);
      if (started) { past.disconnect(); return; }
      if (e.isIntersecting && e.intersectionRatio < 0.5 && e.boundingClientRect.top < 0) gone = setTimeout(() => { if (!started) { mount(); pose(2); } }, 120);
    }, { threshold: [0, 0.1, 0.5] });
    past.observe(stage);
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
