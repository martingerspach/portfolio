// Banc : la page. Le banc (banc-school.js) a un sens : il tourne autour de la question ; quand elle est posée,
// il se sépare en autant de groupes que de pages à lire, puis se referme autour de la réponse.
import { createSchool, whenMono, P } from './banc-school.js?v=6';
import { monter as monterVerre, peindre as peindreVerre } from './banc-verre.js';
import { mountSplit } from './banc-split.js?v=7';
import { mountSource } from './banc-source.js?v=6';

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
    reading: 'Lecture en cours.',
    tally: (read, kept) => `${read}${NB}pages lues, ${kept}${NB}retenues.`,
    source: (n) => `Source ${n}`, newTab: ' (nouvel onglet)',
    pause: ['Mettre en pause l’animation', 'Pause'], resume: ['Reprendre l’animation', 'Reprendre'],
    emptyQuestion: 'Écrivez votre question ou choisissez un exemple ci‑dessus.',
    unknownQuestion: 'Cette démo ne répond qu’aux trois questions ci‑dessus. Choisissez-en une.',
    // les mots qui font reconnaître chacune des trois questions
    keys: [['espagne', 'espagnol'], ['allemagne', 'allemand'], ['facture']],
    mail: 'Votre adresse e-mail professionnelle', mailShort: 'Votre e-mail', mailTiny: 'E-mail',
    mailEmpty: 'Indiquez votre adresse e-mail pour recevoir votre accès.',
    mailBad: `Cette adresse e-mail n’est pas valide. Exemple${NB}: nom@entreprise.fr`,
    signup: 'Recevoir mon accès', signupDone: 'Merci',
    signupNote: `Merci. Banc est une marque fictive conçue par Topiary${NB}: votre adresse n’a pas été envoyée.`,
  },
  en: {
    ask: 'Ask a question', askShort: 'Ask a question',
    sendLabel: 'Send the question', busyLabel: 'Searching',
    reading: 'Reading in progress.',
    tally: (read, kept) => `${read}${NB}pages read, ${kept}${NB}kept.`,
    source: (n) => `Source ${n}`, newTab: ' (opens in a new tab)',
    pause: ['Pause the animation', 'Pause'], resume: ['Resume the animation', 'Resume'],
    emptyQuestion: 'Type a question or pick an example above.',
    unknownQuestion: 'This demo only answers the three questions above. Pick one of them.',
    keys: [['spain', 'spanish'], ['german'], ['invoice']],
    mail: 'Your work email', mailShort: 'Your work email', mailTiny: 'Your work email',
    mailEmpty: 'Enter your email to get access.',
    mailBad: 'That email address isn’t valid. Example: name@company.com',
    signup: 'Get access', signupDone: 'Thanks',
    signupNote: 'Thanks. Banc is a fictional brand designed by Topiary, so your address was not sent.',
  },
};
const T = TEXTS[LANG];

/* =====================================================================
   1. Les questions préparées
   Les faits ont été vérifiés le 2026-10-22, les liens vers les textes officiels (`to`) le 2026-12-30.
   Les pages écartées sont des exemples inventés : elles n'ont pas de lien.
   Espagne, relu sur boe.es le 2026-12-26 : 30 jours après la livraison, loi 3/2004
   consolidée, art. 4.1 (lien en /con : le texte de 2004 partait de la facture) ;
   60 jours au plus par contrat, art. 4.3, écrit par la loi 11/2013, art. 33 (la loi
   15/2010 interdisait d'allonger) ; administrations, loi 9/2017, art. 198.4 : 30 jours
   après l'approbation de la livraison.
   Factures : l'article 36 de la loi 2026-534 du 25 juin 2026 porte de six à dix ans la
   conservation fiscale, pour les pièces dont le délai expire après le 1er janvier 2027 :
   d'ici là, six ans (service-public, 26 juin 2026 ; texte adopté n° 279, art. 9 undecies, II).
   Entre accolades : le fait trouvé. Il est écrit sur la page, puis vole prendre sa place dans la phrase.
   ===================================================================== */
