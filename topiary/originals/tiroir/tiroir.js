/* Tiroir : l'en-tête façade, la question, la réponse, la fiche qui sort du tiroir */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NB = ' ';

  /* =========================================================
     Les textes : la page choisit sa langue (index.html en français, en.html en anglais) ; tout ce que ce fichier écrit
     vient d'ici. Les questions : la réponse s'appuie sur le passage surligné (body[1]).
     L'index du pied de page : mots forts (s), mots faibles (w), phrases citées (ids), où les trouver (where).
     ========================================================= */
  const TEXTS = {
    fr: {
      menu: 'Menu', close: 'Fermer', pause: 'Mettre en pause', play: 'Reprendre', tour: 'la démo',
      spoken: (q) => (q.none ? q.a : `${q.a} Source${NB}: ${q.file}, ${q.page}.`),
      drawers: ['Contrats', 'Comptabilité', 'Assurances', 'Direction', 'RH', 'Baux', 'Paie', 'Entrepôt'],
      qa: [
        {
          d: 5, a: 'Au moins six mois avant la fin d’une période de trois ans.',
          l: ['Au moins six mois', 'avant la fin d’une', 'période de trois ans.'],
          file: 'Bail commercial Lyon 3e.pdf', path: 'Drive/Juridique/Baux', page: 'page 3', h: 'Article 4. Durée',
          nh: 'Article 5. Loyer', next: `Le présent bail est consenti et accepté moyennant un loyer annuel hors taxes et hors charges, payable par trimestre et d’avance.`,
          body: [`Le présent bail est consenti pour neuf années entières et consécutives. Le Preneur pourra donner congé `, `à${NB}l’expiration de chaque période triennale, en respectant un préavis de six mois`, `, par lettre recommandée avec demande d’avis de réception ou par acte de commissaire de justice.`],
        },
        {
          d: 3, a: `La directrice générale ou${NB}le${NB}directeur administratif et financier en son absence.`,
          l: ['La directrice générale', `ou${NB}le${NB}directeur`, 'administratif et financier', 'en son absence.'],
          file: 'Délégations de signature 2026.docx', path: 'SharePoint/Direction', page: 'page 2', h: 'Article 3. Devis et commandes',
          nh: 'Article 4. Contrats de prestation', next: `Les contrats conclus pour plus d’un an sont signés par la directrice générale après avis du directeur administratif et financier.`,
          body: [`Les devis et bons de commande d’un montant supérieur à 5${NB}000${NB}€${NB}HT sont `, `signés par la directrice générale ou, en son absence, par le directeur administratif et financier`, `. En deçà, le responsable du service concerné signe${NB}seul.`],
        },
        {
          d: 2, a: `Oui, jusqu’à 15${NB}000${NB}€ par sinistre après franchise, même hors de vos locaux.`,
          l: [`Oui, jusqu’à 15${NB}000${NB}€`, 'par sinistre après', 'franchise, même hors', 'de vos locaux.'],
          file: 'Multirisque professionnelle 2026.pdf', path: 'Drive/Assurances', page: 'page 12', h: 'Article 7. Matériel prêté',
          nh: 'Article 8. Exclusions', next: `Ne sont pas garantis les dommages dus à l’usure normale des biens ou à un défaut d’entretien.`,
          body: [``, `Est garanti le matériel appartenant à l’assuré et prêté temporairement à ses clients, y${NB}compris hors des locaux assurés, dans la limite de 15${NB}000${NB}€ par sinistre, après application de la franchise`, ` prévue aux conditions particulières.`],
        },
        { d: 7, none: true, a: 'Je n’ai pas trouvé ce code dans les dossiers que vous m’avez ouverts.', l: ['Je n’ai pas trouvé', 'ce code dans', 'les dossiers que', 'vous m’avez ouverts.'] },
      ],
      signup: {
        empty: 'Indiquez votre adresse e-mail.',
        wrong: `Cette adresse n’est pas valide. Exemple${NB}:${NB}nom@entreprise.fr.`,
        busy: 'Un instant', done: 'C’est noté',
        thanks: `Merci. Tiroir est une marque fictive${NB}: vous ne recevrez aucun${NB}e-mail.`,
      },
      faq: {
        examples: `Exemples${NB}:`, instead: `Essayez plutôt${NB}:`,
        empty: 'Écrivez d’abord votre question.',
        none: 'Je n’ai pas trouvé la réponse sur cette page.',
        quote: (t) => `«${NB}${t}${NB}»`,
        near: ['combien', 'comment', 'gratuit', 'essai', 'tarif', 'dossiers', 'fichiers', 'securite', 'fiable', 'preuve', 'verifier', 'reponse', 'google', 'sharepoint', 'dropbox'],
        index: [
          { s: ['essai', 'gratuit', 'offert', 'tester', 'essayer', 'commenc', 'inscri', 'premier'], w: ['mois', 'version', 'duree'], ids: ['p-essai'], where: `Dans la section «${NB}Tarif${NB}»` },
          { s: ['prix', 'cout', 'tarif', 'cher', 'chere', 'euro', 'paye', 'paya', 'paie', 'ttc', 'tva', 'taxe', 'mensuel', 'abonn', 'facture', 'facturat', 'budget', 'personne', 'utilisateur'], w: ['combien'], ids: ['p-prix', 'p-unit'], where: `Dans la section «${NB}Tarif${NB}»` },
          { s: ['drive', 'google', 'sharepoint', 'dropbox', 'secur', 'confidenti', 'acces', 'prive', 'autoris', 'permission', 'ouvr', 'branch', 'connect', 'compatib', 'lit', 'lire', 'lis', 'lisez', 'chois', 'lesquel', 'dossier', 'voit', 'voyez', 'logiciel', 'outil', 'accord', 'proteg'], w: ['fichier', 'voir', 'donnee', 'document', 'contrat', 'factur', 'pdf', 'mail', 'mails', 'paie', 'respect'], ids: ['p-acces', 'p-sources'], where: `Dans la section «${NB}La démo${NB}»` },
          { s: ['tromp', 'erreur', 'fiable', 'invent', 'verifi', 'preuve', 'cite', 'citation', 'sourc', 'halluc', 'faux', 'fauss', 'passage', 'juste', 'exactes', 'viennent', 'confiance', 'origin'], w: ['repons', 'voir', 'vient', 'sur', 'indiqu', 'affich', 'montr', 'vrai', 'vraie'], ids: ['p-preuve'], where: `Dans la section «${NB}La démo${NB}»` },
          { s: ['demo', 'exemple'], w: ['voir'], ids: ['demo-titre'], where: `Dans la section «${NB}La démo${NB}»` },
          { s: ['fonctionn', 'marche', 'sert', 'utilis', 'cherch'], w: ['comment', 'quoi', 'question', 'repond', 'repons'], ids: ['p-comment'], where: 'En haut de la page' },
          { s: ['fictif', 'fictive', 'vrai', 'vraie', 'reel', 'existe', 'topiary', 'demonstration', 'studio', 'entreprise', 'societe', 'marque', 'derriere', 'concu', 'createur', 'cree', 'fabriqu', 'developp', 'site'], w: [], ids: ['p-fictif'], where: 'En bas de la page' },
        ],
        /* « Après le premier mois, combien ? » demande le prix ; « Quelle IA utilisez-vous ? », la page ne le dit pas */
        after: /\b(apres|ensuite|au bout|une fois)\b/, ai: /\bia\b/, same: [],
        stop: 'ensuite bout fois fini finie finis termine terminee le la les un une des du de et ou est ce ca cela ceci que qui quoi quel quelle quels quelles comment combien pourquoi quand '
          + 'il elle ils elles on je tu vous nous me te se mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ya ai as avez avons ont '
          + 'en dans sur pour par avec sans pas ne plus tres tiroir peut peux pouvez puis puisje faire fait etre sont suis es avoir aux au si oui non '
          + 'petit petite petits petites grand grande possible toujours jamais souvent vraiment vraiement encore deja seulement avant debut fin hors rester reste restera acheter achat obtenir recevoir donner donne savez sait dire dit marcher aller va vais allez vont chaque plusieurs certaines autre autres meme memes chez entre depuis ici periode beaucoup nombre depend meme travaille travaillons offre offrez proposez dure temps veux voudrais aimerais deplacer ajouter garder limiter certains poser pose trouve trouver prevoir passe produit pendant apres cest faut faites restent mois an equipe savoir qu etes exact exacte exactement deux trois quatre cinq dix vingt cent donc mais alors aussi bien tout tous toute toutes cette cet ces lui elle eux moi toi il-y-a est-ce ils-elles a',
      },
    },
    en: {
      menu: 'Menu', close: 'Close', pause: 'Pause', play: 'Play', tour: 'the demo',
      spoken: (q) => (q.none ? q.a : `${q.a} Source: ${q.file}, ${q.page}.`),
      drawers: ['Contracts', 'Accounting', 'Insurance', 'Management', 'HR', 'Leases', 'Payroll', 'Warehouse'],
      qa: [
        {
          d: 5, a: 'At least six months before the end of the fifth or seventh year.',
          l: ['At least six months', 'before the end of the', 'fifth or seventh year.'],
          file: 'Denver commercial lease.pdf', path: 'Drive/Legal/Leases', page: 'page 3', h: 'Section 4. Term',
          nh: 'Section 5. Rent', next: 'Tenant shall pay annual Base Rent, exclusive of taxes and operating expenses, in equal monthly installments in advance.',
          body: ['The term of this Lease is ten years. Tenant may terminate early, ', 'effective at the end of the fifth or seventh year, by giving Landlord written notice at least six months before that date', ', sent by certified mail, return receipt requested, or by overnight courier.'],
        },
        {
          d: 3, a: 'The CEO, or the CFO if the CEO is away.',
          l: ['The CEO, or the CFO', 'if the CEO is away.'],
          file: 'Signing authority 2026.docx', path: 'SharePoint/Management', page: 'page 2', h: 'Section 3. Purchases',
          nh: 'Section 4. Service Agreements', next: 'Agreements that run longer than one year must be signed by the CEO after review by the CFO.',
          body: ['Vendor quotes and purchase orders over $5,000 before tax must be signed by ', 'the CEO or, in the CEO’s absence, the CFO', '. Department heads may sign for anything up to that amount.'],
        },
        {
          d: 2, a: 'Yes, up to $15,000 per occurrence after the deductible, even off your premises.',
          l: ['Yes, up to $15,000', 'per occurrence after', 'the deductible, even', 'off your premises.'],
          file: 'Business owners policy 2026.pdf', path: 'Drive/Insurance', page: 'page 12', h: 'Section 7. Property on Loan',
          nh: 'Section 8. Exclusions', next: 'We will not pay for loss or damage caused by wear and tear or by lack of maintenance.',
          body: ['', 'We cover property you own while it is temporarily on loan to your customers, on or off your premises, up to $15,000 per occurrence, after the deductible', ' shown in the Declarations.'],
        },
        { d: 7, none: true, a: 'I can’t find that in the folders you’ve shared with me.', l: ['I can’t find that', 'in the folders you’ve', 'shared with me.'] },
      ],
      signup: {
        empty: 'Enter your email address.',
        wrong: 'That address isn’t valid. It should look like name@company.com.',
        busy: 'One moment', done: 'Done',
        thanks: 'Thank you. Tiroir is a fictional brand, so you won’t get an email.',
      },
      faq: {
        examples: 'Examples:', instead: 'Try one of these:',
        empty: 'Type your question in the box.',
        none: 'I can’t find that on this page.',
        quote: (t) => `“${t}”`,
        near: ['much', 'price', 'pricing', 'trial', 'folders', 'files', 'secure', 'security', 'reliable', 'answers', 'google', 'sharepoint', 'dropbox'],
        index: [
          { s: ['trial', 'free', 'try', 'test', 'start'], w: ['first', 'month', 'version'], ids: ['p-essai'], where: 'In the “Pricing” section' },
          { s: ['pric', 'cost', 'fee', 'fees', 'expens', 'cheap', 'afford', 'dollar', 'pay', 'paid', 'payment', 'charg', 'monthly', 'subscri', 'billing', 'billed', 'budget', 'rate', 'plan', 'tax', 'taxes', 'person', 'people', 'user', 'seat'], w: ['much', 'many', 'month', 'per', 'extra', 'number', 'bill', 'invoic', 'includ'], ids: ['p-prix', 'p-unit'], where: 'In the “Pricing” section' },
          { s: ['drive', 'google', 'sharepoint', 'dropbox', 'secur', 'safe', 'confidenti', 'access', 'privat', 'privacy', 'authoriz', 'permission', 'folder', 'cloud', 'connect', 'integrat', 'compatib', 'read', 'see', 'choose', 'tool', 'apps', 'protect'], w: ['share', 'sharing', 'file', 'document', 'data', 'which', 'invoic', 'bill', 'contract', 'support', 'pdf', 'pdfs', 'docs', 'open', 'email', 'emails', 'respect'], ids: ['p-acces', 'p-sources'], where: 'In the “Demo” section' },
          { s: ['wrong', 'mistake', 'error', 'reliab', 'accura', 'trust', 'invent', 'verif', 'check', 'proof', 'prove', 'come', 'cite', 'citation', 'source', 'halluc', 'passage', 'right', 'correct', 'quote', 'quotes', 'original'], w: ['answer', 'see', 'file', 'document', 'where', 'up', 'show', 'true'], ids: ['p-preuve'], where: 'In the “Demo” section' },
          { s: ['demo', 'exampl'], w: ['see', 'watch'], ids: ['demo-titre'], where: 'In the “Demo” section' },
          { s: ['work', 'function', 'use', 'uses', 'using', 'search'], w: ['how', 'what', 'question', 'answer'], ids: ['p-comment'], where: 'At the top of the page' },
          { s: ['fiction', 'fake', 'real', 'exist', 'topiary', 'demonstration', 'studio', 'company', 'brand', 'behind', 'design', 'made', 'creat', 'built', 'site', 'website'], w: ['who'], ids: ['p-fictif'], where: 'At the bottom of the page' },
        ],
        after: /\b(after|afterwards|then|once)\b/, ai: /\bai\b/, same: [[/\bma(de?|kes?|king) (\w+ ){0,2}up\b/g, 'invent']],
        stop: 'once afterwards happen happens offer offers the an and or of to in on at for from by with without is are was were be been am do does did don doesn didn isn aren wasn won '
          + 'wouldn couldn shouldn can could will would should may might must has have had having you he she it its we they me my mine your yours our '
          + 'ours us them their this that these those there here what which who whom whose when where why how much many if then so but not no yes '
          + 'any some all every each more most very just also too only about into out up down over under as than get gets got give make makes need '
          + 'small big large ok okay something possible always never ever often really actually still already only before buy buying stay stays remain first later now again else other others own both same between while since able going go goes know put say says tell told let lets period lot lots depend same kept long last own original look add keep limit certain ask find product during after done everyone whats hows one per month year team know show whole entire everything exact exactly two three four five ten twenty hundred needs want please tell ll ve re tiroir',
      },
    },
  };
  const TXT = TEXTS[document.documentElement.lang === 'fr' ? 'fr' : 'en'];

  /* arrivé de l'autre langue (lang.js) : l'ouverture a déjà été vue, la page est là tout de suite */
  const TWIN = document.documentElement.classList.contains('is-twin');

  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fontsReady = Promise.race([
    document.fonts ? Promise.all([document.fonts.ready, document.fonts.load('400 17px Karla'), document.fonts.load('500 20px Karla'), document.fonts.load('400 48px "Bodoni Moda"')]) : Promise.resolve(),
    sleep(1600),
  ]);
  const onView = (el, th, fn) => new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el);
  /* =========================================================
     La matière : l'encre cobalt et le papier imprimés, deux tuiles de 640 px sans raccord, de la couleur exacte des jetons.
     Elles arrivent en fondu une fois décodées et défilent avec la page (tiroir.css, --tx).
     ========================================================= */
  Promise.all([['--tex-sky', 'ciel'], ['--tex-paper', 'papier']].map(([v, n]) => {
    const im = new Image(); im.src = `img/${n}${DPR() > 1.2 ? '-2x' : ''}.webp`;
    return im.decode().then(() => document.documentElement.style.setProperty(v, `url("${im.src}")`));
  })).then(() => document.documentElement.classList.add('tx-on'), () => {});

  /* =========================================================
     En-tête : la façade. En haut de page, posé sur le ciel ; la bande cobalt se forme sur les premiers pixels
     de défilement (tiroir.css, timeline de défilement). Plus bas, l'en-tête suit le défilement au pixel près :
     il se range quand on descend, ressort quand on remonte ; quand le défilement s'arrête à mi-course,
     il finit son geste (vers le haut ou vers le bas, selon le dernier sens).
     ========================================================= */
  const head = $('.head');
  const html = document.documentElement;
  const menuBtn = $('.menu-btn'), menu = $('#menu'), menuLabel = $('.menu-btn-label');
  let lastY = Math.max(0, scrollY), menuOpen = false;
  let hTarget = 0, hShown = 0, hMax = 84, lastDir = 0, idleT = 0, hLoop = false, hLast = 0, hTau = 55;
  /* arrivé de l'autre langue, la page se remet à sa place (lang.js) : ce défilement-là ne range pas l'en-tête */
  let settling = TWIN;
  /* rechargée ou reprise par le bouton Retour, la page se rouvre à sa place d'un coup (index.html, tête) ; ses liens défilent ensuite en douceur */
  addEventListener('load', () => setTimeout(() => { html.style.scrollBehavior = ''; }, 600));
  if (TWIN) {
    const free = () => { settling = false; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((n) => addEventListener(n, free, { passive: true, once: true }));
    addEventListener('load', () => setTimeout(free, 900));
  }
  const measureHead = () => { hMax = head.offsetHeight + 20; };   // la bande et sa poignée (14 px), plus une marge
  measureHead();
  /* L'en-tête rattrape sa cible en douceur (approche exponentielle : constante de temps de 55 ms quand il suit le défilement,
     90 ms quand il finit son geste) : il reste attaché au doigt, et les crans d'une molette ne le font pas sauter. */
  function headTick(now) {
    const dt = Math.min(64, now - hLast); hLast = now;
    hShown += (hTarget - hShown) * (RM ? 1 : 1 - Math.exp(-dt / hTau));
    if (Math.abs(hTarget - hShown) < 0.1) hShown = hTarget;
    head.style.transform = hShown > 0.05 ? `translate3d(0, ${(-hShown).toFixed(2)}px, 0)` : '';
    head.classList.toggle('is-hidden', hShown >= hMax - 0.5);
    if (hShown !== hTarget) requestAnimationFrame(headTick); else hLoop = false;
  }
  function setTarget(v, tau) {
    hTarget = clamp(v, 0, hMax); hTau = tau || 55;
    if (!hLoop && hTarget !== hShown) { hLoop = true; hLast = performance.now(); requestAnimationFrame(headTick); }
  }
  /* quand le défilement s'arrête à mi-course, l'en-tête finit son geste dans le dernier sens */
  function settle() {
    if (hTarget <= 0.5 || hTarget >= hMax - 0.5) return;
    setTarget(lastDir > 0 ? (hTarget > hMax * 0.25 ? hMax : 0) : (hTarget < hMax * 0.75 ? 0 : hMax), 90);
  }
  const heroEl = $('.hero');
  function onScroll() {
    const y = Math.max(0, scrollY);
    const low = y > heroEl.offsetHeight - hMax;     // sur le papier, la poignée masquerait des mots
    if (head.classList.contains('is-low') !== low) head.classList.toggle('is-low', low);
    const st = (y > 24 || menuOpen) ? 'strip' : 'top';
    if (head.dataset.state !== st) head.dataset.state = st;
    const dy = y - lastY;
    lastY = y;
    if (dy) lastDir = Math.sign(dy);
    if (menuOpen || settling || (head.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))) { setTarget(0); return; }
    /* l'en-tête ne se range qu'au-delà de 55 % de la hauteur d'écran, et jamais plus que la distance parcourue au-delà */
    const room = Math.max(0, y - innerHeight * 0.55);
    setTarget(Math.min(hTarget + dy, room));
    clearTimeout(idleT);
    idleT = setTimeout(settle, 140);
  }
  addEventListener('scroll', onScroll, { passive: true });
  head.addEventListener('focusin', () => setTarget(0, 90));
  addEventListener('resize', measureHead);
  onScroll();

  /* La section en cours, mise en avant dans la navigation (les autres liens s'effacent un peu, tiroir.css). */
  const navLinks = $$('.nav-link, .menu-link');
  const secs = ['dossiers', 'tarif'].map((id) => document.getElementById(id));
  const seen = new Map();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => seen.set(e.target.id, e.isIntersecting));
    const cur = secs.find((s) => seen.get(s.id));
    navLinks.forEach((a) => {
      const on = cur && a.getAttribute('href') === '#' + cur.id;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach((s) => io.observe(s));

  /* Menu de téléphone : le panneau sort comme un tiroir. Focus gardé dans le panneau, Échap ferme. */
  const outside = [$('main'), $('.end'), $('.skip')];
  const trapList = () => [menuBtn, ...$$('.brand, .lang__to, .head-cta', head), ...$$('a, button', menu)];
  let closeT = 0;
  function openMenu() {
    if (menuOpen) return;
    menuOpen = true; clearTimeout(closeT); head.classList.add('is-menu');
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true'); menuLabel.textContent = TXT.close;
    html.classList.add('is-locked');
    outside.forEach((el) => el && (el.inert = true));
    onScroll();
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    setTimeout(() => { if (menuOpen) $('.menu-link', menu).focus({ preventScroll: true }); }, RM ? 0 : 120);
  }
  function closeMenu(focusBack) {
    if (!menuOpen) return;
    menuOpen = false; head.classList.remove('is-menu');
    menu.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false'); menuLabel.textContent = TXT.menu;
    html.classList.remove('is-locked');
    outside.forEach((el) => el && (el.inert = false));
    closeT = setTimeout(() => { if (!menuOpen) menu.hidden = true; }, RM ? 0 : 480);
    if (focusBack) menuBtn.focus({ preventScroll: true });
    onScroll();
  }
  menuBtn.addEventListener('click', () => (menuOpen ? closeMenu(true) : openMenu()));
  [head, menu].forEach((el) => el.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(false); }));
  document.addEventListener('keydown', (e) => {
    if (!menuOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if (e.key !== 'Tab') return;
    const list = trapList(), i = list.indexOf(document.activeElement);
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); list[list.length - 1].focus(); }
    else if (!e.shiftKey && (i === list.length - 1 || i < 0)) { e.preventDefault(); list[0].focus(); }
  });
  matchMedia('(min-width: 880px)').addEventListener('change', (m) => { if (m.matches) closeMenu(false); });
  addEventListener('popstate', () => closeMenu(true));          // the Back button: the page moves behind the panel

  /* Le survol des liens et des boutons : le libellé roule (tiroir.css, .roll). Deux copies du texte dans une fente ;
     la seconde est cachée aux lecteurs d'écran et à la recherche du pied de page (aria-hidden). */
  function roll(el) {
    const t = el.textContent;
    if (!t.trim() || el.querySelector('.roll')) return;
    const r = document.createElement('span'), i = document.createElement('span'), a = document.createElement('span'), b = document.createElement('span');
    r.className = 'roll'; i.className = 'roll-in'; b.className = 'roll-b'; b.setAttribute('aria-hidden', 'true');
    a.textContent = t; b.textContent = t;
    i.append(a, b); r.append(i);
    el.textContent = ''; el.append(r);
  }
  /* le libellé d'un lien ou d'un bouton, sans sa copie */
  const label = (el) => ($('.roll-in > span', el) || el).textContent.trim();
  $$('.trait').forEach(roll);
  $$('.btn').forEach((btn) => { const lab = $('.btn-label', btn) || btn; if (!lab.children.length) roll(lab); });

  /* =========================================================
     Gestures. One clock for everything drawn by hand: it stops when nothing moves.
     ========================================================= */
  function cubicBezier(x1, y1, x2, y2) {
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const m = 1 - t;
        const fx = 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t - x;
        const dfx = 3 * m * m * x1 + 6 * m * t * (x2 - x1) + 3 * t * t * (1 - x2);
        if (Math.abs(fx) < 1e-5 || Math.abs(dfx) < 1e-6) break;
        t = clamp(t - fx / dfx, 0, 1);
      }
      const m = 1 - t;
      return 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t;
    };
  }
  const E = {
    heavy: cubicBezier(0.6, 0, 0.3, 1),         // paper and the camera: slow to start, short to stop
    fly: cubicBezier(0.52, 0, 0.2, 1),
  };
  /* A wooden drawer: it is heavy to start, gathers speed and knocks against its stop at 82 % of the time; it comes back once, by
     1.5 px, and rests. « travel » is the way it goes, in pixels of the screen. */
  const HIT = 0.82, drive = cubicBezier(0.56, 0, 0.74, 0.72), BOUNCE = 1.5;
  const wood = (travel) => {
    const back = travel > 4 ? Math.min(0.12, BOUNCE / travel) : 0;
    return (u) => { if (u < HIT) return drive(u / HIT); const v = (u - HIT) / (1 - HIT); return 1 - back * Math.sin(Math.PI * Math.pow(v, 0.8)); };
  };
  const linear = (u) => u;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const jobs = new Set(); let tapping = false;               // tapping: a locked drawer between two knocks, still a moving thing
  const dirty = new Set();       // what has to be drawn again: once per frame, when every gesture has moved
  let ticking = false;
  function tick(now) {
    jobs.forEach((job) => { if (!job(now)) jobs.delete(job); });
    if (!jobs.size) DF.redraw();       // the last gesture is over: everything is set back on whole pixels, the text is sharp
    dirty.forEach((draw) => draw()); dirty.clear();
    ticking = jobs.size > 0;
    if (ticking) requestAnimationFrame(tick);
  }
  function run(job) {
    jobs.add(job);
    if (!ticking) { ticking = true; requestAnimationFrame(tick); }
  }
  const glide = (ms, delay, ease, fn) => new Promise((done) => {
    let t0 = null;
    run((now) => {
      if (t0 === null) t0 = now + delay;
      if (now < t0) return true;
      const u = clamp((now - t0) / ms, 0, 1);
      fn(ease(u));
      if (u < 1) return true;
      done(); return false;
    });
  });

  /* An answer arrives word by word. The whole sentence is laid out from the start: no line moves. */
  function say(el, what, delay = 0, step = 38) {
    const my = el._say = (el._say || 0) + 1, text = what.a || what, set = () => (what.l ? lines(el, what) : (el.textContent = text));
    if (RM) { set(); return Promise.resolve(true); }
    el.textContent = '';
    el.style.setProperty('--wd', `${delay}ms`); el.style.setProperty('--ws', `${step}ms`);
    let n = 0;
    (what.l || [text]).forEach((row, j) => {
      let to = el;
      if (what.l) { if (j) el.append(' '); to = document.createElement('span'); to.className = 'l'; el.append(to); }
      row.split(' ').forEach((p, i) => {
        const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--w', n++); s.textContent = p;
        if (i) to.append(' '); to.append(s);
      });
    });
    return sleep(delay + n * step + 200).then(() => { if (el._say !== my) return false; set(); return true; });
  }

  /* The highlighter on a quoted passage: one plain rectangle per line, behind the words, that grows from the left (tiroir.css, .hl).
     A plain colour and a transform: nothing has to be painted when it starts. */
  const LIGNE = ['.crayon', [1.06, 0.13, 0]];        // on the sky, the marker is a line under the words
  function felt(p, sel = 'mark', [y0, h, pad] = [0.12, 0.78, 2]) {
    $$('.hl', p).forEach((e) => e.remove());
    const m = $(sel, p), sheet = p.closest('.ask');
    if (!m || !p.offsetWidth) return;
    if (sheet) sheet.style.setProperty('transform', 'none', 'important');      // measured flat, even while the card flies
    const o = p.getBoundingClientRect(), words = document.createRange();
    words.selectNodeContents(m);
    const q = p.offsetWidth / o.width, rs = [...(sel === 'mark' ? m : words).getClientRects()].filter((r) => r.width > 1), total = rs.reduce((a, r) => a + r.width, 0);
    if (sheet) sheet.style.removeProperty('transform');
    let done = 0;
    rs.forEach((r, i) => {
      const e = document.createElement('i'), ms = 640 * (r.width / total);
      e.className = 'hl';
      e.style.cssText = `left:${((r.left - o.left) * q - pad).toFixed(2)}px;top:${((r.top - o.top + r.height * y0) * q).toFixed(2)}px;width:${(r.width * q + 2 * pad).toFixed(2)}px;height:${(r.height * h * q).toFixed(2)}px;`
        + `transition-duration:${ms.toFixed(0)}ms;transition-delay:${done.toFixed(0)}ms;transition-timing-function:cubic-bezier(${i ? 0.33 : 0.5}, ${i ? 0.33 : 0}, ${i < rs.length - 1 ? '.67, .67' : '.3, 1'})`;
      done += ms; p.append(e);
    });
  }

  /* Opened in the portfolio, the first gesture waits until its curtain leaves: the page says hello to its parent; told to hold,
     it waits for the cue (4 s at most); with no answer within 150 ms (alone, or in any other frame) it starts. */
  const cue = new Promise((go) => {
    if (window.parent === window) { go(); return; }
    let held = false;
    const done = () => { removeEventListener('message', on); go(); };
    function on(e) {
      const k = e.source === parent && e.data && e.data.type;
      if (k === 'portfolio:hold' && !held) { held = true; setTimeout(done, 4000); } else if (k === 'portfolio:reveal') done();
    }
    addEventListener('message', on);
    parent.postMessage({ type: 'landing:hello' }, '*');
    setTimeout(() => { if (!held) done(); }, 150);
  });

  const QA = TXT.qa;

  /* =========================================================
     The photographed dresser (first screen and footer, the same photo; in the footer its second drawer carries the name plate of the
     brand, the logo itself). The page shows the photo of the closed dresser; the two drawers are cut
     out of the photo of the same dresser, open. Each piece slides along its drawer's axis (an affine map from the open photo to
     the closed one, measured on the fronts), is cut by the left edge of its opening, and brings its shadow with it.
     At 0 nothing is drawn: it is the closed photo. At 1 it is the open photo.
     All coordinates are pixels of the 6122 px photo.
     ========================================================= */
  const SHUT = [
    { a: 0.99417, b: 0.00263, tx: -37.09417, c: -0.00037, d: 0.98703, ty: 12.05312 },
    { a: 0.98985, b: 0.0037, tx: -91.02285, c: 0.00135, d: 0.97552, ty: 11.39541 },
  ];
  const HOLE = [[[2994, 425], [2979, 654]], [[2977, 678], [2961, 910]]];                       // the left edge of each opening
  const SHADE = [
    [[2994, 430, 2994, 430], [2993, 440, 2993, 457], [2993, 440, 2931, 487], [2979, 654, 2915, 721], [2979, 654, 2974, 721], [3549, 664, 3500, 692], [3549, 664, 3534, 660]],
    [[2977, 690, 2977, 690], [2975, 700, 2976, 714], [2975, 700, 2912, 781], [2961, 910, 2890, 1060], [3534, 908, 3416, 1060], [3534, 908, 3419, 1018], [3534, 908, 3434, 1006], [3534, 908, 3524, 906]],
  ];
  const FRONT = [[[3040, 426], [3614, 449], [3603, 657], [3026, 646]], [[3088, 685], [3668, 696], [3656, 909], [3073, 910]]];   // the fronts, in the open photo
  const CUT = { shade: [0, 2880, 400, 680, 680], hole: [[690, 2970, 415, 600, 260], [960, 2950, 665, 610, 255]], front: [[1225, 2900, 415, 730, 255], [1490, 2820, 672, 862, 250]] };   // atlas row, then x, y, w, h in the photo
  const ZONE = { x0: 2866, y0: 396, x1: 3700, y1: 1084 };
  const SLOT = { x: 3352, y: 689 };                                                            // where the card comes out, drawer open
  const PLATE = [$('#logo .lp'), $('#logo path:last-child')].map((n) => new Path2D(n.getAttribute('d')));
  function dresser(box, named = false) {
    const img = $('.photo', box), cv = $('.tirs', box), ctx = cv.getContext('2d');
    let atlas = null, patch = null, asked = 0, k = 0, d = 1, ox = 0, oy = 0, turn = 0;
    const p = [0, 0];
    function fit() {
      const b = box.getBoundingClientRect(), i = img.getBoundingClientRect();
      k = i.width / 6122; d = DPR();
      if (!k) return;
      const x = i.left - b.left + ZONE.x0 * k, y = i.top - b.top + (ZONE.y0 - 60) * k;
      const l = Math.floor(x), t = Math.floor(y), w = Math.ceil((ZONE.x1 - ZONE.x0) * k) + 2, h = Math.ceil((ZONE.y1 - ZONE.y0) * k) + 2;
      cv.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ox = (x - l) * d - ZONE.x0 * k * d; oy = (y - t) * d - ZONE.y0 * k * d;
      /* the pieces come from the same scale of the photo as the one on screen: same sharpness, no jump when they start to move */
      const pick = +(/-(\d+)\.\w+$/.exec(img.currentSrc) || [0, 0])[1];
      if (pick && pick !== asked) {
        asked = pick;
        const a = new Image(); a.src = `img/tiroirs-${pick}.webp`;
        api.ready = (a.decode ? a.decode() : Promise.resolve()).then(() => { atlas = a; draw(); }, () => {});
      }
      draw();
    }
    /* the plate of the drawer: it hides the knob, its handle takes its place. Drawn once by the processor on a small image: as shapes,
       its first appearance kept the graphics card busy for 200 ms */
    const PX = 3262, PY = 736, PW = 220, PH = 136;
    function sign(m) {
      const q = k * d, [plate, frame] = PLATE;
      if (!patch || patch.q !== q) {
        const sx = atlas.naturalWidth / 862, sy = atlas.naturalHeight / 1750, r = CUT.front[1], o = 2 * q;
        const wood = document.createElement('canvas'); wood.width = 124; wood.height = 92;
        const g = wood.getContext('2d', { willReadFrequently: true }); g.drawImage(atlas, (3178 - r[1]) * sx, (r[0] + 753 - r[2]) * sy, 124 * sx, 92 * sy, 0, 0, 124, 92);
        g.globalCompositeOperation = 'destination-in';
        [[124, 0, 0.16], [0, 92, 0.1]].forEach(([x, y, f]) => { const l = g.createLinearGradient(0, 0, x, y); [[0, 0], [f, 1], [1 - f, 1], [1, 0]].forEach(([at, a]) => l.addColorStop(at, `rgba(0, 0, 0, ${a})`)); g.fillStyle = l; g.fillRect(0, 0, 124, 92); });
        patch = document.createElement('canvas'); patch.width = Math.ceil(PW * o); patch.height = Math.ceil(PH * o); patch.q = q;
        const c = patch.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.setTransform(o, 0, 0, o, -PX * o, -PY * o);
        c.save(); c.transform(1, 0.019, 0, 1, 0, -2.6); c.drawImage(wood, 3330, 756 - 3330 * 0.019, 124, 92); c.restore();      // the panel, clean, over the knob
        c.transform(2.65, 0.05, -0.18, 2.65, 3372, 804); c.translate(-28.5, 3.03);
        c.fillStyle = 'rgba(60, 40, 16, .16)'; [0.5, 1, 1.5].forEach((n) => { c.save(); c.translate(-n, n); c.fill(frame, 'evenodd'); c.restore(); });
        c.fillStyle = '#fffaf3'; c.fillRect(-5.1, -19.3, 67.2, 24.1);
        c.fillStyle = '#0e4c9e'; c.fill(plate, 'evenodd'); c.fill(frame, 'evenodd');
      }
      ctx.save(); ctx.setTransform(q * m.a, q * m.c, q * m.b, q * m.d, ox + q * m.tx, oy + q * m.ty);
      ctx.drawImage(patch, PX, PY, patch.width / (2 * q), patch.height / (2 * q)); ctx.restore();
    }
    const put = (r, m) => {
      const q = k * d, sx = atlas.naturalWidth / 862, sy = atlas.naturalHeight / 1750;
      if (m) ctx.setTransform(q * m.a, q * m.c, q * m.b, q * m.d, ox + q * m.tx, oy + q * m.ty); else ctx.setTransform(q, 0, 0, q, ox, oy);
      ctx.drawImage(atlas, 0, r[0] * sy, r[3] * sx, r[4] * sy, r[1], r[2], r[3], r[4]);
    };
    function draw() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      if (!atlas || !k) return;
      ctx.imageSmoothingQuality = 'high';
      const q = k * d;
      for (let i = 0; i < 2; i++) {
        if (p[i] <= 0) continue;
        ctx.save(); ctx.setTransform(q, 0, 0, q, ox, oy); ctx.beginPath();
        SHADE[i].forEach(([x0, y0, x1, y1]) => ctx.lineTo(lerp(x0, x1, p[i]), lerp(y0, y1, p[i])));
        ctx.closePath(); ctx.clip(); put(CUT.shade); ctx.restore();
      }
      for (let i = 0; i < 2; i++) {
        if (p[i] <= 0) continue;
        const s = SHUT[i], u = p[i], m = { a: lerp(s.a, 1, u), b: lerp(s.b, 0, u), tx: lerp(s.tx, 0, u), c: lerp(s.c, 0, u), d: lerp(s.d, 1, u), ty: lerp(s.ty, 0, u) };
        /* the first twentieth of the way: the pieces come over the photo in a fade, the hole only around the front */
        const a = Math.min(1, u / 0.05);
        ctx.save(); ctx.globalAlpha = a;
        if (a < 1) {
          ctx.setTransform(q, 0, 0, q, ox, oy); ctx.beginPath(); ctx.rect(2800, 380, 1000, 720);
          FRONT[i].forEach(([x, y], n) => { const X = m.a * x + m.b * y + m.tx, Y = m.c * x + m.d * y + m.ty; if (n) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
          ctx.closePath(); ctx.clip('evenodd');
        }
        put(CUT.hole[i]); ctx.restore();
        const [[x0, y0], [x1, y1]] = HOLE[i], sl = (x1 - x0) / (y1 - y0);
        ctx.save(); ctx.setTransform(q, 0, 0, q, ox, oy); ctx.beginPath();
        ctx.moveTo(x0 - 60 * sl, y0 - 60); ctx.lineTo(3800, y0 - 60); ctx.lineTo(3800, y1 + 60); ctx.lineTo(x1 + 60 * sl, y1 + 60); ctx.closePath();
        ctx.clip(); ctx.globalAlpha = a; put(CUT.front[i], m); ctx.restore();
        if (named && i) sign(m);
      }
      if (named && p[1] <= 0) sign(SHUT[1]);
    }
    const api = {
      img, fit, ready: Promise.resolve(),
      set(a, b) { p[0] = a; p[1] = b; draw(); },
      /* the lower drawer first, the one above 110 ms later; the last call wins, from wherever the drawers are */
      slide(to, ms) {
        const from = [p[0], p[1]], my = ++turn;
        return Promise.all((named ? [null, 0] : [110, 0]).map((late, i) => {
          if (late === null) return null; const e = wood(Math.abs(to - from[i]) * 120 * k); return glide(ms, late, linear, (u) => { if (my !== turn) return; p[i] = lerp(from[i], to, e(u)); dirty.add(draw); });
        }));
      },
      /* locked: the lower drawer gives a little under the hand, twice, and stays shut */
      async force() {
        if (p[1] > 0.01) { await api.slide(0, 460); if (p[1] > 0.01) return; }
        const my = ++turn;
        for (const far of [0.07, 0.1]) for (const way of [[0, far, 120], [far, 0, 130]]) { await glide(way[2], way[0] ? 0 : 60, E.fly, (e) => { if (my !== turn) return; p[0] = 0; p[1] = lerp(way[0], way[1], e); dirty.add(draw); }); if (my !== turn) return; }
      },
      at: (x, y) => { const i = img.getBoundingClientRect(); return { x: i.left + x * k, y: i.top + (y - 60) * k, k }; },
    };
    return api;
  }
  const isIn = (im) => (im.complete && im.naturalWidth ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))
    .then(() => (im.decode ? im.decode().catch(() => {}) : null));
  $$('.photo').forEach((im) => isIn(im).then(() => im.classList.add('is-ready')));

  /* =========================================================
     First screen: the drawers slide open, the card comes out, the answer and its proof can be read within three seconds
     ========================================================= */
  const hero = $('.hero'), root = document.documentElement;
  const ask = $('.ask', hero), askA = $('.ask-a', ask), ANSWER = askA.textContent;
  const askP = $('.ask-p', ask);
  const top = dresser($('.hill', hero));
  if (RM || TWIN) { top.set(1, 1); ask.classList.add('is-lu'); }
  fontsReady.then(() => { let w = 0; new ResizeObserver(() => { if (askP.clientWidth !== w) { w = askP.clientWidth; felt(askP); } }).observe(askP); });
  isIn(top.img).then(top.fit);
  /* The card comes straight up out of the open drawer, cut by its front, then reaches its place on one curve while it grows
     (it comes towards us). It leans with its speed and settles without a bounce. */
  function pathOf(g) {
    const pts = [], len = [0];
    for (let i = 0; i <= 80; i++) {
      const t = i / 80, m = 1 - t;
      pts.push([0, 1].map((c) => m * m * m * g[0][c] + 3 * m * m * t * g[1][c] + 3 * m * t * t * g[2][c] + t * t * t * g[3][c]));
      if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const at = (d) => {
      const target = clamp(d, 0, 1) * len[80];
      let i = 1;
      while (i < 80 && len[i] < target) i++;
      const f = (target - len[i - 1]) / ((len[i] - len[i - 1]) || 1);
      return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
    };
    at.total = len[80];
    return at;
  }
  /* three frames on time in a row: a busy first load must not cut the drawer in the middle of its run. 700 ms at most */
  const quiet = () => new Promise((done) => {
    const from = performance.now(); let last = from, calm = 0;
    const tick = () => { const now = performance.now(); calm = now - last < 24 ? calm + 1 : 0; last = now; if (calm > 2 || now - from > 700) done(); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  /* measured before the page opens, played when the drawer is open */
  function prepareCard(el, from, lift = 40) {
    const r = el.getBoundingClientRect(), S = from.at(SLOT.x, SLOT.y);
    const C = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const s0 = Math.min(0.42, (430 * S.k) / r.width), half = (r.height * s0) / 2;
    const A = [S.x, S.y + half + 2], up = Math.max(half * 2 + lift, 0.5 * Math.abs(S.y - C.y));
    const path = pathOf([A, [S.x, S.y - up], [lerp(S.x, C.x, 0.62), C.y - 0.04 * r.height], [C.x, C.y]]);
    const out = (2 * half + 6) / path.total, ms = clamp(1080 + path.total * 0.45, 1240, 1500), N = 48;
    const xs = (u) => path(E.fly(clamp(u, 0, 1)))[0];
    let vmax = 1e-6;
    const v = (u) => xs(u + 0.01) - xs(u - 0.01);
    for (let i = 0; i <= N; i++) vmax = Math.max(vmax, Math.abs(v(i / N)));
    const frames = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, e = E.fly(u), [x, y] = path(e), s = lerp(s0, 1, Math.pow(smooth(out * 0.9, 1, e), 1.25));
      const hidden = e < out * 1.02 ? Math.max(0, (y + (r.height * s) / 2 - S.y) / s) : 0;
      frames.push({
        offset: u,
        transform: `translate(${(x - C.x).toFixed(2)}px, ${(y - C.y).toFixed(2)}px) rotate(${(lerp(1.1, 0, smooth(0, 1, e)) + 1.8 * (v(u) / vmax) * smooth(out * 0.8, out * 3, e)).toFixed(3)}deg) scale(${s.toFixed(4)})`,
        clipPath: `inset(0px 0px ${(hidden >= r.height ? r.height + 2 : hidden).toFixed(1)}px 0px)`,
      });
    }
    frames.forEach((f) => { if (f.clipPath === 'inset(0px 0px 0.0px 0px)') f.clipPath = 'inset(-40px -40px -40px -40px)'; });
    return { ms, play: (delay) => el.animate(frames, { duration: ms, delay, easing: 'linear', fill: 'backwards' }) };
  }
  const photo = Promise.race([isIn(top.img), sleep(1200)]), opened = Promise.all([cue, fontsReady]);        // the words do not wait for the photo
  opened.then(async () => {
    if (RM || TWIN) { if (!TWIN) root.classList.add('rv-open'); return; }
    top.fit();
    const card = prepareCard(ask, top), t0 = performance.now();
    ask.style.visibility = 'hidden';
    root.classList.add('rv-open');
    await photo;
    const up = 480, flight = card.play(up);          // the card leaves when the drawer has knocked against its stop
    flight.pause(); ask.style.visibility = '';       // its layer is ready before anything moves
    await Promise.all([sleep(Math.max(60, 440 - (performance.now() - t0))), Promise.race([top.ready, sleep(500)])]);
    await quiet();
    flight.play();
    say(askA, ANSWER, up + card.ms * 0.62, 28);
    setTimeout(() => ask.classList.add('is-lu'), up + card.ms + 60);
    top.slide(1, 780);
  });
  if (/[?&]bench/.test(location.search)) window.__tiroir = { get top() { return top; }, get end() { return end; } };

  /* =========================================================
     The scene: one dresser, seen from the front, holds every folder. The drawers Tiroir may read stand ajar; the others are
     locked. On a question, the right drawer comes further out, Tiroir riffles through the cards, the page rises out of the drawer,
     the passage is highlighted and the answer is written on the left. The question no folder can answer: a locked drawer gives
     twice under the hand, stays shut, and Tiroir says so.
     Every front is a piece of the photo, scaled from one vanishing point; the sun of the photo casts its shadow, on the wood as on
     the labels. Coordinates are pixels of the source photo (the file starts at 200, 60).
     ========================================================= */
  const FACE = {
    fronts: [[179, 401, 2278, 3049], [179, 400, 3077, 3836], [430, 652, 2279, 3050], [429, 650, 3077, 3837], [680, 902, 2280, 3050], [678, 899, 3078, 3838], [930, 1152, 2279, 3051], [927, 1149, 3078, 3838]],   // top, bottom, left, right
    out: [0.045, 0.045, 0.05, 0.05, 0, 0.048, 0, 0],        // how far each allowed drawer stands ajar
    go: 0.085,                                              // the drawer of the question
    vp: [3062, -600], sun: [-1350, 820],                    // the vanishing point; the shadow, per unit of scale: the sun is low, on the right
    plate: [0.62, 0.4], knob: 0.72,                         // down the front: the label of a locked drawer, of an open one, and its brass knob
    grain: [2232, 196, 14, 180],                            // a piece of the left post, for the sides of the drawers
    body: [2220, 130, 3897, 1212], ledge: [2184, 96, 3932, 152], zone: [2120, 60, 3990, 1330],
  };
  /* A shadow, from its outer edge to the wood it touches: [how far it reaches, how much its far end spreads, its share of dark].
     The first seven make the penumbra, sharp where the drawer touches the dresser and soft at the far end; the others darken the near part.
     At the darkest it is the shadow of the photo. */
  const SHADE_OF = [4.5, 3, 1.5, 0, -1.5, -3, -4.5].map((spread) => [1, spread, 0.108]).concat([0.86, 0.72, 0.58, 0.44, 0.3, 0.16].map((reach) => [reach, -4.5, 0.045]));
  const DARK = '15, 17, 10';
  const LOCK = new Path2D('M3.6 .55Q2.98 .55 2.41 .79 1.87 1.02 1.44 1.44 1.02 1.87 .79 2.41 .55 2.98 .55 3.6V14.4Q.55 15.02 .79 15.59 1.02 16.13 1.44 16.56 1.87 16.98 2.41 17.21 2.98 17.45 3.6 17.45H10.4Q11.02 17.45 11.59 17.21 12.13 16.98 12.56 16.56 12.98 16.13 13.21 15.59 13.45 15.02 13.45 14.4V3.6Q13.45 2.98 13.21 2.41 12.98 1.87 12.56 1.44 12.13 1.02 11.59 .79 11.02 .55 10.4 .55ZM3.6 1.85H10.4Q10.76 1.85 11.08 1.99 11.39 2.12 11.64 2.36 11.88 2.61 12.01 2.92 12.15 3.24 12.15 3.6V14.4Q12.15 14.76 12.01 15.08 11.88 15.39 11.64 15.64 11.39 15.88 11.08 16.01 10.76 16.15 10.4 16.15H3.6Q3.24 16.15 2.92 16.01 2.61 15.88 2.36 15.64 2.12 15.39 1.99 15.08 1.85 14.76 1.85 14.4V3.6Q1.85 3.24 1.99 2.92 2.12 2.61 2.36 2.36 2.61 2.12 2.92 1.99 3.24 1.85 3.6 1.85ZM7 5.3A1.9 1.9 0 0 1 8 8.8L8.4 12.3H5.6L6 8.8A1.9 1.9 0 0 1 7 5.3Z');
  const under = matchMedia('(max-width: 1239px)');                // the dresser stands under the questions (tiroir.css)
  const near = matchMedia('(max-width: 719px), (max-width: 879px) and (max-height: 520px)');      // a phone: the dresser is wider than the screen, a camera shows it whole, then goes to a drawer
  const flat = matchMedia('(min-width: 600px) and (max-width: 879px) and (max-height: 520px)');      // the phone lies down: the answer and its page side by side
  const face = $('.face'), scene = $('.scene'), reply = $('.reply', scene), replyQ = $('.reply-q', scene), live = $('.reply-live'), qs = $$('.q', scene);
  const slot = $('.slot', face), fiche = $('.fiche', slot);

  const dresserFront = (() => {
    const box = $('.face-photo', face), img = $('.photo', box), cv = $('.face-cv', box), ctx = cv.getContext('2d');
    const Z = FACE.zone, [vx, vy] = FACE.vp, z = FACE.fronts.map(() => 0), lift = FACE.fronts.map(() => -1);
    const page = { i: -1, y: 0, w: 0, h: 0, rest: 0 };        // the page out of its drawer: which one, how far it is still inside (px), its size (px), what stays inside when it is up
    /* the cards: five strips, once for each depth in the drawer (the deeper, the darker) */
    const strips = new Image(), knob = new Image(), deep = [];
    strips.src = 'img/fiches.webp'; knob.src = 'img/bouton.webp';
    const bake = Promise.all([strips.decode(), knob.decode()]).then(() => {
      for (let n = 0; n < 5; n++) {
        const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 720; c.height = 440;
        x.drawImage(strips, 0, 0, 720, 440); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(20, 14, 4, ${0.36 * (0.84 - n * 0.17)})`; x.fillRect(0, 0, 720, 440);
        deep.push(c);
      }
    }).catch(() => {});
    const plate = document.createElement('canvas');              // the photo, painted once: the browser forgets a large decoded picture, and decoding it again holds a frame for 100 ms
    let bmp = null, photo = null, bq = 1, k = 0, d = 1, ox = 0, oy = 0, src = '', cam = [0, 0, 1], aim = -1, camTurn = 0;
    const px = (x, s) => vx + (x - vx) * s, py = (y, s) => vy + (y - vy) * s;
    const edge = (i) => 900 * Math.min(z[i], 0.008);         // the top edge of a front
    const replyFoot = () => (flat.matches ? 0 : reply.offsetTop + reply.offsetHeight - face.offsetTop);       // on a phone the answer is written in the sky of the dresser
    const footY = () => Math.min(face.clientHeight - (face.clientHeight < 670 && innerHeight < 721 ? 78 : 92), replyFoot() + 16 + page.h);     // and the page stands under it, its drawer at the foot of the window
    /* a tall page of a high drawer stops under the edge of the section, or under the answer */
    const rest = (i) => {
      const foot = (py(FACE.fronts[i][0] + 2, 1 + FACE.go) - 7.2 - 60) * k;
      const room = near.matches ? footY() - replyFoot() - 14 : under.matches ? foot + box.offsetTop - 20 : foot + box.offsetTop + face.offsetTop - scene.offsetHeight * (innerHeight > 810 ? 0.05 : 0.03);
      page.rest = Math.max(0, Math.ceil(page.h - room));
    };
    function fit() {
      const w0 = box.offsetWidth;
      if (!w0) return;
      k = w0 / 4600; d = DPR();
      const x = (Z[0] - 200) * k, y = (Z[1] - 60) * k, l = Math.floor(x), t = Math.floor(y), w = Math.ceil((Z[2] - Z[0]) * k) + 2, h = Math.ceil((Z[3] - Z[1]) * k) + 2;
      cv.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ox = (x - l) * d - Z[0] * k * d; oy = (y - t) * d - Z[1] * k * d;
      if (photo) {
        const r = Math.min(d, photo.width / w0), c = plate.getContext('2d'), h0 = box.offsetHeight, whole = near.matches ? framing(-1) : null;
        const more = whole ? Math.max(0, (face.clientHeight - whole[1]) / whole[2] - h0) + 8 : under.matches ? Math.max(140, ...FACE.fronts.map((f, i) => face.clientHeight - box.offsetTop - framing(i)[1] - h0 + 8)) : 0;      // the grass goes on to the foot of the scene, wherever the view looks
        plate.width = Math.round(w0 * r); plate.height = Math.round((h0 + more) * r);
        c.imageSmoothingQuality = 'high'; c.drawImage(photo, 0, 0, plate.width, Math.round(h0 * r));
        /* the clean grass of the photo, its last seventh, laid again and again over its own foot, larger as it comes nearer; each band fades in over the last one */
        const gy = photo.height * 0.855, gh = photo.height - gy, strip = h0 * 0.145 * r;
        for (let y = h0 * r - strip * 0.55, n = 1, lap = strip * 0.5; more && y < plate.height; n++) {
          const z = 1 + n * 0.3, h = Math.ceil(strip * z), sw = photo.width / z, sx = (photo.width - sw) * (n % 2 ? 0.2 : 0.8);
          const band = paint(plate.width, h, (g) => {
            g.imageSmoothingQuality = 'high'; g.drawImage(photo, sx, gy, sw, gh, 0, 0, plate.width, h);
            const f = g.createLinearGradient(0, 0, 0, lap); f.addColorStop(0, 'rgba(0, 0, 0, 0)'); f.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, plate.width, h);
          });
          c.drawImage(band, 0, Math.round(y)); lap = h * 0.36; y += h * 0.6;
        }
        if (!plate.parentNode) { plate.className = 'face-still'; img.after(plate); img.style.visibility = 'hidden'; }
      }
      draw();
    }
    /* The gradients are small pictures, painted once without the graphics card: a gradient drawn on the canvas costs about 100 ms
       the first time it is seen. */
    const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d', { willReadFrequently: true })); return c; };
    const fade = (w, h, stops, x1, y1, fill) => paint(w, h, (g) => { const f = g.createLinearGradient(0, 0, x1, y1); stops.forEach(([o, c]) => f.addColorStop(o, c)); g.fillStyle = f; fill(g); });
    const DIM = fade(4, 128, [[0, `rgba(${DARK}, .82)`], [0.45, `rgba(${DARK}, .5)`], [1, `rgba(${DARK}, .04)`]], 0, 128, (g) => g.fillRect(0, 0, 4, 128));       // a side of a drawer, dark at the back
    const RAIL = fade(4, 64, [[0, 'rgba(16, 11, 3, .85)'], [1, 'rgba(16, 11, 3, 0)']], 0, 64, (g) => g.fillRect(0, 0, 4, 64));                                    // the shade of the rail above an opening
    const INNER = fade(64, 128, [[0, '#171109'], [1, '#8d7b66']], 64, 0, (g) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 128); g.lineTo(0, 128); g.fill(); });  // the inner face of a side
    /* the convex outline of a set of points: the shadow of a box is the outline of its two ends */
    function hull(pts) {
      pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const half = (list) => { const o = []; list.forEach((q) => { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(q); }); o.pop(); return o; };
      return half(pts).concat(half(pts.slice().reverse()));
    }
    const corners = ([t, b, l, r], s, dx, dy, g) => [[l, t, -g, -g], [r, t, g, -g], [r, b, g, g], [l, b, -g, g]].map(([x, y, gx, gy]) => [px(x, s) + dx + gx, py(y, s) + dy + gy]);
    const poly = (pts) => { pts.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
    /* where the page stands: its foot in the slot, just behind the front of its drawer */
    function pageBox() {
      const [t, , l, r] = FACE.fronts[page.i], s = 1 + z[page.i], c = px((l + r) / 2, s), foot = py(t + 2, s) - edge(page.i), w = page.w / k / 2;
      return { c, foot, l: c - w, r: c + w, top: foot - Math.max(0, page.h - page.y) / k };
    }
    /* the shadows of the drawers that stand further out than « base », on the plane that is « base » out; a sheet of paper throws only itself */
    function shadows(base, drawers = true) {
      const up = page.i >= 0 && page.y < page.h - 1 ? pageBox() : null, dp = up ? z[page.i] * 0.9 - base : 0;
      SHADE_OF.forEach(([reach, spread, a]) => {
        ctx.beginPath();
        if (drawers) z.forEach((v, i) => {
          const dz = v - base;
          if (dz <= 0.0005) return;
          const far = corners(FACE.fronts[i], 1 + base + dz * reach, FACE.sun[0] * dz * reach, FACE.sun[1] * dz * reach, spread * Math.min(1, dz / 0.05));
          poly(hull(corners(FACE.fronts[i], 1 + base, 0, 0, 0).concat(far)));
        });
        if (up && dp > 0.0005) {
          const g = spread * Math.min(1, dp / 0.05), dx = FACE.sun[0] * dp * (0.5 + reach / 2), dy = FACE.sun[1] * dp * (0.5 + reach / 2);
          ctx.rect(up.l + dx - g, up.top + dy - g, up.r - up.l + 2 * g, up.foot - up.top + 2 * g);
        }
        ctx.fillStyle = `rgba(${DARK}, ${a})`; ctx.fill();
      });
    }
    /* one side of a drawer, seen from above: its top edge is a piece of the photographed post, laid from the back to the front;
       its inner face shows on the side of the vanishing point */
    function side(x0, x1, t, s, inner) {
      const y0 = t + 5, y1 = py(t, s) + 1, [gx, gy, gw, gh] = FACE.grain;
      const xi = px(inner, s);
      if (y1 - y0 < 1) return;
      if (Math.abs(xi - inner) > 1) { ctx.save(); ctx.transform((xi - inner) / 64, 0, 0, (y1 - y0) / 128, inner, y0); ctx.drawImage(INNER, 0, 0); ctx.restore(); }
      ctx.save();
      ctx.transform(1, 0, (px(x0, s) - x0) / (y1 - y0), 1, x0, y0);
      ctx.drawImage(bmp, (gx - Z[0]) * bq, (gy - Z[1]) * bq, gw * bq, gh * bq, 0, 0, x1 - x0, y1 - y0);
      ctx.drawImage(DIM, 0, 0, 4, 128, 0, 0, x1 - x0, y1 - y0);
      ctx.restore();
    }
    /* the brass knob and the label of a front, drawn on it so that the shadows fall on them too: the label holder of the logo for the
       folders Tiroir may read, a plate of the colour of the wood with its lock for the others */
    function hardware(i) {
      const [t, b, l, r] = FACE.fronts[i], s = 1 + z[i], q = k * d, cx = ox + q * px((l + r) / 2, s), open = FACE.out[i] > 0;
      const u = (38 / 30) * s * q, still = !jobs.size && !tapping, snap = (v) => (still ? Math.round(v) : v);
      const far = clamp((1 - cam[2]) / 0.5, 0, 1);              // 1: the whole dresser on a phone, label and knob a little apart
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (open) ctx.drawImage(knob, cx - 42 * u, oy + q * py(lerp(t, b, lerp(FACE.knob, 0.82, far)), s) - 27 * u, 72 * u, 72 * u);
      const f = (clamp(k * 4600 * 0.007, 15, 18) * s * d) / cam[2], m = f / 17;        // the labels keep their size when the view goes away
      ctx.font = `600 ${f.toFixed(2)}px Karla, "Karla repli", Arial, sans-serif`; ctx.textBaseline = 'alphabetic';
      const name = TXT.drawers[i], tw = ctx.measureText(name).width, lock = open ? 0 : 21 * m, w = snap(tw + lock + 25 * m), h = snap(29 * m);
      const x = snap(cx - w / 2), y = snap(oy + q * py(lerp(t, b, open ? lerp(FACE.plate[1], 0.36, far) : lerp(FACE.plate[0], 0.57, far)), s) - h / 2), box2 = (g, c) => { ctx.fillStyle = c; ctx.fillRect(x - g, y - g, w + 2 * g, h + 2 * g); };
      if (open) {
        const g = 2.5 * m, c = Math.max(1, 1.4 * m);
        [[1, 0.2], [2.2, 0.16], [3.4, 0.1]].forEach(([o, a]) => { ctx.fillStyle = `rgba(60, 40, 16, ${a})`; ctx.fillRect(x - g - c - o * m, y - g - c + o * m, w + 2 * (g + c), h + 2 * (g + c)); });
        box2(snap(g + c), '#0e4c9e'); box2(snap(g), '#e9d9c8'); box2(0, '#fffaf3');
      } else { box2(snap(Math.max(1, 1.4 * m)), '#45443f'); box2(0, '#eadccc'); }
      ctx.fillStyle = open ? '#0e4c9e' : '#45443f';
      ctx.fillText(name, x + 12.5 * m, y + h / 2 + 0.33 * f);
      if (lock) { ctx.translate(x + 12.5 * m + tw + 8 * m, y + h / 2 - 7.7 * m); ctx.scale(0.857 * m, 0.857 * m); ctx.fill(LOCK, 'evenodd'); }
      ctx.restore();
      return [x, y, w, h];
    }
    function draw(parts = 9) {                                  // « parts »: the rehearsal draws them one after the other
      if (page.i >= 0 && k) {
        const p = pageBox();
        const x = (p.c - 200) * k - page.w / 2 - 12, y = (p.foot - 60) * k - page.h;
        slot.style.transform = jobs.size ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` : `translate(${Math.round(x)}px, ${Math.round(y)}px)`;      // at rest, on whole pixels: the text is sharp
        slot.style.visibility = page.y < page.h - 0.5 ? 'visible' : 'hidden';
      } else slot.style.visibility = 'hidden';
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      if (!bmp) return;
      const q = k * d;
      ctx.setTransform(q, 0, 0, q, ox, oy); ctx.imageSmoothingQuality = 'high';
      z.forEach((v, i) => { if (v <= 0) hardware(i); });
      if (!z.some((v) => v > 0)) return;
      /* 1. on the dresser itself, then the page alone on the edge of its top */
      const clipTo = ([x0, y0, x1, y1]) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); };
      clipTo(FACE.body); shadows(0); ctx.restore();
      clipTo([FACE.ledge[0], FACE.ledge[1], FACE.ledge[2], FACE.body[1]]); shadows(0.02, false); ctx.restore();
      /* the shade is lighter on the name of a locked drawer, which stays readable (4.5:1) */
      const names = new Path2D(); z.forEach((v, i) => { if (!FACE.out[i]) names.rect(...hardware(i)); });
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(names); ctx.setTransform(q, 0, 0, q, ox, oy); ctx.globalAlpha = 0.35; shadows(0); ctx.restore();
      if (parts < 2) return;
      /* 2. the openings: the dark, the two sides of the drawer, the cards from the back to the front */
      z.forEach((v, i) => {
        if (v <= 0) return;
        const [t, b, l, r] = FACE.fronts[i], s = 1 + v;
        ctx.fillStyle = '#171109'; ctx.fillRect(l + 2, t + 1, r - l - 4, b - t);
        if (parts < 3) return;
        side(l + 10, l + 26, t, s, l + 26); side(r - 26, r - 10, t, s, r - 26);
        if (parts < 4) return;
        for (let n = 0; n < deep.length; n++) {
          const f = 0.16 + n * 0.17, sc = 1 + v * f, x0 = px(l + 40, sc), w = (r - l - 80) * sc, u = clamp((lift[i] - n * 0.12) / 0.46, 0, 1);
          const y = py(t + 4, sc) - Math.sin(u * Math.PI) * 9;
          ctx.drawImage(deep[n], 0, ((n + i) % 5) * 88 + 1.5, 720, 85, x0, y, w, (w * 85) / 720);
        }
        const up = i > 1 && z[i - 2] > 0 ? py(FACE.fronts[i - 2][1], 1 + z[i - 2]) : t;      // the shade of the rail or of the drawer above
        const y = Math.max(t + 1, up), cut = (y - up) / 30;                                    // it starts under what throws it
        if (y > t + 1) { ctx.fillStyle = 'rgba(16, 11, 3, .85)'; ctx.fillRect(l + 2, t + 1, r - l - 4, y - t - 1); }
        if (cut < 1) ctx.drawImage(RAIL, 0, 64 * cut, 4, 64 * (1 - cut), l + 2, y, r - l - 4, 30 * (1 - cut));
      });
      if (parts < 5) return;
      /* 3. the fronts, the nearest last, each one with the shadow of those that stand further out */
      z.map((v, i) => i).filter((i) => z[i] > 0).sort((a, b) => z[a] - z[b]).forEach((i) => {
        const [t, b, l, r] = FACE.fronts[i], s = 1 + z[i], x = px(l + 2, s), y = py(t + 2, s), w = (r - l - 4) * s, h = (b - t - 4) * s, e = edge(i);
        ctx.drawImage(bmp, (l + 70 - Z[0]) * bq, (t + 10 - Z[1]) * bq, (r - l - 140) * bq, 10 * bq, x, y - e, w, e + 1);      // its top edge, in the sun: the wood of the front, lighter
        ctx.fillStyle = 'rgba(255, 247, 236, .5)'; ctx.fillRect(x, y - e, w, e);
        ctx.drawImage(bmp, (l + 2 - Z[0]) * bq, (t + 2 - Z[1]) * bq, (r - l - 4) * bq, (b - t - 4) * bq, x, y, w, h);
        hardware(i);
        if (z.some((v) => v - z[i] > 0.0005)) { ctx.save(); ctx.beginPath(); ctx.rect(x, y - 8, w, h + 8); ctx.clip(); shadows(z[i]); ctx.restore(); }
      });
    }
    let loading = null;
    async function load() {
      await Promise.all([isIn(img), bake, fontsReady]);
      if (img.currentSrc !== src) { src = img.currentSrc; loading = take(src); }
      return loading;
    }
    async function take(file) {
      /* from the file, the picture is decoded off the main thread; from an image it held the page for 50 ms, twice */
      let from = null, whole = null;
      try { from = await (await fetch(file)).blob(); whole = await createImageBitmap(from); } catch (e) { from = whole = new Image(); whole.src = file; await whole.decode().catch(() => {}); }
      const q = whole.width / 4600; let part;
      try { part = await createImageBitmap(from, Math.round((Z[0] - 200) * q), Math.round((Z[1] - 60) * q), Math.round((Z[2] - Z[0]) * q), Math.round((Z[3] - Z[1]) * q)); } catch (e) { return; }
      if (file !== src) return;                                 // the window has changed: another size of the picture is on its way
      photo = whole; bmp = part; bq = q;
      fit();
    }
    /* out of sight nothing is drawn: the browser keeps the strokes of a hidden canvas and pays for them all at once, a stop of 80 ms further down the page */
    let inView = false, stale = false;
    const drawAll = () => draw(), redraw = () => { if (inView) dirty.add(drawAll); else stale = true; };
    new IntersectionObserver((es) => { inView = es[es.length - 1].isIntersecting; if (inView && stale) { stale = false; draw(); } }, { rootMargin: '60px 0px' }).observe(face);
    const turn = FACE.fronts.map(() => 0);
    /* a drawer goes to « to »; the last call wins, from wherever the drawer is */
    function slide(i, to, ms, delay = 0, ease = null) {
      const my = ++turn[i]; let from = null, e = ease;
      if (RM) { z[i] = to; draw(); return Promise.resolve(); }
      return glide(ms, delay, linear, (u) => {
        if (my !== turn[i]) return;
        if (from === null) { from = z[i]; e = e || wood(Math.abs(to - from) * (FACE.fronts[i][1] - vy) * k * cam[2]); }
        z[i] = lerp(from, to, e(u)); redraw();
      }).then(() => { if (my === turn[i]) z[i] = to; });
    }
    const riffle = (i, delay) => glide(900, delay, (u) => u, (u) => { lift[i] = u < 1 ? u : -1; redraw(); });
    /* Where the view stands, for a drawer: [x, y, scale]. On a wide window, in front of the dresser, for good. On a tablet it looks down
       until the page is just under the answer; before a question and for a locked drawer, the dresser itself is there. On a phone: the whole dresser (i = -1); the whole dresser again under the answer, for a
       locked drawer: every folder is in sight, open or not; or close to the drawer of the question, its page under the answer. */
    function framing(i) {
      if (!under.matches) return [0, 0, 1];
      const W = face.clientWidth, fw = box.offsetWidth, [t, , l, r] = FACE.fronts[Math.max(0, i)], foot = (py(t + 2, 1 + FACE.go) - 7.2 - 60) * k;
      if (near.matches) {
        const lie = flat.matches, c = Math.min(1, (lie && i >= 0 ? 0.5 * W : W - 40) / (0.3817 * fw), lie ? (0.8 * face.clientHeight) / (0.27 * fw) : 1), mid = lie && i >= 0 ? (FACE.out[i] && i % 2 ? 0.245 : 0.75) * W : W / 2;
        if (i < 0 || !FACE.out[i]) return [mid - 0.6222 * fw * c, (i < 0 ? 0.15 * face.clientHeight : lerp(replyFoot(), face.clientHeight - 0.27 * fw * c, 0.28)) - 36 * k * c, c];
        return [mid - ((px((l + r) / 2, 1 + FACE.go) - 200) / 4600) * fw, footY() - foot, 1];
      }
      return [W / 2 - 0.6222 * fw, -Math.max(0, i >= 0 && FACE.out[i] ? box.offsetTop + foot - page.h - 20 : box.offsetTop - 24), 1];
    }
    function look(i, ms) {
      const from = cam, to = framing(i), my = ++camTurn;
      aim = i;
      const put = (e) => { if (my !== camTurn) return; cam = [0, 1, 2].map((c) => lerp(from[c], to[c], e)); box.style.transform = under.matches ? `translate(${cam[0].toFixed(2)}px, ${cam[1].toFixed(2)}px) scale(${cam[2].toFixed(5)})` : ''; if (from[2] !== to[2]) redraw(); };
      if (RM || !ms || Math.hypot(to[0] - from[0], to[1] - from[1]) < 1) { put(1); return; }
      glide(ms, 0, E.heavy, put);
    }
    let lastW = '';
    return { z, page, rest, replyFoot, box, fit, load, draw, redraw, slide, riffle, look, get aim() { return aim; }, get k() { return k; }, get width() { return box.offsetWidth; }, resized() { const w = box.offsetWidth + '/' + face.clientWidth; if (w === lastW) return false; lastW = w; return true; } };
  })();

  /* ---------- The page and the answer ---------- */
  const DF = dresserFront, page = DF.page;
  function fillFiche(q, f = fiche) {
    $('.fiche-name', f).textContent = q.file;
    $('.fiche-path', f).textContent = q.path;
    $('.fiche-page', f).textContent = q.page;
    $('.fiche-h', f).textContent = q.h;
    const m = document.createElement('mark'); m.textContent = q.body[1];
    $('.fiche-body', f).replaceChildren(q.body[0], m, q.body[2]);
    $('.fiche-h--next', f).textContent = q.nh;
    $('.fiche-next', f).textContent = q.next;
    if (f === fiche) felt($('.fiche-body', f));
  }
  /* the answer, on the lines chosen for the wide layout; on a phone they run on */
  const lines = (el, q) => el.replaceChildren(...q.l.flatMap((t, i) => { const s = document.createElement('span'); s.className = 'l'; s.textContent = t; return i ? [' ', s] : [s]; }));
  function pageAt(y, lean = 0) { page.y = y; fiche.style.transform = y || lean ? `translateY(${y.toFixed(2)}px) rotate(${lean.toFixed(3)}deg)` : ''; }
  /* the tallest page (its article and the title of the next one) and the tallest answer: nothing changes height from one question to the next */
  function layoutScene() {
    const wasUp = page.i >= 0 && (page.y < page.h - 1 || (RM && begun)), room = face.clientWidth - 24;
    const at = DF.aim;
    page.w = 2 * Math.round(Math.min((718 * DF.box.offsetWidth) / 4600, room, 440) / 2); slot.style.width = `${page.w + 24}px`;
    let fh = 0, rh = 0, quote = 0;
    const fc = fiche.cloneNode(true), rc = reply.cloneNode(false);
    fc.style.cssText = 'visibility:hidden;transform:none'; rc.style.cssText = 'visibility:hidden;position:absolute;min-height:0;width:' + reply.clientWidth + 'px';
    slot.append(fc); reply.after(rc);
    QA.forEach((q) => {
      lines(rc, q); rh = Math.max(rh, rc.offsetHeight);
      if (q.none) return;
      fillFiche(q, fc);
      const nh = $('.fiche-h--next', fc), m = $('mark', fc); fh = Math.max(fh, nh.offsetTop + nh.offsetHeight + 12); quote = Math.max(quote, m.offsetParent.offsetTop + m.offsetTop + m.offsetHeight);
    });
    fc.remove(); rc.remove();
    page.h = Math.ceil(fh); slot.style.height = `${page.h}px`;
    reply.style.minHeight = `${rh}px`;
    face.style.minHeight = near.matches ? `${DF.replyFoot() + quote + 116}px` : '';      // whatever the size of the letters, the passage quoted stands above its drawer
    DF.fit(); DF.look(at, 0);
    if (page.i >= 0) { DF.rest(page.i); trim(); }
    pageAt(wasUp ? page.rest : page.h);
    felt($('.fiche-body', fiche));
    qs.forEach((b) => felt(b, ...LIGNE)); if (begun && shown >= 0) recall(shown);
    DF.draw();
  }
  /* what the drawer would slice is not printed: the title of the next article shows whole or not at all, the texts by whole lines */
  function trim() {
    const nh = $('.fiche-h--next', fiche), nx = $('.fiche-next', fiche), lh = parseFloat(getComputedStyle(nx).lineHeight), seen = page.h - page.rest;
    const whole = seen >= nh.offsetTop + nh.offsetHeight;
    const bd = $('.fiche-body', fiche), bh = parseFloat(getComputedStyle(bd).lineHeight), out = bd.offsetHeight - Math.floor((seen - bd.offsetTop) / bh + 0.25) * bh;
    bd.style.clipPath = out > 1 ? `inset(-4px -8px ${out}px)` : '';
    nh.style.visibility = whole ? '' : 'hidden';
    nx.style.cssText = `overflow:hidden;max-height:${whole ? Math.max(0, Math.floor((seen - nx.offsetTop) / lh + 0.25)) * lh : 0}px`;
  }
  let pageTurn = 0;
  const lower = cubicBezier(0.4, 0, 0.8, 0.5), pull = cubicBezier(0.3, 0, 0.4, 1), rise = cubicBezier(0.3, 0, 0.12, 1);
  /* rising: Tiroir pulls the page up by 40 px, holds it for a blink, then takes it out; it leans a little while it moves */
  function pageTo(up, ms, delay = 0) {
    const my = ++pageTurn;
    if (RM) { pageAt(up ? page.rest : page.h); DF.draw(); return Promise.resolve(true); }
    let y0 = null;
    return glide(ms, delay, linear, (u) => {
      if (my !== pageTurn) return;
      if (y0 === null) y0 = page.y;
      if (!up) pageAt(lerp(y0, page.h, lower(u)));
      else if (u < 0.24) pageAt(y0 - 40 * pull(u / 0.24), -0.5);
      else { const e = rise((u - 0.24) / 0.76); pageAt(lerp(y0 - 40, page.rest, e), -0.5 * (1 - e)); }
      DF.redraw();
    }).then(() => my === pageTurn);
  }
  /* the question on the table follows the visitor into the other language; a new visit starts over */
  let kept = -1;
  const keep = (i) => { try { sessionStorage.setItem('tiroir-question', i); } catch (e) { /* no storage: the demo plays again */ } };
  try { if (TWIN) kept = Number(sessionStorage.getItem('tiroir-question') ?? -1); else sessionStorage.removeItem('tiroir-question'); } catch (e) { /* idem */ }
  let tok = 0, shown = kept < 0 ? 1 : kept, begun = false, hands = kept >= 0;             // hands: the visitor has chosen something, the demo no longer plays by itself
  const say4 = (q, delay) => say(reply, q, delay, 42);
  const press = (i) => qs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  /* on a phone the questions leave the window when the page arrives: the one that was asked is written again over its answer */
  const recall = (i) => { if (!near.matches) return; $('.crayon', replyQ).textContent = $('.crayon', qs[i]).textContent; felt(replyQ, ...LIGNE); replyQ.classList.remove('is-lu', 'is-out'); replyQ.offsetWidth; replyQ.classList.add('is-lu'); };
  const seat = (i) => scene.classList.toggle('is-flipped', FACE.out[QA[i].d] > 0 && QA[i].d % 2 === 1);      // the answer, on a phone lying down: right of a drawer of the right column
  /* a question: resolves with true when its answer is on the table, false when another one took over */
  async function choose(i) {
    const my = ++tok, alive = () => my === tok, q = QA[i], was = page.i;
    shown = i; begun = true;
    press(i);
    live.setAttribute('aria-live', hands ? 'polite' : 'off'); live.textContent = TXT.spoken(q);
    reply.classList.add('is-out'); replyQ.classList.add('is-out');
    if (was >= 0 && was !== q.d) DF.slide(was, FACE.out[was], 460, 150);
    if (hands && q.d !== 3 && was !== 3 && !DF.z[3]) DF.slide(3, FACE.out[3], 700, 300);      // the demo was to open this one: it has been taken over
    const down = page.i >= 0 && page.y < page.h - 1 ? pageTo(false, RM ? 0 : 260) : sleep(RM ? 0 : 170);
    if (!near.matches || !q.none) DF.look(q.d, 700);
    await down;
    if (!alive()) return false;
    fiche.classList.remove('is-lu'); seat(i); recall(i);
    if (q.none) {                                                       // a locked drawer: it gives, twice, and stays shut
      page.i = -1; DF.redraw();
      if (near.matches) { DF.look(q.d, 700); if (!RM) await sleep(620); if (!alive()) return false; }
      const give = near.matches ? 1.5 : 1; tapping = !RM;
      for (let n = 0; n < 2 && !RM; n++) { await DF.slide(q.d, (n ? 0.015 : 0.011) * give, 130, n ? 60 : 120, E.fly); await DF.slide(q.d, 0, 150, 0, E.fly); if (!alive()) { tapping = false; return false; } }
      tapping = false; DF.draw(); reply.classList.remove('is-out');
      return (await say4(q, 60)) && alive();
    }
    page.i = q.d; DF.rest(q.d); pageAt(page.h); fillFiche(q); trim();
    const late = near.matches && !RM ? 120 : 0;                         // on a phone, the view is almost there when the drawer comes out
    DF.slide(q.d, FACE.go, 640, late); DF.riffle(q.d, late + 480);      // the cards take the knock
    reply.classList.remove('is-out'); say4(q, 280);
    if (!(await pageTo(true, 960, 420)) || !alive()) return false;
    fiche.classList.add('is-lu');
    if (RM) DF.draw();
    return true;
  }
  /* on a phone, the dresser is under the questions: it comes into the window, its foot on the foot of the window */
  function show() {
    if (!under.matches) return;
    const f = face.getBoundingClientRect();
    if (!near.matches) {                                                // on a tablet the questions stay in sight as long as the page stands under them
      const foot = f.top + page.h + 96, list = $('.qs').getBoundingClientRect().top, y = foot - list < innerHeight - 24 ? list : reply.getBoundingClientRect().top;
      if (foot > innerHeight && y > 24) scrollTo({ top: scrollY + y - 24, behavior: RM ? 'auto' : 'smooth' });
      return;
    }
    if (f.top < -8 || f.bottom > innerHeight + 8) scrollTo({ top: scrollY + (f.height < innerHeight ? f.bottom - innerHeight : f.top), behavior: RM ? 'auto' : 'smooth' });
  }
  qs.forEach((b, i) => b.addEventListener('click', () => {
    hands = true; keep(i);
    if (i === shown && begun && (QA[i].none || page.y < page.h)) { show(); return; }          // already on the table
    show(); choose(i);
  }));
  /* a link that goes back up brings the header out again: the section then stops under it */
  $$('a[href="#dossiers"], a[href="#tarif"]').forEach((a) => a.addEventListener('click', () => {
    document.documentElement.classList.toggle('goes-up', $(a.hash).getBoundingClientRect().top < 0);
  }));
  /* The demo plays once by itself: an answer and its page, then the question no folder can answer, then back to the proof. It waits
     while the scene is out of sight or a question is under the pointer or the keyboard; the first click takes over for good. */
  let share = 0;
  new IntersectionObserver((es) => { share = es[es.length - 1].intersectionRatio; }, { threshold: [0, 0.2, 0.4, 0.5, 0.6, 0.8] }).observe(face);
  /* it can be stopped and started again; the choice holds for the visit, in both languages. The gesture under way ends, nothing else moves */
  const halt = $('.tour-btn', scene), haltLabel = $('.btn-label', halt);
  let paused = false;
  try { paused = sessionStorage.getItem('tiroir-pause') === '1'; } catch (e) { /* no storage: the choice holds for the page */ }
  const haltAs = () => { halt.classList.toggle('is-paused', paused); haltLabel.textContent = paused ? TXT.play : TXT.pause; halt.setAttribute('aria-label', `${haltLabel.textContent} ${TXT.tour}`); roll(haltLabel); };
  halt.addEventListener('click', () => {
    paused = !paused; haltAs();
    try { sessionStorage.setItem('tiroir-pause', paused ? '1' : '0'); } catch (e) { /* idem */ }
  });
  const haltAway = () => { if (document.activeElement === halt) halt.addEventListener('blur', () => { halt.hidden = true; }, { once: true }); else halt.hidden = true; };
  async function reading(ms) {
    for (let t = 0; t < ms && !hands; t += 120) { await sleep(120); if (paused || share < 0.5 || document.hidden || $('.qs').matches(':hover, :focus-within')) t -= 120; }
    return !hands;
  }
  async function tour() {
    haltAs(); halt.hidden = false;
    while (paused && !hands) await sleep(120);
    if (!hands && (await choose(1)) && (await reading(6500)) && (await choose(3)) && (await reading(4800)) && (await choose(1))) keep(1);
    haltAway();
  }
  fillFiche(QA[shown]); lines(reply, QA[shown]);
  if (!RM) { reply.classList.add('is-out'); press(kept); }
  /* the big photo is decoded and laid on its canvas once the card of the first screen has landed: 200 ms that nothing on screen waits for */
  const landed = RM || TWIN ? Promise.resolve() : opened.then(() => sleep(2300));
  /* it waits while the page scrolls, unless the scene is about to come in */
  let moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  const busy = () => performance.now() - moved < 240, idle = async () => { while (busy() && face.getBoundingClientRect().top > innerHeight * 1.05) await sleep(60); };
  fontsReady.then(() => {
    /* the photo keeps its width when a tablet is turned, the column of the questions does not: both are watched (not the frame, whose height is set here) */
    let wide = innerWidth;
    const sizes = new ResizeObserver(() => {
      if (DF.resized()) { layoutScene(); landed.then(RM ? null : idle).then(DF.load); }
      if (innerWidth !== wide) { wide = innerWidth; if (hands && share >= 0.5) show(); }      // the phone is turned on an answer: it stays in the window
    });
    sizes.observe(DF.box); sizes.observe($('.qs'));
    if (RM) { DF.load().then(() => { FACE.out.forEach((v, i) => { DF.z[i] = v; }); DF.look(QA[shown].d, 0); choose(shown); }); return; }
    /* once the first screen has settled, the scene is run through out of sight: the first drawing of an open drawer costs the graphics
       card 50 ms, better spent here than while the page rises. One kind of piece after the other, and not while the page scrolls */
    if (!RM && !TWIN) landed.then(idle).then(DF.load).then(() => sleep(200)).then(async () => {
      const out = () => begun || face.getBoundingClientRect().top < innerHeight;
      const put = (u, up, parts) => { DF.z.forEach((v, i) => { DF.z[i] = FACE.out[i] * u; }); if (up) DF.z[5] = lerp(FACE.out[5], FACE.go, up); page.i = up ? 5 : -1; page.y = page.h * (1 - up); DF.draw(parts); };
      let set = false;      // set: the drawers stand where the rehearsal left them, and nobody else has moved them
      for (let n = 1; n <= 15; n++) { if (busy()) { if (set && !out()) put(0, 0); await idle(); } if (out()) break; set = true; put(Math.min(1, n / 5), Math.max(0, (n - 5) / 10), n < 5 ? n : 9); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); }
      if (set && !begun) put(0, 0);
    });
    /* the scene arrives: the folders Tiroir may read open one after the other, then it answers the first question */
    let last = null;
    const drawers = new Promise((go) => onView(face, 0.35, () => DF.load().then(() => {
      (near.matches ? [0, 1, 2, 3, 5] : [0, 1, 2, 5]).forEach((i, n) => { if (!begun || page.i !== i) DF.slide(i, FACE.out[i], 700, 60 + n * 120); });
      sleep(near.matches ? 1250 : 620).then(go);
      sleep(700).then(() => { if (!begun && !DF.z[3]) last = DF.slide(3, FACE.out[3], 700); });      // the demo opens this one; when it does not follow at once, it comes after the others
    })));
    onView(face, near.matches ? 0.5 : under.matches ? 0.42 : 0.58, () => drawers.then(() => last).then(() => { if (!begun) (kept < 0 ? tour() : choose(kept)); }));
  });

  /* ---------- Footer: the dresser of the first screen, larger; the drawer of the brand closes when it has arrived ---------- */
  const end = dresser($('.end-hill'), true);
  isIn(end.img).then(() => { end.fit(); if (!RM) end.ready.then(() => end.set(0, 1)); });
  /* its first drawing costs the graphics card 200 ms: spent while the visitor reads the first screen, not when the footer rises */
  if (!RM && !TWIN) landed.then(() => sleep(900)).then(idle).then(() => { end.img.loading = 'eager'; });
  let asked = false;                                               // the questions of the footer open it again (answer, further down)
  if (!RM) onView($('.end-hill .tirs'), 0.9, () => sleep(260).then(() => { if (!asked) end.slide(0, 780); }));
  const drawer = (what) => { asked = what === 'open'; if (RM) { end.set(0, asked ? 1 : 0); return; } if (what === 'forced') end.force(); else end.slide(asked ? 1 : 0, asked ? 700 : 620); };

  /* ---------- Tarif : le mois offert, surligné ---------- */
  onView($('.gift'), 1, () => setTimeout(() => $('.gift').classList.add('is-lu'), RM ? 0 : 300));

  let rz = 0;
  /* the page stops on a whole pixel: no hairline of sky under the grass */
  const endEl = $('.end');
  const whole = () => { endEl.style.paddingBottom = ''; const b = endEl.getBoundingClientRect().bottom + scrollY; endEl.style.paddingBottom = (Math.ceil(b - 0.01) - b).toFixed(3) + 'px'; };
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { top.fit(); end.fit(); whole(); if (msg.classList.contains('is-done')) felt(msg, '.crayon', [0.265, 0.73, 0]); }); });
  onView(endEl, 0, () => { whole(); setTimeout(whole, 900); });

  /* =========================================================
     Inscription : aucun envoi. Erreur, chargement, succès.
     ========================================================= */
  const form = $('.signup');
  const field = form.email, submit = $('button', form), msg = $('.signup-msg', form), btnLabel = $('.btn-label', submit);
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  /* on a phone the keyboard covers the line under the button: what the form says comes into the part of the window that is left */
  function heard() {
    const v = window.visualViewport, r = document.createRange(); r.selectNodeContents(msg);
    const over = r.getBoundingClientRect().bottom + 16 - (v ? v.offsetTop + v.height : innerHeight);
    if (over > 0) scrollBy({ top: over, behavior: RM ? 'auto' : 'smooth' });
  }
  function tell(text, kind) {
    msg.className = 'signup-msg' + (kind ? ' is-' + kind : ''); msg.textContent = '';
    if (kind !== 'done') { msg.textContent = text; if (text) requestAnimationFrame(heard); return; }
    const s = document.createElement('span'); s.className = 'crayon'; s.textContent = text; msg.append(s);
    felt(msg, '.crayon', [0.265, 0.73, 0]); msg.offsetWidth; msg.classList.add('is-lu'); heard();
  }
  function invalid(text) {
    field.setAttribute('aria-invalid', 'true');
    tell(text, 'error');
    field.focus();
  }
  field.addEventListener('input', () => {
    const v = field.value.trim();
    if (field.getAttribute('aria-invalid') === 'true' && (EMAIL.test(v) || (v && msg.textContent === TXT.signup.empty))) { field.removeAttribute('aria-invalid'); tell('', ''); }
  });
  form.addEventListener('focusin', () => form.classList.add('is-used'), { once: true });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submit.classList.contains('is-busy') || submit.classList.contains('is-done')) return;
    const v = field.value.trim();
    if (!v) return invalid(TXT.signup.empty);
    if (!EMAIL.test(v)) return invalid(TXT.signup.wrong);
    field.removeAttribute('aria-invalid');
    submit.classList.add('is-busy'); submit.setAttribute('aria-disabled', 'true'); btnLabel.textContent = TXT.signup.busy;
    field.readOnly = true; tell('', '');
    await sleep(RM ? 300 : 1100);
    submit.classList.remove('is-busy');
    submit.classList.add('is-done'); btnLabel.textContent = TXT.signup.done;
    field.classList.add('is-done');
    tell(TXT.signup.thanks, 'done');
  });

  /* =========================================================
     « Une question sur Tiroir ? » : la page est un dossier. Tiroir y répond avec une phrase de la page,
     et « Lire le passage » y mène et le souligne au crayon. Sinon, il dit qu'il ne trouve pas.
     ========================================================= */
  const fForm = $('.faq-form'), fIn = $('#faq-q'), fA = $('.faq-a'), fLive = $('#faq-a');
  const card = $('.card'), cardQ = $('.card-q'), cardA = $('.card-a'), fSrc = $('.faq-src'), fWhere = $('.faq-where'), fEx = $('.faq-ex-row'), fLead = $('.faq-ex-lead');
  const norm = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const words = (t) => norm(t).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !/^\d+(er|re|e|st|nd|rd|th)?$/.test(w));
  /* Tiroir répond seulement avec les phrases de la page, citées mot pour mot. Un mot fort suffit, ou deux mots
     faibles, qui comptent chacun pour moitié. Un mot de la question absent de la page et inconnu de l'index : « Je ne trouve pas ». */
  const KB = TXT.faq.index;
  const STOP = new Set(TXT.faq.stop.split(' '));
  const stem = (w, k) => (k.length <= 3 || k === 'cher' || k === 'facture' ? w === k : w.startsWith(k));   // « cher » n'est pas « chercher », « facture » parle du prix et « factures » des documents
  /* une faute de frappe (« conbien », « pirce ») : une lettre en trop, en moins, fausse, ou deux lettres inversées, sur une courte liste de mots */
  function oneOff(a, b) {
    let i = 0, j = 0;
    while (i < a.length && a[i] === b[i]) i++;
    while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j);
    return (x.length < 2 && y.length < 2) || (x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0]);
  }
  let VOCAB = null;
  function vocab() {
    if (VOCAB) return VOCAB;
    VOCAB = new Set();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      const e = n.parentElement;
      if (!e || e.closest('[aria-hidden="true"], script, style, .faq-form')) continue;
      words(n.data).forEach((w) => VOCAB.add(w));
    }
    return VOCAB;
  }
  function lookup(q) {
    const V = vocab(), known = (w) => STOP.has(w) || V.has(w) || KB.some((e) => e.s.some((k) => stem(w, k)) || e.w.some((k) => stem(w, k)));
    const all = TXT.faq.same.reduce((t, [re, w]) => t.replace(re, w), norm(q)), ws = words(all).map((w) => (w.length < 5 || known(w) ? w : TXT.faq.near.find((k) => oneOff(w, k)) || w));
    let best = null, top = 0;
    if (ws.some((w) => w.length >= 3 && !known(w))) return null;   // un mot que la page ne contient pas
    for (const e of KB) {
      let sc = 0;
      for (const w of ws) {
        if (e.s.some((k) => stem(w, k))) sc += 1; else if (e.w.some((k) => stem(w, k))) sc += 0.5;
      }
      if (e.ids[0] === 'p-comment') sc = Math.min(sc, 1);   // la phrase de présentation ne passe devant aucune autre
      if (sc >= 1 && sc > top) { top = sc; best = e; }
    }
    /* rien que des mots courants (« C'est quoi Tiroir ? », « How much is it? ») : le prix, sinon la phrase qui présente Tiroir */
    if (!best && ws.length && ws.every((w) => STOP.has(w)) && !/\b(where|when|long|month|ou|quand|temps)\b/.test(ws.join(' '))) best = KB.find((e) => e.ids[0] === (/\b(much|combien)\b/.test(ws.join(' ')) ? 'p-prix' : /^(qui|who) (?!.*\bfor\b)/.test(ws.join(' ')) ? 'p-fictif' : 'p-comment'));
    if (best && best.ids[0] === 'p-essai' && TXT.faq.after.test(all)) best = KB.find((e) => e.ids[0] === 'p-prix');
    if (best && best.ids[0] === 'p-comment' && TXT.faq.ai.test(all)) best = null;
    return best;
  }
  const clean = (t) => t.replace(/[ \t\r\n]+/g, ' ').trim().replace(/(\d)\s*€/g, `$1${NB}€`);
  // relevés au chargement : pendant leur entrée en scène, certains titres sont découpés et leur texte n'est plus lisible
  const QUOTE = new Map(KB.map((e) => [e, clean(e.ids.map((id) => document.getElementById(id).textContent).join(' '))]));
  const quoteOf = (e) => QUOTE.get(e);
  if (/[?&]bench/.test(location.search)) window.__tiroirAsk = (q) => { const h = lookup(q); return h ? quoteOf(h) : '—'; };
  let faqTok = 0, lastHit = null, flight = null;
  /* the card goes back into its drawer, the way it came */
  async function putAway() {
    if (card.classList.contains('is-off')) return;
    const f = flight;
    if (f && !RM) { f.playbackRate = -3; f.play(); await f.finished.catch(() => {}); }
    if (f === flight) { card.classList.add('is-off'); flight = null; if (f) f.cancel(); }      // cancelled: its first frame would hold the next card
  }
  function showExamples(lead) { fLead.textContent = lead; fEx.hidden = false; }
  async function answer(q) {
    const my = ++faqTok, alive = () => my === faqTok;
    const hit = q.trim() ? lookup(q) : null;
    lastHit = hit;
    fEx.hidden = true; fA.textContent = '';
    const text = !q.trim() ? TXT.faq.empty : hit ? TXT.faq.quote(quoteOf(hit)) : TXT.faq.none;
    fLive.textContent = hit ? `${text} ${hit.where}.` : text;
    if (hit) approach();
    await putAway();
    if (!alive()) return;
    drawer(hit ? 'open' : q.trim() ? 'forced' : 'shut');
    if (!hit) { if ((await say(fA, text, 90, 24)) && alive()) showExamples(q.trim() ? TXT.faq.instead : TXT.faq.examples); return; }
    /* the answer: a card that comes out of the drawer of the brand and lands under the question, as on the first screen */
    cardQ.hidden = fIn.scrollWidth <= fIn.clientWidth + 1; cardQ.textContent = q.trim();      // the field is too short for the question: the card repeats it
    fSrc.href = '#' + hit.ids[0]; fWhere.textContent = hit.where; cardA._say = (cardA._say || 0) + 1; cardA.textContent = text;
    card.style.width = ''; card.classList.remove('is-off');
    if (RM || !end.img.naturalWidth) return;
    const go = prepareCard(card, end, 6);       // low: it never passes over the question
    flight = go.play(520);
    say(cardA, text, 520 + go.ms * 0.62, 24);
  }
  /* on a phone: the field, the card and the drawer it comes from in the same window */
  function approach() {
    if (innerWidth > 879) return;
    fIn.blur();
    const t = fForm.getBoundingClientRect().top, at = t > 20 ? 20 : head.offsetHeight + 12;      // on the way up, the header comes back
    if (Math.abs(t - at) > 40) scrollTo({ top: scrollY + t - at, behavior: RM ? 'auto' : 'smooth' });
  }
  fForm.addEventListener('focusin', () => fForm.classList.add('is-used'), { once: true });
  fForm.addEventListener('submit', (e) => { e.preventDefault(); answer(fIn.value); if (!fIn.value.trim()) fIn.focus(); });
  $$('.faq-ex', fEx).forEach((b) => b.addEventListener('click', () => { fIn.value = label(b); if (innerWidth > 879) fIn.focus({ preventScroll: true }); answer(fIn.value); }));
  fIn.addEventListener('input', () => {
    if (fIn.value.trim()) return;
    faqTok++; fLive.textContent = ''; fA.textContent = ''; lastHit = null;
    const my = faqTok;
    putAway().then(() => { if (my === faqTok) { showExamples(TXT.faq.examples); drawer('shut'); } });
  });
  /* « Lire le passage » : la page défile jusqu'au passage, qui se souligne au crayon puis s'efface. */
  let citeT = 0, cited = null;
  fSrc.addEventListener('click', (e) => {
    e.preventDefault();
    const t = document.getElementById(fSrc.getAttribute('href').slice(1));
    if (!t || !lastHit) return;
    clearTimeout(citeT);
    if (cited) cited.forEach((c) => c.classList.remove('is-cited'));
    cited = lastHit.ids.flatMap((id) => { const el = document.getElementById(id); return el.matches('.cite') ? [el] : [...el.querySelectorAll('.cite')]; });
    const r = t.getBoundingClientRect();
    /* the price is a poster: the window shows its section from the top. The other passages stand at two fifths of the window */
    const y = t.id === 'p-prix' && r.height > innerHeight * 0.3 ? $('#tarif').getBoundingClientRect().top + scrollY - (innerWidth < 880 ? 28 : 0) : Math.max(0, r.top + scrollY - innerHeight * 0.4 + r.height / 2);
    t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
    const marks = cited;
    const mark = () => { marks.forEach((c) => c.classList.add('is-cited')); citeT = setTimeout(() => marks.forEach((c) => c.classList.remove('is-cited')), 3600); };
    if (RM || Math.abs(scrollY - y) < 4) { scrollTo({ top: y, behavior: 'auto' }); requestAnimationFrame(mark); return; }
    let done = false;
    const go = () => { if (done) return; done = true; removeEventListener('scrollend', go); mark(); };
    addEventListener('scrollend', go, { once: true });
    setTimeout(go, 1400);
    scrollTo({ top: y, behavior: 'smooth' });
  });
  /* =========================================================
     Les entrées au défilement (tiroir.css, « Les entrées »). Chaque élément entre une seule fois, quand il arrive à l'écran :
     un texte se fond à sa place, le prix sort de son tiroir.
     ========================================================= */
  const RV = root.classList.contains('rv');
  const DUR = { block: 1000, fade: 600 };
  const TARGETS = [
    ['.demo h2', 'fade'], ['.qs .q', 'fade'], ['.scene-note', 'fade'], ['.face', 'fade'],
    ['.offer-num', 'block'], ['.offer-unit', 'fade'], ['.signup', 'fade'],
    ['.faq-title', 'fade'], ['.faq-lede', 'fade'], ['.faq-form', 'fade'], ['.end-nav', 'fade'], ['.credit', 'fade'],
  ];
  const kindOf = new Map();
  if (RV) TARGETS.forEach(([sel, kind]) => $$(sel).forEach((el) => { kindOf.set(el, kind); el.setAttribute('data-rv', ''); }));
  function play(el, kind, delay) {
    el.style.setProperty('--d', `${Math.round(delay)}ms`);
    el.classList.add('rv-in', `rv-go-${kind}`);
    setTimeout(() => { el.classList.remove(`rv-go-${kind}`); el.style.removeProperty('--d'); }, delay + DUR[kind] + 80);
  }
  const order = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  /* Un élément entre dès que 56 px de lui sont à l'écran (ou 60 % s'il est petit), pas à une part fixe de sa hauteur :
     une grande scène n'arrive pas en retard. (rootMargin est ignoré dans le cadre de l'artefact : seuils seulement.) */
  const unit = $('.offer-unit');                 // what the price pays for: read after the figures, never alone on the paper
  const rvIO = new IntersectionObserver((es) => {
    let t = 0;
    es.filter((e) => e.isIntersecting && e.intersectionRect.height >= Math.min(56, e.boundingClientRect.height * 0.6) - 0.5)
      .map((e) => e.target).sort(order).forEach((el) => {
        rvIO.unobserve(el);
        play(el, kindOf.get(el), Math.min(t, 240));
        if (el.matches('.offer-num')) play(unit, 'fade', 480);
        t += 60;
      });
  }, { threshold: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.15, 0.2, 0.3, 0.45, 0.6] });
  /* les entrées commencent une fois la page ouverte (sinon une section déjà visible entrerait avant le hero) */
  if (RV) opened.then(() => kindOf.forEach((_, el) => { if (el !== unit) rvIO.observe(el); }));
  /* Le clavier atteint un élément encore caché : il est là tout de suite. */
  document.addEventListener('focusin', (e) => {
    kindOf.forEach((_, el) => { if (!el.classList.contains('rv-in') && el.contains(e.target)) { rvIO.unobserve(el); el.classList.add('rv-in'); } });
  });
})();
