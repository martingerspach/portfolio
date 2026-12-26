// Iris v3. Architecture et logo de la v1 ; les démos se jouent comme des films à l'arrivée ; verre liquide sur les commandes.
// Canon de mouvement (skill motion-launch) : grille de 0,5 s, départs à vitesse nulle (cubic-bezier(.55,0,.12,1)),
// une chose à la fois, le texte sort avant que la caméra parte, le texte qu'on lit ne bouge pas, aucune jauge.
// Références : planche de Fraunhofer (raies lettrées), spectres de plaques photographiques, films produit d'Apple et Linear.

import { mount as mountGlass, warm as warmGlass } from './glass.js';
import lumiere, { AHEAD } from './fonds/lumiere.js';
import horizon from './fonds/f-horizon.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => RMQ.matches || Q.get('rm') === '1';
const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const NOW = () => performance.now();
if (Q.has('bench')) window.__rt = [];

// courbes : cubic-bezier résolue par Newton
function bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; }
    return Y(clamp(t));
  };
}
const PUSH = bez(0.55, 0, 0.12, 1);     // caméra : départ à vitesse nulle, arrivée posée
const OUT = bez(0.22, 0.7, 0.18, 1);    // sortie douce
const seg = (t, a, b, f = (x) => x) => f(clamp((t - a) / (b - a)));

/* ---------- Textes : les deux langues de la page (index.html, fr.html), dans une seule table ----------
   Tout ce que ce fichier écrit à l'écran ou dit au lecteur d'écran est ici. Les identifiants (exécutions, outils, réponse
   HTTP) ne se traduisent pas. Un troisième terme 'f' dans `steps` met la valeur à la teinte de l'échec. */
const TEXTS = {
  en: {
    dec: '.', money: (n) => '$' + n, wait: 'wait ',
    type: { model: 'model', read: 'read', write: 'write' },
    run: {
      '8f2c': {
        state: 'failed', words: ['refund sent', 'timed out', 'refunded again'],
        fact: 'The refund run failed after 40.4\u00a0s.', verdict: 'The retry refunded the order a second time.', fix: 'Make <code>refund_order</code> idempotent.', go: 'Replay the run with the fix',
        steps: [
          [['input', '“Refund order 4471”'], ['output', '3 tools to call'], ['cost', '$0.004']],
          [['input', 'order 4471'], ['output', 'paid, $49.00'], ['cost', 'none']],
          [['input', 'paid 12 days ago'], ['output', 'refund allowed'], ['cost', '$0.006']],
          [['amount', '$49.00'], ['refund', 'sent at 10.3\u00a0s'], ['response', 'none after 30.0\u00a0s', 'f']],
          [['input', 'refund_order timed out'], ['output', 'try again'], ['cost', '$0.003']],
          [['amount', '$49.00'], ['refund', 'sent at 36.4\u00a0s', 'f'], ['idempotency key', 'none', 'f']],
          [['input', 'refund done'], ['output', '“You’ve been refunded.”'], ['cost', '$0.009']],
        ],
        answer: ['Run 8f2c failed.', '<code>refund_order</code> timed out after the refund had gone through, so the retry refunded it a\u00a0second time.', 'Make the tool idempotent.'],
      },
      c05e: {
        state: 'slow', words: ['rate-limited', 'rate-limited', 'rate-limited', 'rate-limited'],
        fact: 'The stock check took 21.6\u00a0s.', verdict: 'The stock API refused four calls in a row.', fix: 'Cache the stock for a minute.',
        steps: [
          [['input', '“Is it in stock?”'], ['output', '1 tool to call'], ['cost', '$0.003']],
          [['status', '429 rate limited', 'f'], ['attempt', '1 of 5'], ['next wait', '1.0\u00a0s']],
          [['status', '429 rate limited', 'f'], ['attempt', '2 of 5'], ['next wait', '2.0\u00a0s']],
          [['status', '429 rate limited', 'f'], ['attempt', '3 of 5'], ['next wait', '4.0\u00a0s']],
          [['status', '429 rate limited', 'f'], ['attempt', '4 of 5'], ['next wait', '5.8\u00a0s']],
          [['status', '200 OK'], ['attempt', '5 of 5'], ['output', '14 in stock']],
          [['input', '14 in stock'], ['output', '“Yes, we have 14 left.”'], ['cost', '$0.008']],
        ],
        answer: ['Run c05e worked but took 21.6\u00a0s.', 'The stock API rate-limited four calls, and the agent backed off longer each time.', 'Cache the stock for a minute.'],
      },
      '31a7': {
        state: 'clean', words: [],
        fact: 'The address change took 7.4\u00a0s.', verdict: 'All six steps went through.', fix: 'Nothing needs fixing.',
        steps: [
          [['input', '“I’ve moved.”'], ['output', '4 tools to call'], ['cost', '$0.003']],
          [['input', 'customer 2093'], ['output', 'record found'], ['cost', 'none']],
          [['input', 'new address'], ['output', 'valid'], ['cost', '$0.005']],
          [['input', 'customer 2093'], ['output', 'address saved'], ['response', '200 OK']],
          [['input', 'customer 2093'], ['output', 'email sent'], ['response', '200 OK']],
          [['input', 'address saved'], ['output', '“All done.”'], ['cost', '$0.006']],
        ],
        answer: ['Run 31a7 is clean.', 'It finished its six steps in 7.4\u00a0s.', 'Nothing needs fixing.'],
      },
    },
    steps: 'Steps of the run',
    slab: { before: '$49.00 sent again', beforeKey: ['no idempotency key'], after: 'Nothing sent', afterKey: ['same key,', 'first result reused'] },
    light: { play: 'Play the background animation', pause: 'Pause the background animation' },
    demo: { play: 'Play the demo', pause: 'Pause the demo', again: 'Play the demo again' },
    ownLoop: 'your own loop',
    form: {
      empty: 'Enter your work email to start tracing.',
      partial: 'This address is incomplete. Write it as you@company.com.',
      ok: 'Iris is a fictional product, so nothing was sent or stored.',
    },
    copy: { idle: 'Copy', ok: 'Copied', ko: 'Select', okLive: 'Code copied.', koLive: 'Copy failed. Select the code instead.' },
  },
  fr: {
    dec: ',', money: (n) => n + '\u00a0€', wait: 'attente ',
    type: { model: 'modèle', read: 'lecture', write: 'écriture' },
    run: {
      '8f2c': {
        state: 'échec', words: ['remboursé', 'timeout', 'remboursé à nouveau'],
        fact: 'L’exécution a échoué après 40,4\u00a0s.', verdict: 'La nouvelle tentative a remboursé la commande une seconde fois.', fix: 'Rendez <code>refund_order</code> idempotent.', go: 'Rejouer avec le correctif',
        steps: [
          [['entrée', '«\u00a0Remboursez la commande 4471\u00a0»'], ['sortie', '3 outils à appeler'], ['coût', '0,004\u00a0€']],
          [['entrée', 'commande 4471'], ['sortie', 'payée, 49,00\u00a0€'], ['coût', 'aucun']],
          [['entrée', 'payée il y a 12 jours'], ['sortie', 'remboursable'], ['coût', '0,006\u00a0€']],
          [['montant', '49,00\u00a0€'], ['remboursé', 'à 10,3\u00a0s'], ['réponse', 'aucune après 30,0\u00a0s', 'f']],
          [['entrée', 'timeout de refund_order'], ['sortie', 'réessayer'], ['coût', '0,003\u00a0€']],
          [['montant', '49,00\u00a0€'], ['remboursé', 'à 36,4\u00a0s', 'f'], ['clé d’idempotence', 'aucune', 'f']],
          [['entrée', 'remboursement fait'], ['sortie', '«\u00a0C’est remboursé.\u00a0»'], ['coût', '0,009\u00a0€']],
        ],
        answer: ['L’exécution 8f2c a échoué.', '<code>refund_order</code> est tombé en timeout après avoir remboursé la commande. L’agent a réessayé et l’a remboursée une deuxième fois.', 'Rendez l’outil idempotent.'],
      },
      c05e: {
        state: 'lente', words: ['refusé (429)', 'refusé (429)', 'refusé (429)', 'refusé (429)'],
        fact: 'La vérification du stock a pris 21,6\u00a0s.', verdict: 'L’API de stock a refusé quatre appels d’affilée.', fix: 'Mettez le stock en cache pendant une minute.',
        steps: [
          [['entrée', '«\u00a0Est-ce en stock\u00a0?\u00a0»'], ['sortie', '1 outil à appeler'], ['coût', '0,003\u00a0€']],
          [['statut', '429 Too Many Requests', 'f'], ['tentative', '1 sur 5'], ['suivante', 'dans 1,0\u00a0s']],
          [['statut', '429 Too Many Requests', 'f'], ['tentative', '2 sur 5'], ['suivante', 'dans 2,0\u00a0s']],
          [['statut', '429 Too Many Requests', 'f'], ['tentative', '3 sur 5'], ['suivante', 'dans 4,0\u00a0s']],
          [['statut', '429 Too Many Requests', 'f'], ['tentative', '4 sur 5'], ['suivante', 'dans 5,8\u00a0s']],
          [['statut', '200 OK'], ['tentative', '5 sur 5'], ['sortie', '14 en stock']],
          [['entrée', '14 en stock'], ['sortie', '«\u00a0Oui, il en reste 14.\u00a0»'], ['coût', '0,008\u00a0€']],
        ],
        answer: ['L’exécution c05e a réussi, mais en 21,6\u00a0s.', 'L’API de stock a refusé quatre appels trop rapprochés, et l’agent a attendu chaque fois plus longtemps.', 'Mettez le stock en cache pendant une minute.'],
      },
      '31a7': {
        state: 'sans erreur', words: [],
        fact: 'Le changement d’adresse a pris 7,4\u00a0s.', verdict: 'Les six étapes se sont bien déroulées.', fix: 'Il n’y a rien à corriger.',
        steps: [
          [['entrée', '«\u00a0J’ai déménagé.\u00a0»'], ['sortie', '4 outils à appeler'], ['coût', '0,003\u00a0€']],
          [['entrée', 'client 2093'], ['sortie', 'fiche trouvée'], ['coût', 'aucun']],
          [['entrée', 'nouvelle adresse'], ['sortie', 'valide'], ['coût', '0,005\u00a0€']],
          [['entrée', 'client 2093'], ['sortie', 'adresse enregistrée'], ['réponse', '200 OK']],
          [['entrée', 'client 2093'], ['sortie', 'e-mail envoyé'], ['réponse', '200 OK']],
          [['entrée', 'adresse enregistrée'], ['sortie', '«\u00a0C’est fait.\u00a0»'], ['coût', '0,006\u00a0€']],
        ],
        answer: ['L’exécution 31a7 s’est terminée sans erreur.', 'Ses six étapes ont pris 7,4\u00a0s.', 'Il n’y a rien à corriger.'],
      },
    },
    steps: 'Étapes de l’exécution',
    slab: { before: '49,00\u00a0€ en double', beforeKey: ['sans clé d’idempotence'], after: 'Aucun doublon', afterKey: ['même clé,', 'réponse du premier appel'] },
    light: { play: 'Relancer l’animation du fond', pause: 'Mettre l’animation du fond en pause' },
    demo: { play: 'Lancer la démo', pause: 'Mettre la démo en pause', again: 'Revoir la démo' },
    ownLoop: 'votre boucle maison',
    form: {
      empty: 'Indiquez votre e-mail professionnel pour tracer un agent.',
      partial: 'Cette adresse est incomplète. Exemple\u00a0:\u00a0vous@entreprise.fr.',
      ok: 'Iris est un produit fictif\u00a0: rien n’a été envoyé ni enregistré.',
    },
    copy: { idle: 'Copier', ok: 'Copié', ko: 'Échec', okLive: 'Code copié.', koLive: 'La copie a échoué. Sélectionnez le code à la main.' },
  },
};
const TXT = TEXTS[document.documentElement.lang === 'fr' ? 'fr' : 'en'];
const num = (x, d = 1) => x.toFixed(d).replace('.', TXT.dec);
const secs = (x, d = 1) => num(x, d) + '\u00a0s';