const tie = (t) => t.replace(/(\d) (?=\p{L})/gu, `$1${NB}`);
// L123‑22 in force, L102 B in its version of 2027-01-01: the demo and the cited sheet open the same two pages
const LAW = ['https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006219327', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054566874/2027-01-01'];
const Q = {
  fr: [
    {
      q: `Quels sont les délais de paiement légaux en Espagne${NB}?`,
      reads: [
        { url: 'boe.es › Ley 3/2004', to: 'https://www.boe.es/eli/es/l/2004/12/29/3/con#a4', line: `{30${NB}jours} après la livraison (loi${NB}3/2004)` },
        { url: 'boe.es › Ley 11/2013', to: 'https://www.boe.es/eli/es/l/2013/07/26/11/con#a33', line: `{60${NB}jours} au plus par contrat (loi${NB}11/2013)` },
        { url: 'blog juridique, 2009', line: `Écarté${NB}: article de 2009 écrit avant le plafond de 60 jours`, off: true },
        { url: 'boe.es › Ley 9/2017', to: 'https://www.boe.es/eli/es/l/2017/11/08/9/con#a1-110', line: `{30${NB}jours} pour une administration (loi${NB}9/2017)` },
      ],
      answer: [
        [`Entre entreprises, une facture se paie dans les {30${NB}jours} qui suivent la livraison.`, [1]],
        [`Un contrat peut porter ce délai à {60${NB}jours} au plus.`, [2]],
        [`Une administration a {30${NB}jours} pour payer une fois la livraison validée.`, [3]],
      ],
    },
    {
      q: `Combien de jours de congés payés a‑t‑on en Allemagne${NB}?`,
      reads: [
        { url: 'gesetze-im-internet.de/burlg/__3.html', to: 'https://www.gesetze-im-internet.de/burlg/__3.html', line: `{24${NB}jours} ouvrables par an (loi fédérale sur les congés, article${NB}3)` },
        { url: 'forum RH, sans date', line: `Écarté${NB}: forum sans date ni${NB}auteur`, off: true },
        { url: 'boeckler.de › WSI › communiqué du 16 juin 2026', to: 'https://www.boeckler.de/de/pressemitteilungen-2675-nur-44-prozent-der-beschaftigten-erhalten-urlaubsgeld-77245.htm', line: `{30${NB}jours} dans la plupart des conventions (fondation Hans${NB}Böckler)` },
      ],
      answer: [
        [`La loi garantit {24${NB}jours} ouvrables par an pour une semaine de six jours, soit 20${NB}jours pour une semaine de cinq.`, [1]],
        [`La plupart des conventions collectives accordent {30${NB}jours}, c’est‑à‑dire six semaines.`, [2]],
      ],
    },
    {
      q: `Combien de temps une entreprise française doit‑elle garder ses factures${NB}?`,
      reads: [
        { url: 'legifrance.gouv.fr › Code de commerce › L123‑22', to: LAW[0], line: `{Dix${NB}ans} pour les pièces justificatives (Code de commerce, L123‑22)` },
        { url: 'site de conseils, 2014', line: `Écarté${NB}: page de 2014 qui annonce un délai fiscal de six${NB}ans`, off: true },
        { url: 'legifrance.gouv.fr › Livre des procédures fiscales › L102 B', to: LAW[1], line: `{Dix${NB}ans} au lieu de six dès le 1er${NB}janvier${NB}2027 (Livre des procédures fiscales, L102${NB}B)` },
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
        { url: 'boe.es › Ley 3/2004', to: 'https://www.boe.es/eli/es/l/2004/12/29/3/con#a4', line: `{30${NB}days} after delivery (Law${NB}3/2004)` },
        { url: 'boe.es › Ley 11/2013', to: 'https://www.boe.es/eli/es/l/2013/07/26/11/con#a33', line: `{60${NB}days} at most by contract (Law${NB}11/2013)` },
        { url: 'legal blog, 2009', line: 'Discarded: 2009 article that predates the 60‑day cap', off: true },
        { url: 'boe.es › Ley 9/2017', to: 'https://www.boe.es/eli/es/l/2017/11/08/9/con#a1-110', line: `{30${NB}days} for public agencies (Law${NB}9/2017)` },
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
        { url: 'gesetze-im-internet.de/burlg/__3.html', to: 'https://www.gesetze-im-internet.de/burlg/__3.html', line: `{24${NB}days} a year for a six-day workweek (Federal Vacation Act, section${NB}3)` },
        { url: 'HR forum, no date', line: `Discarded: HR forum with no date or${NB}author`, off: true },
        { url: 'boeckler.de › WSI › June 16, 2026 press release', to: 'https://www.boeckler.de/de/pressemitteilungen-2675-nur-44-prozent-der-beschaftigten-erhalten-urlaubsgeld-77245.htm', line: `{30${NB}days} in most agreements (Hans${NB}Böckler Foundation)` },
      ],
      answer: [
        [`The law guarantees {24${NB}days} a year for a six-day workweek, or 20${NB}days for a five-day week.`, [1]],
        [`Most collective bargaining agreements grant {30${NB}days}, or six weeks.`, [2]],
      ],
    },
    {
      q: 'How long does a French company have to keep invoices?',
      reads: [
        { url: 'legifrance.gouv.fr › Commercial Code › L123‑22', to: LAW[0], line: `{Ten${NB}years} for supporting documents (French Commercial Code, L123‑22)` },
        { url: 'advice site, 2014', line: `Discarded: 2014 page that predates the change from six to ten${NB}years`, off: true },
        { url: 'legifrance.gouv.fr › Tax Procedure Code › L102 B', to: LAW[1], line: `{Ten${NB}years} instead of six starting January${NB}1, 2027 (French Tax Procedure Code, L102${NB}B)` },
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
    { lang: 'fr', text: ['', `Les documents comptables et les pièces justificatives sont conservés pendant dix${NB}ans`, '.'] },
    null,
    { lang: 'fr', text: ['Les livres, registres, documents ou pièces […] ', `sont conservés pendant un délai de dix${NB}ans`, ' à compter […] de la date à laquelle les documents ou pièces ont été établis.'] },
  ],
];
// why the third page is set aside, in one word
const STAMPS = { fr: ['2009', 'Sans date', '2014'], en: ['2009', 'No date', '2014'] }[LANG];
Q.forEach((q, i) => q.reads.forEach((r, k) => { if (r.off) r.stamp = STAMPS[i]; else r.page = PAGES[i][k]; }));

/* =====================================================================
   2. La navigation : trois renvois posés sur le papier (en haut au bureau, sous le pouce
   au téléphone). Celui de la section en cours s'encre.
   ===================================================================== */
const top = $('#top');
const navLinks = $$('.nav a');
const topCta = $('.top-cta');
const phone = matchMedia('(max-width: 600px)');
const touch = matchMedia('(pointer: coarse)');
let current = '';
function setCurrent(id) {
  if (id === current) return;
  current = id;
  navLinks.forEach((a) => {
    if (a.dataset.sec === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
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

// ----- les liens de la page : un seul trajet doux vers la cible, son renvoi s'encre au clic.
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
  if (!a || a.classList.contains('skip')) return;
  const id = a.getAttribute('href').slice(1);
  if (!id || id.startsWith('src-') || !document.getElementById(id)) return;
  e.preventDefault();
  if (a.classList.contains('logo')) { setQ(''); home(); }      // the logo brings back the first screen, its title and its lead
  goTo(id, e.detail === 0);
});

// téléphone : la barre d'onglets se montre quand elle ne couvre pas la console
const consoleBox = $('.console'), askBox = $('.ask'), workEl = $('#work');
// Safari (WebKit) peut exécuter ce module avant que banc.css s'applique : la page n'a pas encore sa mise en
// page, rien ne se mesure (la console semblait hors écran, les onglets entraient par-dessus les exemples)
const cssOn = () => document.readyState === 'complete' || getComputedStyle($('.hero')).position === 'relative';
let tabRaf = 0, led = 0;      // led: where the page itself took the view while it reads (section 3, lead)
function tabBar() {
  tabRaf = 0;
  if (!phone.matches) { top.classList.add('is-in'); return; }
  if (!cssOn()) return;
  const barTop = innerHeight - 84;
  // the open question: where the console comes to rest, not where it is while it comes down
  const r = consoleBox.getBoundingClientRect(), rest = askBox.getBoundingClientRect().top + consoleBox.offsetTop;
  const [cTop, cLow] = consoleBox.closest('.is-asked') ? [r.top, r.bottom] : [rest, rest + consoleBox.offsetHeight];
  // while the pages are being read, the whole screen is theirs; the answer and the school under it keep it until the first scroll
  const reading = workEl.classList.contains('is-pages') || (workEl.classList.contains('is-reply') && scrollY < led + 24);
  const typing = document.activeElement && document.activeElement.id === 'mail' && innerHeight < 560;   // the keyboard is up: the bar would sit on the field
  const tabs = !typing && ((cLow < barTop - 12 && !reading) || cTop > innerHeight);
  top.classList.toggle('is-in', tabs);
  // the pause at the head of the page is leaving, or about to (lead), and the tabs cannot come yet: theirs comes alone, as
  // soon as the console leaves it the corner; beside the pages it has their margin
  const field = $('.hero.is-folded .field--ask'), low = field ? field.getBoundingClientRect().bottom : cLow;
  top.classList.toggle('is-lone', !tabs && !typing && (scrollY > 4 || (led && reading)) && low < innerHeight - 56);
}
addEventListener('scroll', () => { if (!tabRaf) tabRaf = requestAnimationFrame(tabBar); }, { passive: true });
addEventListener('resize', tabBar);
addEventListener('load', tabBar);
['focusin', 'focusout'].forEach((k) => document.addEventListener(k, (e) => { if (e.target.id === 'mail') requestAnimationFrame(tabBar); }));
phone.addEventListener('change', tabBar);
tabBar();

setCurrent('demo');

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
const sayEl = $('#say');
const pauseBtns = $$('.pause, .pause-bar, .pause-tab');
const exampleBtns = $$('.examples button');
const consoleEl = $('.console');
const root = document.documentElement;

let school = null;
const makeSchool = () => createSchool(canvas, {
  count: (W, H) => (W >= 1024 ? clamp(Math.round(P('hn', 235) * Math.sqrt((W * H) / 1296000)), 190, 330) : W >= 601 ? 190 : P('hn', 60)),
  size: (W, H) => (W >= 1024 ? clamp(H * 0.148, 118, 176) : W >= 601 ? 112 : P('hl', 82)),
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
  lift.f = small ? $('.examples').offsetHeight + 1 : 0;
  // the width of the words, not of the box: the title is centred on the desktop, at the left on a phone
  const s = titleEl.getBoundingClientRect(), r = range.getBoundingClientRect(), z = s.width / (t[2] - t[0]) || 1;
  const words = [t[0] + (r.left - s.left) / z, t[1], t[0] + (r.right - s.left) / z, t[3]];
  geo = { W, H, small, bar, title: words, lede: l, console: c, th };
  askEl.style.setProperty('--lift-k', k.toFixed(4)); askEl.style.setProperty('--lift-t', `${lift.t}px`); askEl.style.setProperty('--lift-c', `${lift.c}px`); hero.style.setProperty('--fold', `${lift.f}px`);
  hero.style.setProperty('--hold', `${small ? Math.max(0, Math.round(c[3] - innerHeight + 56)) + 16 : 0}px`);      // how far the pause of the head stays: until the other one is there
  workEl.style.setProperty('--room', `${Math.max(0, Math.round((small ? innerHeight - 24 : Math.min(H, Math.max(innerHeight, 700))) - (c[3] + lift.c)))}px`);
}

// on a phone the examples fold away while the pages are read and once the answer is there; touching the field brings them back
let choosing = false;
const folded = () => (geo && geo.small && asked() && !choosing ? lift.f : 0);

// the calm places: the school fades out before it reaches a word. Eight places, each one glides when the stage changes
const OFF = (r) => [...r, 1, 60];
function calm() {
  const { small, W } = geo, up = asked(), dy = up ? lift.c : 0, f = small ? 26 : up ? 34 : 22;
  const t = geo.title, th = geo.th;
  const title = up ? (small ? [0, 0, W, 56]
    : [W / 2 - (t[2] - t[0]) / 2 * lift.k, t[1] + lift.t, W / 2 + (t[2] - t[0]) / 2 * lift.k, t[1] + lift.t + th * lift.k])
    : [t[0], t[1] + th * 0.14, t[2], t[3] - th * 0.06];
  const c = geo.console, away = folded(), con = [c[0], c[1] + dy, c[2], c[3] + dy - away];
  const l = geo.lede;
  const gap = small ? [0, l[1] + 4, W, c[1] + 6] : [Math.min(l[0] + 40, c[0] + 60), l[1] + 6, Math.max(l[2] - 40, c[2] - 60), c[1] + 6];
  const wb = stage === 'pages' ? box(pagesEl) : replyBox(), rep = [wb[0], wb[1] + dy - away, wb[2], wb[3] + dy - away];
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
  // on a phone too the question is in the ring, between the logo and the first lines
  if (small) {
    const hi = 56 + (geo.title[1] - 56) * 0.5, lo = geo.title[3] + (geo.lede[1] - geo.title[3]) * 0.5;
    return { cx: W / 2, cy: (hi + lo) / 2, rx: W / 2 - 38, ry: (lo - hi) / 2, rz: 110, thick: 0.62, far: 0.75, sq: 0.66, flank: 0.2 };
  }
  // the ring follows the edge of the window and holds the whole question: the far side passes between the bar and the
  // title, the sides run along the window, the near side sweeps under the console
  const hi = (geo.bar + geo.title[1] + geo.th * 0.16) / 2 - 5, lo = H - clamp(H * 0.145, 104, 160), near = listening ? 0.965 : 1;
  return { cx: W / 2, cy: (hi + lo) / 2, rx: W * P('hrx', 0.447) * near, ry: (lo - hi) / 2 * near, rz: 330, thick: P('hth', 0.78), far: P('hfar', 0.42), sq: P('hsq', 0.6), speed: listening ? 1.35 : 1 };
}
function pageMills() {
  const { small, W } = geo, li = $$('.page', pagesEl);
  return li.map((el, i) => {
    const b = box(el), w = b[2] - b[0], h = b[3] - b[1], cy = (b[1] + b[3]) / 2 + lift.c;
    // on a phone the pages are stacked: each group turns at the right edge of its own
    if (small) return el.matches('.is-old.is-read') ? { cx: W + 160, cy: cy - lift.f, rx: 60, ry: 30, rz: 60, size: 0.6, speed: 2 }
      : { cx: b[2] + 8, cy: cy - lift.f, rx: 40, ry: h / 2 + 4, rz: 70, thick: 0.8, size: 0.85, speed: 1.1, dir: i % 2 ? 1 : -1 };
    const gap = li.length > 1 ? (box(li[1])[0] - b[2]) || 60 : 120;
    if (el.matches('.is-old.is-read')) return { cx: (b[0] + b[2]) / 2, cy: geo.H + 190, rx: w * 0.8, ry: 60, rz: 120, size: 0.6, speed: 2 };
    return { cx: (b[0] + b[2]) / 2, cy: cy + 4, rx: w / 2 + clamp(gap * 0.5, 26, 74), ry: h / 2 + 52, rz: 190, z: -40, thick: 0.62, size: clamp(w / 400, 0.56, 0.8), speed: 1.25, sq: 0.62 };
  });
}
function replyMill() {
  const { W, H, small, console: c } = geo, b = replyBox(), w = b[2] - b[0];
  if (small) {                                        // all the water left under the last line
    const hi = b[3] + lift.c - folded(), lo = Math.max(hi + 150, Math.min(H, innerHeight)), ry = clamp((lo - hi) / 2 - 44, 30, 92);
    return { cx: W / 2, cy: hi + 14 + (lo - hi - 14) / 2, rx: W * 0.42, ry, rz: 110, thick: 0.95, size: P('rs', 1.3) };
  }
  // the near side passes under the last line, the far side behind the question
  const low = Math.max(b[3] + lift.c + 74, H - 104), high = (c[1] + c[3]) / 2 + lift.c + 14, ry = (low - high) / 2;
  return { cx: W / 2, cy: (low + high) / 2, rx: Math.min((W / 2 - 30) / 1.16, w / 2 + clamp(W * 0.135, 90, 270)), ry, rz: 250, thick: 0.74, far: 0.34, size: 0.9, sq: 0.7 };
}

function aim(opts) {
  if (!school || !geo) return;
  if (stage === 'pages') return school.set(pageMills(), opts);
  school.set([{ dir: -1, ...(stage === 'reply' ? replyMill() : idleMill()) }], opts);
}
// under the answer, on a phone, the water is low: one fish out of three, so each one is seen
function thin() { const few = geo && geo.small && stage === 'reply'; for (const [i, f] of school.fish.entries()) f.dimTo = few && i % P('rk', 3) ? 0 : 1; }
function layout(opts) {
  if (!cssOn()) return;
  measure();
  if (!school) return;
  school.resize(geo.W, geo.H);
  school.st.foot = asked() ? 40 : 30;
  school.st.rects = calm();
  if (stage !== 'pages') thin();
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
  if (now < follow) followWords();
  school.step(dt);
  school.render();
  // now and then a turn runs through the school, from one side to the other
  if (school.st.t > nextWave && !school.st.entry && stage !== 'pages') {
    if (nextWave) { side ^= 1; school.wave(side ? geo.W : 0, geo.H * 0.62, { speed: geo.W * 0.62 }); }
    nextWave = school.st.t + 6.5 + 2.5 * ((school.st.t * 7.3) % 1);
  }
}
// while the question goes up (or comes back), its calm place and the console's are read on the words themselves: the
// school opens where the letters are, never where they were
let follow = 0;
function followWords() {
  const s = school.st.shown, h = hero.getBoundingClientRect(), t = titleEl.getBoundingClientRect(), c = consoleEl.getBoundingClientRect();
  if (!s || s.length < 3 || geo.small) return;
  const w = (geo.title[2] - geo.title[0]) / 2 * (t.height / geo.th), x = geo.W / 2, y = t.top - h.top;
  s[0].splice(0, 5, x - w, y + t.height * 0.14, x + w, y + t.height * 0.94, 0); s[0][5] = 22;
  s[2].splice(0, 5, c.left + 13, c.top - h.top + 13, c.right - 13, c.bottom - h.top - 13, 0);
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
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; wake(); }).observe(hero);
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
// the first answer needs layers and type sizes the page has not painted yet: they are painted once before the
// entrance, at an opacity no one can see, so its first pages open without a held frame
let rehearsed = false;
function rehearse() {
  if (stage !== 'idle' || workEl.classList.contains('is-warm')) { rehearsed = true; return; }
  workEl.setAttribute('aria-hidden', 'true');
  build(Q[1]);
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
  if (!school) { canvas.remove(); hidePause(true); layout(); return; }
  wire();
  layout({ now: true });
  school.seat();
  if (!running) { raised = true; still(2); return; }
  // the two other schools open WebGL now, while nothing moves: opening it later would hold a scroll
  setTimeout(() => splitScene?.warm(), 0); setTimeout(footSea.warm, 0); setTimeout(frame.warm, 0); setTimeout(rehearse, 0);
  if (root.classList.contains('is-twin') || scrollY > innerHeight * 0.5) { raised = true; school.settle(1); wake(); return; }
  (function go(n) {
    // compiled off the main thread where the browser can: the page is already readable meanwhile
    if ((!school.prepare() || !rehearsed) && n < 300) { setTimeout(go, 16, n + 1); return; }
    cue(() => { raised = true; school.enter(P('entree', 1.5)); wake(); });
  })(0);
}

// one pause for the whole page, in the bar. On a phone the bar waits under the console: at the top of the page the same
// command stands beside the languages, and leaves with them (banc.css)
const pauseFns = [];
const hidePause = (on) => pauseBtns.forEach((b) => { b.hidden = on; });
function setPaused(v) {
  paused = v;
  const [name, word] = paused ? T.resume : T.pause;
  for (const b of pauseBtns) {
    b.setAttribute('aria-label', name);
    if (b.matches('.pause-tab')) b.classList.toggle('is-paused', paused); else b.textContent = word;
  }
  wake();
  pauseFns.forEach((fn) => fn(paused));
}
pauseBtns.forEach((b) => b.addEventListener('click', () => {
  setPaused(!paused);
  if (paused && asked() && !workEl.classList.contains('is-done')) { run++; finish(current0); }       // nothing goes on moving: the whole answer, at once
}));
if (isReduced()) hidePause(true);
RMQ.addEventListener('change', () => { running = !isReduced(); hidePause(!running || !school); if (running) wake(); else { run++; if (asked()) finish(current0); else still(1); } });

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
// « 1er » is set as in print, its letters raised
function ordinals(node) {
  const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), hits = [];
  while (walk.nextNode()) if (/\b1er\b/.test(walk.currentNode.data) && walk.currentNode.parentNode.nodeName !== 'SUP') hits.push(walk.currentNode);
  for (const t of hits) { const [a, ...rest] = t.data.split(/\b1er\b/), f = document.createDocumentFragment(); f.append(a); for (const r of rest) f.append('1', el('sup', '', 'er'), r); t.replaceWith(f); }
}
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
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const row = li();
    if (!row) return;
    if (a.matches(':focus-visible')) $('a', row)?.focus({ preventScroll: true });      // with the keyboard, the next step is its page
    // its line comes above the tabs, and the number just touched stays on screen
    const low = Math.min(row.getBoundingClientRect().bottom + (phone.matches ? 88 : 24) - innerHeight, a.getBoundingClientRect().top - (phone.matches ? 64 : 90));
    if (low > 0) scrollBy({ top: low, behavior: isReduced() ? 'auto' : 'smooth' });
  });
  return a;
}
// a page outside: its name, an arrow that stays with the last word, and the new tab said to screen readers
function outLink(to, lang, text, more = '') {
  const a = el('a', 'link link--out'), cut = text.lastIndexOf(' ') + 1, end = el('span', 'nw', text.slice(cut));
  a.href = to; a.hreflang = lang; a.target = '_blank'; a.rel = 'noopener';
  end.insertAdjacentHTML('beforeend', '<svg class="out" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 3H9v5.5M9 3 3 9"/></svg>');
  a.append(text.slice(0, cut), end, el('span', 'sr', more + T.newTab));
  return a;
}
// what screen readers hear: the reading starts, then the count of the pages and the whole answer, once it is there
let sayTimer = 0;
function say(text) { clearTimeout(sayTimer); sayEl.textContent = ''; if (text) sayTimer = setTimeout(() => { sayEl.textContent = text; }, 80); }
const spoken = (item) => `${tally(item)} ${item.answer.map(([t]) => plain(t)).join(' ')}`;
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
  const [words, law] = after.split(/ (?=\()/);
  e.append(found, ' ', tie(words)); if (law) e.append(el('span', 'src', ` ${law}`));      // on a phone the address already names the text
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
    li.append(el('p', 'page-url', r.url.replace(/\//g, '/\u200b')));      // an address is cut after a slash, never inside a word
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
    const t2 = el('span', 't', plain(r.line)), [, lead, law] = (r.to && /^(.*\()(.+)\)$/.exec(t2.textContent)) || [];
    if (law) t2.replaceChildren(lead, outLink(r.to, r.page.lang, law), ')');
    row.append(c2, t2);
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
      const rest = el('span', 'w', m[2].trim());                      // its comma stays with it, inside: WebKit would cut before it
      fact.append(rest); into.append(fact, m[2].trim() === m[2] ? '' : ' '); words.push(fact, rest);
    };
    for (const w of t.slice(0, cut + 1).split(/(?<= )/)) word(w, answerEl);
    const tail = el('span', 'nw'), lastW = t.slice(cut + 1), dot = lastW.endsWith('.') ? '.' : '';
    word(dot ? lastW.slice(0, -1) : lastW, tail);
    const refEls = refs.map((k) => { const a = refLink(k); tail.append(a); return { a, page: kept[k - 1] }; });
    const dotEl = el('span', 'w', dot); tail.append(dotEl);
    answerEl.append(tail);
    return { words, fact, refEls, dotEl };
  });
  if (LANG === 'fr') { ordinals(pagesEl); ordinals(answerEl); ordinals(readsEl); }
  return { pages, sentences };
}
function show(name) {
  stage = name;
  workEl.classList.remove('is-warm'); workEl.removeAttribute('aria-hidden');
  if (hero.classList.contains('is-asked') !== asked()) follow = performance.now() + 900;
  hero.classList.toggle('is-asked', asked());
  workEl.classList.toggle('is-on', name !== 'idle');
  workEl.classList.toggle('is-pages', name === 'pages');
  workEl.classList.toggle('is-reply', name === 'reply' || name === 'note');
  if (name !== 'reply') workEl.classList.remove('is-done');
  if (!asked()) choosing = false;
  hero.classList.toggle('is-folded', asked() && !choosing);
  makeRoom();
  tabBar();
}
// on a phone the answer can be longer than the screen: the hero makes room for it, below what is seen
function makeRoom() {
  hero.style.minHeight = '';
  if (asked()) {
    measure();
    const need = Math.ceil(geo.console[3] + lift.c + Math.max(pagesEl.offsetHeight, replyBox()[3] - box(workEl)[1] + (phone.matches ? 190 - folded() : 116)));
    if (need > hero.clientHeight + 1) hero.style.minHeight = `${need}px`;
  } else if (stage === 'note') {
    const need = Math.ceil(replyBox()[3] + 112);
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
  show('reply'); workEl.classList.add('is-done'); say(spoken(item));
  layout({ rate: 3 });
  if (!school) return;
  regroup();
  if (!running || paused) { school.set(school.mills.map((m) => ({ ...m.to, dir: m.dir })), { now: true }); still(1.5); }
}
// everyone in one school again
function regroup() { for (const f of school.fish) f.g = 0; thin(); school.seat(); }

// a phone held sideways: the question alone fills the screen, so the pages and the answer are brought under the bar
const lowScreen = () => !phone.matches && innerHeight < 520;
const top0 = () => { const y = lowScreen() && geo ? Math.max(0, geo.console[3] + lift.c - geo.bar + 4) : 0; if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: isReduced() ? 'auto' : 'smooth' }); };
// on a phone the last page read can be under the edge of the screen: the view goes down to it, and comes back with the
// answer, unless the reader has scrolled in between
function lead(on) {
  const go = (y) => scrollTo({ top: y, behavior: 'smooth' });
  if (!on) { if (led && Math.abs(scrollY - led) < 6) go(0); setTimeout(() => { led = 0; tabBar(); }, 900); return; }
  if (!phone.matches || scrollY > 4) return;
  const li = $$('.page', pagesEl), low = li[li.length - 1].getBoundingClientRect().bottom + 12 - innerHeight;
  led = Math.max(0, Math.round(Math.min(low, li[0].getBoundingClientRect().top - 12)));
  // the pause of the corner first, then the view: the one at the head of the page leaves with it
  if (led) { tabBar(); setTimeout(() => { if (led && scrollY < 5) go(led); }, 140); }
}
async function ask(idx, typed) {
  const tok = ++run, item = Q[idx], again = asked();
  current0 = item;
  exampleBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.q) === idx)));
  top0();
  if (isReduced() || !school || paused) { finish(item); return; }
  try {
    setBusy(true); say(T.reading);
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
    await at(1400);
    lead(true);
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
    show('reply'); lead(false);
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
      if (n) f.animate([{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.62 }, { opacity: 0 }], { duration: ms, delay, fill: 'both' });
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
      // a second page brings the same words: they fade as they reach the first ones, and the mark deepens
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
    setBusy(false); say(spoken(item));
  } catch (e) {
    if (e !== 'stop') throw e;
  }
}
// back to the open question
function home() {
  run++; say('');
  setBusy(false); form.classList.remove('is-typing');
  exampleBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  if (stage === 'idle') return;
  show('idle');
  setTimeout(() => { if (stage === 'idle') nowEl.textContent = ''; }, 600);      // it also describes the field: nothing of the last answer stays there
  layout({ rate: 2.6 });
  if (school) { regroup(); school.rush(0.5); if (!running || paused) still(1.5); }
}
function note(text) {
  home();
  for (const e of [pagesEl, answerEl, readsEl]) e.textContent = '';
  nowEl.textContent = text; nowEl.classList.add('is-note'); say(text);
  show('note');
  if (school) { layout({ rate: 3 }); if (!running || paused) still(); }
  // on a phone the message can be under the edge of the screen: brought above the tabs
  if (phone.matches || lowScreen()) requestAnimationFrame(() => { const low = box(nowEl)[3] - scrollY + 100 - (window.visualViewport?.height || innerHeight); if (low > 0) scrollBy({ top: low, behavior: isReduced() ? 'auto' : 'smooth' }); });
}

