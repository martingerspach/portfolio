/* Weft · landing behaviour */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const EASE = 'cubic-bezier(.22,.8,.24,1)';
  // arrived from the page in the other language: the entrances have been seen already
  const TWIN = document.documentElement.classList.contains('is-twin');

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
      waiting: 'Waiting', working: 'Working', done: 'Done',
      approve: 'Approve', approved: 'Approved', review: 'Review',
      planning: 'Planning the job…',
      pause: 'Pause the animation', play: 'Play the animation',
      jobs: [
        { title: 'Weekly churn review', steps: ['Listing cancellations in Stripe', 'Reading the last chats in Intercom', 'Drafting 4 win-back offers', 'Waiting for your approval'],
          ask: { q: 'Send 4 win-\u2060back offers?', who: 'Jo' }, result: '4 offers sent, review in #revenue', skill: 'Weekly churn review, version\u00a04' },
        { title: 'Contract renewals', steps: ['Reading 6 contracts in Drive', 'Checking usage in Stripe', 'Drafting renewal emails in Gmail'],
          result: '6 renewal drafts ready in Gmail' },
        { title: 'Refund requests', steps: ['Reading 9 tickets in Zendesk', 'Checking each order in Shopify', 'Preparing refunds in Stripe', 'Waiting for your approval'],
          ask: { q: 'Refund $64 on order #4463?', who: 'Sam' }, result: '9 tickets closed in Zendesk', skill: 'Refund requests, version\u00a05' },
        { title: 'Lead routing', steps: ['Reading 7 new sign-ups', 'Looking each one up in HubSpot', 'Assigning owners'],
          result: '7 sign-\u2060ups assigned in HubSpot' },
        { title: 'Invoice matching', steps: ['Reading 12 invoices in Gmail', 'Finding purchase orders in QuickBooks', 'Comparing the totals', 'Waiting for your approval'],
          ask: { q: 'Release $6,240 to 3\u00a0vendors?', who: 'Dana' }, result: '11 matched, 1 flagged', skill: 'Invoice matching, version\u00a08' },
      ],
      teams: {
        finance: {
          who: 'Dana', ask: 'Match this week’s invoices to their purchase orders. Flag anything off by more than 2%.',
          plan: 'Plan ready: 3 agents, 1 approval',
          a1: 'Reads 41 invoices', a2: 'Finds each purchase order', a3: 'Compares the totals',
          out: 'Payment batch for 38\u00a0invoices',
          atime: 'Dana at 7:04\u00a0AM', act: 'Release a payment batch of $18,420', to: '6 vendors, 38 invoices', why: 'Above your $5,000 limit', done: 'Approved by Dana at 9:14\u00a0AM, with one correction.',
          skill: 'invoice-matching', ver: '7', s1: 'Read new invoices sent to finance@', s2: 'Find each purchase order in QuickBooks', s3: 'Skip card payments under $50',
          s4: 'Compare totals with a 2% tolerance', s5: 'Post exceptions in #finance', note: 'Added at 9:14\u00a0AM, after Dana’s correction.',
          when: 'every weekday at 7:00 and 10:00\u00a0AM', rtime: '9:15\u00a0AM', chan: '#finance', r1: 'Matched 38 of 41 invoices. Three need a look.',
          l1a: 'Northwind Supply', l1b: '4.1% over', l2a: 'Halden & Co', l2b: 'No purchase order', l3a: 'Brightline', l3b: '2.6% over',
        },
        support: {
          who: 'Sam', ask: 'Handle refund requests under $200 the way our policy says, and send me anything unusual.',
          plan: 'Plan ready: 3 agents, 1 approval',
          a1: 'Reads 23 refund tickets', a2: 'Checks each order', a3: 'Prepares the refunds',
          out: 'Refund for order #4471',
          atime: 'Sam at 10:01\u00a0AM', act: 'Refund $86 on order #4471', to: 'Maya Lin, item arrived damaged', why: 'Above your $50 limit for refunds', done: 'Approved by Sam at 10:02\u00a0AM, with one correction.',
          skill: 'refund-requests', ver: '6', s1: 'Read new refund tickets in Zendesk', s2: 'Check the order and delivery in Shopify', s3: 'Ask for a photo when the package shows as delivered',
          s4: 'Refund in Stripe up to your limit', s5: 'Reply in the customer’s language', note: 'Added at 10:02\u00a0AM, after Sam’s correction.',
          when: 'every hour from 8:00\u00a0AM to 8:00\u00a0PM', rtime: '10:04\u00a0AM', chan: '#support', r1: 'Closed 20 of 23 refund requests. Three are still open.',
          l1a: 'Order #4502', l1b: '$240, over the limit', l2a: 'Order #4517', l2b: 'Waiting for a photo', l3a: 'Order #4498', l3b: 'Second refund this month',
        },
        revenue: {
          who: 'Jo', ask: 'List last week’s cancellations, find out why they left, and draft win-\u2060back offers for the best accounts.',
          plan: 'Plan ready: 3 agents, 1 approval',
          a1: 'Lists 12 cancellations', a2: 'Reads their last chats', a3: 'Drafts win-\u2060back offers',
          out: 'Win-back offers for 4 accounts',
          atime: 'Jo at 8:40\u00a0AM', act: 'Send win-\u2060back offers to 4 accounts', to: '$2,940 in annual revenue', why: 'Emails go out under your name', done: 'Approved by Jo at 8:41\u00a0AM, with one correction.',
          skill: 'churn-review', ver: '4', s1: 'List last week’s cancellations in Stripe', s2: 'Read the last conversations in Intercom', s3: 'Leave out accounts with an open ticket',
          s4: 'Group the reasons and draft offers', s5: 'Post the review in #revenue', note: 'Added at 8:41\u00a0AM, after Jo’s correction.',
          when: 'every Monday at 8:00\u00a0AM', rtime: '8:44\u00a0AM', chan: '#revenue', r1: '12 cancellations last week. Price came up most.',
          l1a: 'Price', l1b: '5 accounts', l2a: 'Missing integration', l2b: '4 accounts', l3a: 'Team changes', l3b: '3 accounts',
        },
      },
      // the story the thread tells: what waits for a person, the limit they can move, the run behind the report
      story: {
        ask: 'To approve', within: 'Within your limit', draft: 'Draft. It posts as soon as you approve.', limit: 'Ask me above', back: 'Back to the report',
        lifted: (l) => `Limit raised to ${l}. No approval needed.`, above: (l) => `Above your ${l} limit`,
        finance: { limits: ['$5,000', '$10,000', '$20,000'], covers: 2, used: 'Used 212 times.', log: [['7:00\u00a0AM', '41 invoices read in Gmail'], ['7:04\u00a0AM', '$18,420 waiting for Dana'], ['9:15\u00a0AM', 'Report posted in #finance']] },
        support: { limits: ['$50', '$100', '$200'], covers: 1, used: 'Used 640 times.', log: [['10:00\u00a0AM', '23 tickets read in Zendesk'], ['10:01\u00a0AM', '$86 waiting for Sam'], ['10:04\u00a0AM', 'Report posted in #support']] },
        revenue: { limits: ['0 emails', '5 emails', '20 emails'], unit: ' (emails)', covers: 1, used: 'Used 31 times.', log: [['8:00\u00a0AM', '12 cancellations read in Stripe'], ['8:40\u00a0AM', '4 offers waiting for Jo'], ['8:44\u00a0AM', 'Review posted in #revenue']] },
      },
      booked: { demo: 'Demo booked', trial: 'Trial started', sales: 'Call booked' },
      // the dialog says what the button that opened it promised
      modes: {
        demo: { title: 'Book a 30-\u2060minute demo', intro: 'Bring one job you repeat every week. We set it up with you during the call.',
          when: 'Pick a time, in your time zone', go: 'Book the demo', done: (n, m, s) => `Thanks, ${n}. If Weft were real, ${m} would now get an email confirming your demo on ${s}.` },
        trial: { title: 'Start your 14-day trial', intro: 'The trial is free and runs on your own tools. A 30-minute setup call connects them and your first job.',
          when: 'Pick a time for the setup call', go: 'Start the trial', done: (n, m, s) => `Thanks, ${n}. If Weft were real, ${m} would now get an email confirming the setup call on ${s}.` },
        sales: { title: 'Talk to sales', intro: 'Tell us about your setup. An engineer joins the first call to plan a deployment in your own cloud.',
          when: 'Pick a time for the first call', go: 'Book the call', done: (n, m, s) => `Thanks, ${n}. If Weft were real, ${m} would now get an email confirming the call on ${s}.` },
      },
      next: 'Next step', close: 'Close', slot: 'Tuesday at 10:00\u00a0AM',
      errName: 'Enter your name.', errMail: 'Enter a work email, like dana@northwind.com.', errCompany: 'Enter your company name.', errTools: 'Pick at least one tool.',
      newsErr: 'Enter a valid email address, like you@company.com.', newsDone: 'Thanks. This is a fictional product, so nothing was sent.',
    },
    fr: {
      orders: 'airtable',                  // QuickBooks is no longer sold in France
      rowTime: hourFr,
      step: (i, n) => `Étape ${i} sur\u00a0${n}`,
      asked: (who, m) => `Demandé à ${who} à ${hourFr(m)}`,
      waiting: 'En attente', working: 'En cours', done: 'Fait',
      approve: 'Valider', approved: 'Validé', review: 'Voir',
      planning: 'Préparation du plan…',
      pause: 'Mettre l’animation en pause', play: 'Relancer l’animation',
      jobs: [
        { title: 'Bilan des résiliations', steps: ['Relevé des résiliations dans Stripe', 'Lecture des échanges Intercom', 'Rédaction de 4\u00a0offres', 'Attend votre accord'],
          ask: { q: 'Envoyer 4\u00a0offres de reconquête\u00a0?', who: 'Jo' }, result: '4\u00a0offres envoyées, bilan publié', skill: 'Bilan des résiliations, version\u00a04' },
        { title: 'Contrats à renouveler', steps: ['Lecture de 6\u00a0contrats dans Drive', 'Contrôle de l’usage dans Stripe', 'Rédaction des e-mails dans Gmail'],
          result: '6\u00a0brouillons prêts dans Gmail' },
        { title: 'Remboursements', steps: ['Lecture de 9\u00a0tickets dans Zendesk', 'Contrôle des commandes Shopify', 'Préparation dans Stripe', 'Attend votre accord'],
          ask: { q: 'Rembourser 64\u00a0€ à\u00a0Léa\u00a0Morin\u00a0?', who: 'Sam' }, result: '9\u00a0tickets clos dans Zendesk', skill: 'Remboursements, version\u00a05' },
        { title: 'Nouveaux prospects', steps: ['Lecture de 7\u00a0inscriptions', 'Recherche dans HubSpot', 'Attribution aux commerciaux'],
          result: '7\u00a0contacts attribués dans HubSpot' },
        { title: 'Rapprochement des factures', steps: ['Lecture de 12\u00a0factures', 'Lecture des commandes', 'Comparaison des totaux', 'Attend votre accord'],
          ask: { q: 'Payer 6\u00a0240\u00a0€ à 3\u00a0fournisseurs\u00a0?', who: 'Dana' }, result: '12\u00a0factures, 1\u00a0à\u00a0vérifier', skill: 'Rapprochement des factures, version\u00a08' },
      ],
      teams: {
        finance: {
          who: 'Dana', ask: 'Peux-\u2060tu rapprocher les factures de la semaine et leurs bons de commande\u00a0? Signale-\u2060moi les écarts de plus de\u00a02\u00a0%.',
          plan: 'Plan prêt\u00a0: 3\u00a0agents, 1\u00a0validation',
          a1: 'Lit 41\u00a0factures', a2: 'Retrouve chaque bon de commande', a3: 'Compare les totaux',
          out: 'Virement groupé pour 38\u00a0factures',
          atime: 'à Dana, 7\u00a0h\u00a004', act: 'Lancer un virement groupé de\u00a018\u00a0420\u00a0€', to: '6\u00a0fournisseurs, 38\u00a0factures', why: 'Limite de 5\u00a0000\u00a0€ dépassée', done: 'Validé par Dana à 9\u00a0h\u00a014, avec une correction.',
          skill: 'rapprochement', ver: '7', s1: 'Lire les nouvelles factures reçues sur compta@', s2: 'Retrouver les commandes dans Airtable', s3: 'Ignorer les achats par carte de moins de 50\u00a0€',
          s4: 'Comparer les totaux, à\u00a02\u00a0%\u00a0près', s5: 'Signaler les écarts dans #finance', note: 'Étape ajoutée à 9\u00a0h\u00a014, après une correction de\u00a0Dana.',
          when: 'du lundi au vendredi, à\u00a07\u00a0h et à\u00a010\u00a0h', rtime: '9\u00a0h\u00a015', chan: '#finance', r1: '38\u00a0factures rapprochées sur\u00a041. Trois sont à vérifier.',
          l1a: 'Northwind Fournitures', l1b: '4,1\u00a0% de trop', l2a: 'Halden et Cie', l2b: 'Sans bon de commande', l3a: 'Brightline', l3b: '2,6\u00a0% de trop',
        },
        support: {
          who: 'Sam', ask: 'Traite les demandes de remboursement de moins de 200\u00a0€ selon nos règles, et envoie-\u2060moi ce qui sort de l’ordinaire.',
          plan: 'Plan prêt\u00a0: 3\u00a0agents, 1\u00a0validation',
          a1: 'Lit 23\u00a0demandes de remboursement', a2: 'Contrôle chaque commande', a3: 'Prépare les remboursements',
          out: 'Remboursement de la commande\u00a04471',
          atime: 'à Sam, 10\u00a0h\u00a001', act: 'Rembourser 86\u00a0€ sur la commande\u00a04471', to: 'Maya Lin, colis arrivé abîmé', why: 'Limite de 50\u00a0€ par remboursement dépassée', done: 'Validé par Sam à 10\u00a0h\u00a002, avec une correction.',
          skill: 'remboursements', ver: '6', s1: 'Lire les nouvelles demandes dans Zendesk', s2: 'Contrôler commande et livraison dans Shopify', s3: 'Demander une photo si le colis a été livré',
          s4: 'Rembourser dans Stripe jusqu’à votre limite', s5: 'Répondre dans la langue du client', note: 'Étape ajoutée à 10\u00a0h\u00a002, après une correction de\u00a0Sam.',
          when: 'toutes les heures, de\u00a08\u00a0h à\u00a020\u00a0h', rtime: '10\u00a0h\u00a004', chan: '#support', r1: '20\u00a0demandes closes sur\u00a023. Trois restent ouvertes.',
          l1a: 'Commande\u00a04502', l1b: '240\u00a0€, hors limite', l2a: 'Commande\u00a04517', l2b: 'Attend une photo', l3a: 'Commande\u00a04498', l3b: 'Deuxième demande du\u00a0mois',
        },
        revenue: {
          who: 'Jo', ask: 'Liste-\u2060moi les résiliations de la semaine passée, cherche pourquoi ces clients sont partis et rédige une offre de reconquête pour les meilleurs.',
          plan: 'Plan prêt\u00a0: 3\u00a0agents, 1\u00a0validation',
          a1: 'Liste 12\u00a0résiliations', a2: 'Lit les derniers échanges', a3: 'Rédige les offres de reconquête',
          out: 'Offres de reconquête pour 4\u00a0clients',
          atime: 'à Jo, 8\u00a0h\u00a040', act: 'Envoyer une offre de reconquête à\u00a04\u00a0clients', to: '2\u00a0940\u00a0€ de CA par an', why: 'E-mails envoyés à votre nom', done: 'Validé par Jo à 8\u00a0h\u00a041, avec une correction.',
          skill: 'bilan-resiliations', ver: '4', s1: 'Lister les résiliations de la semaine dans Stripe', s2: 'Lire les derniers échanges dans Intercom', s3: 'Écarter les clients qui ont un ticket ouvert',
          s4: 'Regrouper les motifs et rédiger les offres', s5: 'Publier le bilan dans #commercial', note: 'Étape ajoutée à 8\u00a0h\u00a041, après une correction de\u00a0Jo.',
          when: 'chaque lundi, à\u00a08\u00a0h', rtime: '8\u00a0h\u00a044', chan: '#commercial', r1: '12\u00a0résiliations la semaine passée. Le prix revient le plus souvent.',
          l1a: 'Prix', l1b: '5\u00a0clients', l2a: 'Intégration manquante', l2b: '4\u00a0clients', l3a: 'Changement d’équipe', l3b: '3\u00a0clients',
        },
      },
      story: {
        ask: 'À\u00a0valider', within: 'Sous votre limite', draft: 'Brouillon, publié dès votre accord.', limit: 'Votre limite', back: 'Revenir au compte rendu',
        lifted: (l) => `Limite relevée à ${l}. Votre accord n’est plus nécessaire.`, above: (l) => `Limite de ${l} dépassée`,
        finance: { limits: ['5\u00a0000\u00a0€', '10\u00a0000\u00a0€', '20\u00a0000\u00a0€'], unit: ', en\u00a0€', covers: 2, used: 'Utilisée 212\u00a0fois.', log: [['7\u00a0h', '41\u00a0factures lues dans Gmail'], ['7\u00a0h\u00a004', '18\u00a0420\u00a0€ à\u00a0valider par Dana'], ['9\u00a0h\u00a015', 'Compte rendu publié dans #finance']] },
        support: { limits: ['50\u00a0€', '100\u00a0€', '200\u00a0€'], unit: ', en\u00a0€', covers: 1, used: 'Utilisée 640\u00a0fois.', log: [['10\u00a0h', '23\u00a0tickets lus dans Zendesk'], ['10\u00a0h\u00a001', '86\u00a0€ à\u00a0valider par Sam'], ['10\u00a0h\u00a004', 'Compte rendu publié dans #support']] },
        revenue: { limits: ['0\u00a0e-mail', '5\u00a0e-mails', '20\u00a0e-mails'], unit: ', en\u00a0e-mails', covers: 1, used: 'Utilisée 31\u00a0fois.', log: [['8\u00a0h', '12\u00a0résiliations lues dans Stripe'], ['8\u00a0h\u00a040', '4\u00a0offres à\u00a0valider par Jo'], ['8\u00a0h\u00a044', 'Bilan publié dans #commercial']] },
      },
      booked: { demo: 'Démo réservée', trial: 'Votre essai commence', sales: 'Appel réservé' },
      modes: {
        demo: { title: 'Réserver une démo de 30\u00a0min', intro: 'Venez avec une tâche que vous refaites chaque semaine. Nous la mettons en place avec vous pendant la démo.',
          when: 'Choisissez un créneau, à votre heure locale', go: 'Réserver la démo', done: (n, m, s) => `Merci, ${n}. Si Weft existait vraiment, vous recevriez un e-\u2060mail à ${m} pour confirmer la démo de ${s}.` },
        trial: { title: 'Commencer l’essai de 14\u00a0jours', intro: 'L’essai est gratuit et se fait sur vos outils. Un appel de 30\u00a0minutes sert à les connecter et à mettre en place votre première tâche.',
          when: 'Choisissez un créneau pour l’appel de mise en place', go: 'Commencer l’essai', done: (n, m, s) => `Merci, ${n}. Si Weft existait vraiment, vous recevriez un e-\u2060mail à ${m} pour confirmer l’appel de ${s}.` },
        sales: { title: 'Parler à un commercial', intro: 'Dites-\u2060nous quels outils vous utilisez. Un ingénieur participe au premier appel pour préparer le déploiement dans votre propre cloud.',
          when: 'Choisissez un créneau pour le premier appel', go: 'Réserver l’appel', done: (n, m, s) => `Merci, ${n}. Si Weft existait vraiment, vous recevriez un e-\u2060mail à ${m} pour confirmer l’appel de ${s}.` },
      },
      next: 'Étape suivante', close: 'Fermer', slot: 'mardi à 10\u00a0h',
      errName: 'Indiquez votre prénom et votre nom.', errMail: 'Indiquez un e-mail professionnel, par exemple dana@northwind.fr.', errCompany: 'Indiquez le nom de votre entreprise.', errTools: 'Choisissez au moins un outil.',
      newsErr: 'Indiquez une adresse e-mail valide, par exemple prenom@entreprise.fr.', newsDone: 'Merci. Weft est un produit fictif\u00a0: rien n’a été envoyé.',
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
        const o = l.o, W = l.cssW, H = l.cssH;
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
        o.dark = wide ? [from, from + 300, .06, 0] : [s.y - 150, s.y + 90, .06, 1];
        o.fade = [290, 250, .04, 0];
      };
      Loom.mount(hero, { t0: 6, area: host, layout, frame(l, dt) {
        const k = 1 - Math.exp(-dt / .3);
        boxes.forEach((b) => { b.wt += ((b.el.classList.contains('is-out') ? 0 : 1) - b.wt) * k; });
        l.rects = boxes;
        if (birth) l.o.pull = [birth[0], birth[1], 110, l.o.pull[3] + (1 - l.o.pull[3]) * k * .6];
      } });
    }, 260)));

    // the closing: the same cloth, the word woven the other way round, so it lights when its ground goes dark
    const last = $('canvas[data-loom="label"]'), host = last && last.closest('.closing'), box = $('.label', host);
    if (!last) return;
    const word = (ctx) => {
      const b = restBox(box, host);
      ctx.font = '600 400px "Host Grotesk"'; ctx.letterSpacing = '-18px'; ctx.textBaseline = 'alphabetic';
      const m = ctx.measureText('weft'), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(b.w / w, b.h / h);
      ctx.translate(b.x + (b.w - w * k) / 2 + m.actualBoundingBoxLeft * k, b.y + (b.h - h * k) / 2 + m.actualBoundingBoxAscent * k); ctx.scale(k, k);
      ctx.fillText('weft', 0, 0);
    };
    const start = () => document.fonts.load('600 400px "Host Grotesk"').catch(() => {}).then(() => Loom.mount(last, {
      t0: 21, area: host, mask: word, fingerR: 98, reach: [420, 170],
      hover: (x, y) => { const b = start.box; return !!b && x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; },
      layout(l) {
        const o = l.o, W = l.cssW, b = start.box = restBox(box, host), c = restBox($('.close', host), host);
        o.hold = [W * .5 + 900, -760, 2.36, 1700];
        o.fold = [330, 46, 40, 1.1];
        o.lamp = [W * .5 + 120, b.y - 420, 640];
        o.tone = [.36, 1.1, .95, 1];
        o.dark = [c.y + c.h - 40, b.y + b.h * .5, .1, 1];
        o.fade = [240, 150, 0, 0];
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
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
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
        const fwd = vertical ? 'ArrowDown' : 'ArrowRight', back = vertical ? 'ArrowUp' : 'ArrowLeft';
        if (e.key === fwd) j = (i + 1) % n;
        else if (e.key === back) j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); select(j, true); }
      });
    });
    return select;
  }

  /* ---------- Hero: a live run board ---------- */
  const JOBS = T.jobs;
  // minutes past midnight: when each run asks or starts, and how long after that its row is written
  const CLOCK = [520, 532, 541, 561, 602], LASTS = [4, 3, 3, 2, 3];
  // the corrections told further down the page reach the hero's « Skills » at the same hours: 9:14 and 10:02
  const FIXES = [[554, JOBS[4].title, 7], [602, JOBS[2].title, 6]];

  function hero() {
    const root = $('#run');
    if (!root) return;
    const board = $('.board .seg', root);
    const panels = $$('.board__panel', root);
    segmented(board, (i) => panels.forEach((p, k) => { p.hidden = k !== i; }));

    const list = $('[data-runs]', root);
    const stepEl = $('[data-step]', root), jobEl = $('[data-job]', root), doingEl = $('[data-doing]', root);
    const track_ = $('.track', root), bar = $('[data-bar]', root), cloth = bar.firstElementChild;
    const ask = $('[data-ask]', root), askQ = $('[data-ask-q]', root), askWho = $('[data-ask-who]', root), askBtn = $('[data-ask-btn]', root);
    const skill = $('[data-skill]', root), skillName = $('[data-skill-name]', root);
    const book = $('[data-book]', root), morningBook = book.innerHTML, saved = $('[data-saved]', root), morningSaved = saved.innerHTML;
    const stage = $('.stage', root);
    const ptr = $('.stage > [data-pointer]', root);
    const pauseBtn = $('[data-pause]', root);
    // a sheet that tucks back hands the keyboard to the pause button of the same card
    const tuck = (el, v) => { if (v && el.contains(document.activeElement)) pauseBtn.focus({ preventScroll: true }); el.classList.toggle('is-out', v); el.inert = v; };

    // the visitor can answer the request; the demo hand only steps in when nobody does
    let answer = null;
    askBtn.addEventListener('click', () => { if (askBtn.classList.contains('is-ok')) return; if (answer) answer(true); else if (reduced()) approved(); });
    function approved() { askBtn.classList.add('is-ok'); askBtn.textContent = T.approved; settled(book.firstElementChild); }

    // « Needs you » keeps the same hours: the request on the table comes first, and an answer given at 9:14 shows from 9:14 on
    function settled(li) { const em = $('em', li); em.classList.remove('warm'); em.textContent = T.approved; }
    function version(name, v) { const li = $$('.run', saved).find((r) => $('b', r).textContent === name); if (li) $('time', li).textContent = `v${v}`; }
    function note(job, clock) {
      $$('[data-until]', book).forEach((li) => { if (clock > +li.dataset.until) settled(li); });
      FIXES.forEach(([m, name, v]) => { if (clock >= m) version(name, v); });
      if (!job.ask) return;
      const li = book.firstElementChild.cloneNode(true), em = $('em', li);
      $('time', li).textContent = T.rowTime(clock); $('b', li).textContent = job.ask.q.replace(/\s*\?$/, ''); $('span', li).textContent = job.title;
      em.className = 'warm'; em.textContent = T.review;
      book.firstElementChild.replaceWith(li);
    }

    // the selvedge: the window slides, the cloth inside stays where it is, so rows are laid rather than stretched
    let barV = .875;
    const at = (v) => [`translateX(${(v - 1) * 100}%)`, `translateX(${(1 - v) * 100}%)`];
    const barSet = (v) => { [bar.style.transform, cloth.style.transform] = at(v); barV = v; };
    barSet(.875);
    if (reduced()) { pauseBtn.hidden = true; tuck(ask, false); tuck(skill, false); return; }
    [ask, skill].forEach((s) => { s.inert = true; });

    let paused = false, onscreen = false, started = false;
    const anims = new Set();
    const track = (a) => {
      anims.add(a);
      a.finished.then(() => anims.delete(a), () => anims.delete(a));
      if (paused || !onscreen || document.hidden) a.pause();
      return a;
    };
    const blocked = () => paused || !onscreen || document.hidden;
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
      const o = { duration: ms, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' }, a = at(barV), b = at(v);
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
      ], { duration: 1100, easing: 'cubic-bezier(.35,.1,.15,1)', fill: 'forwards' }));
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
      list.innerHTML = html; book.innerHTML = morningBook; saved.innerHTML = morningSaved;
      track(list.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, delay: 280, easing: 'cubic-bezier(.3, 0, .3, 1)', fill: 'backwards' }));
      await settle(track(old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.3, 0, .6, 1)', fill: 'forwards' })));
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
        swapText(jobEl, job.title);
        if (!job.ask) note(job, clock);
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
            note(job, clock);
            askBtn.textContent = T.approve;
            askBtn.classList.remove('is-ok');
          } else await wait(900);
          answer = () => { yes = true; };
          tuck(ask, false);
          await wait(4600, said);
          if (!yes) await tap(askBtn, said);
          answer = null;
          approved();
          ripple(1);
          barTo(1, 900);
          await wait(950);
          swapText(stepEl, T.done);
          swapText(doingEl, job.result);
          await wait(700);
          tuck(ask, true);
          await wait(450);
        } else {
          await barTo((i + 1) / N, 1500 + ((i * 37 + k * 11) % 5) * 120);
          await wait(260);
        }
      }
      swapText(stepEl, T.done);
      swapText(doingEl, job.result);
      await wait(520);
      addRow(T.rowTime(clock + LASTS[k]), job.title, job.result);
      if (!job.ask) ripple(.55);
      if (job.skill) {
        skillName.textContent = job.skill;
        version(job.title, job.skill.match(/\d+$/)[0]);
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
    document.addEventListener('visibilitychange', sync);

    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', paused);
      pauseBtn.setAttribute('aria-label', paused ? T.play : T.pause);
      $('use', pauseBtn).setAttribute('href', paused ? '#play' : '#pause');
      if (window.Loom) Loom.pause(paused);
      sync();
    });
  }

  /* ---------- Product: one job, told by the thread that comes out of the silk ---------- */
  const TEAMS = T.teams, STORY = T.story;
  const ICONS = {
    finance: { i1: 'gmail', i2: T.orders, i3: 'googlesheets' },
    support: { i1: 'zendesk', i2: 'shopify', i3: 'stripe' },
    revenue: { i1: 'stripe', i2: 'intercom', i3: 'hubspot' },
  };

  let selectTeam = () => {};
  function bento() {
    const tabs = $('[data-teams]'), grid = $('#bento');
    if (!tabs || !grid) return;
    const main = $('#main'), section = grid.closest('.product'), tools = $('.tools');
    const flow = $('[data-flow]', grid), agents = $('.flow__agents', flow);
    const node = (n) => $(`[data-node="${n}"]`, flow);
    const states = $$('[data-state]', flow), outState = $('[data-out]', flow), planEl = $('[data-k="plan"]', flow);
    const approve = $('[data-approve]', grid), approveBtn = $('[data-approve-btn]', grid), changeBtn = $('[data-change]', grid);
    const headEl = $('[data-head]', approve), HEAD = headEl.textContent, doneEl = $('[data-k="done"]', approve), whyRow = $('[data-why]', approve), whyEl = $('[data-k="why"]', approve), whyName = $('dt', whyRow), WHY = whyName.textContent;
    const eye = $('[data-eye="ask"]', approve), ptr = $('[data-pointer]', approve);
    const skillCard = $('[data-skillcard]', grid), noteEl = $('[data-k="note"]', skillCard), added = $('[data-new]', skillCard), ver = $('[data-k="ver"]', skillCard);
    const report = $('.msg', grid), lines = $$('.msg__list li', report), first = $('[data-k="r1"]', report), logBtn = $('[data-log]', report);
    let team = 'finance', token = 0;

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
      limit.hidden = !v; whyRow.hidden = v;
      layout();
    }
    function mark(i) { [...set.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
    changeBtn.addEventListener('click', () => { touched = true; const v = limit.hidden; showLimit(v); if (v) set.children[0].focus({ preventScroll: true }); });

    /* the thread */
    const canvas = document.createElement('canvas');
    canvas.className = 'thread'; canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;                              // shown once it has its place, so it never counts as a move
    section.append(canvas);
    let cord = null;
    // the thread is made once the silk is on screen, so the two never wait for each other on the graphics card
    const begin = () => {
      if (cord || begin.off) return;
      try { cord = new Thread.Thread(canvas); cord.still = reduced(); } catch (e) { begin.off = true; canvas.remove(); return; }
      setTimeout(() => { layout(); canvas.hidden = false; if (reduced()) return; play(); setTimeout(follow, 500); }, 80);
    };
    let lead = null;                                   // where the thread leaves the silk, and how far down it runs before the first card

    function layout() {
      if (!cord || !grid.offsetWidth) return;
      const { curve, line } = Thread;
      const W = main.offsetWidth, hero = $('.hero'), S = restBox(section, main), oy = main.offsetTop;
      const narrow = innerWidth <= 900, stacked = getComputedStyle(agents).gridTemplateColumns.split(' ').length < 2;
      // the canvas goes up over the silk, to the fold the thread is drawn from, beside the card of the running job
      const at0 = main.getBoundingClientRect(), nowBox = $('.now', hero).getBoundingClientRect(), now = { r: nowBox.right - at0.left, y: nowBox.top - at0.top, b: nowBox.bottom - at0.top };
      const born = !narrow ? now.b - 40 : now.y - (W < 621 ? 150 : 20), up = Math.ceil(S.y - born + 40);
      const X = (el) => { const b = restBox(el, main); b.y -= S.y - up; b.x -= S.x; b.r = b.x + b.w; b.b = b.y + b.h; b.cx = b.x + b.w / 2; b.cy = b.y + b.h / 2; return b; };
      const panel = X(grid), cell = X($('.cell--plan', grid)), msg = X(node('msg')), plan = X(node('plan')), out = X(node('out')), A = ['a1', 'a2', 'a3'].map((n) => X(node(n)));
      const card = X(approve), hole = X(eye), sk = X(added), row = sk, rep = X($('.msg__list', report)), top = rep.y + .5;
      const x0 = Math.max(0, Math.floor(panel.x) - 12), top0 = S.y - up;
      canvas.style.top = `${-up}px`; canvas.style.left = `${x0}px`;
      cord.size(x0, Math.min(W - x0, Math.ceil(panel.w) + 130), Math.ceil(panel.b + 4));

      // from the silk: along a fold, between two of the tools, past the title, into the panel's margin
      const inX = narrow ? panel.r - 10 : cell.r - 15;
      let head = [], fray = 60, open = 6;
      const say = X($('.tools__lead', tools)), names = $$('.marquee__row li', tools).map(X), oneRow = names.every((n) => Math.abs(n.y - names[0].y) < 4);
      let gx = 0;
      const margin = (panel.r + W) / 2;
      if (!narrow && oneRow) {
        const range = document.createRange(); range.selectNodeContents($('.tools__lead', tools));
        const sayR = range.getBoundingClientRect().right - at0.left;
        for (let i = 1; i < names.length; i++) { const c = (names[i - 1].r + names[i].x) / 2; if (c > sayR + 8 && c < now.r - 120) gx = c; }
      }
      if (gx) {
        // drawn out of the lit fold beside the cards, first along the yarns of the cloth, then down by its own weight,
        // clear of the request that slides out under them
        const sx = Math.min(W - 4, now.r + 96), y0 = born - top0, yb = now.b - top0 + $('.sheet--ask').offsetHeight - 8, yt = say.y - 6, yl = names[0].b + 26, tab = X(tabs);
        const ys = Math.max(yl + 90, tab.y - 26), dx = Math.min(now.r + 14, W - 14);
        head = [...curve([sx, y0], [sx - (sx - dx) * .62, y0 + (sx - dx) * .15], [dx, y0 + 30], [dx, y0 + 84]), ...line([dx, y0 + 84], [dx, yb - 16]).slice(1),
          ...curve([dx, yb - 16], [dx, yb + (yt - yb) * .62], [gx, yb + (yt - yb) * .3], [gx, yt + 10]).slice(1), ...line([gx, yt + 10], [gx, yl]).slice(1),
          ...curve([gx, yl], [gx, yl + (ys - yl) * .62], [inX, yl + (ys - yl) * .38], [inX, ys]).slice(1), ...line([inX, ys], [inX, msg.cy - 74]).slice(1)];
        fray = 124; open = 7; birth = [sx, y0 + top0 - hero.offsetTop];
        lead = { top: oy + top0, y0, y1: msg.cy, hang: names[0].y - 10 };   // at rest it already hangs down to the tools, twisted
      } else if (narrow && W - panel.r >= 14) {
        // one column: it runs down the margin, from the silk to the panel, and goes in at the corner
        const y0 = born - top0, ye = panel.y - 34;
        head = [...line([margin, y0], [margin, ye]), ...curve([margin, ye], [margin, ye + 40], [inX, ye + 34], [inX, ye + 84]).slice(1)];
        if (msg.cy - 74 > ye + 84) head = [...head, ...line([inX, ye + 84], [inX, msg.cy - 74]).slice(1)];
        fray = 120; open = 5;
        lead = { top: oy + top0, y0, y1: msg.cy, hang: say.y };
      } else if (!narrow && W - panel.r >= 14) {
        // two columns, but the tools on two rows: down the margin, then along the top of the panel like a hem
        const y0 = born - top0, ye = panel.y - 15;
        head = [...line([margin, y0], [margin, ye - 34]), ...curve([margin, ye - 34], [margin, ye - 12], [margin - 12, ye], [margin - 34, ye]).slice(1), ...line([margin - 34, ye], [inX + 34, ye]).slice(1),
          ...curve([inX + 34, ye], [inX + 12, ye], [inX, ye + 12], [inX, ye + 34]).slice(1), ...line([inX, ye + 34], [inX, msg.cy - 74]).slice(1)];
        fray = 120; open = 6;
        lead = { top: oy + top0, y0, y1: msg.cy, hang: say.y };
      } else { head = line([inX, panel.y + 1], [inX, msg.cy - 74]); lead = null; if (msg.cy - 74 < panel.y + 20) head = [[inX, panel.y + 1]]; }
      const h = head[head.length - 1];
      head = [...head, ...curve(h, [inX, h[1] + 46], [Math.min(inX, msg.r + 30), msg.cy], [msg.r, msg.cy]).slice(1)];

      const legs = [{ id: 'lead', pts: head, fray, open },
        { id: 'plan', gap: 40, pts: line([msg.cx, msg.b], [plan.cx, plan.y]) }];
      if (stacked) {
        legs.push({ id: 'a1', gap: 30, pts: line([plan.cx, plan.b], [A[0].cx, A[0].y]) });
        legs.push({ id: 'a2', gap: 30, pts: line([A[0].cx, A[0].b], [A[1].cx, A[1].y]) });
        legs.push({ id: 'a3', gap: 30, pts: line([A[1].cx, A[1].b], [A[2].cx, A[2].y]) });
        legs.push({ id: 'out', gap: 30, pts: line([A[2].cx, A[2].b], [out.cx, out.y]) });
      } else {
        const g = A[0].y - plan.b, eyeY = A[0].y + 16, k = out.y - A[0].b, eyes = $$('.flow__agent .eyelet', grid).map((e) => X(e).cx);
        A.forEach((a, i) => legs.push({ id: `a${i + 1}`, thin: true, gap: 34, with: i ? 'a1' : null, pts: curve([plan.cx + (i - 1) * 9, plan.b], [plan.cx + (i - 1) * 22, plan.b + g * .75], [eyes[i], a.y - g * .75], [eyes[i], eyeY]) }));
        A.forEach((a, i) => legs.push({ id: `b${i + 1}`, thin: true, gap: 70, with: i ? 'b1' : null, pts: curve([a.cx, a.b], [a.cx, a.b + k * .78], [out.cx + (i - 1) * 22, out.y - k * .78], [out.cx + (i - 1) * 9, out.y]) }));
      }
      const hx = hole.cx, hy = hole.cy, rx = panel.r - (narrow ? 5 : 9), lx = panel.x + (narrow ? 4 : 9);
      if (narrow) {
        legs.push({ id: 'ask', gap: 60, stop: true, pts: [...curve([out.x, out.cy], [lx + 14, out.cy], [lx + 3, out.cy + 14], [lx + 3, out.cy + 70]), ...line([lx + 3, out.cy + 70], [lx + 3, hy - 46]).slice(1), ...curve([lx + 3, hy - 46], [lx + 3, hy - 14], [lx + 14, hy], [hx, hy]).slice(1)] });
        // down the margin, clear of the text, and in again at the line it brings something to
        const side = (x0, y0, x, x1, y1) => [...curve([x0, y0], [x0 + (x - x0) * .8, y0], [x, y0 + 12], [x, y0 + 44]), ...line([x, y0 + 44], [x, y1 - 34]).slice(1), ...curve([x, y1 - 34], [x, y1 - 10], [x + (x1 - x) * .4, y1], [x1, y1]).slice(1)];
        legs.push({ id: 'skill', gap: 120, pts: side(card.r, card.b - 38, panel.r - 8, sk.r, row.cy) });
        legs.push({ id: 'report', gap: Math.round(sk.w * 1.25), pts: [...side(sk.x, row.cy, lx + 3, rep.x + 16, top), ...line([rep.x + 16, top], [rep.r, top]).slice(1)] });
      } else {
        legs.push({ id: 'ask', gap: 60, stop: true, sag: 15, pts: line([out.r, out.cy], [hx, hy]) });
        // down the panel's edge, then square into the side of the pocket
        const yk = row.cy, y1 = card.b - 40, yt = yk - 26;
        legs.push({ id: 'skill', gap: 120, pts: [...curve([card.r, y1], [rx, y1 + 18], [rx, y1 + 40], [rx, y1 + 92]), ...line([rx, y1 + 92], [rx, yt]).slice(1), ...curve([rx, yt], [rx, yk - 8], [sk.r + 9, yk], [sk.r, yk]).slice(1)] });
        // it changes height between the two columns only, never over the figures of the report
        const g = sk.x - rep.r;
        legs.push({ id: 'report', gap: Math.round(sk.w * 1.25), pts: [...curve([sk.x, row.cy], [sk.x - g * .7, row.cy], [rep.r + g * .66, top], [rep.r - 4, top]), ...line([rep.r - 4, top], [rep.x, top]).slice(1)] });
      }
      cord.route(legs);
      if (cord.still) cord.set(cord.at(answered ? 'report' : 'ask'), answered ? 1 : 0);
      follow();
    }

    // before the first card the thread keeps pace with the reader; it never goes back up
    let storyOn = false;
    const down = (part) => cord.at('lead', Math.max(0, Math.min(1, (scrollY + innerHeight * part - lead.top - lead.y0) / (lead.y1 - lead.y0))));
    function follow() {
      if (!cord || cord.still || storyOn || !lead) return;
      const P = Math.max(down(.74), cord.at('lead', (lead.hang - lead.y0) / (lead.y1 - lead.y0)));
      if (P > cord.goal + 1) { const first = !cord.goal; cord.skip(down(0)); cord.pull(P, first ? 640 : 2600); }
    }

    function fill(name) {
      const t = TEAMS[name];
      $$('[data-k]', grid).forEach((el) => { const v = t[el.dataset.k]; if (v != null) el.textContent = v; });
      $$('[data-ki]', grid).forEach((el) => el.setAttribute('href', `#i-${ICONS[name][el.dataset.ki]}`));
      [...set.children].forEach((b, i) => { b.innerHTML = amount(STORY[name].limits[i]); });
      limit.classList.toggle('has-unit', !!STORY[name].unit); $('i', limit.firstElementChild).textContent = STORY[name].unit || '';
      mark(0);
    }

    // each team's copy has its own length: every cell keeps the height of its longest version,
    // so switching teams never moves the page below
    let reservedW = 0;
    function reserve() {
      const w = grid.clientWidth;
      if (!w || w === reservedW) return;
      reservedW = w;
      const cells = $$('.cell', grid);
      cells.forEach((c) => { c.style.minHeight = ''; });
      grid.style.alignItems = 'start';
      const max = cells.map(() => 0);
      // one column: the card takes its own height, an empty reserve would open a hole in it
      const own = w <= 868;
      Object.keys(TEAMS).forEach((name) => {
        if (own && name !== team) return;
        fill(name);
        (own ? [false] : [true, false]).forEach((v) => { limit.hidden = !v; whyRow.hidden = v; cells.forEach((c, i) => { max[i] = Math.max(max[i], c.offsetHeight); }); });
      });
      fill(team);
      grid.style.alignItems = '';
      cells.forEach((c, i) => { c.style.minHeight = `${max[i]}px`; });
      stage();
      // measuring wrote the final texts: put back what the story shows right now
      if (phase === 'on') {
        if (report.classList.contains('is-draft')) keep(first, TEAMS[team].r1, STORY.draft);
        if (!skillCard.classList.contains('is-added')) { ver.textContent = String(+TEAMS[team].ver - 1); keep(noteEl, TEAMS[team].note, STORY[team].used); }
      }
      if (logOn) showLog(true);
      layout();
    }
    document.fonts.ready.then(() => { reserve(); new ResizeObserver(() => { reserve(); }).observe(grid); addEventListener('resize', layout); });

    /* the state everything starts from: all of it readable, nothing done yet */
    let answered = false, touched = false, say = null, phase = 'wait', logOn = false;
    function stage() {
      if (phase !== 'wait' || answered) return;
      keep(planEl, TEAMS[team].plan, reduced() ? TEAMS[team].plan : T.planning);
      states.forEach((s) => { s.textContent = reduced() ? T.done : T.waiting; s.classList.toggle('is-work', !reduced()); });
      outState.textContent = reduced() ? STORY.ask : T.waiting; outState.className = reduced() ? 'warm' : 'is-work';
      approve.classList.remove('is-done');
      headEl.textContent = HEAD; whyName.textContent = WHY; doneEl.style.minHeight = '';
      skillCard.classList.add('is-before'); skillCard.classList.remove('is-added', 'is-in');
      ver.textContent = String(+TEAMS[team].ver - 1);
      keep(noteEl, TEAMS[team].note, STORY[team].used);
      report.classList.add('is-draft');
      keep(first, TEAMS[team].r1, STORY.draft);
    }
    // a line keeps the room of the one that will replace it, so nothing moves under the thread
    function keep(el, then, now) {
      el.style.minHeight = '';
      el.textContent = then; const h = el.offsetHeight;
      el.textContent = now; el.style.minHeight = `${Math.max(h, el.offsetHeight)}px`;
    }
    function showLog(v) {
      const t = TEAMS[team];
      report.classList.toggle('is-log', v);
      lines.forEach((li, i) => { const [a, b] = $$('span', li); [a.textContent, b.textContent] = v ? [STORY[team].log[i][1], STORY[team].log[i][0]] : [t[`l${i + 1}a`], t[`l${i + 1}b`]]; });
      logBtn.textContent = v ? STORY.back : openLabel;
    }
    function toggleLog(v) {
      logOn = v;
      logBtn.setAttribute('aria-pressed', v);
      const put = () => showLog(v);
      if (reduced()) { put(); return; }
      const el = $('.msg__list', report), out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: 'ease-in', fill: 'forwards' });
      out.finished.then(() => { put(); out.cancel(); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: EASE }); }, () => {});
    }
    const openLabel = logBtn.textContent;
    logBtn.addEventListener('click', () => toggleLog(!logOn));

    /* the answer: the visitor's, or the demo hand's when nobody presses */
    function accept(text) {
      if (answered) return;
      answered = true;
      if (text) { doneEl.style.minHeight = `${doneEl.offsetHeight}px`; doneEl.textContent = text; }
      const held = approve.contains(document.activeElement);
      showLimit(false);
      headEl.textContent = text ? STORY.within : T.approved; // at once, under the finger: a fade here cost the first press a long frame
      approve.classList.remove('is-asking');
      approve.classList.add('is-done');
      if (held) { doneEl.tabIndex = -1; doneEl.focus({ preventScroll: true }); }     // the buttons are gone: the keyboard stays with the answer
      if (cord && storyOn) cord.max = 2400;
      if (say) say();
      if (reduced() || begin.off) finish();
    }
    function finish() {
      if (outState.textContent !== T.done) { swapText(outState, T.done); outState.className = ''; }
      if (cord) cord.set(cord.at('report'), 1);
      skillCard.classList.remove('is-before'); ver.textContent = TEAMS[team].ver; noteEl.textContent = TEAMS[team].note;
      report.classList.remove('is-draft'); first.textContent = TEAMS[team].r1;
      phase = 'end';
    }
    approveBtn.addEventListener('click', () => { touched = true; accept(); });
    function pick(i) {
      touched = true; mark(i);
      const s = STORY[team];
      if (i >= s.covers) setTimeout(() => { if (answered) return; whyName.textContent = STORY.limit; whyEl.textContent = s.limits[i]; accept(STORY.lifted(s.limits[i])); }, reduced() ? 0 : 260);
      else if (team !== 'revenue') whyEl.textContent = i ? STORY.above(s.limits[i]) : TEAMS[team].why;
    }

    /* who is on screen: each part of the story waits for its card */
    const seen = new Map();
    const watch = new IntersectionObserver((es) => es.forEach((e) => {
      const s = seen.get(e.target); s.on = e.isIntersecting && (e.intersectionRatio >= .54 || e.intersectionRect.height > innerHeight * .5);
      if (s.on) s.q.splice(0).forEach((f) => f());
    }), { threshold: [0, .25, .4, .55, .7], rootMargin: '-60px 0px 0px 0px' });
    [flow, approve, skillCard, report].forEach((el) => { seen.set(el, { on: false, q: [] }); watch.observe(el); });
    const inView = (el) => new Promise((go) => { const s = seen.get(el); if (s.on) go(); else s.q.push(go); });

    async function play() {
      const tok = ++token, live = () => tok === token;
      phase = 'wait'; answered = false; touched = false;
      const answer = new Promise((go) => { say = go; });
      stage();
      if (!cord || reduced()) return;
      const nap = (ms) => sleep(answered ? Math.min(ms, 80) : ms), quick = (v) => (answered ? Math.max(v, 2400) : v);
      await inView(flow); if (!live()) return;
      storyOn = true; phase = 'on';
      if (lead) cord.skip(down(0));
      // the request, the plan, then one strand for each agent
      cord.pull(cord.at('a1'), quick(1500));
      await cord.reach(cord.at('lead')); cord.max = quick(520);
      await cord.reach(cord.at('plan') - 4); if (!live()) return;
      swapText(planEl, TEAMS[team].plan);
      const serial = !cord.leg('b1');
      for (let i = 0; i < 3; i++) {
        if (serial || !i) await cord.pull(cord.at(`a${i + 1}`), quick(560));
        if (!live()) return;
        swapText(states[i], T.working);
        if (serial) { await nap(360); if (!live()) return; states[i].classList.remove('is-work'); swapText(states[i], T.done); }
      }
      if (!serial) for (let i = 0; i < 3; i++) {
        await nap([420, 240, 320][i]); if (!live()) return;
        states[i].classList.remove('is-work'); swapText(states[i], T.done);
      }
      // it stops at the request, tight, until someone answers
      cord.pull(cord.at('ask'), quick(640));
      await cord.reach(cord.at(serial ? 'out' : 'b1') - 4); if (!live()) return;
      if (!answered) { outState.className = 'warm'; swapText(outState, STORY.ask); }
      await cord.reach(cord.at('ask') - 6); if (!live()) return;
      if (!answered) {
        approve.classList.add('is-asking');
        let left = 6000;
        (async () => {
          while (left > 0) { await sleep(200); if (!live() || answered) return; if (seen.get(approve).on && !document.hidden) left -= 200; if (touched) { left = 9000; touched = false; } }
          await press(live);
        })();
        await answer; if (!live()) return;
      }
      swapText(outState, T.done); outState.className = '';
      // let go: the thread gives, slides through the eyelet and sews the fix, then the report
      cord.loosen(1);
      cord.pull(cord.at(seen.get(skillCard).on ? 'skill' : 'ask') + (seen.get(skillCard).on ? 0 : 60), 760);
      await inView(skillCard); if (!live()) return;
      cord.pull(seen.get(report).on ? cord.at('report') : cord.at('report', .06), 860);
      // the thread brings the correction to its pocket, then sews it in on its way through
      await cord.reach(cord.at('skill') - 170); if (!live()) return;
      skillCard.classList.add('is-in');
      await cord.reach(cord.at('skill') - 4); if (!live()) return;
      skillCard.classList.add('is-added'); swapText(ver, TEAMS[team].ver); swapText(noteEl, TEAMS[team].note);
      await inView(report); if (!live()) return;
      cord.pull(cord.at('report'), 860);
      await cord.reach(cord.at('report', .3)); if (!live()) return;
      if (logOn) toggleLog(false);
      report.classList.add('is-posting'); report.classList.remove('is-draft');
      swapText(first, TEAMS[team].r1);
      await sleep(1600); if (!live()) return;
      report.classList.remove('is-posting');
      skillCard.classList.remove('is-before', 'is-in', 'is-added');
      phase = 'end';
    }
    async function press(live) {
      const c = approve.getBoundingClientRect(), b = approveBtn.getBoundingClientRect();
      const x1 = b.left - c.left + b.width * .55, y1 = b.top - c.top + b.height * .5;
      const a = ptr.animate([
        { transform: `translate(${x1 + 80}px, ${y1 + 70}px)`, opacity: 0 },
        { transform: `translate(${x1 + 64}px, ${y1 + 54}px)`, opacity: 1, offset: .2 },
        { transform: `translate(${x1}px, ${y1}px)`, opacity: 1 },
      ], { duration: 1000, easing: 'cubic-bezier(.35,.1,.15,1)', fill: 'forwards' });
      await a.finished.catch(() => {});
      if (live() && !answered) {
        approveBtn.classList.add('is-press');
        await sleep(170); approveBtn.classList.remove('is-press');
        accept();
      }
      const o = ptr.animate([{ transform: `translate(${x1}px, ${y1}px)`, opacity: 1 }, { transform: `translate(${x1 + 24}px, ${y1 + 30}px)`, opacity: 0 }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' });
      a.cancel();
      o.finished.then(() => o.cancel(), () => {});
    }

    stage();
    addEventListener('scroll', follow, { passive: true });
    const silk = $('canvas[data-loom="hero"]');
    cue.then(() => { silk?.addEventListener('loom:shown', () => setTimeout(begin, 700), { once: true }); setTimeout(begin, reduced() ? 0 : 1800); });

    const tabsSelect = segmented(tabs, async (i, tab) => {
      const name = tab.dataset.team;
      if (name === team) return;
      team = name; token++;
      grid.setAttribute('aria-labelledby', tab.id);
      const swap = () => { showLimit(false); if (logOn) { logOn = false; logBtn.setAttribute('aria-pressed', 'false'); logBtn.textContent = openLabel; report.classList.remove('is-log'); } fill(name); answered = false; phase = 'wait'; approve.classList.remove('is-asking'); report.classList.remove('is-posting'); stage(); if (grid.clientWidth <= 868) { reservedW = 0; reserve(); } if (cord) { layout(); cord.set(cord.at(cord.still ? 'ask' : 'lead'), 0); } };
      if (reduced()) { swap(); return; }
      section.classList.add('is-swap');
      const tok = token;
      await sleep(230); if (tok !== token) return;
      swap();
      section.classList.remove('is-swap');
      await sleep(240); if (tok !== token) return;
      play();
    });
    const tabList = $$('[role="tab"]', tabs);
    selectTeam = (name) => { const i = tabList.findIndex((t) => t.dataset.team === name); if (i >= 0) tabsSelect(i); };
  }

  /* ---------- Pointer light: panel edges and the silk sheen on woven buttons ---------- */
  function pointerLight() {
    if (!matchMedia('(hover: hover)').matches) return;
    let raf = 0, ev = null;
    const apply = () => {
      raf = 0;
      const e = ev;
      if (!e || !(e.target instanceof Element)) return;
      const lit = e.target.closest('[data-lit]');
      if (lit) {
        const r = lit.getBoundingClientRect();
        lit.style.setProperty('--lx', `${Math.round(e.clientX - r.left)}px`);
        lit.style.setProperty('--ly', `${Math.round(e.clientY - r.top)}px`);
      }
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
        const o = { duration: 640, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' };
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
    const steps = $('.stepper', form), intro = $('[data-intro]', form);
    // the window takes the height of what it shows: it glides there from where it stood
    function morph(change) {
      if (!dlg.open || reduced()) { change(); return; }
      const a = dlg.offsetHeight; change();
      const b = dlg.offsetHeight, o = { duration: 460, easing: EASE };
      if (Math.abs(a - b) > 1) { dlg.style.overflow = 'hidden'; dlg.animate([{ height: `${a}px` }, { height: `${b}px` }], o).finished.catch(() => {}).then(() => { dlg.style.overflow = ''; }); }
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
      else { input.removeAttribute('aria-invalid'); box.textContent = ''; }
      return !msg;
    }
    function valid(i) {
      if (i === 0) {
        const name = $('#d-name'), mail = $('#d-mail'), co = $('#d-co');
        const ok = [
          err(name, name.value.trim() ? '' : T.errName),
          err(mail, MAIL.test(mail.value.trim()) ? '' : T.errMail),
          err(co, co.value.trim() ? '' : T.errCompany),
        ];
        const first = [name, mail, co][ok.indexOf(false)];
        if (first) first.focus();
        return ok.every(Boolean);
      }
      if (i === 1) {
        const any = $$('input[name="tools"]:checked', form).length > 0;
        let box = $('.picks-err', form);
        if (!any) {
          if (!box) { box = document.createElement('p'); box.className = 'field__err picks-err'; box.setAttribute('role', 'alert'); $('.picks', form).after(box); }
          box.textContent = T.errTools;
          $('input[name="tools"]', form).focus();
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
      doneBox.focus();
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (finished) { dlg.close(); return; }
      let ok; morph(() => { ok = valid(k); if (ok) { if (k < 2) show(k + 1); else finish(); } });
      if (ok && !finished) $('input, textarea', sets[k])?.focus();
    });
    back.addEventListener('click', () => { if (k > 0) { morph(() => show(k - 1)); $('input', sets[k])?.focus(); } });
    $('[data-close]', form).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { opener?.focus?.(); });
    $$('[data-demo]').forEach((b) => b.addEventListener('click', () => {
      opener = b;
      if (finished) reset();
      setMode(b.dataset.demo);
      dlg.showModal();
      requestAnimationFrame(() => $('input, textarea', sets[k])?.focus());
    }));
    show(0);
  }

  /* ---------- Newsletter ---------- */
  function news() {
    const form = $('#news');
    if (!form) return;
    const input = $('#news-mail'), msg = $('#news-msg');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!MAIL.test(v)) {
        input.setAttribute('aria-invalid', 'true');
        msg.classList.add('is-err');
        msg.textContent = T.newsErr;
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      msg.classList.remove('is-err');
      msg.textContent = T.newsDone;
      form.reset();
    });
  }

  /* ---------- Header ---------- */
  function header() {
    const top = $('#top');
    if (!top) return;
    const on = () => top.classList.toggle('is-stuck', window.scrollY > 24);
    on();
    addEventListener('scroll', on, { passive: true });
    $$('[data-goteam]').forEach((a) => a.addEventListener('click', () => selectTeam(a.dataset.goteam)));
    // one demo button per screen: the header's steps aside while the hero's, the Business plan's or the closing one
    // is in view below the bar, and comes back as soon as none is
    const cta = $('.top__cta', top);
    const mains = $$('.hero__cta, .plan--pick [data-demo], .close [data-demo]');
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
  bento();
  pointerLight();
  eyelets();
  thimble();
  demo();
  news();
  header();
})();
