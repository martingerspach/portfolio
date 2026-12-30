// Iris v3. Architecture et logo de la v1 ; les démos se jouent comme des films à l'arrivée ; verre liquide sur les commandes.
// Canon de mouvement (skill motion-launch) : grille de 0,5 s, départs à vitesse nulle (cubic-bezier(.55,0,.12,1)),
// une chose à la fois, le texte sort avant que la caméra parte, le texte qu'on lit ne bouge pas, aucune jauge.
// Références : planche de Fraunhofer (raies lettrées), spectres de plaques photographiques, films produit d'Apple et Linear.

import { mount as mountGlass, warm as warmGlass } from './glass.js';
import lumiere, { AHEAD } from './fonds/lumiere.js?v=v2';
import horizon from './fonds/f-horizon.js?v=aaa4';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => RMQ.matches || Q.get('rm') === '1';
const FORCED = matchMedia('(forced-colors: active)');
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
    dec: '.', money: (n) => '$' + n, cost: 'cost',
    type: { model: 'model', read: 'read', write: 'write' },
    run: {
      '8f2c': {
        state: 'failed', words: ['refund sent', 'timed out', 'refunded again'],
        fact: 'The refund run took 40.4\u00a0s.', verdict: 'A timeout made the agent refund the order twice.', fix: 'Make <code>refund_order</code> idempotent.', go: 'Replay the run with the fix',
        steps: [
          [['input', '“Refund order 4471”'], ['output', '2 tools to call'], ['cost', '$0.004']],
          [['input', 'order 4471'], ['output', 'paid, $49.00'], ['cost', 'none']],
          [['input', 'paid 12 days ago'], ['output', 'refund allowed'], ['cost', '$0.006']],
          [['amount', '$49.00'], ['refund', 'sent at 10.3\u00a0s'], ['response', 'none after 30.0\u00a0s', 'f']],
          [['input', 'refund_order timed out'], ['output', 'retry'], ['cost', '$0.003']],
          [['amount', '$49.00'], ['refund', 'sent at 36.4\u00a0s', 'f'], ['idempotency key', 'none', 'f']],
          [['input', 'refund done'], ['output', '“You’ve been refunded.”'], ['cost', '$0.009']],
        ],
        answer: ['Run 8f2c failed.', '<code>refund_order</code> sent the refund but didn’t answer in time. The agent tried again and refunded the order a\u00a0second time.', 'Make the tool idempotent.'],
      },
      c05e: {
        state: 'slow', words: ['rate-limited', 'rate-limited', 'rate-limited', 'rate-limited'],
        fact: 'The stock check took 21.6\u00a0s.', verdict: 'The stock API <span class="nb">rate-limited</span> four calls.', fix: 'Cache stock data for 60\u00a0s.',
        steps: [
          [['input', '“Is it in stock?”'], ['output', '1 tool to call'], ['cost', '$0.003']],
          [['status', '429 rate-limited', 'f'], ['attempt', '1 of 5'], ['next wait', '1.0\u00a0s']],
          [['status', '429 rate-limited', 'f'], ['attempt', '2 of 5'], ['next wait', '2.0\u00a0s']],
          [['status', '429 rate-limited', 'f'], ['attempt', '3 of 5'], ['next wait', '4.0\u00a0s']],
          [['status', '429 rate-limited', 'f'], ['attempt', '4 of 5'], ['next wait', '5.8\u00a0s']],
          [['status', '200 OK'], ['attempt', '5 of 5'], ['output', '14 in stock']],
          [['input', '14 in stock'], ['output', '“Yes, we have 14 left.”'], ['cost', '$0.008']],
        ],
        answer: ['Run c05e worked but took 21.6\u00a0s.', 'The stock API rate-limited four calls and the agent waited longer each time.', 'Cache stock data for 60\u00a0s.'],
      },
      '31a7': {
        state: 'clean', words: [],
        fact: 'The address change took 7.4\u00a0s.', verdict: 'All six steps went through.', fix: 'Nothing needs fixing.',
        steps: [
          [['input', '“I’ve moved.”'], ['output', '3 tools to call'], ['cost', '$0.003']],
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
    form: {
      empty: 'Enter your work email to create an account.',
      partial: 'This email address isn’t valid. Example: you@company.com',
      ok: 'Iris is a fictional product, so nothing was sent and no account was created.',
    },
    copy: { idle: 'Copy', ok: 'Copied', ko: 'Select', okLive: 'Code copied.', koLive: 'Copy failed. Select the code instead.' },
  },
  fr: {
    dec: ',', money: (n) => n + '\u00a0€', cost: 'coût',
    type: { model: 'modèle', read: 'lecture', write: 'écriture' },
    run: {
      '8f2c': {
        state: 'en échec', words: ['remboursé', 'timeout', 'remboursé à nouveau'],
        fact: 'L’exécution a duré 40,4\u00a0s.', verdict: 'L’agent a remboursé la commande deux fois à cause d’un timeout.', fix: 'Rendez <code>refund_order</code> idempotent.', go: 'Rejouer avec le correctif',
        steps: [
          [['entrée', '«\u00a0Remboursez la commande 4471.\u00a0»'], ['sortie', '2 outils à appeler'], ['coût', '0,004\u00a0€']],
          [['entrée', 'commande 4471'], ['sortie', 'payée, 49,00\u00a0€'], ['coût', 'aucun']],
          [['entrée', 'payée il y a 12 jours'], ['sortie', 'remboursable'], ['coût', '0,006\u00a0€']],
          [['montant', '49,00\u00a0€'], ['remboursé', 'à 10,3\u00a0s'], ['réponse', 'aucune après 30,0\u00a0s', 'f']],
          [['entrée', 'timeout de refund_order'], ['sortie', 'réessayer'], ['coût', '0,003\u00a0€']],
          [['montant', '49,00\u00a0€'], ['remboursé', 'à 36,4\u00a0s', 'f'], ['clé d’idempotence', 'aucune', 'f']],
          [['entrée', 'remboursement fait'], ['sortie', '«\u00a0C’est remboursé.\u00a0»'], ['coût', '0,009\u00a0€']],
        ],
        answer: ['L’exécution 8f2c a échoué.', '<code>refund_order</code> a remboursé la commande mais n’a pas répondu à temps. L’agent a réessayé et la commande a été remboursée deux fois.', 'Rendez l’outil idempotent.'],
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
        answer: ['L’exécution c05e a réussi mais a pris 21,6\u00a0s.', 'L’API de stock a refusé quatre appels d’affilée et l’agent a attendu plus longtemps à chaque fois.', 'Mettez le stock en cache pendant une minute.'],
      },
      '31a7': {
        state: 'réussie', words: [],
        fact: 'Le changement d’adresse a pris 7,4\u00a0s.', verdict: 'Les six étapes se sont bien déroulées.', fix: 'Il n’y a rien à corriger.',
        steps: [
          [['entrée', '«\u00a0J’ai déménagé.\u00a0»'], ['sortie', '3 outils à appeler'], ['coût', '0,003\u00a0€']],
          [['entrée', 'client 2093'], ['sortie', 'fiche trouvée'], ['coût', 'aucun']],
          [['entrée', 'nouvelle adresse'], ['sortie', 'valide'], ['coût', '0,005\u00a0€']],
          [['entrée', 'client 2093'], ['sortie', 'adresse enregistrée'], ['réponse', '200 OK']],
          [['entrée', 'client 2093'], ['sortie', 'e-mail envoyé'], ['réponse', '200 OK']],
          [['entrée', 'adresse enregistrée'], ['sortie', '«\u00a0C’est fait.\u00a0»'], ['coût', '0,006\u00a0€']],
        ],
        answer: ['L’exécution 31a7 a réussi.', 'Ses six étapes ont pris 7,4\u00a0s.', 'Il n’y a rien à corriger.'],
      },
    },
    steps: 'Étapes de l’exécution',
    slab: { before: '49,00\u00a0€ en double', beforeKey: ['sans clé d’idempotence'], after: 'Aucun doublon', afterKey: ['même clé,', 'réponse du premier appel'] },
    light: { play: 'Relancer l’animation du fond', pause: 'Mettre l’animation du fond en pause' },
    demo: { play: 'Lancer la démo', pause: 'Mettre la démo en pause', again: 'Revoir la démo' },
    form: {
      empty: 'Indiquez votre e-mail professionnel pour créer un compte.',
      partial: 'Cette adresse e-mail n’est pas valide. Exemple\u00a0: vous@entreprise.fr',
      ok: 'Iris est un produit fictif\u00a0: rien n’a été envoyé et aucun compte n’a été créé.',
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
// un ressort amorti critique, résolu et non intégré pas à pas : il se pose à toutes les cadences (à 30 images/s, l'intégration divergeait)
const spring = (x, v, to, w, dt) => { const x0 = x - to, e = Math.exp(-w * dt), k = v + w * x0; return [to + (x0 + k * dt) * e, (v - w * k * dt) * e]; };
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
  let inst = null, cv = null, lost = false, veil = false, failed = false, fine = 1;
  const s = {
    on: () => !!inst,
    ready: () => !!inst && !lost && (!inst.ready || inst.ready()),
    open() {
      if (inst || failed) return !!inst;
      let i = {};
      try { i = mod.mount(host, ctx) || {}; } catch (e) { console.error(e); }
      if (!i.frame) { failed = true; host.querySelector('canvas')?.remove(); return false; }
      const c = host.querySelector('canvas');
      inst = i; cv = c; lost = false; if (fine < 1) i.finesse?.(fine);
      c.addEventListener('webglcontextlost', (e) => { if (c !== cv) return; e.preventDefault(); lost = true; c.style.visibility = 'hidden'; });
      c.addEventListener('webglcontextrestored', () => { if (c !== cv) return; s.close(); if (s.open()) back(); });
      return true;
    },
    close() { const i = inst; if (!i) return; inst = cv = null; veil = true; i.destroy(); },
    resize: (...a) => { if (inst && !lost) inst.resize(...a); },
    finesse(v) { fine = v; if (inst && !lost) inst.finesse?.(v); },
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
  new IntersectionObserver((es) => { const e = es[es.length - 1]; visible = e.isIntersecting; ready = ready || e.intersectionRatio >= more.from; if (visible) run(); else halt(); if ((HUSH.on || reduced()) && visible) { draw(); requestAnimationFrame(() => { if (!stop) draw(); }); } }, { threshold: [0, more.from || 0] }).observe(host);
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
  if (!inst.open()) { $('.hush').hidden = true; return; }
  const hero = $('.hero'), h1 = $('.hero .h1'), paper = $('.paper'), tool = $('.tool'), scenic = $('.replay');
  // 2026-12-26 : la même nappe continue sur la planche, en positif, dans un second canevas, collé à la vue lui aussi et
  // découpé par la planche (iris.css, .paper-light)
  const leaf = $('.paper-light'), rail = document.createElement('div');
  leaf.append(rail);
  const onPaper = surface(lumiere, rail, { dpr: DPR, paper: true }, () => { size(); early(); });
  onPaper.open();
  // [élément, force, fondu (px), fixe : 1, l'en-tête ; 2, la section de lecture, qui se fige avant la scène]
  // 2026-12-26 : l'en-tête ne protège plus que ses mots (logo, liens) et le bouton qu'une partie de sa lumière : les
  // filets passent sous le verre, qui a enfin quelque chose à réfracter
  const marks = [[$('.top .brand'), 0.8, 40, 1], [$('.top .nav'), 0.86, 40, 1], [$('.top .lang'), 0.8, 30, 1], [h1, 0.9, 150], [$('.hero-foot p'), 0.96, 130], [$('.hero .cta'), 0.45, 70],
    [$('.sec-head .h2'), 0.96, 170, 2], [$('.sec-head .lead'), 0.98, 170, 2], [$('.ft .h2'), 0.96, 140], [$('.ft .lead'), 0.98, 100]];
  // sur la planche, la lumière baisse derrière les textes, sans s'éteindre
  const leafMarks = [[$('.paper .h2'), 0.6, 120], [$('.poster .code'), 0.55, 160], [$('.works'), 0.8, 110]];
  const textBox = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); };
  let doc = [], leafDoc = [], title = { x: 0, y: 0, w: 1, h: 1 }, heroH = 1, cutY = Infinity, cut2 = Infinity, col = 600, sceneY = 0, paperY = 0, paperH = 0, sag = 0;
  const measure = () => {
    const y0 = scrollY, stuck = readTops().h0 - $('.sec-head').getBoundingClientRect().top;
    doc = marks.map(([el, s, f, fixed]) => { const r = el.matches('.h1, .h2, p') ? textBox(el) : el.getBoundingClientRect(); return [r.left, r.top + (fixed === 1 ? 0 : fixed ? stuck : y0), r.width, r.height, s, f, fixed]; });
    const r = textBox(h1); title = { x: r.left, y: r.top + y0, w: r.width, h: r.height };
    heroH = hero.offsetHeight;
    // la planche est opaque entre ses deux arcs ; sous elle, la nappe reprend et descend dans le pied
    const pr = paper.getBoundingClientRect();
    sag = parseFloat(getComputedStyle(paper).getPropertyValue('--fade')) || 0;
    paperY = pr.top + y0; paperH = pr.height; cutY = paperY + sag; cut2 = paperY + paperH - sag;
    put(paper, '--ph', paperH.toFixed(2) + 'px');
    col = tool.getBoundingClientRect().width / 2; sceneY = scenic.getBoundingClientRect().top + y0;
    leafDoc = leafMarks.map(([el, s, f]) => { const r = el.matches('.h2, p') ? textBox(el) : el.getBoundingClientRect(); return [r.left, r.top - pr.top, r.width, r.height, s, f]; });
  };
  // La lumière suit la position, jamais le temps : pleine au héros, à 0,4 dans les gouttières pendant la lecture, éteinte
  // quand la scène du rejeu tient la vue (son trait est alors la seule lumière), et de retour sous la planche.
  // Quand les deux démos s'enchaînent (LINK), elle s'éteint pendant que le panneau de lecture s'en va.
  const levelAt = (sy) => { const P = LINK.P, v = P ? clamp((sy - P.s) / P.trig) : clamp(((sy - sceneY) / innerHeight + 0.8) / 0.4); return 0.4 * (1 - v * v * (3 - 2 * v)); };
  const scene = () => {
    // les fondus des boîtes suivent la largeur de la vue (au téléphone, 150 px de fondu mangeraient toute la largeur)
    const sy = scrollY, u = clamp(sy / (heroH * 0.9)), fk = clamp(innerWidth / 1100, 0.45, 1), P = LINK.P, held = P && sy < P.s + P.trig ? Math.min(sy, P.s) : sy;
    return {
      sy, lead, still: reduced(), col, level: levelAt(sy), cut: cutY - sy, cut2: cut2 - sy, foot: footH(), under: 120,
      heroW: 1 - u * u * (3 - 2 * u),
      title: { x: title.x, y: title.y - sy, w: title.w, h: title.h },
      row: passAt(),
      boxes: doc.map((b) => [b[0], b[1] - (b[6] === 1 ? 0 : b[6] ? held : sy), b[2], b[3], b[4], b[5] * fk]),
    };
  };
  // ce que la nappe descend sous l'arc ; au téléphone et sur tablette debout, les filets du pied la relaient aussitôt
  const footH = () => sag + innerHeight * (innerWidth <= 700 || (innerWidth <= 1100 && innerHeight > innerWidth) ? 0.06 : 0.12);
  const passAt = () => {
    if (!passing()) return null;
    // le fil occupe de 20 à 76,5 % de sa vue : elle est posée pour qu'il parte de la piste et finisse sur la barre
    const r = PASS.el.getBoundingClientRect(), x0 = r.left + PASS.x0, run = PASS.x1 - PASS.x0, vw = run / 0.565, soft = run * 0.35;
    return { x: r.left, y: r.top + PASS.y, w: r.width, h: PASS.h, vx: x0 - 0.2 * vw, vw, drift: 0.06 * (PASS.a + PASS.b - 1),
      go: [x0 + PASS.a * (run + soft), x0 + PASS.b * (run + soft), soft], ends: [x0, r.left + PASS.x2], face: [0.058, 0.058, 0.068] };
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
  // 2026-12-30 : la nuit et la planche se peignent d'avance hors de la vue ; près d'un arc, la page calculait donc deux ou
  // trois fonds à chaque image pour un seul visible. Dans la boucle, celui qu'on ne voit pas se repeint une image sur
  // trois, ou dès que la page a bougé de 160 px (son débord, AHEAD, en couvre 640)
  const spare = [{ n: 0, y: 0 }, { n: 0, y: 0 }];
  const due = (s, seen) => { if (!seen && ++s.n < 3 && Math.abs(scrollY - s.y) < 160) return false; s.n = 0; s.y = scrollY; return true; };
  const nightSeen = () => cutY > scrollY || (cut2 < scrollY + innerHeight && cut2 + footH() + 80 > scrollY);
  const leafSeen = () => paperY < scrollY + innerHeight && paperY + paperH > scrollY;
  const draw = (looped) => {
    const t = now(); ahead();
    if (nightOn() && (due(spare[0], nightSeen()) || !looped)) inst.frame(t, scene());
    if (leafOn() && (due(spare[1], leafSeen()) || !looped)) onPaper.frame(t, leafScene(paperY - scrollY));
  };
  // une carte graphique qui ne suit pas : au-delà de 19 ms par image (médiane de 40), les deux nappes perdent un palier de
  // finesse, deux au plus. Si rien n'y gagne, le frein est ailleurs (mode économie) : elles reprennent toute leur finesse
  const FINE = [1, 0.78, 0.6];
  let gaps = [], tick0 = 0, step = 0, before = 0, paced = false;
  const pace = (ts) => {
    const dt = ts - tick0; tick0 = ts;
    if (paced || now() < 2 || !(dt > 0 && dt < 400) || gaps.push(dt) < 40) return;
    const m = gaps.sort((a, b) => a - b)[20]; gaps = [];
    if (before && m > before * 0.92) { step = 0; paced = true; } else if (m < 19) { before = 0; return; } else if (step < 2) { step++; before = m; } else { paced = true; return; }
    inst.finesse(FINE[step]); onPaper.finesse(FINE[step]); draw();
  };
  const live = () => armed && !HUSH.on && !document.hidden && tFix === null && !reduced() && !covered();
  // v12 : sa propre boucle. Plafonnée comme la boucle partagée (12,5 ms), la lumière suivait le défilement une image
  // sur deux à 144 Hz (le contenu à chaque image) : sa parallaxe et ses boîtes saccadaient. Elle dessine maintenant à
  // chaque image tant que scrollY change, pendant l'entrée et quand elle traverse la ligne ; en dérive seule, toutes les 12,5 ms (la dérive est lente).
  let lastD = -1e9, lastY = NaN;
  const loop = (ts) => {
    raf = requestAnimationFrame(loop);
    const sy = scrollY; pace(ts);
    if (sy !== lastY || ts - lastD >= 12.5 || now() < 1.7 || passing()) { lastD = ts; lastY = sy; draw(true); }
  };
  const run = () => { if (stop || !live()) return; if (t0 === null) t0 = lightNow() - from; raf = requestAnimationFrame(loop); stop = () => cancelAnimationFrame(raf); PASS.still(); };
  const halt = () => { if (stop) { stop(); stop = null; } };
  PASS.on = () => !!stop;
  // une image isolée se peint deux fois de suite : WebKit garde à l'écran l'avant-dernière tant que rien ne suit
  const once = (again = true) => { if (!stop && !pend) pend = requestAnimationFrame(() => { pend = 0; if (!stop && !covered()) { draw(); if (again) once(false); } }); };
  const size = () => { const r = host.getBoundingClientRect(); if (r.width && r.height) { inst.resize(r.width, r.height); onPaper.resize(r.width, r.height); } };
  // mise en pause pendant l'entrée : la lumière s'arrête exposée, pas à mi-course
  HUSH.subs.push(() => { if (HUSH.on) { halt(); if (t0 === null) from = 1700; else if (now() < 1.7) t0 = lightNow() - 1700; once(); } else run(); });
  size(); measure(); draw();
  // la première image attend la préparation (warmPaint) : un fondu du compositeur couvre cette attente, page occupée ou non
  if (!twin && !reduced() && tFix === null) $('canvas', host).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.22, .7, .18, 1)' });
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
  const read = () => ({ title: relBox(host, $('.ft .h2')), text: relBox(host, $('.ft .lead')), field: relBox(host, $('.ft .field')), bar: relBox(host, $('.ft-bar')), msg: msgBox() });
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
/* La lumière du héros traverse la ligne fautive pendant que le verdict s'écrit : le panneau s'ouvre sur elle, et un fil de la
   nappe se tend du début de la piste jusqu'à la barre, puis se retire. `a`, `b` : son front et sa queue, de 0 à 1 ; `el` : la
   ligne ; `y`, `h` : la hauteur ouverte dans la ligne ; `x0` : le début de la piste ; `x1`, `x2` : la barre. Lu par lightBg à chaque image. `on` : la lumière
   tourne (ni en pause, ni absente, ni figée) ; sinon le panneau reste fermé. Au retour en arrière, `a` = `b` : rien ne passe. `still` : repeint un film figé
   (`?ft=`) quand la lumière démarre après lui. */
const PASS = { a: 0, b: 0, el: null, y: 0, h: 0, x0: 0, x1: 0, x2: 0, mob: false, on: () => false, gone: () => false, still: () => {} }, passing = () => PASS.a > PASS.b && PASS.a > 0 && PASS.b < 1 && PASS.on() && !PASS.gone();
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
// le canevas de Safari n'a pas de fontStretch : la chasse de 75 % y vient d'une famille à part (iris.css)
const NARROW = 'fontStretch' in CanvasRenderingContext2D.prototype ? SANS : '"Archivo Iris C", ' + SANS;
if (NARROW !== SANS && document.fonts) document.fonts.load('400 20px "Archivo Iris C"');
// la mono des démos : 15 px, 16 sur un grand écran, 18 au-delà de 2200 px, 13 sous 350 px
const MP = () => (innerWidth >= 2200 ? 18 : innerWidth >= 1400 ? 16 : innerWidth < 350 ? 13 : 15);
// l'espacement que le lecteur impose au texte (WCAG 1.4.12), en em : les mots posés un par un lui font leur place
const AIR = { l: 0, w: 0 };
const textW = (() => {
  const c = document.createElement('canvas').getContext('2d');
  return (s, px = MP(), w = 400, fam = MONO) => { c.font = `${w} ${px}px ${fam === SANS ? NARROW : fam}`; c.fontStretch = fam === SANS ? 'condensed' : 'normal'; return Math.ceil(c.measureText(s).width + px * (AIR.l * s.length + AIR.w * s.split(/\s/).length - AIR.w)); };
})();
// écrit une propriété seulement si elle change
const put = (el, k, val) => { if (el['_' + k] !== val) { el['_' + k] = val; el.style.setProperty(k, val); } };
// deux états de même forme, mêlés
const mix = (a, b, k) => (typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : Object.fromEntries(Object.keys(a).map((n) => [n, mix(a[n], b[n], k)])));

/* La place des colonnes, la même dans les deux scènes : noms, types, puis le temps. Le bord droit du temps laisse à chaque
   étape la place de ses mots, écrits après sa barre (`words` : une chaîne par étape). */
const padOf = (w) => (w < 330 ? 14 : w < 720 ? 18 : clamp(Math.round(w * 0.034), 24, 44));
function geom(run, w, words, pad = padOf(w), ox = 0) {
  const all = Object.values(RUNS).flatMap(STEPS_OF), nw = Math.max(...all.map((s) => textW(s.name))), tw = Math.max(...all.map((s) => textW(TXT.type[s.type])));
  const mob = w < 860, sp = STEPS_OF(run), typeX = ox + pad + nw + 24, x0 = mob ? ox + pad : typeX + tw + 30, full = ox + w - pad;
  let x1 = full;
  if (!mob) sp.forEach((s, i) => { const f = s.b / run.total; if (f > 0.02) x1 = Math.min(x1, x0 + (full - 14 - textW(words[i]) - x0) / f); });
  return { mob, pad: ox + pad, typeX, x0, x1, sp, X: (t) => x0 + (t / run.total) * (x1 - x0) };
}
// le dernier événement d'une étape se lit après sa durée ; un événement en cours d'étape, dans sa barre
const wordsOf = (id) => {
  const run = RUNS[id], sp = STEPS_OF(run), W = TXT.run[id].words, ev = sp.map(() => []);
  run.lines.forEach(([, tm], k) => ev[sp.findIndex((s) => tm >= s.a - 1e-6 && tm <= s.b + 1e-6)].push([tm, W[k]]));
  return sp.map((s, i) => { const last = ev[i][ev[i].length - 1]; return { after: last ? last[1] : '', inside: ev[i].length > 1 ? ev[i][0] : null }; });
};
const tailsOf = (id) => { const w = wordsOf(id); return STEPS_OF(RUNS[id]).map((s, i) => secs(s.d) + (w[i].after ? '  ' + w[i].after : '')); };
/* La place de chaque chose dans une cascade de `w` px de large et `H` px de haut : barres au pixel, mots posés un par un. Le
   panneau de lecture et le plan large du rejeu lisent la même table : la trace passe de l'un à l'autre sans bouger. */
function rowsOf(id, w, H) {
  const G = geom(RUNS[id], w, tailsOf(id)), words = wordsOf(id), n = G.sp.length, h = H / n, wide = G.mob && w >= 600;
  const stack = AIR.l > 0 && G.mob && !wide;   // texte espacé par le lecteur : le type et le mot passent sous le nom
  const bh = !G.mob ? 24 : wide ? 20 : Math.min(18, Math.floor(h) - 25), by = stack ? 46 : G.mob ? (wide ? 26 : 24) : Math.round((h - bh) / 2), ty = G.mob ? 2 : by + 2, right = w - G.pad;
  const rows = G.sp.map((s, i) => {
    const bx = Math.round(G.X(s.a)), bw = Math.max(4, Math.round(G.X(s.b)) - bx), W = words[i], tag = TXT.type[s.type], dur = secs(s.d);
    const nw = textW(s.name), kw = textW(tag), dw = textW(dur), ww = W.after ? textW(W.after) : 0;
    const r = { s, y: Math.round(i * h), h: Math.round((i + 1) * h) - Math.round(i * h), bx, bw, bh, by, ls: 0, name: [G.pad, ty], type: [G.typeX, ty], dur: [bx + bw + 14, ty], word: [bx + bw + 14 + dw + 18, ty], tag, durText: dur, after: W.after, inside: null };
    if (G.mob) {
      // au téléphone : nom, type, mot et durée sur la première ligne si elle les tient ; sinon le mot descend à côté de sa
      // barre ; sinon le type se tait (la barre porte sa couleur, le lecteur d'écran le dit) ; sinon la ligne se resserre
      const parts = ww ? 3 : 2, gap = (k = 0) => (right - G.pad - nw - kw - ww - dw + k * (s.name + tag + W.after + dur).length) / parts;
      const set = (g, k) => { r.ls = -k; r.dur[0] = right - dw + k * dur.length; r.type[0] = G.pad + nw - k * s.name.length + Math.min(12, g); r.word[0] = r.dur[0] - Math.min(14, g) - ww + k * W.after.length; };
      if (stack) { set(14, 0); r.type = [G.pad, 24]; r.word = G.pad + kw + 3 + ww <= right ? [Math.min(G.pad + kw + 12, right - ww), 24] : [bx - 10 - ww, 44]; }
      else if (gap() >= 9) set(gap(), 0);
      else if (ww && bx + bw + 8 + ww <= right) { set(14, 0); r.word = [bx + bw + 8, 22]; }
      else if (ww && bx - 10 - ww >= G.pad) { set(14, 0); r.word = [bx - 10 - ww, 22]; }
      else if (ww && right - G.pad - nw - ww - dw >= 28) { set(14, 0); r.mute = true; }
      else if (gap(0.9) >= 3) set(gap(0.9), 0.9);
      else { set(14, 0); r.type = bx + bw + 8 + kw <= right ? [bx + bw + 8, 22] : bx - 8 - kw >= G.pad ? [bx - 8 - kw, 22] : [G.pad + nw + 8, ty]; }
    }
    if (W.inside) { const m = Math.round(((W.inside[0] - s.a) / s.d) * bw); if (textW(W.inside[1]) + 20 <= bw - m) r.inside = [m, W.inside[1]]; else r.inside = [m, '']; }
    return r;
  });
  // l'attente avant une étape s'arrête avant le mot posé à gauche de sa barre
  rows.forEach((r, i) => { if (i && r.s.wait > 0.05) { const a = rows[i - 1].bx + rows[i - 1].bw, b = r.word[1] > by - 10 && r.word[0] < r.bx && r.after ? r.word[0] - 8 : r.bx; r.wait = [a, Math.max(0, b - a)]; } });
  const T = { G, h, bh, by, rows, stack };
  if (id === '8f2c') T.open = openOf(T, w, H);
  return T;
}
/* La cascade une fois le verdict rendu : les étapes se serrent en retrait, celles qui expliquent la panne restent franches, et
   la barre fautive, toujours longue de sa durée, s'ouvre dessous en une plaque large comme le panneau. `openOf` donne cette
   place, `rowsAt` tout instant entre les deux ; la lecture (HTML) et le rejeu (canevas) lisent la même. */
const FAULT = 5, FACE = 10, radOf = (h) => Math.min(4, h / 3);   // l'étape qui s'ouvre, l'arrondi de la plaque, celui d'une barre
function openOf(T, w, H) {
  const { G, h } = T, mob = G.mob, c = T.stack ? 54 : mob ? Math.max(28, Math.round(h * 0.64)) : h < 40 ? 20 : clamp(Math.round(h * 0.5), 24, 32), out = [];   // fenêtre basse : serré au plus, pour la plaque
  let y = 0;
  T.rows.forEach((q, i) => {
    const lit = LIT['8f2c'].includes(i), bh = mob ? (lit ? q.bh : 6) : i === FAULT ? 24 : lit ? 20 : 14, dy = mob ? (lit ? 1 : 2) : 0;
    const l = !lit ? c : mob ? q.by - dy + q.bh + 5 : c + (h < 40 ? 4 : 6), by = mob ? (lit ? q.by - dy : T.stack ? 45 : 21) : i === FAULT ? l - bh : Math.round((l - bh) / 2);
    out.push({ y, h: l, by, bh, ty: mob ? q.name[1] - dy : by + (bh - 20) / 2 }); y += l;
  });
  const f = out[FAULT], gap = mob ? 8 : 9, hp = H - y - (mob ? 0 : 2) + (mob ? 5 : 0) - gap;
  f.h = f.by + f.bh + hp + gap; out[FAULT + 1].y = f.y + f.h;
  const q = T.rows[FAULT], big = TXT.slab.before, inn = mob ? 14 : Math.round(hp * 0.2), k = textW(big, 100, 400, SANS) / 100, px = Math.min(hp * (mob ? 0.62 : 0.74), (w - 2 * G.pad - 2 * inn) / k);
  // x : la barre au départ, le panneau à l'arrivée ; px, in, base : la phrase, posée au milieu de la plaque par ses capitales
  return { rows: out, slab: { x0: q.bx, r0: q.bx + q.bw, x1: G.pad, r1: w - G.pad, h: hp, px, in: G.pad + inn, base: Math.round(hp / 2 + px * 0.343) } };
}
const rowsAt = (T, o) => {
  const rows = T.rows.map((q, i) => { const b = T.open && T.open.rows[i], a = { y: q.y, h: q.h, by: q.by, bh: q.bh, ty: q.name[1] }; return b && o > 0 ? mix(a, b, o) : a; }), S = T.open && T.open.slab;
  return { rows, slab: S && o > 0 ? { x: lerp(S.x0, S.x1, o), r: lerp(S.r0, S.r1, o), y: rows[FAULT].y + rows[FAULT].by + rows[FAULT].bh, h: S.h * o } : null };
};
/* La prise entre les deux démos. `P` : { s, trig, dist, y } en px de page, ou null quand elles restent deux sections
   empilées (pas la hauteur, mouvement réduit). `s` : le défilement où la section de lecture se fige, sa cascade à `y` px du
   haut de la vue ; `trig` : la distance où la scène prend la main ; `dist` : la distance que la scène reste figée. */
const LINK = { P: null, open: 0, from: 1, H: 0, wide: null, on: false, room: () => null };
/* les hauts du titre, de l'outil et de la cascade dans la page, comme si rien n'était figé */
const readTops = () => {
  const sec = $('#read'), tool = $('.tool'), h0 = sec.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(sec).paddingTop);
  const t0 = h0 + $('.sec-head').getBoundingClientRect().height + parseFloat(getComputedStyle(tool).marginTop);
  return { h0, t0, l0: t0 + $('.film-stage', tool).getBoundingClientRect().top - tool.getBoundingClientRect().top };
};
// la hauteur d'une ligne : ce que la vue laisse, entre 32 et 52 px (60 sur un très grand écran)
const rowsH = (rest) => clamp(Math.floor((innerHeight - rest) / 7), 32, innerHeight > 1200 ? 60 : 52);

/* Le moteur : lecture à l'arrivée, pause hors de l'écran, reprise ; « revoir » mêle l'état présent à celui du départ, puis
   relance ; `jump` change de contenu en 350 ms et montre tout de suite son état final. */
// `rest(t)` : l'instant composé où la pause se pose (jamais au milieu d'une plongée) ; `share` : la part visible qui lance le film
// `back` : le retour au départ, { ms(a), at(a, ms) }, un état composé à chaque instant ; `gate` : la scène a le droit de partir
// au téléphone, la part de la cascade qui lance la lecture : au plus 20 %, au moins ce que la vue laisse quand le titre est en haut
const PHONE_TOP = 68;
const phoneShare = () => { const { h0, l0 } = readTops(); return clamp(Math.floor((20 * (innerHeight - (l0 - h0 + PHONE_TOP) - 4)) / $('.tool .film-stage').offsetHeight), 0, 4) / 20; };
function demoEngine(fig, { duration, state, paint, layout, stage, rewind = 420, share, rest = (t) => t, onPlay, away, back, gate = () => true }) {
  const btn = $('.ctl', fig);
  const st = { t: 0, playing: false, ended: false, started: false, autoPaused: false, stop: null };
  const tFrozen = Q.has('ft') ? Number(Q.get('ft')) : null;
  let lastW = 0;
  // `live` : le dernier état peint ; un clic au milieu d'un retour repart de ce que l'on voit, pas de l'instant du film
  let live = null, undoing = false, held = false;
  const show = (s) => { live = s; paint(s); }, draw = () => show(state(st.t));
  const label = () => {
    fig.classList.toggle('is-idle', st.ended);
    if (!btn) return;
    btn.querySelector('use').setAttribute('href', '#' + (st.ended ? 'i-replay' : st.playing ? 'i-pause' : 'i-play'));
    btn.setAttribute('aria-label', st.ended ? TXT.demo.again : st.playing ? TXT.demo.pause : TXT.demo.play);
  };
  const halt = () => { st.playing = false; undoing = held = false; if (st.stop) { st.stop(); st.stop = null; } };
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
    const a = live || state(st.t); if (onPlay) onPlay();
    st.playing = true; st.ended = false; label();
    if (back) { undo(a, 1, () => { if (!held) play(0); else { halt(); label(); } }); return; }
    const b = state(0), t0 = NOW();
    st.stop = onFrame((now) => { const k = clamp((now - t0) / rewind); show(mix(a, b, PUSH(k))); if (k >= 1) play(0); }, true);
  }
  function undo(a, rate, then) {
    const t0 = NOW(), ms = back.ms(a); undoing = true;
    st.stop = onFrame((now) => { const e = (now - t0) * rate; if (e < ms) { show(back.at(a, e)); return; } const h = held; halt(); held = h; st.t = 0; draw(); then(); }, true);
  }
  // la scène se retire : retour au départ, puis `then`
  function leave(rate, then) {
    if (!st.started) { then(); return; }
    halt(); const a = live || state(st.t); if (onPlay) onPlay(true);
    st.started = st.ended = st.autoPaused = false; label();
    undo(a, rate, then);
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
    const a = live || state(st.t); halt(); st.started = true; st.autoPaused = false; change();
    if (reduced()) { end(); return; }
    st.t = duration();
    const b = state(st.t), t0 = NOW();
    st.stop = onFrame((now) => { const k = clamp((now - t0) / ms); show(mix(a, b, PUSH(k))); if (k >= 1) end(); }, true);
  }
  // la pause tombe sur une image composée : au milieu de la plongée, elle la termine en 450 ms
  function hold() {
    // pendant le retour, la pause attend le départ du film et l'y arrête
    if (undoing) { held = !held; st.playing = !held; label(); return; }
    const a = live || state(st.t), to = rest(st.t); halt(); label();
    if (to === st.t) { draw(); return; }
    st.t = to; const b = state(to), t0 = NOW();
    st.stop = onFrame((now) => { const k = clamp((now - t0) / 450); show(mix(a, b, OUT(k))); if (k >= 1) { halt(); draw(); } }, true);
  }
  if (btn) btn.addEventListener('click', () => {
    st.autoPaused = false;
    if (st.ended) { if (reduced()) end(); else again(); } else if (st.playing || undoing) hold(); else play();
  });
  const relayout = () => { layout(stage.clientWidth); draw(); };
  new ResizeObserver(() => { const w = stage.clientWidth; if (w === lastW) return; lastW = w; relayout(); }).observe(stage);
  addEventListener('resize', relayout);
  if (document.fonts) document.fonts.ready.then(relayout);
  new IntersectionObserver((es) => {
    const e = es[es.length - 1];
    if (tFrozen !== null || reduced() || !gate()) return;
    // le film part dès que sa part de la scène est à l'écran
    const s = share(), need = Math.min(s, (innerHeight * s) / Math.max(1, e.boundingClientRect.height));
    if (e.intersectionRatio >= need) {
      if (!st.started) play(0); else if (st.autoPaused && !st.ended) { st.autoPaused = false; play(); }
    } else if (e.intersectionRatio < 0.1 && st.playing) { st.autoPaused = true; halt(); label(); if (away) away(); draw(); }
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(stage);
  lastW = stage.clientWidth; layout(lastW);
  if (reduced()) { if (btn) btn.hidden = true; end(); } else draw();
  if (tFrozen !== null) setTimeout(() => { st.t = Math.min(tFrozen, duration()); st.started = true; st.ended = st.t >= duration(); relayout(); label(); }, 0);
  return { draw, play, again, leave, jump, settle, end, relayout, st, frozen: tFrozen !== null };
}

/* ---- La lecture. On choisit une exécution ; une grande phrase dit d'abord le fait, puis sa cause ; la cascade est la preuve.
   Le film (4 s) : les barres s'allument, le mot de chaque événement avec elles ; vers 2,4 s la cause a remplacé le fait et ce
   qui ne l'explique pas passe en retrait ; l'action suit. Chaque étape se survole, se touche et se parcourt au clavier : son
   détail s'écrit toujours à la même place, sur la dernière ligne de l'outil. */
const LIT = { '8f2c': [3, 5], c05e: [1, 2, 3, 4], '31a7': null };   // les étapes qui expliquent la phrase
const FADE = 0.3;   // le retrait des mots d'une étape serrée
const PICK = { '8f2c': 5, c05e: 4, '31a7': 2 };                     // l'étape ouverte à la fin du film
function readFilm() {
  const fig = $('.tool'), stage = $('.film-stage', fig);
  const big = $('.v-big', fig), fix = $('.v-fix', fig), answer = $('.answer', fig);
  const mk = (cls, parent, tag = 'span', html = '') => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; parent.appendChild(e); return e; };
  // l'en-tête du tableau : l'état, la durée et le coût des trois exécutions
  $$('.runs label', fig).forEach((l) => { const id = $('input', l).value, R = RUNS[id]; $('.r-facts', l).innerHTML = `<span class="r-state${id === '8f2c' ? ' is-f' : ''}">${TXT.run[id].state}</span><span>${secs(R.total)}</span><span class="r-cost">${money(costOf(R))}</span>`; });
  // au téléphone, l'état et le coût de l'exécution ouverte passent au-dessus du verdict
  const facts = document.createElement('p'); facts.className = 'v-facts'; facts.setAttribute('aria-hidden', 'true'); big.before(facts);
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
  const refresh = () => { show(); if (!eng) return; if (eng.st.playing) put(plate, '--op', '1.000'); else eng.draw(); };
  const pick = (i) => { plate.setAttribute('aria-live', 'polite'); sel = clamp(i, 0, rows.length - 1); over = -1; userOpen = true; refresh(); };
  const build = () => {
    const W = TXT.run[run], words = wordsOf(run), R = RUNS[run];
    list.textContent = ''; sel = PICK[run]; over = -1; userOpen = false; plate._k = '';
    rows = STEPS_OF(R).map((s, i) => {
      const el = mk('st', list, 'div'); el.id = 'step-' + i; el.setAttribute('role', 'option');
      const r = { s, el, name: mk('st-name', el, 'span', s.name), type: mk('st-type k-' + s.type, el, 'span', TXT.type[s.type]) };
      r.wait = s.wait > 0.05 ? mk('st-wait', el, 'i') : null;
      r.bar = mk('st-bar tb-' + s.type, el, 'i');
      r.fill = mk('st-fill', mk('st-clip', r.bar, 'i'), 'i');
      r.mark = words[i].inside ? mk('st-mark', r.bar, 'i') : null;
      r.inside = words[i].inside ? mk('st-in', r.bar, 'b', words[i].inside[1]) : null;
      r.dur = mk('st-dur', el, 'span', secs(s.d));
      r.word = words[i].after ? mk('st-word', el, 'span', words[i].after) : null;
      if (run === '8f2c' && i === FAULT) { r.slab = mk('st-slab', el, 'span'); r.slab.setAttribute('aria-hidden', 'true'); r.big = mk('', mk('', r.slab, 'i'), 'b', TXT.slab.before); }
      return r;
    });
    facts.innerHTML = `<span${run === '8f2c' ? ' class="is-f"' : ''}>${W.state}</span><span>${TXT.cost} ${money(costOf(R))}</span>`;
    big.innerHTML = `<span class="v-fact">${W.fact}</span><span class="v-cause">${W.verdict}</span>`;
    fix.innerHTML = `<span>${W.fix}</span>` + (W.go ? ` <a class="go" href="#replay">${W.go}</a>` : '');
    answer.innerHTML = W.answer.join(' ');
    show();
  };
  // la phrase et l'action gardent la hauteur de l'exécution la plus longue, mesurée : la cascade ne bouge pas quand on en
  // change, et rien n'est réservé pour une ligne qui n'existe pas
  const gauge = (w) => {
    const key = w + '|' + AIR.l + '|' + (document.fonts ? document.fonts.status : ''); if (key === gauged) return; gauged = key;
    const box = mk('v-gauge', big.parentElement, 'div', Object.values(TXT.run).map((W) => `<p class="v-big"><span>${W.fact}</span><span>${W.verdict}</span></p><p class="v-fix"><span>${W.fix}</span>${W.go ? ` <a>${W.go}</a>` : ''}</p>`).join(''));
    box.setAttribute('aria-hidden', 'true');
    const tall = (s) => Math.max(...$$(s, box).map((e) => e.offsetHeight)), px = parseFloat(getComputedStyle(big).fontSize);
    const said = Math.round(tall('.v-big') / (px * 1.04)), act = tall('.v-fix'); box.remove();
    big.style.setProperty('--lines', String(said)); fix.style.minHeight = act + 'px';
  };
  // l'espacement se règle à tout moment (extension, feuille de style du lecteur) : un témoin invisible le mesure
  const probe = mk('v-gauge', fig, 'i', 'm m'); probe.setAttribute('aria-hidden', 'true'); Object.assign(probe.style, { right: 'auto', letterSpacing: '0', wordSpacing: '0' });
  const airy = () => {
    const c = getComputedStyle(probe), em = parseFloat(c.fontSize), l = (parseFloat(c.letterSpacing) || 0) / em; if (l === AIR.l) return false;
    AIR.l = l; AIR.w = (parseFloat(c.wordSpacing) || 0) / em; document.documentElement.classList.toggle('is-air', l > 0); return true;
  };
  const layout = (w) => {
    airy();
    const G = geom(RUNS[run], w, tailsOf(run));
    fig.classList.toggle('is-mob', G.mob); fig.style.setProperty('--pad', G.pad + 'px'); fig.style.setProperty('--mono', MP() + 'px');
    // le détail : une ligne sous la cascade, ses valeurs à l'aplomb du temps, sinon à celui des types, sur deux lignes si
    // la largeur manque ; au téléphone, une valeur par ligne
    const wide = (g) => Math.max(...Object.values(TXT.run).flatMap((r) => r.steps.map((s) => s.reduce((a, [k, v]) => a + textW(k) + 12 + textW(v) + g, -g))));
    const at = [G.x0, G.typeX].find((x) => x + wide(44) <= w - G.pad), one = !G.mob && !!at;
    fig.classList.toggle('is-under', G.mob); fig.classList.toggle('is-wrap', !G.mob && !at); fig.style.setProperty('--dx', (at || G.typeX) + 'px');
    const room = w - 2 * G.pad, lines = (s, max) => { let n = 1, l = ''; for (const m of s.split(' ')) { const u = l ? l + ' ' + m : m; if (l && textW(u) > max) { n++; l = m; } else l = u; } return n; },
      tall = (s) => s.reduce((a, [k, v]) => a + Math.max(lines(k, room * 0.62), lines(v, room - 16 - Math.min(textW(k), room * 0.62))), 1);
    const turns = (s) => { let n = 1, x = 0; for (const [k, v] of s) { const m = textW(k) + 12 + textW(v); if (x && x + m > w - G.pad - G.typeX) { n++; x = 0; } x += m + 44; } return n; };
    const strip = one ? 55 : !G.mob ? 33 + 22 * Math.max(...Object.values(TXT.run).flatMap((r) => r.steps.map(turns))) : 33 + Math.max(...Object.values(TXT.run).flatMap((r) => r.steps.map(tall))) * 24 - 2;
    plate.style.minHeight = strip + 'px';
    gauge(w);
    // tout l'outil tient dans la vue, sous son titre : la cascade prend la hauteur qui reste
    const tops = readTops(), above = tops.l0 - tops.h0, space = LINK.room();
    const H = 7 * (G.mob ? (w >= 600 ? 54 : AIR.l > 0 ? 69 : space && space.ok ? clamp(Math.floor((space.low - space.T - 10) / 7), 42, 47) : 47) : rowsH(88 + above + 14 + strip + 36));   // six étapes remplissent la même hauteur que sept
    list.style.height = H + 'px'; stage.style.paddingTop = H + 14 + 'px';
    LINK.H = H; LINK.strip = strip; LINK.wide = { ...rowsOf('8f2c', w, H), w };
    T = rowsOf(run, w, H); const at0 = (e, [x]) => { e.style.left = x.toFixed(1) + 'px'; };
    // la lumière prend toute la ligne ; au téléphone, seulement celle de la barre, sous le nom
    { const q = T.rows[PICK[run]], h = Math.round((PICK[run] + 1) * T.h) - q.y, y = G.mob ? q.by - 3 : 0; Object.assign(PASS, { y, h: G.mob ? q.bh + 6 : h, mob: G.mob, x0: G.x0, x1: q.bx, x2: q.bx + q.bw });
      PASS.lb = H + 14 + strip - y; fig.style.setProperty('--lh', PASS.h + 'px'); fig.style.setProperty('--l0', PASS.x0 + 'px'); fig.style.setProperty('--l1', PASS.x1 + 'px'); fig.style.setProperty('--l2', PASS.x2 + 'px'); }
    T.rows.forEach((q, i) => {
      const r = rows[i];
      r.el.style.letterSpacing = q.ls ? q.ls + 'px' : '';
      Object.assign(r.bar.style, { left: q.bx + 'px', width: q.bw + 'px' });
      at0(r.name, q.name); at0(r.type, q.type); at0(r.dur, q.dur); if (r.word) at0(r.word, q.word); r.type.classList.toggle('is-mute', !!q.mute);
      if (r.wait) Object.assign(r.wait.style, { left: q.wait[0] + 'px', width: q.wait[1] + 'px', top: q.by + q.bh / 2 - 1 + 'px' });
      if (r.mark) { r.mark.style.left = q.inside[0] + 'px'; r.inside.hidden = !q.inside[1]; r.inside.style.left = q.inside[0] + 10 + 'px'; }
      if (r.big) {
        // la phrase de la plaque, sa ligne de base au pixel : le canevas du rejeu la reprend au même endroit
        const S = T.open.slab, c = document.createElement('canvas').getContext('2d'); c.font = `400 ${S.px}px ${SANS}`;
        const m = c.measureText('H'), up = Math.round(m.fontBoundingBoxAscent), dn = Math.round(m.fontBoundingBoxDescent);
        Object.assign(r.big.style, { fontSize: S.px + 'px', lineHeight: up + dn + 'px', top: S.base - up + 'px' });
      }
    });
    set(0);
    LINK.place();
  };
  // pose les étapes pour une ouverture `o` : hauteurs, barres, mots, plaque
  let T = null, shown = -1;
  const set = (o) => {
    shown = o; const A = rowsAt(T, o), P = A.slab, px = (v) => +v.toFixed(2) + 'px';
    A.rows.forEach((a, i) => {
      const r = rows[i], q = T.rows[i], ty0 = q.name[1], y = (e) => (e[1] === ty0 ? a.ty : a.by + e[1] - q.by);
      put(r.el, 'top', px(a.y)); put(r.el, 'height', px(a.h)); put(r.bar, 'top', px(a.by)); put(r.bar, 'height', px(a.bh)); put(r.bar, '--rt', px(radOf(a.bh)));
      for (const [e, at] of [[r.name, q.name], [r.type, q.type], [r.dur, q.dur], [r.word, q.word]]) if (e) put(e, 'top', px(y(at)));
      if (r.inside) put(r.inside, 'top', px((a.bh - 20) / 2));
      // le filet qui descend d'une étape à la suivante (de la plaque, pour celle qui la suit)
      if (i && !r.wait && !T.G.mob) { const u = A.rows[i - 1]; put(r.bar, '--drop', px(a.y + a.by - (P && i === FAULT + 1 ? P.y + P.h : u.y + u.by + u.bh))); } else put(r.bar, '--drop', '0px');
      if (r.slab) {
        r.slab.hidden = !P; put(r.bar, '--rb', P ? '0px' : ''); put(r.el, '--band', (1 - Math.min(1, o * 4)).toFixed(2)); if (!P) return;
        put(r.slab, 'left', px(P.x)); put(r.slab, 'width', px(P.r - P.x)); put(r.slab, 'top', px(a.by + a.bh)); put(r.slab, 'height', px(P.h));
        put(r.slab, '--r', px(Math.min(FACE, P.h / 2))); put(r.slab, '--t0', px(q.bx - P.x)); put(r.slab, '--t1', px(q.bx + q.bw - P.x)); put(r.big, 'left', px(T.open.slab.in - T.open.slab.x1));
      }
    });
  };
  /* Le film a deux temps. Les barres et la phrase jouent dès l'arrivée ; la lumière et l'ouverture de la barre fautive attendent
     que sa plaque soit à l'écran (`lag` : le temps passé à l'attendre). Au téléphone, le titre reste ainsi en haut de la vue quand on arrive
     par un lien, et rien ne s'ouvre sous le bas de l'écran. */
  const TURN = 1.75; let lag = 0;
  const seen = () => { const a = run === '8f2c' && T.open.rows[FAULT]; return !a || list.getBoundingClientRect().top + a.y + a.h * 0.7 < innerHeight; };
  const length = () => { if (eng && eng.st.playing) { if (eng.st.t < TURN) lag = 0; else if (eng.st.t - lag < TURN + 0.1 && !seen()) lag = eng.st.t - TURN; } return 4.1 + lag; };
  const state = (t) => {
    const lit = LIT[run], T0 = 0.35, u = t > TURN ? Math.max(TURN, t - lag) : t, step = 1.7 / rows.length, back = lit ? seg(t, 2.1, 2.7, OUT) : 0;
    return {
      open: run === '8f2c' ? seg(u, 2.7, 3.6, PUSH) : 0, big: seg(u, 3.32, 3.65, OUT),
      rows: rows.map((r, i) => { const a = T0 + i * step; return { p: seg(t, a, a + 0.5, DRAW), o: 1 - 0.62 * back * (lit && !lit.includes(i) ? 1 : 0), k: 1 - FADE * (run === '8f2c' && !lit.includes(i) ? seg(u, 2.7, 3.4, OUT) : 0), w: run === '8f2c' && i === PICK[run] ? (PASS.mob ? seg(u, 2.95, 3.25, OUT) : seg(u, 2.4, 2.75, OUT)) : seg(t, a + 0.3, a + 0.65, OUT) }; }),
      // la lumière touche la barre au moment où la phrase dit « une seconde fois », et le mot de la panne s'écrit derrière elle (au téléphone, une fois le fil retiré : ils
      // partagent la même ligne)
      ray: run === '8f2c' ? [seg(u, 1.75, 2.6, bez(0.4, 0, 0.3, 1)), seg(u, 2.4, 3, bez(0.5, 0, 0.3, 1))] : [0, 0],
      cause: seg(t, 1.95, 2.7, DRAW), fix: seg(t, 2.75, 3.2, OUT), plate: seg(u, 3.4, 3.8, OUT),
    };
  };
  const paint = (S) => {
    if (S.open !== shown) set(S.open);
    LINK.open = run === '8f2c' ? S.open : 1;
    S.rows.forEach((q, i) => {
      const r = rows[i]; if (!r) return;
      put(r.el, '--dim', q.k.toFixed(3)); if (r.big) put(r.big, 'opacity', S.big.toFixed(3));
      put(r.fill, 'transform', `scaleX(${q.p.toFixed(4)})`); put(r.bar, '--o', q.o.toFixed(3));
      if (r.word) put(r.word, 'opacity', q.w.toFixed(3));
      if (r.mark) { put(r.mark, 'opacity', q.w.toFixed(3)); put(r.inside, 'opacity', q.w.toFixed(3)); }
    });
    put(big, '--k', S.cause.toFixed(4)); big.classList.toggle('is-fact', S.cause <= 0); big.classList.toggle('is-cause', S.cause >= 1);
    put(fix, 'opacity', S.fix.toFixed(3)); put(fix, 'visibility', S.fix > 0.01 ? 'visible' : 'hidden');
    [PASS.a, PASS.b] = S.ray; PASS.el = rows[PICK[run]].el;
    fig.classList.toggle('is-lit', passing()); if (passing()) { PASS.top = parseFloat(rows[PICK[run]].el._top); put(fig, '--lb', (PASS.lb - PASS.top).toFixed(2) + 'px'); } if (passing()) put(fig, '--lo', (1 - Math.min(1, PASS.a * 5, (1 - PASS.b) * 5)).toFixed(2));
    const k = userOpen || over >= 0 ? 1 : S.plate;
    put(plate, '--op', k.toFixed(3));
    // le détail change une fois la plaque éteinte
    if (back && k < 0.02) { back = false; show(); }
    list.classList.toggle('is-open', k > 0.5);
  };
  build();
  // revoir la démo : elle finit sur son étape à elle, même si une autre avait été choisie
  eng = demoEngine(fig, { duration: length, share: () => (innerWidth <= 700 ? Math.max(0.001, phoneShare() - 0.005) : 0.6), state, paint, layout, stage, onPlay: () => { sel = PICK[run]; over = -1; userOpen = false; back = true; } });
  new ResizeObserver(() => { if (airy()) requestAnimationFrame(eng.relayout); }).observe(probe);
  PASS.still = () => { if (eng.frozen) eng.draw(); }; PASS.gone = () => eng.st.autoPaused;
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
    e.preventDefault();
  });
  const setRun = (id) => { run = id; build(); layout(stage.clientWidth); };
  // la scène du rejeu peut-elle reprendre cette cascade telle quelle ? (la bonne exécution, son film fini, son étape ouverte)
  LINK.same = () => run === '8f2c' && eng.st.ended && sel === PICK[run] && over < 0;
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
  const fig = $('.scene'), head = $('.scene-head', fig), dock = $('.dock', fig), stage = $('.film-stage', fig), sides = $$('input[name="side"]', fig);
  const [one, two] = $$('.tally p', fig).map((p) => ({ n: $('.n', p), t: $('.t', p) }));
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
  const g = cv.getContext('2d');
  const R = RUNS['8f2c'], words = wordsOf('8f2c'), W8 = TXT.run['8f2c'], F = 36.3, MARK = 36.4;
  // tel : le plan serré du téléphone, commandes en bas. Sur tablette le plan large s'empile (G.mob), le plan serré est celui du bureau
  let tel = false, G = null, W = 0, H = 0, d = 1, L = null, beam = null, prev = { cam: 0, at: 0 };
  const sans = (px, w = 300) => { g.font = `${w} ${px}px ${NARROW}`; g.fontStretch = 'condensed'; g.letterSpacing = (-0.012 * px).toFixed(2) + 'px'; };
  const mono = (w = 400) => { g.font = `${w} ${MP()}px ${MONO}`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; };
  const layout = (w) => {
    // texte espacé par le lecteur : le titre prend plus de lignes, la scène s'allonge d'autant
    fig.style.minHeight = AIR.l > 0 ? Math.ceil(head.getBoundingClientRect().bottom - fig.getBoundingClientRect().top + LINK.H + 110) + 'px' : '';
    W = w; H = stage.clientHeight; d = Math.min(DPR(), W > 1600 ? 1.5 : 2);
    const sr = stage.getBoundingClientRect(), hr = $('.scene-in', fig).getBoundingClientRect(), x0 = hr.left - sr.left, cw = hr.width;
    // le plan large est la cascade du panneau, à sa place : même table, même hauteur de page
    const O = LINK.wide, tr = $('.tool').getBoundingClientRect(), ox = tr.left - sr.left;
    G = geom(R, tr.width, tailsOf('8f2c'), undefined, ox); tel = W <= 700; const tall = !tel && W < 1100 && H > W * 1.1; fig.classList.toggle('is-mob', G.mob);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    // T : sous le titre et sa phrase ; tout se cale entre T et le bas de la fenêtre
    const T = head.getBoundingClientRect().bottom - sr.top, dy = dock.getBoundingClientRect().top - sr.top, low = dy > T ? dy : H;   // au téléphone, les commandes sont sous la scène
    const thin = tel ? 28 : 34, gap = tel ? 14 : 18, foot = tel ? 0 : clamp(H * 0.055, 34, 64);
    // le plan serré : la fin du délai, la décision, la plaque sur le bord droit de la colonne, la réponse qui sort par la droite
    const sw = tel ? Math.min(W - 2 * x0 - 24, 420) : tall ? cw * 0.74 : Math.min(Math.max(W * 0.344, 340), cw * 0.536), s1 = sw / 1.2, sx = tel ? x0 : x0 + cw - sw;
    const bot0 = H - foot - thin - gap, high = tel ? Math.round(Math.max(154, sw * (low - T < 380 ? 0.48 : 0.545))) : Math.min(Math.round(sw * 0.667), bot0 - T - 2 * (thin + gap) - 40), topT = T + 2 * (thin + gap) + Math.max(40, (H - T - high - 480) * 0.4);
    const top = tel ? T + 24 + thin + gap : tall ? topT : bot0 - high, bot = top + high, B = top - gap - thin / 2, A = tel ? -60 : B - thin - gap, Z = bot + gap + thin / 2;
    const s0 = (G.x1 - G.x0) / R.total;
    // y0 : la cascade telle qu'on la reçoit ; `down` : la place à faire au titre quand la vue est basse
    const y0 = LINK.P ? LINK.P.y : Math.round(T + (low - T - LINK.H) / 2), down = LINK.P ? Math.max(0, Math.min(T + 10, low - LINK.H) - y0) : 0;
    L = { T, low, O, y0, down, ox, s0, s1, sw, sx, top, bot, B, A, thin,
      rows: O.rows.map((q, i) => ({ s: q.s, q, y1: [A - 200, A - 130, A - 65, A, B, (top + bot) / 2, Z][i], h1: i === 5 ? high : thin, lit: i === 3 || i === 5 })) };
    // la taille du grand mot : la plus longue des deux phrases tient dans la plaque
    sans(100, 400);
    const m = Math.max(g.measureText(TXT.slab.before).width, g.measureText(TXT.slab.after).width) / 100;
    L.in = tel ? 16 : Math.round(sw * 0.042);
    L.px = Math.min(sw * 0.146, (sw - 2 * L.in) / m);
    mono();
    // les mots sous la phrase : une ligne si elle tient, sinon la coupe choisie, sinon (320 px) au mot
    const fits = (s) => g.measureText(s).width <= sw - 2 * L.in;
    L.keys = [TXT.slab.beforeKey, TXT.slab.afterKey].map((k) => (fits(k.join(' ')) ? [k.join(' ')]
      : k.flatMap((s) => s.split(' ').reduce((o, w) => { const a = o[o.length - 1]; if (a !== undefined && fits(a + ' ' + w)) o[o.length - 1] = a + ' ' + w; else o.push(w); return o; }, []))));
    // le trait se gare au milieu de la marge de droite : la plaque entière est à sa gauche
    L.park = tel ? (sx + sw + W) / 2 : x0 + cw + (W - x0 - cw) / 2; L.from = -30;
    const cap = tel ? clamp(low - bot - 48, 60, 150) : tall ? clamp(H - bot - 150, 120, 270) : high * 0.727, num = cap / 0.6871;
    fig.style.setProperty('--num', num.toFixed(1) + 'px'); fig.style.setProperty('--num-x', x0 + 'px');
    fig.style.setProperty('--num-b', (H - (tel || tall ? (bot + low + cap) / 2 : bot)).toFixed(1) + 'px');
    beam = glowOf();
  };
  /* Le trait : la seule lumière de l'écran. Un coeur blanc, ses deux franges, et un halo qui tombe comme une vraie lumière (en
     1/d²), bleu en arrière, ambre en avant ; en haut et en bas, il s'éteint avant le bord ; au
     téléphone, entre la phrase et les commandes : il ne passe sur aucun mot. Peint une fois, posé à chaque image. */
  const glowOf = () => {
    const R0 = Math.round(tel ? 90 : clamp(W * 0.14, 130, 300)), c = document.createElement('canvas'), q = c.getContext('2d'), end = tel ? 44 : 120, y0 = tel ? L.T + 10 : 0, y1 = tel ? L.low - 8 : H;
    c.width = 2 * R0 * d; c.height = Math.round(H * d); q.setTransform(d, 0, 0, d, 0, 0);
    const h = q.createLinearGradient(0, 0, 2 * R0, 0);
    for (let k = -24; k <= 24; k++) { const u = k / 24, e = Math.abs(u), f = (1 / (1 + (e * 11) ** 2) - 1 / 122) * (1 - e) * 0.16; h.addColorStop((u + 1) / 2, `rgb(${u < 0 ? '124 150 255' : '255 166 84'} / ${Math.max(0, f).toFixed(4)})`); }
    q.fillStyle = h; q.fillRect(0, 0, 2 * R0, H);
    q.fillStyle = 'rgb(124 150 255 / 0.85)'; q.fillRect(R0 - 2, 0, 1, H); q.fillStyle = 'rgb(255 166 84 / 0.85)'; q.fillRect(R0 + 1, 0, 1, H);
    q.fillStyle = '#f6f6f2'; q.fillRect(R0 - 1, 0, 2, H);
    q.globalCompositeOperation = 'destination-in';
    const v = q.createLinearGradient(0, y0, 0, y1), S = (x) => x * x * (3 - 2 * x);
    for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.min(0.5, end / Math.max(1, y1 - y0)); v.addColorStop(a, `rgb(0 0 0 / ${S(k / 8).toFixed(3)})`); v.addColorStop(1 - a, `rgb(0 0 0 / ${S(k / 8).toFixed(3)})`); }
    q.fillStyle = v; q.fillRect(0, 0, 2 * R0, H);
    return { c, R0 };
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
  let side = 0, dn = 0, settled = false;   // settled : revoir garde la place du titre
  const sayside = (k) => { if (k === side) return; side = k; sides[k].checked = true; const s = $('.seg', fig); if (s._go) s._go(); };
  const state = (t) => {
    const tm = tMark();
    // arrivé avant la fin de la lecture, le rejeu finit d'abord d'ouvrir la plaque, de là où elle en était
    return { open: lerp(LINK.from, 1, seg(t, 0, 0.75, PUSH)), big: LINK.from < 1 ? seg(t, 0.52, 0.8, OUT) : 1, txt: 1 - seg(t, 0.8, 1.1, OUT), cam: seg(t, 0.98, 2.28, PUSH), down: settled ? 1 : seg(t, 0, 0.7, PUSH), lab: seg(t, 1.86, 2.3, OUT), num: seg(t, 1.8, 2.5, OUT),
      line: user.on ? user.l : seg(t, T_L[0], T_L[1], SW) - (tug(t) * (tel ? 34 : 72)) / (L.park - L.from), roll: user.on ? user.r : seg(t, tm - 0.06, tm + 0.6, PUSH) };
  };
  /* Revenir au départ, chaque image composée : le trait repasse et rend l'exécution (le 1 redevient 2), les mots du plan
     serré sortent, la caméra recule, les mots du plan large reviennent une fois qu'elle est posée. */
  const back = {
    ms: (a) => (a.line > 0.01 ? 1620 : a.cam > 0 ? 1220 : 260),
    at: (a, ms) => {
      const sweep = a.line > 0.01, e = sweep ? ms : ms + 400, line = a.line * (1 - seg(e, 0, 430, SW)), gone = 1 - seg(e, 400, 520), end = seg(e, 1440, 1620, OUT);
      if (a.cam <= 0) return { ...a, line: 0, txt: Math.max(a.txt, seg(ms, 0, 260, OUT)), down: settled ? 1 : a.down * (1 - seg(ms, 0, 260, OUT)) };
      return { open: 1, big: 1, txt: Math.max(a.txt * (1 - seg(e, 400, 460)), end), cam: a.cam * (1 - seg(e, 460, 1500, PUSH)), down: settled ? 1 : a.down * (1 - seg(e, 700, 1500, PUSH)), lab: a.lab * gone, num: a.num * gone, line, roll: a.roll * (1 - seg(e, 140, 430, PUSH)) };
    },
  };
  const cam = (p) => {
    const s = L.s0 * Math.pow(L.s1 / L.s0, p), xf = lerp(G.X(F), L.sx + (F - 35.7) * L.s1, p);
    return { X: (t) => xf + (t - F) * s, Y: (r) => lerp(r.y0 + L.down * dn, r.y1, p), Hh: (r) => r.h0 * Math.pow(r.h1 / r.h0, p), rad: (r) => lerp(radOf(r.h0), G.mob ? 8 : 10, p) };
  };
  // la cascade telle que la lecture la laisse (rowsAt), dans le repère de la scène
  const pose = (o) => {
    const A = rowsAt(L.O, o), P = A.slab;
    L.rows.forEach((r, i) => { const a = r.a = A.rows[i]; r.h0 = a.bh; r.y0 = L.y0 + a.y + a.by + a.bh / 2; });
    L.slab = P && { x: L.ox + P.x, y: L.y0 + P.y, w: P.r - P.x, h: P.h };
  };
  // la plaque : du panneau à sa place dans le plan serré, d'un seul mouvement avec la caméra
  const slabAt = (p) => {
    if (!L.slab) return null;
    const a = L.slab, r = L.rows[FAULT], h = r.h1, y = r.y1 - h / 2;
    return { x: lerp(a.x, L.sx, p), y: lerp(a.y + L.down * dn, y, p), w: lerp(a.w, L.sw, p), h: lerp(a.h, h, p), r: Math.min(FACE, a.h / 2) };
  };
  // le bloc fautif, d'un seul tenant : la barre à sa durée, la plaque dessous, leurs deux congés
  const block = (b, z, p) => {
    g.beginPath(); g.roundRect(b.x, b.y, b.w, z ? Math.max(1, Math.min(b.h, z.y + z.h - z.r - b.y)) : b.h, z ? [b.r, b.r, 0, 0] : b.r); if (!z) return;
    g.roundRect(z.x, z.y, z.w, z.h, z.r);
    const c = 7 * (1 - p * 8); if (c > 0.5) for (const [x, k] of [[b.x, -1], [b.x + b.w, 1]]) { g.moveTo(x, z.y - c); g.arc(x + k * c, z.y - c, c, k < 0 ? 0 : Math.PI, Math.PI / 2, k > 0); g.lineTo(x, z.y); g.closePath(); }
  };
  // sa phrase : à sa place dans la lecture, puis dans le plan serré
  const headline = (z, p, a) => {
    const S = L.O.open.slab, px = lerp(S.px, L.px, p), end = L.rows[FAULT].y1 + L.rows[FAULT].h1 / 2 - (tel ? 18 : L.in) - L.keys[0].length * (MP() + 6) - L.px * 0.2;
    g.save(); g.beginPath(); g.rect(z.x, z.y, z.w, z.h); g.clip(); sans(px, 400);
    say(TXT.slab.before, lerp(L.slab.x + S.in - S.x1, L.sx + L.in - 0.035 * L.px, p), lerp(L.slab.y + L.down * dn + S.base, end, p), INK, a); g.restore(); mono();
  };
  const box = (r, p, snap) => {
    const c = cam(p); let x = c.X(r.s.a), w = Math.max(4, c.X(r.s.b) - x), h = c.Hh(r), y = c.Y(r) - h / 2;
    // hors du cadre, la barre s'arrête un peu plus loin : inutile de peindre 12 000 px
    if (x < -60) { w += x + 60; x = -60; } if (x + w > W + 60) w = W + 60 - x;
    if (snap) { const a = Math.round(x * d) / d, b = Math.round((x + w) * d) / d; x = a; w = b - a; y = Math.round(y * d) / d; h = Math.round(h * d) / d; }
    return w > 0 ? { x, y, w, h, r: Math.min(c.rad(r), h / 2, w / 2) } : null;
  };
  const rgb = (c, a = 1) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${a})`;
  const plate = (b, c, a = 1, base = true, sheen = 1) => {
    g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, b.r); if (base) { g.fillStyle = rgb(c, a); g.fill(); }
    const l = g.createLinearGradient(0, b.y, 0, b.y + b.h); l.addColorStop(0, `rgb(255 255 255 / ${0.12 * a * sheen})`); l.addColorStop(0.55, 'rgb(255 255 255 / 0)'); g.fillStyle = l; g.fill();
  };
  const say = (s, x, y, color, a = 1, align = 'left') => { if (a <= 0.004) return; g.globalAlpha = a; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.globalAlpha = 1; };
  const DIM = 0.38, WIDE = 1 - 0.8 * 0.62;   // le retrait d'une barre dans le plan serré, et dans le panneau (sa veilleuse dessous)
  const copy = (b, big, keys, ink, soft, a, said = a) => {
    const px = L.in, bx = b.x + px, base = b.y + b.h - (tel ? 18 : px), info = b.y + (tel ? 28 : px + 11), s5 = L.rows[5].s, lh = MP() + 6;
    mono(500); say(s5.name, bx, info, ink, a); mono(); say(secs(s5.d), b.x + b.w - px, info, soft, a, 'right');
    keys.forEach((s, q) => say(s, bx, base - (keys.length - 1 - q) * lh, soft, a));
    sans(L.px * Math.min(1, b.w / L.sw), 400); say(big, bx - 0.035 * L.px, base - keys.length * lh - L.px * 0.2, ink, said); mono();
  };
  const paint = (S) => {
    if (!L) return;
    const now = NOW(), dt = now - prev.at, v = dt > 0 && dt < 60 ? (S.cam - prev.cam) / dt : 0;
    prev = { cam: S.cam, at: now }; dn = S.down; pose(S.open);
    const dim = lerp(WIDE, DIM, S.cam), sheen = Math.min(1, S.cam * 4);
    g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic';
    const still = S.cam <= 0 || S.cam >= 1, x = xOf(S.line);
    // 1. les barres. En mouvement : des sous-images additionnées sur 10 ms d'obturateur
    const n = still ? 1 : clamp(Math.ceil(Math.abs(v) * 10 * Math.log(L.s1 / L.s0) * W * 0.5 / 5), 1, 14);
    if (n > 1) g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) {
      const p = clamp(S.cam - (n > 1 ? v * 10 * (k / (n - 1)) : 0));
      L.rows.forEach((r, i) => {
        const b = box(r, p, still); if (!b || b.y > H + 40 || b.y + b.h < -40) return;
        // le filet qui descend d'une étape à la suivante (au téléphone, le panneau n'en a pas : il vient avec la plongée)
        if (i) { const q = cam(p), z = i === FAULT + 1 && slabAt(p), up = z ? z.y + z.h : q.Y(L.rows[i - 1]) + q.Hh(L.rows[i - 1]) / 2, lx = still ? Math.round(q.X(r.s.a) * d) / d : q.X(r.s.a); if (lx > 0 && lx < W) { g.fillStyle = `rgb(255 255 255 / ${(0.15 * (G.mob ? sheen : 1)) / n})`; g.fillRect(lx, up, 1 / d, (i === FAULT && L.slab && p < 1 ? Math.min(b.y, slabAt(p).y) : b.y) - up); } }
        const a = r.lit && !(i === 3 && S.cam > 0) ? 1 : i === 3 ? lerp(1, DIM + 0.14, S.cam) : dim, c = TONE[r.s.type];
        const z = i === FAULT && S.cam < 1 ? slabAt(p) : null;
        if (n > 1) { block(b, z, p); g.fillStyle = rgb(c, a / n); g.fill(); return; }
        if (z) { block(b, z, p); g.fillStyle = rgb(c, a); g.fill(); if (S.cam > 0) plate(z, c, 1, false, sheen); headline(z, p, S.big); if (S.lab > 0) copy(z, '', L.keys[0], INK, INK, S.lab); return; }
        if (i !== 5 || S.cam < 1) { plate(b, c, a, true, sheen); return; }
        // la plaque : l'exécution à droite du trait, son rejeu à gauche
        const side = (x0, w, f) => { if (w <= 0) return; g.save(); g.beginPath(); g.rect(x0, 0, w, H); g.clip(); f(); g.restore(); };
        side(Math.max(0, x), W, () => { plate(b, c, 1); copy(b, TXT.slab.before, L.keys[0], INK, INK, S.lab, S.big); });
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
      L.rows.forEach((r, i) => { const b = (i === FAULT && slabAt(S.cam)) || box(r, S.cam, false); if (b && b.y < H && b.y + b.h > 0) plate(b, TONE[r.s.type], i === 5 ? 1 : dim, false, sheen); });
      const z = slabAt(S.cam); if (z) { headline(z, S.cam, S.big); if (S.lab > 0) copy(z, '', L.keys[0], INK, INK, S.lab); }
    }
    // au téléphone les barres montent hors du cadre : elles s'effacent avant la phrase, entre elle et la première barre du plan serré
    // (l'opacité est dans le dégradé : par globalAlpha, il demandait un second programme au GPU, 130 à 200 ms à l'entrée de la scène)
    if (tel && S.cam > 0) {
      const m = g.createLinearGradient(0, L.T + 4, 0, L.T + 24); m.addColorStop(0, `rgb(0 0 0 / ${Math.min(1, S.cam * 8).toFixed(4)})`); m.addColorStop(1, 'rgb(0 0 0 / 0)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, W, L.T + 24); g.globalCompositeOperation = 'source-over';
    }
    const base = MP() > 16 ? 16 : 15;   // la ligne de base des mots du panneau
    // 2. les mots du plan large : les mêmes, aux mêmes places que dans la lecture
    if (S.txt > 0) L.rows.forEach((r, i) => {
      const q = r.q, a = r.a, y = L.y0 + L.down * dn + a.y, fade = r.lit ? 1 : 1 - FADE * S.open, put = (s, [px, py], c) => say(s, L.ox + px, y + (py === q.name[1] ? a.ty : a.by + py - q.by) + base, c, S.txt * fade), b = box(r, 0, true);
      mono(); if (q.ls) g.letterSpacing = q.ls + 'px';
      put(r.s.name, q.name, '#f2f2ee'); if (!q.mute) put(q.tag, q.type, { model: '#9db6ff', read: '#8fdca4', write: '#f1b765' }[r.s.type]); put(q.durText, q.dur, '#b6b6ba'); if (q.after) put(q.after, q.word, '#ff8b78');
      if (q.inside) { const mx = L.ox + q.bx + q.inside[0]; g.globalAlpha = S.txt; g.fillStyle = INK; g.fillRect(mx, b.y, 2, b.h); g.globalAlpha = 1; if (q.inside[1]) { mono(500); say(q.inside[1], mx + 10, b.y + (a.bh - 20) / 2 + base, INK, S.txt); } }
    });
    mono();
    // 3. les mots du plan serré
    if (S.lab > 0) {
      const a = box(L.rows[3], S.cam, still), b = box(L.rows[4], S.cam, still); mono();
      if (a && !tel) { let ex = Math.max(a.x + a.w + 14, 20); const yy = a.y + a.h / 2 + 5; for (const [s, c] of [['refund_order', '#f2f2ee'], [secs(30), '#b6b6ba'], [W8.words[1], '#ff8b78']]) { say(s, ex, yy, c, S.lab); ex += textW(s) + 16; } }
      if (b) { const z = box(L.rows[6], S.cam, still); if (z && L.park - z.x > 28 + textW('reply')) { say('reply', z.x + 14, z.y + z.h / 2 + 5, '#f2f2ee', S.lab); }
        const vis = tel ? b.x + b.w + 12 : Math.max(b.x, 0) + 14; say('decide_retry', vis, b.y + b.h / 2 + 5, '#f2f2ee', S.lab); if (!tel) say(secs(1.6), vis + textW('decide_retry') + 16, b.y + b.h / 2 + 5, '#d3d6e6', S.lab); }
    }
    // 4. le trait de lumière : un coeur blanc, ses franges, comme la ligne du pied
    if (S.line > 0 && S.cam >= 1) {
      const lx = Math.round(x * d) / d; g.drawImage(beam.c, lx - beam.R0, 0, 2 * beam.R0, H);
    }
    // 5. le compte : deux chiffres qui roulent dans la même fenêtre
    const y1 = (1 - S.num) - S.roll, y2 = y1 + 1;
    put(one.n, 'transform', `translateY(${(y1 * 112).toFixed(2)}%)`); put(two.n, 'transform', `translateY(${(y2 * 112).toFixed(2)}%)`);
    put(one.n, 'visibility', Math.abs(y1) >= 0.999 ? 'hidden' : 'visible'); put(two.n, 'visibility', Math.abs(y2) >= 0.999 ? 'hidden' : 'visible');
    put(one.t, 'opacity', (S.num * (1 - seg(S.roll, 0.15, 0.5))).toFixed(3)); put(two.t, 'opacity', (S.num * seg(S.roll, 0.5, 0.85)).toFixed(3));
    sayside((user.on ? user.to : S.line) > markL() ? 1 : 0);
  };
  const eng = demoEngine(fig, { duration: () => 7.3, state, paint, layout, stage, rewind: 1100, share: () => 0.62, rest: (t) => (t > 0.8 && t < 2.5 ? 2.5 : t > 5.5 ? 7.3 : t), back, gate: () => !LINK.P || LINK.on, away: () => { LINK.from = 1; },
    onPlay: (leaving) => { settled = !leaving; LINK.from = 1; user.on = false; if (user.stop) { user.stop(); user.stop = null; } } });
  // le verdict, la plaque et le trait se peignent une fois au démarrage, page immobile : leurs grands glyphes sont prêts
  const early = (k) => { if (eng.st.started || reduced() || Q.has('ft')) return; paint(state([7.3, 4.7, 1.6, 0][k])); if (k < 3) requestAnimationFrame(() => early(k + 1)); };
  if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(() => early(0)));
  // le trait à la main : un ressort amorti critique suit le pointeur ; le compte, un autre
  const loop = () => {
    if (user.stop) return;
    let last = NOW();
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

/* ---- De la lecture au rejeu, un seul plan. Une fois l'outil entier dans la vue, toute la section de lecture se fige
   (position: sticky, iris.css) : 90 px plus loin, le titre, les onglets, le verdict et le panneau s'éteignent d'un coup, la
   scène reprend la même cascade au pixel près, son titre s'écrit et la caméra plonge. Le panneau ne s'étire jamais, rien
   n'est coupé, et tout arrêt du défilement tombe sur une image entière : la lecture, ou la scène. En remontant, la caméra
   recule d'abord, puis la cascade retrouve son panneau. Le défilement reste celui du navigateur ; ici, on ne pose que des
   mesures et on lance la scène. */
const HOLD = 260;
function link(read, film) {
  const main = $('main'), scene = $('.scene'), tool = $('.tool'), head = $('.scene-head'), dock = $('.dock');
  LINK.room = () => {
    const s = scene.getBoundingClientRect(), T = head.getBoundingClientRect().bottom - s.top, dy = dock.getBoundingClientRect().top - s.top;
    return { H: s.height, T, low: innerWidth <= 700 ? dy - 6 : s.height, ok: !reduced() && !FORCED.matches && innerWidth > 0 };
  };
  let busy = false;
  LINK.place = () => {
    if (busy) return; busy = true;
    // la petite vue (100svh, celle du héros) : innerHeight suit la barre d'adresse, la page sautait à chaque passage du seuil
    const view = Math.min(innerHeight, $('.hero').offsetHeight); main.classList.toggle('is-low', view < 740);
    const R = LINK.room(), { h0, t0, l0 } = readTops();
    const hdr = innerWidth <= 700 ? 64 : 74, H = LINK.H;
    // la section se fige quand l'outil entier est dans la vue, son titre sous l'en-tête
    const block = l0 - h0 + H + 14 + LINK.strip, air = Math.max(22, (R.H - hdr - block) * 0.45);
    const y = Math.round(Math.min(R.H - 14 - (H + 14 + LINK.strip), Math.max(R.T + 10, l0 - h0 + hdr + air)));
    const ok = R.ok && y > hdr + 30 && Math.max(y, Math.min(R.T, R.low - H)) + H <= R.low && view >= 600 && !AIR.l;
    main.classList.toggle('is-pinned', ok);
    if (ok) {
      const s = l0 - y, dist = HOLD + Math.round(R.H * 0.5), land = HOLD + Math.round(R.H * 0.22), css = main.style;
      LINK.P = { s, trig: HOLD, dist, y, land: s + land };
      css.setProperty('--lift', (s - t0 - tool.getBoundingClientRect().height - dist).toFixed(2) + 'px'); css.setProperty('--dist', dist + 'px'); css.setProperty('--land', -land + 'px');
      css.setProperty('--hy', (h0 - s).toFixed(2) + 'px'); css.setProperty('--ty', (t0 - s).toFixed(2) + 'px');
    } else LINK.P = null;
    if (film.relayout) film.relayout();
    busy = false; look(true);
  };
  // la scène a sa cascade ou le panneau l'a reprise ; `is-cross` : les deux images diffèrent (autre exécution, film de
  // lecture inachevé), elles se fondent au lieu de se remplacer
  let holds = false;
  const hand = (k) => { if (k === holds) return; holds = k; main.classList.toggle('is-cross', !LINK.same()); main.classList.toggle('is-cam', k); };
  // `kept` : la vue a changé de forme sur une scène finie, elle garde son état
  const enter = (kept) => {
    LINK.on = true; LINK.from = kept ? 1 : LINK.open; if (read.st.started && !read.st.ended && !read.frozen) read.end();
    main.classList.add('is-on');
    if (holds) return;   // la caméra recule encore : elle repart une fois posée
    if (!film.frozen && !kept) film.st.t = 0;
    film.draw(); hand(true);
    if (!film.frozen && !kept) film.play(0);
  };
  const exit = () => {
    LINK.on = false; main.classList.remove('is-on');
    if (!holds) return;
    film.leave(1.35, () => { if (LINK.on) film.play(0); else hand(false); });
  };
  const look = (placed) => {
    const P = LINK.P; if (!P) { if (LINK.on || holds) { LINK.on = holds = false; main.classList.remove('is-on', 'is-cam'); } return; }
    const d = scrollY - P.s;
    if (!LINK.on && d >= P.trig) enter(placed === true && film.st.ended); else if (LINK.on && d < P.trig - 40) exit();
  };
  addEventListener('scroll', look, { passive: true });
  // au clavier, la page suit le focus d'une démo à l'autre
  const go = (y) => scrollTo({ top: y, behavior: 'smooth' });
  $('.scene-in').addEventListener('focusin', () => { if (LINK.P && !LINK.on) go(LINK.P.land); });
  tool.addEventListener('focusin', () => { if (LINK.P && LINK.on) go(LINK.P.s); });
  read.relayout();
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
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      [st.l, st.vl] = spring(st.l, st.vl, st.tl, right ? wTail : wLead, dt);
      [st.r, st.vr] = spring(st.r, st.vr, st.tr, right ? wLead : wTail, dt);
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
    // clavier du téléphone ouvert, le message tombait sous lui
    if (state) msg.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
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
      [m.l, m.vl] = spring(m.l, m.vl, m.tl, right ? 13 : 22, dt);
      [m.r, m.vr] = spring(m.r, m.vr, m.tr, right ? 22 : 13, dt);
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
      const b = l.sec.getBoundingClientRect(), more = l.sec.id === 'replay' && LINK.P ? LINK.P.trig + line : 0;   // la scène commence quand sa caméra part
      if (b.top + more <= line) next = b.bottom > line || i < links.length - 1 ? l : null;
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
    const top = (el) => el.getBoundingClientRect().top + scrollY, film = $('.tool'), { h0, t0, l0 } = readTops();
    // une démo : son titre juste sous l'en-tête et son cadre entier dans la vue (au téléphone, la cascade entière, donc sa plaque, et
    // à défaut le haut de l'outil sous l'en-tête) ; la planche : entière, un arc sous l'en-tête, un
    // arc en bas, ou là où le papier est plein si elle dépasse la vue ou si l'écran est en hauteur ; le pied : sous le liseré de l'arc
    const P = LINK.P, spare = (innerHeight - t.offsetHeight) / 2;
    const y = id === '#top' ? 0 : id === '#read' ? (innerWidth <= 700 ? Math.min(Math.max(h0 - PHONE_TOP, l0 + LINK.H + 16 - innerHeight), t0 - PHONE_TOP - 2, P ? P.s : Infinity) : P ? Math.min(P.s, h0 - 96) : h0 - clamp((innerHeight - (t0 + film.offsetHeight - h0)) / 2 + 20, 96, 190))
      : P && id === '#replay' ? P.land : id === '#setup' ? top(t) + (spare > 0 && innerWidth > innerHeight ? -Math.min(spare, 78) : parseFloat(getComputedStyle(t).getPropertyValue('--fade')) || 0) : id === '#start' ? top(t) + 4 : top(t);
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
  const l = $('.copy-l', b), live = $('.poster [role="status"]');
  let timer = 0;
  b.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (_) {
      // repli (iframe sans permission presse-papiers) : sélection d'un champ caché
      const ta = document.createElement('textarea');
      ta.value = b.dataset.copy; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      ta.remove(); b.focus({ preventScroll: true });
    }
    l.textContent = ok ? TXT.copy.ok : TXT.copy.ko; $('use', b).setAttribute('href', ok ? '#i-check' : '#i-copy');
    live.textContent = ok ? TXT.copy.okLive : TXT.copy.koLive;
    clearTimeout(timer);
    timer = setTimeout(() => { l.textContent = TXT.copy.idle; $('use', b).setAttribute('href', '#i-copy'); live.textContent = ''; }, 2200);
  });
}

// le héros dérive sans cesse : aucune préparation ne doit tomber pendant qu'il bouge. Le verre du champ (première
// composition d'un filtre SVG : 55 à 100 ms sur une image, mesuré sur la RTX) se prépare au démarrage, page immobile,
// et l'entrée du héros part ensuite. Les accrocs du premier défilement (départ des films) sont des compilations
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
// retour dans la page, rechargement : le navigateur a déjà rendu la place, puis il la décale quand les démos prennent leur
// hauteur au-dessus d'elle. Elle est rendue à chaque changement de hauteur du départ, jusqu'au premier geste du lecteur
if ((performance.getEntriesByType('navigation')[0] || {}).type !== 'navigate') {
  let was = scrollY, mine = true;
  const set = () => { if (mine && was) scrollTo({ top: was, behavior: 'instant' }); }, stop = () => { mine = false; ro.disconnect(); }, ro = new ResizeObserver(() => { set(); requestAnimationFrame(set); });
  addEventListener('scroll', () => { was = was || scrollY; }, { passive: true, once: true });
  for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(n, stop, { passive: true, once: true });
  ro.observe(document.body); setTimeout(stop, 5000);
}
{ LINK.place = () => {}; const read = readFilm(), film = replayFilm(); link(read, film); }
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
  // l'outil de lecture (grands glyphes, dégradés du verdict), posé hors de la grille des pixels
  const q = document.createElement('div');
  q.inert = true; q.setAttribute('aria-hidden', 'true');
  q.style.cssText = 'position:fixed;left:0.4px;top:0.4px;width:100%;height:100vh;overflow:hidden;opacity:0.004;pointer-events:none;z-index:-1';
  {
    const c = $('.tool').cloneNode(true);
    for (const x of c.querySelectorAll('[id], [name]')) { x.removeAttribute('id'); x.removeAttribute('name'); }
    // ouvert sur la ligne fautive : le premier dégradé de cette ouverture coûtait 150 ms au milieu du film
    c.classList.add('is-lit');
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;margin:0;--lo:0.5;--lb:200px;--lh:48px;--l0:20px;--l1:200px;--l2:220px'; q.append(c);
    // la plaque ouverte et sa phrase, avec leurs congés
    const z = $('.st-slab', c); if (z) { z.hidden = false; z.style.cssText = 'left:0;top:20px;width:100%;height:120px;--r:10px;--t0:40px;--t1:60px'; $('b', z).style.opacity = 1; }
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
$$('.seg, .runs').forEach((box) => segmented(box));
form();
header();
anchors();
copyCode();
mountGlass();

