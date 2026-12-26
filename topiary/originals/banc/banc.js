// Banc : la page. Le banc (banc-school.js) a un sens : il tourne autour de la question ; quand elle est posée,
// il se sépare en autant de groupes que de pages à lire, puis se referme autour de la réponse.
import { createSchool, whenMono, P } from './banc-school.js';
import { monter as monterVerre, peindre as peindreVerre } from './banc-verre.js';
import { mountSplit } from './banc-split.js';

const NB = ' ';
const params = new URLSearchParams(location.search);
const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
const isReduced = () => RMQ.matches || params.has('rm');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
if (params.has('solo')) document.documentElement.classList.add('solo');

/* =====================================================================
   0. Les textes de l'interface, dans la langue de la page (index.html en français, en.html en anglais)
   Les questions (Q) et les passages cités (SOURCES) ont leurs deux langues sur place.
   ===================================================================== */
const LANG = document.documentElement.lang === 'fr' ? 'fr' : 'en';
const TEXTS = {
  fr: {
    ask: 'Posez votre question', askShort: 'Votre question',
    sendLabel: 'Envoyer la question', busyLabel: 'Recherche en cours',
    reading: (url) => `Lecture${NB}: ${url}`,
    tally: (read, kept) => `${read}${NB}pages lues, ${kept}${NB}retenues.`,
    source: (n) => `Source ${n}`,
    pause: ['Mettre l’animation en pause', 'Pause'], resume: ['Relancer l’animation', 'Relancer'],
    emptyQuestion: 'Écrivez une question, ou choisissez l’un des exemples juste au-dessus.',
    unknownQuestion: 'Cette démonstration répond à trois questions. Choisissez l’une d’elles juste au-dessus.',
    // les mots qui font reconnaître chacune des trois questions
    keys: [['espagne', 'espagnol'], ['allemagne', 'allemand'], ['facture']],
    mail: 'Votre adresse e-mail professionnelle', mailShort: 'Votre adresse e-mail',
    mailEmpty: 'Indiquez votre adresse e-mail pour recevoir l’accès.',
    mailBad: `Cette adresse semble incomplète. Exemple${NB}: nom@entreprise.fr.`,
    signup: 'Recevoir mon accès', signupDone: 'Merci',
    signupNote: `Merci. Banc est une marque fictive, conçue par Topiary${NB}: aucune donnée n’a été envoyée.`,
    noPage: (name) => `«${NB}${name}${NB}»${NB}: cette page n’existe pas.`,
  },
  en: {
    ask: 'Ask a question', askShort: 'Ask a question',
    sendLabel: 'Send the question', busyLabel: 'Searching',
    reading: (url) => `Reading: ${url}`,
    tally: (read, kept) => `${read}${NB}pages read, ${kept}${NB}kept.`,
    source: (n) => `Source ${n}`,
    pause: ['Pause the animation', 'Pause'], resume: ['Resume the animation', 'Resume'],
    emptyQuestion: 'Type a question, or pick one of the examples above.',
    unknownQuestion: 'This demo answers three questions. Pick one of them above.',
    keys: [['spain', 'spanish'], ['german'], ['invoice']],
    mail: 'Your work email', mailShort: 'Your work email',
    mailEmpty: 'Enter your email to get access.',
    mailBad: 'That address looks incomplete. Example: name@company.com.',
    signup: 'Get access', signupDone: 'Thanks',
    signupNote: 'Thanks. Banc is a fictional brand designed by Topiary, so no data was sent.',
    noPage: (name) => `The “${name}” page doesn’t exist.`,
  },
};
const T = TEXTS[LANG];

/* =====================================================================
   1. Les questions préparées
   Les faits et les adresses ont été vérifiés le 2026-10-22 ; les adresses
   dont l'identifiant exact n'est pas sûr sont écrites en fil d'Ariane.
   Espagne, relu sur boe.es le 2026-12-26 : 30 jours après la livraison, loi 3/2004
   consolidée, art. 4.1 (adresse en /con : le texte de 2004 partait de la facture) ;
   60 jours au plus par contrat, art. 4.3, écrit par la loi 11/2013, art. 33 (la loi
   15/2010 interdisait d'allonger) ; administrations, loi 9/2017, art. 198.4 : 30 jours
   après l'approbation de la livraison.
   Factures : l'article 36 de la loi 2026-534 du 25 juin 2026 porte de six à dix ans la
   conservation fiscale, pour les pièces dont le délai expire après le 1er janvier 2027 :
   d'ici là, six ans (service-public, 26 juin 2026 ; texte adopté n° 279, art. 9 undecies, II).
   Entre accolades : le fait trouvé. Il est écrit sur la page, puis vole prendre sa place dans la phrase.
   ===================================================================== */
const tie = (t) => t.replace(/(\d) (?=\p{L})/gu, `$1${NB}`);
const Q = {
  fr: [
    {
      q: `Quels sont les délais de paiement légaux en Espagne${NB}?`,
      reads: [
        { url: 'boe.es/eli/es/l/2004/12/29/3/con', line: `{30${NB}jours} après la livraison (loi${NB}3/2004)` },
        { url: 'boe.es/eli/es/l/2013/07/26/11', line: `{60${NB}jours} au plus par contrat (loi${NB}11/2013)` },
        { url: 'un blog juridique, article de 2009', line: `Écarté${NB}: article de 2009, antérieur au plafond de 60 jours`, off: true },
        { url: 'boe.es/eli/es/l/2017/11/08/9', line: `{30${NB}jours} pour une administration (loi${NB}9/2017)` },
      ],
      answer: [
        [`Entre entreprises, une facture se paie dans les {30${NB}jours} qui suivent la livraison.`, [1]],
        [`Un contrat peut allonger ce délai, sans dépasser {60${NB}jours}.`, [2]],
        [`Une administration paie sous {30${NB}jours}, une fois la livraison validée.`, [3]],
      ],
    },
    {
      q: `Combien de jours de congés payés en Allemagne${NB}?`,
      reads: [
        { url: 'gesetze-im-internet.de/burlg/__3.html', line: `{24${NB}jours} ouvrables par an (loi fédérale, article${NB}3)` },
        { url: 'un forum RH, sans date ni auteur', line: `Écarté${NB}: forum sans date ni auteur`, off: true },
        { url: 'boeckler.de › WSI › archives des conventions', line: `{30${NB}jours} dans la plupart des conventions (fondation Hans${NB}Böckler)` },
      ],
      answer: [
        [`La loi garantit {24${NB}jours} ouvrables par an, comptés sur six jours par semaine${NB}: 20 jours si vous travaillez du lundi au vendredi.`, [1]],
        [`La plupart des conventions collectives accordent {30${NB}jours}, soit six semaines.`, [2]],
      ],
    },
    {
      q: `Combien de temps faut-il garder ses factures en France${NB}?`,
      reads: [
        { url: 'legifrance.gouv.fr › Code de commerce › L123‑22', line: `{Dix${NB}ans} pour les pièces justificatives (Code de commerce, L123‑22)` },
        { url: 'un site de conseils, page de 2014', line: `Écarté${NB}: page de 2014 qui donne le délai fiscal de six${NB}ans, porté depuis à${NB}dix`, off: true },
        { url: 'legifrance.gouv.fr › Livre des procédures fiscales › L102 B', line: `{Dix${NB}ans} à partir du 1er${NB}janvier${NB}2027 (Livre des procédures fiscales, L102${NB}B)` },
      ],
      answer: [
        [`Gardez vos factures {dix${NB}ans}.`, [1, 2]],
        ['Le Code de commerce l’impose pour les pièces justificatives.', [1]],
        [`À partir du 1er${NB}janvier${NB}2027, le droit fiscal impose aussi dix${NB}ans.`, [2]],
      ],
    },
  ],
  en: [
    {
      q: 'What payment terms does Spanish law allow?',
      reads: [
        { url: 'boe.es/eli/es/l/2004/12/29/3/con', line: `{30${NB}days} after delivery (Law${NB}3/2004)` },
        { url: 'boe.es/eli/es/l/2013/07/26/11', line: `{60${NB}days} at most by contract (Law${NB}11/2013)` },
        { url: 'a 2009 article on a legal blog', line: 'Discarded: 2009 article that predates the 60‑day cap', off: true },
        { url: 'boe.es/eli/es/l/2017/11/08/9', line: `{30${NB}days} for public agencies (Law${NB}9/2017)` },
      ],
      answer: [
        [`Between businesses, an invoice is due within {30${NB}days} of delivery.`, [1]],
        [`A${NB}contract can extend that to {60${NB}days} at most.`, [2]],
        [`Public agencies must pay within {30${NB}days} of approving the delivery.`, [3]],
      ],
    },
    {
      q: 'How many paid vacation days do you get in Germany?',
      reads: [
        { url: 'gesetze-im-internet.de/burlg/__3.html', line: `{24${NB}days} a year for a six-day workweek (Federal Vacation Act, section${NB}3)` },
        { url: 'an HR forum, no date or author', line: 'Discarded: HR forum with no date or author', off: true },
        { url: 'boeckler.de › WSI › collective bargaining archive', line: `{30${NB}days} in most agreements (Hans${NB}Böckler Foundation)` },
      ],
      answer: [
        [`The law guarantees {24${NB}days} a year for a six-day workweek, which means 20 days if you work Monday through Friday.`, [1]],
        [`Most collective bargaining agreements grant {30${NB}days}, or six weeks.`, [2]],
      ],
    },
    {
      q: 'How long do you have to keep invoices in France?',
      reads: [
        { url: 'legifrance.gouv.fr › Commercial Code › L123‑22', line: `{Ten${NB}years} for supporting documents (French Commercial Code, L123‑22)` },
        { url: 'a 2014 page on an advice site', line: `Discarded: 2014 page that gives the six-year tax rule, since raised to${NB}ten`, off: true },
        { url: 'legifrance.gouv.fr › Tax Procedure Code › L102 B', line: `{Ten${NB}years} from January${NB}1, 2027 (French Tax Procedure Code, L102${NB}B)` },
      ],
      answer: [
        [`Keep your invoices for {ten${NB}years}.`, [1, 2]],
        ['The French Commercial Code requires it for supporting documents.', [1]],
        [`Starting January${NB}1, 2027, French tax law requires ten years too.`, [2]],
      ],
    },
  ],
}[LANG];