let tap = { t: -1e4, x: 0, y: 0 };
exampleBtns.forEach((b) => b.addEventListener('click', (e) => {
  // the examples move as soon as one is chosen: the second tap of a double tap would land on its neighbour
  if (e.detail && e.timeStamp - tap.t < 600 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 32) return;
  tap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  choosing = b.matches(':focus-visible');
  // the field slides under the finger as the examples fold: a second tap would land on it and open the keyboard
  if (geo.small && !choosing) { form.style.pointerEvents = 'none'; setTimeout(() => { form.style.pointerEvents = ''; }, 500); }
  ask(Number(b.dataset.q));
}));
function choose(on) {
  if (!asked() || !phone.matches || choosing === on) return;
  choosing = on; hero.classList.toggle('is-folded', !on);
  makeRoom(); layout({ rate: 3 }); tabBar();
  if (school && (!running || paused)) still();
}
consoleBox.addEventListener('focusin', (e) => { if (e.target === input || e.target.matches(':focus-visible')) choose(true); });
consoleBox.addEventListener('focusout', (e) => { if (e.relatedTarget && !consoleBox.contains(e.relatedTarget)) choose(false); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = input.value.trim().toLowerCase();
  if (!v) { note(T.emptyQuestion); input.focus(); return; }
  const idx = T.keys.findIndex((ks) => ks.some((k) => v.includes(k)));
  if (phone.matches && touch.matches) input.blur();      // the keyboard would cover the answer, or the message
  if (idx >= 0) { choosing = false; ask(idx, true); return; }
  note(T.unknownQuestion);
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
   4. The sources: the page that was read, on the right. Each number opens its own; the school leaves the number and frames
   the passage (banc-source.js)
   L123‑22: text checked on 2026-12-26 (three paragraphs, wording in force). L102 B is quoted in its version of
   January 1, 2027, from article 36 of law 2026-534 (final text, senat.fr/leg/tas25-107.html: « sont conservés pendant
   un délai de dix »): to be read again on Légifrance from that date.
   ===================================================================== */
const plateRefs = $$('.plate-answer .ref');
const leaf = $('.leaf');
const leafPage = $('#extrait-text');
const leafFrom = $('#extrait-from');
const SOURCES = {
  fr: [
    { from: `Code de commerce, article${NB}L123‑22, deuxième alinéa.`, link: 'Lire l’article sur Légifrance', name: ' : L123‑22',
      above: 'Les documents comptables sont établis en euros et en langue française.',
      before: `«${NB}`, mark: `Les documents comptables\net les pièces justificatives\nsont conservés\npendant dix${NB}ans`, after: `.${NB}»`,
      below: 'Les documents comptables relatifs à l’enregistrement des opérations et à l’inventaire sont établis et tenus sans blanc ni altération d’aucune sorte, dans des conditions fixées par décret en Conseil d’État.' },
    { from: `Livre des procédures fiscales, article${NB}L102${NB}B. Version issue de la loi du 25${NB}juin${NB}2026, applicable aux pièces dont le délai de conservation expire après le 1er${NB}janvier${NB}2027.`, link: 'Lire l’article sur Légifrance', name: ' : L102 B',
      before: `«${NB}Les livres, registres, documents ou pièces […] `, mark: `sont conservés pendant un délai de dix${NB}ans`, after: ` à compter […] de la date à laquelle les documents ou pièces ont été établis.${NB}»` },
  ],
  // passages translated from French: the caption says so
  en: [
    { from: `French Commercial Code, article${NB}L123‑22, second paragraph. Translated from the${NB}French.`, link: 'Read the article on Légifrance', name: ': L123‑22, in French',
      above: 'Accounting records shall be drawn up in euros and in French.',
      before: '“', mark: `Accounting records and supporting documents shall be kept for ten${NB}years`, after: '.”',
      below: 'Accounting records relating to the recording of transactions and to the inventory shall be drawn up and kept without blanks or alterations of any kind, under conditions set by decree of the Conseil d’État.' },
    { from: `French Tax Procedure Code, article${NB}L102${NB}B. Excerpt translated from French, as amended by the law of June${NB}25, 2026, for records whose retention period ends after January${NB}1,${NB}2027.`, link: 'Read the article on Légifrance', name: ': L102 B, in French',
      before: '“Books, registers, documents, or records […] ', mark: `shall be kept for ten${NB}years`, after: ` from […] the date the documents or records were${NB}issued.”` },
  ],
}[LANG];
// on the page itself the passage stands without the quotation marks of the citation
const bare = (t) => t.replace(/^[«“][\s\u00a0]?/, '').replace(/[\s\u00a0]?[»”]$/, '');
// the page already holds this sheet (written by banc_feuille.py from what is built here): the section has its height before
// this script runs, and Safari's Back finds the place again
leafPage.replaceChildren();
const articles = SOURCES.map((s, i) => {
  // one sheet per source: its name, what comes before the passage, the passage alone on its lines, what comes after
  const art = el('div', 'leaf-art'), above = el('div', 'leaf-above'), head = el('p', 'leaf-head'), before = el('div', 'leaf-side'), hit = el('p', 'leaf-hit'), mk = el('span', 'leaf-words'), after = el('div', 'leaf-side');
  head.append(el('span', 'ref', String(i + 1)), el('span', '', s.from));
  for (const e of head.children) e.setAttribute('aria-hidden', 'true');             // screen readers get the same words from the caption
  head.append(outLink(LAW[i], 'fr', s.link, s.name));
  if (s.above) before.append(el('p', '', s.above));
  const lead = bare(s.before).trim(); if (lead) before.append(el('p', '', lead));
  const rest = bare(s.after).trim(), dot = rest === '.' ? rest : '';      // a full stop stays with its words
  // \n: where the line is cut beside the answer (banc.css, .leaf-cut); elsewhere a plain space
  const words = `${s.mark}${dot}`.split(/(?<=[ \n])/).map((w) => el('span', '', w.replace('\n', ' '))); mk.append(...words); hit.append(mk);
  s.mark.split(/(?<=[ \n])/).forEach((w, k) => { if (w.endsWith('\n')) words[k].after(el('br', 'leaf-cut')); });
  if (rest && !dot) after.append(el('p', '', rest));
  if (s.below) after.append(el('p', '', s.below));
  above.append(head, before); art.append(above, hit, after); ordinals(art); leafPage.append(art);
  return { art, head, before, hit, mk, words, after };
});
const proof = $('.proof'), beside = matchMedia('(min-width: 1024px)');
const frame = mountSource(proof, $('.proof-school'), { canSwim: () => running && !paused });
let opened = 0, named = 0, from = plateRefs[0], shown = false;
// where the passage stands, what the ring goes round and what stays free of fish: read on the page as laid out
function spot(wait) {
  const a = articles[opened], laid = (e) => { let x = 0, y = 0; for (let n = e; n && n !== proof; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y, x + e.offsetWidth, y + e.offsetHeight]; };
  const h = laid(a.hit), o = a.hit.getBoundingClientRect(), r = a.mk.getBoundingClientRect(), x0 = h[0] + r.left - o.left, t = [x0, h[1], x0 + r.width, h[3]];
  const band = parseFloat(getComputedStyle(a.hit).marginTop), wide = proof.clientWidth, small = wide < 601, side = small ? 24 : clamp(band * 0.52, 34, 50);
  const ring = { cx: (t[0] + t[2]) / 2, cy: (t[1] + t[3]) / 2 + 2, rx: (t[2] - t[0]) / 2 + side, ry: (t[3] - t[1]) / 2 + band * 0.52, sq: 0.56, rz: small ? 90 : 170, wide: band * 0.2, fish: small ? 58 : clamp(band * 1.16, 74, 118) };
  const s = proof.getBoundingClientRect(), c = from.getBoundingClientRect();
  const start = beside.matches ? [c.right + 20 - s.left, (c.top + c.bottom) / 2 - s.top] : [-90, ring.cy + ring.ry * 0.7];
  // the ink follows the first fish under the words, on every line at once
  const ends = a.words.map((w) => { const b = w.getBoundingClientRect(); return h[0] + b.left - o.left + b.width * 0.6; });
  let inked = 0; const order = ends.map((x, i) => [x, a.words[i]]).sort((p, q) => p[0] - q[0]);
  const ink = (x) => { while (inked < order.length && x >= order[inked][0]) order[inked++][1].classList.add('on'); };
  const up = laid(a.before), down = laid(a.after), f = small ? 8 : 12;
  return { ring, from: start, wait, ink, words: [[...grow(t, 2, -6), 0, f + 4], [up[0], up[1], up[2], up[3] - 4, 0, f], [down[0], down[1] + 6, down[2], down[3], 0, f], [...laid(a.head), 0, f]] };
}
function openSource(i, cell, { still } = {}) {
  opened = i; shown = true; if (cell) from = cell;
  plateRefs.forEach((r) => r.setAttribute('aria-pressed', String(Number(r.dataset.src) === i)));
  articles.forEach((a, k) => { a.art.classList.toggle('is-open', k === i); if (!still || k !== i) a.words.forEach((w) => w.classList.remove('on')); });
  if (i !== named) { named = i; leafFrom.textContent = SOURCES[i].from; ordinals(leafFrom); }
  frame.show(spot(beside.matches ? 0.1 : 0.3), { still: still || isReduced() });
}
for (const b of plateRefs) b.addEventListener('click', () => {
  openSource(Number(b.dataset.src), b);
  if (beside.matches) return;
  // the page is under the answer: brought whole above the tabs
  const l = leaf.getBoundingClientRect(), need = Math.min(l.bottom - (innerHeight - (phone.matches ? 96 : 24)), l.top - (phone.matches ? 16 : 90));
  if (need > 4) scrollBy({ top: need, behavior: isReduced() ? 'auto' : 'smooth' });
});
// the sheet is there from the start, its passage in the tone of the page; the school and the ink come when it is on screen
articles[0].art.classList.add('is-open'); leafFrom.textContent = SOURCES[0].from; ordinals(leafFrom);
const settle = () => { if (shown) openSource(opened, from, { still: true }); };
let sheet = '';
new ResizeObserver(() => { const k = `${leafPage.clientWidth} ${leafPage.clientHeight}`; if (sheet && sheet !== k) settle(); sheet = k; }).observe(leafPage);
Promise.resolve(window.__gl).then(() => new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect(); frame.warm(); if (shown) settle(); else if (isReduced()) openSource(0, from, { still: true }); }, { rootMargin: '900px 0px' }).observe(proof));
new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect(); if (!shown) openSource(0, from); }, { threshold: beside.matches ? 0.6 : 0.5 }).observe(leaf);
pauseFns.push(frame.pause);
RMQ.addEventListener('change', frame.pause);