/* ---------- Données : couleur = type d'étape, largeur = durée, lettres = classes de défaut ---------- */
const RUNS = {
  '8f2c': {
    total: 40.4,
    // nom, type, durée (s), coût ($, appels de modèle seulement)
    steps: [['plan', 'model', 1.2, 0.004], ['get_order', 'read', 0.8], ['check_policy', 'model', 2.1, 0.006], ['refund_order', 'write', 30.0],
      ['decide_retry', 'model', 1.6, 0.003], ['refund_order', 'write', 1.2], ['reply', 'model', 3.5, 0.009]],
    lines: [['A', 10.3], ['C', 34.1], ['A', 36.4]],
  },
  c05e: {
    total: 21.6,
    steps: [['plan', 'model', 1.0, 0.003], ['check_stock', 'read', 0.9], [null, 'wait', 1.0], ['check_stock', 'read', 0.9], [null, 'wait', 2.0],
      ['check_stock', 'read', 0.9], [null, 'wait', 4.0], ['check_stock', 'read', 0.9], [null, 'wait', 5.8], ['check_stock', 'read', 0.8],
      ['reply', 'model', 3.4, 0.008]],
    // un refus 429 arrive à la fin de l'appel : chaque marqueur sur le bord droit de sa barre
    lines: [['B', 1.9], ['B', 3.8], ['B', 6.7], ['B', 11.6]],
  },
  '31a7': {
    total: 7.4,
    steps: [['plan', 'model', 0.9, 0.003], ['get_customer', 'read', 0.6], ['validate_address', 'model', 1.8, 0.005], ['update_address', 'write', 1.1],
      ['send_confirmation', 'write', 0.9], ['reply', 'model', 2.1, 0.006]],
    lines: [],
  },
};

// boucle partagée, plafonnée à 60 images/s ; v12 : `full` lève le plafond pour un mouvement qui accompagne le
// défilement (le filet de la navigation glissait à 72 i/s sur l'écran à 144 Hz, une position tenue deux images)
const subs = new Set(), full = new Set();
let rafId = 0, lastT = 0;
function tick(t) {
  rafId = 0;
  const due = t - lastT >= 12.5;
  if (due) lastT = t;
  for (const f of [...subs]) if (due || full.has(f)) { const t0 = NOW(); f(t); if (window.__rt) window.__rt.push(NOW() - t0); }
  if (subs.size) rafId = requestAnimationFrame(tick);
}
function onFrame(f, every = false) { subs.add(f); if (every) full.add(f); if (!rafId) rafId = requestAnimationFrame(tick); return () => { subs.delete(f); full.delete(f); }; }

/* ---------- 1. Fonds vivants : le héros « Caustiques » (v11 : la lumière de page, lightBg) et le pied « L'horizon » ----------
   Choisis par l'utilisateur le 2026-11-04 sur la planche des fonds (fonds.html). Chaque fond est un module au contrat du
   banc (fonds/<id>.js) : mount(host, ctx) rend { resize, frame(t), destroy }, frame est une fonction pure du temps. Ici :
   la boucle partagée, pause hors écran et onglet caché, mouvement réduit = l'image `still`, `?t=ms` fige l'instant.
   Le héros lance son entrée une fois le verre préparé (gate) ; le pied, à sa première apparition. */
const relBox = (host, el) => { const h = host.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height }; };
/* 2026-12-26 : un bouton du héros met en pause toute la lumière (héros, planche, pied). Elle a sa propre horloge, qui
   s'arrête avec lui : à la reprise, elle repart d'où elle était. En pause, le défilement la redessine encore. */
const HUSH = { on: false, at: 0, lost: 0, subs: [] };
const lightNow = () => (HUSH.on ? HUSH.at : NOW() - HUSH.lost);
function hush() {
  const btn = $('.hush');
  if (reduced()) { btn.hidden = true; return; }
  btn.addEventListener('click', () => {
    if (HUSH.on) { HUSH.lost = NOW() - HUSH.at; HUSH.on = false; } else { HUSH.at = lightNow(); HUSH.on = true; }
    btn.querySelector('use').setAttribute('href', HUSH.on ? '#i-play' : '#i-pause');
    btn.setAttribute('aria-label', HUSH.on ? TXT.light.play : TXT.light.pause);
    HUSH.subs.forEach((f) => f());
  });
}
/* Passe 2 : un canevas WebGL qui peut partir et revenir. Le navigateur reprend parfois un contexte (veille, pilote, trop
   de contextes ouverts dans l'onglet) : le canevas se cache, le fond uni de sa section reste, et il se remonte dès que
   le navigateur le rend. `close` libère le contexte, `open` le remonte ; il revient alors en fondu. */
function surface(mod, host, ctx, back) {
  let inst = null, cv = null, lost = false, veil = false, failed = false;
  const s = {
    on: () => !!inst,
    ready: () => !!inst && !lost && (!inst.ready || inst.ready()),
    open() {
      if (inst || failed) return !!inst;
      let i = {};
      try { i = mod.mount(host, ctx) || {}; } catch (e) { console.error(e); }
      if (!i.frame) { failed = true; host.querySelector('canvas')?.remove(); return false; }
      const c = host.querySelector('canvas');
      inst = i; cv = c; lost = false;
      c.addEventListener('webglcontextlost', (e) => { if (c !== cv) return; e.preventDefault(); lost = true; c.style.visibility = 'hidden'; });
      c.addEventListener('webglcontextrestored', () => { if (c !== cv) return; s.close(); if (s.open()) back(); });
      return true;
    },
    close() { const i = inst; if (!i) return; inst = cv = null; veil = true; i.destroy(); },
    resize: (...a) => { if (inst && !lost) inst.resize(...a); },
    frame(...a) {
      if (!inst || lost) return;
      inst.frame(...a);
      if (veil && s.ready()) { veil = false; if (!reduced()) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }); }
    },
  };
  return s;
}
/* Un contexte ne vit que près de sa section : rendu dix secondes après qu'elle s'est éloignée de plus de 2,2 vues,
   repris dès qu'on s'en approche. Au bureau, la planche reste donc prête depuis le héros (la reprendre coûte une image
   de 40 ms, qui tomberait dans le premier défilement). Les hauteurs se lisent quand la page change de taille. */
function lease(s, host, back) {
  let a = 0, b = 0, timer = 0;
  const look = () => {
    if (Math.max(a - scrollY - innerHeight, scrollY - b) < innerHeight * 2.2) { clearTimeout(timer); timer = 0; if (!s.on() && s.open()) back(); }
    else if (!timer && s.on()) timer = setTimeout(() => { timer = 0; s.close(); }, 10000);
  };
  new ResizeObserver(() => { const r = host.getBoundingClientRect(); a = r.top + scrollY; b = a + r.height; look(); }).observe(document.body);
  addEventListener('scroll', look, { passive: true });
}
function livingBg(mod, host, boxes, gate = Promise.resolve(), more = {}) {
  const tFix = Q.has('t') ? Number(Q.get('t')) / 1000 : null;
  const ctx = { kind: mod.kind, reduced: reduced(), frozen: tFix !== null, dpr: DPR, boxes, ...more };
  const inst = surface(mod, host, ctx, () => { size(); draw(); });
  if (!inst.open()) return;
  let t0 = null, stop = null, visible = false, armed = false, ready = !more.from;
  const still = mod.still != null ? mod.still : 8;
  const now = () => (tFix !== null ? tFix : reduced() || (HUSH.on && t0 === null) ? still : t0 === null ? 0 : (lightNow() - t0) / 1000);
  const draw = () => inst.frame(now());
  ctx.redraw = () => { if (!stop) draw(); };
  const size = () => { const r = host.getBoundingClientRect(); if (more.moved) more.moved(); if (r.width && r.height) inst.resize(r.width, r.height); };
  const run = () => {
    if (stop || !armed || !visible || !ready || HUSH.on || document.hidden || tFix !== null || reduced()) return;
    if (t0 === null) t0 = lightNow();
    stop = onFrame(draw);
  };
  const halt = () => { if (stop) { stop(); stop = null; } };
  size(); draw();
  new ResizeObserver(() => { size(); draw(); }).observe(host);
  if (document.fonts) document.fonts.ready.then(() => { size(); draw(); });
  // `from` : la part du fond à l'écran qui lance l'entrée (la lumière du pied se voit arriver, elle n'est pas déjà là)
  new IntersectionObserver((es) => { const e = es[es.length - 1]; visible = e.isIntersecting; ready = ready || e.intersectionRatio >= more.from; if (visible) run(); else halt(); if (HUSH.on && visible) draw(); }, { threshold: [0, more.from || 0] }).observe(host);
  HUSH.subs.push(() => { if (HUSH.on) { halt(); draw(); } else run(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else run(); });
  lease(inst, host, () => { size(); draw(); });
  gate.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { armed = true; run(); })));
  // une image à la demande, pour un fond figé (mouvement réduit, `?t=`) dont une boîte vient de changer
  return { draw: () => { if (!stop) draw(); } };
}
/* v11 : la lumière du héros irradie la page. Un seul canvas fixe sous le contenu (.lumiere, fonds/lumiere.js) ; les
   boîtes des textes sont mesurées en coordonnées de page (au redimensionnement, aux polices, quand la page change de
   hauteur) et la boucle ne lit que scrollY. Pause quand la planche et le pied couvrent la vue (tout ce qui suit le haut
   de la planche est opaque), onglet caché ; mouvement réduit et `?t=` : une image redessinée au défilement, sans
   parallaxe en mouvement réduit. */