// What each group has in front of it: the passage, in the language of the page. On a phone the marked words stand alone:
// they must say the rule by themselves, its negation included. Read again on the source on 2026-12-26:
// Ley 3/2004, art. 4.1 ; Ley 11/2013, art. 33 (art. 4.3) ; Ley 9/2017, art. 198.4 ; § 3 BUrlG ; WSI-Tarifarchiv, 2026-06-16 ;
// L123-22 ; L102 B in its version of 2027-01-01 (law 2026-534, art. 36)
const PAGES = [
  [
    { lang: 'es', text: ['El plazo de pago que debe cumplir el deudor, si no hubiera fijado fecha o plazo de pago en el contrato, será de ', 'treinta días naturales después de la fecha de recepción', ' de las mercancías o prestación de los servicios […].'] },
    { lang: 'es', text: ['Los plazos de pago […] podrán ser ampliados mediante pacto de las partes sin que, ', 'en ningún caso, se pueda acordar un plazo superior a 60 días naturales', '.'] },
    null,
    { lang: 'es', text: ['La Administración tendrá la obligación de abonar el precio ', 'dentro de los treinta días siguientes a la fecha de aprobación', ' de las certificaciones de obra o de los documentos que acrediten la conformidad […] de los bienes entregados o servicios prestados […].'] },
  ],
  [
    { lang: 'de', text: ['(1) Der Urlaub beträgt jährlich ', 'mindestens 24 Werktage', '. (2) Als Werktage gelten alle Kalendertage, die nicht Sonn- oder gesetzliche Feiertage sind.'] },
    null,
    { lang: 'de', text: ['[…] liegt der Standard in Tarifverträgen […] ', 'bei 30 Tagen bezahltem Urlaub', ' pro Jahr.'] },
  ],
  [
    { lang: 'fr', text: ['Les documents comptables et ', `les pièces justificatives sont conservés pendant dix${NB}ans`, '.'] },
    null,
    { lang: 'fr', text: ['Les livres, registres, documents ou pièces […] ', `sont conservés pendant un délai de dix${NB}ans`, ' à compter […] de la date à laquelle les documents ou pièces ont été établis.'] },
  ],
];
// why the third page is set aside, in one word
const STAMPS = { fr: ['2009', 'Sans date', '2014'], en: ['2009', 'No date', '2014'] }[LANG];
Q.forEach((q, i) => q.reads.forEach((r, k) => { if (r.off) r.stamp = STAMPS[i]; else r.page = PAGES[i][k]; }));

/* =====================================================================
   2. La navigation : une barre de verre (en haut au bureau, en onglets sous le pouce
   au téléphone). La section en cours reçoit la plaque, qui glisse d'un renvoi à l'autre.
   ===================================================================== */