/* =====================================================================
   5. Inscription (sans envoi)
   ===================================================================== */
const signup = $('#signup');
const mail = $('#mail');
const msg = $('#signup-msg');
const signupBtn = $('#signup-btn');
let signupTimer = 0;
// on a phone the message can be under the tabs, or under the keyboard: brought above them, and again once the keyboard is up
function bring() {
  const v = window.visualViewport, end = v ? v.offsetTop + v.height : innerHeight, low = msg.getBoundingClientRect().bottom + (top.classList.contains('is-in') ? 96 : 16) - end;
  if (msg.textContent && low > 0) scrollBy({ top: low, behavior: isReduced() ? 'auto' : 'smooth' });
}
const showMsg = () => { if (!phone.matches && !lowScreen()) return; requestAnimationFrame(bring); if (touch.matches) setTimeout(bring, 500); };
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
    mail.focus(); showMsg();
    return;
  }
  mail.removeAttribute('aria-invalid');
  signupBtn.classList.add('is-busy'); signupBtn.setAttribute('aria-disabled', 'true');
  msg.textContent = '';
  if (phone.matches && touch.matches) mail.blur();      // the keyboard would cover the message
  signupTimer = setTimeout(() => {
    signupBtn.classList.remove('is-busy');
    signupBtn.classList.add('is-done');                              // the message says thank you, once
    signup.classList.add('is-done');
    msg.textContent = T.signupNote; showMsg();
  }, isReduced() ? 0 : 900);
});
new ResizeObserver(() => {
  mail.placeholder = signup.clientWidth < 300 ? T.mailTiny : signup.clientWidth < 440 ? T.mailShort : T.mail;
}).observe(signup);
mail.addEventListener('input', () => {
  signupBtn.dataset.empty = String(!mail.value.trim());
  if (signupBtn.classList.contains('is-done')) {
    signupBtn.classList.remove('is-done'); signupBtn.removeAttribute('aria-disabled');
    signup.classList.remove('is-done'); msg.textContent = '';
  }
  if (signup.classList.contains('is-error')) { signup.classList.remove('is-error'); msg.textContent = ''; msg.classList.remove('is-error'); mail.removeAttribute('aria-invalid'); }
});

