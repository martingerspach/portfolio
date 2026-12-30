/* Weft · landing behaviour */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const EASE = 'cubic-bezier(.22,.8,.24,1)', PULL = 'cubic-bezier(.35,.2,.6,.95)';       // --ease and --pull in weft.css
  // arrived from the page in the other language: the entrances have been seen already

  /* ---------- Texts: the page's language picks its table, and every line this file writes comes from it ---------- */
  const two = (n) => String(n).padStart(2, '0');
  const hourFr = (m) => `${Math.floor(m / 60) % 24}\u00a0h${m % 60 ? `\u00a0${two(m % 60)}` : ''}`;
  const hourEn = (m) => `${(Math.floor(m / 60) + 11) % 12 + 1}:${two(m % 60)}\u00a0${Math.floor(m / 60) % 24 < 12 ? 'AM' : 'PM'}`;
  const TEXTS = {
    en: {
      orders: 'quickbooks',                // the logo of the tool that holds the purchase orders
      rowTime: hourEn,
      step: (i, n) => `Step ${i} of ${n}`,
      asked: (who, m) => `Asked ${who} at ${hourEn(m)}`,
      running: 'Now running', over: 'Just finished',
      waiting: 'Waiting', working: 'Working', done: 'Done',
      approve: 'Approve', approved: 'Approved',
      pause: 'Pause the animation', play: 'Play the animation',
      demo: ['Pause the demo', 'Play the demo', 'Watch the demo again'],
      jobs: [
        { title: 'Weekly churn review', steps: ['Listing 12 cancellations', 'Reading their last chats', 'Drafting 4\u00a0win-\u2060back offers', 'Waiting for your approval'],
          ask: { q: 'Send 4\u00a0win-\u2060back offers?', who: 'Jo' }, result: '4 offers sent, review in #revenue', skill: 'Weekly churn review, version\u00a04' },
        { title: 'Contract renewals', steps: ['Reading 6 contracts in Drive', 'Checking payments in Stripe', 'Drafting renewal emails'],
          result: '6 renewal drafts ready in Gmail' },
        { title: 'Refund requests', steps: ['Reading 9 tickets in Zendesk', 'Checking each order in Shopify', 'Preparing refunds in Stripe', 'Waiting for your approval'],
          ask: { q: 'Refund $64 on order #4463?', who: 'Sam' }, result: '9 tickets closed in Zendesk', skill: 'Refund requests, version\u00a05' },
        { title: 'Lead routing', steps: ['Reading 7 new sign-ups', 'Looking up each name in HubSpot', 'Assigning owners'],
          result: '7 sign-\u2060ups assigned in HubSpot' },
      ],
      teams: {
        finance: {
          who: 'Dana', ask: 'Every Monday, match invoices to purchase orders. Pay the matches and flag any variance over\u00a02%.',
          a1: 'Reads 41 invoices', a2: 'Finds each purchase order', a3: 'Compares the totals',
          atime: 'Dana at 7:02\u00a0AM', act: 'Release a payment batch of $18,420', to: '6 vendors, 38 invoices', why: 'Above your $5,000 limit', done: 'Approved by Dana at 7:03\u00a0AM. A new step was added to the skill.',
          skill: 'invoice-matching', ver: '7', s1: 'Read new invoices sent to finance@', s2: 'Match them to purchase orders in QuickBooks', s3: 'Group the payments into one batch',
          s4: 'Pay the invoices that match', s5: 'Flag any variance over\u00a02% in #finance', note: 'Added by Dana at 7:03\u00a0AM.',
          when: 'Every Monday at 7:00\u00a0AM', l1a: 'Alder Supply', l1b: '4.1% over', l2a: 'Halden & Co', l2b: 'No purchase order', l3a: 'Brightline', l3b: '2.6% over',
          rtime: '7:04\u00a0AM', chan: '#finance', r1: 'Matched 38 of 41 invoices. Three need a look.',
        },
        support: {
          who: 'Sam', ask: 'Prepare refunds under $200 based on our policy and send me anything unusual.',
          a1: 'Reads 23 refund tickets', a2: 'Checks each order', a3: 'Prepares the refunds',
          atime: 'Sam at 10:01\u00a0AM', act: 'Refund $86 on order #4471', to: 'Maya Lin, item damaged, photo attached', why: 'Above your $50 limit', done: 'Approved by Sam at 10:02\u00a0AM. A new step was added to the skill.',
          skill: 'refund-requests', ver: '6', s1: 'Read new refund tickets in Zendesk', s2: 'Check the order and delivery in Shopify', s3: 'Accept a photo as proof of damage',
          s4: 'Refund the customer in Stripe', s5: 'Reply in the customer’s language', note: 'Added by Sam at 10:02\u00a0AM.',
          when: 'Every hour from 8:00\u00a0AM to 8:00\u00a0PM', l1a: 'Order #4502', l1b: '$240, over $200', l2a: 'Order #4517', l2b: 'Waiting for a photo', l3a: 'Order #4498', l3b: 'Second refund this month',
          rtime: '10:04\u00a0AM', chan: '#support', r1: 'Closed 20 of 23 refund requests. Three are still open.',
        },
        revenue: {
          who: 'Jo', ask: 'Every Monday, list last week’s cancellations and why they left. Draft win-\u2060back offers for the best accounts.',
          a1: 'Lists 12 cancellations', a2: 'Reads their last chats', a3: 'Drafts win-\u2060back offers',
          atime: 'Jo at 8:40\u00a0AM', act: 'Send 4\u00a0win-\u2060back offers', to: '4\u00a0accounts, $2,940 in lost ARR', why: 'Emails go out under your name', done: 'Approved by Jo at 8:41\u00a0AM. A new step was added to the skill.',
          skill: 'churn-review', ver: '4', s1: 'List last week’s cancellations in Stripe', s2: 'Read their last chats in Intercom', s3: 'Write the offers under Jo’s name',
          s4: 'Send an offer to the best accounts', s5: 'Post the reasons they left in #revenue', note: 'Added by Jo at 8:41\u00a0AM.',
          when: 'Every Monday at 8:00\u00a0AM', l1a: 'Price', l1b: '5 accounts', l2a: 'Missing integration', l2b: '4 accounts', l3a: 'Team changes', l3b: '3 accounts',
          rtime: '8:44\u00a0AM', chan: '#revenue', r1: '12 accounts canceled last week, most often over price.',
        },
      },
      // the story the thread tells: what waits for a person, the limit they can move
      story: {
        within: 'Within your limit', draft: ['Draft', 'Posts when the run is done.'], limit: 'Ask me above',
        lifted: (l) => `Limit raised to ${l}. No approval needed.`, above: (l) => `Above your ${l} limit`, asks: (who, l) => `Ask ${who} above ${l}`,
        finance: { limits: ['$5,000', '$10,000', '$20,000'], covers: 2, used: 'Used 26 times.' },
        support: { limits: ['$50', '$100', '$200'], covers: 1, used: 'Used 640 times.' },
        revenue: { limits: ['0 emails', '5 emails', '20 emails'], unit: ' (emails)', covers: 1, used: 'Used 31 times.' },
      },
      booked: { demo: 'Demo booked', trial: 'Trial booked', sales: 'Call booked' },
      // the dialog says what the button that opened it promised
      modes: {
        demo: { title: 'Book a 30-\u2060minute demo', intro: 'Bring one job you repeat every week. We’ll set it up with you on the call.',
          when: 'Pick a time in your time zone', go: 'Book the demo', done: (n, m, s) => `Thanks, ${n}. If Weft were real, ${m} would now get an email confirming your demo on ${s}.` },
        trial: { title: 'Start your 14-day trial', intro: 'It’s free. On a 30-minute call, we’ll connect your tools and set up your first job with you.',
          when: 'Pick a time for the setup call', go: 'Start the trial', done: (n, m, s) => `Thanks, ${n}. If Weft were real, ${m} would now get an email confirming the setup call on ${s}.` },
        sales: { title: 'Talk to sales', intro: 'Tell us which tools you use. An engineer will join the first call to plan setup in your own cloud.',
          when: 'Pick a time for the first call', go: 'Book the call', done: (n, m, s) => `Thanks, ${n}. If Weft were real, ${m} would now get an email confirming the call on ${s}.` },
      },
      next: 'Next step', close: 'Close', slot: 'Tuesday at 10:00\u00a0AM',
      errName: 'Enter your name.', errMail: 'Enter a valid email address, like dana@northmill.com.', errCompany: 'Enter your company name.', errTools: 'Pick at least one tool.',
    },
    fr: {
      orders: 'airtable',                  // QuickBooks is no longer sold in France
      rowTime: hourFr,
      step: (i, n) => `Étape ${i} sur\u00a0${n}`,
      asked: (who, m) => `Demandé à ${who} à ${hourFr(m)}`,
      running: 'En cours', over: 'Vient de finir',
      waiting: 'En attente', working: 'En cours', done: 'Fait',
      approve: 'Valider', approved: 'Validé',
      pause: 'Mettre l’animation en pause', play: 'Reprendre l’animation',
      demo: ['Mettre la démo en pause', 'Reprendre la démo', 'Revoir la démo'],
      jobs: [
        { title: 'Bilan des résiliations', steps: ['Liste 12\u00a0résiliations', 'Lit les derniers échanges', 'Rédige 4\u00a0offres', 'Attend votre accord'],
          ask: { q: 'Envoyer 4\u00a0offres de reconquête\u00a0?', who: 'Jo' }, result: '4\u00a0offres envoyées', skill: 'Bilan des résiliations, version\u00a04' },
        { title: 'Contrats à renouveler', steps: ['Lit 6\u00a0contrats dans Drive', 'Vérifie les paiements dans Stripe', 'Rédige les e-\u2060mails'],
          result: '6\u00a0brouillons prêts dans Gmail' },
        { title: 'Remboursements', steps: ['Lit 9\u00a0tickets dans Zendesk', 'Vérifie chaque commande', 'Prépare les remboursements', 'Attend votre accord'],
          ask: { q: 'Rembourser 64\u00a0€ à\u00a0Léa\u00a0Morin\u00a0?', who: 'Sam' }, result: '9\u00a0tickets clos dans Zendesk', skill: 'Remboursements, version\u00a05' },
        { title: 'Nouveaux prospects', steps: ['Lit 7\u00a0inscriptions', 'Cherche les noms dans HubSpot', 'Attribue chaque contact'],
          result: '7\u00a0contacts attribués dans HubSpot' },
      ],
      teams: {
        finance: {
          who: 'Dana', ask: 'Chaque lundi, rapproche les factures de leurs bons de commande. Paie celles qui concordent et signale-\u2060moi les écarts de plus de\u00a02\u00a0%.',
          a1: 'Lit 41\u00a0factures', a2: 'Retrouve les commandes', a3: 'Compare les totaux',
          atime: 'à Dana à 7\u00a0h\u00a002', act: 'Lancer un virement groupé de\u00a018\u00a0420\u00a0€', to: '6\u00a0fournisseurs, 38\u00a0factures', why: 'Limite de 5\u00a0000\u00a0€ dépassée', done: 'Validé par Dana à\u00a07\u00a0h\u00a003. Une étape est ajoutée à la procédure.',
          skill: 'rapprochement', ver: '7', s1: 'Lire les nouvelles factures reçues sur compta@', s2: 'Les comparer aux bons de commande dans Airtable', s3: 'Regrouper les paiements en un seul virement',
          s4: 'Payer les factures conformes', s5: 'Signaler les écarts de plus de\u00a02\u00a0% dans #finance', note: 'Étape ajoutée par Dana à\u00a07\u00a0h\u00a003.',
          when: 'Chaque lundi à\u00a07\u00a0h', l1a: 'Alder Fournitures', l1b: '4,1\u00a0% de trop', l2a: 'Halden et Cie', l2b: 'Sans bon de commande', l3a: 'Brightline', l3b: '2,6\u00a0% de trop',
          rtime: '7\u00a0h\u00a004', chan: '#finance', r1: '38\u00a0factures rapprochées sur\u00a041. Trois sont à vérifier.',
        },
        support: {
          who: 'Sam', ask: 'Prépare les remboursements de moins de 200\u00a0€ selon nos règles et envoie-\u2060moi les cas particuliers.',
          a1: 'Lit 23\u00a0demandes', a2: 'Vérifie chaque commande', a3: 'Prépare les remboursements',
          atime: 'à Sam à 10\u00a0h\u00a001', act: 'Rembourser 86\u00a0€ sur la commande\u00a04471', to: 'Maya Lin, colis abîmé, photo jointe', why: 'Limite de 50\u00a0€ dépassée', done: 'Validé par Sam à\u00a010\u00a0h\u00a002. Une étape est ajoutée à la procédure.',
          skill: 'remboursements', ver: '6', s1: 'Lire les nouvelles demandes dans Zendesk', s2: 'Vérifier la commande et la livraison dans Shopify', s3: 'Accepter une photo comme preuve du dommage',
          s4: 'Rembourser le client dans Stripe', s5: 'Répondre dans la langue du client', note: 'Étape ajoutée par Sam à\u00a010\u00a0h\u00a002.',
          when: 'Toutes les heures de\u00a08\u00a0h à\u00a020\u00a0h', l1a: 'Commande\u00a04502', l1b: '240\u00a0€, plus de 200\u00a0€', l2a: 'Commande\u00a04517', l2b: 'Photo demandée', l3a: 'Commande\u00a04498', l3b: 'Deuxième demande du\u00a0mois',
          rtime: '10\u00a0h\u00a004', chan: '#support', r1: '20\u00a0demandes closes sur\u00a023. Trois restent ouvertes.',
        },
        revenue: {
          who: 'Jo', ask: 'Chaque lundi, liste les résiliations de la semaine passée et leurs motifs. Rédige une offre de reconquête pour les meilleurs clients.',
          a1: 'Liste 12\u00a0résiliations', a2: 'Lit les derniers échanges', a3: 'Rédige les offres',
          atime: 'à Jo à 8\u00a0h\u00a040', act: 'Envoyer 4\u00a0offres de reconquête', to: '4\u00a0clients, 2\u00a0940\u00a0€ par an', why: 'E-mails envoyés à votre nom', done: 'Validé par Jo à\u00a08\u00a0h\u00a041. Une étape est ajoutée à la procédure.',
          skill: 'bilan-resiliations', ver: '4', s1: 'Lister les résiliations de la semaine passée dans Stripe', s2: 'Lire les derniers échanges dans Intercom', s3: 'Rédiger les offres de reconquête au nom de Jo',
          s4: 'Envoyer une offre aux meilleurs clients', s5: 'Publier les motifs de départ dans #commercial', note: 'Étape ajoutée par Jo à\u00a08\u00a0h\u00a041.',
          when: 'Chaque lundi à\u00a08\u00a0h', l1a: 'Prix', l1b: '5\u00a0clients', l2a: 'Intégration manquante', l2b: '4\u00a0clients', l3a: 'Changement d’équipe', l3b: '3\u00a0clients',
          rtime: '8\u00a0h\u00a044', chan: '#commercial', r1: 'Le prix est le premier motif des 12\u00a0résiliations.',
        },
      },
      story: {
        within: 'Sous votre limite', draft: ['Brouillon', 'Sera publié à la fin de la tâche.'], limit: 'Votre limite',
        lifted: (l) => `Limite relevée à ${l}. Votre accord n’est plus nécessaire.`, above: (l) => `Limite de ${l} dépassée`, asks: (who, l) => `Demander à ${who} au-\u2060delà de ${l}`,
        finance: { limits: ['5\u00a0000\u00a0€', '10\u00a0000\u00a0€', '20\u00a0000\u00a0€'], unit: ', en\u00a0€', covers: 2, used: 'Utilisée 26\u00a0fois.' },
        support: { limits: ['50\u00a0€', '100\u00a0€', '200\u00a0€'], unit: ', en\u00a0€', covers: 1, used: 'Utilisée 640\u00a0fois.' },
        revenue: { limits: ['0\u00a0e-mail', '5\u00a0e-mails', '20\u00a0e-mails'], unit: ', en\u00a0e-mails', covers: 1, used: 'Utilisée 31\u00a0fois.' },
      },
      booked: { demo: 'Démo réservée', trial: 'Essai réservé', sales: 'Appel réservé' },
      modes: {
        demo: { title: 'Réserver une démo de 30\u00a0min', intro: 'Venez avec une tâche que vous refaites chaque semaine. Nous la mettons en place avec vous pendant la démo.',
          when: 'Choisissez un créneau à votre heure locale', go: 'Réserver la démo', done: (n, m, s) => `Merci, ${n}. Si Weft existait, vous recevriez un e-\u2060mail à ${m} pour confirmer la démo de ${s}.` },
        trial: { title: 'Commencer l’essai de 14\u00a0jours', intro: 'L’essai est gratuit. Un appel de 30\u00a0minutes sert à connecter vos outils et à mettre en place votre première tâche.',
          when: 'Choisissez un créneau pour l’appel de mise en place', go: 'Commencer l’essai', done: (n, m, s) => `Merci, ${n}. Si Weft existait, vous recevriez un e-\u2060mail à ${m} pour confirmer l’appel de ${s}.` },
        sales: { title: 'Parler à un commercial', intro: 'Dites-\u2060nous quels outils vous utilisez. Un ingénieur participe au premier appel pour préparer le déploiement dans votre propre cloud.',
          when: 'Choisissez un créneau pour le premier appel', go: 'Réserver l’appel', done: (n, m, s) => `Merci, ${n}. Si Weft existait, vous recevriez un e-\u2060mail à ${m} pour confirmer l’appel de ${s}.` },
      },
      next: 'Étape suivante', close: 'Fermer', slot: 'mardi à 10\u00a0h',
      errName: 'Indiquez votre prénom et votre nom.', errMail: 'Indiquez une adresse e-\u2060mail valide, par exemple dana@atelier-morin.fr.', errCompany: 'Indiquez le nom de votre entreprise.', errTools: 'Choisissez au moins un outil.',
    },
  };
  const T = TEXTS[document.documentElement.lang === 'fr' ? 'fr' : 'en'];

  /* opened in the portfolio, the hero composes itself when the portfolio's curtain leaves: the page asks its parent;
     told to hold, it waits for the cue (4 s at most); with no answer within 150 ms (alone, or in any other frame) it
     starts as before */
  const cue = new Promise((go) => {
    if (window.parent === window) return go();
    const root = document.documentElement;
    let held = false;
    const done = () => { removeEventListener('message', on); root.classList.remove('is-held'); go(); };
    function on(e) {
      const k = e.source === parent && e.data && e.data.type;
      if (k === 'portfolio:hold' && !held) { held = true; setTimeout(done, 4000); } else if (k === 'portfolio:reveal') done();
    }
    root.classList.add('is-held');
    addEventListener('message', on);
    try { parent.postMessage({ type: 'landing:hello' }, '*'); } catch (e) { done(); }
    setTimeout(() => { if (!held) done(); }, 150);
  });

  async function settle(a) {
    try { await a.finished; a.commitStyles(); } catch (e) { /* cancelled */ }
    a.cancel();
  }
  function swapText(el, text) {
    if (!el || el.textContent === text) return;
    if (reduced()) { el.textContent = text; return; }
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' });
    out.finished.then(() => {
      el.textContent = text;
      el.animate([{ opacity: 0, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
      out.cancel();
    }, () => {});
  }

  /* ---------- Silk: the hero's drape and the closing's damask ---------- */
  // where a card rests on the cloth, read without its transform (offsets ignore a sheet's slide)
  function restBox(el, host) {
    let x = 0, y = 0;
    for (let n = el; n && n !== host; n = n.offsetParent) { x += n.offsetLeft + (n === el ? 0 : n.clientLeft); y += n.offsetTop + (n === el ? 0 : n.clientTop); }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }
  // the canvas a thread runs on, shown once it has its place, so it never counts as a move
  function threadCanvas(host) {
    const c = document.createElement('canvas');
    c.className = 'thread'; c.setAttribute('aria-hidden', 'true'); c.hidden = true;
    host.append(c);
    return c;
  }
  let birth = null;            // where the thread leaves the hero's cloth, once it has: the silk keeps its mark there
  function looms() {
    if (!window.Loom) return;
    const hero = $('canvas[data-loom="hero"]');
    // the words first, and a picture of the cloth: a graphics context made before the first paint would hold it back
    const painted = new Promise((ok) => {
      const seen = () => performance.getEntriesByName('first-contentful-paint').length > 0;
      if (seen() || !window.PerformanceObserver) { ok(); return; }
      try { new PerformanceObserver((list, o) => { if (seen()) { o.disconnect(); ok(); } }).observe({ type: 'paint', buffered: true }); } catch (e) { ok(); }
      setTimeout(ok, 2500);
    });
    if (hero) Promise.all([window.weftReady, painted]).then(() => requestAnimationFrame(() => setTimeout(() => {
      const host = hero.closest('.hero');
      const stack = $('.stack', host);
      const bodies = $$('.stack .card, .sheet', host);
      let boxes = [];
      const layout = (l) => {
        const o = l.o, W = l.cssW;
        const s = restBox(stack, host), wide = W > 900;
        boxes = bodies.map((el) => Object.assign(restBox(el, host), { el, wt: el.classList.contains('is-out') ? 0 : 1 })).filter((b) => b.w);
        o.hold = [s.x + s.w + 700, -620, 2.18, 1500];
        o.fold = [276, 54, 34, 1.35];
        o.lamp = [s.x + s.w + 120, -260, 640];
        o.tone = [.42, 1.45, 1.35, 0];
        // the light comes up where the title ends, so every letter keeps 4.5:1 at any moment of the drape, ripple included
        const says = document.createRange(); says.selectNodeContents($('h1', host));
        const end = Math.max(...[...says.getClientRects()].map((b) => b.right)) - host.getBoundingClientRect().left;
        const from = Math.max(end, s.x - 71);
        o.dark = wide ? [from, from + W * .16, .06, 0] : [s.y - 150, s.y + 90, .06, 1];
        o.fade = [290, 250, .04, 0];
      };
      Loom.mount(hero, { t0: 6, area: host, layout, frame(l, dt) {
        const k = 1 - Math.exp(-dt / .3);
        boxes.forEach((b) => { b.wt += ((b.el.classList.contains('is-out') ? 0 : 1) - b.wt) * k; });
        l.rects = boxes;
        if (birth) l.o.pull = [birth[0], birth[1], 110, l.o.pull[3] + (1 - l.o.pull[3]) * k * .6];
      } });
    }, 1150)));

    // the pricing: three bolts on one drape. The light starts after the longest line of text; the bolt under the pointer takes more
    const cloth = $('canvas[data-loom="bolts"]'), roll = cloth && cloth.closest('.bolts'), bolts = roll ? $$('[data-bolt]', roll) : [];
    if (cloth) {
      const warm = [0, 0, 0];
      let aim = -1;
      bolts.forEach((b, i) => { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') aim = i; }); b.addEventListener('pointerleave', () => { if (aim === i) aim = -1; }); });
      const make = () => Loom.mount(cloth, {
        t0: 3, area: roll, reach: [360, 120],
        bands: [0, 1, 2].map(() => ({ at: [0, 1, 1, 1], calm: [0, 1, 0, 0] })),
        layout(l) {
          const o = l.o, W = l.cssW, x0 = roll.getBoundingClientRect().left, one = W <= 900;
          const right = (el) => { const g = document.createRange(); g.selectNodeContents(el); return Math.max(0, ...[...g.getClientRects()].map((q) => q.right - x0)); };
          const end = Math.max(...bolts.map((b) => right($(one ? '.bolt__price' : '.bolt__in', b))));
          bolts.forEach((b, i) => {
            const q = restBox(one ? $('.bolt__price', b) : b, roll);
            o.bands[i].at = [q.y + 10, q.y + q.h + 10, one ? [10, 4.4, 2.4][i] : [13, 5, 2.4][i], [.36, .92, 1][i]];
            o.bands[i].calm = [end + W * .02, end + W * .02 + Math.max(110, W * .17), .05, o.bands[i].calm[3]];
          });
          o.hold = one ? [W * 1.7, -420, 2.32, 1100] : [W * 1.3, -500, 2.5, 1500];
          o.fold = one ? [150, 34, 30, 1.1] : [330, 60, 46, 1.1];
          o.lamp = [W * .84, -240, 640];
          o.yarn = [-.12, 1.6, .42, .9];
          o.tone = [.4, .92, 1, .07];
        },
        frame(l, dt) { const k = 1 - Math.exp(-dt / .3); l.o.bands.forEach((b, i) => { warm[i] += ((aim === i ? .3 : 0) - warm[i]) * k; b.calm[3] = warm[i]; }); },
      });
      new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); make(); } }, { rootMargin: '1100px 0px' }).observe(roll);
    }

    // the hem of the product scene: one band of the same cloth, the light starting after its longest line
    const fold = $('canvas[data-loom="hem"]'), hem = fold && fold.closest('.hem');
    if (fold) {
      const make = () => Loom.mount(fold, {
        t0: 9, area: hem, reach: [360, 60], solid: true, bands: [0, 1, 2].map(() => ({ at: [1e5, 1e5 + 1, 2.4, 1], calm: [0, 1, 0, 0] })),
        layout(l) {
          const o = l.o, W = l.cssW, x0 = fold.getBoundingClientRect().left, one = W <= 900;
          const g = document.createRange(); g.selectNodeContents($('.hem__msg', hem));
          const end = one ? W * 2 : Math.max(...[...g.getClientRects()].map((q) => q.right - x0)) + W * .01;
          o.bands[0].at = [10, l.cssH - 10, 2.4, 1];
          o.bands[0].calm = [end, end + Math.max(110, W * .15), one ? .12 : .11, 0];
          o.hold = one ? [W * 1.7, -420, 2.32, 1100] : [W * 1.3, -640, 2.5, 1500];
          o.fold = one ? [150, 34, 30, 1.1] : [330, 60, 46, 1.1];
          o.lamp = [W * .84, -240, 640];
          o.yarn = [-.12, 1.6, .42, .9];
          o.tone = [.4, .92, 1, .07];
        },
      });
      // on a tall window the hem is near from the start: it waits for the first cloth, or its context is made while the page opens
      let armed = false;
      const arm = () => { if (armed) return; armed = true; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); make(); } }, { rootMargin: '900px 0px' }).observe(hem); };
      // a visitor who already moves (a reload further down, a link to a section) gets it at once
      if (hero) { hero.addEventListener('loom:shown', () => setTimeout(arm, 400), { once: true }); setTimeout(arm, 3200); addEventListener('scroll', arm, { once: true, passive: true }); if (scrollY > 40) arm(); } else arm();
    }

    // the questions: the cloth from behind, lit flat and drawn once
    const back = $('canvas[data-loom="reverse"]'), qa = back && back.closest('.qa');
    if (back) {
      const make = () => Loom.mount(back, {
        t0: 14, area: qa, still: true, dye: Loom.dye({ deep: '#87927f', sage: '#c6cdb9', cream: '#f0ead9', apri: '#e4c3a2' }),
        layout(l) {
          const o = l.o, W = l.cssW, H = l.cssH, one = W <= 900, cs = getComputedStyle(qa);
          o.hold = one ? [W * 1.7, -420, 2.32, 1300] : [W * 1.25, -700, 2.42, 2200];
          o.fold = one ? [280, 24, 40, .6] : [560, 40, 70, .6];
          o.lamp = [W * .6, H * .3, 1200];
          o.yarn = [1.33, 1.6, .3, .34];
          o.tone = [.78, .2, .22, 0];
          o.dark = [0, 1, 1, 0];
          o.fade = [parseFloat(cs.paddingTop) * .98, parseFloat(cs.paddingBottom) * 1.02, 0, 0];
        },
      });
      new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); make(); } }, { rootMargin: '1200px 0px' }).observe(qa);
    }

    // the closing: the same cloth, the word woven the other way round, so it lights when its ground goes dark
    const last = $('canvas[data-loom="label"]'), host = last && last.closest('.closing'), box = $('.label', host);
    if (!last) return;
    const word = (ctx) => {
      const b = restBox(box, host);
      ctx.font = '600 400px "Host Grotesk"'; ctx.letterSpacing = '-18px'; ctx.textBaseline = 'alphabetic';
      const m = ctx.measureText('weft'), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(b.w / w, b.h / h);
      ctx.translate(b.x + m.actualBoundingBoxLeft * k, b.y + (b.h - h * k) / 2 + m.actualBoundingBoxAscent * k); ctx.scale(k, k);
      ctx.fillText('weft', 0, 0);
    };
    const start = () => document.fonts.load('600 400px "Host Grotesk"').catch(() => {}).then(() => Loom.mount(last, {
      t0: 21, area: host, mask: word, weave: reduced() ? 1 : 0, fingerR: 98, reach: [420, 170],
      hover: (x, y) => { const b = start.box; return !!b && x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; },
      layout(l) {
        const o = l.o, W = l.cssW, b = start.box = restBox(box, host), c = restBox($('.close', host), host);
        o.span = [b.x, b.x + b.w];
        o.hold = [W * .5 + 900, -760, 2.36, 1700];
        o.fold = W < 621 ? [170, 34, 30, 1.1] : [330, 46, 40, 1.1];
        o.lamp = [W * .5 + 120, b.y - 420, 640];
        o.tone = [.36, 1.1, .95, 1];
        o.dark = [c.y + c.h - 40, b.y + b.h * .5, .1, 1];
        o.fade = W < 621 ? [240, 34, 0, 0] : [200, 90, 0, 0];
      },
    }));
    // made ready while the reader is still on the first screen, or on the way down at the latest
    let made = false;
    const once = () => { if (made) return; made = true; near.disconnect(); start(); };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) once(); }, { rootMargin: '1400px 0px' });
    near.observe(host);
    if (hero && innerWidth > 900) hero.addEventListener('loom:shown', () => setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(once, { timeout: 2000 }); else once(); }, 1200), { once: true });
  }

  /* ---------- Segmented tabs ---------- */
  function segmented(list, onSelect) {
    const tabs = $$('[role="tab"]', list);
    list.style.setProperty('--n', tabs.length);
    const select = (i, focus) => {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
      });
      list.style.setProperty('--i', i);
      if (focus) tabs[i].focus();
      onSelect(i, tabs[i]);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { if (t.getAttribute('aria-selected') !== 'true') select(i); });
      t.addEventListener('keydown', (e) => {
        const n = tabs.length;
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); select(j, true); }
      });
    });
  }

  /* ---------- Hero: a live run board ---------- */
  const JOBS = T.jobs;
  // minutes past midnight: when each run asks or starts, and how long after that its row is written
  const CLOCK = [520, 532, 541, 561], LASTS = [4, 3, 3, 2];

  function hero() {
    const root = $('#run');
    if (!root) return;
    const list = $('[data-runs]', root);
    const labelEl = $('[data-label]', root), stepEl = $('[data-step]', root), jobEl = $('[data-job]', root), doingEl = $('[data-doing]', root);
    const track_ = $('.track', root), bar = $('[data-bar]', root), cloth = bar.firstElementChild;
    const ask = $('[data-ask]', root), askQ = $('[data-ask-q]', root), askWho = $('[data-ask-who]', root), askBtn = $('[data-ask-btn]', root);
    const skill = $('[data-skill]', root), skillName = $('[data-skill-name]', root);
    const stage = $('.stage', root);
    const ptr = $('.stage > [data-pointer]', root);
    const pauseBtn = $('[data-pause]', root);
    // a sheet that tucks back hands the keyboard to the pause button of the same card
    const tuck = (el, v) => { if (v && el.contains(document.activeElement)) pauseBtn.focus({ preventScroll: true }); el.classList.toggle('is-out', v); el.inert = v; };

    // the visitor can answer the request; the demo hand only steps in when nobody does
    let answer = null, early = false;      // early: the request is on screen from the first paint, before the scene listens
    askBtn.addEventListener('click', () => { if (askBtn.classList.contains('is-ok')) return; if (!reduced()) { aside = false; told = true; pause(false); if (!started) { started = true; cue.then(loop); } } if (answer) answer(true); else early = true; approved(); });
    function approved() { askBtn.classList.add('is-ok'); askBtn.textContent = T.approved; }

    // the selvedge: the window slides, the cloth inside stays where it is, so rows are laid rather than stretched
    let barV = .875;
    const at = (v) => [`translateX(${(v - 1) * 100}%)`, `translateX(${(1 - v) * 100}%)`];
    const barSet = (v) => { [bar.style.transform, cloth.style.transform] = at(v); barV = v; };
    barSet(.875);
    if (reduced()) { pauseBtn.hidden = true; tuck(ask, false); tuck(skill, false); return; }
    [ask, skill].forEach((s) => { s.inert = true; });

    let paused = false, onscreen = false, started = false, aside = false;      // aside: the product scene is playing, one demo at a time
    let told = false;      // the visitor has answered: this job goes to its end, even half out of the window
    const anims = new Set();
    const track = (a) => {
      anims.add(a);
      a.finished.then(() => anims.delete(a), () => anims.delete(a));
      if (blocked()) a.pause();
      return a;
    };
    const blocked = () => paused || document.hidden || !told && (aside || !onscreen);
    const wait = (ms, stop) => new Promise((res) => {
      let left = ms, last = performance.now();
      const step = (now) => {
        if (!blocked()) left -= now - last;
        last = now;
        if (left <= 0 || (stop && stop())) res();
        else if (blocked()) setTimeout(() => requestAnimationFrame(step), 200);
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    const sync = () => anims.forEach((a) => (blocked() ? a.pause() : a.play()));

    const barTo = (v, ms) => {
      const o = { duration: ms, easing: PULL, fill: 'forwards' }, a = at(barV), b = at(v);
      barV = v;
      return Promise.all([settle(track(bar.animate([{ transform: a[0] }, { transform: b[0] }], o))), settle(track(cloth.animate([{ transform: a[1] }, { transform: b[1] }], o)))]);
    };
    async function barReset() {
      await settle(track(bar.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' })));
      barSet(0);
      bar.style.opacity = '';
    }

    async function tap(target, stop) {
      const s = stage.getBoundingClientRect(), t = target.getBoundingClientRect();
      const x1 = t.left - s.left + t.width * .58, y1 = t.top - s.top + t.height * .5;
      const x0 = x1 + 90, y0 = y1 + 110;
      const go = track(ptr.animate([
        { transform: `translate(${x0}px, ${y0}px)`, opacity: 0 },
        { transform: `translate(${x0 - 18}px, ${y0 - 22}px)`, opacity: 1, offset: .18 },
        { transform: `translate(${x1}px, ${y1}px)`, opacity: 1 },
      ], { duration: 1100, easing: EASE, fill: 'forwards' }));
      await Promise.race([go.finished.catch(() => {}), wait(4000, stop)]);
      const seen = getComputedStyle(ptr), from = { transform: seen.transform, opacity: seen.opacity };
      if (!stop()) {
        target.classList.add('is-press');
        await wait(170);
        target.classList.remove('is-press');
      }
      go.cancel();
      track(ptr.animate([from, { transform: `translate(${x1 + 26}px, ${y1 + 34}px)`, opacity: 0 }], { duration: 700, easing: 'ease-in-out' }));
    }

    function addRow(time, title, detail) {
      const li = document.createElement('li');
      li.className = 'run';
      li.innerHTML = '<time></time><div><b></b><span></span></div><em></em>';
      li.querySelector('time').textContent = time;
      li.querySelector('b').textContent = title;
      li.querySelector('span').textContent = detail;
      li.querySelector('em').textContent = T.done;
      list.prepend(li);
      track(list.animate([{ transform: `translateY(-${li.offsetHeight}px)` }, { transform: 'none' }], { duration: 950, easing: EASE }));
      track(li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 180, easing: 'ease', fill: 'backwards' }));
      setTimeout(() => { while (list.children.length > 4) list.lastElementChild.remove(); }, 1200);
    }
    // the morning comes back in one piece, over the end of the last one: never empty, and the hours stay in order
    async function rewind(html) {
      const old = list.cloneNode(true);
      old.removeAttribute('data-runs'); old.setAttribute('aria-hidden', 'true'); old.classList.add('runs--gone');
      list.after(old);
      list.innerHTML = html;
      track(list.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, delay: 280, easing: EASE, fill: 'backwards' }));
      await settle(track(old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: EASE, fill: 'forwards' })));
      old.remove();
      await wait(700);
    }
    // the ripple leaves from the end of the selvedge and crosses the silk
    function ripple(s) {
      const cv = $('canvas[data-loom="hero"]');
      if (!window.Loom || !cv) return;
      const b = restBox(track_, cv.closest('.hero'));
      Loom.pulse(cv, b.x + b.w * barV, b.y + b.h / 2, s);
    }

    async function runJob(k, resume) {
      const job = JOBS[k], N = job.steps.length, clock = CLOCK[k];
      if (!resume) {
        await barReset();
        swapText(labelEl, T.running);
        swapText(jobEl, job.title);
      }
      for (let i = resume ? N - 1 : 0; i < N; i++) {
        swapText(stepEl, T.step(i + 1, N));
        swapText(doingEl, job.steps[i]);
        if (job.ask && i === N - 1) {
          let yes = false;
          const said = () => yes;
          if (!resume) {
            await barTo((i + .5) / N, 900);
            askQ.textContent = job.ask.q;
            askWho.textContent = T.asked(job.ask.who, clock);
            askBtn.textContent = T.approve;
            askBtn.classList.remove('is-ok');
          } else { await wait(900, () => early); yes = early; }
          answer = () => { yes = true; };
          tuck(ask, false);
          await wait(4600, said);
          if (!yes) await tap(askBtn, said);
          answer = null;
          approved();
          ripple(1);
          barTo(1, 900);
          await wait(950);
          swapText(labelEl, T.over);
          swapText(stepEl, T.done);
          swapText(doingEl, job.result);
          await wait(700);
          tuck(ask, true);
          await wait(450);
          told = false; sync();
        } else {
          await barTo((i + 1) / N, 1500 + ((i * 37 + k * 11) % 5) * 120);
          await wait(260);
        }
      }
      swapText(labelEl, T.over);
      swapText(stepEl, T.done);
      swapText(doingEl, job.result);
      await wait(520);
      addRow(T.rowTime(clock + LASTS[k]), job.title, job.result);
      if (!job.ask) ripple(.55);
      if (job.skill) {
        skillName.textContent = job.skill;
        tuck(skill, false);
        await wait(2800);
        tuck(skill, true);
        await wait(700);
      } else await wait(1500);
    }

    async function loop() {
      const morning = list.innerHTML;
      await runJob(0, true);
      // the same morning plays again: no job is done twice in a day
      for (let k = 1; ; k++) {
        if (k === JOBS.length) { k = 0; await rewind(morning); }
        await runJob(k, false);
      }
    }

    const io = new IntersectionObserver(([e]) => {
      onscreen = e.isIntersecting;
      sync();
      if (onscreen && !started) { started = true; cue.then(loop); }
    }, { threshold: .25 });
    io.observe(root);
    new IntersectionObserver(([e]) => { aside = e.isIntersecting; sync(); }, { rootMargin: '0px 0px -35% 0px' }).observe($('#scene'));
    document.addEventListener('visibilitychange', sync);

    // an answer given while the demo rests starts it again, as in the product scene
    function pause(v) {
      paused = v;
      pauseBtn.setAttribute('aria-label', paused ? T.play : T.pause);
      $('use', pauseBtn).setAttribute('href', paused ? '#play' : '#pause');
      if (window.Loom) Loom.pause(paused);
      sync();
    }
    pauseBtn.addEventListener('click', () => pause(!paused));
  }

  /* ---------- Product: one job, told by the thread that comes out of the silk ---------- */
  const TEAMS = T.teams, STORY = T.story;
  const ICONS = {
    finance: { i1: 'gmail', i2: T.orders, i3: 'googlesheets' },
    support: { i1: 'zendesk', i2: 'shopify', i3: 'stripe' },
    revenue: { i1: 'stripe', i2: 'intercom', i3: 'hubspot' },
  };

  let handed = () => true;       // whether the first thread has gone under the first bolt: only then does the second come out
  function scene() {
    const tabs = $('[data-teams]'), grid = $('#scene');
    if (!tabs || !grid) return;
    const main = $('#main'), section = grid.closest('.product');
    handed = () => !cord || cord.still || !tail || cord.P >= cord.at('tail') - 2;
    const flow = $('[data-flow]', grid), said = $('.said', flow), row = $('.ranks', flow), ranks = $$('.rank', flow), states = $$('[data-state]', flow);
    const approve = $('[data-approve]', grid), approveBtn = $('[data-approve-btn]', grid), changeBtn = $('[data-change]', grid);
    const headEl = $('[data-head]', approve), HEAD = headEl.textContent, doneEl = $('[data-k="done"]', approve), whyRow = $('[data-why]', approve), whyEl = $('[data-k="why"]', approve), whyName = $('dt', whyRow), WHY = whyName.textContent;
    const eye = $('[data-eye="ask"]', approve), ptr = $('[data-pointer]', approve);
    const skillCard = $('[data-skillcard]', grid), noteEl = $('[data-k="note"]', skillCard), added = $('[data-new]', skillCard), stepEl = $('[data-k="s3"]', added), ver = $('[data-k="ver"]', skillCard);
    const hem = $('[data-hem]', grid), printed = $('[data-k="r1"]', hem), when = $('[data-k="rtime"]', hem);
    const replay = $('[data-replay]', grid);
    let team = 'finance', token = 0;

    /* one place lit at a time, the one the thread is working at; none when that place is off the screen */
    let lit = null, held = false, wait = 0;
    const sweep = { y: 0, t: 0, fast: -1e4 };
    addEventListener('scroll', (e) => {
      const y = scrollY, dt = e.timeStamp - sweep.t;
      if (dt > 40) { if (dt < 200 && Math.abs(y - sweep.y) > dt * .9) sweep.fast = e.timeStamp; sweep.y = y; sweep.t = e.timeStamp; }
    }, { passive: true });
    function focus(el) { lit = el; light(); }
    function light() {
      const on = !!lit && seen.get(lit).vis, rest = sweep.fast + 180 - performance.now();
      clearTimeout(wait);
      // nothing steps back under a reader who is only passing: the lights change once the page slows down
      if (on && rest > 0) { wait = setTimeout(light, rest); return; }
      grid.classList.toggle('is-told', on);
      if (on) [...grid.children].forEach((c) => c.classList.toggle('is-on', c.contains(lit)));
    }
    /* pause, play, and once it has been told, see it again */
    function control() {
      const k = phase === 'end' ? 2 : held ? 1 : 0;
      replay.hidden = reduced() || !cord || phase === 'wait';
      replay.setAttribute('aria-label', T.demo[k]); $('use', replay).setAttribute('href', ['#pause', '#play', '#again'][k]);
    }
    function hold(v) {
      if (held === v) return;
      held = v; if (cord) cord.hold(v);
      ptr.getAnimations().forEach((a) => (v ? a.pause() : a.play()));
      control();
    }

    /* the limit, opened by « Change » */
    const limit = document.createElement('div');
    limit.className = 'limit';
    limit.innerHTML = '<span id="limit-label"></span><div class="limit__set" role="group" aria-labelledby="limit-label"></div>';
    // on the narrowest phones the unit goes to the label, and the three figures keep their size
    limit.firstElementChild.innerHTML = `${STORY.limit}<i class="limit__unit"></i>`;
    const amount = (s) => s.replace(/([ \u00a0](?:€|e-?mails?))?$/, '<i>$1</i>');
    limit.hidden = true;
    whyRow.after(limit);
    const set = limit.lastElementChild;
    [0, 1, 2].forEach((i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', () => pick(i));
      set.append(b);
    });
    function showLimit(v) {
      changeBtn.setAttribute('aria-expanded', v);
      limit.hidden = !v; whyEl.setAttribute('aria-live', v ? 'polite' : 'off');
      layout();
    }
    // a raised limit: the reason, the step the skill learns from it, and the answer
    let raised = 0;
    function lift(i) {
      const l = STORY[team].limits[i];
      whyEl.getAnimations().forEach((a) => a.cancel());
      stepEl.style.minHeight = `${stepEl.offsetHeight}px`;      // shorter than the step it replaces: the pocket keeps its size
      whyName.textContent = STORY.limit; whyEl.textContent = l; stepEl.textContent = STORY.asks(TEAMS[team].who, l);
      return STORY.lifted(l);
    }
    function mark(i) { [...set.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
    changeBtn.addEventListener('click', () => { touched = true; const v = limit.hidden; showLimit(v); if (v) set.children[0].focus({ preventScroll: true }); });

    /* the thread */
    const canvas = threadCanvas(section);
    let cord = null, off = false;
    // made once the silk is on screen, so the two never wait for each other on the graphics card
    const begin = () => {
      if (cord || off) return;
      try { cord = new Thread.Thread(canvas); cord.still = reduced(); } catch (e) { off = true; canvas.remove(); stage(); return; }
      setTimeout(() => { layout(); canvas.hidden = false; if (reduced()) return; play(); setTimeout(follow, 500); }, 80);
    };
    let lead = false, tail = false, first = 0;                    // whether the margins are wide enough to come down one and leave by the other

    function layout() {
      if (!cord || !grid.offsetWidth) return;
      const { curve, line } = Thread;
      const W = main.offsetWidth, silk = $('.hero'), S = restBox(section, main), now = restBox($('.now', silk), main);
      const P0 = restBox(grid, main), narrow = innerWidth <= 900, side = narrow ? 0 : Math.min(40, P0.x - 12);
      lead = side >= 26; tail = lead;
      // the canvas goes up over the silk, to the fold the thread is drawn from, beside the card of the running job
      const born = lead ? now.y + now.h - 40 : P0.y - 20, up = Math.ceil(S.y - born + 40);
      const X = (el) => { const b = restBox(el, main); b.y -= S.y - up; b.r = b.x + b.w; b.b = b.y + b.h; b.cx = b.x + b.w / 2; b.cy = b.y + b.h / 2; return b; };
      const panel = X(grid), F = X(flow), A = ranks.map(X), card = X(approve), hole = X(eye), sk = X(added), hm = X(hem), next = X($('.bolts')), top0 = S.y - up;
      const x0 = narrow ? 0 : Math.max(0, Math.floor(panel.x - side - 24)), x1 = narrow ? W : Math.min(W, Math.ceil(panel.r + (lead ? 170 : side + 24)));
      canvas.style.top = `${-up}px`; canvas.style.left = `${x0}px`;
      cord.size(x0, x1 - x0, Math.ceil(tail ? next.y + 8 : hm.b + 4));

      // three picks: across under the agents, back through the card and the skill, across again along the hem. On a phone each
      // agent has its own line, and the thread turns outside the screen
      const xl = narrow ? -14 : panel.x, xr = narrow ? W + 14 : panel.r, y = narrow ? A.map((a) => a.b - .5) : [0, 1, 2].map(() => F.b - .5);
      const lx = panel.x - side, dx = panel.r + side, R = 52, hx = hole.cx, hy = hole.cy, yh = hm.y + (narrow ? 13 : 15);
      const round = (x, a, b, d) => curve([x, a], [x + d * 24, a], [x + d * 24, b], [x, b]);
      const legs = [];
      if (lead) {
        // drawn out of the lit fold beside the cards, first along the yarns of the cloth, then down by its own weight; under
        // the tools it crosses the whole page, and goes down the other margin
        const out = X($('.marquee', main)), h2 = X($('.h2', section)), born0 = born - top0, nb = now.y + now.h - top0;
        const sx = Math.min(W - 4, now.x + now.w + 96), yl = out.b + 6, ys = Math.max(yl + 60, h2.y + 6);
        const pts = [...curve([sx, born0], [sx - (sx - dx) * .62, born0 + (sx - dx) * .15], [dx, born0 + 30], [dx, born0 + 84]), ...line([dx, born0 + 84], [dx, yl]).slice(1),
          ...curve([dx, yl], [dx, yl + (ys - yl) * .8], [lx, yl + (ys - yl) * .2], [lx, ys]).slice(1), ...line([lx, ys], [lx, y[0] - R]).slice(1),
          ...curve([lx, y[0] - R], [lx, y[0] - 14], [lx + 14, y[0]], [xl, y[0]]).slice(1)];
        legs.push({ id: 'lead', pts, fray: 124, open: 7 });
        birth = [sx, born0 + top0 - silk.offsetTop];
        lead = { y0: born0, hang: out.y + 10, end: nb };
      } else legs.push({ id: 'lead', pts: line([xl, y[0]], [xl + 2, y[0]]) });
      if (narrow) {
        first = 0;
        legs.push({ id: 'a1', pts: line([xl, y[0]], [xr, y[0]]) });
        legs.push({ id: 'a2', pts: [...round(xr, y[0], y[1], 1), ...line([xr, y[1]], [xl, y[1]]).slice(1)] });
        legs.push({ id: 'a3', pts: [...round(xl, y[1], y[2], -1), ...line([xl, y[2]], [xr, y[2]]).slice(1)] });
        legs.push({ id: 'ask', gap: 90, stop: true, pts: line([xr, hy], [hx, hy]) });
        legs.push({ id: 'skill', gap: hx + 90, pts: line([xr, sk.cy], [sk.r, sk.cy]) });
        legs.push({ id: 'turn', gap: sk.w, pts: line([sk.x, sk.cy], [xl, sk.cy]) });
      } else {
        const xs = [xl, A[1].x - 12, A[2].x - 12, xr];
        first = (A[0].x - xl) / (xs[1] - xl);
        [0, 1, 2].forEach((i) => legs.push({ id: `a${i + 1}`, pts: line([xs[i], y[0]], [xs[i + 1], y[0]]) }));
        const r = Math.min(R, (hy - y[0]) / 2.2), q = Math.min(R, (yh - sk.cy) / 2.2);
        legs.push({ id: 'ask', stop: true, pts: [...curve([xr, y[0]], [dx - 14, y[0]], [dx, y[0] + 14], [dx, y[0] + r]), ...line([dx, y[0] + r], [dx, hy - r]).slice(1), ...curve([dx, hy - r], [dx, hy - 14], [dx - 14, hy], [Math.min(card.r + 2, dx - 20), hy]).slice(1), ...line([Math.min(card.r + 2, dx - 20), hy], [hx, hy]).slice(1)] });
        legs.push({ id: 'skill', gap: hx - card.x, pts: line([card.x, sk.cy], [sk.r, sk.cy]) });
        legs.push({ id: 'turn', gap: sk.w, pts: [...curve([sk.x, sk.cy], [lx + 12, sk.cy], [lx, sk.cy + 12], [lx, sk.cy + q]), ...line([lx, sk.cy + q], [lx, yh - q]).slice(1), ...curve([lx, yh - q], [lx, yh - 14], [lx + 12, yh], [panel.x, yh]).slice(1)] });
      }
      // and the hem, sewn from one end to the other
      const xa = narrow ? 0 : panel.x, xb = narrow ? W : panel.r, xh = narrow ? xb : xa + Math.floor((xb - xa + 9) / 28) * 28 - 9;      // whole stitches only
      legs.push({ id: 'hem', gap: narrow ? 30 : 9, sew: [28, 19], pts: line([xa, yh], [xh, yh]) });
      // then down the margin, and under the first bolt
      if (tail) legs.push({ id: 'tail', gap: 9, pts: [...curve([xh + 9, yh], [dx - 14, yh], [dx, yh + 14], [dx, yh + R + 8]), ...line([dx, yh + R + 8], [dx, next.y + 5]).slice(1)] });
      cord.route(legs);
      if (cord.still) cord.set(answered ? cord.at(tail ? 'tail' : 'hem') : cord.at('ask'), answered ? 1 : 0);
      follow();
    }

    // the thread keeps pace with the reader down to the scene, and again after it; it never goes back up
    const down = (leg, part) => cord.down(leg, innerHeight * part - canvas.getBoundingClientRect().top);
    function follow() {
      if (!cord || cord.still || phase === 'on') return;
      const leg = phase === 'end' ? tail && 'tail' : lead && 'lead';
      if (!leg) return;
      // it never stops in the middle of the hem: the job told, it goes on past the bottom of the window
      const box = hem.getBoundingClientRect(), far = box.bottom + 40 > innerHeight * .8 && box.top < innerHeight * .8 ? 1.05 : .8;
      const P = leg === 'lead' ? Math.max(Math.min(down(leg, .7), cord.at('lead')), cord.down('lead', lead.hang)) : Math.min(down(leg, far), cord.at('tail'));
      if (P > cord.goal + 1) { const first = !cord.goal; if (leg === 'tail') cord.skip(cord.at('hem')); cord.skip(down(leg, 0)); cord.pull(P, first ? 640 : 2600); if (leg === 'tail') cord.reach(cord.at('tail') - 2).then(() => dispatchEvent(new Event('weft:handed'))); }
    }

    // the report, word by word: each one is printed as the needle passes over it
    function draft() { hem.classList.add('is-draft'); printed.classList.remove('is-blank'); [when.textContent, printed.textContent] = STORY.draft; }
    function print(text, blank) {
      when.textContent = TEAMS[team].rtime;
      printed.innerHTML = text.split(' ').map((w) => `<i>${w}</i>`).join(' ');
      printed.classList.toggle('is-blank', !!blank);
    }
    function fill(name) {
      const t = TEAMS[name];
      $$('[data-k]', grid).forEach((el) => { const v = t[el.dataset.k]; if (v != null) el.textContent = v; });
      $$('[data-ki]', grid).forEach((el) => el.setAttribute('href', `#i-${ICONS[name][el.dataset.ki]}`));
      [...set.children].forEach((b, i) => { b.innerHTML = amount(STORY[name].limits[i]); });
      limit.classList.toggle('has-unit', !!STORY[name].unit); $('i', limit.firstElementChild).textContent = STORY[name].unit || '';
      mark(0); stepEl.style.minHeight = '';
      if (raised && name === team) doneEl.textContent = lift(raised);
    }

    // each team's copy has its own length: every part keeps the height of its longest version, so switching teams never
    // moves the page below
    let reserved = '';
    function reserve() {
      const size = `${grid.clientWidth} ${innerHeight <= 760}`;      // a short window has its own spacing
      if (!grid.clientWidth || size === reserved) return;
      reserved = size;
      const open = !limit.hidden, parts = [said, row, approve, skillCard, hem], max = parts.map(() => 0), own = innerWidth <= 900;    // one column: an empty reserve would open a hole
      parts.forEach((c) => { c.style.minHeight = ''; c.style.alignSelf = 'start'; });
      Object.keys(TEAMS).forEach((name) => {
        if (own && name !== team) return;
        fill(name);
        [true, false].forEach((v) => { limit.hidden = !v; parts.forEach((c, i) => { max[i] = Math.max(max[i], c.offsetHeight); }); });
      });
      fill(team);
      parts.forEach((c, i) => { c.style.alignSelf = ''; c.style.minHeight = `${max[i]}px`; });
      // measuring wrote the final texts: put back what the story shows right now
      if (phase === 'on') {
        if (hem.classList.contains('is-draft')) draft();
        if (!skillCard.classList.contains('is-added')) { ver.textContent = String(+TEAMS[team].ver - 1); keep(noteEl, TEAMS[team].note, STORY[team].used); }
      } else stage();
      showLimit(open);
    }

    /* the state everything starts from: all of it readable, nothing done yet */
    let answered = false, touched = false, say = null, phase = 'wait';
    function stage() {
      if (phase !== 'wait' || answered) return;
      const still = reduced() || off;      // no thread to follow: the agents have done their part, and the request waits
      states.forEach((s) => { s.textContent = still ? T.done : T.waiting; s.classList.toggle('is-work', !still); s.classList.toggle('is-idle', !still); });
      approve.classList.remove('is-done');
      headEl.textContent = HEAD; whyName.textContent = WHY; doneEl.style.minHeight = '';
      skillCard.classList.add('is-before'); skillCard.classList.remove('is-added', 'is-in');
      ver.textContent = String(+TEAMS[team].ver - 1);
      keep(noteEl, TEAMS[team].note, STORY[team].used);
      draft();
    }
    // a line keeps the room of the one that will replace it, so nothing moves under the thread
    function keep(el, then, now) {
      el.style.minHeight = '';
      el.textContent = then; const h = el.offsetHeight;
      el.textContent = now; el.style.minHeight = `${Math.max(h, el.offsetHeight)}px`;
    }

    /* the answer: the visitor's, or the demo hand's when nobody presses */
    function accept(text) {
      if (answered) return;
      answered = true; hold(false);
      if (text) { doneEl.style.minHeight = `${doneEl.offsetHeight}px`; doneEl.textContent = text; }
      const held = approve.contains(document.activeElement);
      showLimit(false);
      headEl.textContent = text ? STORY.within : T.approved; // at once, under the finger: a fade here cost the first press a long frame
      approve.classList.remove('is-asking');
      approve.classList.add('is-done');
      if (held) { doneEl.tabIndex = -1; doneEl.focus({ preventScroll: true }); }     // the buttons are gone: the keyboard stays with the answer
      if (cord && phase === 'on') cord.max = 2400;
      if (say) say();
      if (reduced() || off) finish();
    }
    function finish() {
      token++; answered = true; phase = 'end'; hold(false); focus(null); control();
      // a word on its way out would write itself after this one
      [...states, ver, noteEl].forEach((s) => s.getAnimations().forEach((a) => a.cancel()));
      states.forEach((s) => { s.textContent = T.done; s.classList.remove('is-work', 'is-idle'); });
      approve.classList.remove('is-asking');
      if (!approve.classList.contains('is-done')) { approve.classList.add('is-done'); headEl.textContent = T.approved; }
      skillCard.classList.remove('is-before', 'is-in', 'is-added'); ver.textContent = TEAMS[team].ver; noteEl.textContent = TEAMS[team].note;
      hem.classList.remove('is-draft'); print(TEAMS[team].r1);
      if (cord) cord.set(cord.at(cord.still && tail ? 'tail' : 'hem'), 1);
      follow();
    }
    approveBtn.addEventListener('click', () => { touched = true; accept(); });
    function pick(i) {
      touched = true; mark(i);
      const s = STORY[team];
      if (i >= s.covers) setTimeout(() => { if (answered) return; raised = i; accept(lift(i)); }, reduced() ? 0 : 260);
      else if (team !== 'revenue') swapText(whyEl, i ? STORY.above(s.limits[i]) : TEAMS[team].why);
    }

    /* who is on screen: each part of the story waits for its place, and never holds back a reader who is already past it */
    const seen = new Map();
    const watch = new IntersectionObserver((es) => es.forEach((e) => {
      const s = seen.get(e.target); s.vis = e.isIntersecting; s.on = e.boundingClientRect.top < 60 || e.isIntersecting && (e.intersectionRatio >= .54 || e.intersectionRect.height > innerHeight * .5);
      if (s.on) s.q.splice(0).forEach((f) => f());
      if (lit) light();
    }), { threshold: [0, .25, .4, .55, .7], rootMargin: '-60px 0px 0px 0px' });
    [flow, approve, skillCard, hem].forEach((el) => { seen.set(el, { on: false, vis: false, q: [] }); watch.observe(el); });
    // a jump right over a place never makes it cross the window: while the story waits for one, the scroll looks too
    addEventListener('scroll', () => seen.forEach((s, el) => { if (s.q.length && el.getBoundingClientRect().top < 60) { s.on = true; s.q.splice(0).forEach((f) => f()); } }), { passive: true });
    // the story waits for its next place with everything lit
    const inView = (el) => new Promise((go) => { const s = seen.get(el); if (s.on) go(); else { focus(null); s.q.push(go); } });
    // a rest in the story, for the eye: it stops with the rest when the demo is paused
    async function beat(ms, live) { for (let left = ms; left > 0 && live() && phase === 'on';) { await sleep(50); if (!held) left -= 50; } }
    // read past before its end, the story is told: nobody comes back to a job left hanging
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && e.boundingClientRect.bottom < 170 && phase !== 'end' && cord && !cord.still) finish(); }, { rootMargin: '-160px 0px 0px 0px' }).observe(grid);

    async function play() {
      const tok = ++token, live = () => tok === token;
      phase = 'wait'; touched = false;      // an answer given before the thread arrives stands
      const answer = new Promise((go) => { say = go; });
      stage();
      if (!cord || reduced()) return;
      const quick = (v) => (answered ? Math.max(v, 2400) : v);
      await inView(flow); if (!live()) return;
      phase = 'on'; focus(flow); control();
      if (lead) cord.skip(down('lead', 0));
      // under one agent after the other, three quarters of a second each: it starts as the thread turns towards it, and is done
      // once it has passed
      const pace = cord.leg('a2').len / .75;
      cord.pull(cord.at('a3'), quick(first ? 1900 : pace));
      if (first) { await cord.reach(cord.at('a1', .06)); if (!live()) return; cord.max = quick(pace); }
      for (let i = 0; i < 3; i++) {
        await cord.reach(cord.at(`a${i + 1}`, i ? .06 : first)); if (!live()) return;
        swapText(states[i], T.working); states[i].classList.remove('is-idle'); cord.max = quick(pace);
        await cord.reach(cord.at(`a${i + 1}`, .9)); if (!live()) return;
        states[i].classList.remove('is-work'); swapText(states[i], T.done);
      }
      // it stops at the request, tight, until someone answers
      cord.pull(cord.at('ask'), quick(1100));
      await cord.reach(cord.at('a3') + 90); if (!live()) return;      // the last agent is read as done first
      focus(approve);
      await cord.reach(cord.at('ask') - 6); if (!live()) return;
      if (!answered) {
        approve.classList.add('is-asking');
        let left = 2600;
        (async () => {
          while (left > 0) { await sleep(200); if (!live() || answered) return; if (!document.hidden && !held && seen.get(approve).on) left -= 200; if (touched) { left = 9000; touched = false; } }
          await press(live);
        })();
        await answer; if (!live()) return;
      }
      // let go: the thread gives, slides through the eyelet, brings the correction to its pocket and sews it down
      cord.loosen(1);
      await inView(skillCard); if (!live()) return;
      cord.pull(cord.at('turn', .02), 980);
      await cord.reach(cord.at('skill', 0) - 120); if (!live()) return;
      focus(skillCard);
      await cord.reach(cord.at('skill') - 90); if (!live()) return;
      skillCard.classList.add('is-in');
      await cord.reach(cord.at('skill') + 40); if (!live()) return;
      skillCard.classList.add('is-added'); swapText(ver, TEAMS[team].ver); swapText(noteEl, TEAMS[team].note);
      await cord.reach(cord.at('turn', .01)); if (!live()) return;
      await beat(700, live); if (!live()) return;
      await inView(hem); if (!live()) return;
      // out on the other side, down the margin, and the hem
      cord.pull(cord.at('hem'), 2600); focus(hem);
      swapOut(printed);
      await cord.reach(cord.at('hem', 0) - 60); if (!live()) return;
      print(TEAMS[team].r1, true); hem.classList.remove('is-draft'); cord.max = 1180;
      const words = $$('i', printed), at0 = grid.getBoundingClientRect(), hemLeg = cord.leg('hem');
      const marks = words.map((w) => (w.getBoundingClientRect().left - at0.left + 30) / at0.width);
      printed.classList.remove('is-blank'); words.forEach((w) => { w.style.opacity = 0; });
      for (let i = 0; i < words.length; i++) {
        await cord.reach(hemLeg.from + hemLeg.len * Math.min(.97, marks[i])); if (!live()) return;
        words[i].style.opacity = '';
      }
      await cord.reach(cord.at('hem') - 8); if (!live()) return;
      skillCard.classList.remove('is-before', 'is-in', 'is-added');
      phase = 'end'; focus(null); control();
      follow();
    }
    function swapOut(el) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: EASE }); }
    async function press(live) {
      const c = approve.getBoundingClientRect(), b = approveBtn.getBoundingClientRect();
      const x1 = b.left - c.left + b.width * .55, y1 = b.top - c.top + b.height * .5;
      const a = ptr.animate([
        { transform: `translate(${x1 + 80}px, ${y1 + 70}px)`, opacity: 0 },
        { transform: `translate(${x1 + 64}px, ${y1 + 54}px)`, opacity: 1, offset: .2 },
        { transform: `translate(${x1}px, ${y1}px)`, opacity: 1 },
      ], { duration: 1000, easing: EASE, fill: 'forwards' });
      await a.finished.catch(() => {});
      if (live() && !answered) {
        approveBtn.classList.add('is-press');
        await sleep(170); approveBtn.classList.remove('is-press');
        if (live()) accept();
      }
      const o = ptr.animate([{ transform: `translate(${x1}px, ${y1}px)`, opacity: 1 }, { transform: `translate(${x1 + 24}px, ${y1 + 30}px)`, opacity: 0 }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' });
      a.cancel();
      o.finished.then(() => o.cancel(), () => {});
    }

    // arrived from the page in the other language: the same service is open
    let kept = '';
    try { kept = sessionStorage.getItem('weft-team'); sessionStorage.removeItem('weft-team'); } catch (e) { /* it opens on the first one */ }
    if (TEAMS[kept] && document.documentElement.classList.contains('is-twin')) {
      $$('[role="tab"]', tabs).forEach((t, i) => {
        const on = t.dataset.team === kept;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        if (on) { tabs.style.setProperty('--i', i); grid.setAttribute('aria-labelledby', t.id); }
      });
      team = kept; fill(team);
    }
    addEventListener('pagehide', () => { try { sessionStorage.setItem('weft-team', team); } catch (e) { /* no storage here */ } });

    stage();
    document.fonts.ready.then(() => { reserve(); new ResizeObserver(reserve).observe(grid); addEventListener('resize', layout); });
    addEventListener('scroll', follow, { passive: true });
    const silk = $('canvas[data-loom="hero"]');
    cue.then(() => { silk?.addEventListener('loom:shown', () => setTimeout(begin, 700), { once: true }); setTimeout(begin, reduced() ? 0 : 2400); });

    async function tell(name) {
      const told = phase !== 'wait';
      team = name; token++; phase = 'swap'; hold(false); focus(cord && !reduced() ? flow : null);
      const tok = token;
      const swap = () => {
        raised = 0; showLimit(false); fill(name); answered = false; phase = 'wait'; approve.classList.remove('is-asking'); stage();
        if (innerWidth <= 900) { reserved = ''; reserve(); } else layout();
      };
      if (reduced()) { swap(); return; }
      // the lines leave while the thread winds back to the first agent; what is above it stays drawn
      section.classList.add('is-swap');
      if (cord && told) { cord.loosen(0); cord.back(cord.at('lead')); }
      await sleep(280); if (tok !== token) return;
      swap();
      section.classList.remove('is-swap');
      await sleep(260); if (tok !== token) return;
      play();
    }
    segmented(tabs, (i, tab) => { if (tab.dataset.team === team) return; grid.setAttribute('aria-labelledby', tab.id); tell(tab.dataset.team); });
    replay.addEventListener('click', () => { if (phase === 'end') tell(team); else hold(!held); });
  }

  /* ---------- The way back: out from under the first bolt, over the second, under the third, down the questions, across
     the page, and into the silk, where it frays and weaves the name ---------- */
  function home() {
    const bolts = $$('[data-bolt]'), host = $('.closing'), word = $('.label', host), faq = $('.faq__list');
    if (!bolts.length || !host) return;
    let cord = null, over = false;
    const weave = () => { if (!over) { over = true; Loom.weave?.($('canvas[data-loom="label"]')); } };
    // the word never waits for the thread: read for a second and a half, it is woven all the same
    let timer = 0, near = false;
    new IntersectionObserver(([e], o) => {
      clearTimeout(timer); near = e.isIntersecting; if (near) follow();
      if (e.isIntersecting) timer = setTimeout(() => { weave(); o.disconnect(); }, reduced() ? 0 : cord && cord.side ? 1500 : 250);
    }, { threshold: .45 }).observe(word);
    const canvas = threadCanvas(document.body);
    const pos = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, r: r.right, b: r.bottom + scrollY }; };
    function layout() {
      const { curve, line } = Thread, W = document.documentElement.clientWidth, B = bolts.map(pos), F = pos(faq), L = pos(word), side = Math.min(40, F.x - 12);
      const on = innerWidth > 900 && side >= 26;
      canvas.hidden = !on;
      if (!on) { if (cord) cord.side = 0; return; }
      if (!cord) { try { cord = new Thread.Thread(canvas); } catch (e) { canvas.remove(); removeEventListener('resize', layout); return; } cord.still = reduced(); }
      cord.side = side;
      const top = Math.floor(B[0].b) - 10, dx = F.r + side, lx = F.x - side, x0 = Math.max(0, Math.floor(lx - 24)), H = pos(host);
      canvas.style.top = `${top}px`; canvas.style.left = `${x0}px`;
      const ye = L.y + (L.b - L.y) * .52, end = [L.x + (L.r - L.x) * .035, ye];
      cord.size(x0, Math.min(W, Math.ceil(dx + 24)) - x0, Math.ceil(ye - top + 30));
      const y = (v) => v - top, ya = y(F.b) - 6, yb = Math.max(ya + 90, y(H.y) + 20);
      const Q = $('.qa'), q = pos(Q), cs = getComputedStyle(Q), qi = parseFloat(cs.paddingTop), qo = parseFloat(cs.paddingBottom);
      cord.day = [y(q.y) + qi * .3, y(q.y) + qi * .9, y(q.b) - qo * .9, y(q.b) - qo * .3];
      cord.route([
        { id: 'over', pts: line([dx, y(B[0].b) - 3], [dx, y(B[2].y) + 4]) },
        { id: 'faq', gap: B[2].b - B[2].y - 8, back: 150, open: 7, pts: [...line([dx, y(B[2].b) - 3], [dx, ya]), ...curve([dx, ya], [dx, ya + (yb - ya) * .8], [lx, ya + (yb - ya) * .2], [lx, yb]).slice(1),
          ...line([lx, yb], [lx, y(ye) - 150]).slice(1), ...curve([lx, y(ye) - 150], [lx, y(ye) - 50], [lx + 8, y(ye) - 8], [end[0], y(ye)]).slice(1)] },
      ]);
      if (cord.still) cord.set(cord.at('faq'), 1);
      follow();
    }
    function follow() {
      if (!cord || !cord.side || cord.still || !handed()) return;
      const r = canvas.getBoundingClientRect();
      if (r.top > innerHeight) return;
      const leg = innerHeight * .8 - r.top < cord.leg('over').xy[cord.leg('over').n * 4 + 1] ? 'over' : 'faq', at = (part) => cord.down(leg, innerHeight * part - r.top);
      // once the word is on screen, the thread runs to it
      const last = scrollY + innerHeight > document.documentElement.scrollHeight - 160 || near;
      const P = last ? cord.at('faq') : at(.78);
      if (P > cord.goal + 1) { cord.skip(at(0)); cord.pull(P, 2600); if (last) cord.reach(cord.at('faq') - 40).then(weave); }
    }
    const go = () => { layout(); addEventListener('weft:handed', follow); addEventListener('resize', layout); addEventListener('scroll', follow, { passive: true }); new ResizeObserver(() => layout()).observe($('#main')); };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); document.fonts.ready.then(go); } }, { rootMargin: '900px 0px' }).observe($('.pricing'));
  }

  /* ---------- Pointer light: the silk sheen on woven buttons ---------- */
  function pointerLight() {
    if (!matchMedia('(hover: hover)').matches) return;
    let raf = 0, ev = null;
    const apply = () => {
      raf = 0;
      const e = ev;
      if (!e || !(e.target instanceof Element)) return;
      const w = e.target.closest('.weave');
      if (w) {
        const r = w.getBoundingClientRect();
        w.style.setProperty('--mx', `${Math.round(((e.clientX - r.left) / r.width) * 100)}%`);
        w.style.setProperty('--my', `${Math.round(((e.clientY - r.top) / r.height) * 100)}%`);
      }
    };
    document.addEventListener('pointermove', (e) => { ev = e; if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
    document.addEventListener('pointerout', (e) => {
      const w = e.target instanceof Element && e.target.closest('.weave');
      if (w && !w.contains(e.relatedTarget)) { w.style.removeProperty('--mx'); w.style.removeProperty('--my'); }
    });
  }

  /* ---------- Eyelets: the arrow always threads through in one direction, in and out ---------- */
  function eyelets() {
    $$('.weave').forEach((btn) => {
      const eye = $('.weave__eye', btn);
      if (!eye) return;
      let [a, b] = $$('svg', eye);
      let busy = false, queued = false;
      const run = () => {
        if (reduced()) return;
        if (busy) { queued = true; return; }
        busy = true;
        const o = { duration: 640, easing: PULL, fill: 'forwards' };
        const out = a.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(30px)' }], o);
        const inn = b.animate([{ transform: 'translateX(-30px)' }, { transform: 'translateX(0px)' }], o);
        Promise.all([out.finished, inn.finished]).then(() => {
          a.style.transform = 'translateX(-30px)';
          b.style.transform = 'translateX(0px)';
          out.cancel(); inn.cancel();
          [a, b] = [b, a];
          busy = false;
          if (queued) { queued = false; run(); }
        }, () => { busy = false; });
      };
      btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') run(); });
      btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') run(); });
    });
  }

  /* ---------- Footer: over the woven word the pointer becomes a thimble that presses the silk ---------- */
  function thimble() {
    const label = $('.label'), canvas = $('canvas[data-loom="label"]');
    if (!label || reduced() || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(forced-colors: active)').matches) return;
    const el = document.createElement('div');
    el.className = 'thimble';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="thimble__ring"></span><span class="thimble__dot"></span>';
    el.hidden = true;   // out of the layout until the pointer first reaches the word, and again once it has faded
    document.body.append(el);
    const ring = el.firstElementChild, dot = el.lastElementChild;
    const REST = .3;
    const st = { x: 0, y: 0, rx: 0, ry: 0, vx: 0, vy: 0, s: REST, sv: 0, d: 1, on: false, down: false, raf: 0, t: 0 };
    const frame = (now) => {
      const dt = Math.min(.034, st.t ? (now - st.t) / 1000 : 1 / 60);
      st.t = now;
      // the ring trails the pointer on a critically damped spring; its size on a slightly lively one
      const w = 24;
      st.vx += (w * w * (st.x - st.rx) - 2 * w * st.vx) * dt;
      st.vy += (w * w * (st.y - st.ry) - 2 * w * st.vy) * dt;
      st.rx += st.vx * dt; st.ry += st.vy * dt;
      const goal = st.on ? (st.down ? .62 : 1) : REST;
      const ws = 19, zeta = .66;
      st.sv += (ws * ws * (goal - st.s) - 2 * zeta * ws * st.sv) * dt;
      st.s += st.sv * dt;
      st.d += ((st.down ? 1.7 : 1) - st.d) * (1 - Math.exp(-dt / .07));
      // speed stretches the ring along its path, like a bead of liquid
      const sp = Math.hypot(st.vx, st.vy), k = Math.min(sp / 3400, .18), a = Math.atan2(st.vy, st.vx);
      ring.style.transform = `translate3d(${st.rx.toFixed(2)}px, ${st.ry.toFixed(2)}px, 0) rotate(${a.toFixed(3)}rad) scale(${(st.s * (1 + k)).toFixed(4)}, ${(st.s * (1 - k * .7)).toFixed(4)})`;
      dot.style.transform = `translate3d(${st.x}px, ${st.y}px, 0) scale(${st.d.toFixed(3)})`;
      const idle = !st.on && Math.abs(st.s - REST) < .01 && Math.abs(st.sv) < .05 && sp < 2;
      if (idle) el.hidden = true;
      st.raf = idle ? 0 : requestAnimationFrame(frame);
    };
    const start = () => { if (!st.raf) { st.t = 0; st.raf = requestAnimationFrame(frame); } };
    const enter = (e) => {
      if (e.pointerType !== 'mouse' || st.on) return;
      if (!st.raf) { st.x = st.rx = e.clientX; st.y = st.ry = e.clientY; st.vx = st.vy = 0; }
      st.on = true;
      if (el.hidden) { el.hidden = false; el.offsetWidth; }
      el.classList.add('is-on');
      label.classList.add('is-thimble');
      start();
    };
    const leave = () => {
      if (!st.on) return;
      st.on = false; st.down = false;
      el.classList.remove('is-on');
      label.classList.remove('is-thimble');
      if (window.Loom) Loom.press(canvas, 1);
      start();
    };
    label.addEventListener('pointerenter', enter);
    label.addEventListener('pointerleave', leave);
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      st.x = e.clientX; st.y = e.clientY;
      if (!st.on && e.target instanceof Element && label.contains(e.target)) enter(e);
    }, { passive: true });
    label.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button) return;
      st.down = true;
      if (window.Loom) Loom.press(canvas, 1.6);
      start();
    });
    addEventListener('pointerup', () => {
      if (!st.down) return;
      st.down = false;
      if (window.Loom) Loom.press(canvas, 1);
      start();
    });
  }

  /* ---------- Demo dialog ---------- */
  const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MODES = T.modes;
  function demo() {
    const dlg = $('#demo');
    const form = $('#demo-form');
    if (!dlg || !form) return;
    const sets = $$('[data-dstep]', form);
    const marks = $$('.stepper li', form);
    const back = $('[data-back]', form), next = $('[data-next]', form);
    const doneBox = $('[data-done]', form), doneText = $('[data-done-text]', form);
    const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
    let k = 0, finished = false, opener = null, mode = MODES.demo, kind = 'demo';
    const steps = $('.stepper', form), intro = $('[data-intro]', form), body = $('.demo__body', form);
    // Safari stops a focused field at the very edge of what scrolls, its ring cut by the buttons; its label and its error come with it
    body.addEventListener('focusin', (e) => { if (e.target !== doneBox && e.target.matches(':focus-visible')) (e.target.closest('.field') || e.target).scrollIntoView({ block: 'nearest' }); });
    // the window takes the height of what it shows: it glides there from where it stood
    function morph(change, still) {
      if (!dlg.open || reduced()) { change(); return; }
      const a = dlg.offsetHeight; change();
      const b = dlg.offsetHeight, o = { duration: 460, easing: EASE };
      if (Math.abs(a - b) > 1) { dlg.style.overflow = 'hidden'; dlg.animate([{ height: `${a}px` }, { height: `${b}px` }], o).finished.catch(() => {}).then(() => { dlg.style.overflow = ''; }); }
      if (still) return;
      const now = finished ? doneBox : sets[k];
      now.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE });
    }
    function setMode(name) {
      kind = MODES[name] ? name : 'demo'; mode = MODES[kind];
      $('#demo-title').textContent = mode.title;
      $('[data-intro]', form).textContent = mode.intro;
      $('[data-when]', form).textContent = mode.when;
      if (!finished) show(k);
    }

    function show(i) {
      k = i;
      sets.forEach((f, j) => { f.hidden = j !== i; });
      marks.forEach((m, j) => {
        if (j === i) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current');
        m.classList.toggle('is-done', j < i);
      });
      back.hidden = i === 0;
      next.innerHTML = i < 2 ? `${T.next}${arrow}` : mode.go;
    }
    function reset() {
      form.reset(); finished = false; doneBox.hidden = true; steps.hidden = intro.hidden = false;
      $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
      $$('.field__err', form).forEach((el) => { el.textContent = ''; });
      $('.picks-err', form)?.remove();
      show(0);
    }
    function err(input, msg) {
      const box = $(`#${input.id}-err`);
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', box.id); box.textContent = msg; }
      else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); box.textContent = ''; }
      return !msg;
    }
    const FIELDS = [[$('#d-name'), (v) => !!v, T.errName], [$('#d-mail'), (v) => MAIL.test(v), T.errMail], [$('#d-co'), (v) => !!v, T.errCompany]];
    const check = ([el, right, msg]) => err(el, right(el.value.trim()) ? '' : msg);
    // a mistake goes away as soon as it is put right, never before the first try
    FIELDS.forEach((f) => f[0].addEventListener('input', () => { if (f[0].hasAttribute('aria-invalid') && f[1](f[0].value.trim())) morph(() => check(f), true); }));
    $('.picks', form).addEventListener('change', () => { const box = $('.picks-err', form); if (box && $('input[name="tools"]:checked', form)) morph(() => box.remove(), true); });
    function valid(i) {
      if (i === 0) {
        const ok = FIELDS.map(check);
        const first = FIELDS.map((f) => f[0])[ok.indexOf(false)];
        if (first) first.focus();
        return ok.every(Boolean);
      }
      if (i === 1) {
        const any = $$('input[name="tools"]:checked', form).length > 0;
        let box = $('.picks-err', form);
        if (!any) {
          if (!box) { box = document.createElement('p'); box.className = 'field__err picks-err'; box.setAttribute('role', 'alert'); $('.picks', form).after(box); }
          box.textContent = T.errTools;
          // it sits under the tools: on a short screen the list glides up to it, and the focus goes to the first tool still in view
          const from = body.scrollTop;
          box.scrollIntoView({ block: 'nearest' });
          const roof = body.getBoundingClientRect().top + 48, tools = $$('input[name="tools"]', form);
          (tools.find((el) => el.getBoundingClientRect().top >= roof) || tools.at(-1)).focus({ preventScroll: true });
          const to = body.scrollTop;
          if (to !== from && !reduced()) { body.scrollTop = from; body.scrollTo({ top: to, behavior: 'smooth' }); }
        } else box?.remove();
        return any;
      }
      return true;
    }
    function finish() {
      finished = true;
      sets.forEach((f) => { f.hidden = true; });
      marks.forEach((m) => { m.removeAttribute('aria-current'); m.classList.add('is-done'); });
      const name = $('#d-name').value.trim().split(/\s+/)[0];
      const slot = $('input[name="slot"]:checked', form)?.value || T.slot;
      doneText.textContent = mode.done(name, $('#d-mail').value.trim(), slot);
      doneBox.hidden = false; steps.hidden = intro.hidden = true;
      $('#demo-title').textContent = T.booked[kind];
      back.hidden = true;
      next.textContent = T.close;
      body.scrollTop = 0;
      doneBox.focus({ preventScroll: true });
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (finished) { dlg.close(); return; }
      let ok; morph(() => { ok = valid(k); if (ok) { if (k < 2) show(k + 1); else finish(); } });
      if (ok && !finished) { body.scrollTop = 0; $('input, textarea', sets[k])?.focus(); }
    });
    back.addEventListener('click', () => { if (k > 0) { morph(() => show(k - 1)); body.scrollTop = 0; $('input', sets[k])?.focus(); } });
    $('[data-close]', form).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { opener?.focus?.(); });
    $$('[data-demo]').forEach((b) => b.addEventListener('click', () => {
      opener = b;
      if (finished) reset();
      setMode(b.dataset.demo);
      document.documentElement.style.setProperty('--scrollbar', `${innerWidth - document.documentElement.clientWidth}px`);
      dlg.showModal();
      body.scrollTop = 0;
      requestAnimationFrame(() => $('input, textarea', sets[k])?.focus());
    }));
    show(0);
  }

  /* ---------- Header ---------- */
  function header() {
    const top = $('#top');
    if (!top) return;
    const on = () => top.classList.toggle('is-stuck', window.scrollY > 24);
    on();
    addEventListener('scroll', on, { passive: true });
    // one demo button per screen: the header's steps aside while the hero's, the Business plan's or the closing one
    // is in view below the bar, and comes back as soon as none is
    const cta = $('.top__cta', top);
    const mains = $$('.hero__cta, .bolt--pick [data-demo], .close [data-demo]');
    if (!cta || !mains.length || !('IntersectionObserver' in window)) return;
    const seen = new Set();
    const quiet = () => top.classList.toggle('is-quiet', seen.size > 0 && !cta.matches(':focus-visible'));
    const bar = top.offsetHeight;
    mains.forEach((b) => { const r = b.getBoundingClientRect(); if (r.bottom > bar && r.top < innerHeight) seen.add(b); });
    quiet();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      quiet();
    }, { rootMargin: `-${bar}px 0px 0px 0px` });
    mains.forEach((b) => io.observe(b));
    cta.addEventListener('blur', quiet);
  }

  looms();
  hero();
  scene();
  home();
  pointerLight();
  eyelets();
  thimble();
  demo();
  header();
})();