function lightBg(gate) {
  const host = $('.lumiere');
  const tFix = Q.has('t') ? Number(Q.get('t')) / 1000 : null;
  const inst = surface(lumiere, host, { dpr: DPR }, () => { size(); once(); });
  if (!inst.open()) return;
  const hero = $('.hero'), h1 = $('.hero .h1'), paper = $('.paper'), film = $('.film');
  // 2026-12-26 : la même nappe continue sur la planche, en positif, dans un second canevas, collé à la vue lui aussi et
  // découpé par la planche (iris.css, .paper-light)
  const leaf = $('.paper-light'), rail = document.createElement('div');
  leaf.append(rail);
  const onPaper = surface(lumiere, rail, { dpr: DPR, paper: true }, () => { size(); early(); });
  onPaper.open();
  // [élément, force, fondu (px), fixe]
  // 2026-12-26 : l'en-tête ne protège plus que ses mots (logo, liens) et le bouton qu'une partie de sa lumière : les
  // filets passent sous le verre, qui a enfin quelque chose à réfracter
  const marks = [[$('.top .brand'), 0.8, 40, true], [$('.top .nav'), 0.86, 40, true], [$('.top .lang'), 0.8, 30, true], [h1, 0.86, 150], [$('.hero-foot p'), 0.96, 130], [$('.hero .cta'), 0.45, 70],
    ...$$('.sec-head .h2').map((e) => [e, 0.96, 170]), ...$$('.sec-head .lead').map((e) => [e, 0.98, 170]), [$('.ft .h2'), 0.94, 120], [$('.ft .lead'), 0.98, 100]];
  // sur la planche, la lumière baisse derrière les textes, sans s'éteindre
  const leafMarks = [[$('.paper .h2'), 0.6, 90], [$('.paper .lead'), 0.8, 90], [$('.code-plate'), 0.66, 70], [$('.flow'), 0.72, 110]];
  const textBox = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); };
  let doc = [], leafDoc = [], title = { x: 0, y: 0, w: 1, h: 1 }, heroH = 1, cutY = Infinity, cut2 = Infinity, col = 600, paperY = 0, paperH = 0, sag = 0;
  const measure = () => {
    const y0 = scrollY;
    doc = marks.map(([el, s, f, fixed]) => { const r = el.matches('.h1, .h2, p') ? textBox(el) : el.getBoundingClientRect(); return [r.left, r.top + (fixed ? 0 : y0), r.width, r.height, s, f, !!fixed]; });
    const r = textBox(h1); title = { x: r.left, y: r.top + y0, w: r.width, h: r.height };
    heroH = hero.offsetHeight;
    // la planche est opaque entre ses deux arcs ; sous elle, la nappe reprend et descend dans le pied
    const pr = paper.getBoundingClientRect();
    sag = parseFloat(getComputedStyle(paper).getPropertyValue('--fade')) || 0;
    paperY = pr.top + y0; paperH = pr.height; cutY = paperY + sag; cut2 = paperY + paperH - sag;
    put(paper, '--ph', paperH.toFixed(2) + 'px');
    col = film.getBoundingClientRect().width / 2;
    leafDoc = leafMarks.map(([el, s, f]) => { const r = el.matches('.h2, p') ? textBox(el) : el.getBoundingClientRect(); return [r.left, r.top - pr.top, r.width, r.height, s, f]; });
  };
  const scene = () => {
    // les fondus des boîtes suivent la largeur de la vue (au téléphone, 150 px de fondu mangeraient toute la largeur)
    const sy = scrollY, u = clamp(sy / (heroH * 0.9)), fk = clamp(innerWidth / 1100, 0.45, 1);
    return {
      sy, lead, still: reduced(), col, level: 0.95, cut: cutY - sy, cut2: cut2 - sy, foot: sag + innerHeight * 0.5,
      heroW: 1 - u * u * (3 - 2 * u),
      title: { x: title.x, y: title.y - sy, w: title.w, h: title.h },
      boxes: doc.map((b) => [b[0], b[6] ? b[1] : b[1] - sy, b[2], b[3], b[4], b[5] * fk]),
    };
  };
  // arrivé de l'autre langue (lang.js, html.is-twin) : la lumière est déjà exposée, seule sa dérive part
  const twin = document.documentElement.classList.contains('is-twin');
  let t0 = null, stop = null, armed = false, pend = 0, raf = 0, from = twin ? 1700 : 0;
  const now = () => (tFix !== null ? tFix : reduced() ? lumiere.still : (t0 === null ? from : lightNow() - t0) / 1000);
  // le défilement avance dans le compositeur, la page le suit avec une à quelques images de retard : tant qu'il file, on
  // peint aussi ce qu'il peut découvrir d'ici là (200 ms à sa vitesse), puis l'avance se résorbe
  let lead = 0, leadY = scrollY, leadT = 0;
  const ahead = () => {
    const t = NOW(), dt = t - leadT, sy = scrollY; if (dt < 3) return;
    lead = Math.max(Math.min(innerHeight, (Math.abs(sy - leadY) / Math.min(dt, 34)) * 200), lead * Math.pow(0.5, dt / 90));
    if (lead < 1) lead = 0; leadY = sy; leadT = t;
  };
  const nightOn = () => cutY - scrollY + lead + AHEAD > 0 || cut2 - scrollY - lead - AHEAD < innerHeight;
  const leafOn = () => onPaper.on() && paperY - scrollY - lead - AHEAD < innerHeight && paperY + paperH - scrollY + lead + AHEAD > 0;
  const covered = () => !nightOn() && !leafOn();
  const leafScene = (top) => ({ sy: scrollY, lead, still: reduced(), top, ph: paperH, sag, shade: 0.05, amount: 0.86, tint: 0.42, boxes: leafDoc });
  const draw = () => {
    const t = now(); ahead();
    if (nightOn()) inst.frame(t, scene());
    if (leafOn()) onPaper.frame(t, leafScene(paperY - scrollY));
  };
  const live = () => armed && !HUSH.on && !document.hidden && tFix === null && !reduced() && !covered();
  // v12 : sa propre boucle. Plafonnée comme la boucle partagée (12,5 ms), la lumière suivait le défilement une image
  // sur deux à 144 Hz (le contenu à chaque image) : sa parallaxe et ses boîtes saccadaient. Elle dessine maintenant à
  // chaque image tant que scrollY change et pendant l'entrée ; en dérive seule, toutes les 12,5 ms (la dérive est lente).
  let lastD = -1e9, lastY = NaN;
  const loop = (ts) => {
    raf = requestAnimationFrame(loop);
    const sy = scrollY;
    if (sy !== lastY || ts - lastD >= 12.5 || now() < 1.7) { lastD = ts; lastY = sy; draw(); }
  };
  const run = () => { if (stop || !live()) return; if (t0 === null) t0 = lightNow() - from; raf = requestAnimationFrame(loop); stop = () => cancelAnimationFrame(raf); };
  const halt = () => { if (stop) { stop(); stop = null; } };
  const once = () => { if (!stop && !pend) pend = requestAnimationFrame(() => { pend = 0; if (!stop && !covered()) draw(); }); };
  const size = () => { const r = host.getBoundingClientRect(); if (r.width && r.height) { inst.resize(r.width, r.height); onPaper.resize(r.width, r.height); } };
  // mise en pause pendant l'entrée : la lumière s'arrête exposée, pas à mi-course
  HUSH.subs.push(() => { if (HUSH.on) { halt(); if (t0 === null) from = 1700; else if (now() < 1.7) t0 = lightNow() - 1700; once(); } else run(); });
  size(); measure(); draw();
  // la première image attend la préparation (warmPaint) : un fondu du compositeur couvre cette attente, page occupée ou non
  if (!twin && !reduced() && tFix === null) $('canvas', host).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1700, easing: 'cubic-bezier(.3, .3, .6, 1)' });
  // la planche se peint une fois dès que ses programmes sont prêts, hors de la vue : rien ne reste à faire à son arrivée
  const early = () => { if (!rail.firstElementChild) return; if (!onPaper.ready()) setTimeout(early, 60); else if (leafOn()) once(); else onPaper.frame(8, leafScene(innerHeight * 0.5)); };
  early();
  lease(onPaper, leaf, () => { size(); early(); });
  new ResizeObserver(() => { size(); measure(); draw(); }).observe(host);
  new ResizeObserver(() => { measure(); draw(); }).observe(leaf);
  new ResizeObserver(() => { measure(); once(); }).observe(document.body);
  if (document.fonts) document.fonts.ready.then(() => { measure(); draw(); });
  // sans boucle (lumière en pause, mouvement réduit), une dernière image remet l'avance à zéro une fois la page posée
  let calm = 0;
  addEventListener('scroll', () => {
    ahead(); if (live()) { run(); return; }
    halt(); once(); clearTimeout(calm); calm = setTimeout(() => { lead = 0; leadT = NOW(); once(); }, 160);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else run(); });
  // levée du rideau du portfolio : l'exposition part 0,4 s plus loin dans sa courbe (avant, la lumière ne pointait que
  // 0,6 s après le départ des derniers carrés : un temps de noir immobile entre les deux)
  gate.then((v) => requestAnimationFrame(() => requestAnimationFrame(() => { if (!twin && !HUSH.on && from < 1700) from = v && v[1] === 'reveal' ? 150 : 0; armed = true; run(); })));
}
/* 2026-12-08 : le pied répond au formulaire. Une inscription acceptée envoie une impulsion le long de la ligne (une
   exécution qui passe : elle entre dans le champ, ressort en trois raies) ; le message du formulaire donne sa boîte au
   fond, qui s'éteint dessous (au téléphone les raies sortent sous le bouton, là où le message s'écrit). */
const foot = { sent: 0, said: () => {}, draw: () => {} };
function footBg() {
  const host = $('.ft-bg'), said = $('.form-msg span');
  const msgBox = () => { if (!said.textContent) return null; const rg = document.createRange(); rg.selectNodeContents(said); return relBox(host, rg); };
  // les boîtes se mesurent quand le pied change de taille ou que le message change, jamais dans la boucle
  let box = null;
  const read = () => ({ title: relBox(host, $('.ft .h2')), text: relBox(host, $('.ft .lead')), field: relBox(host, $('.ft .field')), input: relBox(host, $('.ft .field input')), primary: relBox(host, $('.ft .field .btn')), bar: relBox(host, $('.ft-bar')), msg: msgBox() });
  const bg = livingBg(horizon, host, () => (box ??= read()), undefined, { from: 0.3, moved: () => { box = null; }, sent: () => (foot.sent ? (NOW() - foot.sent) / 1000 : -1) });
  foot.said = () => { box = null; };
  if (bg) foot.draw = bg.draw;
}
/* ---------- 2. Les démos : des diagrammes de trace, joués comme des films ----------
   Une exécution est une cascade d'étapes : le nom, le type (le mot dans sa teinte), la barre à sa place dans le temps, la
   durée, et le mot de l'événement s'il y en a un. 2026-12-26 : la scène est composée dès son arrivée (noms, durées, barres
   en veilleuse) ; le film allume les barres dans l'ordre du temps, il ne remplit pas un panneau vide. Un film est un état,
   fonction pure du temps, et une peinture de cet état : on passe d'un état à un autre sans repasser par le noir. */
const DRAW = bez(0.45, 0, 0.15, 1);
const STEPS_OF = (run) => {
  let t = 0, gap = 0; const out = [];
  for (const [name, type, d, cost = 0] of run.steps) {
    if (name) { out.push({ name, type, a: t, b: t + d, d, cost, wait: gap }); gap = 0; } else gap += d;
    t += d;
  }
  return out;
};
const costOf = (run) => run.steps.reduce((a, s) => a + (s[3] || 0), 0);
const money = (c) => TXT.money(num(c, 3));
const MONO = '"Atkinson Mono Iris", ui-monospace, monospace', SANS = '"Archivo Iris", "Arial Narrow", Arial, sans-serif';
const textW = (() => {
  const c = document.createElement('canvas').getContext('2d');
  return (s, px = 15, w = 400, fam = MONO) => { c.font = `${w} ${px}px ${fam}`; c.fontStretch = fam === SANS ? 'condensed' : 'normal'; return Math.ceil(c.measureText(s).width); };
})();
// écrit une propriété seulement si elle change
const put = (el, k, val) => { if (el['_' + k] !== val) { el['_' + k] = val; el.style.setProperty(k, val); } };
// deux états de même forme, mêlés
const mix = (a, b, k) => (typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : Object.fromEntries(Object.keys(a).map((n) => [n, mix(a[n], b[n], k)])));

/* La place des colonnes, la même dans les deux scènes : noms, types, puis le temps. Le bord droit du temps laisse à chaque
   étape la place de ses mots, écrits après sa barre (`words` : une chaîne par étape). */
const padOf = (w) => (w < 330 ? 14 : w < 720 ? 18 : clamp(Math.round(w * 0.034), 24, 44));
function geom(run, w, words) {
  const all = Object.values(RUNS).flatMap(STEPS_OF), nw = Math.max(...all.map((s) => textW(s.name))), tw = Math.max(...all.map((s) => textW(TXT.type[s.type])));
  const mob = w < 720, pad = padOf(w), sp = STEPS_OF(run), typeX = pad + nw + 20, x0 = mob ? pad : typeX + tw + 26, full = w - pad;
  let x1 = full;
  if (!mob) sp.forEach((s, i) => { const f = s.b / run.total; if (f > 0.02) x1 = Math.min(x1, x0 + (full - 14 - textW(words[i]) - x0) / f); });
  return { mob, pad, typeX, x0, x1, sp, X: (t) => x0 + (t / run.total) * (x1 - x0) };
}
// le dernier événement d'une étape se lit après sa durée ; un événement en cours d'étape, dans sa barre
const wordsOf = (id) => {
  const run = RUNS[id], sp = STEPS_OF(run), W = TXT.run[id].words, ev = sp.map(() => []);
  run.lines.forEach(([, tm], k) => ev[sp.findIndex((s) => tm >= s.a - 1e-6 && tm <= s.b + 1e-6)].push([tm, W[k]]));
  return sp.map((s, i) => { const last = ev[i][ev[i].length - 1]; return { after: last ? last[1] : '', inside: ev[i].length > 1 ? ev[i][0] : null }; });
};
const tailsOf = (id) => { const w = wordsOf(id); return STEPS_OF(RUNS[id]).map((s, i) => secs(s.d) + (w[i].after ? '  ' + w[i].after : '')); };
// la hauteur d'une ligne : ce que la vue laisse, entre 38 et 50 px ; `above` : ce qui précède la cascade dans son cadre
const rowsH = (sec, above, below) => clamp(Math.floor((innerHeight - 96 - 32 - $('.sec-head', sec).offsetHeight - 36 - above - below) / 7), 38, 50);

/* Le moteur : lecture à l'arrivée, pause hors de l'écran, reprise ; « revoir » mêle l'état présent à celui du départ, puis
   relance ; `jump` change de contenu en 350 ms et montre tout de suite son état final. */