const top = $('#top');
const nav = $('.nav');
const plate = $('.nav-plate');
const navLinks = $$('.nav a');
const topCta = $('.top-cta');
const phone = matchMedia('(max-width: 600px)');
// la barre se densifie et se réduit au poisson une fois le hero quitté (pas pendant la démo)
const onScroll = () => top.classList.toggle('is-scrolled', scrollY > innerHeight * 0.45);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ----- la plaque : une goutte qui glisse. Son bord avant part vite, son bord arrière suit :
// elle s'étire pendant le trajet, puis se rassemble sur sa cible, sans jamais la dépasser.
const pl = { l: 0, r: 0, tl: 0, tr: 0, w: 0, raf: 0, last: 0, ready: false };
function drawPlate() {
  const w = Math.max(0, pl.r - pl.l), tw = Math.max(1, pl.tr - pl.tl);
  const squish = clamp((w / tw - 1) * 0.22, 0, 0.07);       // étirée, elle s'amincit à peine
  // sa largeur est celle de sa cible, posée une fois par trajet : l'étirement est une échelle, rien n'est repeint
  if (pl.w !== tw) { pl.w = tw; plate.style.width = `${tw}px`; }
  plate.style.transform = `translateX(${pl.l.toFixed(2)}px) scale(${(w / tw).toFixed(4)}, ${(1 - squish).toFixed(4)})`;
}
function stepPlate(now) {
  const dt = Math.min(0.05, (now - pl.last) / 1000);
  pl.last = now;
  const dir = Math.sign(pl.tl + pl.tr - pl.l - pl.r);
  const kl = 1 - Math.exp(-dt / (dir < 0 ? 0.07 : 0.11));
  const kr = 1 - Math.exp(-dt / (dir > 0 ? 0.07 : 0.11));
  pl.l += (pl.tl - pl.l) * kl;
  pl.r += (pl.tr - pl.r) * kr;
  if (Math.abs(pl.tl - pl.l) < 0.75 && Math.abs(pl.tr - pl.r) < 0.75) { pl.l = pl.tl; pl.r = pl.tr; drawPlate(); pl.raf = 0; return; }
  drawPlate();
  pl.raf = requestAnimationFrame(stepPlate);
}
let current = '';
function placePlate(instant) {
  const a = navLinks.find((l) => l.dataset.sec === current);
  const nb = nav.getBoundingClientRect();
  if (!a || !nb.width) return;
  const ab = a.getBoundingClientRect();
  pl.tl = ab.left - nb.left; pl.tr = ab.right - nb.left;
  if (instant || !pl.ready || isReduced()) {
    cancelAnimationFrame(pl.raf); pl.raf = 0;
    pl.l = pl.tl; pl.r = pl.tr; drawPlate();
    pl.ready = true; plate.classList.add('is-on');
    return;
  }
  if (!pl.raf) { pl.last = performance.now(); pl.raf = requestAnimationFrame(stepPlate); }
}
function setCurrent(id, instant) {
  if (id === current) return;
  current = id;
  navLinks.forEach((a) => {
    if (a.dataset.sec === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  placePlate(instant);
}

// ----- la section en cours, lue d'après la position de la page (pas de bande d'observation qui
// saute une section courte) ; suspendue pendant un trajet demandé par un clic
const sections = ['demo', 'sources', 'tarif'].map((id) => document.getElementById(id));
let lock = '', lockTimer = 0, spyRaf = 0;
function spyNow() {
  spyRaf = 0;
  if (lock) return;
  const y = scrollY + innerHeight * 0.4;
  let id = 'demo';
  for (const sec of sections) if (sec.offsetTop <= y) id = sec.id;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = 'tarif';
  setCurrent(id);
}
addEventListener('scroll', () => { if (!spyRaf) spyRaf = requestAnimationFrame(spyNow); }, { passive: true });
function unlock() { lock = ''; clearTimeout(lockTimer); spyNow(); }
for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, (e) => { if (lock && !(ev === 'keydown' && (e.key === 'Enter' || e.key === ' '))) unlock(); }, { passive: true });
addEventListener('scrollend', () => { if (lock) setTimeout(unlock, 60); });

// ----- les liens de la page : un seul trajet doux vers la cible, la plaque part au clic.
// Au clavier, le focus passe au titre de la section atteinte.
function targetY(el) {
  if (el.id === 'demo') return 0;
  // the title comes just under the bar: the margin above a section is not worth a part of the screen
  const offset = phone.matches ? 12 : top.querySelector('.bar').getBoundingClientRect().bottom + 30 - (el.matches('section') ? parseFloat(getComputedStyle(el).paddingTop) : 18);
  const max = document.documentElement.scrollHeight - innerHeight;
  return clamp(Math.round(el.getBoundingClientRect().top + scrollY - offset), 0, max);
}
function goTo(id, viaKeyboard) {
  const el = document.getElementById(id);
  if (!el) return;
  const sec = sections.find((x) => x.id === id || x.contains(el));
  if (sec) { lock = sec.id; setCurrent(sec.id); }
  const y = targetY(el);
  const smooth = !isReduced() && Math.abs(y - scrollY) > 2;
  scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
  clearTimeout(lockTimer);
  lockTimer = setTimeout(unlock, smooth ? 1600 : 50);
  if (viaKeyboard) {
    const h = el.matches('h1, h2') ? el : el.querySelector('h1, h2') || el;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.hasAttribute('data-nowhere') || a.classList.contains('skip')) return;
  const id = a.getAttribute('href').slice(1);
  if (!id || id.startsWith('src-') || !document.getElementById(id)) return;
  e.preventDefault();
  goTo(id, e.detail === 0);
});

// téléphone : la barre d'onglets se montre quand elle ne couvre pas la console
const consoleBox = $('.console'), workEl = $('#work');
// Safari (WebKit) peut exécuter ce module avant que banc.css s'applique : la page n'a pas encore sa mise en
// page, rien ne se mesure (la console semblait hors écran, les onglets entraient par-dessus les exemples)
const cssOn = () => document.readyState === 'complete' || getComputedStyle($('.hero')).position === 'relative';
let tabRaf = 0;
function tabBar() {
  tabRaf = 0;
  if (!phone.matches) { top.classList.add('is-in'); return; }
  if (!cssOn()) return;
  const barTop = innerHeight - 84;
  const r = consoleBox.getBoundingClientRect();
  // while the pages are being read, the whole screen is theirs; an answer longer than the screen keeps it until the first scroll
  const reading = workEl.classList.contains('is-pages') || (workEl.classList.contains('is-reply') && scrollY < 24 && geo && box($('#next'))[3] + lift.c > barTop);
  top.classList.toggle('is-in', (r.bottom < barTop - 12 && !reading) || r.top > innerHeight);
}
addEventListener('scroll', () => { if (!tabRaf) tabRaf = requestAnimationFrame(tabBar); }, { passive: true });
addEventListener('resize', tabBar);
addEventListener('load', tabBar);
phone.addEventListener('change', tabBar);
tabBar();

setCurrent('demo', true);
new ResizeObserver(() => placePlate(true)).observe(nav);
document.fonts.ready.then(() => placePlate(true));
phone.addEventListener('change', () => placePlate(true));

// le formulaire est à l'écran : l'action de la barre s'efface (une seule action à la fois)
new IntersectionObserver((es) => { topCta.classList.toggle('is-quiet', es[0].isIntersecting); }, { threshold: 0.2 }).observe($('#signup'));

/* =====================================================================
   3. The school and the demo
   Asked, the question takes the top of the stage. The school splits into as many groups as there are pages to read;
   each one circles its page. The outdated page is set aside. The numbered cells then fly from the pages to the end of
   the sentence they support, and the school closes around the answer.
   ===================================================================== */
const hero = $('.hero');
const canvas = $('.school');
const form = $('#ask-form');
const input = $('#q');
const send = $('#send');
const titleEl = $('#titre');
const ledeEl = $('.lede');
const askEl = $('.ask');
const nowEl = $('#now');
const answerEl = $('#answer');
const pagesEl = $('#pages');
const readsEl = $('#reads');
const pauseBtn = $('#pause');
const exampleBtns = $$('.examples button');
const consoleEl = $('.console');
const root = document.documentElement;

let school = null;
const makeSchool = () => createSchool(canvas, {
  count: (W, H) => (W >= 1024 ? clamp(Math.round(290 * Math.sqrt((W * H) / 1296000)), 230, 420) : W >= 601 ? 190 : 46),
  size: (W, H) => (W >= 1024 ? clamp(H * 0.148, 118, 176) : W >= 601 ? 112 : 104),
});

let running = !isReduced() && !params.has('fige');
let paused = false;
let visible = true;
let run = 0;                                    // token of the question being answered
let stage = 'idle';                             // idle, note, pages, reply
const lift = { t: 0, c: 0, k: 1, f: 0 };              // where the title and the console go once a question is asked

// a box in hero px, as laid out: the transforms are left out, so nothing depends on a movement in progress
function box(el) {
  let x = 0, y = 0;
  for (let e = el; e && e !== hero; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  return [x, y, x + el.offsetWidth, y + el.offsetHeight];
}
// the answer itself: from the count of the pages to the last line, without the room around it
function replyBox() { const a = box(nowEl), b = box(stage === 'note' ? nowEl : $('#next')); return [a[0], a[1], a[2], b[3]]; }
const grow = (r, p, q = p) => [r[0] - p, r[1] - q, r[2] + p, r[3] + q];
const asked = () => stage === 'pages' || stage === 'reply';

let geo = null;
function measure() {
  const W = hero.clientWidth, H = hero.clientHeight, small = phone.matches;
  const t = box(titleEl), l = box(ledeEl), c = box(consoleEl);
  const bar = small ? 62 : $('.bar').offsetTop + $('.bar').offsetHeight;
  const fs = parseFloat(getComputedStyle(titleEl).fontSize);
  const range = document.createRange(); range.selectNodeContents(titleEl);
  const k = Math.min(1, (small ? 27 : clamp(W * 0.032, 34, 50)) / fs), th = t[3] - t[1];
  const y0 = bar + (small ? 6 : clamp(H * 0.022, 14, 26));
  lift.k = k; lift.t = y0 - t[1]; lift.c = Math.round((small ? y0 : y0 + th * k + 18) - c[1]);      // on a phone the title gives its place
  lift.f = small ? $('.examples').offsetHeight : 0;
  // the width of the words, not of the box: the title is centred on the desktop, at the left on a phone
  const s = titleEl.getBoundingClientRect(), r = range.getBoundingClientRect(), z = s.width / (t[2] - t[0]) || 1;
  const words = [t[0] + (r.left - s.left) / z, t[1], t[0] + (r.right - s.left) / z, t[3]];
  geo = { W, H, small, bar, title: words, lede: l, console: c, th };
  askEl.style.setProperty('--lift-k', k.toFixed(4)); askEl.style.setProperty('--lift-t', `${lift.t}px`); askEl.style.setProperty('--lift-c', `${lift.c}px`); hero.style.setProperty('--fold', `${lift.f}px`);
  workEl.style.setProperty('--room', `${Math.max(0, Math.round((small ? innerHeight - 24 : Math.min(H, Math.max(innerHeight, 700))) - (c[3] + lift.c)))}px`);
}

// the calm places: the school fades out before it reaches a word. Eight places, each one glides when the stage changes
const OFF = (r) => [...r, 1, 60];
function calm() {
  const { small, W } = geo, up = asked(), dy = up ? lift.c : 0, f = small ? 26 : 62;
  const t = geo.title, th = geo.th;
  const title = up ? (small ? [0, 0, W, 56]
    : [W / 2 - (t[2] - t[0]) / 2 * lift.k, t[1] + lift.t, W / 2 + (t[2] - t[0]) / 2 * lift.k, t[1] + lift.t + th * lift.k])
    : [t[0], t[1] + th * 0.14, t[2], t[3] - th * 0.06];
  const c = geo.console, con = [c[0], c[1] + dy, c[2], c[3] + dy];
  const l = geo.lede;
  const gap = [Math.min(l[0] + 40, c[0] + 60), l[1] + 6, Math.max(l[2] - 40, c[2] - 60), c[1] + 6];
  const wb = stage === 'pages' ? box(pagesEl) : replyBox(), rep = [wb[0], wb[1] + dy, wb[2], wb[3] + dy];
  const bar = small ? [0, 0, W, 56] : grow(box0($('.bar')), 6);
  return [
    [...title, 0, f], up ? OFF(gap) : [...gap, 0, f], [...grow(con, -13), 0, 12],
    stage === 'reply' || stage === 'note' ? [...grow(rep, small ? 2 : 10, 0), 0, small ? 24 : 46] : OFF(rep),
    [...bar, 0, small ? 14 : 16],
  ];
}
// the bar is fixed: at the top of the page its place in the hero is its place on the screen
function box0(el) { const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }

/* ---------- where the school swims ---------- */
function idleMill() {
  const { W, H, small, console: c } = geo;
  if (small) { const t = geo.title[1]; return { cx: W / 2, cy: 56 + (t - 56) * 0.47, rx: W * 0.37, ry: (t - 56) * 0.27, rz: 130, thick: 1.15, size: 1 }; }
  const ry = Math.min(H * 0.37, innerHeight * 0.39), near = listening ? 0.9 : 1;
  const cy = clamp((c[1] + c[3]) / 2 + 8, ry + 30, H - ry - 46);
  return { cx: W / 2, cy, rx: Math.min((W / 2 - 30) / 1.27, Math.max(W * 0.4, (c[2] - c[0]) * 0.62)) * near, ry: ry * near, rz: 330, speed: listening ? 1.35 : 1 };
}
function pageMills() {
  const { small, W } = geo, li = $$('.page', pagesEl);
  return li.map((el, i) => {
    const b = box(el), w = b[2] - b[0], h = b[3] - b[1], cy = (b[1] + b[3]) / 2 + lift.c;
    // on a phone the pages are stacked: each group turns at the right edge of its own
    if (small) return el.matches('.is-old.is-read') ? { cx: W + 160, cy: cy - lift.f, rx: 60, ry: 30, rz: 60, size: 0.6, speed: 2 }
      : { cx: b[2] + 8, cy: cy - lift.f, rx: 40, ry: h / 2 + 4, rz: 70, thick: 0.8, size: 0.6, speed: 1.1, dir: i % 2 ? 1 : -1 };
    const gap = li.length > 1 ? (box(li[1])[0] - b[2]) || 60 : 120;
    if (el.matches('.is-old.is-read')) return { cx: (b[0] + b[2]) / 2, cy: geo.H + 190, rx: w * 0.8, ry: 60, rz: 120, size: 0.6, speed: 2 };
    return { cx: (b[0] + b[2]) / 2, cy: cy + 4, rx: w / 2 + clamp(gap * 0.5, 26, 74), ry: h / 2 + 52, rz: 190, z: -40, thick: 0.62, size: clamp(w / 400, 0.56, 0.8), speed: 1.25, sq: 0.62 };
  });
}
function replyMill() {
  const { W, H, small, console: c } = geo, b = replyBox(), w = b[2] - b[0];
  if (small) return { cx: W / 2, cy: b[3] + lift.c + 74, rx: W * 0.42, ry: 30, rz: 110, thick: 1.1, size: 0.92 };
  // the near side passes under the last line, the far side behind the question
  const low = Math.max(b[3] + lift.c + 74, H - 66), high = (c[1] + c[3]) / 2 + lift.c + 30, ry = (low - high) / 2;
  return { cx: W / 2, cy: (low + high) / 2, rx: Math.min((W / 2 - 30) / 1.2, w / 2 + clamp(W * 0.115, 90, 230)), ry, rz: 250, thick: 0.7, size: 0.86, sq: 0.78 };
}

function aim(opts) {
  if (!school || !geo) return;
  if (stage === 'pages') return school.set(pageMills(), opts);
  school.set([{ dir: -1, ...(stage === 'reply' ? replyMill() : idleMill()) }], opts);
}
function layout(opts) {
  if (!cssOn()) return;
  measure();
  if (!school) return;
  school.resize(geo.W, geo.H);
  school.st.foot = asked() ? 40 : phone.matches ? 30 : 90;
  school.st.rects = calm();
  aim(opts);
}

/* ---------- the loop: every frame the screen can show, stopped off screen, in a hidden tab and on pause ---------- */
let last = 0, raf = 0, nextWave = 0, side = 0;
function loop(now) {
  raf = 0;
  if (!running || paused || !visible || document.hidden) { last = 0; return; }
  raf = requestAnimationFrame(loop);
  if (!last) { last = now; return; }
  const dt = Math.min(now - last, 40) / 1000;
  last = now;
  school.step(dt);
  school.render();
  // now and then a turn runs through the school, from one side to the other
  if (school.st.t > nextWave && !school.st.entry && stage !== 'pages') {
    if (nextWave) { side ^= 1; school.wave(side ? geo.W : 0, geo.H * 0.62, { speed: geo.W * 0.62 }); }
    nextWave = school.st.t + 6.5 + 2.5 * ((school.st.t * 7.3) % 1);
  }
}
let raised = false;                             // nothing is drawn before the entrance: under the curtain the water stays empty
function wake() { if (school && raised && running && !paused && visible && !document.hidden && !raf) raf = requestAnimationFrame(loop); }

let listening = false;
function wire() {
  let wide = hero.clientWidth;
  // a new width: other line breaks, so the marked lines and the height of the answer are measured again
  const refit = () => { makeRoom(); if (stage === 'pages') for (const p of $$('.page-text', pagesEl)) highlight(p, p.querySelector('mark'), 0); };
  new ResizeObserver(() => {
    if (!cssOn() || !begun) return;
    if (asked() && hero.clientWidth !== wide) requestAnimationFrame(refit);
    wide = hero.clientWidth;
    layout({ rate: 6 });
    if (!running || paused) still();
  }).observe(hero);
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; pauseShown('hero', es[0].intersectionRatio > 0.3); wake(); }, { threshold: [0, 0.3] }).observe(hero);
  document.addEventListener('visibilitychange', wake);
  // the school listens: under the pointer and while you write, it closes in on the question
  let hovering = false;
  const listen = () => {
    const v = hovering || document.activeElement === input;
    if (v === listening) return;
    listening = v;
    if (stage === 'idle' && geo) aim({ rate: 1.6 });
  };
  consoleEl.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovering = true; listen(); } });
  consoleEl.addEventListener('pointerleave', () => { hovering = false; listen(); });
  consoleEl.addEventListener('focusin', listen);
  consoleEl.addEventListener('focusout', () => setTimeout(listen, 0));
  // the characters are set in JetBrains Mono: drawn again when the font is there
  whenMono(() => { school.font(); if (begun && (!running || paused)) school.render(); });
  school.back = () => { if (!running || paused) still(); };
}
// one still image, once the programs are compiled
function still(sec = 0) {
  if (!school) return;
  school.snap();
  if (sec) school.settle(sec);
  (function draw(n) { if (!school.render() && n < 200) setTimeout(draw, 30, n + 1); })(0);
}

