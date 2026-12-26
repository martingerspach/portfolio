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
      menu: 'Menu', close: 'Fermer',
      spoken: (q) => `${q.a} Source${NB}: ${q.file}, ${q.page}.`,
      qa: [
        {
          a: 'Au moins six mois avant la fin de chaque période de trois ans.',
          file: 'Bail commercial Lyon 3e.pdf', path: 'Drive, Juridique, Baux', page: 'page 3', h: 'Article 4. Durée',
          nh: 'Article 5. Loyer', next: `Le présent bail est consenti et accepté moyennant un loyer annuel hors taxes et hors charges, payable par trimestre et d’avance.`,
          body: [`Le présent bail est consenti pour neuf années entières et consécutives. Le Preneur pourra donner congé `, `à${NB}l’expiration de chaque période triennale, en respectant un préavis de six mois`, `, par lettre recommandée avec demande d’avis de réception ou par acte de commissaire de justice.`],
        },
        {
          a: `La directrice générale, ou le directeur administratif et financier en son absence.`,
          file: 'Délégations de signature 2026.docx', path: 'SharePoint, Direction', page: 'page 2', h: 'Article 3. Engagements de dépenses',
          nh: 'Article 4. Contrats de prestation', next: `Les contrats conclus pour plus d’un an sont signés par la directrice générale, après avis du directeur administratif et financier.`,
          body: [`Les devis et bons de commande d’un montant supérieur à 5${NB}000${NB}€${NB}HT sont `, `signés par la directrice générale ou, en son absence, par le directeur administratif et financier`, `. En deçà, le responsable du service concerné signe seul.`],
        },
        {
          a: `Oui, même hors de vos locaux, jusqu’à 15${NB}000${NB}€ par sinistre, après franchise.`,
          file: 'Multirisque professionnelle 2025.pdf', path: 'Drive, Assurances', page: 'page 12', h: 'Article 7. Matériel prêté',
          nh: 'Article 8. Exclusions', next: `Ne sont pas garantis les dommages dus à l’usure normale des biens ou à un défaut d’entretien.`,
          body: [``, `Est garanti le matériel appartenant à l’assuré et prêté temporairement à ses clients, y${NB}compris hors des locaux assurés, dans la limite de 15${NB}000${NB}€ par sinistre, après application de la franchise`, ` prévue aux conditions particulières.`],
        },
      ],
      signup: {
        empty: 'Indiquez votre adresse e-mail.',
        wrong: 'Cette adresse est incomplète. Elle doit ressembler à nom@entreprise.fr.',
        busy: 'Un instant', done: 'C’est noté',
        thanks: `Merci. Tiroir est une marque de démonstration du studio Topiary${NB}: vous ne recevrez aucun e-mail.`,
      },
      noPage: (page) => `${page}${NB}: cette page n’existe pas. Tiroir est une marque de démonstration du studio Topiary.`,
      faq: {
        examples: `Exemples${NB}:`, instead: `Essayez plutôt${NB}:`,
        empty: 'Écrivez votre question dans le champ.',
        none: 'Je ne trouve pas cette information sur cette page.',
        quote: (t) => `«${NB}${t}${NB}»`,
        near: ['combien', 'comment', 'gratuit', 'essai', 'tarif', 'dossiers', 'fichiers', 'securite', 'fiable', 'preuve', 'verifier', 'reponse', 'google', 'sharepoint', 'dropbox'],
        index: [
          { s: ['essai', 'gratuit', 'offert', 'tester', 'essayer', 'commenc', 'inscri', 'premier'], w: ['mois', 'version', 'duree'], ids: ['p-essai'], where: `Sur cette page, section «${NB}Tarif${NB}»` },
          { s: ['prix', 'cout', 'tarif', 'cher', 'chere', 'euro', 'paye', 'paya', 'paie', 'ttc', 'tva', 'taxe', 'mensuel', 'abonn', 'facture', 'facturat', 'budget', 'personne', 'utilisateur'], w: ['combien'], ids: ['p-prix'], where: `Sur cette page, section «${NB}Tarif${NB}»` },
          { s: ['drive', 'google', 'sharepoint', 'dropbox', 'secur', 'confidenti', 'acces', 'prive', 'autoris', 'permission', 'ouvr', 'brancher', 'connect', 'compatib', 'lit', 'lire', 'lis', 'lisez', 'chois', 'lesquel', 'dossier', 'voit', 'voyez', 'logiciel', 'outil', 'accord', 'proteg'], w: ['fichier', 'voir', 'donnee', 'document', 'contrat', 'factur', 'pdf', 'mail', 'mails'], ids: ['p-acces', 'p-sources'], where: `Sur cette page, section «${NB}Vos dossiers${NB}»` },
          { s: ['tromp', 'erreur', 'fiable', 'invent', 'verifi', 'preuve', 'cite', 'citation', 'sourc', 'halluc', 'faux', 'fauss', 'passage', 'juste', 'exactes', 'viennent', 'confiance', 'origin'], w: ['repons', 'voir', 'vient', 'sur', 'indiqu', 'affich', 'montr', 'vrai', 'vraie'], ids: ['p-preuve'], where: `Sur cette page, section «${NB}Vos dossiers${NB}»` },
          { s: ['demo', 'exemple'], w: ['voir'], ids: ['demo-titre'], where: `Sur cette page, section «${NB}La démo${NB}»` },
          { s: ['fonctionn', 'marche', 'sert', 'utilis', 'cherch'], w: ['comment', 'quoi', 'question', 'repond', 'repons'], ids: ['p-comment'], where: 'Sur cette page, en haut' },
          { s: ['fictif', 'fictive', 'vrai', 'vraie', 'reel', 'existe', 'topiary', 'demonstration', 'studio', 'entreprise', 'societe', 'marque', 'derriere', 'concu', 'createur', 'cree', 'fabriqu', 'developp', 'site'], w: [], ids: ['p-fictif'], where: 'Sur cette page, en bas' },
        ],
        stop: 'le la les un une des du de et ou est ce ca cela ceci que qui quoi quel quelle quels quelles comment combien pourquoi quand '
          + 'il elle ils elles on je tu vous nous me te se mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ya ai as avez avons ont '
          + 'en dans sur pour par avec sans pas ne plus tres tiroir peut peux pouvez puis puisje faire fait etre sont suis es avoir aux au si oui non '
          + 'petit petite petits petites grand grande possible toujours jamais souvent vraiment vraiement encore deja seulement avant debut fin hors rester reste restera acheter achat obtenir recevoir donner donne savez sait dire dit marcher aller va vais allez vont chaque plusieurs certaines autre autres meme memes chez entre depuis ici periode beaucoup nombre depend meme travaille travaillons offre offrez proposez dure temps veux voudrais aimerais deplacer ajouter garder limiter certains poser pose trouve trouver prevoir passe produit pendant apres cest faut faites restent mois an equipe savoir qu etes exact exacte exactement deux trois quatre cinq dix vingt cent donc mais alors aussi bien tout tous toute toutes cette cet ces lui elle eux moi toi il-y-a est-ce ils-elles a',
      },
    },
    en: {
      menu: 'Menu', close: 'Close',
      spoken: (q) => `${q.a} Source: ${q.file}, ${q.page}.`,
      qa: [
        {
          a: 'At least six months before the end of the fifth or seventh year.',
          file: 'Denver commercial lease.pdf', path: 'Drive, Legal, Leases', page: 'page 3', h: 'Section 4. Term',
          nh: 'Section 5. Rent', next: 'Tenant shall pay annual base rent, exclusive of taxes and operating expenses, in equal monthly installments, in advance.',
          body: ['The term of this Lease is ten years. Tenant may terminate it early, ', 'effective at the end of the fifth or seventh year, by giving Landlord written notice at least six months before that date', ', sent by certified mail, return receipt requested, or by overnight courier.'],
        },
        {
          a: 'The CEO or, in the CEO’s absence, the CFO.',
          file: 'Signing authority 2026.docx', path: 'SharePoint, Management', page: 'page 2', h: 'Section 3. Purchases',
          nh: 'Section 4. Service Agreements', next: 'Agreements that run longer than one year must be signed by the CEO, after review by the CFO.',
          body: ['Vendor quotes and purchase orders over $5,000, before tax, must be signed by ', 'the CEO or, in the CEO’s absence, the CFO', '. Department heads may sign for anything up to that amount.'],
        },
        {
          a: 'Yes, up to $15,000 per occurrence, even away from your premises, after the deductible.',
          file: 'Business owners policy 2025.pdf', path: 'Drive, Insurance', page: 'page 12', h: 'Section 7. Property on Loan',
          nh: 'Section 8. Exclusions', next: 'We will not pay for loss or damage caused by wear and tear or by lack of maintenance.',
          body: ['', 'We cover property you own while it is temporarily on loan to your customers, even away from your premises, up to $15,000 per occurrence, after the deductible', ' shown in the Declarations.'],
        },
      ],
      signup: {
        empty: 'Enter your email address.',
        wrong: 'This address is incomplete. It should look like name@company.com.',
        busy: 'One moment', done: 'Done',
        thanks: 'Thank you. Tiroir is a fictional brand designed by Topiary, so you won’t get an email.',
      },
      noPage: (page) => `${page}: this page doesn’t exist. Tiroir is a fictional brand designed by Topiary.`,
      faq: {
        examples: 'Examples:', instead: 'Try one of these:',
        empty: 'Type your question in the box.',
        none: 'I can’t find that on this page.',
        quote: (t) => `“${t}”`,
        near: ['much', 'price', 'pricing', 'trial', 'folders', 'files', 'secure', 'security', 'reliable', 'answers', 'google', 'sharepoint', 'dropbox'],
        index: [
          { s: ['trial', 'free', 'try', 'test', 'start'], w: ['first', 'month', 'version'], ids: ['p-essai'], where: 'On this page, under “Pricing”' },
          { s: ['pric', 'cost', 'fee', 'fees', 'expens', 'cheap', 'afford', 'dollar', 'pay', 'paid', 'payment', 'charg', 'monthly', 'subscri', 'billing', 'billed', 'budget', 'rate', 'plan', 'tax', 'taxes', 'person', 'people', 'user', 'seat'], w: ['much', 'many', 'month', 'per', 'extra', 'number', 'bill', 'invoic'], ids: ['p-prix'], where: 'On this page, under “Pricing”' },
          { s: ['drive', 'google', 'sharepoint', 'dropbox', 'secur', 'safe', 'confidenti', 'access', 'privat', 'privacy', 'authoriz', 'permission', 'folder', 'cloud', 'connect', 'integrat', 'compatib', 'read', 'see', 'choose', 'tool', 'apps', 'protect'], w: ['share', 'sharing', 'file', 'document', 'data', 'which', 'invoic', 'bill', 'contract', 'support', 'pdf', 'pdfs', 'docs', 'open', 'email', 'emails'], ids: ['p-acces', 'p-sources'], where: 'On this page, under “Your folders”' },
          { s: ['wrong', 'mistake', 'error', 'reliab', 'accura', 'trust', 'invent', 'verif', 'check', 'proof', 'prove', 'come', 'cite', 'citation', 'source', 'halluc', 'passage', 'right', 'correct', 'quote', 'quotes', 'original'], w: ['answer', 'see', 'file', 'document', 'where', 'up', 'show', 'true'], ids: ['p-preuve'], where: 'On this page, under “Your folders”' },
          { s: ['demo', 'exampl'], w: ['see', 'watch'], ids: ['demo-titre'], where: 'On this page, under “Demo”' },
          { s: ['work', 'function', 'use', 'uses', 'using', 'search'], w: ['how', 'what', 'question', 'answer'], ids: ['p-comment'], where: 'On this page, at the top' },
          { s: ['fiction', 'fake', 'real', 'exist', 'topiary', 'demonstration', 'studio', 'company', 'brand', 'behind', 'design', 'made', 'creat', 'built', 'site', 'website'], w: ['who'], ids: ['p-fictif'], where: 'On this page, at the bottom' },
        ],
        stop: 'the an and or of to in on at for from by with without is are was were be been am do does did don doesn didn isn aren wasn won '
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
    if (menuOpen || settling || head.contains(document.activeElement)) { setTarget(0); return; }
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
  const secs = ['demo', 'dossiers', 'tarif'].map((id) => document.getElementById(id));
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
  const outside = [$('main'), $('.end'), $('.skip'), $('.brand', head), $('.head-cta', head)];
  const trapList = () => [menuBtn, ...$$('.lang__to', head), ...$$('a, button', menu)];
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
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (!menuOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if (e.key !== 'Tab') return;
    const list = trapList(), i = list.indexOf(document.activeElement);
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); list[list.length - 1].focus(); }
    else if (!e.shiftKey && (i === list.length - 1 || i < 0)) { e.preventDefault(); list[0].focus(); }
  });
  matchMedia('(min-width: 880px)').addEventListener('change', (m) => { if (m.matches) closeMenu(false); });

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
    slide: cubicBezier(0.42, 0.05, 0.24, 1),    // a wooden drawer: it gives way, runs, and stops by itself
    shut: cubicBezier(0.5, 0.02, 0.2, 1),
    fly: cubicBezier(0.52, 0, 0.2, 1),
  };
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const jobs = new Set();
  const dirty = new Set();       // what has to be drawn again: once per frame, when every gesture has moved
  let ticking = false;
  function tick(now) {
    jobs.forEach((job) => { if (!job(now)) jobs.delete(job); });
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
  function say(el, text, delay = 0, step = 38) {
    const my = el._say = (el._say || 0) + 1;
    if (RM) { el.textContent = text; return Promise.resolve(true); }
    el.textContent = '';
    el.style.setProperty('--wd', `${delay}ms`); el.style.setProperty('--ws', `${step}ms`);
    const parts = text.split(' ');
    parts.forEach((p, i) => {
      const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--w', i); s.textContent = p;
      el.append(s); if (i < parts.length - 1) el.append(' ');
    });
    return sleep(delay + parts.length * step + 200).then(() => { if (el._say !== my) return false; el.textContent = text; return true; });
  }

  /* The highlighter on a quoted passage: one plain rectangle per line, behind the words, that grows from the left (tiroir.css, .hl).
     A plain colour and a transform: nothing has to be painted when it starts. */
  const CRAYON = ['.crayon', [0.265, 0.73, 4]];      // the marker of a chosen question: lower, and 4 px wider at both ends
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
     The photographed dresser (first screen and footer). The page shows the photo of the closed dresser; the two drawers are cut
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
  function dresser(box, shift) {
    const img = $('.photo', box), cv = $('.tirs', box), ctx = cv.getContext('2d');
    let atlas = null, asked = 0, k = 0, d = 1, ox = 0, oy = 0;
    const p = [0, 0];
    function fit() {
      const b = box.getBoundingClientRect(), i = img.getBoundingClientRect();
      k = i.width / 6122; d = DPR();
      if (!k) return;
      const x = i.left - b.left + (ZONE.x0 + shift) * k, y = i.top - b.top + (ZONE.y0 - 60) * k;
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
      }
    }
    const api = {
      img, fit, ready: Promise.resolve(),
      set(a, b) { p[0] = a; p[1] = b; draw(); },
      /* the lower drawer first, the one above 80 ms later */
      slide(to, ms, ease) {
        const from = [p[0], p[1]];
        return Promise.all([90, 0].map((late, i) => glide(ms, late, ease, (e) => { p[i] = lerp(from[i], to, e); dirty.add(draw); })));
      },
      at: (x, y) => { const i = img.getBoundingClientRect(); return { x: i.left + (x + shift) * k, y: i.top + (y - 60) * k, k }; },
    };
    return api;
  }
  const linear = (u) => u;
  const isIn = (im) => (im.complete && im.naturalWidth ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))
    .then(() => (im.decode ? im.decode().catch(() => {}) : null));
  $$('.photo').forEach((im) => isIn(im).then(() => im.classList.add('is-ready')));

  /* =========================================================
     First screen: the drawers slide open, the card comes out, the answer and its proof can be read within three seconds
     ========================================================= */
  const hero = $('.hero'), root = document.documentElement;
  const ask = $('.ask', hero), askA = $('.ask-a', ask), ANSWER = askA.textContent;
  const askP = $('.ask-p', ask);
  const top = dresser($('.hill', hero), 0);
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
  /* measured before the hill starts to rise, played when the drawer is open */
  function prepareCard() {
    const r = ask.getBoundingClientRect(), S = top.at(SLOT.x, SLOT.y);
    const C = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const s0 = Math.min(0.42, (430 * S.k) / r.width), half = (r.height * s0) / 2;
    const A = [S.x, S.y + half + 2], up = Math.max(half * 2 + 40, 0.5 * Math.abs(S.y - C.y));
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
        clipPath: `inset(0px 0px ${Math.min(r.height, hidden).toFixed(1)}px 0px)`,
      });
    }
    frames.forEach((f) => { if (f.clipPath === 'inset(0px 0px 0.0px 0px)') f.clipPath = 'inset(-40px -40px -40px -40px)'; });
    return { ms, play: (delay) => ask.animate(frames, { duration: ms, delay, easing: 'linear', fill: 'backwards' }) };
  }
  const photo = Promise.race([isIn(top.img), sleep(1200)]), opened = Promise.all([cue, fontsReady]);        // the words do not wait for the photo
  opened.then(async () => {
    if (RM || TWIN) { if (!TWIN) root.classList.add('rv-open'); return; }
    top.fit();
    const h1 = $('h1', hero), card = prepareCard(), lines = splitLines(h1), t0 = performance.now();
    ask.style.visibility = 'hidden';
    root.classList.add('rv-open');
    if (lines) setTimeout(lines.restore, 140 + (lines.lines - 1) * 100 + 1100);
    await photo;
    const at = Math.max(60, 220 - (performance.now() - t0)), up = at + 460;
    ask.style.visibility = '';
    card.play(up);
    say(askA, ANSWER, up + card.ms * 0.62, 28);
    setTimeout(() => ask.classList.add('is-lu'), up + card.ms + 60);
    await sleep(at);
    await Promise.race([top.ready, sleep(500)]);
    top.slide(1, 880, E.slide);
  });
  if (/[?&]bench/.test(location.search)) window.__tiroir = { get top() { return top; }, get end() { return end; } };

  /* =========================================================
     Demo. On a question: the page goes back down, Tiroir riffles through the cards, the right page rises out of the drawer,
     the passage is highlighted and the answer is there, in about a second. Transforms only.
     ========================================================= */
  const stage = $('.stage'), replyEl = $('.stage-reply', stage);
  const desk = $('.desk', stage), slotEl = $('.desk-slot', desk), fiche = $('.fiche', desk), plaque = $('.etiq-t', desk);
  const live = $('.reply-live');
  const folderOf = (q) => q.path.split(', ').pop();
  const cards = [4, 3, 1, 2, 0].map((n, i) => {
    const c = document.createElement('i'); c.className = 'df';
    c.style.cssText = `--n:${n};left:${19 - i * 1.6}px;right:${19 - i * 1.6}px;top:${1 + i * 8}px`;
    $('.desk-fond', desk).append(c); return c;
  });
  function fillFiche(i, f = fiche) {
    const q = QA[i];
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
  /* the tallest page (its article and the title of the next one) and the tallest answer: the scene keeps its height */
  let hideY = 600, pageUp = true;
  function layoutStage() {
    let fh = 0, rh = 0;
    const fc = fiche.cloneNode(true), rc = replyEl.cloneNode(false);
    fc.style.cssText = 'visibility:hidden;transform:none;animation:none';
    rc.style.cssText = `visibility:hidden;position:absolute;left:0;top:0;width:${replyEl.clientWidth}px;min-height:0`;
    slotEl.append(fc); replyEl.parentElement.append(rc);
    QA.forEach((q, i) => {
      fillFiche(i, fc);
      const nh = $('.fiche-h--next', fc);
      fh = Math.max(fh, nh.offsetTop + nh.offsetHeight + 12);
      rc.textContent = q.a; rh = Math.max(rh, rc.offsetHeight);
    });
    fc.remove(); rc.remove();
    felt($('.fiche-body', fiche));
    qs.forEach((b) => felt(b, ...CRAYON));
    const sent = $('.signup-msg.is-done');
    if (sent) felt(sent, '.crayon', [0.265, 0.73, 0]);
    replyEl.style.minHeight = rh + 'px';
    stage.style.setProperty('--page-h', Math.ceil(fh) + 'px');
    hideY = slotEl.clientHeight - fiche.offsetTop + 2;
    if (!pageUp && !fiche.getAnimations().length) fiche.style.transform = `translateY(${hideY}px)`;
  }
  function pageTo(up, ms) {
    const cur = getComputedStyle(fiche).transform;   // wherever it is, even in the middle of a gesture
    const y0 = cur && cur !== 'none' ? new DOMMatrixReadOnly(cur).m42 : 0;
    fiche.getAnimations().forEach((a) => { if (!(a instanceof CSSTransition)) a.cancel(); });
    const down = `translateY(${hideY}px)`;
    pageUp = up;
    if (RM || !ms) { fiche.style.transform = up ? '' : down; return Promise.resolve(true); }
    fiche.style.transform = '';
    /* rising: Tiroir pulls it up by 40 px, holds it for a blink, then takes it out */
    const a = fiche.animate(
      up ? [{ transform: `translateY(${y0.toFixed(2)}px) rotate(-.5deg)`, easing: 'cubic-bezier(.3, 0, .4, 1)' }, { transform: `translateY(${(y0 - 40).toFixed(2)}px) rotate(-.5deg)`, offset: 0.24, easing: 'cubic-bezier(.3, 0, .12, 1)' }, { transform: 'none' }]
         : [{ transform: `translateY(${y0.toFixed(2)}px)` }, { transform: down }],
      { duration: ms, easing: up ? 'linear' : 'cubic-bezier(.4, 0, .8, .5)', fill: 'forwards' });
    return a.finished.then(() => { fiche.style.transform = up ? '' : down; a.cancel(); return true; }, () => false);
  }
  function riffle() {
    cards.slice().reverse().forEach((c, i) => c.animate([{ transform: 'none' }, { transform: 'translateY(-9px)', offset: 0.36 }, { transform: 'none' }], { duration: 300, delay: 30 + i * 46, easing: 'ease-in-out' }));
  }
  /* the label takes the name of the folder where the page was found */
  function swapPlaque(text) {
    if (plaque.textContent === text) return;
    if (RM) { plaque.textContent = text; return; }
    plaque.getAnimations().forEach((a) => a.cancel());
    const box = plaque.animate([{ color: 'var(--c-accent)' }, { color: '#fffaf3' }], { duration: 120, fill: 'forwards' });
    box.finished.then(() => { plaque.textContent = text; box.cancel(); plaque.animate([{ color: '#fffaf3' }, { color: 'var(--c-accent)' }], { duration: 220 }); }, () => {});
  }
  const qs = $$('.q');
  let tok = 0, shown = 1;
  async function askDemo(i) {
    const my = ++tok, alive = () => my === tok, q = QA[i];
    shown = i;
    qs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    live.textContent = TXT.spoken(q);
    if (RM) { fillFiche(i); replyEl.textContent = q.a; plaque.textContent = folderOf(q); fiche.classList.add('is-lu'); return; }
    replyEl.classList.add('is-out');
    riffle(); swapPlaque(folderOf(q));
    if (!(await pageTo(false, 250)) || !alive()) return;
    fiche.classList.remove('is-lu'); fillFiche(i);
    replyEl.classList.remove('is-out');
    say(replyEl, q.a, 160, 42);
    if (!(await pageTo(true, 860)) || !alive()) return;
    fiche.classList.add('is-lu');
  }
  qs.forEach((b, i) => b.addEventListener('click', () => {
    /* Au téléphone, la scène est sous les questions : on l'amène à l'écran quand sa réponse est sous la moitié de l'écran. */
    if (innerWidth < 880 && replyEl.getBoundingClientRect().top > innerHeight * 0.5) scrollTo({ top: scrollY + stage.getBoundingClientRect().top - 16, behavior: RM ? 'auto' : 'smooth' });
    askDemo(i);
  }));
  /* at rest the scene already shows an answer, its page out of the drawer; the highlighter passes when the scene arrives */
  fillFiche(shown); replyEl.textContent = QA[shown].a; plaque.textContent = folderOf(QA[shown]);
  fontsReady.then(() => {
    let lastW = 0;
    new ResizeObserver(() => { if (stage.clientWidth !== lastW) { lastW = stage.clientWidth; layoutStage(); } }).observe(stage);
    onView(slotEl, 0.3, () => { const my = tok; setTimeout(() => { if (my === tok) fiche.classList.add('is-lu'); }, RM ? 0 : 420); });
  });

  /* =========================================================
     « Je ne trouve pas »: the same dresser seen from the front. The drawers Tiroir may read come towards us one by one
     and stay open; the others do not move. Every front is a piece of the photo, scaled from one vanishing point;
     the sun of the photo casts its shadow. Coordinates are pixels of the source photo (the file starts at 200, 60).
     ========================================================= */
  const FACE = {
    fronts: [[179, 401, 2278, 3049], [179, 400, 3077, 3836], [430, 652, 2279, 3050], [429, 650, 3077, 3837], [680, 902, 2280, 3050], [678, 899, 3078, 3838], [930, 1152, 2279, 3051], [927, 1149, 3078, 3838]],   // top, bottom, left, right
    out: [0.05, 0.05, 0.057, 0.056, 0, 0.053, 0, 0],        // how far each allowed drawer comes out; the shadows stop above the labels of the closed ones
    vp: [3062, -600], sun: [-1350, 820],                    // the vanishing point; the shadow, per unit of scale: the sun is low, on the right
    plate: [0.53, 0.6],                                     // where the label sits on an open front, on a closed one
    grain: [2232, 196, 14, 180],                            // a piece of the left post, for the sides of the drawers
    body: [2220, 130, 3897, 1212], zone: [2120, 60, 3990, 1330],
  };
  /* A shadow, from its outer edge to the wood it touches: [how far it reaches, how much its far end spreads, its share of dark].
     The first seven make the penumbra, sharp where the drawer touches the dresser and soft at the far end; the others darken the near part.
     At the darkest it is the shadow of the photo. */
  const SHADE_OF = [4.5, 3, 1.5, 0, -1.5, -3, -4.5].map((spread) => [1, spread, 0.108]).concat([0.86, 0.72, 0.58, 0.44, 0.3, 0.16].map((reach) => [reach, -4.5, 0.045]));
  const DARK = '15, 17, 10';
  const face = $('.face');
  (() => {
    const box = $('.face-photo', face), img = $('.photo', box), cv = $('.face-cv', box), ctx = cv.getContext('2d');
    const etiqs = $$('.etiq', box), nopeA = $('.nope-a', face), NOPE = nopeA.textContent;
    const Z = FACE.zone, [vx, vy] = FACE.vp, z = FACE.fronts.map(() => 0), lift = FACE.fronts.map(() => -1);
    /* the cards: five strips, once for each depth in the drawer (the deeper, the darker) */
    const strips = new Image(), deep = [];
    strips.src = 'img/fiches.webp';
    const bake = strips.decode().then(() => {
      for (let n = 0; n < 5; n++) {
        const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 720; c.height = 440;
        x.drawImage(strips, 0, 0, 720, 440); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(20, 14, 4, ${0.36 * (0.84 - n * 0.17)})`; x.fillRect(0, 0, 720, 440);
        deep.push(c);
      }
    }).catch(() => {});
    let bmp = null, bq = 1, k = 0, d = 1, ox = 0, oy = 0, src = '';
    const px = (x, s) => vx + (x - vx) * s, py = (y, s) => vy + (y - vy) * s;
    function fit() {
      const w0 = box.getBoundingClientRect().width;
      if (!w0) return;
      k = w0 / 4600; d = DPR();
      const x = (Z[0] - 200) * k, y = (Z[1] - 60) * k, l = Math.floor(x), t = Math.floor(y), w = Math.ceil((Z[2] - Z[0]) * k) + 2, h = Math.ceil((Z[3] - Z[1]) * k) + 2;
      cv.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ox = (x - l) * d - Z[0] * k * d; oy = (y - t) * d - Z[1] * k * d;
      draw();
    }
    /* The gradients are small pictures, painted once without the graphics card: a gradient drawn on the canvas costs about 100 ms
       the first time it is seen. */
    const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d', { willReadFrequently: true })); return c; };
    const fade = (w, h, stops, x1, y1, box) => paint(w, h, (g) => { const f = g.createLinearGradient(0, 0, x1, y1); stops.forEach(([o, c]) => f.addColorStop(o, c)); g.fillStyle = f; box(g); });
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
    /* the shadows of the drawers that stand further out than « base », on the plane that is « base » out */
    function shadows(base) {
      SHADE_OF.forEach(([reach, spread, a]) => {
        ctx.beginPath();
        z.forEach((v, i) => {
          const dz = v - base;
          if (dz <= 0.0005) return;
          const far = corners(FACE.fronts[i], 1 + base + dz * reach, FACE.sun[0] * dz * reach, FACE.sun[1] * dz * reach, spread * Math.min(1, dz / 0.05));
          hull(corners(FACE.fronts[i], 1 + base, 0, 0, 0).concat(far)).forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.closePath();
        });
        ctx.fillStyle = `rgba(${DARK}, ${a})`; ctx.fill();
      });
    }
    /* one side of a drawer, seen from above: its top edge is a piece of the photographed post, laid from the back to the front;
       its inner face shows on the side of the vanishing point */
    function side(x0, x1, t, s, inner) {
      const y0 = t + 5, y1 = py(t, s) + 1, [gx, gy, gw, gh] = FACE.grain;
      const xi = px(inner, s);
      if (Math.abs(xi - inner) > 1) { ctx.save(); ctx.transform((xi - inner) / 64, 0, 0, (y1 - y0) / 128, inner, y0); ctx.drawImage(INNER, 0, 0); ctx.restore(); }
      ctx.save();
      ctx.transform(1, 0, (px(x0, s) - x0) / (y1 - y0), 1, x0, y0);
      ctx.drawImage(bmp, (gx - Z[0]) * bq, (gy - Z[1]) * bq, gw * bq, gh * bq, 0, 0, x1 - x0, y1 - y0);
      ctx.drawImage(DIM, 0, 0, 4, 128, 0, 0, x1 - x0, y1 - y0);
      ctx.restore();
    }
    function draw() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      etiqs.forEach((e, i) => {
        const [t, b, l, r] = FACE.fronts[i], s = 1 + z[i];
        e.style.transform = `translate(${((px((l + r) / 2, s) - 200) * k).toFixed(2)}px, ${((py(lerp(t, b, FACE.plate[FACE.out[i] ? 0 : 1]), s) - 60) * k).toFixed(2)}px) translate(-50%, -50%) scale(${s.toFixed(4)})`;
      });
      if (!bmp || !z.some((v) => v > 0)) return;
      const q = k * d;
      ctx.setTransform(q, 0, 0, q, ox, oy); ctx.imageSmoothingQuality = 'medium';
      /* 1. on the dresser itself */
      ctx.save(); ctx.beginPath(); ctx.rect(FACE.body[0], FACE.body[1], FACE.body[2] - FACE.body[0], FACE.body[3] - FACE.body[1]); ctx.clip();
      shadows(0); ctx.restore();
      /* 2. the openings: the dark, the two sides of the drawer, the cards from the back to the front */
      z.forEach((v, i) => {
        if (v <= 0) return;
        const [t, b, l, r] = FACE.fronts[i], s = 1 + v;
        ctx.fillStyle = '#171109'; ctx.fillRect(l + 2, t + 1, r - l - 4, b - t);
        side(l + 10, l + 26, t, s, l + 26); side(r - 26, r - 10, t, s, r - 26);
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
      /* 3. the fronts, the nearest last, each one with the shadow of those that stand further out */
      z.map((v, i) => i).filter((i) => z[i] > 0).sort((a, b) => z[a] - z[b]).forEach((i) => {
        const [t, b, l, r] = FACE.fronts[i], s = 1 + z[i], x = px(l + 2, s), y = py(t + 2, s), w = (r - l - 4) * s, h = (b - t - 4) * s;
        const e = 900 * Math.min(z[i], 0.008);                // its top edge, in the sun: the wood of the front, lighter
        ctx.drawImage(bmp, (l + 70 - Z[0]) * bq, (t + 10 - Z[1]) * bq, (r - l - 140) * bq, 10 * bq, x, y - e, w, e + 1);
        ctx.fillStyle = 'rgba(255, 247, 236, .5)'; ctx.fillRect(x, y - e, w, e);
        ctx.drawImage(bmp, (l + 2 - Z[0]) * bq, (t + 2 - Z[1]) * bq, (r - l - 4) * bq, (b - t - 4) * bq, x, y, w, h);
        if (z.some((v) => v - z[i] > 0.0005)) { ctx.save(); ctx.beginPath(); ctx.rect(x, y - 8, w, h + 8); ctx.clip(); shadows(z[i]); ctx.restore(); }
      });
    }
    async function load() {
      await Promise.all([isIn(img), bake]);
      if (img.currentSrc === src) return;
      src = img.currentSrc;
      const im = new Image(); im.src = src; await im.decode().catch(() => {});
      bq = im.naturalWidth / 4600;
      try { bmp = await createImageBitmap(im, Math.round((Z[0] - 200) * bq), Math.round((Z[1] - 60) * bq), Math.round((Z[2] - Z[0]) * bq), Math.round((Z[3] - Z[1]) * bq)); } catch (e) { return; }
      fit();
    }
    fit();
    load();
    let lastW = 0;
    new ResizeObserver(() => { if (box.clientWidth !== lastW) { lastW = box.clientWidth; fit(); load(); } }).observe(box);
    const rest = () => { FACE.out.forEach((v, i) => { z[i] = v; }); draw(); };
    if (RM) { const l0 = load; l0().then(rest); isIn(img).then(rest); return; }
    nopeA.classList.add('is-off');
    onView(nopeA, 0.2, () => { nopeA.classList.remove('is-off'); say(nopeA, NOPE, 260, 52); });
    onView(cv, 0.35, () => load().then(() => {
      [0, 1, 2, 3, 5].forEach((i, n) => {
        glide(720, 260 + n * 230, E.slide, (e) => { z[i] = FACE.out[i] * e; dirty.add(draw); });
        glide(900, 260 + n * 230 + 460, linear, (u) => { lift[i] = u < 1 ? u : -1; dirty.add(draw); });
      });
    }));
  })();

  /* ---------- Footer: the dresser of the first screen; its drawers close when the hill has arrived ---------- */
  const end = dresser($('.end-hill'), 1975);
  isIn(end.img).then(() => { end.fit(); if (!RM) end.set(1, 1); });
  if (!RM) onView($('.end-hill'), 0.72, () => sleep(260).then(() => { end.slide(0, 720, E.shut); }));

  /* ---------- Tarif : le mois offert, surligné ---------- */
  onView($('.gift'), 1, () => setTimeout(() => $('.gift').classList.add('is-lu'), RM ? 0 : 300));

  let rz = 0;
  /* the page stops on a whole pixel: no hairline of sky under the grass */
  const endEl = $('.end');
  const whole = () => { endEl.style.paddingBottom = ''; const b = endEl.getBoundingClientRect().bottom + scrollY; endEl.style.paddingBottom = (Math.ceil(b - 0.01) - b).toFixed(3) + 'px'; };
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { top.fit(); end.fit(); whole(); }); });
  onView(endEl, 0, () => { whole(); setTimeout(whole, 900); });

  /* =========================================================
     Inscription : aucun envoi. Erreur, chargement, succès.
     ========================================================= */
  const form = $('.signup');
  const field = form.email, submit = $('button', form), msg = $('.signup-msg', form), btnLabel = $('.btn-label', submit);
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const row = $('.signup-say', form);
  function tell(text, kind) {
    row.classList.toggle('is-on', !!text);
    if (!text) { msg.className = 'signup-msg'; setTimeout(() => { if (!row.classList.contains('is-on')) msg.textContent = ''; }, 340); return; }
    msg.className = 'signup-msg' + (kind ? ' is-' + kind : '');
    msg.textContent = '';
    if (kind === 'done') { const s = document.createElement('span'); s.className = 'crayon'; s.textContent = text; msg.append(s); felt(msg, '.crayon', [0.265, 0.73, 0]); msg.offsetWidth; msg.classList.add('is-lu'); }
    else msg.textContent = text;
  }
  function invalid(text) {
    field.setAttribute('aria-invalid', 'true');
    tell(text, 'error');
    field.focus();
  }
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true' && EMAIL.test(field.value.trim())) { field.removeAttribute('aria-invalid'); tell('', ''); }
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
     Pied de page : les liens de section mènent aux sections ; les autres ne mènent nulle part,
     et le disent.
     ========================================================= */
  const note = $('.end-note');
  let noteT = 0;
  $$('[data-fictif]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    clearTimeout(noteT);
    note.classList.remove('is-on');
    note.textContent = TXT.noPage(label(a));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      note.classList.add('is-on');
      /* au téléphone, la note sort sous la dernière colonne, souvent sous le bord de l'écran : on la montre entière
         (passe mobile du 2026-11-05) */
      if (innerWidth < 880) {
        const ty = new DOMMatrix(getComputedStyle(note).transform).m42;   // la note part décalée : sa place finale
        const over = note.getBoundingClientRect().bottom - ty + 16 - innerHeight;
        if (over > 0) scrollBy({ top: over, behavior: RM ? 'auto' : 'smooth' });
      }
    }));
  }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && note.classList.contains('is-on')) note.classList.remove('is-on'); });
  /* =========================================================
     « Une question sur Tiroir ? » : la page est un dossier. Tiroir y répond avec une phrase de la page,
     et « Lire le passage » y mène et le souligne au crayon. Sinon, il dit qu'il ne trouve pas.
     ========================================================= */
  const fForm = $('.faq-card'), fIn = $('#faq-q'), fA = $('.faq-a'), fLive = $('#faq-a');
  const fCite = $('.faq-cite'), fSrc = $('.faq-src'), fWhere = $('.faq-where'), fEx = $('.faq-ex-row'), fLead = $('.faq-ex-lead');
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
      if (!e || e.closest('[aria-hidden="true"], script, style, .faq-card')) continue;
      words(n.data).forEach((w) => VOCAB.add(w));
    }
    return VOCAB;
  }
  function lookup(q) {
    const V = vocab(), known = (w) => STOP.has(w) || V.has(w) || KB.some((e) => e.s.some((k) => stem(w, k)) || e.w.some((k) => stem(w, k)));
    const ws = words(q).map((w) => (w.length < 5 || known(w) ? w : TXT.faq.near.find((k) => oneOff(w, k)) || w));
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
    return best;
  }
  const clean = (t) => t.replace(/[ \t\r\n]+/g, ' ').trim().replace(/(\d)\s*€/g, `$1${NB}€`);
  // relevés au chargement : pendant leur entrée en scène, certains titres sont découpés et leur texte n'est plus lisible
  const QUOTE = new Map(KB.map((e) => [e, clean(e.ids.map((id) => document.getElementById(id).textContent).join(' '))]));
  const quoteOf = (e) => QUOTE.get(e);
  if (/[?&]bench/.test(location.search)) window.__tiroirAsk = (q) => { const h = lookup(q); return h ? quoteOf(h) : '—'; };
  let faqTok = 0, lastHit = null;
  function showExamples(lead) { fLead.textContent = lead; fEx.hidden = false; }
  async function answer(q) {
    const my = ++faqTok, alive = () => my === faqTok;
    const hit = q.trim() ? lookup(q) : null;
    lastHit = hit;
    fCite.classList.add('is-off');
    fEx.hidden = true;
    fA.classList.toggle('is-nope', !hit);
    const text = !q.trim() ? TXT.faq.empty : hit ? TXT.faq.quote(quoteOf(hit)) : TXT.faq.none;
    fLive.textContent = hit ? `${text} ${hit.where}.` : text;
    if (!(await say(fA, text, 90, 24)) || !alive()) return;
    if (!hit) { showExamples(q.trim() ? TXT.faq.instead : TXT.faq.examples); return; }
    fSrc.href = '#' + hit.ids[0];
    fWhere.textContent = hit.where;
    fCite.classList.remove('is-off');
  }
  fForm.addEventListener('focusin', () => fForm.classList.add('is-used'), { once: true });
  fForm.addEventListener('submit', (e) => { e.preventDefault(); answer(fIn.value); if (!fIn.value.trim()) fIn.focus(); });
  $$('.faq-ex', fEx).forEach((b) => b.addEventListener('click', () => { fIn.value = label(b); fIn.focus({ preventScroll: true }); answer(fIn.value); }));
  fIn.addEventListener('input', () => {
    if (fIn.value.trim()) return;
    faqTok++; fLive.textContent = ''; fA.textContent = ''; fCite.classList.add('is-off'); showExamples(TXT.faq.examples);
  });
  fCite.classList.add('is-off');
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
    const y = Math.max(0, r.top + scrollY - innerHeight * 0.4 + r.height / 2);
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
     Les entrées au défilement (gestes et réglages : tiroir.css, « Les entrées »). Chaque élément entre une seule fois,
     quand il arrive à l'écran ; ceux qui arrivent ensemble se suivent de 90 ms, dans l'ordre de la page.
     ========================================================= */
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  /* Les lignes réelles d'un titre, mesurées sans toucher au texte, puis une fente par ligne le temps de l'entrée.
     Le contenu d'origine (et ses éléments) est remis à la fin : aucune ligne ne change. */
  function splitLines(el) {
    const rows = [];
    let top = null;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      const re = /[^ \t\r\n]+/g;
      let m;
      while ((m = re.exec(n.data))) {
        const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const r = rg.getClientRects()[0];
        if (!r) continue;
        if (top === null || r.top - top > r.height * 0.5) { rows.push([]); top = r.top; }
        rows[rows.length - 1].push(m[0]);
      }
    }
    if (!rows.length) return null;
    const html = el.innerHTML;
    el.innerHTML = rows.map((r, i) => `<span class="ln"><span class="ln-in" style="--ln:${i}">${esc(r.join(' '))}</span></span>`).join('');
    return { lines: rows.length, restore: () => { el.innerHTML = html; } };
  }
  const RV = root.classList.contains('rv');
  const DUR = { slot: 850, block: 900, rise: 800, sheet: 950, fade: 500 };
  const TARGETS = [
    ['.demo h2', 'slot'], ['.qs .q', 'rise'], ['.stage', 'sheet'],
    ['#cles-titre', 'slot'], ['.keys-in p', 'rise'], ['.face-photo', 'fade'], ['.nope-q', 'rise'],
    ['.offer-num', 'block'], ['.offer-unit', 'rise'], ['.offer-side', 'sheet'],
    ['.faq-title', 'slot'], ['.faq-lede', 'rise'], ['.faq-card', 'sheet'], ['.end-id', 'rise'], ['.end-col', 'rise'],
  ];
  const kindOf = new Map();
  if (RV) TARGETS.forEach(([sel, kind]) => $$(sel).forEach((el) => { kindOf.set(el, kind); el.setAttribute('data-rv', ''); }));
  function play(el, kind, delay) {
    el.style.setProperty('--d', `${Math.round(delay)}ms`);
    let end = delay + DUR[kind], after = () => {};
    if (kind === 'slot') {
      const S = splitLines(el);
      if (S) { end += (S.lines - 1) * 85; after = S.restore; }
    }
    el.classList.add('rv-in', `rv-go-${kind}`);
    setTimeout(() => { after(); el.classList.remove(`rv-go-${kind}`); el.style.removeProperty('--d'); }, end + 80);
  }
  const order = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  /* Un élément entre dès que 56 px de lui sont à l'écran (ou 60 % s'il est petit), pas à une part fixe de sa hauteur :
     une grande scène n'arrive pas en retard. (rootMargin est ignoré dans le cadre de l'artefact : seuils seulement.) */
  const rvIO = new IntersectionObserver((es) => {
    let t = 0;
    es.filter((e) => e.isIntersecting && e.intersectionRect.height >= Math.min(56, e.boundingClientRect.height * 0.6) - 0.5)
      .map((e) => e.target).sort(order).forEach((el) => {
        rvIO.unobserve(el);
        play(el, kindOf.get(el), Math.min(t, 240));
        t += 60;
      });
  }, { threshold: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.15, 0.2, 0.3, 0.45, 0.6] });
  /* les entrées commencent une fois la page ouverte (sinon une section déjà visible entrerait avant le hero) */
  if (RV) opened.then(() => kindOf.forEach((_, el) => rvIO.observe(el)));
  /* Le clavier atteint un élément encore caché : il est là tout de suite. */
  document.addEventListener('focusin', (e) => {
    kindOf.forEach((_, el) => { if (!el.classList.contains('rv-in') && el.contains(e.target)) { rvIO.unobserve(el); el.classList.add('rv-in'); } });
  });
})();