function demoEngine(fig, { duration, state, paint, layout, stage, rewind = 420, onPlay }) {
  const btn = $('.ctl', fig);
  const st = { t: 0, playing: false, ended: false, started: false, autoPaused: false, stop: null };
  const tFrozen = Q.has('ft') ? Number(Q.get('ft')) : null;
  let lastW = 0;
  const draw = () => paint(state(st.t));
  const label = () => {
    btn.querySelector('use').setAttribute('href', '#' + (st.ended ? 'i-replay' : st.playing ? 'i-pause' : 'i-play'));
    btn.setAttribute('aria-label', st.ended ? TXT.demo.again : st.playing ? TXT.demo.pause : TXT.demo.play);
    fig.classList.toggle('is-idle', st.ended);
  };
  const halt = () => { st.playing = false; if (st.stop) { st.stop(); st.stop = null; } };
  const end = () => { halt(); st.t = duration(); st.ended = true; st.started = true; draw(); label(); };
  function play(from = null) {
    if (reduced()) { end(); return; }
    halt();
    if (from !== null) st.t = from;
    st.playing = true; st.ended = false; st.started = true;
    const t0 = NOW() - st.t * 1000;
    st.stop = onFrame((now) => { st.t = Math.max(0, (now - t0) / 1000); if (st.t >= duration()) end(); else draw(); }, true);
    label();
  }
  function again() {
    halt();
    const a = state(st.t); if (onPlay) onPlay();
    const b = state(0), t0 = NOW();
    st.playing = true; st.ended = false; label();
    st.stop = onFrame((now) => { const k = clamp((now - t0) / rewind); paint(mix(a, b, PUSH(k))); if (k >= 1) play(0); }, true);
  }
  function jump(change) {
    if (reduced()) { change(); end(); return; }
    halt(); st.started = true; st.autoPaused = false;
    let done = false; const t0 = NOW();
    st.stop = onFrame((now) => {
      const k = (now - t0) / 350;
      if (k >= 0.32 && !done) { done = true; change(); st.t = duration(); draw(); }
      fig.style.setProperty('--swap', (k < 0.32 ? 1 - k / 0.32 : OUT(clamp((k - 0.32) / 0.68))).toFixed(3));
      if (k >= 1) { fig.style.removeProperty('--swap'); end(); }
    }, true);
  }
  // va droit à l'état final, en un seul mouvement depuis l'état présent
  function settle(ms, change) {
    const a = state(st.t); halt(); st.started = true; st.autoPaused = false; change();
    if (reduced()) { end(); return; }
    st.t = duration();
    const b = state(st.t), t0 = NOW();
    st.stop = onFrame((now) => { const k = clamp((now - t0) / ms); paint(mix(a, b, PUSH(k))); if (k >= 1) end(); }, true);
  }
  btn.addEventListener('click', () => {
    st.autoPaused = false;
    if (st.ended) { if (reduced()) end(); else again(); } else if (st.playing) { halt(); label(); } else play();
  });
  const relayout = () => { layout(stage.clientWidth); draw(); };
  new ResizeObserver(() => { const w = stage.clientWidth; if (w === lastW) return; lastW = w; relayout(); }).observe(stage);
  addEventListener('resize', relayout);
  if (document.fonts) document.fonts.ready.then(relayout);
  new IntersectionObserver((es) => {
    const e = es[es.length - 1];
    if (tFrozen !== null || reduced()) return;
    // le film part dès qu'un tiers de la scène est à l'écran
    const need = Math.min(0.35, (innerHeight * 0.35) / Math.max(1, e.boundingClientRect.height));
    if (e.intersectionRatio >= need) {
      if (!st.started) play(0); else if (st.autoPaused && !st.ended) { st.autoPaused = false; play(); }
    } else if (e.intersectionRatio < 0.1 && st.playing) { st.autoPaused = true; halt(); label(); }
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(stage);
  lastW = stage.clientWidth; layout(lastW);
  if (reduced()) { btn.hidden = true; end(); } else draw();
  if (tFrozen !== null) setTimeout(() => { st.t = Math.min(tFrozen, duration()); st.started = true; st.ended = st.t >= duration(); relayout(); label(); }, 0);
  return { draw, play, again, jump, settle, end, relayout, st };
}

/* ---- La lecture. On choisit une exécution ; une grande phrase dit d'abord le fait, puis sa cause ; la cascade est la preuve.
   Le film (4 s) : les barres s'allument, le mot de chaque événement avec elles ; vers 2,4 s la cause a remplacé le fait et ce
   qui ne l'explique pas passe en retrait ; l'action suit. Chaque étape se survole, se touche et se parcourt au clavier : son
   détail s'écrit toujours à la même place, en haut à droite, là où une cascade n'a jamais de barre. */
const LIT = { '8f2c': [3, 5], c05e: [1, 2, 3, 4], '31a7': null };   // les étapes qui expliquent la phrase
const PICK = { '8f2c': 5, c05e: 4, '31a7': 2 };                     // l'étape ouverte à la fin du film
function readFilm() {
  const fig = $('.film[data-film="read"]'), stage = $('.film-stage', fig);
  const big = $('.v-big', fig), fix = $('.v-fix', fig), facts = $('.facts', fig), answer = $('.answer', fig);
  const mk = (cls, parent, tag = 'span', html = '') => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; parent.appendChild(e); return e; };
  let run = '8f2c', rows = [], sel = PICK[run], over = -1, userOpen = false, eng = null, back = false, gauged = '';
  const list = mk('steps', stage, 'div');
  list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', TXT.steps); list.tabIndex = 0;
  const plate = mk('detail', stage, 'div');
  const show = () => {
    const i = over >= 0 ? over : sel;
    rows.forEach((r, k) => { r.el.setAttribute('aria-selected', String(k === sel)); r.el.classList.toggle('is-on', k === i); });
    list.setAttribute('aria-activedescendant', 'step-' + sel);
    if (plate._k === run + i) return;
    plate._k = run + i;
    plate.innerHTML = `<b>${rows[i].s.name}</b>` + TXT.run[run].steps[i].map(([k, v, f]) => `<span><i>${k}</i><em${f ? ' class="is-f"' : ''}>${v}</em></span>`).join('');
  };
  const refresh = () => { show(); if (!eng) return; if (eng.st.playing) put(plate, 'opacity', '1.000'); else eng.draw(); };
  const pick = (i) => { sel = clamp(i, 0, rows.length - 1); over = -1; userOpen = true; refresh(); };
  const build = () => {
    const W = TXT.run[run], words = wordsOf(run), R = RUNS[run];
    list.textContent = ''; sel = PICK[run]; over = -1; userOpen = false; plate._k = '';
    rows = STEPS_OF(R).map((s, i) => {
      const el = mk('st', list, 'div'); el.id = 'step-' + i; el.setAttribute('role', 'option');
      const r = { s, el, w: words[i], name: mk('st-name', el, 'span', s.name), type: mk('st-type k-' + s.type, el, 'span', TXT.type[s.type]) };
      r.wait = s.wait > 0.05 ? mk('st-wait', el, 'i') : null;
      r.bar = mk('st-bar tb-' + s.type, el, 'i');
      r.fill = mk('st-fill', mk('st-clip', r.bar, 'i'), 'i');
      r.mark = r.w.inside ? mk('st-mark', r.bar, 'i') : null;
      r.inside = r.w.inside ? mk('st-in', r.bar, 'b', r.w.inside[1]) : null;
      r.dur = mk('st-dur', el, 'span', secs(s.d));
      r.word = r.w.after ? mk('st-word', el, 'span', r.w.after) : null;
      return r;
    });
    big.innerHTML = `<span class="v-fact">${W.fact}</span><span class="v-cause">${W.verdict}</span>`;
    fix.innerHTML = `<span>${W.fix}</span>` + (W.go ? ` <a class="go" href="#replay">${W.go}</a>` : '');
    facts.innerHTML = `<span${run === '8f2c' ? ' class="is-f"' : ''}>${W.state}</span><span>${secs(R.total)}</span><span>${money(costOf(R))}</span>`;
    answer.innerHTML = W.answer.join(' ');
    show();
  };
  // la phrase et l'action gardent la hauteur de l'exécution la plus longue, mesurée : la cascade ne bouge pas quand on en
  // change, et rien n'est réservé pour une ligne qui n'existe pas
  const gauge = (w) => {
    const key = w + '|' + (document.fonts ? document.fonts.status : ''); if (key === gauged) return; gauged = key;
    const box = mk('v-gauge', big.parentElement, 'div', Object.values(TXT.run).map((W) => `<p class="v-big"><span>${W.fact}</span><span>${W.verdict}</span></p><p class="v-fix"><span>${W.fix}</span>${W.go ? ` <a>${W.go}</a>` : ''}</p>`).join(''));
    box.setAttribute('aria-hidden', 'true');
    const tall = (s) => Math.max(...$$(s, box).map((e) => e.offsetHeight)), px = parseFloat(getComputedStyle(big).fontSize);
    const said = Math.round(tall('.v-big') / (px * 1.04)), act = tall('.v-fix'); box.remove();
    big.style.setProperty('--lines', String(said)); fix.style.minHeight = act + 'px';
  };
  const layout = (w) => {
    const G = geom(RUNS[run], w, tailsOf(run));
    fig.classList.toggle('is-mob', G.mob); fig.style.setProperty('--pad', G.pad + 'px');
    gauge(w);
    // six étapes remplissent la même hauteur que sept
    const above = stage.getBoundingClientRect().top - fig.getBoundingClientRect().top;
    const H = 7 * (G.mob ? 47 : rowsH($('.read'), above, 26)), h = H / rows.length;
    list.style.height = H + 'px';
    rows.forEach((r, i) => {
      const { s } = r, bx = G.X(s.a), bw = Math.max(4, G.X(s.b) - bx), bh = G.mob ? 12 : 22, by = G.mob ? 26 : Math.round((h - bh) / 2), ty = G.mob ? 2 : by + 1;
      Object.assign(r.el.style, { height: h + 'px', top: Math.round(i * h) + 'px' });
      Object.assign(r.name.style, { left: G.pad + 'px', top: ty + 'px' });
      Object.assign(r.bar.style, { left: bx.toFixed(2) + 'px', width: bw.toFixed(2) + 'px', height: bh + 'px', top: by + 'px' });
      // le filet qui descend d'une étape à la suivante, et l'attente entre deux appels
      r.bar.style.setProperty('--drop', (i && !r.wait && !G.mob ? h - bh : 0).toFixed(1) + 'px');
      const dw = textW(r.dur.textContent), ww = r.word ? textW(r.w.after) : 0, nw = textW(s.name);
      let durX = bx + bw + 12, wordX = durX + dw + 16, wordY = ty, typeY = ty;
      r.type.hidden = false; r.type.style.left = G.typeX + 'px';
      if (G.mob) {
        const q = w < 330 ? 7 : 14; durX = w - G.pad - dw; wordX = durX - q - ww;
        // le type suit le nom ; s'il toucherait la durée, il descend sur la ligne de la barre, à sa droite ou à sa gauche
        const kw = textW(r.type.textContent), low = G.pad + nw + 12 + kw > durX - 10; if (low) typeY = 22;
        r.type.hidden = !!r.word; r.type.style.left = (!low ? G.pad + nw + 12 : bx + bw + 8 + kw <= w - G.pad ? bx + bw + 8 : bx - 8 - kw) + 'px';
        // au téléphone, un mot trop long pour la première ligne se pose à droite de sa barre, sinon à gauche, sinon la ligne
        // se resserre
        r.el.classList.remove('is-tight');
        if (r.word && wordX < G.pad + nw + q) {
          if (bx + bw + 8 + ww <= w - G.pad) { wordY = 22; wordX = bx + bw + 8; }
          else if (bx - 10 - ww >= G.pad) { wordY = 22; wordX = bx - 10 - ww; }
          else { const k = 0.9; r.el.classList.add('is-tight'); durX = w - G.pad - dw + k * r.dur.textContent.length; wordX = durX - 9 - ww + k * r.w.after.length; }
        }
      }
      // l'attente avant l'étape s'arrête avant le mot posé à gauche de la barre
      if (r.wait) { const a = G.X(rows[i - 1].s.b), b = wordY > ty && wordX < bx ? wordX - 8 : bx; Object.assign(r.wait.style, { left: a.toFixed(1) + 'px', width: Math.max(0, b - a).toFixed(1) + 'px', top: by + bh / 2 - 1 + 'px' }); }
      r.type.style.top = typeY + 'px';
      Object.assign(r.dur.style, { left: durX.toFixed(1) + 'px', top: ty + 'px' });
      if (r.word) Object.assign(r.word.style, { left: wordX.toFixed(1) + 'px', top: wordY + 'px' });
      if (r.mark) { const m = ((r.w.inside[0] - s.a) / s.d) * bw; r.mark.style.left = Math.round(m) + 'px'; r.inside.style.left = Math.round(m) + 10 + 'px'; r.inside.hidden = G.mob || textW(r.w.inside[1]) + 20 > bw - m; }
    });
    // le détail : dans les trois premières lignes, en haut à droite ; sous la cascade quand la largeur manque
    const need = Math.max(...rows.slice(0, 3).map((r) => parseFloat(r.dur.style.left) + textW(r.dur.textContent) + (r.word ? 16 + textW(r.w.after) : 0)));
    const inset = !G.mob && w - G.pad - 336 > need + 20;
    fig.classList.toggle('is-under', !inset);
    const room = w - 2 * G.pad - 32, lines = (s, max) => { let n = 1, l = ''; for (const m of s.split(' ')) { const u = l ? l + ' ' + m : m; if (l && textW(u) > max) { n++; l = m; } else l = u; } return n; },
      tall = (s) => s.reduce((a, [k, v]) => a + Math.max(lines(k, room * 0.62), lines(v, room - 16 - Math.min(textW(k), room * 0.62))), 1);
    plate.style.minHeight = inset ? '' : 26 + Math.max(...Object.values(TXT.run).flatMap((r) => r.steps.map(tall))) * 24 - 2 + 'px';
    // la bande et l'anneau d'une étape s'arrêtent avant la plaque quand elle est posée à côté
    rows.forEach((r, i) => r.el.style.setProperty('--cut', inset && i * h < Math.max(2, Math.round((H / 7) * 3 - 116) / 2) + 118 ? 336 + G.pad + 'px' : '0px'));
    Object.assign(plate.style, { top: inset ? Math.max(2, Math.round((H / 7) * 3 - 116) / 2) + 'px' : '', right: inset ? G.pad + 'px' : '', margin: inset ? '' : `14px ${G.pad}px 0` });
  };
  const state = (t) => {
    const lit = LIT[run], T0 = 0.35, step = 1.7 / rows.length, back = lit ? seg(t, 2.1, 2.7, OUT) : 0;
    return {
      rows: rows.map((r, i) => { const a = T0 + i * step; return { p: seg(t, a, a + 0.5, DRAW), o: 1 - 0.62 * back * (lit && !lit.includes(i) ? 1 : 0), w: seg(t, a + 0.3, a + 0.65, OUT) }; }),
      cause: seg(t, 1.95, 2.7, DRAW), fix: seg(t, 2.75, 3.2, OUT), plate: seg(t, 3.15, 3.6, OUT),
    };
  };
  const paint = (S) => {
    S.rows.forEach((q, i) => {
      const r = rows[i]; if (!r) return;
      put(r.fill, 'transform', `scaleX(${q.p.toFixed(4)})`); put(r.bar, '--o', q.o.toFixed(3));
      if (r.word) put(r.word, 'opacity', q.w.toFixed(3));
      if (r.mark) { put(r.mark, 'opacity', q.w.toFixed(3)); put(r.inside, 'opacity', q.w.toFixed(3)); }
    });
    put(big, '--k', S.cause.toFixed(4)); big.classList.toggle('is-fact', S.cause <= 0); big.classList.toggle('is-cause', S.cause >= 1);
    put(fix, 'opacity', S.fix.toFixed(3)); put(fix, 'visibility', S.fix > 0.01 ? 'visible' : 'hidden');
    const k = userOpen || over >= 0 ? 1 : S.plate;
    put(plate, 'opacity', k.toFixed(3));
    // le détail change une fois la plaque éteinte
    if (back && k < 0.02) { back = false; show(); }
    list.classList.toggle('is-open', k > 0.5);
  };
  build();
  // revoir la démo : elle finit sur son étape à elle, même si une autre avait été choisie
  eng = demoEngine(fig, { duration: () => 4, state, paint, layout, stage, onPlay: () => { sel = PICK[run]; over = -1; userOpen = false; back = true; } });
  const at = (e) => { const el = e.target.closest('.st'); return rows.findIndex((r) => r.el === el); };
  // la page qui défile sous un pointeur immobile n'ouvre rien (le navigateur rejoue alors l'entrée du pointeur) : il faut
  // un vrai geste, 8 px depuis le dernier défilement. La main qui vient de cliquer tremble de moins que cela.
  let hand = null, rest = null;
  addEventListener('scroll', () => { rest = hand; }, { passive: true });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    hand = [e.screenX, e.screenY]; rest ??= hand;
    if (!list.contains(e.target) || Math.hypot(hand[0] - rest[0], hand[1] - rest[1]) < 8) return;
    rest = [-1e4, 0];
    const i = at(e); if (i >= 0 && i !== over) { over = i; refresh(); }
  }, { passive: true });
  list.addEventListener('pointerleave', () => { if (over >= 0) { over = -1; show(); if (!eng.st.playing) eng.draw(); } });
  list.addEventListener('click', (e) => { const i = at(e); if (i >= 0) pick(i); });
  list.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) pick(sel + d); else if (e.key === 'Home') pick(0); else if (e.key === 'End') pick(99); else return;
    plate.setAttribute('aria-live', 'polite');
    e.preventDefault();
  });
  const setRun = (id) => { run = id; build(); layout(stage.clientWidth); };
  $$('input[name="run"]', fig).forEach((inp) => inp.addEventListener('change', () => { if (inp.checked) eng.jump(() => setRun(inp.value)); }));
  if (RUNS[Q.get('run')]) { const i = $(`input[value="${Q.get('run')}"]`, fig); if (i) { i.checked = true; setRun(i.value); eng.draw(); } }
  return eng;
}