// the opening waits for the portfolio's curtain when there is one (same exchange as the other landings)
let begun = false;
function cue(go) {
  if (parent === window) { go(); return; }
  let held = false, ended = false;
  const done = () => { if (ended) return; ended = true; removeEventListener('message', on); go(); };
  function on(e) {
    const k = e.source === parent && e.data && e.data.type;
    if (k === 'portfolio:hold' && !held) { held = true; setTimeout(done, 4000); } else if (k === 'portfolio:reveal') done();
  }
  addEventListener('message', on);
  try { parent.postMessage({ type: 'landing:hello' }, '*'); } catch (e) { done(); }
  setTimeout(() => { if (!held) done(); }, 150);
}
// the first demonstration needs layers and type sizes the page has not painted yet: they are painted once before the
// entrance, at an opacity no one can see, so its first pages open without a held frame
let rehearsed = false;
function rehearse() {
  if (stage !== 'idle' || workEl.classList.contains('is-warm')) { rehearsed = true; return; }
  workEl.setAttribute('aria-hidden', 'true');
  build(Q[2]);
  workEl.classList.add('is-warm');
  for (const p of $$('.page-text', pagesEl)) highlight(p, p.querySelector('mark'), 700);
  const end = () => {
    if (rehearsed) return;
    rehearsed = true;
    if (stage === 'idle') for (const e of [pagesEl, answerEl, readsEl, nowEl]) e.textContent = '';
    workEl.classList.remove('is-warm'); workEl.removeAttribute('aria-hidden');
  };
  let n = 0;
  (function frame() { if (++n > 3) end(); else requestAnimationFrame(frame); })();
  setTimeout(end, 400);
}
function begin() {
  if (!cssOn()) { addEventListener('load', begin, { once: true }); return; }
  begun = true;
  try { school = makeSchool(); } catch (e) { console.warn('banc', e); }
  if (!school) { canvas.remove(); pauseBtn.hidden = true; layout(); return; }
  wire();
  layout({ now: true });
  school.seat();
  if (!running) { raised = true; still(2); return; }
  // the two other schools open WebGL now, while nothing moves: opening it later would hold a scroll
  setTimeout(() => splitScene?.warm(), 0); setTimeout(footSea.warm, 0); setTimeout(rehearse, 0);
  if (root.classList.contains('is-twin') || scrollY > innerHeight * 0.5) { raised = true; school.settle(1); wake(); auto(); return; }
  (function go(n) {
    // compiled off the main thread where the browser can: the page is already readable meanwhile
    if ((!school.prepare() || !rehearsed) && n < 300) { setTimeout(go, 16, n + 1); return; }
    cue(() => { raised = true; school.enter(P('entree', 1.5)); wake(); auto(); });
  })(0);
}

