/* Understudy: the texts, the cover's screen and its clerk, the hand that does the task once and ticks the script (yours), the same
   hand on the green screen (Understudy's), the question and Marie's answer on paper, the ticket. */
(() => {
  'use strict';

  /* ---------- the texts: the page's language picks one of the two sets ---------- */
  // NB: a non-breaking space. The green screen is a grid of 80 columns: its labels keep the width of their column.
  // MAIL: a word joiner keeps « e-mail » on one line
  const NB = '\u00a0', MAIL = 'e-\u2060mail';
  const TXT = {
    en: {
      money: (v) => v.toFixed(2),
      today: '11/02/26', date: (day) => `11/0${day}/26`,
      // the purchasing system, on the green screen
      menuId: 'PURMENU', menuTitle: 'Purchasing', menuAsk: 'Select one of the following:',
      menu: ['1. Enter purchase orders', '2. Change a purchase order', '3. Receive goods', '4. Supplier inquiry', '5. Print reports'],
      signOff: '90. Sign off', command: 'Selection or command',
      menuKeys: ' F3=Exit   F4=Prompt   F9=Retrieve   F12=Cancel',
      poId: 'PO100R', poTitle: 'Purchase Order Entry', poAsk: 'Type information, press Enter.',
      poFields: ['Order number . . . . . . . .', 'Supplier . . . . . . . . . .', 'Supplier tax ID  . . . . . :', 'Delivery date  . . . . . . .', 'Warehouse  . . . . . . . . .'],
      poLines: 'Line  Item        Description                    Qty  Unit price', poTotal: 'Order total',
      poKeys: ' F3=Exit   F4=Prompt   F6=Hold   F10=Post order   F12=Cancel', keyHold: 'F6=Hold', keyPost: 'F10=Post order',
      glassCols: ['Item', 'Qty', 'Unit price'],   // the close-up in Act I: its columns, its menu
      glassMenu: ['1. Enter purchase orders', '2. Change a purchase order', '3. Receive goods', '4. Supplier inquiry', '5. Print reports'],
      msgPosted: (no) => `Order ${no} posted.`, msgHeld: (no) => `Order ${no} held.`, msgVat: 'Supplier 20981 has no tax ID.',
      // tax IDs that belong to nobody: the IRS gives out no number starting with 07, 17, 28 or 49
      suppliers: [['20417', 'Brindle Lumber Co', '07-2147781'], ['20552', 'Ashby Sand & Gravel', '17-3182045'], ['20063', 'Pell & Rowe Plumbing', '28-1095520'],
        ['20730', 'Corvale Slate Co', '49-4470981'], ['20981', 'Kettrin Fasteners', '']],
      items: [['LBR-4410', 'Doug fir 2 x 6 x 8', 4.85], ['FST-0912', 'Lag screws 3/8 x 4', 0.31], ['AGG-2020', 'Concrete sand, bulk bag', 46.5],
        ['PLB-1210', 'Copper pipe 1/2 x 10 ft', 13.2], ['SLT-0600', 'Roofing slate 20 x 10', 2.74], ['FST-0450', 'Wall anchors, box of 100', 3.1], ['LBR-2290', 'Stud 2 x 4 x 8', 3.95]],
      // the tag on the hand
      act: {
        ready: 'Ready', option: 'Choosing option 1', typing: '', post: 'Posting with F10',
        error: 'Reading the error', unsure: 'Not sure', hold: 'Holding with F6', write: 'Writing to Marie', done: 'Done for the morning',
        nth: (n) => `${n} of 38`,
      },
      // the last screen: the orders of the morning
      listId: 'PO120L', listTitle: 'Purchase Order List', listSum: '38 orders: 37 posted, 1 held.', listCols: ['Order', 'Supplier', 'Total', 'Status'], listPosted: 'Posted', listHeld: 'Held',
      listKeys: ' F3=Exit   F5=Refresh   F12=Cancel',
      // the terminal of 48 columns, on phones
      phone: {
        menuKeys: ' F3=Exit   F4=Prompt   F9=Retrieve', poLines: 'Line  Item            Qty     Unit price',
        poFields: ['Order number . . . .', 'Supplier . . . . . .', 'Supplier tax ID  . :', 'Delivery date  . . .', 'Warehouse  . . . . .'],
        poKeys: ' F3=Exit   F4=Prompt   F6=Hold   F10=Post order',
      },
      // the surtitles: who speaks, and the line of the script being played
      screen: 'THE SCREEN',
      sur: {
        scene: `Scene 1. Purchasing, 6:00${NB}a.m.`, menu: '(at the menu, types 1, then Enter)',
        order: '(in Order number) 4471-0201.', supplier: '(Tab, Supplier) 20417.', date: '(Tab, Delivery date) 11/05/26.', lines: '(one line per item, then F10)',
        sameWay: '(types the order the way you did)',   // phones: the tag has no room for it, the surtitle says it
        posted: 'Order 4471-0201 posted.', again: 'UNDERSTUDY plays the scene again for each order in the inbox.',
        vat: 'Supplier 20981 has no tax ID.', stops: 'UNDERSTUDY stops and holds the order with F6.',
        last: 'UNDERSTUDY moves on to the last seven orders.', marie: `(at 8:40${NB}a.m., on a sticky note)`,
        toMarie: '(types a question for Marie)', end: `37 orders posted, 1 held for${NB}Marie.`,
      },
      // what screen readers hear of the demo
      note: {
        first: 'Understudy starts with order 4471-0201.',
        again: 'It does the same for each order in the inbox.',
        stop: 'It stops at order 4471-0231 because the supplier has no tax ID.',
        asked: `It writes to Marie at 6:14${NB}a.m.`,
        final: 'Understudy entered 37 purchase orders. It put 4471-0231 on hold because supplier 20981 has no tax ID. It asked Marie for the number.',
        answer: ` Marie answered at 8:40${NB}a.m. on a sticky note: “Hold it. I’ll call them.”`,
      },
      // the stage manager's key: its label, then its accessible name (which starts with the label, WCAG 2.5.3)
      key: { go: ['Play', 'Play the performance'], resume: ['Play', 'Play the rest of the performance'], pause: ['Pause', 'Pause the performance'], again: ['Replay', 'Replay the performance'] },
      lesson: { go: ['Play', 'Play the script'], resume: ['Play', 'Play the rest of the script'], pause: ['Pause', 'Pause the script'], again: ['Replay', 'Replay the script'] },
      write: [[0.55, 1.15], [1.3, 1.95], [2.05, 2.45], [2.6, 2.85]],   // Marie's note: when her pencil writes each line, then the initial
      reply: { bad: 'Enter a valid email address.', ok: `Thanks. This is a fictional product, so nothing was${NB}sent.` },
      stub: (d) => d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),   // typed on the ticket's stub
    },
    fr: {
      money: (v) => v.toFixed(2).replace('.', ','),
      today: '02/11/26', date: (day) => `0${day}/11/26`,
      menuId: 'ACHMENU', menuTitle: 'Achats', menuAsk: `Choisissez l’une des options suivantes${NB}:`,
      menu: ['1. Saisir des commandes fournisseurs', '2. Modifier une commande fournisseur', '3. Enregistrer une réception', '4. Consulter un fournisseur', '5. Imprimer les états'],
      signOff: '90. Fin de session', command: 'Option ou commande',
      menuKeys: ' F3=Sortir   F4=Invite   F9=Rappel   F12=Annuler',
      poId: 'CF100R', poTitle: 'Saisie des commandes fournisseurs', poAsk: 'Remplissez les zones, puis appuyez sur Entrée.',
      poFields: ['N° de commande . . . . . . .', 'Fournisseur  . . . . . . . .', 'N° TVA fournisseur . . . . :', 'Date de livraison  . . . . .', 'Dépôt  . . . . . . . . . . .'],
      poLines: 'Lig.  Article     Désignation                    Qté  Prix unit.', poTotal: 'Total commande',
      poKeys: ' F3=Sortir   F4=Invite   F6=Attente   F10=Valider   F12=Annuler', keyHold: 'F6=Attente', keyPost: 'F10=Valider',
      glassCols: ['Article', 'Qté', 'Prix unit.'],
      glassMenu: ['1. Saisir des commandes', '2. Modifier une commande', '3. Enregistrer une réception', '4. Consulter un fournisseur', '5. Imprimer les états'],
      msgPosted: (no) => `Commande ${no} validée.`, msgHeld: (no) => `Commande ${no} mise en attente.`, msgVat: 'Fournisseur 20981 sans numéro de TVA.',
      suppliers: [['20417', 'Brindel Bois', 'FR 41214778130'], ['20552', 'Granulats Asbel', 'FR 77318204577'], ['20063', 'Plomberie Pell & Roux', 'FR 13109552013'],
        ['20730', 'Ardoises de Cotval', 'FR 62447098162'], ['20981', 'Visserie Ketrin', '']],
      items: [['BOI-4410', 'Bastaing épicéa 50 x 150', 4.85], ['FIX-0912', 'Tirefonds 10 x 100', 0.31], ['GRA-2020', 'Sable 0/4, big bag', 46.5],
        ['PLB-1403', 'Tube cuivre 14 mm x 3 m', 13.2], ['ARD-0600', 'Ardoise 500 x 250', 2.74], ['FIX-0450', 'Chevilles, boîte de 100', 3.1], ['BOI-2290', 'Montant 45 x 95 x 2,4 m', 3.95]],
      // in lower case: the name above is the subject (« Vous tapez la commande »), a capital would make it an order
      act: {
        ready: 'est prêt', option: 'choisit l’option 1', typing: '', post: 'valide avec F10',
        error: 'lit l’erreur', unsure: 'hésite', hold: 'met en attente avec F6', write: 'écrit à Marie', done: 'a fini pour ce matin',
        nth: (n) => `${n} sur 38`,
      },
      listId: 'CF120L', listTitle: 'Liste des commandes fournisseurs', listSum: `38 commandes${NB}: 37 validées, 1 en attente.`, listCols: ['Commande', 'Fournisseur', 'Total', 'État'], listPosted: 'Validée', listHeld: 'En attente',
      listKeys: ' F3=Sortir   F5=Réafficher   F12=Annuler',
      phone: {
        menuKeys: ' F3=Sortir   F4=Invite   F9=Rappel', poLines: 'Lig.  Article         Qté     Prix unit.',
        poFields: ['N° de commande . . .', 'Fournisseur  . . . .', 'N° TVA fournisseur :', 'Date de livraison  .', 'Dépôt  . . . . . . .'],
        poKeys: ' F3=Sortir  F4=Invite  F6=Attente  F10=Valider', listTitle: 'Liste des commandes',
      },
      screen: 'L’ÉCRAN',
      sur: {
        scene: `Scène 1. Service${NB}achats, 6${NB}h.`, menu: `(au menu, tape${NB}1 puis${NB}Entrée)`,
        order: `(dans N°${NB}de commande) 4471-0201.`, supplier: '(Tab, Fournisseur) 20417.', date: '(Tab, Date de livraison) 05/11/26.', lines: `(une ligne par article puis${NB}F10)`,
        sameWay: '(tape la commande comme vous)',
        posted: 'Commande 4471-0201 validée.', again: `UNDERSTUDY refait la scène pour chaque commande à${NB}saisir.`,
        vat: 'Fournisseur 20981 sans numéro de TVA.', stops: `UNDERSTUDY s’arrête et met la commande en attente avec${NB}F6.`,
        last: 'UNDERSTUDY reprend avec les sept dernières commandes.', marie: `(à 8${NB}h${NB}40, sur un mot collé à${NB}l’écran)`,
        toMarie: `(tape une question pour${NB}Marie)`, end: `37 commandes validées et 1 en${NB}attente.`,
      },
      note: {
        first: 'Understudy commence par la commande 4471-0201.',
        again: `Il fait de même pour chaque commande à${NB}saisir.`,
        stop: 'Il s’arrête sur la commande 4471-0231 parce que le fournisseur n’a pas de numéro de TVA.',
        asked: `Il écrit à${NB}Marie à 6${NB}h${NB}14.`,
        final: `Understudy a saisi 37 commandes et mis la 4471-0231 en attente parce que le fournisseur 20981 n’a pas de numéro de TVA. Marie a reçu sa question à 6${NB}h${NB}14.`,
        answer: ` Elle a répondu à 8${NB}h${NB}40 sur un mot collé à l’écran${NB}: «${NB}Attends, je les appelle.${NB}»`,
      },
      key: { go: ['Lecture', 'Lecture de la représentation'], resume: ['Lecture', `Lecture${NB}: reprendre la représentation`], pause: ['Pause', `Pause${NB}: suspendre la représentation`], again: ['Revoir', 'Revoir la représentation'] },
      lesson: { go: ['Lecture', 'Lecture de la démonstration'], resume: ['Lecture', `Lecture${NB}: reprendre la démonstration`], pause: ['Pause', `Pause${NB}: suspendre la démonstration`], again: ['Revoir', 'Revoir la démonstration'] },
      write: [[0.55, 1.2], [1.34, 1.78], [1.9, 2.48], [2.62, 2.85]],
      reply: { bad: `Indiquez une adresse ${MAIL}${NB}valide.`, ok: `Merci. Ce produit est fictif et rien${NB}n’a${NB}été${NB}envoyé.` },
      stub: (d) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    },
  }[document.documentElement.lang === 'fr' ? 'fr' : 'en'];

  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const TWIN = document.documentElement.classList.contains('is-twin');   // come from the other language: the entrances are over
  // transitions wait for the first painted frame, so nothing fades in from an unstyled state
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('preload')));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const dprOf = () => Math.min(2, window.devicePixelRatio || 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mj = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10)); // minimum jerk
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function watch(el, cb, threshold = 0) {
    if (!el) return;
    const io = new IntersectionObserver((es) => { for (const e of es) cb(e.isIntersecting, e); }, { threshold });
    io.observe(el);
  }

  /* ---------- one frame loop, idle when nothing visible plays: the hands move on every frame of the display ---------- */
  const jobs = [];
  let raf = 0, last = 0;
  function loop(now) {
    raf = 0;
    if (document.hidden) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    let any = false;
    for (const j of jobs) if (j.active()) { j.frame(dt, now); any = true; }
    if (any) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  /* ---------- masthead: tightens into a running head; it stays paper, the stage below is framed in paper ---------- */
  const mast = $('[data-mast]');
  // the stage's scroll margin centres it in the window under the tightened masthead when "Watch a morning" or the key
  // brings it in
  const perfBox = $('.perf');
  const actBox = $('.act--2');
  function centreStage() {
    if (!perfBox) return;
    // the masthead's bottom once the page has scrolled: it tightens by 14 px where scroll timelines run (desktop, motion
    // allowed); it keeps its height under reduced motion, in browsers without them, and on phones
    const tight = innerWidth > 900 && !RM.matches && CSS.supports('animation-timeline: scroll()');
    const head = (mast ? mast.offsetHeight : 72) - (tight ? 14 : 0), h = perfBox.offsetHeight;
    // the scroll margin adds to the root's scroll padding: y is where the stage's top lands in the window
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    // the whole house in the window: the foot of the act stands at the window's bottom, less the frame's margin
    const foot = actBox ? actBox.getBoundingClientRect().bottom - perfBox.getBoundingClientRect().top : h;
    let y = Math.max(head + 6, Math.round(innerHeight - foot - (parseFloat(getComputedStyle(actBox).marginLeft) || 0)));
    // the masthead's edge never slices a title or a line of the act above the stage: it falls in the blank just before
    // or just after it, whichever moves the stage less while the stage stays whole in the window
    // (the line boxes themselves, read from a range: a title set at .95 line height overflows its element's box)
    const top = perfBox.getBoundingClientRect().top, rg = document.createRange(), lines = [];
    for (const el of $$('.act--2 .act-no, .act--2 .act-name, .act--2 .act-lead')) {
      rg.selectNodeContents(el);
      for (const r of rg.getClientRects()) if (r.height > 1) lines.push([r.top - top, r.bottom - top]);
    }
    for (let pass = 0; pass < 3; pass++) {
      for (const [a, b] of lines) {
        if (y + a >= head || y + b <= head) continue;
        const show = Math.ceil(head - a + 2), hide = Math.floor(head - b - 2);
        y = show + h <= innerHeight && show - y < y - hide ? show : hide;
      }
    }
    perfBox.style.scrollMarginTop = Math.max(0, y - pad) + 'px';
  }
  addEventListener('resize', centreStage);
  if (perfBox) new ResizeObserver(centreStage).observe(perfBox);

  /* ---------- the programme (menu on phones) ---------- */
  const prog = $('[data-prog]');
  if (prog && prog.showModal) {
    const opener = $('[data-prog-open]');
    const rows = $$('.prog-list a', prog);
    opener.addEventListener('click', () => {
      // the act in view is the selected row, the way an old list shows where you are
      let cur = null;
      for (const a of rows) { const s = $(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < innerHeight * 0.5) cur = a; }
      for (const a of rows) a.removeAttribute('aria-current');
      if (cur) cur.setAttribute('aria-current', 'location');
      prog.showModal();
    });
    $('[data-prog-close]', prog).addEventListener('click', () => prog.close());
    // a row chosen in the programme hands the keyboard focus to its act, so the next Tab goes on from there
    let goTo = null;
    // the dimmed page around the window closes it, as a tap outside a menu does
    prog.addEventListener('click', (e) => { if (e.target === prog) prog.close(); });
    for (const a of $$('a', prog)) a.addEventListener('click', () => { goTo = $(a.getAttribute('href')); prog.close(); });
    // turned sideways, a large phone has the masthead's own links: the programme leaves with its button
    matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches && prog.open) prog.close(); });
    prog.addEventListener('close', () => {
      if (goTo) { if (!goTo.matches('a, button, input')) goTo.setAttribute('tabindex', '-1'); goTo.focus({ preventScroll: true }); goTo = null; }
      else opener.focus({ preventScroll: true });
      prog.dispatchEvent(new Event('us-closed'));
    });
  }

  /* ---------- the box office's photo: fetched with the page (low priority, after the cover's), then decoded ahead, so it
     is on screen the moment a link or the scroll brings the box office in ---------- */
  const stillImg = $('.still img');
  if (stillImg && stillImg.decode) {
    const decode = () => stillImg.decode().catch(() => {});
    if (stillImg.complete) decode(); else stillImg.addEventListener('load', decode, { once: true });
  }

  // the ticket's perforation is a mask of radial gradients: the GPU builds its program for them at the first one drawn, 80 to
  // 140 ms. One is drawn here, on a canvas nobody sees, while the page loads: the ticket then arrives without a stall
  {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), q = g && g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (q) { q.addColorStop(0, 'rgba(242,235,221,1)'); q.addColorStop(0.4, 'rgba(242,235,221,.45)'); q.addColorStop(1, 'rgba(242,235,221,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  }

  /* ---------- 1. cover: the screen in the photo types four rows, then the cursor holds ---------- */
  const crt = $('[data-crt]');
  const crtS = { rows: [], row: 0, chr: 0, acc: 0, idle: 0.5, done: false, r: rng(5), visible: false, ready: false };
  {
    const R = crtS.r;
    for (let i = 0; i < 4; i++) {
      const words = []; let x = Math.floor(R() * 2) * 2, len = 0;
      const n = 3 + Math.floor(R() * 4);
      for (let w = 0; w < n && x < 62; w++) { const l = 2 + Math.floor(R() * 7); words.push([x, l]); x += l + 1 + Math.floor(R() * 2); len = x; }
      crtS.rows.push({ words, len });
    }
  }
  function crtDraw(dt) {
    if (!crt) return;
    const S = crtS, dpr = dprOf();
    const w = crt.clientWidth, h = crt.clientHeight;
    if (!w || !h) return;
    if (crt.width !== Math.round(w * dpr)) {
      crt.width = Math.round(w * dpr); crt.height = Math.round(h * dpr);
      // the photo's softness scales with the screen: a fixed blur would melt the lines of a small screen into one grey
      crt.style.filter = `blur(${Math.max(0.3, h * 0.0044).toFixed(2)}px)`;
    }
    if (!S.done) {
      if (S.idle > 0) S.idle -= dt;
      else {
        S.acc += dt * 48;          // four rows in under five seconds (WCAG 2.2.2): nothing moves on its own longer
        while (S.acc >= 1) {
          S.acc -= 1; S.chr++;
          if (S.chr > S.rows[S.row].len) {
            if (S.row === S.rows.length - 1) { S.done = true; S.chr = S.rows[S.row].len; break; }
            S.row++; S.chr = 0; S.idle = 0.18 + S.r() * 0.18; break;
          }
        }
      }
    }
    const ctx = crt.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // the rows continue the photo's own text, in its own ink and at its own strength: on the overexposed glass its lines
    // are a lighter core with a slightly darker band between them (a luminance swing of about -2.5 to +2 %), so each
    // typed word is a light smear and its line leaves a faint band of the glass's own cyan under it; same left edge
    // (3.7 % of the glass box), line pitch (2.95 %), first line right after the photo's last (img/cover-2400.webp)
    const cw = w * 0.9 / 80, left = w * 0.037, pitch = h * 0.0295, top = h * 0.443, gh = Math.max(0.9, pitch * 0.46);
    const smear = (x, y, ww, hh) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, ww, hh, hh / 2); else ctx.rect(x, y, ww, hh); ctx.fill(); };
    ctx.fillStyle = 'rgba(196, 222, 223, .2)';
    for (let i = 0; i <= S.row; i++) {
      const row = S.rows[i], lim = i < S.row ? row.len : Math.min(S.chr, row.len), x0 = row.words[0][0];
      if (lim > x0) smear(left + x0 * cw, top + (i + 0.5) * pitch - pitch * 0.22, (lim - x0) * cw, pitch * 0.44);
    }
    ctx.fillStyle = 'rgba(255, 255, 255, .95)';
    for (let i = 0; i <= S.row; i++) {
      const row = S.rows[i], lim = i < S.row ? Infinity : S.chr, y = top + i * pitch - gh / 2;
      for (const [x, l] of row.words) {
        const vis = Math.min(l, lim - x);
        if (vis > 0) smear(left + x * cw, y, vis * cw - cw * 0.2, gh);
      }
    }
    // a steady block at the typing head, the brightest thing on the glass, with the line's band under it: no blinking,
    // so nothing keeps moving once the rows are typed
    const hx = left + (S.chr + 1) * cw, hy = top + S.row * pitch;
    ctx.fillStyle = 'rgba(196, 222, 223, .34)'; ctx.fillRect(hx - cw * 0.25, hy + pitch * 0.28, cw * 1.4, pitch * 0.44);
    ctx.fillStyle = '#fff'; ctx.fillRect(hx, hy - gh * 0.8, cw * 0.9, gh * 1.6);
  }
  if (crt) {
    const img = $('.ph > img');
    const go = () => { crtS.ready = true; if (RM.matches) { crtS.row = crtS.rows.length - 1; crtS.chr = crtS.rows[crtS.row].len; crtS.done = true; crtDraw(0); } else wake(); };
    // opened in the portfolio, the screen waits for the portfolio's curtain to leave, so the visitor sees it start
    // typing: the page asks its parent; told to hold, it waits for the cue (4 s at most); with no answer within 150 ms
    // (alone, or in any other frame) it starts as before
    const cue = new Promise((done) => {
      if (window.parent === window) { done(); return; }
      let held = false;
      const end = () => { removeEventListener('message', on); done(); };
      const on = (e) => {
        const k = e.source === parent && e.data && e.data.type;
        if (k === 'portfolio:hold' && !held) { held = true; setTimeout(end, 4000); } else if (k === 'portfolio:reveal') end();
      };
      addEventListener('message', on);
      try { parent.postMessage({ type: 'landing:hello' }, '*'); } catch (e) { end(); }
      setTimeout(() => { if (!held) end(); }, 150);
    });
    // the photo is a long exposure: the page opens on the empty room, then the clerk comes up on the picture, once. The
    // head decides (html.room) if the empty chair is there from the first paint, never as a correction of a picture
    // already seen; behind the portfolio's curtain, it may still arrive later
    const chair = $('[data-chair]'), root = document.documentElement;
    let open = false;
    if (chair && window.parent !== window && !RM.matches && !TWIN) {
      const room = () => { if (!open && scrollY < 40) root.classList.add('room'); };
      if (chair.complete) room(); else chair.addEventListener('load', room, { once: true });
    }
    cue.then(() => { const look = () => { if (root.classList.contains('fonts-wait')) { requestAnimationFrame(look); return; } open = true; setTimeout(() => root.classList.remove('room'), 300); }; look(); });
    const start = () => cue.then(go);
    if (img && !img.complete) { img.addEventListener('load', start, { once: true }); img.addEventListener('error', start, { once: true }); } else start();
    watch($('.cover'), (v) => { crtS.visible = v; if (v) wake(); });
    jobs.push({ active: () => crtS.ready && crtS.visible && !crtS.done && !RM.matches, frame: (dt) => crtDraw(dt) });
    new ResizeObserver(() => { if (crtS.ready) crtDraw(0); }).observe(crt);
  }

  /* ---------- the hand: one way of moving for both acts ----------
     A gesture is a sum of overlapping strokes, the way a real arm works: each stroke rises fast and dies slowly (its
     speed peaks before the middle), bends a little round the wrist, lands short, and a second, smaller stroke corrects it
     before the first has quite stopped. A new gesture can leave before the last one ends: the path rounds the corner. */
  const swing = (u) => mj(Math.pow(clamp(u, 0, 1), 0.82));
  function makePath(x0, y0, { unit = 1, ky = 1, seed = 11 } = {}) {   // unit: pixels per step of x; ky: height of a step of y in steps of x
    const S = [], R = rng(seed), P = { x: x0, y: y0, end: 0 };
    let sealed = null;
    P.stroke = (t, d, x, y, bx = 0, by = 0) => {
      S.push({ t, e: t + d, d, dx: x - P.x, dy: y - P.y, bx, by });
      P.x = x; P.y = y; P.end = Math.max(P.end, t + d); sealed = null;
    };
    // returns the moment the hand is there. o: d (seconds), pace, miss (share of the way left to the second stroke), bend
    P.reach = (t, x, y, o = {}) => {
      const dx = x - P.x, dy = (y - P.y) * ky, D = Math.hypot(dx, dy) * unit;
      if (D < 0.5) return t;
      const d = o.d ?? clamp(0.13 + 0.082 * Math.log2(D / 12 + 1), 0.14, 0.78) * (o.pace ?? 1);
      const miss = o.miss ?? (D > 70 ? (0.03 + R() * 0.045) * (R() < 0.75 ? 1 : -1) : 0);
      // a right hand: it swings above a sideways move, and to the right of a downward one
      const b = (o.bend ?? -(dx + dy > 0 ? 1 : -1) * (0.035 + R() * 0.05)) / 1, lat = miss ? (R() - 0.5) * 0.035 : 0;
      const k = 1 - miss, tx = P.x + dx * k - dy * lat, ty = P.y + (dy * k + dx * lat) / ky;
      P.stroke(t, d, miss ? tx : x, miss ? ty : y, -dy * b, dx * b / ky);
      if (!miss) return t + d;
      const t2 = t + d * 0.7, d2 = 0.17 + R() * 0.06;
      P.stroke(t2, d2, x, y);
      return Math.max(t + d * 0.94, t2 + d2 * 0.86);
    };
    // strokes all over before a moment are one constant: only the few still moving are added up
    const seal = () => { let cx = x0, cy = y0, e = 0; sealed = S.map((s) => { cx += s.dx; cy += s.dy; e = Math.max(e, s.e); return { cx, cy, e }; }); };
    P.at = (t, out = {}) => {
      if (!sealed) seal();
      let lo = 0, hi = S.length;                       // hi: strokes that have started
      while (lo < hi) { const m = (lo + hi) >> 1; if (S[m].t <= t) lo = m + 1; else hi = m; }
      let i = hi - 1;
      while (i >= 0 && sealed[i].e > t) i--;
      let x = i >= 0 ? sealed[i].cx : x0, y = i >= 0 ? sealed[i].cy : y0;
      for (let j = i + 1; j < hi; j++) {
        const s = S[j], u = swing((t - s.t) / s.d), h = 4 * u * (1 - u);
        x += s.dx * u + s.bx * h; y += s.dy * u + s.by * h;
      }
      out.x = x; out.y = y;
      return out;
    };
    P.random = R;
    return P;
  }
  // the arrow and its tag stay sharp: on whole device pixels at rest, free between them while they move fast
  const settle = (v, origin, speed, dpr) => {
    const w = 1 - clamp((speed - 24) / 130, 0, 1);
    return w > 0 ? v + (Math.round((v + origin) * dpr) / dpr - origin - v) * w : v;
  };
  // the sides a tag can take beside its arrow, as fractions: x 0 right, 1 left; y 0 below, 1 above, .5 level with it
  const SIDE = { br: [0, 0], bl: [1, 0], tr: [0, 1], tl: [1, 1] };
  const sideX = (fx, w, k = 1) => 13 * k + (-3 - w - 13 * k) * fx, sideY = (fy, h, k = 1) => 20 * k + (-7 - h - 20 * k) * fy;
  // the last entry of a list sorted by time
  const lastAt = (list, t) => { let k = 0; for (let i = 1; i < list.length; i++) { if (list[i].t <= t) k = i; else break; } return k; };

  /* ---------- typed ink: words struck letter by letter without touching the text (CSS custom highlights) ----------
     The part not struck yet is there, readable, in the pale ink of a worn ribbon. Where highlights do not exist, the text
     simply stands in full ink. */
  const INK = 'highlights' in (window.CSS || {}) && typeof Highlight === 'function' && !matchMedia('(forced-colors: active)').matches;   // forced colours paint any highlight as a selection
  function inkOn(root, name) {
    const nodes = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n = 0;
    while (w.nextNode()) { const l = w.currentNode.data.length; nodes.push({ node: w.currentNode, a: n, b: n + l }); n += l; }
    const range = document.createRange();
    let shown = -1;
    const at = (i) => { for (const q of nodes) if (i < q.b) return [q.node, i - q.a]; const q = nodes[nodes.length - 1]; return [q.node, q.b - q.a]; };
    if (INK) { range.setStart(...at(0)); range.setEnd(...at(n)); }
    return {
      total: n, nodes, at,
      offsetOf(el) { const f = nodes.find((q) => el.contains(q.node)); return f ? f.a : 0; },
      endOf(el) { let e = 0; for (const q of nodes) if (el.contains(q.node)) e = q.b; return e; },
      // everything from character i on is still pale
      set(i) {
        if (!INK || i === shown) return;
        shown = i;
        if (i >= n) { CSS.highlights.delete(name); return; }
        range.setStart(...at(i));
        CSS.highlights.set(name, new Highlight(range));
      },
    };
  }

  /* ---------- the insert slip: the name of the understudy is typed once the clerk has left the photo ---------- */
  const nameEl = $('[data-name]');
  if (nameEl && INK && !RM.matches && !TWIN) {
    const ink = inkOn(nameEl, 'us-name');
    let nt = -1;
    ink.set(0);
    jobs.push({ active: () => nt >= 0 && nt < 9, frame: (dt) => { nt += dt; ink.set(clamp(Math.floor((nt - 0.25) / 0.062), 0, ink.total)); if (nt > 0.25 + 0.062 * ink.total) nt = 9; } });
    // (a slip already passed, on a fast jump, is typed at once)
    const io = new IntersectionObserver((es) => { for (const e of es) {
      if (nt < 0 && e.isIntersecting) { nt = 0; wake(); io.disconnect(); } else if (nt < 0 && e.boundingClientRect.bottom < 0) { nt = 9; ink.set(ink.total); io.disconnect(); }
    } }, { rootMargin: '0px 0px -22% 0px' });
    io.observe(nameEl);
  }

  /* ---------- the green screen's ink, shared by the close-up of Act I and the stage of Act II ---------- */
  const COL = { bg: '#03110A', n: '#36DC6D', b: '#A2FFC1', rev: '#2FC761' };
  // the phosphor's halo: a blurred copy where the canvas can blur, otherwise a smaller copy scaled back up
  const BLOOM = 'filter' in CanvasRenderingContext2D.prototype;
  // a grid of characters; at: 1 bright, 2 reverse field
  function screenText(cv, { ch, at, cols, rows, c0, rh0, dpr }) {
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.font = `${(c0 * 2.5).toFixed(2)}px VT323, monospace`;
    g.textBaseline = 'alphabetic';
    const base = (rh0 + c0 * 1.4) / 2;
    for (let r = 0; r < rows; r++) {
      let s0 = 0;
      while (s0 < cols) {
        const a = at[r * cols + s0]; let e = s0 + 1;
        while (e < cols && at[r * cols + e] === a) e++;
        const x = s0 * c0, y = r * rh0;
        if (a & 2) { g.fillStyle = a & 1 ? COL.b : COL.rev; g.fillRect(x, y + 1, (e - s0) * c0, rh0 - 2); g.fillStyle = COL.bg; }
        else g.fillStyle = a & 1 ? COL.b : COL.n;
        for (let i = s0; i < e; i++) { const k = ch[r * cols + i]; if (k !== ' ') g.fillText(k, i * c0, y + base); }
        s0 = e;
      }
    }
  }
  function screenGlow(cv, bl, sm, dpr) {
    const b = bl.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, bl.width, bl.height);
    if (BLOOM) {
      b.filter = `blur(${(1.6 * dpr / 2).toFixed(2)}px)`;
      b.drawImage(cv, 0, 0, bl.width, bl.height);
      b.filter = 'none';
    } else {
      // no canvas filter (Safari): a copy at a quarter of the size, scaled back up with smoothing, spreads the light
      sm.width = Math.max(1, Math.round(bl.width / 2)); sm.height = Math.max(1, Math.round(bl.height / 2));
      const q = sm.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high';
      q.clearRect(0, 0, sm.width, sm.height); q.drawImage(cv, 0, 0, sm.width, sm.height);
      b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high';
      b.drawImage(sm, 0, 0, bl.width, bl.height);
    }
  }

  /* ---------- 2. Act I: you show it once. Your hand does the task on the glass, a close-up of the green screen; each
     gesture is typed on the script at the same instant, letter for letter. The film never waits: eight seconds of glass,
     then the hand crosses to the sheet and ticks the lines that are in the window ---------- */
  // the ticks are drawn on a narrow canvas in the sheet's left margin, under the tip of the hand; the graphite grain is a
  // noise tile made once
  const lesson = $('[data-lesson]'), page = $('[data-page]'), pencil = $('[data-pencil]'), you = $('[data-you]'), glass = $('[data-glass]');
  if (lesson && page && pencil && glass) {
    const typo = $('.typo', page), youTag = $('.tag', you), youArrow = $('.arrow', you);
    const lines = $$('.typo > p', page), marked = lines.filter((l) => l.hasAttribute('data-tick'));
    const ink = inkOn(typo, 'us-blank');
    let ticks = [], beats = [], ops = [], inks = [], taps = [], pans = [], path = null, T1 = 0, tOut = 0, tKeys = 0, t = -1, done = false, drawn = [], grain = null;
    let lim = { r: 0, b: 0, key: 0, y0: 0, y1: 1 }, held = false, posed = false;
    let tickW = 0, tickH = 0, dpr = 1, ox = 0, oy = 0, px0 = 0, py0 = 0, tagW = 52, tagH = 32, hk = 1, compact = false, inView = false, glassY = 0, rush = 0, wait = 0;
    const seen = new Set(), gone = new Set();

    /* the glass, cut out of the screen of Act II. Beside the sheet it holds the whole order, 45 columns by 13 rows; over the
       sheet (one column) it is 37 columns wide and 7 rows high, and the close-up moves down with the hand to the lines */
    const PADX = 1.15, PADY = 0.5, PITCH = 2.15, STACK = matchMedia('(max-width: 900px)'), SMALL = matchMedia('(max-width: 640px)');
    // not innerWidth: Android still gives the old width for two frames after a turn
    const upTo = (w) => matchMedia(`(max-width: ${w}px)`).matches;
    const CUTS = {
      whole: { cols: 45, rows: 13, seen: 13, opts: 5, menu: 3, cmd: [10, 6, 37], po: [2, 22, 10], sup: [3, 22, 5], date: [4, 22, 8], item: [7, 1, 10], qty: [7, 20, 5], price: [7, 34, 10], total: 9, keys: 11, msg: 12, wait: [36, 7.4], off: 40, hold: [11.3, 7.9], rest: [36, 0.4] },
      close: { cols: 37, rows: 15, seen: 7, opts: 2, menu: 2, cmd: [5, 6, 18], po: [2, 22, 10], sup: [3, 22, 5], date: [4, 22, 8], item: [9, 1, 10], qty: [9, 15, 5], price: [9, 26, 10], total: 11, keys: 13, msg: 14, wait: [30, 0.7], off: 17, hold: [2, 10.63], rest: [2, 11.1] },
    };
    let F = CUTS.whole, GC = F.cols, GR = F.rows, SEEN = F.seen;
    const first = { no: '4471-0201', sup: TXT.suppliers[0], date: TXT.date(5), lines: [[TXT.items[0], 120], [TXT.items[1], 400]] };
    let gch = [], gat = null, gcur = null, gdirty = true, gsweep = -9, gkey = '', gc0 = 16, grh = 35, gW = 0, gH = 0, gtop = 0, fontIn = false;
    const gtx = document.createElement('canvas'), gbl = document.createElement('canvas'), gsm = document.createElement('canvas'), gpv = document.createElement('canvas');
    const gput = (r, c, s, a = 0) => { for (let i = 0; i < s.length && c + i < GC; i++) { gch[r * GC + c + i] = s[i]; gat[r * GC + c + i] = a; } gdirty = true; };
    const gfield = (f, s = '', dr = 0) => gput(f[0] + dr, f[1], s.padEnd(f[2]), 2);
    const gclear = () => { gch = new Array(GC * GR).fill(' '); gat = new Uint8Array(GC * GR); gdirty = true; };
    const F6 = TXT.keyHold, F10 = TXT.keyPost, KEYC = [1, F6.length + 4];
    function gmenu() {
      gclear();
      gput(0, 1, TXT.menuTitle, 1);
      TXT.glassMenu.slice(0, F.opts).forEach((s, i) => gput(F.menu + i, 1, s, 0));
      gput(F.cmd[0], 1, '===>', 1); gfield(F.cmd); gcur = [F.cmd[0], F.cmd[1]];
    }
    const right = (f) => f[1] + f[2];   // the column after a field: figures and their headings end there
    function gorder() {
      gclear();
      gput(0, 1, TXT.poTitle, 1);
      const L = TXT.phone.poFields;
      [[F.po, L[0]], [F.sup, L[1]], [F.date, L[3]]].forEach(([f, s]) => { gput(f[0], 1, s, 0); gfield(f); });
      const [a, b, c] = TXT.glassCols, h = F.item[0] - 1;
      gput(h, 1, a, 1); gput(h, right(F.qty) - b.length, b, 1); gput(h, right(F.price) - c.length, c, 1);
      for (let i = 0; i < 2; i++) for (const f of [F.item, F.qty, F.price]) gfield(f, '', i);
      gput(F.total, F.price[1] - 1 - TXT.poTotal.length, TXT.poTotal, 0);
      gput(F.keys, KEYC[0], F6, 0); gput(F.keys, KEYC[1], F10, 0);
      gcur = [F.po[0], F.po[1]];
    }
    function glassSize() {
      F = STACK.matches ? CUTS.close : CUTS.whole; GC = F.cols; GR = F.rows; SEEN = F.seen;
      if (STACK.matches) { glass.style.cssText = ''; gW = glass.clientWidth; gc0 = gW / (GC + 2 * PADX); grh = gc0 * PITCH; gH = grh * (SEEN + 2 * PADY); gtop = PADY * grh; }
      else {
        // the letters are as large as the room left of the sheet and the height of the plate allow
        const tb = glass.parentElement.getBoundingClientRect(), room = page.getBoundingClientRect().left - tb.left - 14;
        gc0 = Math.min(room / (GC + 2 * PADX), tb.height / ((SEEN + 2 * PADY) * PITCH)); grh = gc0 * PITCH;
        gW = Math.floor(room); gH = Math.floor(tb.height); gtop = Math.min((gH - SEEN * grh) / 2, 40);
        glass.style.width = gW + 'px'; glass.style.height = gH + 'px';
      }
      if (gW <= 0) return;
      glass.width = Math.round(gW * dpr); glass.height = Math.round(gH * dpr);
      for (const k of [gtx, gpv]) { k.width = Math.round(GC * gc0 * dpr); k.height = Math.round(GR * grh * dpr); }
      gbl.width = Math.round(gtx.width / 2); gbl.height = Math.round(gtx.height / 2);
      gdirty = true; gkey = '';
    }
    const camAt = (tt) => { let c = 0; for (const p of pans) c += p.d * mj((tt - p.t) / p.dur); return c; };
    function drawGlass(tt) {
      if (!fontIn || !gW) return;
      const cam = camAt(tt), sweep = clamp((tt - gsweep) / 0.16, 0, 1);
      const key = cam.toFixed(3) + ',' + Math.ceil(sweep * SEEN) + (gcur ? ',' + gcur : '');
      if (!gdirty && key === gkey) return;
      if (gdirty) { screenText(gtx, { ch: gch, at: gat, cols: GC, rows: GR, c0: gc0, rh0: grh, dpr }); screenGlow(gtx, gbl, gsm, dpr * gc0 / 12); gdirty = false; }
      gkey = key;
      const g = glass.getContext('2d'), w = GC * gc0, h = GR * grh;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = COL.bg; g.fillRect(0, 0, gW, gH);
      // the camera stops on whole pixels, so the letters are sharp at rest
      g.translate(PADX * gc0, Math.round((gtop - cam * grh) * dpr) / dpr);
      const yc = Math.ceil(sweep * SEEN) * grh;
      if (sweep < 1) { g.save(); g.beginPath(); g.rect(-w, yc, 3 * w, h); g.clip(); g.drawImage(gpv, 0, 0, w, h); g.restore(); g.save(); g.beginPath(); g.rect(-w, -h, 3 * w, h + yc); g.clip(); }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = BLOOM ? 0.42 : 0.34; g.drawImage(gbl, 0, 0, w, h);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(gtx, 0, 0, w, h);
      if (gcur && sweep >= 1) { g.fillStyle = COL.b; g.fillRect(gcur[1] * gc0, gcur[0] * grh + 1, gc0, grh - 2); }
      if (sweep < 1) g.restore();
    }

    function makeGrain() {
      const g = document.createElement('canvas'); g.width = g.height = 96;
      const x = g.getContext('2d'), d = x.createImageData(96, 96), R = rng(31);
      for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = Math.round(Math.pow(R(), 2.2) * 150); }
      x.putImageData(d, 0, 0);
      return g;
    }
    // a tick: two quadratic curves, down then up; the same points guide the pencil and the hand
    const quad = (p, u) => [(1 - u) * (1 - u) * p[0] + 2 * u * (1 - u) * p[2] + u * u * p[4], (1 - u) * (1 - u) * p[1] + 2 * u * (1 - u) * p[3] + u * u * p[5]];
    function build() {
      const pr = page.getBoundingClientRect(), lr = lesson.getBoundingClientRect(), gr = glass.getBoundingClientRect(), cs = getComputedStyle(page), R = rng(9);
      const left = parseFloat(cs.paddingLeft), lh = parseFloat(cs.lineHeight) || 27;
      compact = STACK.matches; hk = compact ? 1 : clamp(gc0 / 14, 1, 1.7); you.style.setProperty('--k', hk.toFixed(2)); tagW = youTag.offsetWidth; tagH = youTag.offsetHeight;
      tickW = Math.ceil(left); tickH = Math.ceil(pr.height); ox = lr.left + scrollX; oy = lr.top + scrollY; px0 = pr.left - lr.left; py0 = pr.top - lr.top; glassY = gr.top + scrollY + gr.height * 0.6;
      pencil.style.width = tickW + 'px'; pencil.style.height = tickH + 'px';
      pencil.width = Math.round(tickW * dpr); pencil.height = Math.round(tickH * dpr);
      const fs = parseFloat(cs.fontSize) || 18, k0 = clamp(fs / 15, 1, 1.6), blank = compact && SMALL.matches ? 19.5 : fs * 2.55;   // the middle of the blanks
      const tops = marked.map((el) => el.getBoundingClientRect().top - pr.top);
      ticks = marked.map((el, i) => {
        // neighbouring lines keep air between their ticks
        const gap = Math.min(i ? tops[i] - tops[i - 1] : 99, i < tops.length - 1 ? tops[i + 1] - tops[i] : 99);
        const k = k0 * (1 + R() * 0.22) * clamp(gap / 30, 0.82, 1), a = (R() - 0.5) * 0.26, j = () => (R() - 0.5) * 1.6;
        const x = blank - 5 * k0 + (R() - 0.5) * 5 * k0, y = tops[i] + lh * 0.52 + (R() - 0.5) * 1.2, co = Math.cos(a) * k, si = Math.sin(a) * k;
        const P = [[-3 - R() * 2.2, -2 - R() * 2 + j()], [1.6 + j() * 0.3, 2.6 + j() * 0.3], [3.2 + j() * 0.4, 5.4], [6.5 + j(), -2.4 + j()], [12 + R() * 5 + j(), -7 - R() * 3 + j()]]
          .map(([u, v]) => [x + u * co - v * si, y + u * si + v * co]);
        // the box it fills, on whole pixels of the canvas
        const px = P.map((p) => p[0] * dpr), py = P.map((p) => p[1] * dpr), x0 = Math.floor(Math.min(...px) - 3 * dpr), y0 = Math.floor(Math.min(...py) - 3 * dpr);
        const box = [x0, y0, Math.ceil(Math.max(...px) + 3 * dpr) - x0, Math.ceil(Math.max(...py) + 3 * dpr) - y0];
        return { down: [...P[0], ...P[1], ...P[2]], up: [...P[2], ...P[3], ...P[4]], w: (1.6 + R() * 0.7) * Math.sqrt(k0), box };
      });

      /* the score. The sheet opens on its heading; your hand waits on the glass, in a part of it that stays blank */
      const gx0 = gr.left - lr.left + PADX * gc0, gy0 = gr.top - lr.top + gtop;
      path = makePath(gx0 + F.wait[0] * gc0, gy0 + F.wait[1] * grh, { seed: 23 });
      ops = []; inks = []; taps = []; pans = []; beats = [];
      let cam = 0;
      const X = (c) => gx0 + c * gc0, Y = (r) => gy0 + (r - cam) * grh;
      const to = (at, c, r, o) => path.reach(at, X(c), Y(r) + grh * 0.12, o);
      const op = (at, fn) => ops.push({ t: at, fn });
      let c = ink.endOf(lines[0]);
      // the line of the script a moment writes: struck in one go, up to a character of the text
      const strike = (at, until, dur) => { inks.push({ a: at, b: at + dur, ca: c, cb: until }); c = until; };
      // a value typed key by key on the glass and, the same instant, on the paper
      function type(at, f, s, gap, el, dr = 0, end = false) {
        const w = end ? s.padStart(f[2]) : s, R0 = R;
        if (el) { const from = ink.offsetOf(el); if (from > c) strike(at - 0.3, from, 0.26); }
        for (let i = 0; i < w.length; i++) {
          if (w[i] === ' ') continue;
          at += gap * (0.72 + R0() * 0.56);
          const k = i, n = el ? c + 1 : 0;
          op(at, () => { gput(f[0] + dr, f[1] + k, w[k], 2); gcur = [f[0] + dr, f[1] + k + 1]; });
          if (el) { inks.push({ a: at, b: at, ca: n, cb: n }); c = n; }
        }
        if (el) { const e = ink.endOf(el.parentElement); inks.push({ a: at + gap, b: at + gap, ca: e, cb: e }); c = e; }
        return at;
      }
      const L = (i) => marked[i];
      op(0, gmenu);
      // 1, then Enter
      let at = to(0.45, 9, F.cmd[0] + 0.86); taps.push(at + 0.04);
      strike(at + 0.1, ink.endOf(L(0)), 0.36);
      op(at + 0.34, () => { gput(F.cmd[0], F.cmd[1], '1', 2); gcur = [F.cmd[0], F.cmd[1] + 1]; });
      at += 0.68;
      op(at, (w) => { gsweep = w; const g = gpv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, gpv.width, gpv.height); g.drawImage(gtx, 0, 0); gorder(); });
      strike(at + 0.16, ink.endOf(L(1)), 0.3);
      // the order, field after field
      const steps = [[2, F.po, first.no, 0.058], [3, F.sup, first.sup[0], 0.075], [4, F.date, first.date, 0.062]];
      at += 0.54;
      for (const [i, f, s, gap] of steps) {
        const there = to(at, f[1] + s.length * 0.4, f[0] + 0.86, { pace: 0.8 });
        const t0 = Math.max(there + 0.04, at + 0.34);
        op(there, () => { gcur = [f[0], f[1]]; });
        at = type(t0, f, s, gap, $('b', L(i)));
        path.stroke(t0 + 0.05, 0.5, X(compact ? F.off : Math.max(F.off, f[1] + s.length + 0.9)), Y(compact ? 4.95 : f[0] + (i === 4 ? 0.15 : 0.9)) + grh * 0.12, 0, 2);   // out of the way of the fields (one column: in the blank under them)
        if (i === 3) op(at + 0.12, () => gput(F.sup[0], F.sup[1] + 6, first.sup[1].length <= GC - F.sup[1] - 6 ? first.sup[1] : first.sup[1].split(' ')[0], 1));
        at += 0.24;
      }
      // the lines of the order: the close-up moves down with the hand
      if (GR > SEEN) { cam = GR - SEEN; pans.push({ t: at, dur: 0.62, d: cam }); }
      const y1 = to(at + 0.05, ...F.hold, { d: 0.6, miss: 0 });
      strike(at + 0.3, ink.endOf(L(5)), 0.4);
      at = y1 + 0.1;
      let sum = 0;
      first.lines.forEach(([it, q], i) => {
        op(at, () => { gcur = [F.item[0] + i, 1]; });
        at = type(at, F.item, it[0], 0.034, null, i);
        at = type(at + 0.05, F.qty, String(q), 0.036, null, i, true);
        at = type(at + 0.05, F.price, TXT.money(it[2]), 0.034, null, i, true);
        sum += q * it[2]; const v = sum;
        op(at + 0.03, () => gput(F.total, F.price[1], TXT.money(v).padStart(10), 1));
        at += 0.12;
      });
      // F10, and the screen's answer
      tKeys = at - 0.5;
      at = to(at - 0.5, KEYC[1] + F10.length * 0.5, F.keys + 0.3); taps.push(at + 0.04);
      op(at + 0.05, () => gput(F.keys, KEYC[1], F10, 2)); op(at + 0.42, () => { gput(F.keys, KEYC[1], F10, 0); gput(F.msg, 1, TXT.msgPosted(first.no), 1); gcur = null; });
      path.stroke(at + 0.14, 0.42, X(F.rest[0]), Y(F.rest[1]), 0, 0);   // off the line where the answer comes
      strike(at + 0.46, ink.endOf(L(6)), 0.34);
      at += 1;
      // what it adds itself: the rule for the others, and for the one it will not dare
      strike(at, ink.endOf(L(7)), 0.5); at += 0.62;
      strike(at, ink.total, 0.5); at += 0.5;

      /* your turn: the hand crosses to the sheet and ticks the lines, one after the other */
      marked.forEach((el, i) => {
        const k = ticks[i], t0 = at, sh = (p) => p.map((v, j) => v + (j % 2 ? py0 : px0)), dn = sh(k.down), up = sh(k.up);
        const a = path.reach(t0, dn[0], dn[1], { pace: i ? 0.5 : 0.95, miss: i ? 0 : undefined }) - 0.02, b = a + 0.085, e = b + 0.12;
        const q = (p) => [p[2] - (p[0] + p[4]) / 2, p[3] - (p[1] + p[5]) / 2];
        path.stroke(a, b - a, dn[4], dn[5], q(dn)[0] / 2, q(dn)[1] / 2);
        path.stroke(b, e - b, up[4], up[5], q(up)[0] / 2, q(up)[1] / 2);
        beats.push({ t0, a, b, e, el, y: oy + dn[1] });
        at = e - 0.03;
      });
      // the task has been shown: the hand leaves the page
      const lastTick = beats[beats.length - 1].e;
      path.stroke(lastTick + 0.3, 0.6, px0 - (compact ? 6 : 70), py0 + ticks[ticks.length - 1].down[1] + 8, 0, 0);
      tOut = lastTick + 0.5; T1 = tOut + 0.24;
      ops.sort((a, b) => a.t - b.t); inks.sort((a, b) => a.a - b.a);
    }
    function measure() { dpr = dprOf(); glassSize(); }
    function drawTicks(tt) {
      const g = pencil.getContext('2d');
      if (!grain) grain = makeGrain();
      // only the ticks that have changed are drawn again, each in its own box
      beats.forEach((b, i) => {
        const key = tt <= b.a ? 0 : tt >= b.e ? -1 : tt;
        if (key === drawn[i]) return;
        drawn[i] = key;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(...ticks[i].box);
        if (!key) return;
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = '#5E5A52'; g.lineCap = 'round'; g.lineJoin = 'round';
        const k = ticks[i], u = swing((tt - b.a) / (b.b - b.a)), v = tt <= b.b ? 0 : swing((tt - b.b) / (b.e - b.b));
        const trace = (dx, dy) => {
          g.beginPath(); g.moveTo(k.down[0] + dx, k.down[1] + dy);
          for (let s = 1; s <= 8; s++) { const q = quad(k.down, u * s / 8); g.lineTo(q[0] + dx, q[1] + dy); }
          if (v > 0) for (let s = 1; s <= 12; s++) { const q = quad(k.up, v * s / 12); g.lineTo(q[0] + dx, q[1] + dy); }
          g.stroke();
        };
        g.globalAlpha = 1; g.lineWidth = k.w; trace(0, 0);
        g.globalAlpha = 0.55; g.lineWidth = k.w * 0.55; trace(0.35, -0.3);   // the lead's two edges
        // graphite: the grain lifts a little of the stroke, the way pencil skips on paper
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(...k.box);
      });
    }
    const p0 = {}, p1 = {};
    let handKey = '';
    function drawYou(tt, quiet) {
      path.at(tt, p0); path.at(tt - 0.012, p1);
      const v = Math.hypot(p0.x - p1.x, p0.y - p1.y) / 0.012;
      const x = settle(p0.x, ox, v, dpr), y = settle(p0.y, oy, v, dpr);
      // on the glass the tag stands to the right of the arrow, off the letters just typed; on the sheet, to its left, off the text
      const over = compact ? mj((tt - beats[0].t0) / 0.4) : mj((p0.x - px0 + 150 * hk) / (110 * hk));
      // phones: the tag fades as the hand leaves, and stays in the glass until it is gone
      const phone = compact && SMALL.matches, stay = phone ? 1 : 1 - over;
      let tx = Math.max(sideX(over, tagW + 3 * (hk - 1)) + 13 * (hk - 1) * (1 - over), 6 - ox - x), ty = compact ? 7 + 13 * over : 20 * hk;
      // the tag stays whole in the glass, and off the key at its foot; held back by an edge, it goes under the arrow
      const edge = lim.r + (lim.key - lim.r) * mj((p0.y - lim.y0) / (lim.y1 - lim.y0)) - 4 - tagW, back = (x + tx - edge) * stay;
      if (back > 0) { tx -= back; ty += (22 * hk - ty) * clamp(back / 12, 0, 1); }
      ty -= Math.max(0, y + ty + tagH + 4 - lim.b) * stay;
      const op = quiet ? 0 : clamp(tt / 0.16, 0, 1) * (1 - clamp((tt - tOut) / 0.24, 0, 1));
      const pressed = taps.some((q) => tt >= q && tt < q + 0.12) || beats.some((b) => tt >= b.a && tt < b.b + 0.02) ? 0.88 : 1;
      const key = x.toFixed(2) + y.toFixed(2) + tx.toFixed(1) + ty.toFixed(1) + over.toFixed(2) + op + pressed;
      if (key === handKey) return;
      handKey = key;
      if (compact) youTag.style.opacity = phone ? 1 - mj((tt - tKeys) / 0.3) : '';   // phones: the arrow goes on alone, off the keys and the lines
      you.style.opacity = op; you.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      youTag.style.transform = `translate(${Math.round(tx)}px, ${Math.round(ty)}px)`; youArrow.style.transform = pressed < 1 ? `scale(${pressed})` : '';
    }
    let opIdx = 0;
    function draw(tt, quiet) {
      while (opIdx < ops.length && ops[opIdx].t <= tt) { ops[opIdx].fn(ops[opIdx].t); opIdx++; }
      let i = 0; while (i < inks.length - 1 && inks[i + 1].a <= tt) i++;
      const s = inks[i];
      ink.set(tt < inks[0].a ? inks[0].ca : tt >= s.b ? s.cb : s.ca + Math.floor((s.cb - s.ca) * (tt - s.a) / (s.b - s.a)));
      drawGlass(tt); drawTicks(tt); drawYou(tt, quiet);
    }
    function finish(quiet) { done = true; t = T1; draw(T1, quiet); label(); }
    /* the key: the same one, with the same words, as on the edge of the stage of Act II */
    const key = $('[data-lesson-key]');
    function label() {
      const now = done && !posed ? 'again' : t < 0 || posed ? 'go' : held ? 'resume' : 'pause';
      const [word, name] = TXT.lesson[now];
      if (key.textContent === word && key.getAttribute('aria-label') === name) return;
      key.classList.toggle('is-playing', now === 'pause'); key.textContent = word; key.setAttribute('aria-label', name);
    }
    // at the foot of the glass, on the line of the sheet's foot and as far from the sheet as the sheet is from the plate's edge
    function placeKey() {
      const g = glass.getBoundingClientRect(), l = lesson.getBoundingClientRect(), p = page.getBoundingClientRect(), w = key.offsetWidth, h = key.offsetHeight;
      const r = compact ? glass.parentElement.getBoundingClientRect().right - l.left - (upTo(374.98) ? 4 : 8) : p.left - l.left - Math.max(14, l.right - p.right), b = compact ? g.bottom - l.top + (upTo(359.98) ? 4 : upTo(374.98) ? 0 : -4) : p.bottom - l.top;
      key.style.transform = `translate(${Math.round(r - w)}px, ${Math.round(b - h)}px)`; key.style.visibility = 'visible';
      // what is left to the hand's tag: the glass's right edge, and the key's left one lower down
      lim = { r: g.right - l.left, b: (compact ? p.top : g.bottom) - l.top, key: r - w, y0: b - h - (compact ? 3.8 : 2.4) * grh, y1: b - h - (compact ? 2.8 : 1.6) * grh };
    }
    // again: the old script goes from the sheet, then the menu is back on the glass and the first gesture leaves
    function again() {
      page.classList.add('is-blank');
      setTimeout(() => {
        gdirty = true; screenText(gtx, { ch: gch, at: gat, cols: GC, rows: GR, c0: gc0, rh0: grh, dpr });
        const g = gpv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, gpv.width, gpv.height); g.drawImage(gtx, 0, 0);
        done = posed = held = false; t = rush = wait = 0; drawn = []; handKey = gkey = ''; opIdx = 0; gsweep = 0; draw(0, false);
        page.classList.remove('is-blank'); label(); wake();
      }, RM.matches ? 0 : 320);
    }
    key.addEventListener('click', () => {
      if (page.classList.contains('is-blank')) return;
      if (done) { again(); return; }
      if (t < 0) t = 0; else held = !held;
      label(); wake();
    });
    function frame(dt) {
      if (done) return;
      let next = t + dt;
      // one column: once the glass has gone past the top, the reader is on the sheet, and the rest is typed within a second
      if (compact && t < beats[0].t0 && scrollY + 64 > glassY) { rush = rush || (beats[0].t0 - t) / 0.8; next = Math.min(t + dt * Math.max(1, rush), beats[0].t0); }
      // the glass plays in one go. The ticks alone follow the reader: a line under the window's edge is given three seconds to
      // come up, and a line gone past the top is ticked at once
      if (t >= beats[0].t0 - 0.001) for (const b of beats) {
        if (!seen.has(b.el) && b.y < scrollY + 64) gone.add(b.el);   // jumped over: the observer never saw it in the window
        if (gone.has(b.el) && t < b.e) next = Math.max(next, b.e);
        else if (!seen.has(b.el) && !gone.has(b.el) && next > b.t0 && (wait += dt) < 3) { next = Math.max(t, Math.min(next, b.t0)); break; }
      }
      t = next;
      if (t >= T1) { finish(false); return; }
      draw(t, false);
    }
    jobs.push({ active: () => !done && !held && t >= 0 && inView && !(prog && prog.open), frame });
    if (prog) prog.addEventListener('close', wake);
    const lay = () => {
      measure(); build(); placeKey(); drawn = []; handKey = ''; opIdx = 0; gsweep = -9;
      if (done) { t = T1; draw(T1, true); } else if (t >= 0) draw(t, false); else { gmenu(); drawGlass(0); ink.set(inks[0].ca); you.style.opacity = 0; }
    };
    Promise.all([document.fonts.ready, document.fonts.load('20px VT323').catch(() => 0)]).then(() => {
      fontIn = true;
      lay();
      if (RM.matches || TWIN) { posed = true; finish(true); }
      const io = new IntersectionObserver((es) => {
        for (const e of es) {
          if (e.isIntersecting) seen.add(e.target);
          if (!e.isIntersecting && e.boundingClientRect.bottom < innerHeight * 0.3) gone.add(e.target); else gone.delete(e.target);
        }
        if (inView) wake();
      }, { rootMargin: '-64px 0px -4% 0px' });
      marked.forEach((el) => io.observe(el));
      // it starts when the glass is there to be watched, or, in one column, the sheet (a reader coming back up); it goes on as
      // long as one of the two is in the window
      const start = () => { if (t < 0) { t = 0; label(); wake(); } };
      watch(glass, (v, e) => { if (e.intersectionRatio >= 0.5) start(); }, 0.5);
      watch(page, (v, e) => { if (compact && e.intersectionRatio >= 0.35) start(); }, 0.35);
      watch(lesson, (v) => { inView = v; if (v) wake(); });
    });
    let rz = 0;
    new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(lay); }).observe(lesson);
  }

  /* ---------- 3. Act II: the same hand, now Understudy's, plays the morning on the green screen ---------- */
  const term = $('[data-terminal]');
  const canvas = $('[data-screen]');
  const live = $('[data-live]');
  const goKey = $('[data-go]');
  let surWho = $('[data-who]'), surLine = $('[data-line]');
  const wings = $('[data-wings]'), trail = $('[data-trail]'), ask = $('[data-ask]'), postit = $('[data-postit]');
  const hand = $('[data-hand]'), tagEl = $('[data-tag]'), actEl = $('[data-act]'), arrowEl = hand && $('.arrow', hand);

  if (term && canvas && hand) {
    // 80 columns by 24 rows; on phones a terminal of 48 columns, laid out for that width, so a letter keeps its size
    const PHONE = matchMedia('(max-width: 480px), (max-width: 640px) and (min-height: 480px)');
    const ROWS = 24, PITCH = 2.15;   // a row is 2.15 columns high
    let phone = PHONE.matches, COLS = 80, ch = [], at = null;
    let cursor = { r: 20, c: 6, on: true }, dirty = true, switchAt = -1;
    const put = (r, c, s, a = 0) => { for (let i = 0; i < s.length && c + i < COLS; i++) { ch[r * COLS + c + i] = s[i]; at[r * COLS + c + i] = a; } dirty = true; };
    const field = (f) => put(f[0], f[1], ' '.repeat(f[2]), 2);
    const clearAll = () => { ch = new Array(COLS * ROWS).fill(' '); at = new Uint8Array(COLS * ROWS); dirty = true; };   // at: 1 bright, 2 reverse field
    const center = (r, s, a = 1) => put(r, Math.floor((COLS - s.length) / 2), s, a);
    const pad = (s, n, right) => (right ? s.padStart(n) : s.padEnd(n)).slice(0, n);

    // where things stand on the screen: [row, column, length]
    const GRIDS = {
      wide: { cols: 80, id: [0, 1], day: [0, 70], sys: [1, 1], clock: [1, 70], menu: 6, off: 5, cmd: 19, line: [20, 6, 73], label: 3,
        po: [5, 34, 10], sup: [6, 34, 6], name: [6, 49, 26], tax: [7, 34, 14], date: [8, 34, 8], wh: [9, 34, 2],
        head: 3, no: 4, item: [9, 10], desc: [21, 26], qty: [50, 5], price: [57, 10], total: [53, 55, 12], list: [5, 6, 226, 13], cells: [3, 15, null, 38] },
      phone: { cols: 48, id: [1, 1], day: null, sys: null, clock: [1, 39], menu: 4, off: 3, cmd: 14, line: [15, 6, 41], label: 1,
        po: [5, 21, 10], sup: [6, 21, 5], name: [6, 27, 21], tax: [7, 21, 14], date: [8, 21, 8], wh: [9, 21, 2],
        head: 1, no: 2, item: [7, 10], desc: null, qty: [21, 5], price: [31, 10], total: [28, 29, 12], list: [6, 7, 228, 4], cells: [1, 13, null, 35] },
    };
    let G = GRIDS.wide, W80 = true;
    const TX = (k) => (W80 ? TXT[k] : TXT.phone[k] ?? TXT[k]);
    const row = (i, f) => [12 + i, f[0], f[1]];

    let clockSec = 6 * 3600 + 12;
    const clockStr = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':');
    const drawClock = () => put(G.clock[0], G.clock[1], clockStr(clockSec), 0);
    function head(id, title) {
      clearAll();
      put(...G.id, id, 0); center(0, title);
      if (G.day) put(...G.day, TXT.today, 0);
      if (G.sys) put(...G.sys, 'HD/400', 0);
      drawClock();
    }
    function menuScreen() {
      head(TXT.menuId, TXT.menuTitle);
      put(3, 1, TXT.menuAsk, 1);
      TXT.menu.forEach((s, i) => put(5 + i, G.menu, s, 0));
      put(11, G.off, TXT.signOff, 0);
      put(G.cmd, 1, TXT.command, 0); put(G.cmd + 1, 1, '===>', 1); field(G.line);
      put(22, 0, TX('menuKeys'), 0);
    }
    function poScreen() {
      head(TXT.poId, TXT.poTitle);
      put(3, 1, TXT.poAsk, 1);
      TX('poFields').forEach((s, i) => put(5 + i, G.label, s, 0));
      field(G.po); field(G.sup); field(G.date); field(G.wh); put(G.wh[0], G.wh[1], 'B', 2);
      put(11, G.head, TX('poLines'), 1);
      for (let i = 0; i < 4; i++) { put(12 + i, G.no, '0' + (i + 1), 0); field(row(i, G.item)); field(row(i, G.qty)); field(row(i, G.price)); }
      put(17, G.total[0] - TXT.poTotal.length, TXT.poTotal, 0);
      put(22, 0, TX('poKeys'), 0);
    }
    const setLine = (i, ln) => {
      put(12 + i, G.item[0], pad(ln ? ln[0] : '', G.item[1]), 2);
      if (G.desc) put(12 + i, G.desc[0], pad(ln ? ln[1] : '', G.desc[1]), 0);
      put(12 + i, G.qty[0], pad(ln ? String(ln[2]) : '', G.qty[1], true), 2);
      put(12 + i, G.price[0], pad(ln ? TXT.money(ln[3]) : '', G.price[1], true), 2);
    };
    const setName = (s) => { put(G.name[0], G.name[1], pad(s ? s[1] : '', G.name[2]), 1); put(G.tax[0], G.tax[1], pad(s ? s[2] : '', G.tax[2]), 1); };
    const setTotal = (v) => put(17, G.total[1], pad(v ? TXT.money(v) : '', G.total[2], true), 1);
    function clearPo() { field(G.po); field(G.sup); field(G.date); setName(null); for (let i = 0; i < 4; i++) setLine(i, null); setTotal(0); }
    const msg = (text, a) => { put(23, 0, ' '.repeat(COLS), 0); if (text) put(23, 1, text, a); };

    // The inbox: 38 orders. One supplier, 20981, has no tax number on file.
    const SUP = TXT.suppliers, ITEMS = TXT.items, HELD = 30;
    // what each supplier sells: rows of TXT.items, so no order asks a screw maker for sand
    const SELLS = { 20417: [0, 6, 1], 20552: [2], 20063: [3], 20730: [4], 20981: [5, 1] };
    const orders = [];
    {
      const R = rng(2026);
      for (let i = 0; i < 38; i++) {
        const sup = i === 0 ? SUP[0] : i === HELD ? SUP[4] : SUP[Math.floor(R() * 4)];
        const n = i === 0 ? 2 : 1 + Math.floor(R() * 3), lines = [];
        for (let k = 0; k < n; k++) {
          const own = SELLS[sup[0]], it = i === 0 ? ITEMS[k] : ITEMS[own[(Math.floor(R() * own.length) + k) % own.length]];
          const q = i === 0 ? [120, 400][k] : (sup[0] === '20552' ? [2, 3, 4, 6, 8, 10, 12] : [12, 25, 40, 60, 100, 150, 200])[Math.floor(R() * 7)];   // sand comes by the big bag
          if (k < own.length) lines.push([it[0], it[1], q, it[2]]);
        }
        const day = 3 + Math.floor(R() * 4);   // Tuesday to Friday: no site takes a delivery on a Saturday
        orders.push({ no: '4471-0' + (201 + i), sup, lines, date: TXT.date(i === 0 ? 5 : day), total: lines.reduce((s, l) => s + l[2] * l[3], 0) });
      }
    }
    // the last screen: what the morning came to, the held order lit in the middle of the others
    function listScreen() {
      head(TXT.listId, W80 ? TXT.listTitle : '');
      if (!W80) put(0, 1, TX('listTitle'), 1);   // phones: from the left edge, clear of the corner where Marie's note lands
      // on phones the sum takes two lines, clear of the corner where Marie's note lands
      const cut = W80 ? 99 : TXT.listSum.indexOf(': ') + 1;
      put(3, 1, TXT.listSum.slice(0, cut), 1); put(4, 1, TXT.listSum.slice(cut + 1), 1);
      const [h, r0, first, n] = G.list, [a, b, m, c] = G.cells;
      TXT.listCols.forEach((s, i) => { if (G.cells[i] !== null) put(h, G.cells[i] + (i === 2 ? 10 - s.length : 0), s, 1); });
      for (let i = 0; i < n; i++) {
        const k = first - 201 + i, o = orders[k]; if (!o) break;
        const hot = k === HELD, s = hot ? 3 : 0;
        if (hot) put(r0 + i, a - 1, ' '.repeat(c + 12 - a), 3);
        put(r0 + i, a, o.no, s); put(r0 + i, b, pad(o.sup[1], (m ?? c) - b - 1), s);
        if (m !== null) put(r0 + i, m, pad(TXT.money(o.total), 10, true), s);
        put(r0 + i, c, hot ? TXT.listHeld : TXT.listPosted, s);
      }
      put(22, 0, TX('listKeys'), 0);
    }

    /* ---------- the score: 28 seconds. The first order at a person's pace, the others faster and faster, then the stop ---------- */
    let ops, notes, surs, acts, sides, parks, presses, path, bursts, STOP, ASK0, ASK1, NOTE_T, T_END;
    // a word joiner after the hyphen keeps order numbers on one line (the fonts have no non-breaking hyphen)
    const nb = (x) => x && x.replace(/(\d)-(\d)/g, '$1-\u2060$2');
    const slipAt = { x: 0, y: 0, gx: 0, gy: 0 };   // the question: its place on the glass, and where the hand holds it (cells)
    function compose() {
      ops = []; notes = []; surs = []; acts = []; sides = [{ t: -9, s: 'br' }]; parks = []; presses = []; bursts = [];
      const S = TXT.sur, A = TXT.act, R = rng(77);
      const op = (t, fn) => ops.push({ t, fn });
      const sur = (t, who, text) => surs.push({ t, who, text: nb(text) });
      const act = (t, text, n = false) => acts.push({ t, text: nb(text), n });   // n: a count, which phones show too
      const note = (t, text) => notes.push({ t, text });
      const side = (t, s) => sides.push({ t, s });
      const press = (t) => presses.push(t);
      const keyRow = TX('poKeys'), F6 = keyRow.indexOf(TXT.keyHold), F10 = keyRow.indexOf(TXT.keyPost);
      const hot = (t, c, s, d = 0.16) => { op(t, () => put(22, c, s, 2)); op(t + d, () => put(22, c, s, 0)); };
      // a field typed key by key; the tip of the hand runs along under the letters. Returns the time of the last key.
      const under = (r) => r + 0.98;
      function type(t, f, s, gap, a = 2, ride = true) {
        const t0 = t;
        op(t, () => { cursor = { r: f[0], c: f[1], on: true }; });
        for (let i = 0; i < s.length; i++) { if (s[i] !== ' ') t += gap * (0.72 + R() * 0.56) + (/[-/.,]/.test(s[i]) ? gap * 0.7 : 0); op(t, () => { put(f[0], f[1] + i, s[i], a); cursor = { r: f[0], c: f[1] + i + 1, on: true }; }); }
        if (ride) path.stroke(t0 + 0.02, t - t0 + 0.1, f[1] + s.length + 0.7, under(f[0]) + 0.05, 0, 0.12);
        return t;
      }
      const busy = (t) => op(t, () => { cursor.on = false; msg('X SYSTEM', 2); });

      // the hand waits by the menu, as the page found it
      path = makePath(phone ? 33 : 46, 12.4, { unit: phone ? 7 : 12, ky: PITCH, seed: 5 });
      sur(0, '', S.scene); act(0, A.ready);
      op(0, () => { menuScreen(); cursor = { r: G.line[0], c: G.line[1], on: true }; });
      let t = path.reach(0.35, G.menu + TXT.menu[0].length + 0.7, 5.72);
      act(0.4, A.option); sur(0.46, 'UNDERSTUDY', S.menu);
      press(t + 0.05);
      t = type(t + 0.16, G.line, '1', 0.09, 2, false);
      busy(t + 0.24);
      t += 0.42;
      op(t, (when) => { switchAt = when; poScreen(); cursor = { r: G.po[0], c: G.po[1], on: true }; });

      // the first order, the way you did it: order number, supplier, date, the lines, F10
      const o = orders[0];
      note(t, TXT.note.first);
      act(t + 0.02, A.typing);
      t = path.reach(t + 0.26, G.po[1] + 0.7, under(5)); press(t);
      const say = (at, s) => { if (!phone) sur(at, 'UNDERSTUDY', s); };
      if (phone) sur(t - 0.3, 'UNDERSTUDY', S.sameWay); else say(t - 0.3, S.order);
      t = type(t + 0.12, G.po, o.no, 0.085);
      say(t + 0.14, S.supplier);
      let u = path.reach(t + 0.1, G.sup[1] + 0.7, under(6), { pace: 0.9 });
      t = type(u + 0.06, G.sup, o.sup[0], 0.098);
      op(t + 0.1, () => setName(o.sup));
      say(t + 0.42, S.date);
      u = path.reach(t + 0.24, G.date[1] + 0.7, under(8), { pace: 0.9 });   // the supplier's name has come up: a glance
      t = type(u + 0.05, G.date, o.date, 0.08);
      let sum = 0;
      o.lines.forEach((ln, i) => {
        const f = (x) => row(i, x);
        if (i === 0) { say(t + 0.26, S.lines); u = path.reach(t + 0.1, G.item[0] + 0.7, under(12)); press(u); t = type(u + 0.08, f(G.item), ln[0], 0.075); }
        else t = type(t + 0.16, f(G.item), ln[0], 0.064, 2, false);
        op(t + 0.04, () => { if (G.desc) put(12 + i, G.desc[0], pad(ln[1], G.desc[1]), 0); });
        // the hand crosses to the last column and stays there: on the second line the keys run alone, a line lower
        // (phones: it stays, its tag would cover the total)
        const q = pad(String(ln[2]), 5, true), p = pad(TXT.money(ln[3]), 10, true);
        if (i === 0) { path.reach(t + 0.02, G.price[0] + G.price[1] + 0.6, under(12) + 0.1); }
        else if (!phone) path.stroke(t - 0.1, 0.3, G.price[0] + G.price[1] + 0.6, under(13) + 0.1, 0.4);
        t = type(t + 0.12, f(G.qty), q, 0.085, 2, false);
        t = type(t + 0.1, f(G.price), p, 0.08, 2, false);
        sum += ln[2] * ln[3];
        const v = sum; op(t + 0.03, () => setTotal(v));
      });
      // F10, and the screen's answer
      const K10 = [F10 + 4.5, 22.22], K6 = [F6 + 3.5, 22.22];
      const post = (at, x, y, o2) => path.reach(at, x, y, o2);
      act(t + 0.1, A.post); side(t + 0.1, 'bl');   // the tag never crosses the order's total
      t = post(t + 0.08, ...K10); side(t - 0.38, 'tl'); press(t + 0.03);
      op(t + 0.05, () => put(22, F10, TXT.keyPost, 2)); busy(t + 0.12);
      t += 0.3;
      op(t, () => { put(22, F10, TXT.keyPost, 0); msg(TXT.msgPosted(o.no), 1); cursor = { r: G.po[0], c: G.po[1], on: true }; clearPo(); clockSec += 31; drawClock(); });
      sur(t, TXT.screen, S.posted);
      t += 0.62;

      // the replay: the same gestures, each order quicker than the last, until the hand is a long exposure
      function burst(t0, from, to, d0, rate, floor, mid) {
        let d = d0, s = t0;
        parks.push({ t: t0 - 0.1, on: 1 });
        const beat = (at, len, x, y) => path.stroke(at, len, x + (R() - 0.5) * 4.6, y + (R() - 0.5) * (y > 21 ? 0.3 : 1.3), (R() - 0.5) * 7, (R() - 0.5) * 1.5);
        for (let i = from; i < to; i++) {
          const q = orders[i], a = s, w = d, quick = d < 0.15, fast = clockSec;
          act(a, A.nth(i + 1), true);
          // field by field as long as the eye can follow; then a whole order at a time, so that whatever moment the
          // performance is paused at, the lines and the total on the screen are those of the same order
          const F = quick ? [0.05, 0.05, 0.05, 0.05, 0, 0.05] : [0.05, 0.2, 0.34, 0.44, 0.09, 0.8];
          op(a + w * F[0], () => { put(...G.po.slice(0, 2), q.no, 2); cursor.on = false; });
          op(a + w * F[1], () => { put(G.sup[0], G.sup[1], pad(q.sup[0], G.sup[2]), 2); setName(q.sup); });
          op(a + w * F[2], () => put(G.date[0], G.date[1], q.date, 2));
          for (let k = 0; k < 4; k++) if (q.lines[k] || quick) op(a + w * (F[3] + k * F[4]), () => setLine(k, q.lines[k]));
          op(a + w * F[5], () => { setTotal(q.total); put(22, F10, TXT.keyPost, 2); });
          op(a + w * 0.99, () => { msg(TXT.msgPosted(q.no), 1); if (!quick) { clearPo(); put(22, F10, TXT.keyPost, 0); } clockSec += (clockSec < 6 * 3600 + 14 * 60 ? 22 : 19) + (i * 5) % 8; drawClock(); });
          // the round trip: order number, the lines, F10; the strokes overlap, so the corners round off as it speeds up
          beat(a - w * 0.06, w * 0.5, G.po[1] + 5, under(5)); beat(a + w * 0.3, w * 0.48, ...mid); beat(a + w * 0.6, w * 0.46, K10[0], K10[1]);
          s += w; d = Math.max(floor, d * rate);
        }
        op(s + 0.02, () => { clearPo(); put(22, F10, TXT.keyPost, 0); });
        bursts.push({ a: t0, b: s });
        return s;
      }
      const MID = [phone ? 30 : 58, 13.6];
      sur(t + 0.62, '', S.again); note(t + 0.62, TXT.note.again);
      t = burst(t, 1, HELD, 0.42, 0.79, 0.066, MID);

      // order 31. It is posted like the others... and the screen refuses it. Everything stops.
      const h = orders[HELD];
      act(t, A.nth(HELD + 1), true);
      op(t + 0.03, () => { put(G.po[0], G.po[1], h.no, 2); put(G.sup[0], G.sup[1], pad(h.sup[0], G.sup[2]), 2); setName(h.sup); put(G.date[0], G.date[1], h.date, 2); });
      h.lines.forEach((ln, k) => op(t + 0.07 + k * 0.03, () => setLine(k, ln)));
      op(t + 0.16, () => { setTotal(h.total); put(22, F10, TXT.keyPost, 2); });
      path.reach(t - 0.02, ...K10, { d: 0.17, miss: 0 }); press(t + 0.17);
      STOP = t + 0.26;
      op(STOP, () => { put(22, F10, TXT.keyPost, 0); msg(TXT.msgVat, 3); put(G.tax[0], G.tax[1], ' '.repeat(G.tax[2]), 3); cursor.on = false; house(1); });
      parks.push({ t: STOP + 0.02, on: 0 });
      sur(STOP + 0.25, TXT.screen, S.vat);
      note(STOP, TXT.note.stop);
      // half a second of nothing. Then the hand goes to the hole in the form and runs along it
      side(STOP + 0.62, 'br'); act(STOP + 0.62, A.error);
      t = path.reach(STOP + 0.5, G.tax[1] + 0.9, under(7) + 0.1);
      path.stroke(t + 0.08, 0.62, G.tax[1] + G.tax[2] + 0.4, under(7) + 0.16, 0, 0.1);
      t += 0.72;
      // back towards F10, slower and slower; it stops above the key, almost presses, thinks better of it
      side(t + 0.05, 'tl'); act(t + 0.12, A.unsure);
      path.stroke(t, 0.8, K10[0] + 1.4, phone ? 20.9 : 20.2, 1.6, 0.1);   // (phones: the tag stays under the total)
      path.stroke(t + 0.74, 0.3, K10[0] + 0.9, phone ? 21.7 : 21.35);
      path.stroke(t + 1.12, 0.36, K10[0] + 0.2, phone ? 21.2 : 20.5);
      t += 1.5;
      sur(t - 0.95, '', S.stops); act(t, A.hold);
      t = path.reach(t, ...K6, { pace: 0.9 }); press(t + 0.04);
      op(t + 0.05, () => put(22, F6, TXT.keyHold, 2)); busy(t + 0.1);
      op(t + 0.3, () => { put(22, F6, TXT.keyHold, 0); msg(TXT.msgHeld(h.no), 1); cursor = { r: G.po[0], c: G.po[1], on: true }; clearPo(); clockSec = 6 * 3600 + 14 * 60 + 6; drawClock(); });
      t += 0.34;

      // the question to Marie: the hand goes into the wings for a sheet of paper, brings it on and presses it on the glass
      sur(t + 0.35, 'UNDERSTUDY', S.toMarie);
      const [hx, hy] = [slipAt.x + slipAt.gx, slipAt.y + slipAt.gy];
      path.stroke(t, 0.52, COLS * 1.12 + slipAt.gx + 3, hy - 1.2, 0, -1.6);
      ASK0 = t + 0.5; side(t + 0.2, 'br'); act(ASK0, A.write);
      path.stroke(ASK0 + 0.06, 0.78, hx - 0.5, hy + 0.12, 0, -0.9);
      path.stroke(ASK0 + 0.66, 0.24, hx, hy);
      ASK1 = ASK0 + 0.98; press(ASK1 - 0.05);
      note(ASK1, TXT.note.asked);
      // the last seven do not wait for the answer
      t = ASK1 + 0.5;
      op(t - 0.1, () => house(0));
      sur(t, '', S.last);
      t = burst(t, HELD + 1, 38, 0.24, 0.8, 0.09, [phone ? 24 : 26, 14.2]);
      parks.push({ t: t + 0.05, on: 0 });
      const rest = phone ? [31, 4.7] : [Math.min(54, COLS * (1 - (tagWidth(A.done) + 17) / W)), Math.max(16.4, slipAt.y + slipAt.gy + 1)];   // in a blank of the list, under the question: nothing they say is covered
      side(t, phone ? 'tr' : 'br');
      path.reach(t, ...rest); act(t, A.done);
      op(t + 0.2, (when) => { switchAt = when; clockSec = 6 * 3600 + 16 * 60 + 58; listScreen(); cursor.on = false; });
      note(t + 0.4, TXT.note.final);
      // the hours before anyone gets in: the clock of the screen runs from 06:16 to 08:40
      const c0 = t + 1.05, c1 = c0 + 1.15, from = 6 * 3600 + 16 * 60 + 58, to = 8 * 3600 + 40 * 60 + 12;
      for (let i = 1; i <= 34; i++) { const k = i / 34; op(c0 + (c1 - c0) * k, () => { clockSec = Math.round(from + (to - from) * mj(k)); drawClock(); }); }
      NOTE_T = c1 + 0.15;
      sur(NOTE_T - 0.35, 'MARIE', S.marie);
      note(NOTE_T + 2.9, TXT.note.final + TXT.note.answer);
      sur(NOTE_T + 3.5, '', S.end);
      T_END = NOTE_T + 4.9;
      for (const l of [ops, notes, surs, acts, sides, parks]) l.sort((a, b) => a.t - b.t);
    }
    // the moments the score turns on, the same ones on both terminals
    const turns = () => [0, bursts[0].a, bursts[0].b, STOP, ASK0, ASK1, bursts[1].a, bursts[1].b, NOTE_T, T_END];
    // the house: its light goes down a little when the performance stops (house.js listens)
    const house = (v) => dispatchEvent(new CustomEvent('us:house', { detail: v }));

    /* ---------- screen rendering ---------- */
    let c0 = 12.6, rh0 = 27, W = 1008, H = 650, dpr = 1;
    const tx = document.createElement('canvas'), bl = document.createElement('canvas'), pv = document.createElement('canvas'), sm = document.createElement('canvas');
    let fontReady = false, gx = 0, gy = 0, ox = 0, oy = 0, chW = 9, nameW = 90, tagH = 48, tagH0 = 30, tagH2 = 48, hk = 1;   // tagH: with the name alone, with a line under it
    function layout() {
      const w = canvas.clientWidth;
      if (!w) return;
      phone = PHONE.matches; G = phone ? GRIDS.phone : GRIDS.wide; W80 = !phone; COLS = G.cols;
      if (!at || at.length !== COLS * ROWS) clearAll();
      dpr = dprOf(); W = w; c0 = W / COLS; rh0 = c0 * PITCH; H = Math.round(rh0 * ROWS * 100) / 100;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      for (const k of [tx, pv]) { k.width = canvas.width; k.height = canvas.height; }
      bl.width = Math.round(W * dpr / 2); bl.height = Math.round(H * dpr / 2);
      // the wings' box around the glass: everything that is not on the screen itself is placed from the glass's corner
      const cr = canvas.getBoundingClientRect(), wr = wings.getBoundingClientRect();
      gx = cr.left - wr.left; gy = cr.top - wr.top; ox = wr.left + scrollX; oy = wr.top + scrollY;
      wings.style.setProperty('--gx', gx + 'px'); wings.style.setProperty('--gy', gy + 'px'); wings.style.setProperty('--gw', W + 'px'); wings.style.setProperty('--gh', H + 'px');
      trail.width = Math.round(W); trail.height = Math.round(H); trail.style.width = W + 'px'; trail.style.height = H + 'px';
      hand.classList.toggle('is-compact', phone); hk = arrowEl.clientWidth / 14 || 1;
      const keep = actEl.textContent;
      if (!phone) { actEl.textContent = '0123456789'; chW = actEl.getBoundingClientRect().width / 10 || 9; }
      nameW = $('b', tagEl).getBoundingClientRect().width; hand.classList.remove('is-count'); actEl.textContent = ''; tagH0 = tagEl.offsetHeight; actEl.textContent = '0'; hand.classList.add('is-count'); tagH2 = tagEl.offsetHeight; actEl.textContent = keep;
      // the question, in cells
      slipAt.x = (ask.offsetLeft - gx) / c0; slipAt.y = (ask.offsetTop - gy) / rh0;
      slipAt.gx = ask.offsetWidth * 0.12 / c0; slipAt.gy = (ask.offsetHeight - 9) / rh0;
      dirty = true; handKey = ''; actIdx = -1; pk = null;
    }
    const tagWidth = (text) => Math.round(phone ? nameW + 16 : Math.max(nameW, text.length * chW) + 20);
    const tagHeight = (a) => (a.n || (!phone && a.text) ? tagH2 : tagH0);
    function renderText() {
      screenText(tx, { ch, at, cols: COLS, rows: ROWS, c0, rh0, dpr }); screenGlow(tx, bl, sm, dpr);
      // the light it gives the house: its characters and its lit cells, counted (house.js follows it)
      let n = 0, lit = 0;
      for (let i = 0; i < ch.length; i++) { if (at[i] & 2) lit++; if (ch[i] !== ' ') n++; }
      canvas.__lum = 0.03 + (0.16 * n + 0.6 * lit) / ch.length;
      dirty = false;
    }
    // the screen itself changes at 60 frames a second at most, and only when something on it has changed
    let pvAt = -1, screenKey = '', screenT = 0;
    function drawScreen(t, now) {
      if (!fontReady || (now && now - screenT < 15)) return;
      if (switchAt >= 0) { const g = pv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pv.width, pv.height); g.drawImage(tx, 0, 0); pvAt = switchAt; switchAt = -1; }
      // a new screen is painted from the top down (160 ms): the old one stays below the line until it is reached
      const sweep = pvAt >= 0 ? clamp((t - pvAt) / 0.16, 0, 1) : 1, line = Math.ceil(sweep * ROWS);
      const lastKey = opIdx > 0 ? ops[opIdx - 1].t : -9;
      const lit = cursor.on && sweep >= 1 && (t - lastKey < 0.5 || (t % 1.06) < 0.62 || !playing);   // steady while typing
      const key = line + (lit ? `,${cursor.r},${cursor.c}` : '');
      if (!dirty && key === screenKey) return;
      if (dirty) renderText();
      screenKey = key; screenT = now || 0;
      const g = canvas.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const yc = line * rh0;
      if (sweep < 1) {
        g.save(); g.beginPath(); g.rect(-1, yc, W + 2, H - yc + 1); g.clip(); g.drawImage(pv, 0, 0, W, H); g.restore();
        g.save(); g.beginPath(); g.rect(-1, -1, W + 2, yc + 1); g.clip();
      }
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = BLOOM ? 0.42 : 0.34; g.drawImage(bl, 0, 0, W, H);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.drawImage(tx, 0, 0, W, H);
      if (sweep < 1) g.restore();
      if (lit) {
        const x = cursor.c * c0, y = cursor.r * rh0, k = ch[cursor.r * COLS + cursor.c];
        g.fillStyle = COL.b; g.fillRect(x, y + 1, c0, rh0 - 2);
        if (k && k !== ' ') { g.fillStyle = COL.bg; g.font = `${(c0 * 2.5).toFixed(2)}px VT323, monospace`; g.fillText(k, x, y + (rh0 + c0 * 1.4) / 2); }
      }
    }

    /* ---------- the hand on the glass: arrow and tag in the DOM, so both stay sharp at any density ---------- */
    let handKey = '', actIdx = -1, tagW = 180, trailOn = false;
    const p0 = {}, p1 = {}, ps = {};
    function drawHand(t) {
      const ai = lastAt(acts, t);
      if (ai !== actIdx) { actIdx = ai; actEl.textContent = acts[ai].text; tagW = tagWidth(acts[ai].text); tagH = tagHeight(acts[ai]); hand.classList.toggle('is-count', acts[ai].n); }
      path.at(t, p0); path.at(t - 0.012, p1);
      const v = Math.hypot((p0.x - p1.x) * c0, (p0.y - p1.y) * rh0) / 0.012;
      const x = settle(gx + p0.x * c0, ox, v, dpr), y = settle(gy + p0.y * rh0, oy, v, dpr);
      // a tag that changes sides goes round the arrow: across first, then up
      const n = lastAt(sides, t), A = SIDE[sides[Math.max(0, n - 1)].s], B = SIDE[sides[n].s], u = n ? (t - sides[n].t) / 0.34 : 1, both = A[0] !== B[0] && A[1] !== B[1];
      const fx = mj(both ? u * 1.55 : u), fy = mj(both ? u * 1.55 - 0.55 : u);
      let tx0 = sideX(A[0] + (B[0] - A[0]) * fx, tagW, hk), ty0 = sideY(A[1] + (B[1] - A[1]) * fy, tagH, hk);
      // on the glass, the tag stays whole; in the wings it goes with the hand
      if (p0.x < COLS + 1) { tx0 = clamp(gx + p0.x * c0 + tx0, gx + 2, gx + W - tagW - 2) - gx - p0.x * c0; ty0 = clamp(gy + p0.y * rh0 + ty0, gy + 2, gy + H - tagH + (phone ? 16 : -2)) - gy - p0.y * rh0; }   // (phones: it may hang on the bezel, clear of the question)
      // during the replay the tag stands still beside the blur and counts
      let park = 0;
      if (parks.length && t >= parks[0].t) { const k = lastAt(parks, t), u = mj((t - parks[k].t) / 0.3); park = parks[k].on ? u : 1 - u; }
      if (park > 0) {
        // phones: under the total; once the question is on the glass, above it, in the blank to the right of the dates
        const asked = phone && t > ASK1, hx = gx + (asked ? W - tagW - c0 * 0.6 : phone ? c0 : W - tagW - 3 * c0) - x, hy = gy + (asked ? 8.05 : phone ? Math.min(18.6, 21.9 - tagH / rh0) : t > ASK1 ? clamp(slipAt.y + slipAt.gy + 1, 18.9, 23.8 - tagH / rh0) : 18.9) * rh0 - y;
        tx0 += (hx - tx0) * park; ty0 += (hy - ty0) * park;
      }
      const w = presses.some((q) => t >= q && t < q + 0.11) ? 0.84 : 1;
      const speedy = blurAt(t), op = t >= NOTE_T - 0.2 || !started ? 0 : clamp((1 - lead) / 0.7, 0, 1), under = phone && t > ASK1 + 0.4;   // on a phone the hand slides under the question
      const key = x.toFixed(2) + ',' + y.toFixed(2) + ',' + tx0.toFixed(1) + ',' + ty0.toFixed(1) + ',' + w + ',' + op + ',' + speedy.toFixed(2) + ai + under;
      if (key === handKey) return;
      handKey = key;
      hand.style.opacity = op;
      hand.style.zIndex = under ? -1 : '';
      hand.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      tagEl.style.transform = `translate(${settle(tx0, x + ox, park > 0 && park < 1 ? 999 : 0, dpr)}px, ${settle(ty0, y + oy, park > 0 && park < 1 ? 999 : 0, dpr)}px)`;
      arrowEl.style.transform = w < 1 ? `scale(${w})` : ''; arrowEl.style.opacity = 1 - 0.4 * speedy;
    }
    const tq = new Float32Array(2 * 49), RIBBON = [[8, 0.016], [3, 0.042]];   // the ribbon: width, light of one layer
    // the long exposure: as the orders go by faster, the arrow gives way to the light it leaves behind, like the clerk
    const blurAt = (t) => { for (const b of bursts) if (t > b.a && t < b.b + 0.12) return Math.min(clamp((t - b.a - 0.5) / 0.9, 0, 1), clamp((b.b + 0.12 - t) / 0.12, 0, 1)); return 0; };
    let trailT = -1;
    function drawTrail(t) {
      const k = blurAt(t);
      if (k <= 0) { if (trailOn) { trail.getContext('2d').clearRect(0, 0, trail.width, trail.height); trail.style.visibility = ''; trailOn = false; } return; }
      if (!trailOn) { trailOn = true; trail.style.visibility = 'visible'; }
      else if (t > trailT && t - trailT < 0.012) return;   // a soft light: 80 drawings a second are enough on faster displays
      trailT = t;
      // the shutter stays open a twentieth of a second: an arc behind the arrow, never the whole round. Every layer is one unbroken stroke, from now back to an age of its
      // own, so the light fades with time and no joint shows; it passes behind what is written: the data stay whole
      const g = trail.getContext('2d'), open = 0.05, N = 48, LAYERS = 7;
      g.setTransform(trail.width / W, 0, 0, trail.height / H, 0, 0); g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#F2EBDD';
      for (let i = 0; i <= N; i++) { path.at(t - open * i / N, ps); tq[2 * i] = ps.x * c0 + 4; tq[2 * i + 1] = ps.y * rh0 + 8; }
      const wide = phone ? 0.72 : 1;
      for (let l = 1; l <= LAYERS; l++) {
        const n = Math.round(N * (l / LAYERS) ** 1.25);
        g.beginPath(); g.moveTo(tq[0], tq[1]);
        for (let i = 1; i <= n; i++) g.lineTo(tq[2 * i], tq[2 * i + 1]);
        for (const [w, a] of RIBBON) { g.globalAlpha = k * a; g.lineWidth = w * wide; g.stroke(); }
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.drawImage(tx, 0, 0, W, H);
    }

    /* ---------- the question and the answer: two papers on the glass ---------- */
    const scrawl = postit ? [...postit.querySelectorAll('g[data-x]')].map((g) => {
      const [a, b] = g.dataset.x.split(' ').map(Number);
      const id = g.getAttribute('mask').replace(/^url\(#|\)$/g, '');
      return { a, b, lg: postit.querySelector('#' + id + 'g') };
    }) : [];
    const WRITE = TXT.write;
    // the pencil is four pictures: decode them before the morning, so the note lands without a paint stall
    if (postit) for (const im of postit.querySelectorAll('image')) { const pre = new Image(); pre.src = im.getAttribute('href'); pre.decode().catch(() => 0); }
    let ak = null, pk = null;
    function drawAsk(t) {
      const key = t < ASK0 ? -1 : t > ASK1 + 0.4 ? 9 : t;
      if (key === ak) return;
      ak = key;
      if (key < 0) { ask.style.visibility = 'hidden'; return; }
      // held by its corner: it follows the hand and swings behind it, then lies flat against the glass
      path.at(Math.min(t, ASK1), p0); path.at(Math.min(t, ASK1) - 0.05, p1);
      const lag = clamp((p0.x - p1.x) * c0 / 0.05 / 900, -1, 1), held = 1 - mj((t - ASK1 + 0.1) / 0.3);
      const x = t >= ASK1 ? 0 : (p0.x - slipAt.x - slipAt.gx) * c0, y = t >= ASK1 ? 0 : (p0.y - slipAt.y - slipAt.gy) * rh0;
      ask.style.visibility = 'visible';
      ask.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(-1.1 - lag * 5.5 + held * 1.6).toFixed(3)}deg)`;
    }
    function drawPostit(t) {
      if (!postit) return;
      const k = t - NOTE_T;
      const key = k < 0 ? -1 : Math.min(k, 3);
      if (key === pk) return;
      pk = key;
      if (k < 0) { postit.style.opacity = '0'; return; }
      const e = 1 - Math.pow(1 - clamp(k / 0.42, 0, 1), 3);
      const sc = 1 - 0.018 * Math.sin(Math.PI * clamp((k - 0.34) / 0.24, 0, 1));   // pressed flat, then let go
      postit.style.transform = `translate(${((1 - e) * 26).toFixed(2)}px, ${((1 - e) * -46).toFixed(2)}px) rotate(${(-8 - (1 - e) * 9).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      postit.style.opacity = String(clamp(k / 0.05, 0, 1));   // three frames: the paper is opaque, it does not dissolve in
      scrawl.forEach((s, i) => {
        const v = clamp((k - WRITE[i][0]) / (WRITE[i][1] - WRITE[i][0]), 0, 1);
        const f = s.a - 1 + (s.b - s.a + 14) * v;
        s.lg.setAttribute('x1', (f - 12).toFixed(1)); s.lg.setAttribute('x2', f.toFixed(1));
      });
    }

    /* ---------- surtitles: the line of the script being played, on the lintel of the stage ---------- */
    let surIdx = -1, surShown = -1;
    function drawSur(t) {
      const i = lastAt(surs, t), s = surs[i];
      const nextT = surs[i + 1] ? surs[i + 1].t : s.t + 9;
      const speed = Math.max(52, s.text.length / Math.max(0.25, (nextT - s.t) * 0.45));
      const n = RM.matches || t >= T_END || i === 0 ? s.text.length : clamp(Math.floor((t - s.t) * speed), 0, s.text.length);
      if (i === surIdx && n === surShown) return;
      // the whole line is laid out from the first frame; the part not yet typed is there but unseen
      // a new line gets new nodes: the old ones never move, so nothing counts as a layout shift
      if (i !== surIdx) {
        const w = document.createElement('span'); w.className = 'who'; w.textContent = s.who ? s.who + ' ' : '';
        const l = document.createElement('span');
        const wrap = document.createElement('span'); wrap.append(w, l);
        surWho.parentElement.replaceWith(wrap); surWho = w; surLine = l;
      }
      surIdx = i; surShown = n;
      surLine.textContent = '';
      const typed = document.createElement('span'); typed.textContent = s.text.slice(0, n);
      surLine.append(typed);
      if (n < s.text.length) {
        const caret = document.createElement('span'); caret.className = 'caret';
        const rest = document.createElement('span'); rest.className = 'rest'; rest.textContent = s.text.slice(n);
        surLine.append(caret, rest);
      }
    }
    // reserve the height of the longest surtitle, so nothing below moves
    function reserve() {
      const el = $('[data-surtitle]');
      if (!el) return;
      const c = el.cloneNode(false), esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      c.removeAttribute('data-surtitle');
      c.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;min-height:0;width:${el.clientWidth}px`;
      el.parentNode.appendChild(c);
      let m = 0;
      for (const s of surs) { c.innerHTML = `<span><span class="who">${esc(s.who ? s.who + ' ' : '')}</span><span>${esc(s.text)}</span></span>`; m = Math.max(m, c.offsetHeight); }
      c.remove();
      el.style.minHeight = m + 'px';
    }

    /* ---------- playback ---------- */
    let lead = 0;   // the time the screen takes to come on, before the first gesture
    let t = 0, opIdx = 0, playing = false, started = false, visible = false, noteIdx = 0, posed = false;
    function reset() {
      t = 0; opIdx = 0; noteIdx = 0; clockSec = 6 * 3600 + 12; cursor = { r: G.line[0], c: G.line[1], on: false };
      clearAll(); pvAt = -1; switchAt = -1; surIdx = -1; ak = pk = null; actIdx = -1; handKey = screenKey = ''; house(0);
    }
    function advance(to) {
      while (opIdx < ops.length && ops[opIdx].t <= to) { ops[opIdx].fn(ops[opIdx].t); opIdx++; }
      while (noteIdx < notes.length && notes[noteIdx].t <= to) { if (live) live.textContent = notes[noteIdx].text; noteIdx++; }
    }
    function label() {
      if (!goKey) return;
      const again = t >= T_END && !posed;
      const [word, name] = TXT.key[playing ? 'pause' : again ? 'again' : started && t < T_END ? 'resume' : 'go'];
      goKey.classList.toggle('is-playing', playing);   // it plays by itself: the key steps back until there is something to start
      goKey.textContent = word;
      goKey.setAttribute('aria-label', name);
    }
    function draw(now) { drawScreen(t, now); drawTrail(t); drawHand(t); drawAsk(t); drawPostit(t); drawSur(t); }
    let needsFrame = 0;
    const kick = (n = 2) => { needsFrame = Math.max(needsFrame, n); wake(); };
    function frame(dt, now) {
      if (playing && lead > 0) lead -= dt;
      else if (playing) {
        t = Math.min(T_END, t + dt);
        advance(t);
        if (t >= T_END) { playing = false; label(); }
      }
      draw(playing ? now : 0);
    }
    jobs.push({ active: () => visible && (playing || needsFrame > 0), frame: (dt, now) => { if (needsFrame > 0) needsFrame--; frame(dt, now); } });
    function play() {
      if (t >= T_END) reset();
      posed = false; started = true; playing = true; label(); kick(); lit();
    }
    const lit = () => { canvas.__on = 1; actBox.classList.add('is-lit'); };
    function hold() { playing = false; label(); kick(); }
    // the journal is read aloud once somebody has pressed the key: a performance that starts by itself says nothing
    if (goKey) goKey.addEventListener('click', () => { if (live) live.setAttribute('aria-live', 'polite'); if (playing) hold(); else play(); });
    // the browser centres a focused control; at the foot of the stage that cuts the screen in half. When the whole stage
    // fits in the window, a keyboard arrival lands on it whole instead.
    const perfEl = $('.perf');
    if (goKey && perfEl) goKey.addEventListener('focus', () => {
      const r = perfEl.getBoundingClientRect(), top = mast ? mast.getBoundingClientRect().bottom : 0;
      if ((r.top < top || r.bottom > innerHeight) && r.height <= innerHeight - top) perfEl.scrollIntoView({ block: 'start', behavior: RM.matches ? 'auto' : 'smooth' });
    });
    // the programme's window covers the stage: the performance waits for it
    let heldByProg = false;
    if (prog && prog.showModal) {
      $('[data-prog-open]').addEventListener('click', () => { if (playing) { hold(); heldByProg = true; } });
      prog.addEventListener('us-closed', () => { if (heldByProg) { heldByProg = false; play(); } });
    }
    function poseEnd() { reset(); t = T_END; advance(t); switchAt = -1; started = true; posed = true; label(); draw(0); lit(); }

    async function init() {
      try { await Promise.all([document.fonts.load('20px VT323'), document.fonts.load('17px "Courier Prime"'), document.fonts.load('700 17px "Courier Prime"')]); } catch (e) { /* fall back to monospace */ }
      fontReady = true;
      layout(); compose(); reserve(); reset(); advance(0);
      if (RM.matches) poseEnd(); else draw(0);
      let rz = 0;
      const relay = () => {
        const was = phone, from = turns(), over = t >= T_END;
        layout(); compose(); reserve();
        // a phone turned on its side changes terminal: the performance goes on from the same moment, and what is over stays over
        const to = turns();
        let k = 0; while (k < from.length - 2 && from[k + 1] <= t) k++;
        const now = over ? T_END : to[k] + (t - from[k]) * (to[k + 1] - to[k]) / (from[k + 1] - from[k]);
        if (was !== phone) { reset(); noteIdx = notes.filter((n) => n.t <= now).length; advance(now); switchAt = -1; }
        t = now;
        draw(0); kick(2);
      };
      new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(relay); }).observe(term);
      watch(term, (v) => { visible = v; if (v) kick(2); });
      // phones: the screen comes on as it enters the window, so the house is not one empty black
      watch(term, (v, e) => { if (phone && e.intersectionRatio >= 0.1) lit(); }, 0.1);
      // it starts as soon as a good third of the screen is there: the house is dark, the screen comes on, then the first key
      watch(term, (v) => { if (v && !started && !RM.matches) { lead = 1; play(); } }, 0.35);
      RM.addEventListener('change', () => { if (RM.matches) { if (!started || !playing) poseEnd(); } });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }

  /* ---------- 4. The ticket: the date is typed on the stub, then it comes away. The answer is honest ---------- */
  const form = $('[data-form]');
  if (form) {
    const input = $('input', form), reply = $('[data-reply]', form), send = $('button', form), dateEl = $('[data-date]', form);
    // the correction has started: the error goes at the first key, it comes back only on a new send
    input.addEventListener('input', () => { if (input.hasAttribute('aria-invalid')) { input.removeAttribute('aria-invalid'); reply.textContent = ''; } });
    // phones: the ticket's foot can be under the window's edge, the answer is brought in
    const say = (s, el = reply) => { reply.style.minHeight = ''; reply.textContent = s; reply.style.minHeight = reply.offsetHeight + 'px'; el.scrollIntoView({ block: 'nearest', behavior: RM.matches ? 'auto' : 'smooth' }); };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.classList.contains('is-sent')) return;
      if (!input.checkValidity() || !/@[^@\s]+\.[^@\s.]{2,}$/.test(input.value.trim())) { input.setAttribute('aria-invalid', 'true'); input.focus({ preventScroll: true }); say(TXT.reply.bad, input); return; }
      input.removeAttribute('aria-invalid');
      say(TXT.reply.ok);
      form.classList.add('is-sent');
      input.readOnly = true; send.setAttribute('aria-disabled', 'true');
      const day = TXT.stub(new Date());
      if (RM.matches || !dateEl) { if (dateEl) dateEl.textContent = day; form.classList.add('is-torn'); return; }
      let i = 0;
      const key = () => { dateEl.textContent = day.slice(0, ++i); if (i < day.length) setTimeout(key, 46 + (i % 3) * 22); else setTimeout(() => form.classList.add('is-torn'), 380); };
      setTimeout(key, 260);
    });
  }
})();