/* ---- Le rejeu. Un seul plan, peint dans un canevas : la cascade de 8f2c telle qu'on l'a laissée, puis la caméra plonge sur
   les trois secondes qui comptent (34,1 à 36,9 s). Zoom logarithmique, ce qui se lit comme une vitesse constante, sous une
   courbe qui part et arrive à vitesse nulle, avec le flou de mouvement d'un obturateur ouvert 10 ms. La barre de 1,2 s
   devient une plaque où l'on lit ce qu'elle a fait. Un trait de lumière passe : derrière lui, le rejeu ; la même étape,
   vide, qui n'a rien écrit. Le compte roule de 2 à 1 au moment où le trait franchit le second envoi, et le sélecteur passe
   de l'exécution à son rejeu. Après le film, le sélecteur renvoie le trait d'un côté à l'autre, et le trait se tire aussi à
   la main : l'exécution à sa droite, son rejeu à sa gauche. */
const INK = '#17110a', TONE = { model: [123, 150, 255], read: [79, 199, 125], write: [238, 170, 78] };
function replayFilm() {
  const fig = $('.film[data-film="replay"]'), stage = $('.film-stage', fig), sides = $$('input[name="side"]', fig);
  const [one, two] = $$('.tally p', fig).map((p) => ({ n: $('.n', p), t: $('.t', p) }));
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
  const g = cv.getContext('2d');
  const R = RUNS['8f2c'], words = wordsOf('8f2c'), W8 = TXT.run['8f2c'], F = 36.3, MARK = 36.4;
  let G = null, W = 0, H = 0, d = 1, L = null, prev = { cam: 0, at: 0 };
  const sans = (px, w = 300) => { g.font = `${w} ${px}px ${SANS}`; g.fontStretch = 'condensed'; g.letterSpacing = (-0.012 * px).toFixed(2) + 'px'; };
  const mono = (w = 400) => { g.font = `${w} 15px ${MONO}`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; };
  const layout = (w) => {
    W = w; d = DPR(); G = geom(R, w, tailsOf('8f2c'));
    fig.classList.toggle('is-mob', G.mob); fig.style.setProperty('--pad', G.pad + 'px');
    const rh = G.mob ? 47 : rowsH($('.read'), 170, 26);
    // le canevas occupe tout le cadre : les commandes sont posées dessus, et leur verre voit passer la lumière
    const T = $('.film-bar', fig).offsetHeight + (G.mob ? 12 : 18);
    H = T + (G.mob ? 440 : clamp(innerHeight - 96 - 32 - $('.replay .sec-head').offsetHeight - 36 - T, 340, 450));
    stage.style.height = H + 'px';
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    const bh = G.mob ? 12 : 22, y0 = Math.round(T + (H - T - 7 * rh) / 2), by = G.mob ? 26 : Math.round((rh - bh) / 2);
    // le plan serré : la fin du délai, la décision, puis la plaque
    const sw = G.mob ? W - 2 * G.pad - 46 : ((W - 2 * G.pad - 46) / 2.8) * 1.2, s1 = sw / 1.2, sx = W - G.pad - sw - (G.mob ? 6 : 10);
    const A = G.mob ? -60 : T + 46, B = T + (G.mob ? 34 : 98), top = T + (G.mob ? 70 : 142), bot = G.mob ? T + 226 : H - 40, C = (top + bot) / 2;
    const s0 = (G.x1 - G.x0) / R.total;
    L = { T, rh, bh, y0, by, s0, s1, sw, sx, top, bot, B, A,
      rows: G.sp.map((s, i) => ({ s, y0: y0 + i * rh + by + bh / 2, y1: [A - 200, A - 130, A - 65, A, B, C, bot + 90][i], h1: i === 5 ? bot - top : G.mob ? 28 : 30, lit: i === 3 || i === 5 })) };
    // la taille du grand mot : la plus longue des deux phrases tient dans la plaque
    sans(100, 400);
    const m = Math.max(g.measureText(TXT.slab.before).width, g.measureText(TXT.slab.after).width) / 100;
    L.px = Math.min(G.mob ? 40 : 64, (sw - (G.mob ? 32 : 52)) / m);
    mono();
    // les mots sous la phrase : une ligne si elle tient, sinon la coupe choisie, sinon (320 px) au mot
    const fits = (s) => g.measureText(s).width <= sw - (G.mob ? 30 : 40);
    L.keys = [TXT.slab.beforeKey, TXT.slab.afterKey].map((k) => (fits(k.join(' ')) ? [k.join(' ')]
      : k.flatMap((s) => s.split(' ').reduce((o, w) => { const a = o[o.length - 1]; if (a !== undefined && fits(a + ' ' + w)) o[o.length - 1] = a + ' ' + w; else o.push(w); return o; }, []))));
    L.park = W - Math.max(8, (W - sx - sw) / 2 - 2); L.from = -30;
    stage.style.setProperty('--num', Math.round(G.mob ? 176 : clamp((bot - B - 30) * 1.06, 150, 260)) + 'px');
    stage.style.setProperty('--num-b', (G.mob ? 26 : H - bot) + 'px');
  };
  // le trait : sa course (0 à 1), sa place, et l'instant où il franchit le second envoi
  const xOf = (l) => lerp(L.from, L.park, l), SW = bez(0.42, 0, 0.3, 1);
  const markL = () => (L.sx + (MARK - 35.7) * L.s1 - L.from) / (L.park - L.from);
  const T_L = [3.6, 5.5];
  const tMark = () => { const m = markL(); let a = 0, b = 1; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (SW(c) < m) a = c; else b = c; } return lerp(T_L[0], T_L[1], a); };
  // à la fin, le trait recule un peu et revient : il se tire
  const T_T = [5.95, 6.4, 7.25], tug = (t) => seg(t, T_T[0], T_T[1], bez(0.5, 0, 0.2, 1)) - seg(t, T_T[1], T_T[2], bez(0.4, 0, 0.15, 1));
  const user = { on: false, l: 1, v: 0, to: 1, r: 1, rv: 0, stop: null, drag: false };
  // le sélecteur dit de quel côté du trait se trouve la plaque ; son pouce part quand le trait la franchit
  let side = 0;
  const sayside = (k) => { if (k === side) return; side = k; sides[k].checked = true; const s = $('.seg', fig); if (s._go) s._go(); };
  const state = (t) => {
    const tm = tMark();
    return { txt: 1 - seg(t, 0.8, 1.1, OUT), cam: seg(t, 0.98, 2.28, PUSH), lab: seg(t, 1.86, 2.3, OUT), num: seg(t, 1.8, 2.5, OUT),
      line: user.on ? user.l : seg(t, T_L[0], T_L[1], SW) - (tug(t) * (G.mob ? 34 : 56)) / (L.park - L.from), roll: user.on ? user.r : seg(t, tm - 0.06, tm + 0.6, PUSH) };
  };
  const cam = (p) => {
    const s = L.s0 * Math.pow(L.s1 / L.s0, p), xf = lerp(G.X(F), L.sx + (F - 35.7) * L.s1, p);
    return { X: (t) => xf + (t - F) * s, Y: (r) => lerp(r.y0, r.y1, p), Hh: (r) => L.bh * Math.pow(r.h1 / L.bh, p), rad: lerp(G.mob ? 3 : 4, 10, p) };
  };
  const box = (r, p, snap) => {
    const c = cam(p); let x = c.X(r.s.a), w = Math.max(4, c.X(r.s.b) - x), h = c.Hh(r), y = c.Y(r) - h / 2;
    // hors du cadre, la barre s'arrête un peu plus loin : inutile de peindre 12 000 px
    if (x < -60) { w += x + 60; x = -60; } if (x + w > W + 60) w = W + 60 - x;
    if (snap) { const a = Math.round(x * d) / d, b = Math.round((x + w) * d) / d; x = a; w = b - a; y = Math.round(y * d) / d; h = Math.round(h * d) / d; }
    return w > 0 ? { x, y, w, h, r: Math.min(c.rad, h / 2, w / 2) } : null;
  };
  const rgb = (c, a = 1) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${a})`;
  const plate = (b, c, a = 1, base = true) => {
    g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, b.r); if (base) { g.fillStyle = rgb(c, a); g.fill(); }
    const l = g.createLinearGradient(0, b.y, 0, b.y + b.h); l.addColorStop(0, `rgb(255 255 255 / ${0.12 * a})`); l.addColorStop(0.55, 'rgb(255 255 255 / 0)'); g.fillStyle = l; g.fill();
  };
  const say = (s, x, y, color, a = 1, align = 'left') => { if (a <= 0.004) return; g.globalAlpha = a; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.globalAlpha = 1; };
  const DIM = 0.38;
  const copy = (b, big, keys, ink, soft, a) => {
    const px = G.mob ? 16 : 26, bx = b.x + px, base = b.y + b.h - (G.mob ? 18 : 26), info = b.y + (G.mob ? 28 : 36), s5 = L.rows[5].s;
    mono(500); say(s5.name, bx, info, ink, a); mono(); say(secs(s5.d), b.x + b.w - px, info, soft, a, 'right');
    keys.forEach((s, q) => say(s, bx, base - (keys.length - 1 - q) * 21, soft, a));
    sans(L.px * Math.min(1, b.w / L.sw), 400); say(big, bx - 2, base - keys.length * 21 - (G.mob ? 8 : 12), ink, a); mono();
  };
  const paint = (S) => {
    if (!L) return;
    const now = NOW(), dt = now - prev.at, v = dt > 0 && dt < 60 ? (S.cam - prev.cam) / dt : 0;
    prev = { cam: S.cam, at: now };
    g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic';
    const still = S.cam <= 0 || S.cam >= 1, x = xOf(S.line);
    // 1. les barres. En mouvement : des sous-images additionnées sur 10 ms d'obturateur
    const n = still ? 1 : clamp(Math.ceil(Math.abs(v) * 10 * Math.log(L.s1 / L.s0) * W * 0.5 / 5), 1, 14);
    if (n > 1) g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) {
      const p = clamp(S.cam - (n > 1 ? v * 10 * (k / (n - 1)) : 0));
      L.rows.forEach((r, i) => {
        const b = box(r, p, still); if (!b || b.y > H + 40 || b.y + b.h < -40) return;
        // le filet qui descend d'une étape à la suivante
        if (i) { const q = cam(p), up = q.Y(L.rows[i - 1]) + q.Hh(L.rows[i - 1]) / 2, lx = still ? Math.round(q.X(r.s.a) * d) / d : q.X(r.s.a); if (lx > 0 && lx < W) { g.fillStyle = `rgb(255 255 255 / ${0.15 / n})`; g.fillRect(lx, up, 1 / d, b.y - up); } }
        const a = r.lit && !(i === 3 && S.cam > 0) ? 1 : i === 3 ? lerp(1, DIM + 0.14, S.cam) : DIM, c = TONE[r.s.type];
        if (n > 1) { g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, b.r); g.fillStyle = rgb(c, a / n); g.fill(); return; }
        if (i !== 5 || S.lab <= 0) { plate(b, c, a); return; }
        // la plaque : l'exécution à droite du trait, son rejeu à gauche
        const side = (x0, w, f) => { if (w <= 0) return; g.save(); g.beginPath(); g.rect(x0, 0, w, H); g.clip(); f(); g.restore(); };
        side(Math.max(0, x), W, () => { plate(b, c, 1); copy(b, TXT.slab.before, L.keys[0], INK, INK, S.lab); });
        side(0, x, () => {
          g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, b.r); g.fillStyle = rgb(c, 0.055); g.fill();
          g.beginPath(); g.roundRect(b.x + 0.75, b.y + 0.75, b.w - 1.5, b.h - 1.5, b.r - 0.75); g.strokeStyle = rgb(c, 0.9); g.lineWidth = 1.5; g.stroke();
          copy(b, TXT.slab.after, L.keys[1], '#f2f2ee', '#c4c4c8', S.lab);
        });
      });
    }
    g.globalCompositeOperation = 'source-over';
    if (n > 1) {
      // en mouvement aussi, la lumière du dessus des barres et les mots de la plaque
      L.rows.forEach((r, i) => { const b = box(r, S.cam, false); if (b && b.y < H && b.y + b.h > 0) plate(b, TONE[r.s.type], i === 5 ? 1 : DIM, false); });
      if (S.lab > 0) copy(box(L.rows[5], S.cam, false), TXT.slab.before, L.keys[0], INK, INK, S.lab);
    }
    // 2. les mots du plan large : les mêmes, aux mêmes places que dans la lecture
    if (S.txt > 0) L.rows.forEach((r, i) => {
      const yy = L.y0 + i * L.rh + (G.mob ? 16 : L.by + L.bh / 2 + 5), dw = textW(secs(r.s.d)), wd = words[i].after, b = box(r, 0, true);
      mono(); say(r.s.name, G.pad, yy, '#f2f2ee', S.txt);
      if (!G.mob) say(TXT.type[r.s.type], G.typeX, yy, { model: '#9db6ff', read: '#8fdca4', write: '#f1b765' }[r.s.type], S.txt);
      if (words[i].inside && !G.mob) { const mx = Math.round(b.x + ((words[i].inside[0] - r.s.a) / r.s.d) * b.w); g.globalAlpha = S.txt; g.fillStyle = INK; g.fillRect(mx, b.y, 2, b.h); g.globalAlpha = 1; mono(500); say(words[i].inside[1], mx + 10, yy, INK, S.txt); mono(); }
      const dx = G.mob ? W - G.pad - dw : b.x + b.w + 12;
      say(secs(r.s.d), dx, yy, '#b6b6ba', S.txt); if (wd && !G.mob) say(wd, dx + dw + 16, yy, '#ff8b78', S.txt);
    });
    // 3. les mots du plan serré
    if (S.lab > 0) {
      const a = box(L.rows[3], S.cam, still), b = box(L.rows[4], S.cam, still); mono();
      if (a && !G.mob) { let ex = a.x + a.w + 14; const yy = a.y + a.h / 2 + 5; for (const [s, c] of [['refund_order', '#f2f2ee'], [secs(30), '#b6b6ba'], [W8.words[1], '#ff8b78']]) { say(s, ex, yy, c, S.lab); ex += textW(s) + 16; } }
      if (b) { const vis = G.mob ? b.x + b.w + 12 : Math.max(b.x, 0) + 14; say('decide_retry', vis, b.y + b.h / 2 + 5, '#f2f2ee', S.lab); if (!G.mob) say(secs(1.6), vis + textW('decide_retry') + 16, b.y + b.h / 2 + 5, '#d3d6e6', S.lab); }
    }
    // 4. le trait de lumière : un coeur blanc, ses franges, comme la ligne du pied
    if (S.line > 0 && S.cam >= 1) {
      // le halo tombe comme une vraie lumière (en 1/d²), bleu en arrière, ambre en avant : aucune bande, aucun bord
      const lx = Math.round(x * d) / d, R0 = 110, q = g.createLinearGradient(lx - R0, 0, lx + R0, 0);
      for (let k = -12; k <= 12; k++) { const u = k / 12, e = Math.abs(u), f = (1 / (1 + (e * 9) ** 2) - 1 / 82) * (1 - e) * 0.13; q.addColorStop((u + 1) / 2, `rgb(${u < 0 ? '124 150 255' : '255 166 84'} / ${Math.max(0, f).toFixed(4)})`); }
      g.fillStyle = q; g.fillRect(lx - R0, 0, 2 * R0, H);
      g.fillStyle = 'rgb(124 150 255 / 0.85)'; g.fillRect(lx - 2, 0, 1, H); g.fillStyle = 'rgb(255 166 84 / 0.85)'; g.fillRect(lx + 1, 0, 1, H);
      g.fillStyle = '#f6f6f2'; g.fillRect(lx - 1, 0, 2, H);
    }
    // 5. le compte : deux chiffres qui roulent dans la même fenêtre
    const y1 = (1 - S.num) - S.roll, y2 = y1 + 1;
    put(one.n, 'transform', `translateY(${(y1 * 112).toFixed(2)}%)`); put(two.n, 'transform', `translateY(${(y2 * 112).toFixed(2)}%)`);
    put(one.t, 'opacity', (S.num * (1 - seg(S.roll, 0.15, 0.5))).toFixed(3)); put(two.t, 'opacity', (S.num * seg(S.roll, 0.5, 0.85)).toFixed(3));
    sayside((user.on ? user.to : S.line) > markL() ? 1 : 0);
  };
  const eng = demoEngine(fig, { duration: () => 7.3, state, paint, layout, stage, rewind: 1100, onPlay: () => { user.on = false; } });
  // le verdict, la plaque et le trait se peignent une fois au démarrage, page immobile : leurs grands glyphes sont prêts
  const early = (k) => { if (eng.st.started || reduced() || Q.has('ft')) return; paint(state([7.3, 4.7, 1.6, 0][k])); if (k < 3) requestAnimationFrame(() => early(k + 1)); };
  if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(() => early(0)));
  // le trait à la main : un ressort amorti critique suit le pointeur ; le compte, un autre
  const loop = () => {
    if (user.stop) return;
    let last = NOW();
    const spring = (x, v, to, w, dt) => { const x0 = x - to, e = Math.exp(-w * dt), k = v + w * x0; return [to + (x0 + k * dt) * e, (v - w * k * dt) * e]; };
    user.stop = onFrame((now) => {
      const dt = Math.min(0.04, (now - last) / 1000); last = now;
      [user.l, user.v] = spring(user.l, user.v, user.to, user.drag ? 60 : 9, dt);
      const rt = user.l > markL() ? 1 : 0;
      [user.r, user.rv] = spring(user.r, user.rv, rt, 13, dt);
      if (!user.drag && Math.abs(user.l - user.to) < 5e-4 && Math.abs(user.r - rt) < 2e-3) { user.l = user.to; user.r = rt; user.stop(); user.stop = null; }
      eng.draw();
    }, true);
  };
  // le trait est arrivé : il se prend, même pendant son aller-retour, là où il est
  const parked = () => {
    if (eng.st.ended) return true;
    if (eng.st.t < T_L[1]) return false;
    if (!user.on) { Object.assign(user, { on: true, l: state(eng.st.t).line, r: 1, v: 0, rv: 0, to: 1 }); loop(); }
    eng.end(); return true;
  };
  const take = (l) => {
    l = clamp(l, 0, 1);
    const r = l > markL() ? 1 : 0;
    if (!user.on && !eng.st.ended && !parked()) { eng.settle(600, () => Object.assign(user, { on: true, l, to: l, r, v: 0, rv: 0 })); return; }
    if (!user.on) Object.assign(user, { on: true, l: 1, r: 1, v: 0, rv: 0 });
    user.to = l;
    if (reduced()) { user.l = l; user.r = r; eng.draw(); } else loop();
  };
  sides.forEach((inp, k) => inp.addEventListener('change', () => { if (inp.checked) { side = k; take(k); } }));
  const lOf = (e) => (e.clientX - stage.getBoundingClientRect().left - L.from) / (L.park - L.from);
  let down = null;
  stage.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('button') || !parked()) return; down = { x: e.clientX, id: e.pointerId, touch: e.pointerType !== 'mouse' }; if (!down.touch) { user.drag = true; stage.setPointerCapture(e.pointerId); take(lOf(e)); } });
  stage.addEventListener('pointermove', (e) => {
    if (!down) return;
    if (down.touch && !user.drag) { if (Math.abs(e.clientX - down.x) < 7) return; user.drag = true; stage.setPointerCapture(down.id); }
    take(lOf(e));
  });
  const up = () => { down = null; user.drag = false; };
  stage.addEventListener('pointerup', (e) => { if (down && down.touch && !user.drag) take(lOf(e)); up(); }); stage.addEventListener('pointercancel', up);
  return eng;
}

/* ---------- 3. Les intégrations : un schéma de flux à l'encre ----------
   Les frameworks émettent des spans OpenTelemetry ; leurs traits convergent, entrent dans Iris, puis l'exécution se
   décompose en ses étapes, aux couleurs des types. Au bureau le flux va de gauche à droite ; sous 1000 px il descend le
   long d'une tige. 2026-12-26 : le schéma est entier dès l'arrivée, et il vit. Toutes les six secondes une exécution part
   d'un des quatre frameworks, suit son trait, traverse Iris et ressort par l'éventail : ses barres remplacent les
   précédentes. En pause hors de l'écran ou au bouton ; mouvement réduit : l'image finale. Encres ≥ 3:1 sur le papier. */
const FLOW_SRC = ['LangGraph', 'Claude Agent SDK', 'OpenAI Agents SDK', TXT.ownLoop];
const FLOW_INK = { model: [53, 87, 214], read: [31, 138, 74], write: [168, 101, 10] };
const FLOW_RUNS = ['8f2c', '31a7', 'c05e'];
function flowPlate() {
  const fig = $('.flow'), btn = $('.flow-ctl');
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  $('svg', fig).replaceWith(cv);
  const g = cv.getContext('2d');
  // le symbole #logo : ses tracés et leurs transformations (les lettres sont posées par translate / scale)
  const logo = [...document.querySelectorAll('#logo path')].map((p) => { const m = p.transform.baseVal.consolidate(); return [new Path2D(p.getAttribute('d')), m && m.matrix]; });
  const BEAT = 6;
  let P = null, lastW = 0, ink = {}, beat = 0, t = BEAT, held = false, seen = false, stop = null, drawn = false;
  // une polyligne (les courbes échantillonnées tous les 2,5 px environ) et sa longueur, pour en tracer une partie
  const pl = (x, y) => {
    const pts = [[x, y]], at = () => pts[pts.length - 1];
    const o = {
      H(x2) { pts.push([x2, at()[1]]); return o; },
      V(y2) { pts.push([at()[0], y2]); return o; },
      C(x1, y1, x2, y2, x3, y3) {
        const [x0, y0] = at(), n = Math.max(4, Math.ceil(Math.hypot(x3 - x0, y3 - y0) / 2.5));
        for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]); }
        return o;
      },
      Q(x1, y1, x2, y2) {
        const [x0, y0] = at(), n = 8;
        for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]); }
        return o;
      },
      to(l) { for (const p of l.pts) pts.push(p); return o; },
      done: () => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, L: cum[cum.length - 1] }; },
    };
    return o;
  };
  // les barres d'une exécution, toujours au nombre de sept : une étape de moins est une barre de largeur nulle
  const barsOf = (id) => { const sp = STEPS_OF(RUNS[id]), T = RUNS[id].total; return Array.from({ length: 7 }, (_, i) => (sp[i] ? [sp[i].a / T, sp[i].b / T, sp[i].type, 1] : [1, 1, 'model', 0])); };
  function build() {
    const W = fig.clientWidth;
    if (!W || W === lastW) return;
    lastW = W;
    const cs = getComputedStyle(fig);
    ink = { t: cs.getPropertyValue('--ink-2').trim(), o: cs.getPropertyValue('--ink').trim(), font: `400 15px ${MONO}` };
    const wide = W >= 860, Q0 = { src: [], conv: [], fan: [], W, wide }, lw = 66, lh = 24;
    const tw = (s) => textW(s), n = FLOW_SRC.length;
    if (wide) {
      // gauche → droite : sources, convergence, OpenTelemetry sur le tronc, Iris, éventail, cascade
      const H = 280, rowS = 46, mid = 118, rowC = 34;
      const sx = Math.max(...FLOW_SRC.map(tw)) + 18, cx = Math.round(W * 0.31), lx = Math.round(W * 0.49), fx = lx + lw + 16;
      const x0 = Math.max(Math.round(W * 0.64), fx + 100);
      const trunk = pl(cx, mid).H(lx - 14).done();
      FLOW_SRC.forEach((s, i) => {
        const y = mid + (i - (n - 1) / 2) * rowS, a = tw(s) + 12, k = (cx - sx) * 0.55;
        Q0.src.push({ x: 0, y: y + 5, s });
        Q0.conv.push(pl(a, y).H(sx).C(sx + k, y, cx - k, mid, cx, mid).to(trunk).done());
      });
      Q0.otel = { x: (cx + lx - 14) / 2, y: mid - 13, a: 'center' };
      Q0.logo = { x: lx, y: mid - lh / 2 };
      Q0.x0 = x0; Q0.x1 = W - 2; Q0.bh = 14; Q0.by = Array.from({ length: 7 }, (_, i) => mid + (i - 3) * rowC); Q0.H = H - 20 + rowC / 2;
      Q0.fanTo = (bx, i) => { const y = Q0.by[i], k = (x0 - 10 - fx) * 0.5; return pl(fx, mid).C(fx + k, mid, x0 - 10 - k, y, x0 - 10, y).H(Math.max(x0 - 9, bx - 6)).done(); };
    } else {
      // une tige descend à gauche ; les sources s'y branchent, puis OpenTelemetry, Iris, l'éventail, la cascade
      const sx = 12, ind = 32, rowS = 36, rowC = 28; let y = 14;
      const y1 = y + n * rowS + 8, stem = pl(sx, y1).V(y1 + 48).done();
      FLOW_SRC.forEach((s, i) => { const yy = y + i * rowS; Q0.src.push({ x: ind, y: yy + 5, s }); Q0.conv.push(pl(ind - 8, yy).H(sx + 10).Q(sx, yy, sx, yy + 10).V(y1).to(stem).done()); });
      Q0.otel = { x: ind, y: y1 + 22, a: 'left' };
      Q0.logo = { x: sx - 11, y: y1 + 54 };
      y = y1 + 54 + lh + 24;
      Q0.x0 = ind; Q0.x1 = W - 2; Q0.bh = 14; Q0.by = Array.from({ length: 7 }, (_, i) => y + i * rowC); Q0.H = y + 6 * rowC + 14;
      Q0.fanTo = (bx, i) => pl(sx, y - 16).V(Q0.by[i] - 8).Q(sx, Q0.by[i], sx + 8, Q0.by[i]).H(Math.max(sx + 10, bx - 6)).done();
    }
    const d = DPR();
    Q0.d = d; P = Q0;
    cv.width = Math.round(W * d); cv.height = Math.round(P.H * d);
    cv.style.aspectRatio = W + ' / ' + P.H;
    paint();
  }
  // la partie [a, b] d'une polyligne (en px depuis son départ)
  function line(l, a, b, color, width) {
    a = Math.max(0, a); b = Math.min(l.L, b);
    if (b - a < 0.1) return;
    const at = (s, i) => { const k = (s - l.cum[i - 1]) / (l.cum[i] - l.cum[i - 1] || 1), p = l.pts[i - 1], q = l.pts[i]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    let i = 1; while (l.cum[i] < a) i++;
    g.beginPath(); g.moveTo(...at(a, i));
    for (; i < l.pts.length && l.cum[i] < b; i++) g.lineTo(l.pts[i][0], l.pts[i][1]);
    g.lineTo(...at(b, Math.min(i, l.pts.length - 1)));
    g.strokeStyle = color; g.lineWidth = width; g.stroke();
  }
  // une exécution en route : un trait d'encre épais dont la traîne s'amincit
  const run = (l, head, len, c) => { for (let k = 0; k < 8; k++) line(l, head - len * ((k + 1) / 8), head - len * (k / 8) + 0.5, `rgb(${c[0]} ${c[1]} ${c[2]} / ${((1 - k / 8) ** 1.4).toFixed(3)})`, 3.2 - k * 0.24); };
  function paint() {
    if (!P) return;
    const who = beat % n4, cur = barsOf(FLOW_RUNS[beat % 3]), was = barsOf(FLOW_RUNS[(beat + 2) % 3]);
    g.setTransform(P.d, 0, 0, P.d, 0, 0); g.clearRect(0, 0, P.W, P.H);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.font = ink.font; g.textBaseline = 'alphabetic';
    const text = (s, x, y, a, color, k = 1) => { g.globalAlpha = k; g.fillStyle = color; g.textAlign = a; g.fillText(s, x, y); g.globalAlpha = 1; };
    // la source qui émet se dit à l'encre pleine
    const hot = seg(t, 0, 0.3, OUT) * (1 - seg(t, 2.6, 3.4));
    FLOW_SRC.forEach((s, i) => { const o = P.src[i]; text(s, o.x, o.y, 'left', ink.t); if (i === who && hot > 0) text(s, o.x, o.y, 'left', ink.o, hot); });
    P.conv.forEach((l) => line(l, 0, l.L, 'rgb(10 10 11 / 0.36)', 1.25));
    text('OpenTelemetry', P.otel.x, P.otel.y, P.otel.a, ink.o);
    // les barres passent d'une exécution à l'autre quand la suivante traverse Iris, en veilleuse, puis s'encrent
    const m = seg(t, 1.0, 1.7, PUSH), ghost = seg(t, 0.95, 1.3);
    const L = P.conv[who], go = seg(t, 0.12, 1.25, bez(0.5, 0, 0.6, 1)), len = 74;
    P.by.forEach((y, i) => {
      const a = lerp(was[i][0], cur[i][0], m), b = lerp(was[i][1], cur[i][1], m), on = lerp(was[i][3], cur[i][3], m), x = P.x0 + a * (P.x1 - P.x0), w = Math.max(4 * on, (b - a) * (P.x1 - P.x0));
      if (on < 0.01) return;
      const c = FLOW_INK[(m < 0.5 ? was : cur)[i][2]], f = P.fanTo(x, i), fill = seg(t, 1.85 + i * 0.09, 2.45 + i * 0.09, DRAW);
      line(f, 0, f.L, `rgb(10 10 11 / ${(0.26 * on).toFixed(3)})`, 1.25);
      const h = seg(t, 1.32 + i * 0.03, 2.0 + i * 0.09, bez(0.4, 0, 0.7, 1));
      if (h > 0 && h < 1 && on > 0.5) run(f, h * (f.L + len), len, c);
      const bar = (w1, al) => { if (w1 < 0.2) return; g.beginPath(); g.roundRect(x, y - P.bh / 2, w1, P.bh, Math.min(3, w1 / 2)); g.fillStyle = `rgb(${c[0]} ${c[1]} ${c[2]} / ${al})`; g.fill(); };
      bar(w, (on * lerp(1, 0.16, ghost)).toFixed(3)); if (ghost > 0) bar(w * fill, on);
    });
    if (go > 0 && go < 1) run(L, go * (L.L + len), len, [10, 10, 11]);
    // le logo : symbole #logo (viewBox 110,4 × 40) posé dans 66 × 24 ; il se tasse d'un souffle quand l'exécution le traverse
    const s = Math.min(66 / 110.4, 24 / 40);
    g.save(); g.fillStyle = ink.o; g.translate(P.logo.x + (66 - 110.4 * s) / 2, P.logo.y + (24 - 40 * s) / 2); g.scale(s, s);
    logo.forEach(([p, mm]) => { g.save(); if (mm) g.transform(mm.a, mm.b, mm.c, mm.d, mm.e, mm.f); g.fill(p); g.restore(); }); g.restore();
  }
  const n4 = FLOW_SRC.length;
  const label = () => { btn.querySelector('use').setAttribute('href', held ? '#i-play' : '#i-pause'); btn.setAttribute('aria-label', held ? TXT.demo.play : TXT.demo.pause); };
  const halt = () => { if (stop) { stop(); stop = null; } };
  function live() {
    if (stop || held || !seen || document.hidden || reduced() || Q.has('ft')) return;
    let last = NOW();
    stop = onFrame((now) => {
      t += Math.min(0.05, (now - last) / 1000); last = now;
      if (t >= BEAT) { t -= BEAT; beat++; if (t > 0.5) t = 0; }
      if (t < 3.6) { paint(); drawn = false; } else if (!drawn) { paint(); drawn = true; }
    }, true);
  }
  btn.addEventListener('click', () => { held = !held; label(); if (held) halt(); else live(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else live(); });
  new IntersectionObserver((es) => { seen = es[es.length - 1].intersectionRatio >= 0.35; if (seen) live(); else halt(); }, { threshold: [0, 0.35, 0.6] }).observe(fig);
  new ResizeObserver(build).observe(fig);
  if (document.fonts) document.fonts.ready.then(() => { lastW = 0; build(); });
  if (Q.has('flow')) { t = Number(Q.get('flow')) % BEAT; beat = Math.floor(Number(Q.get('flow')) / BEAT); }
  if (reduced()) btn.hidden = true;
}

/* ---------- 4. Le sélecteur : un pouce de lumière qui s'étire vers l'option choisie puis se pose ---------- */
function segmented(box) {
  const thumb = $('.seg-thumb', box);
  const labels = $$('label', box);
  const st = { l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, ready: false };
  let stop = null;
  function target() {
    const on = labels.find((l) => $('input', l).checked) || labels[0];
    const b = box.getBoundingClientRect(), r = on.getBoundingClientRect();
    return [r.left - b.left, r.right - b.left];
  }
  function apply() { thumb.style.transform = `translate3d(${st.l.toFixed(2)}px,0,0)`; thumb.style.width = (st.r - st.l).toFixed(2) + 'px'; }
  function snap() { [st.tl, st.tr] = target(); st.l = st.tl; st.r = st.tr; st.vl = st.vr = 0; apply(); st.ready = true; }
  function go() {
    [st.tl, st.tr] = target();
    if (reduced() || !st.ready) { snap(); return; }
    const right = st.tr > st.r;
    // deux ressorts amortis critiques : le bord de tête part vite, celui de queue suit (étirement sans dépassement)
    const wLead = 26, wTail = 15;
    let last = NOW();
    if (stop) stop();
    stop = onFrame((now) => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now;
      const step = (x, v, tgt, w) => { const a = w * w * (tgt - x) - 2 * w * v; v += a * dt; x += v * dt; return [x, v]; };
      [st.l, st.vl] = step(st.l, st.vl, st.tl, right ? wTail : wLead);
      [st.r, st.vr] = step(st.r, st.vr, st.tr, right ? wLead : wTail);
      apply();
      if (Math.abs(st.l - st.tl) < 0.2 && Math.abs(st.r - st.tr) < 0.2 && Math.abs(st.vl) + Math.abs(st.vr) < 2) { snap(); stop(); stop = null; }
    });
  }
  box._go = go;   // le film du rejeu déplace lui-même le pouce
  labels.forEach((l) => $('input', l).addEventListener('change', go));
  new ResizeObserver(snap).observe(box);
  if (document.fonts) document.fonts.ready.then(snap);
}

/* ---------- 5. Formulaire honnête ---------- */
/* 2026-12-08 : deux erreurs distinctes (champ vide, adresse incomplète), dites au lecteur d'écran et attachées au
   champ (aria-invalid, aria-describedby) ; l'erreur s'efface dès que l'adresse devient valide, la confirmation dès
   qu'on retouche l'adresse. La confirmation dit aussi que rien n'est gardé. */
function form() {
  const f = $('.signup');
  const msg = $('.form-msg', f), said = $('span', msg);
  const input = $('#email', f), field = $('.field', f);
  const valid = () => input.checkValidity() && /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(input.value.trim());
  let wait = 0;
  const say = (state, text) => {
    cancelAnimationFrame(wait);
    const put = () => { said.textContent = text; foot.said(); foot.draw(); };
    if (state) msg.dataset.state = state; else delete msg.dataset.state;
    field.classList.toggle('is-invalid', state === 'error');
    if (state === 'error') input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    // le texte en dernier (sa boîte se mesure une fois l'icône en place). Le même message redit : la région vivante ne
    // l'annonce que si son texte change
    if (text && said.textContent === text) { said.textContent = ''; wait = requestAnimationFrame(put); } else put();
  };
  input.addEventListener('input', () => {
    const st = msg.dataset.state;
    if (st === 'ok' || (st === 'error' && valid())) say('', '');
  });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.value.trim()) { say('error', TXT.form.empty); input.focus(); return; }
    if (!valid()) { say('error', TXT.form.partial); input.focus(); return; }
    say('ok', TXT.form.ok);
    if (!reduced()) foot.sent = NOW();
  });
}

/* ---------- 6. En-tête qui se resserre ; lumière discrète qui suit le pointeur sur les boutons clairs ---------- */
function header() {
  const top = $('.top');
  const paper = $('.paper');
  const nav = $('.nav');
  const mark = $('.nav-mark', nav);
  const links = $$('a', nav).map((a) => ({ a, sec: $(a.getAttribute('href')) }));
  // le filet de la section en cours : deux ressorts amortis critiques (bord de tête rapide, bord de queue plus lent)
  const m = { l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, ready: false };
  let cur = null, stopM = null, half = 0;
  const measure = () => { half = (parseFloat(getComputedStyle(paper).getPropertyValue('--fade')) || 0) / 2; };
  measure(); addEventListener('resize', measure);
  const applyM = () => { mark.style.transform = `translate3d(${m.l.toFixed(2)}px,0,0) scaleX(${((m.r - m.l) / 100).toFixed(4)})`; };
  const targetM = (a) => { const b = nav.getBoundingClientRect(), r = a.getBoundingClientRect(); return [r.left - b.left + 2, r.right - b.left - 2]; };
  function moveM(snap) {
    if (!cur) { mark.classList.remove('is-on'); return; }
    [m.tl, m.tr] = targetM(cur.a);
    const wasOn = mark.classList.contains('is-on');
    mark.classList.add('is-on');
    if (snap || !wasOn || !m.ready || reduced() || !nav.offsetParent) {
      if (stopM) { stopM(); stopM = null; }
      m.l = m.tl; m.r = m.tr; m.vl = m.vr = 0; m.ready = true; applyM(); return;
    }
    const right = m.tr > m.r;
    let last = NOW();
    if (stopM) stopM();
    stopM = onFrame((now) => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now;
      const step = (x, v, tgt, w) => { const acc = w * w * (tgt - x) - 2 * w * v; v += acc * dt; return [x + v * dt, v]; };
      [m.l, m.vl] = step(m.l, m.vl, m.tl, right ? 13 : 22);
      [m.r, m.vr] = step(m.r, m.vr, m.tr, right ? 22 : 13);
      applyM();
      if (Math.abs(m.l - m.tl) < 0.2 && Math.abs(m.r - m.tr) < 0.2 && Math.abs(m.vl) + Math.abs(m.vr) < 2) { m.l = m.tl; m.r = m.tr; applyM(); stopM(); stopM = null; }
    }, true);
  }
  const on = () => {
    top.classList.toggle('is-scrolled', scrollY > 24);
    // la planche commence et finit par un fondu : l'en-tête bascule au milieu de chacun
    const r = paper.getBoundingClientRect(), y = 44;
    top.classList.toggle('on-paper', r.top + half <= y && r.bottom - half >= y);
    top.classList.toggle('near-paper', (r.top < 90 && r.top + 2 * half > -10) || (r.bottom > -10 && r.bottom - 2 * half < 90));
    // la section en cours : la dernière dont le haut a passé la ligne au tiers de la vue. Elle le reste dans la marge
    // qui la sépare de la suivante (sinon, entre Replay et Setup, le filet s'éteignait puis renaissait en fondu au lieu
    // de glisser) ; la dernière section le reste jusqu'à son bas, puis plus rien (le pied).
    const line = innerHeight * 0.36;
    let next = null;
    links.forEach((l, i) => {
      const b = l.sec.getBoundingClientRect();
      if (b.top <= line) next = b.bottom > line || i < links.length - 1 ? l : null;
    });
    if (next !== cur) {
      if (cur) cur.a.removeAttribute('aria-current');
      cur = next;
      if (cur) cur.a.setAttribute('aria-current', 'location');
      moveM(false);
    }
  };
  addEventListener('scroll', on, { passive: true }); on();
  new ResizeObserver(() => moveM(true)).observe(nav);
  if (document.fonts) document.fonts.ready.then(() => moveM(true));
  for (const b of $$('.btn--light')) {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      b.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }
}

/* ---------- 7. Liens internes : défilement doux, puis le focus suit (data-focus : un champ ; « Start free », qui
   l'utilisait, a quitté le héros en v11) ---------- */
function anchors() {
  const fine = matchMedia('(pointer: fine)');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'), id = a && a.getAttribute('href');
    const t = id === '#top' ? $('.hero') : id && id.length > 1 ? $(id) : null;
    if (!t || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const top = (el) => el.getBoundingClientRect().top + scrollY, head = $('.sec-head', t), film = $('.film', t);
    // une démo : son titre juste sous l'en-tête et son cadre entier dans la vue ; la planche : là où le papier est plein
    const y = id === '#top' ? 0 : head ? top(head) - clamp((innerHeight - (top(film) + film.offsetHeight - top(head))) / 2 + 20, 96, 190)
      : top(t) + (parseFloat(getComputedStyle(t).getPropertyValue('--fade')) || 0);
    scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
    const f = a.dataset.focus && fine.matches ? $(a.dataset.focus) : t;
    if (f === t && !t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    f.focus({ preventScroll: true });
  });
}

/* ---------- 8. Copier le code ---------- */
function copyCode() {
  const b = $('.copy');
  if (!b) return;
  const l = $('.copy-l', b), live = $('.code-plate [role="status"]');
  let timer = 0;
  b.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (_) {
      // repli (iframe sans permission presse-papiers) : sélection d'un champ caché
      const ta = document.createElement('textarea');
      ta.value = b.dataset.copy; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      ta.remove();
    }
    l.textContent = ok ? TXT.copy.ok : TXT.copy.ko;
    live.textContent = ok ? TXT.copy.okLive : TXT.copy.koLive;
    clearTimeout(timer);
    timer = setTimeout(() => { l.textContent = TXT.copy.idle; live.textContent = ''; }, 2200);
  });
}

// le héros dérive sans cesse : aucune préparation ne doit tomber pendant qu'il bouge. Le verre du champ (première
// composition d'un filtre SVG : 55 à 100 ms sur une image, mesuré sur la RTX) se prépare au démarrage, page immobile,
// et l'entrée du héros part ensuite. Les accrocs du premier défilement (départ des films, schéma) sont des compilations
// de shaders d'un profil neuf : ils disparaissent dès que le cache du navigateur les connaît (`_outils/coldtrace.py`).
// Ouverte dans le portfolio, la page attend aussi que son rideau se lève, pour que l'on voie la lumière s'exposer : elle
// le demande à la page parente ; priée d'attendre, elle attend le signal (4 s au plus) ; sans réponse en 150 ms (seule,
// ou dans un autre cadre), elle part comme avant.
const cue = new Promise((go) => {
  if (window.parent === window) { go(); return; }
  let held = false;
  const done = () => { removeEventListener('message', on); go(); };
  const on = (e) => {
    const k = e.source === parent && e.data && e.data.type;
    if (k === 'portfolio:hold' && !held) { held = true; setTimeout(done, 4000); } else if (k === 'portfolio:reveal') { removeEventListener('message', on); go('reveal'); }
  };
  addEventListener('message', on);
  try { parent.postMessage({ type: 'landing:hello' }, '*'); } catch (e) { done(); }
  setTimeout(() => { if (!held) done(); }, 150);
});
let warmed;
const gate = Promise.all([new Promise((res) => { warmed = res; }), cue]);
lightBg(gate);
footBg();
hush();
readFilm();
replayFilm();
flowPlate();
// 2026-12-26 : même chose pour deux habillages dont la première peinture compilait un shader en plein défilement (le
// filet dégradé des arcs de la planche, 165 ms ; le dégradé du champ e-mail, 110 à 160 ms, mesurés à froid). Une
// sonde les peint une fois, à une opacité invisible, avant que le héros ne parte.
const frames = (n, f) => { if (n) requestAnimationFrame(() => frames(n - 1, f)); else f(); };
function warmPaint() {
  const p = document.createElement('div');
  p.className = 'paper'; p.inert = true; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:160px;margin:0;padding:0;overflow:hidden;opacity:0.004;pointer-events:none;z-index:-1';
  for (const e of [...$$('.paper > .cx'), $('.ft .field')]) p.append(e.cloneNode(true));
  const f = p.lastChild, i = $('input', f);
  f.style.cssText = 'position:relative;width:480px;max-width:100%'; i.removeAttribute('id'); i.removeAttribute('name');
  // les deux scènes : un cadre arrondi qui rogne des calques animés et un canevas, posé hors de la grille des pixels
  const q = document.createElement('div');
  q.inert = true; q.setAttribute('aria-hidden', 'true');
  q.style.cssText = 'position:fixed;left:0.4px;top:0.4px;width:100%;height:100vh;overflow:hidden;opacity:0.004;pointer-events:none;z-index:-1';
  for (const e of $$('.film')) {
    const c = e.cloneNode(true);
    for (const x of c.querySelectorAll('[id], [name]')) { x.removeAttribute('id'); x.removeAttribute('name'); }
    for (const x of c.querySelectorAll('canvas')) { const g = x.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, x.width, x.height); }
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;margin:0'; q.append(c);
  }
  // l'en-tête passe à sa tenue claire : ce sont les ombres intermédiaires de ce fondu qui coûtent
  const h = $('.top').cloneNode(true);
  h.classList.add('is-scrolled'); h.style.position = 'absolute'; q.append(h);
  document.body.append(q, p);
  frames(1, () => h.classList.add('on-paper'));
  return { remove() { p.remove(); q.remove(); } };
}
setTimeout(() => {
  warmGlass($('.field'));
  frames(1, () => { const p = warmPaint(); frames(6, () => { p.remove(); warmed(); }); });
}, 0);
$$('.seg').forEach((box) => segmented(box));
form();
header();
anchors();
copyCode();
mountGlass();