// a single pause for the whole page: it sits in the section whose school is on screen, so it never covers another text
const pauseFns = [], schools = new Set(), PAUSE_IN = { hero, split: $('.split'), foot: $('.foot') };
function pauseShown(name, on) {
  if (on) schools.add(name); else schools.delete(name);
  const [first] = schools;
  if (first && !PAUSE_IN[first].contains(pauseBtn)) PAUSE_IN[first].append(pauseBtn);
}
function setPaused(v) {
  paused = v;
  pauseBtn.setAttribute('aria-pressed', String(paused));
  $('.pause-long', pauseBtn).textContent = (paused ? T.resume : T.pause)[0];
  $('.pause-short', pauseBtn).textContent = (paused ? T.resume : T.pause)[1];
  wake();
  pauseFns.forEach((fn) => fn(paused));
}
pauseBtn.addEventListener('click', () => {
  stopAuto(); setPaused(!paused);
  if (paused && asked() && !workEl.classList.contains('is-done')) { run++; finish(current0); }       // nothing goes on moving: the whole answer, at once
});
if (isReduced()) pauseBtn.hidden = true;
RMQ.addEventListener('change', () => { running = !isReduced(); pauseBtn.hidden = !running || !school; if (running) wake(); else { run++; if (asked()) finish(current0); else still(1); } });

// ----- the send button: empty, ready, at work
function setBusy(on) {
  send.classList.toggle('is-busy', on);
  send.setAttribute('aria-label', on ? T.busyLabel : T.sendLabel);
  workEl.toggleAttribute('aria-busy', on);
}
function syncSend() { send.dataset.empty = String(!input.value.trim()); }