/* =====================================================================
   7. One swim, from the name to the price and back. The price is printed from the start, in the tone of a passage not read
   yet. The school comes up from the name, writes the 29 on the very strokes of the figures, the ink takes their place, and
   the fish leave along the strokes, down to the name. At rest the price stands alone. One surface for the two sections; it
   runs while any part of it is on screen, so no fish is ever left still. Created when the end comes near
   ===================================================================== */
const foot = $('.foot'), footWord = $('.foot-word'), endSec = $('.end'), price = $('.price'), fig = $('.price .fig');
// the centre line of the 2 and the 9 of Manrope 250, in em, from the pen position on the baseline (_outils: measured on the font)
const DIGITS = (() => {
  const arc = (cx, cy, rx, ry, a, b) => Array.from({ length: 37 }, (_, i) => { const t = ((a + ((b - a) * i) / 36) * Math.PI) / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  return [
    [...arc(0.281, -0.51, 0.2, 0.2, 180, 360), [0.476, -0.45], [0.455, -0.395], [0.4125, -0.344], [0.09, -0.052], [0.08, -0.026], [0.12, -0.025], [0.5, -0.025]],
    [...arc(0.309, -0.495, 0.216, 0.215, 40, 360), [0.525, -0.225], ...arc(0.309, -0.225, 0.216, 0.214, 4, 143)],
  ];
})();
const footSea = (function mountFoot() {
  const cv = $('.foot-sea');
  let sea = null, tried = false, seen = false, id = 0, before = 0, act = 0, held = 0;      // act: 0 waiting, 1 in the price, 2 in the name
  const live = () => sea && seen && running && !paused && !document.hidden;
  function frame(now) {
    id = 0;
    if (!live()) { before = 0; return; }
    id = requestAnimationFrame(frame);
    if (before) { const dt = Math.min(now - before, 40) / 1000; film(dt); sea.step(dt); sea.render(); }
    before = now;
  }
  const go = () => { if (live() && !id) id = requestAnimationFrame(frame); };
  function rest() { if (!sea || live()) return; (function draw(n) { if (!sea.render() && n < 200) setTimeout(draw, 30, n + 1); })(0); }
  let geo = null;
  function measure() {
    const c = foot.getBoundingClientRect(), top = c.top - endSec.offsetHeight, W = foot.clientWidth, H = c.height + endSec.offsetHeight;
    const rel = (e) => { const r = e.getBoundingClientRect(); return [r.left - c.left, r.top - top, r.right - c.left, r.bottom - top]; };
    geo = { W, H, y: top + scrollY, small: W < 601, word: rel(footWord), num: rel($('.price-n')), text: $$('.price-s').map(rel), ask: rel($('.end h2')), form: rel(signup), cond: rel($('#conditions')), row: rel($('.foot-row')) };
  }
  const ring = () => { const { W, small, word: w } = geo, h = w[3] - w[1]; 
    // on a phone and a tablet the ring passes above the letters, at their foot and turns outside them: a fish across the c makes it an e
    if (small) return { dir: -1, cx: W / 2, cy: w[1] + h * 0.55, rx: W * 0.53, ry: h * 0.4, sq: 0.7, rz: 110, thick: 0.32, size: 0.48, speed: 0.95 };
    if (W < 1100) return { dir: -1, cx: W / 2, cy: w[1] + h * 0.53, rx: W * 0.52, ry: h * 0.41, sq: 0.7, rz: 220, thick: 0.4, size: 0.8, speed: 0.95 };
    return { dir: -1, cx: W / 2, cy: w[1] + h * 0.55, rx: W * 0.43, ry: h * 0.29, rz: 330, thick: 0.8, speed: 0.95 }; };
  // each figure is read where it is printed
  function number() {
    const em = fs(fig), node = fig.firstChild, c = foot.getBoundingClientRect(), top = c.top - endSec.offsetHeight;
    return DIGITS.map((g, k) => {
      const range = document.createRange(); range.setStart(node, k); range.setEnd(node, k + 1);
      const r = range.getBoundingClientRect(), x0 = r.left - c.left, y0 = r.top - top + 1.066 * em, x = [], y = [], d = []; let sum = 0;      // 1.066: the ascent of Manrope
      g.forEach(([a, b], i) => { const px = x0 + a * em, py = y0 + b * em; if (i) { const l = Math.hypot(px - x[x.length - 1], py - y[y.length - 1]); if (l < 0.5) return; sum += l; } x.push(px); y.push(py); d.push(sum); });
      return { dir: -1, bank: 0.4, z: 240, thick: em * 0.024, size: (em * (geo.small ? 0.17 : 0.13)) / geo.fish, speed: 0.6, path: { x, y, d, len: sum }, cx: geo.W / 2, cy: y0, rx: em, ry: em };
    });
  }
  function calm() {
    const { ask, form, cond, row, text, small } = geo, g = (r, a, b = 4) => [r[0] - a, r[1] - b, r[2] + a, r[3] + b], f = small ? 16 : 26;
    sea.st.rects = [[...g(ask, 8), 0, 24], [...g(cond, 8), 0, 24], [-200, row[1], geo.W + 200, row[3] + 200, 0, f], ...text.map((t) => [...g(t, 6, small ? 0 : -8), 0, f]), [...form, 0, 12]];
  }
  function size(first) {
    cv.style.height = `${foot.offsetHeight + endSec.offsetHeight}px`;
    measure();
    if (!geo.W) return;
    sea.resize(geo.W, Math.round(geo.H)); sea.st.foot = 1;
    calm();
    if (act === 1) { sea.set([...number(), ring()], { now: true }); return; }
    sea.set([ring()], { now: true });
    if (first) sea.seat();
    sea.settle(first ? 0.5 : 0);
    rest();
  }
  const print = () => price.classList.remove('is-pale', 'is-mute');
  function write() {
    act = 1; held = 0; price.classList.add('is-mute');
    const d = number(), share = d[0].path.len / (d[0].path.len + d[1].path.len), N = geo.small ? 80 : 135, { num } = geo, mid = (num[0] + num[2]) / 2;
    // the nearest ones go up, those on the left write the 2; the others stay in the name
    const far = (f) => Math.hypot(f.x - mid, f.y - num[3]), up = [...sea.fish].sort((a, b) => far(a) - far(b)).slice(0, N).sort((a, b) => a.x - b.x), at = new Map(up.map((f, i) => [f, i < N * share ? 0 : 1]));
    sea.set([...d, ring()], { now: true }); for (const m of sea.mills) m.slide = 0;
    sea.seat((f) => at.get(f) ?? 2); sea.rush(1.5, 0); sea.rush(1.5, 1);
  }
  function dive() {
    act = 2; print();
    sea.leave(0.8); sea.set([ring()], { now: true }); sea.seat(null, { along: true }); sea.rush(1.7);
  }
  // the price on screen calls the school, once: written in 1.4 s, inked at 2 s, left at 2.7 s. The price going lets it dive sooner
  function film(dt) {
    if (act > 1) return;
    const y = scrollY - geo.y, H = innerHeight, { num, word } = geo, name = (y + H - word[1]) / Math.min(H, word[3] - word[1]);
    if (!act) { if (name > 0.6) { act = 2; print(); } else if (y + H * (geo.small ? 0.8 : 0.92) > num[3] && sea.ready()) write(); return; }
    held += dt; if (held > 1.95) price.classList.remove('is-pale');
    if (y + 60 > num[3] || held > 2.7) dive();
  }
  function warm() {
    if (tried) return;
    tried = true;
    try {
      sea = createSchool(cv, {
        seed: 5, count: (W) => (W >= 1024 ? 140 : W >= 601 ? 110 : 84), size: (W) => (geo.fish = W >= 601 ? clamp(footWord.offsetHeight * 0.22, 80, 138) : 70),
        word: () => { const w = geo.word, pad = $('.foot-row').offsetLeft; return { text: 'banc', font: (px) => `600 ${px}px Manrope, "Manrope Repli", sans-serif`, x: pad, width: geo.W - 2 * pad, y: w[1] + (w[3] - w[1]) * 0.94 }; },
      });
    } catch (e) { console.warn('banc, pied', e); }
  }
  function create() {
    warm();
    if (!sea) { cv.remove(); footWord.remove(); foot.style.minHeight = '0'; return; }
    size(true);
    let w = foot.clientWidth, h = geo.H;
    const ro = new ResizeObserver(() => { if (foot.clientWidth === w && Math.abs(foot.offsetHeight + endSec.offsetHeight - h) < 1) return; size(false); w = geo.W; h = geo.H; }); ro.observe(foot); ro.observe(endSec);
    whenMono(() => { sea.font(); rest(); });
    sea.back = rest;
    // the figures are printed, always readable; the school takes their place only if they are still below the screen
    if (!running || paused || document.hidden || scrollY + innerHeight * 0.92 >= geo.y + geo.num[3]) act = 2;
    else price.classList.add('is-pale');
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(); }).observe(cv);
  }
  const near = new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    document.fonts.load('600 100px Manrope', 'banc').then(create, create);
  }, { rootMargin: '900px 0px' });
  Promise.resolve(window.__gl).then(() => near.observe(endSec));      // never before the worker has opened WebGL (index.html)
  document.addEventListener('visibilitychange', go);
  // paused, nothing stays half done: the price is printed, and the fish are back in the name
  pauseFns.push(() => {
    if (paused && sea) { const swim = act === 1; act = 2; print(); if (swim) { sea.set([ring()], { now: true }); sea.seat(); sea.settle(0.5); rest(); } }
    go();
  });
  RMQ.addEventListener('change', () => { if (isReduced() && sea) { print(); if (act === 1) { act = 2; size(true); } } go(); rest(); });
  return { warm };
})();

/* =====================================================================
   8. Le recoupement : quand les sources se contredisent (banc-split.js)
   ===================================================================== */
const splitScene = mountSplit({ isReduced, cssOn, isPaused: () => paused, onPause: (fn) => pauseFns.push(fn) });

// le verre : monté une fois la page posée (les polices changent la taille des pièces)
monterVerre();
document.fonts.ready.then(() => document.querySelectorAll('[data-verre]').forEach(peindreVerre));