const wait = (ms, tok) => new Promise((res, rej) => setTimeout(() => (tok === run ? res() : rej('stop')), Math.max(0, ms)));
function fit() { input.style.height = 'auto'; input.style.height = `${input.scrollHeight}px`; }
function setQ(v) { input.value = v; fit(); syncSend(); }
// the question writes itself in a field that already has its final height: nothing moves under it
function typeField(text, ms, tok) {
  setQ(text);
  const hgt = input.style.height;
  form.classList.add('is-typing');
  input.value = ''; input.style.height = hgt;
  const t0 = performance.now();
  return new Promise((res, rej) => {
    (function key(now) {
      if (tok !== run) { form.classList.remove('is-typing'); rej('stop'); return; }
      const p = clamp((now - t0) / ms, 0, 1), n = Math.round(p * text.length);   // a frame can carry a time from before the start
      if (input.value.length !== n) { input.value = text.slice(0, n); input.style.height = hgt; }
      if (p < 1) requestAnimationFrame(key); else { form.classList.remove('is-typing'); syncSend(); res(); }
    })(t0);
  });
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
// a passage is marked by one band per line, under the words, drawn at the speed of a pen: only transforms move
function highlight(p, mk, ms) {
  p.querySelectorAll('.hl').forEach((e) => e.remove());
  const b = p.getBoundingClientRect(), lines = [];
  for (const r of mk.getClientRects()) {
    const l = lines[lines.length - 1];
    if (l && Math.abs(l.top - r.top) < 4) l.right = r.right; else if (r.width > 1) lines.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  }
  const sum = lines.reduce((a, l) => a + l.right - l.left, 0) || 1;
  let s = 0;
  p.classList.add('has-hl');
  p.append(...lines.map((l) => {
    const e = el('span', 'hl'), d = (ms * (l.right - l.left)) / sum;
    e.style.cssText = `left:${l.left - b.left}px;top:${l.top - b.top}px;width:${l.right - l.left}px;height:${l.bottom - l.top}px;--d:${Math.round(d)}ms;--s:${Math.round(s)}ms`;
    s += d;
    return e;
  }));
}
function refLink(n) {
  const a = el('a', 'ref ref--link w', String(n));
  a.href = `#src-${n}`;
  a.setAttribute('aria-label', T.source(n));
  const li = () => document.getElementById(`src-${n}`);
  for (const [ev, on] of [['mouseenter', 1], ['mouseleave', 0], ['focus', 1], ['blur', 0]]) a.addEventListener(ev, () => li()?.classList.toggle('lit', !!on));
  a.addEventListener('click', (e) => { e.preventDefault(); li()?.scrollIntoView({ block: 'nearest', behavior: isReduced() ? 'auto' : 'smooth' }); });
  return a;
}
const tally = (item) => T.tally(item.reads.length, item.reads.filter((r) => !r.off).length);

// { } holds the found fact. The box .fact keeps its place in the line, .f is what moves
const plain = (t) => tie(t.replace(/[{}]/g, ''));
function factEl(text, cls) { const e = el('span', cls); e.append(el('span', 'f', text)); return e; }
// on its page the fact already carries its number on its right, as in the sentence: the pair flies as it will land
function verdict(line, cell) {
  const [, fact, after] = /^\{(.+?)\} (.*)$/.exec(line) || [], found = el('span', 'found'), e = el('span', 't');
  if (!fact) { e.textContent = tie(line); return [cell, e]; }
  cell.setAttribute('aria-hidden', 'true');
  found.append(factEl(fact, 'fact'), cell);
  e.append(found, ' ', tie(after));
  return [e];
}
// the pages and the whole answer are laid out at once, out of sight: every place is final before anything plays
function build(item) {
  for (const e of [pagesEl, answerEl, readsEl]) e.textContent = '';
  nowEl.classList.remove('is-note'); nowEl.textContent = tally(item);
  pagesEl.style.setProperty('--n', item.reads.length);
  let n = 0;
  const pages = item.reads.map((r, i) => {
    const num = r.off ? '×' : String(++n), li = el('li', r.off ? 'page is-old' : 'page');
    li.style.setProperty('--i', i);
    li.append(el('p', 'page-url', r.url));
    if (r.page) {
      const [before, mark, after] = r.page.text, p = el('p', 'page-text');
      p.lang = r.page.lang;
      p.append(before, el('mark', '', mark), after);
      li.append(p);
    } else li.append(el('p', 'page-stamp', r.stamp));
    const cell = el('span', r.off ? 'ref ref--off' : 'ref', num), end = el('p', 'page-end');
    end.append(...verdict(r.line, cell));
    li.append(end);
    pagesEl.append(li);
    // the same line, for the list under the answer
    const row = el('li', r.off ? 'off' : ''); if (!r.off) row.id = `src-${n}`;
    const c2 = el('span', r.off ? 'ref ref--off' : 'ref', num); c2.setAttribute('aria-hidden', 'true');
    row.append(c2, el('span', 't', plain(r.line)));
    readsEl.append(row);
    return { li, cell, fact: $('.fact', end), row, r };
  });
  const kept = pages.filter((p) => !p.r.off);
  const sentences = item.answer.map(([sentence, refs], i) => {
    const t = (i ? ' ' : '') + tie(sentence), cut = t.lastIndexOf(' '), words = [];
    let fact = null;
    const word = (w, into) => {
      const m = /^\{(.+)\}(.*)$/.exec(w);
      if (!m) { const sp = el('span', 'w', w); into.append(sp); words.push(sp); return; }
      fact = factEl(m[1], 'w fact');
      const nw = el('span', 'nw'), rest = el('span', 'w', m[2]);      // its comma stays with it
      nw.append(fact, rest); into.append(nw); words.push(fact, rest);
    };
    for (const w of t.slice(0, cut + 1).split(/(?<= )/)) word(w, answerEl);
    const tail = el('span', 'nw'), lastW = t.slice(cut + 1), dot = lastW.endsWith('.') ? '.' : '';
    word(dot ? lastW.slice(0, -1) : lastW, tail);
    const refEls = refs.map((k) => { const a = refLink(k); tail.append(a); return { a, page: kept[k - 1] }; });
    const dotEl = el('span', 'w', dot); tail.append(dotEl);
    answerEl.append(tail);
    return { words, fact, refEls, dotEl };
  });
  return { pages, sentences };
}
function show(name) {
  stage = name;
  workEl.classList.remove('is-warm'); workEl.removeAttribute('aria-hidden');
  hero.classList.toggle('is-asked', asked());
  workEl.classList.toggle('is-on', name !== 'idle');
  workEl.classList.toggle('is-pages', name === 'pages');
  workEl.classList.toggle('is-reply', name === 'reply' || name === 'note');
  if (name !== 'reply') workEl.classList.remove('is-done');
  makeRoom();
  tabBar();
}
// on a phone the answer can be longer than the screen: the hero makes room for it, below what is seen
function makeRoom() {
  hero.style.minHeight = '';
  if (asked()) {
    measure();
    const need = Math.ceil(geo.console[3] + lift.c + Math.max(pagesEl.offsetHeight, replyBox()[3] - box(workEl)[1] + (phone.matches ? 190 : 116)));
    if (need > hero.clientHeight + 1) hero.style.minHeight = `${need}px`;
  }
}

// What a page has found leaves it, its highlight and its number with it, and takes its place in the sentence: along the
// foot of the answer first, then up into its line, so it never crosses a word. `from` is a box in hero px, `k` the size
// it starts at, `low` how long it stays down, `dock` where it stops when that is not its own place
const trip = (from, home) => clamp(620 + Math.hypot(from[0] - home[0], from[1] - home[1]) * 0.34, 680, 940);
function fly(node, from, home, k, delay, duration, low, dock = [0, 0]) {
  const dx = from[0] - home[0] - dock[0], dy = (from[1] + from[3] - home[1] - home[3]) / 2 - dock[1], steps = 28, frames = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, e = t < 0.42 ? 0.42 * Math.pow(t / 0.42, 2.6) : 1 - 0.58 * Math.pow((1 - t) / 0.58, 3.4), q = 1 - e;
    const x = dock[0] + dx * (q * q + 0.3 * q * e), y = dock[1] + dy * (q * q + low * q * e);
    frames.push({ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(1 + (k - 1) * q).toFixed(4)})` });
  }
  return node.animate(frames, { duration, delay, fill: dock[0] || dock[1] ? 'both' : 'backwards' });
}
const fs = (e) => parseFloat(getComputedStyle(e).fontSize);

// the final state, all at once
let current0 = null;
function finish(item) {
  if (!item) return;
  current0 = item;
  build(item);
  form.classList.remove('is-typing'); setQ(item.q); setBusy(false);
  for (const w of $$('.w', answerEl)) w.classList.add('on');
  show('reply'); workEl.classList.add('is-done');
  layout({ rate: 3 });
  if (!school) return;
  regroup();
  if (!running || paused) { school.set(school.mills.map((m) => ({ ...m.to, dir: m.dir })), { now: true }); still(1.5); }
}
// everyone in one school again
function regroup() { for (const f of school.fish) { f.g = 0; f.dimTo = 1; } school.seat(); }

const top0 = () => { if (scrollY > 2) scrollTo({ top: 0, behavior: isReduced() ? 'auto' : 'smooth' }); };
async function ask(idx, typed) {
  const tok = ++run, item = Q[idx], again = asked();
  current0 = item;
  exampleBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.q) === idx)));
  top0();
  if (isReduced() || !school || paused) { finish(item); return; }
  try {
    setBusy(true);
    if (again) { workEl.classList.add('is-leaving'); await wait(220, tok); }
    const { pages, sentences } = build(item);
    setQ(item.q);                                    // the field takes its height before anything is measured
    workEl.classList.remove('is-leaving', 'is-reading');
    show('pages');
    for (const p of $$('.page-text', pagesEl)) highlight(p, p.querySelector('mark'), 700);
    const t0 = performance.now(), at = (ms) => wait(t0 + ms - performance.now(), tok);
    if (!typed) typeField(item.q, 560, tok).catch(() => {});
    // the school turns as one, then splits: from left to right, one group per page
    school.wave(geo.W / 2, geo.console[1], { speed: 1700, amp: 1.1, len: 0.6 });
    await at(again ? 60 : 300);
    layout({ rate: 5 });
    {
      const order = [...school.fish].sort((a, b) => a.x - b.x), k = pages.length;
      order.forEach((f, i) => { f.g = Math.min(k - 1, Math.floor(i * k / order.length)); f.dimTo = 1; });
      school.seat(); school.rush(1);
    }
    workEl.classList.add('is-reading');              // the pages open, their passages are marked (banc.css)
    // each group gives its verdict; the outdated page loses its readers
    for (let i = 0; i < pages.length; i++) {
      await at(2250 + i * 210);
      pages[i].li.classList.add('is-read');
      if (pages[i].r.off) { aim({ rate: 1.5 }); school.rush(0.7, i); school.dim(i, 0); }
      else school.rush(0.25, i);
    }
    await at(4150);
    // the pages step back, the school closes around the place of the answer. One gesture: each fact leaves its page and
    // takes its place; the sentence is then written around what was found
    show('reply');
    const flights = sentences.flatMap((s) => (s.fact ? s.refEls.map(({ a, page }, n) => ({ s, a, page, n })) : []));
    const size = flights.length ? fs(flights[0].page.fact) / fs(flights[0].s.fact) : 1;
    const places = flights.map(({ s, a, page }) => [box(page.fact), box(s.fact), box(page.cell), box(a)]);
    let landed = 0;
    flights.forEach(({ s, a, page, n }, i) => {
      // they leave almost together and land one after the other
      const [pf, sf, pc, sc] = places[i], ms = trip(pf, sf), delay = Math.max(i * 60, landed + 130 - ms);
      const low = pf[0] < sf[0] - 40 ? 1.1 : 1.8;           // from the left it rises sooner: it clears the next page
      landed = s.lands = delay + ms;
      let f = $('.f', s.fact);
      if (n) { f = f.cloneNode(true); f.classList.add('f--too'); f.setAttribute('aria-hidden', 'true'); s.fact.append(f); }
      s.fact.classList.add('on', 'is-held'); a.classList.add('on', 'is-held');
      page.li.classList.add('is-taken');
      const fact = fly(f, pf, sf, size, delay, ms, low);
      // the number stays at the side of its fact; when the sentence goes on, it leads the words to the end of the line
      const beside = Math.abs(sc[1] - sf[1]) < 20 && sc[0] > sf[2] - 4 && sc[0] < sf[2] + 60;
      const dock = beside ? [0, 0] : [sf[2] + 0.34 * fs(a) - sc[0], (sf[1] + sf[3] - sc[1] - sc[3]) / 2];
      const pair = fly(a, pc, sc, fs(page.cell) / fs(a), delay, ms, low, dock);
      if (!beside) s.lead = (rest) => {
        // down to its line first, then along it, ahead of the words
        const d = clamp(rest, 260, 900), path = [];
        for (let i = 0; i <= 20; i++) { const u = i / 20, q = 1 - u * u * (3 - 2 * u), e = 1 - q; path.push({ transform: `translate(${(dock[0] * (q * q + 1.7 * q * e)).toFixed(1)}px, ${(dock[1] * (q * q * q)).toFixed(1)}px)` }); }
        a.animate(path, { duration: d });
        pair.cancel();
        return performance.now() + d - 80;
      };
      // a second page brings the same words: they fall on the first ones, and the mark deepens
      if (n) fact.onfinish = () => { f.remove(); s.fact.classList.add('is-twice'); };
    });
    nowEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: phone.matches ? 440 : 160, fill: 'backwards' });
    pages.forEach((p, i) => p.row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 760 + i * 90, fill: 'backwards' }));
    layout({ rate: 3.4 });
    regroup(); school.rush(0.85, 0);
    await at(4400);
    for (const s of sentences) {
      const beat = (w) => 16 + w.textContent.length * 4.2;
      let home = 0;
      for (const [i, w] of s.words.entries()) {
        if (w === s.fact) {                              // the sentence waits for its fact, then goes on from it
          await at(4150 + s.lands - 110);
          if (s.lead) home = s.lead(s.words.slice(i + 1).reduce((t, x) => t + beat(x) + 4, 0));
        } else { w.classList.add('on'); await wait(beat(w), tok); }
      }
      if (home > performance.now()) await wait(home - performance.now(), tok);
      for (const { a } of s.refEls) a.classList.add('on');
      s.dotEl.classList.add('on');
      await wait(150, tok);
    }
    workEl.classList.add('is-done');
    setBusy(false);
  } catch (e) {
    if (e !== 'stop') throw e;
  }
}
// back to the open question
function home() {
  run++;
  setBusy(false); form.classList.remove('is-typing');
  exampleBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  if (stage === 'idle') return;
  show('idle');
  layout({ rate: 2.6 });
  if (school) { regroup(); school.rush(0.5); if (!running || paused) still(1.5); }
}
function note(text) {
  home();
  for (const e of [pagesEl, answerEl, readsEl]) e.textContent = '';
  nowEl.textContent = text; nowEl.classList.add('is-note');
  show('note');
  if (school) { layout({ rate: 3 }); if (!running || paused) still(); }
}

// ----- one reading by itself, after three quiet seconds, once. The first gesture ends it
let autoTimer = 0, autoOn = false;
const GESTURES = ['pointerdown', 'wheel', 'keydown', 'touchstart'];
function stopAuto(e) {
  clearTimeout(autoTimer);
  GESTURES.forEach((n) => removeEventListener(n, stopAuto, true));
  removeEventListener('scroll', moved);
  if (!autoOn) return;
  autoOn = false;
  if (e && e.target.closest && e.target.closest('.examples, .send')) return;      // this gesture asks something itself
  if (e && e.target === input) { input.value = ''; fit(); syncSend(); home(); return; }
  if (asked() && !workEl.classList.contains('is-done')) { run++; finish(current0); }
}
function moved() { if (scrollY > 24) stopAuto(); }
function auto() {
  if (params.has('sansauto') || asked() || root.classList.contains('is-twin') || !running) return;
  GESTURES.forEach((n) => addEventListener(n, stopAuto, { capture: true, passive: true }));
  addEventListener('scroll', moved, { passive: true });
  const again = () => { autoTimer = setTimeout(play, P('auto', 4500)); };
  function play() {
    if (document.hidden || paused || scrollY > 24 || document.activeElement === input || input.value || asked()) { if (!asked() && !input.value) again(); return; }
    autoOn = true;
    ask(2).then(() => { autoOn = false; });          // two laws say ten years, an old page says six
  }
  again();
}

exampleBtns.forEach((b) => b.addEventListener('click', () => ask(Number(b.dataset.q))));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = input.value.trim().toLowerCase();
  if (!v) { note(T.emptyQuestion); input.focus(); return; }
  const idx = T.keys.findIndex((ks) => ks.some((k) => v.includes(k)));
  if (idx >= 0) ask(idx, true); else note(T.unknownQuestion);
});
input.addEventListener('input', () => { if (stage === 'note' || (asked() && !input.value)) home(); fit(); syncSend(); });
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
});
new ResizeObserver(() => {
  input.placeholder = form.clientWidth < 330 ? T.askShort : T.ask;
  if (!form.classList.contains('is-typing')) fit();   // while it is typed the field keeps its final height
}).observe(form);
syncSend();
// the words first. The first WebGL context of a browser takes 200 to 400 ms: a worker opens one from the head of the page
// (index.html, __gl), so this thread stays free; no worker, no OffscreenCanvas or no answer in 600 ms: it opens here
requestAnimationFrame(() => setTimeout(() => Promise.resolve(window.__gl).then(begin), 0));
document.fonts.ready.then(() => { if (begun) layout({ rate: 8 }); });

// ----- a set state for the captures: ?etat=reponse&ex=0
if (params.get('etat') === 'reponse') { const idx = Number(params.get('ex') || 0); exampleBtns[idx].setAttribute('aria-pressed', 'true'); finish(Q[idx]); }
if (params.has('shot')) window.__banc = { get school() { return school; }, ask, finish, home, stage: () => stage, geo: () => geo, lift };

/* =====================================================================
   4. The sources: the page that was read, on the right. Each cell scrolls it to its passage
   L123‑22: text checked on 2026-12-26 (three paragraphs, wording in force). L102 B is quoted in its version of
   January 1, 2027, from article 36 of law 2026-534 (final text, senat.fr/leg/tas25-107.html: « sont conservés pendant
   un délai de dix »): to be read again on Légifrance from that date.
   ===================================================================== */
const plateRefs = $$('.plate-answer .ref');
const srcItems = $$('.src-list li[data-src]');
const srcBtns = $$('.src-btn');
const leaf = $('.leaf');
const leafWindow = $('.leaf-window');
const leafView = $('.leaf-view');
const leafStrip = $('#extrait-text');
const leafFrom = $('#extrait-from');
const SOURCES = {
  fr: [
    { from: `Code de commerce, article${NB}L123‑22, deuxième alinéa. Texte lu sur Légifrance.`,
      head: `Article${NB}L123‑22`,
      above: 'Les documents comptables sont établis en euros et en langue française.',
      before: `«${NB}Les documents comptables et `, mark: `les pièces justificatives sont conservés pendant dix${NB}ans`, after: `.${NB}»`,
      below: 'Les documents comptables relatifs à l’enregistrement des opérations et à l’inventaire sont établis et tenus sans blanc ni altération d’aucune sorte, dans des conditions fixées par décret en Conseil d’État.' },
    { from: `Livre des procédures fiscales, article${NB}L102${NB}B, modifié par la loi du 25${NB}juin${NB}2026, pour les pièces dont le délai de conservation expire après le 1er${NB}janvier${NB}2027. Extrait.`,
      head: `Article${NB}L102${NB}B`,
      before: `«${NB}Les livres, registres, documents ou pièces […] `, mark: `sont conservés pendant un délai de dix${NB}ans`, after: ` à compter […] de la date à laquelle les documents ou pièces ont été établis.${NB}»` },
  ],
  // passages translated from French: the caption says so
  en: [
    { from: `French Commercial Code, article${NB}L123‑22, second paragraph. Légifrance, translated from${NB}French.`,
      head: `Article${NB}L123‑22`,
      above: 'Accounting records shall be drawn up in euros and in French.',
      before: '“Accounting records and ', mark: `supporting documents shall be kept for ten${NB}years`, after: '.”',
      below: 'Accounting records relating to the recording of transactions and to the inventory shall be drawn up and kept without blanks or alterations of any kind, under conditions set by decree of the Conseil d’État.' },
    { from: `French Tax Procedure Code, article${NB}L102${NB}B, as amended by the law of June${NB}25, 2026, for records whose retention period ends after January${NB}1, 2027. Excerpt, translated from${NB}French.`,
      head: `Article${NB}L102${NB}B`,
      before: '“Books, registers, documents, or records […] ', mark: `shall be kept for ten${NB}years`, after: ` from […] the date the documents or records were${NB}issued.”` },
  ],
}[LANG];
// on the page itself the passage stands without the quotation marks of the citation
const bare = (t) => t.replace(/^[«“][\s\u00a0]?/, '').replace(/[\s\u00a0]?[»”]$/, '');
const articles = SOURCES.map((s) => {
  const art = el('div', 'leaf-art'), p = el('p', 'leaf-hit'), mk = el('mark', '', s.mark);
  p.append(bare(s.before), mk, bare(s.after));
  art.append(el('p', 'leaf-head', s.head));
  if (s.above) art.append(el('p', '', s.above));
  art.append(p);
  if (s.below) art.append(el('p', '', s.below));
  leafStrip.append(art);
  return { art, p, mk };
});
let opened = -1;
function openSource(i) {
  opened = i;
  plateRefs.forEach((r) => r.setAttribute('aria-pressed', String(Number(r.dataset.src) === i)));
  srcBtns.forEach((r) => r.setAttribute('aria-pressed', String(Number(r.dataset.src) === i)));
  srcItems.forEach((li) => li.classList.toggle('is-on', Number(li.dataset.src) === i));
  articles.forEach((a, k) => a.art.classList.toggle('is-open', k === i));
  leafFrom.textContent = SOURCES[i].from;
  placeLeaf();
}
// the passage comes to the middle of the window; the page never shows past its ends
function placeLeaf() {
  const { p } = articles[opened], h = leafWindow.clientHeight, y = p.offsetTop + p.offsetHeight / 2 - h * 0.56;
  const up = Math.round(clamp(y, 0, Math.max(0, leafStrip.offsetHeight - h)));
  leafStrip.style.transform = `translateY(${-up}px)`;
  // whole lines only, at both ends. A fade would do it too, but its first drawing held the scroll for 200 ms
  let top = 0, end = h;
  for (const q of $$('p', leafStrip)) {
    const a = q.offsetTop - up, b = a + q.offsetHeight, line = parseFloat(getComputedStyle(q).lineHeight);
    if (a < 8 && b > 8) top = Math.min(b, a + Math.ceil((8 - a) / line) * line);
    if (a < h - 8 && b > h - 8) end = a + Math.floor((h - 8 - a) / line) * line;
  }
  leafView.style.clipPath = `inset(${Math.round(top)}px 0 ${Math.round(h - end)}px)`;
}
for (const b of [...plateRefs, ...srcBtns]) b.addEventListener('click', () => {
  openSource(Number(b.dataset.src));
  if (!phone.matches) return;
  // on a phone the page is under the answer: brought above the tabs, without losing the cell that was touched
  const l = leaf.getBoundingClientRect(), t = b.getBoundingClientRect().top;
  const need = l.top > t ? Math.max(0, Math.min(l.bottom - (innerHeight - 96), t - 16)) : Math.min(0, l.top - 16);
  if (Math.abs(need) > 4) scrollBy({ top: need, behavior: isReduced() ? 'auto' : 'smooth' });
});
openSource(0);
leaf.classList.add('is-still');
const markLeaf = () => { articles.forEach((a) => highlight(a.p, a.mk, 560)); placeLeaf(); };
new ResizeObserver(() => { leaf.classList.add('is-still'); markLeaf(); }).observe(leafWindow);
document.fonts.ready.then(markLeaf);
if (!isReduced()) {
  // the passage is marked once, when the page comes into view; its words are there from the start
  articles[0].art.classList.remove('is-open');
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect(); leaf.classList.remove('is-still');
    articles[opened].art.classList.add('is-open');
  }, { threshold: 0.35 }).observe(leaf);
}


/* =====================================================================
   5. Inscription (sans envoi)
   ===================================================================== */
const signup = $('#signup');
const mail = $('#mail');
const msg = $('#signup-msg');
const signupBtn = $('#signup-btn');
let signupTimer = 0;
signup.addEventListener('submit', (e) => {
  e.preventDefault();
  if (signupBtn.classList.contains('is-done') || signupBtn.classList.contains('is-busy')) return;
  clearTimeout(signupTimer);
  signup.classList.remove('is-error', 'is-done');
  msg.classList.remove('is-error');
  const v = mail.value.trim();
  const bad = !v ? T.mailEmpty
    : !mail.checkValidity() || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v) ? T.mailBad : '';
  if (bad) {
    msg.textContent = bad; msg.classList.add('is-error');
    signup.classList.add('is-error');
    mail.setAttribute('aria-invalid', 'true');
    mail.focus();
    return;
  }
  mail.removeAttribute('aria-invalid');
  signupBtn.style.minWidth = `${signupBtn.offsetWidth}px`;          // the button never changes width
  signupBtn.classList.add('is-busy'); signupBtn.setAttribute('aria-disabled', 'true');
  msg.textContent = '';
  signupTimer = setTimeout(() => {
    signupBtn.classList.remove('is-busy');
    signupBtn.classList.add('is-done');                              // the message says thank you, once
    signup.classList.add('is-done');
    msg.textContent = T.signupNote;
  }, isReduced() ? 0 : 900);
});
new ResizeObserver(() => {
  mail.placeholder = signup.clientWidth < 360 ? T.mailShort : T.mail;
}).observe(signup);
mail.addEventListener('input', () => {
  if (signupBtn.classList.contains('is-done')) {
    signupBtn.classList.remove('is-done'); signupBtn.removeAttribute('aria-disabled');
    signup.classList.remove('is-done'); msg.textContent = '';
  }
  if (signup.classList.contains('is-error')) { signup.classList.remove('is-error'); msg.textContent = ''; msg.classList.remove('is-error'); mail.removeAttribute('aria-invalid'); }
});

/* =====================================================================
   6. Pied de page : les liens hors de la page ne mènent nulle part, et le disent
   ===================================================================== */
const footNote = $('#foot-note');
$$('[data-nowhere]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  footNote.textContent = T.noPage(a.lastChild.textContent.trim());
}));

/* =====================================================================
   7. The name, in the matter of the school: the word stands in the water, a small school goes round it, behind the tall
   letters and in front of the low ones. Created when the footer comes near, stopped off screen
   ===================================================================== */
const foot = $('.foot-word');
const footSea = (function mountFoot() {
  let sea = null, tried = false, seen = false, id = 0, before = 0;
  const live = () => sea && seen && running && !paused && !document.hidden;
  function frame(now) {
    id = 0;
    if (!live()) { before = 0; return; }
    id = requestAnimationFrame(frame);
    if (before) { sea.step(Math.min(now - before, 40) / 1000); sea.render(); }
    before = now;
  }
  const go = () => { if (live() && !id) id = requestAnimationFrame(frame); };
  function rest() { if (!sea || live()) return; (function draw(n) { if (!sea.render() && n < 200) setTimeout(draw, 30, n + 1); })(0); }
  function size(first) {
    const W = foot.clientWidth, H = foot.clientHeight;
    if (!W) return;
    sea.resize(W, H); sea.st.foot = 1;
    const small = W < 601;
    sea.set([{ dir: -1, cx: W / 2, cy: H * 0.55, rx: W * (small ? 0.44 : 0.43), ry: H * 0.29, rz: small ? 110 : 330, thick: small ? 0.9 : 0.8, speed: 0.95 }], { now: true });
    if (first) sea.seat();
    sea.settle(first ? 0.5 : 0);
    rest();
  }
  function warm() {
    if (tried) return;
    tried = true;
    const pad = () => $('.foot-grid').offsetLeft;
    try {
      sea = createSchool(foot, {
        seed: 5, count: (W) => (W >= 1024 ? 92 : W >= 601 ? 64 : 18), size: (W, H) => (W >= 601 ? clamp(H * 0.25, 84, 150) : 70),
        word: (W, H) => ({ text: 'banc', font: (px) => `600 ${px}px Manrope, "Manrope Repli", sans-serif`, x: pad(), width: W - 2 * pad(), y: H * 0.87 }),
      });
    } catch (e) { console.warn('banc, pied', e); }
  }
  function create() {
    warm();
    if (!sea) { foot.remove(); return; }
    size(true);
    new ResizeObserver(() => size(false)).observe(foot);
    whenMono(() => { sea.font(); rest(); });
    sea.back = rest;
    go();
  }
  const near = new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    document.fonts.load('600 100px Manrope', 'banc').then(create, create);
  }, { rootMargin: '900px 0px' });
  Promise.resolve(window.__gl).then(() => near.observe(foot));      // never before the worker has opened WebGL (index.html)
  new IntersectionObserver((es) => { const r = es[0]; seen = r.isIntersecting; pauseShown('foot', running && r.intersectionRatio > 0.3); go(); }, { threshold: [0, 0.3] }).observe(foot);
  document.addEventListener('visibilitychange', go);
  pauseFns.push(go);
  RMQ.addEventListener('change', () => { go(); rest(); });
  return { warm };
})();

/* =====================================================================
   8. Le recoupement : quand les sources se contredisent (banc-split.js)
   ===================================================================== */
const splitScene = mountSplit({ isReduced, cssOn, isPaused: () => paused, onPause: (fn) => pauseFns.push(fn), onScreen: (v) => pauseShown('split', v) });

// le verre : monté une fois la page posée (les polices changent la taille des pièces)
monterVerre();
document.fonts.ready.then(() => document.querySelectorAll('[data-verre]').forEach(peindreVerre));
