/* Auvent · landing « Ciel », v26 : orchestration de la page (script classique ; requiert carte.js, scenario.js, ville.js,
   verre.js, logo-ciel.js, vent-pied.js, eau.js, planning.js).
   Paramètres de revue : ?rm=1 force les mouvements réduits (captures) ; ?ville=lille choisit la ville ; ?etape=0..3 fige le
   planning ; ?fige=1 coupe la pluie et pose tout à l'état final. */
(function () {
  const A = window.Auvent, S = A.scenario, V = A.ville, C = A.carte;
  const NB = ' ';
  const q = new URLSearchParams(location.search);
  const FIGE = q.has('fige');
  const reduit = () => q.has('rm') || FIGE || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // ---------- Textes : français dans index.html, anglais (États-Unis) dans en.html ----------
  // Les scènes restent en France, dans leurs unités (mm, km/h) ; en anglais, les heures passent sur douze heures.
  const FR = document.documentElement.lang !== 'en';
  const nombre = (v, d = 0) => (FR ? v.toFixed(d).replace('.', ',') : v.toFixed(d));
  const T = FR ? {
    jours: ['mardi', 'mercredi', 'jeudi', 'vendredi'],
    semaineProchaine: 'la semaine prochaine',
    mm: (n) => `${n}${NB}mm`,
    moinsDunMm: `moins de 1${NB}mm`,
    pluieDu: (jour) => `de pluie ${jour}`,
    pluieOu: (ville) => ` à ${ville}.`,
    verdict: {
      rien: (ville) => `La météo ne bloque rien cette semaine à ${ville}.`,
      froid: (jour, quand) => `Trop froid${NB}: le coulage de la dalle attendra ${quand}.`,
      coulage: (jour, quand) => `Le coulage de la dalle attendra ${quand}.`,
      nacelle: (jour, quand) => `Trop de vent${NB}: la nacelle attendra ${quand}.`,
      toitVent: (jour, quand) => `Trop de vent${NB}: la pose de la couverture attendra ${quand}.`,
      toitPluie: (jour, quand) => `Trop de pluie${NB}: la pose de la couverture attendra ${quand}.`,
      levage: (jour, quand) => `Trop de vent${NB}: le levage attendra ${quand}.`,
    },
    graphe: { heure: (h) => `${h}${NB}h`, pasMini: 44, creneau: { coulage: 'Coulage prévu', nacelle: 'Nacelle prévue', couverture: 'Couverture prévue', levage: 'Levage prévu' },
      trop: { coulage: 'Trop de pluie pour couler', couverture: 'Trop de pluie pour couvrir' },
      tropVent: { nacelle: 'Trop de vent pour la nacelle', couverture: 'Trop de vent pour couvrir', levage: 'Trop de vent pour lever' },
      limite: (tache, v) => `Limite pour ${{ coulage: 'couler', nacelle: 'la nacelle', couverture: 'couvrir', levage: 'lever' }[tache]}${NB}: ${v}`,
      parHeure: (v) => `${nombre(v, v % 1 ? 1 : 0)}${NB}mm/h`, rafale: (v) => `${nombre(v)}${NB}km/h`, jusqua: (v) => `${NB}: jusqu’à ${v}`, pic: (v) => `${v} au plus fort`, avant: ', avant le coulage', apres: ', après le coulage',
      titre: (jour, ville) => `Pluie prévue ${jour} à ${ville}`, titreVent: (jour, ville) => `Rafales prévues ${jour} à ${ville}`,
      resume: (M, jour, ville, h, v, limite, fort) => `${(M.vent ? T.graphe.titreVent : T.graphe.titre)(jour, ville)}, de 6${NB}h à 20${NB}h. ${T.graphe.creneau[M.tache]} de ${M.de}${NB}h à ${M.a}${NB}h. ${limite}. ` + (h ? `De ${h[0]}${NB}h à ${h[1]}${NB}h, ${(M.vent ? T.graphe.tropVent : T.graphe.trop)[M.tache].toLowerCase()}${T.graphe.jusqua(fort)}.` : `${T.graphe.pic(v)}. La pluie ne dépasse pas la limite pendant le coulage.`) },
    bulletin: {
      lieuNantes: 'Les Bateliers, Nantes', lieu: (ville) => `Votre chantier à ${ville}`, auj: 'aujourd’hui',   // the phone reads Tuesday, 6 a.m.: auj, a site working that very day
      coulage: (jour, h, quand) => `Pas de coulage ${jour}${NB}: trop de pluie dès ${h}${NB}h. On monte les cloisons du RDC à la place. ` + (quand ? `On coule ${quand} à 7${NB}h.` : `On coule ${T.semaineProchaine}.`),
      nacelle: (jour, quand) => `Pas de nacelle ${jour}${NB}: trop de vent. On monte les cloisons du RDC à la place. On ressort la nacelle ${quand || T.semaineProchaine}.`,
      toiture: (jour, vent, quand) => `On ne couvre pas ${jour}${NB}: ${vent ? 'trop de vent' : 'pluie prévue'}. On monte les cloisons du RDC à la place. On couvre ${quand || T.semaineProchaine}.`,
      levage: (jour, quand) => `Pas de levage ${jour}${NB}: trop de vent. On monte les cloisons du RDC à la place. On reprend le levage ${quand || T.semaineProchaine}.`,
      rien: (jour, auj) => `Rien ne change cette semaine${NB}: le coulage ${auj ? 'd’' : 'de '}${jour} est maintenu à 7${NB}h.`,
      veillePluie: (jour, auj) => `Pluie possible ${auj ? 'demain' : jour} matin. On vous dit ${auj ? '' : 'demain '}à 6${NB}h si on coule.`,
      veilleToit: (jour, auj) => `Pluie possible ${auj ? 'demain' : jour}. On vous dit ${auj ? '' : 'demain '}à 6${NB}h si on couvre.`,
      veilleVent: (jour, auj) => `Vent fort possible ${auj ? 'demain' : jour}. On vous dit ${auj ? '' : 'demain '}à 6${NB}h si on monte.`,
      veilleRien: `Semaine calme en vue. On vous le confirme demain à 6${NB}h.`,
    },
    telephone: { lu: `Lu${NB}: le bureau est prévenu.`, probleme: 'Le conducteur de travaux va vous appeler.' },
    essai: {
      bouton: 'Essayer un mois', envoi: 'Envoi en cours', fait: 'C’est noté',
      incomplet: `Cette adresse e-mail n’est pas valide. Exemple${NB}: nom@entreprise.fr`,
      vide: 'Indiquez votre adresse e-mail pour commencer l’essai.',
      merci: (ville) => `Si Auvent existait, vos premières prévisions pour ${ville} arriveraient demain à 6${NB}h. Rien n’a été envoyé.`,
    },
  } : {
    jours: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    semaineProchaine: 'next week',
    mm: (n) => `${n}${NB}mm (${(n / 25.4).toFixed(2)}${NB}in)`,
    moinsDunMm: `less than 1${NB}mm (0.04${NB}in)`,
    pluieDu: (jour) => `of rain on ${jour}`,
    pluieOu: (ville) => ` in ${ville}.`,
    verdict: {
      rien: (ville) => `The weather won’t stop any work in ${ville} this week.`,
      froid: (jour, quand) => `${jour} will be too cold to pour. The slab will have to wait until ${quand}.`,
      coulage: (jour, quand) => `${jour}’s slab pour will have to wait until ${quand}.`,
      nacelle: (jour, quand) => `Wind will keep the boom lift down until ${quand}.`,
      toitVent: (jour, quand) => `Wind will push ${jour}’s roofing to ${quand}.`,
      toitPluie: (jour, quand) => `Rain will push ${jour}’s roofing to ${quand}.`,
      levage: (jour, quand) => `Wind will push ${jour}’s crane work to ${quand}.`,
    },
    graphe: { heure: (h) => (h === 12 ? 'noon' : `${h % 12}${NB}${h < 12 ? 'a.m.' : 'p.m.'}`), pasMini: 60, creneau: { coulage: 'Planned pour', nacelle: 'Planned boom lift work', couverture: 'Planned roofing', levage: 'Planned crane work' },
      trop: { coulage: 'Too much rain to pour', couverture: 'Too much rain for roofing' },
      tropVent: { nacelle: 'Too windy for the boom lift', couverture: 'Too windy for roofing', levage: 'Too windy for the crane' },
      limite: (tache, v) => `${{ coulage: 'Pour', nacelle: 'Boom lift', couverture: 'Roofing', levage: 'Crane' }[tache]} limit: ${v}`,
      parHeure: (v) => `${nombre(v, v % 1 ? 1 : 0)}${NB}mm/h (${v < 0.13 ? 'under 0.01' : nombre(v / 25.4, 2)}${NB}in/h)`, rafale: (v) => `${nombre(v)}${NB}km/h (${nombre(v / 1.609344)}${NB}mph)`, jusqua: (v) => `, up to ${v}`, pic: (v) => `${v} at its heaviest`, avant: ', before the pour', apres: ', after the pour',
      titre: (jour, ville) => `Rain forecast for ${jour} in ${ville}`, titreVent: (jour, ville) => `Gust forecast for ${jour} in ${ville}`,
      resume: (M, jour, ville, h, v, limite, fort) => (`${(M.vent ? T.graphe.titreVent : T.graphe.titre)(jour, ville)}, 6 a.m. to 8 p.m. ${T.graphe.creneau[M.tache]} from ${T.graphe.heure(M.de)} to ${T.graphe.heure(M.a)}. ${limite}. ` + (h ? `From ${T.graphe.heure(h[0])} to ${T.graphe.heure(h[1])}, ${(M.vent ? T.graphe.tropVent : T.graphe.trop)[M.tache].toLowerCase()}${T.graphe.jusqua(fort)}.` : `${T.graphe.pic(v)}. The rain stays under the limit during the pour.`)).replace(/m\.\./g, 'm.') },
    bulletin: {
      lieuNantes: 'Les Bateliers, Nantes', lieu: (ville) => `Your job site in ${ville}`, auj: 'today',
      coulage: (jour, h, quand) => `No pour ${jour}: too much rain from ${T.graphe.heure(h)} on. We’ll put up the first-floor partitions instead and pour ${quand ? `${quand} at 7${NB}a.m.` : `${T.semaineProchaine}.`}`,
      nacelle: (jour, quand) => `No boom lift ${jour}: too much wind. We’ll put up the first-floor partitions instead. The lift is back ${quand || T.semaineProchaine}.`,
      toiture: (jour, vent, quand) => `No roofing ${jour}: ${vent ? 'too much wind' : 'rain'}. We’ll put up the first-floor partitions instead. Roofing is back on ${quand || T.semaineProchaine}.`,
      levage: (jour, quand) => `No crane work ${jour}: too much wind. We’ll put up the first-floor partitions instead. The crane is back ${quand || T.semaineProchaine}.`,
      rien: (jour) => `Nothing changes this week: ${jour}’s pour is on for 7${NB}a.m.`,
      veillePluie: (jour, auj) => `Rain possible ${auj ? 'tomorrow' : jour} morning. We’ll confirm the pour ${auj ? '' : 'tomorrow '}at 6${NB}a.m.`,
      veilleToit: (jour, auj) => `Rain possible ${auj ? 'tomorrow' : jour}. We’ll confirm the roofing ${auj ? '' : 'tomorrow '}at 6${NB}a.m.`,
      veilleVent: (jour, auj) => `Strong wind possible ${auj ? 'tomorrow' : jour}. We’ll confirm the plan ${auj ? '' : 'tomorrow '}at 6${NB}a.m.`,
      veilleRien: `Calm week ahead. We’ll confirm the pour tomorrow at 6${NB}a.m.`,
    },
    telephone: { lu: 'Read. The office has been notified.', probleme: 'Your superintendent will call you.' },
    essai: {
      bouton: 'Try it for a month', envoi: 'Sending', fait: 'Thanks',
      incomplet: 'This email address isn’t valid. Example: name@company.com',
      vide: 'Enter your email address to start your trial.',
      merci: (ville) => `Your first forecast for ${ville} would arrive tomorrow at 6${NB}a.m. Auvent is a fictional brand. Nothing was sent.`,
    },
  };
  // le squelette de l'artefact pose <html> sans langue : sans elle, un lecteur d'écran lit la page avec une voix anglaise
  if (FR) document.documentElement.lang = 'fr';
  if (q.has('rm') || FIGE) document.documentElement.classList.add('rm');

  // ---------- Logo ----------
  // It is written in the page for the first image; the script takes over the same drawing to let the wind through it.
  const logoTete = $('.tete-marque [data-logo]');
  const ctlLogo = A.logo.monter(logoTete, { rafale: false });
  $('.tete-marque').addEventListener('mouseenter', () => ctlLogo.souffle());
  // Le mot géant du pied prend le vent (marque/vent-pied.js, direction « champ ») : rafales à l'entrée à l'écran, au
  // passage rapide du pointeur sur le mot, au défilement rapide ; au repos en moins de 5 s ; posé en mouvements réduits.
  A.ventPied.pied = A.ventPied.monter($('.pied-mot [data-logo]'), { direction: 'champ', id: 'pied', zone: $('.pied-mot'), anime: !reduit() });

  // ---------- The visitor's city ----------
  // One choice, in the hero; the chart, the message on the phone and the form follow it down the page.
  const heros = $('#haut'), choixVille = $('#ville'), choixEssai = $('#essai-ville'), sortie = $('#sortie');
  const connue = (id) => C.VILLES.some((v) => v.id === id);
  let ville = 'nantes';
  const CLE_VILLE = 'auvent-ville';                 // kept for the other language
  // Le verdict : la tâche que la météo bloque, le jour, et quand elle reprend. La cause est dite quand ce n'est pas la
  // pluie que mesure l'instrument (le vent, le froid du matin). Aucune mesure dans la phrase : elle est au-dessus.
  function verdictDe(b) {
    if (!b.cle) return T.verdict.rien(b.nom);
    const J = T.jours[b.jour], suite = b.prochain(b.cle), quand = suite !== null ? T.jours[suite] : T.semaineProchaine;
    if (b.cle === 'coulage') {
      const froid = !b.types.coulage[b.jour].heures.some((t) => b.serie[t].pluie > 1);
      return froid ? T.verdict.froid(J, quand) : T.verdict.coulage(J, quand);
    }
    if (b.cle === 'nacelle') return T.verdict.nacelle(J, quand);
    if (b.cle === 'couverture') return auVent(b) ? T.verdict.toitVent(J, quand) : T.verdict.toitPluie(J, quand);
    return T.verdict.levage(J, quand);
  }
  // cause dominante d'une toiture arrêtée : ce qui dépasse sa limite pendant le plus d'heures, le vent ou la pluie
  const auVent = (b) => { const L = V.TRAVAUX.couverture.limite, h = b.types.couverture[b.jour].heures, n = (q) => h.filter((t) => b.serie[t][q] > L[q]).length; return n('rafales') > n('pluie'); };
  // the name of a city never breaks at its hyphen
  const enBloc = (texte, nom) => texte.replace(nom, `<span class="en-bloc">${nom}</span>`);
  const texteMm = (mm) => (mm < 1 ? T.moinsDunMm : T.mm(mm));
  const niveauDe = (b) => (b.mm < 1 ? 0 : Math.round(b.mm));       // la mesure et le niveau disent la même valeur
  // The number is what the water says at this instant: both move on the same spring, and it is written only when it changes.
  let mmVise = 15, mmEcrit = 15;
  function lireNiveau(niveau) {
    const n = mmVise < 1 && niveau < 1 ? 0 : Math.max(1, Math.round(niveau)); if (n === mmEcrit) return; mmEcrit = n;
    $('#cote-mm').classList.toggle('long', !n);
    $('#cote-mm').innerHTML = texteMm(n).replace(/( \(.*)?$/, '<span class="pouces">$1</span>');
  }
  function choisirVille(id, anime = true) {
    const b = V.bilan(id), mm = niveauDe(b); ville = id;
    const verdict = $('.heros-verdict');
    $('#verdict').innerHTML = enBloc(verdictDe(b), b.nom);
    // in the same frame as the new words, so they never show, leave and come back
    if (anime && !reduit()) { verdict.getAnimations().forEach((x) => x.cancel()); verdict.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.3, 0, .3, 1)' }); }
    mmVise = mm;                                     // the number is read off the water, all the way up (lireNiveau)
    $('#cote-quand').textContent = T.pluieDu(T.jours[b.jour]);
    $('#cote-ou').textContent = T.pluieOu(b.nom);
    choixVille.value = choixEssai.value = id;
    if (anime) { eau.aller(mm); if (averse) averse(3000); eau.pleuvoir(mm > 0 ? [0, 0.42, 0.95, 1.7] : []); } else eau.poser(mm);
    bulletin(b); releve(b, anime);
  }
  choixVille.addEventListener('change', () => { choisirVille(choixVille.value); try { sessionStorage.setItem(CLE_VILLE, ville); } catch (e) { /* the city is only lost with the language */ } });
  // back on the page: the browser may put the last choice back in the lists after the script has read them
  addEventListener('pageshow', () => { const e = choixEssai.value; if (choixVille.value !== ville) { choisirVille(choixVille.value, false); choixEssai.value = e; } });

  // ---------- Héros : l'eau de l'instrument (landing/eau.js) ----------
  // Les repères de l'image, en fractions de la hauteur, placent aussi la mesure en CSS (landing.css, .heros-sortie) : --mm
  // suit la surface à chaque image. Sous 1 mm, la ligne de lecture se pose au fond de l'éprouvette.
  let mmLu = 15;
  const eau = A.eau.monter($('#eau'), $('#objet'), {
    mm: 15, source: 'images/tube-sec.webp', calme: reduit,
    surNiveau(mm) { lireNiveau(mm); const v = Math.max(0.36, mm); if (Math.abs(v - mmLu) < 0.002) return; mmLu = v; sortie.style.setProperty('--mm', v.toFixed(3)); },
  });
  const IMG = A.eau.IMG;

  // ---------- Héros : l'averse (canvas, 19,5° depuis la verticale) ----------
  // Une averse dure 4 s, puis passe : les gouttes ne renaissent plus et s'effacent en 0,9 s. Elle revient à chaque
  // changement de ville (WCAG 2.2.2 : aucun mouvement automatique au-delà de 5 s). L'entonnoir la recueille : une goutte
  // qui atteint sa bouche y entre (elle est coupée au bord), et sous l'entonnoir, à l'abri de son pavillon, il ne pleut pas.
  let averse = null;
  function pluie() {
    const cv = $('#pluie'), ctx = cv.getContext('2d');
    const ang = (19.5 * Math.PI) / 180, sx = Math.sin(ang), sy = Math.cos(ang), pente = sx / sy;
    let W = 0, H = 0, dpr = 1, gouttes = [], raf = 0, visible = true, t0 = 0, fin = 0, debut = 0;
    let bouche = null;                  // l'entonnoir dans le repère du canvas : { y, g, d }
    const EFFACE = 900;
    const N = () => Math.round(clamp((W * H) / 9000, 60, 220));
    function mesurer() {
      const f = $('#objet').getBoundingClientRect(), c = cv.getBoundingClientRect();
      const s = Math.min(f.width / IMG.w, f.height / IMG.h);
      if (!s) { bouche = null; return; }
      const ox = f.left - c.left + (f.width - IMG.w * s) / 2, oy = f.top - c.top + (f.height - IMG.h * s) / 2;
      bouche = { y: oy + IMG.bordY * s, g: ox + (IMG.bordG + 10) * s, d: ox + (IMG.bordD - 10) * s };
    }
    function taille() {
      dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      gouttes = Array.from({ length: N() }, () => ({ x: rnd() * (W + H * 0.4) - H * 0.35, y: rnd() * H, l: 26 + rnd() * 70, v: 700 + rnd() * 600, a: 0.035 + rnd() * 0.1 }));
      mesurer();
      dessiner(0);
    }
    // sous la bouche, à l'abri : le point, remonté le long de la pluie jusqu'à la hauteur de la bouche, tombe dans l'entonnoir
    const abrite = (x, y) => bouche && y > bouche.y && (() => { const xb = x - (y - bouche.y) * pente; return xb > bouche.g && xb < bouche.d; })();
    function dessiner(dt, now = 0) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1; ctx.lineCap = 'round';
      const k = now ? Math.min(clamp((now - debut) / 700), clamp(1 - (now - fin) / EFFACE)) : 1;      // la pluie vient en 0,7 s, passe, puis s'efface
      for (const g of gouttes) {
        if (g.mort) continue;
        g.y += g.v * dt; g.x += g.v * dt * pente;
        if (g.y - g.l > H) {
          if (now && now > fin) { g.mort = true; continue; }
          g.y = -g.l * sy; g.x -= H * pente + g.l * sx;
        }
        let x1 = g.x, y1 = g.y;
        const x0 = x1 - sx * g.l, y0 = y1 - sy * g.l;
        if (abrite(x1, y1)) {
          if (y0 >= bouche.y) continue;                 // déjà dans l'entonnoir
          const u = (bouche.y - y0) / (y1 - y0);         // coupée au bord de la bouche
          x1 = x0 + (x1 - x0) * u; y1 = bouche.y;
        }
        const gr = ctx.createLinearGradient(x0, y0, x1, y1);
        gr.addColorStop(0, 'rgba(188,205,232,0)'); gr.addColorStop(1, `rgba(220,228,239,${(g.a * k).toFixed(4)})`);
        ctx.strokeStyle = gr; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }
    function boucle(now) {
      const dt = t0 ? Math.min(0.05, (now - t0) / 1000) : 0; t0 = now; dessiner(dt, now);
      if (now > fin + EFFACE) { ctx.clearRect(0, 0, W, H); raf = 0; return; }
      raf = visible ? requestAnimationFrame(boucle) : 0;
    }
    new ResizeObserver(() => { taille(); if (!reduit() && !raf) ctx.clearRect(0, 0, W, H); }).observe(cv);
    new ResizeObserver(mesurer).observe($('#objet'));
    if (reduit()) return;
    averse = (ms) => {
      mesurer();
      const t = performance.now(); if (t > fin) debut = t; fin = t + ms; gouttes.forEach((g) => (g.mort = false));
      if (!raf && visible) { t0 = 0; raf = requestAnimationFrame(boucle); }
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting; cancelAnimationFrame(raf); raf = 0; t0 = 0;
      if (visible && performance.now() < fin + EFFACE) raf = requestAnimationFrame(boucle);
    }).observe(cv);
  }

  // ---------- The sky: what colour is the page at height y? ----------
  // The same runs of colour as the sections (landing.css), read once. The veil under the header is painted with the sky
  // that is exactly behind it, so it hides what scrolls without ever showing itself; the tone of the header follows too.
  // Heights are read when the page changes size, never while it scrolls.
  const tete = $('#tete'), voilage = $('#tete-voilage');
  const css = getComputedStyle(document.documentElement);
  const course = (nom) => css.getPropertyValue(nom).split(',').map((s) => { const [c, p] = s.trim().split(/\s+/), n = parseInt(c.slice(1), 16); return [parseFloat(p) / 100, n >> 16, (n >> 8) & 255, n & 255]; });
  const CIEL = { nuit: course('--ciel-nuit'), aube: course('--ciel-aube'), soir: course('--ciel-soir'), pied: course('--ciel-pied') };
  const lireCourse = (c, t) => {
    t = clamp(t); let i = 1; while (i < c.length - 1 && c[i][0] < t) i++;
    const a = c[i - 1], b = c[i], k = clamp((t - a[0]) / (b[0] - a[0]));
    return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * k);
  };
  const P = { vh: 0, sections: [], etapes: [], rail: 1 };
  function mesurerPage() {
    const y = scrollY, haut = (el) => el.getBoundingClientRect().top + y;
    const st = getComputedStyle(document.documentElement), px = (n) => parseFloat(st.getPropertyValue(n)) || 0;
    P.vh = innerHeight; P.large = innerWidth >= 1100;
    P.heros = $('#traduction').getBoundingClientRect().top + y; P.plan = haut($('#planning')); P.tarif = haut($('#tarif')); P.pied = haut($('#pied')); P.fin = P.pied + $('#pied').offsetHeight;
    P.aubeH = px('--aube-h'); P.aube = P.plan - px('--aube-haut'); P.soir = P.tarif - px('--soir-haut');
    P.sections = cibles.map((s) => { const r = s.getBoundingClientRect(); return [r.top + y, r.bottom + y]; });
    P.etapes = etapes.map(haut); P.rail = listeEtapes.offsetHeight || 1;
  }
  function ciel(y) {
    if (y < P.heros) return lireCourse(CIEL.nuit, y / P.heros);
    if (y < P.plan + P.aubeH) return lireCourse(CIEL.aube, (y - P.aube) / P.aubeH);
    if (y < P.pied) return lireCourse(CIEL.soir, (y - P.soir) / P.aubeH);
    return lireCourse(CIEL.pied, (y - P.pied) / (P.fin - P.pied));
  }
  // The tone is read at the height of the logo, by luminance: above 0.18 black ink wins, below it white does. At the turn
  // neither would reach 4.5:1 on the bare sky, so the veil is held a little lighter (0.222) or a little darker (0.145).
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  let voilePeint = '';
  function contexte(y) {
    const m = ciel(y + 36), L = 0.2126 * lin(m[0]) + 0.7152 * lin(m[1]) + 0.0722 * lin(m[2]), ctx = L > 0.18 ? 'jour' : 'nuit';
    const k = (ctx === 'jour' ? Math.max(1, 0.222 / L) : Math.min(1, 0.145 / L)) ** (1 / 2.2);
    const c = [0, 24, 48, 72, 96].map((d) => ciel(y + d).map((v) => Math.min(255, v * k))), s = c.map((v) => `rgb(${v.map((x) => x.toFixed(1)).join(' ')})`).join(', ');
    if (s !== voilePeint) { voilePeint = s; voilage.style.backgroundImage = `linear-gradient(180deg, ${s})`; }
    if (tete.dataset.contexte !== ctx) {
      tete.dataset.contexte = ctx;
      tete.classList.toggle('av-nuit', ctx === 'nuit'); tete.classList.toggle('av-jour', ctx === 'jour');
      ['.tete-liens', '.lang', '.tete-menu'].forEach((q) => $(q) && A.verre.peindre($(q)));
    }
  }
  const curseur = $('.tete-curseur');
  // L'indicateur se pose au sous-pixel près (offsetLeft et offsetWidth arrondis le décalaient jusqu'à 0,45 px vers la
  // droite). Quand il est invisible, il se pose sans glisser : à l'entrée dans la barre, il apparaît sous le lien visé au
  // lieu de partir du dernier lien survolé.
  const liens = $('.tete-liens');
  const liensTete = $$('.tete-liens a'), liensFeuille = $$('.tete-feuille-nav a');
  let entree = true, actif = -1;
  const viser = (a) => {
    const R = liens.getBoundingClientRect(), r = a.getBoundingClientRect();
    if (!R.width) return;
    if (entree) curseur.style.transition = 'none';
    curseur.style.width = r.width + 'px';
    curseur.style.transform = `translateX(${r.left - R.left - liens.clientLeft}px)`;
    if (entree) { void curseur.offsetWidth; curseur.style.transition = ''; entree = false; }
  };
  // L'indicateur est visible au survol, au focus, ou au repos sous la section lue. Quand il était invisible, il apparaît
  // en place au lieu de glisser depuis le dernier lien visé.
  const pris = () => liens.matches(':hover') || liens.matches(':focus-within');
  liens.addEventListener('pointerenter', () => { if (actif < 0 && !liens.matches(':focus-within')) entree = true; });
  liens.addEventListener('focusin', (e) => { if (actif < 0 && !liens.contains(e.relatedTarget) && !liens.matches(':hover')) entree = true; });
  const reposer = () => { if (!pris() && actif >= 0) viser(liensTete[actif]); };
  liens.addEventListener('pointerleave', () => requestAnimationFrame(reposer));
  liens.addEventListener('focusout', () => requestAnimationFrame(reposer));
  liensTete.forEach((a) => { a.addEventListener('pointerenter', () => viser(a)); a.addEventListener('focus', () => viser(a)); });
  viser(liensTete[0]);
  // Section active : celle qui passe à 40 % de la hauteur de l'écran ; aria-current dans la barre et dans le menu
  const cibles = liensTete.map((a) => $(a.getAttribute('href')));
  function sectionActive(defilement) {
    const y = defilement + P.vh * 0.4;
    // the questions live inside the pricing section: once passed, they stay the current ones until its end
    let i = -1, dedans = false;
    P.sections.forEach(([a, b], k) => { if (a <= y) { i = k; dedans = dedans || b > y; } });
    if (!dedans) i = -1;
    if (i === actif) return;
    if (actif < 0 && !pris()) entree = true;
    actif = i;
    [liensTete, liensFeuille].forEach((L) => L.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))));
    liens.classList.toggle('a-actif', i >= 0);
    if (i >= 0 && !pris()) viser(liensTete[i]);
  }

  // ---------- En-tête : le menu de téléphone ----------
  // Une feuille qui se déroule sous l'en-tête comme la toile d'un store (clip-path du haut vers le bas), un voile sur la
  // page. Ouvert : la page est inerte et ne défile plus, le focus va au premier lien et reste dans le menu (bouton,
  // liens, appel) ; Échap, le voile ou un lien le ferment. Mouvements réduits : il s'ouvre et se ferme d'un coup.
  const btnMenu = $('#tete-menu'), feuille = $('#tete-feuille'), voile = $('#tete-voile');
  const horsMenu = ['#contenu', '#pied', '.evitement'].map((s) => $(s)).filter(Boolean);
  let menuOuvert = false, animMenu = null;
  const COURBE_STD = 'cubic-bezier(.2,0,0,1)';
  function ouvrirMenu() {
    if (menuOuvert) return;
    menuOuvert = true;
    feuille.hidden = false; voile.hidden = false;
    btnMenu.setAttribute('aria-expanded', 'true');
    tete.classList.add('menu-ouvert'); document.documentElement.classList.add('menu-ouvert');
    horsMenu.forEach((el) => (el.inert = true));
    A.verre.peindre($('.tete-feuille-fond'));
    if (animMenu) animMenu.cancel();
    if (!reduit()) {
      animMenu = feuille.animate([{ clipPath: 'inset(0 0 100% 0 round 24px)' }, { clipPath: 'inset(0 0 0% 0 round 24px)' }], { duration: 460, easing: COURBE_STD });
      voile.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'linear' });
      $$('.tete-feuille-nav a, .tete-feuille-appel', feuille).forEach((a, i) => a.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 110 + i * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    }
    liensFeuille[0].focus();
  }
  function fermerMenu(rendre = true) {
    if (!menuOuvert) return;
    menuOuvert = false;
    btnMenu.setAttribute('aria-expanded', 'false');
    tete.classList.remove('menu-ouvert'); document.documentElement.classList.remove('menu-ouvert');
    horsMenu.forEach((el) => (el.inert = false));
    const fin = () => { if (!menuOuvert) { feuille.hidden = true; voile.hidden = true; } };
    if (animMenu) animMenu.cancel();
    if (reduit()) fin();
    else {
      animMenu = feuille.animate([{ clipPath: 'inset(0 0 0% 0 round 24px)' }, { clipPath: 'inset(0 0 100% 0 round 24px)' }], { duration: 280, easing: 'cubic-bezier(.4,0,1,1)' });
      voile.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'linear', fill: 'forwards' });
      animMenu.onfinish = fin;
    }
    if (rendre) btnMenu.focus();
  }
  btnMenu.addEventListener('click', () => (menuOuvert ? fermerMenu() : ouvrirMenu()));
  voile.addEventListener('click', () => fermerMenu());
  tete.addEventListener('click', (e) => { if (e.target.closest('a')) fermerMenu(false); });
  addEventListener('keydown', (e) => {
    if (!menuOuvert) return;
    if (e.key === 'Escape') { e.preventDefault(); fermerMenu(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('a, button', tete).filter((x) => x.getClientRects().length), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches) fermerMenu(false); });

  // ---------- « À 6 h » : la journée de la ville, mesurée par ce qui arrête le chantier ----------
  // The chart shows the thing that stops the work, with its limit and the hours of that work. Rain: one tube per hour, filled
  // with the rain of that hour, with the water of the instrument. Wind: the line of the gusts, drawn like the front of the
  // schedule below (its teeth where the gusts are over the limit), and one arrow per hour, which turns when the front passes.
  // One scale for every city (0 to 3.5 mm per hour, 20 to 78 km/h): the limit of a task is always at the same height.
  const HEURES = V.HEURES, part = { pluie: (v) => v / 3.5, rafales: (v) => (v - 20) / 58 };
  function mesure(b) {
    const tache = b.cle || 'coulage', K = V.TRAVAUX[tache], vent = !K.limite.pluie || (tache === 'couverture' && auVent(b));
    return { tache, vent, quoi: vent ? 'rafales' : 'pluie', limite: vent ? K.limite.rafales : K.limite.pluie, de: K.de, a: K.a };
  }
  const hote = $('#releve-graphe'), legende = $('#releve-limite');
  hote.innerHTML = `<div class="tubes"><canvas></canvas><div class="tubes-limite"><span></span></div><div class="tubes-trop"></div>${HEURES.map((h, i) => `<span class="tubes-heure" data-h="${h}" style="left:calc(var(--pas) * ${i + 0.5})">${T.graphe.heure(h)}</span>`).join('')}<div class="tubes-creneau"></div></div>`;
  const tubes = (() => {
    const cv = hote.querySelector('canvas'), ctx = cv.getContext('2d'), serie15 = () => new Float64Array(15);
    // two readings, each with its own values and springs, in shares of the height; m: 0 the rain is shown, 1 the wind
    const lu = () => ({ cible: serie15(), vu: serie15(), v: serie15(), depart: serie15() }), eau15 = lu(), air = lu();
    const bleu = serie15(), bleuA = new Uint8Array(15);
    const vent = { angle: serie15(), limite: 0.5, x0: 0, x1: 0, fort: 0, fortA: 0 };
    let W = 0, H = 0, pas = 0, l = 0, ry = 0, S = null, raf = 0, avant = 0, t = 0, visible = false, m = 0, mA = 0;
    const lisse = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    // Three sprites, computed once per size: the empty glass, the water, the water over the limit. Same light as the gauge
    // (a window on the left, its echo on the right), same darker edges.
    function sprite(f) {
      const c = document.createElement('canvas'); c.width = l; c.height = H; const x = c.getContext('2d'), im = x.createImageData(l, H), d = im.data, R = l / 2, q = 3;
      for (let j = 0; j < H; j++) for (let i = 0; i < l; i++) {
        let r = 0, g = 0, b = 0, a = 0;
        for (let k = 0; k < q * q; k++) {
          const X = i + ((k % q) + 0.5) / q - R, Y = j + (((k / q) | 0) + 0.5) / q, yb = Y - (H - R);
          if (Y < ry && (X / R) ** 2 + ((Y - ry) / ry) ** 2 > 1) continue;                 // the mouth: open, seen from slightly above
          const bord = yb > 0 ? Math.hypot(X, yb) / R : Math.abs(X) / R; if (bord > 1) continue;
          const p = f(X / R, bord, Y, R); r += p[0] * p[3]; g += p[1] * p[3]; b += p[2] * p[3]; a += p[3];
        }
        if (!a) continue; const o = (j * l + i) * 4; d[o] = r / a; d[o + 1] = g / a; d[o + 2] = b / a; d[o + 3] = (255 * a) / (q * q);
      }
      x.putImageData(im, 0, 0); return c;
    }
    const trait = (x, c, e) => Math.exp(-(((x - c) / e) ** 2));
    function taille() {
      const dpr = Math.min(3, devicePixelRatio || 1), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (!w || !h) return false; if (w === W && h === H && S) return true;
      W = cv.width = w; H = cv.height = h; pas = W / 15; l = Math.round(Math.min(34 * dpr, pas * 0.6)); if (l % 2) l++; ry = l * 0.075;
      const fil = 1.1 * dpr / (l / 2);                              // a hairline of the screen, in radii
      const paroi = (e) => trait(e, 1 - fil * 0.6, fil * 0.75);
      const verre = sprite((u, e) => [226, 236, 250, clamp(0.045 + 0.5 * paroi(e) * (0.72 - 0.28 * u) + 0.1 * lisse(0.6, 0.98, e) + 0.2 * trait(u, -0.56, 0.11) + 0.07 * trait(u, 0.6, 0.16))]);
      const plein = (fonce, clair) => sprite((u, e, y) => {
        const k = clamp((1 - lisse(0.35, 1, e) * 0.62) * (1.04 - 0.24 * (y / H)) + 0.34 * trait(u, -0.56, 0.12) + 0.1 * trait(u, 0.6, 0.14)), w = paroi(e) * 0.42;
        return [0, 1, 2].map((i) => { const c = fonce[i] + (clair[i] - fonce[i]) * k; return c + (235 - c) * w * (i === 2 ? 1 : 0.8); }).concat(0.96);
      });
      S = { verre, eau: plein([20, 48, 92], [92, 136, 196]), trop: plein([8, 44, 150], [66, 136, 255]) };
      return true;
    }
    function surface(x, y, bleu, h) {
      // the top of the water: the ellipse seen from slightly above, its bright near edge, the darker bend below it
      // (in the round bottom the surface is as wide as the glass is there)
      const R = l / 2, coupe = h < R ? Math.sqrt(1 - ((R - h) / R) ** 2) : 1, rx = Math.max(1, R * coupe - Math.max(1, l * 0.045)), cx = x + R, ry1 = ry * coupe;
      ctx.beginPath(); ctx.ellipse(cx, y, rx, ry1, 0, 0, 7); ctx.fillStyle = bleu ? 'rgb(150 188 255)' : 'rgb(150 180 220)'; ctx.fill();
      const fil = Math.max(1, l * 0.036);
      ctx.beginPath(); if (h > l * 0.35) { ctx.ellipse(cx, y + fil * 1.6, rx, ry1, 0, 0.12, Math.PI - 0.12); ctx.lineWidth = fil * 1.5; ctx.strokeStyle = bleu ? 'rgb(12 52 168 / .5)' : 'rgb(14 40 84 / .5)'; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(cx, y, rx, ry1, 0, 0, Math.PI); ctx.lineWidth = fil; ctx.strokeStyle = 'rgb(240 246 255 / .95)'; ctx.stroke();
    }
    function peindreEau(force) {
      const bord = Math.max(1, l * 0.032);
      for (let i = 0; i < 15; i++) {
        const x = Math.round((i + 0.5) * pas - l / 2), h = clamp(eau15.vu[i]) * H;
        ctx.globalAlpha = force; ctx.drawImage(S.verre, x, 0);
        ctx.beginPath(); ctx.ellipse(x + l / 2, ry + bord, l / 2 - bord, ry, 0, 0, 7); ctx.lineWidth = bord; ctx.strokeStyle = 'rgb(226 236 250 / .5)'; ctx.stroke();
        if (h < 1.5) continue;
        const y = H - h;
        for (const [im, a] of [[S.eau, 1], [S.trop, bleu[i]]]) {
          if (a < 0.004) continue; ctx.globalAlpha = a * force; ctx.save(); ctx.beginPath(); ctx.rect(x, y, l, H - y); ctx.clip(); ctx.drawImage(im, x, 0); ctx.restore();
        }
        ctx.globalAlpha = force;
        surface(x, y, bleu[i] > 0.5, h);
      }
      ctx.globalAlpha = 1;
    }
    // The wind. The curve goes through the fifteen gusts (Catmull-Rom); what is over the limit during the work takes the
    // signal blue, a heavier line and the teeth of a front.
    const N = 12, HAUTEUR = (x) => H - x * H;
    function courbe() {
      const v = air.vu, pt = [], y = (i) => HAUTEUR(Math.max(0.012, i < 0 ? v[0] + (v[1] - v[0]) * i : i > 14 ? v[14] + (v[14] - v[13]) * (i - 14) : v[i]));   // both ends go on with their slope, never under the axis
      for (let i = -1; i < 15; i++) for (let k = 0; k < N; k++) {
        const u = k / N, a = y(i - 1), b = y(i), c = y(i + 1), d = y(i + 2);
        pt.push([(i + 0.5 + u) * pas, 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u)]);
      }
      return pt.filter((q) => q[0] >= 0 && q[0] <= W);
    }
    function tracer(pt) { ctx.beginPath(); pt.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); }
    function peindreVent(force) {
      const encre = matchMedia('(forced-colors: active)').matches ? getComputedStyle(hote).color : '';   // forced colours: the ink of the text
      const pt = courbe(), dpr = W / cv.clientWidth, yl = HAUTEUR(vent.limite), F = vent.fort * force;
      ctx.lineJoin = ctx.lineCap = 'round';
      const trop = pt.filter((q) => q[0] >= vent.x0 * pas && q[0] <= vent.x1 * pas && q[1] < yl);
      if (trop.length > 1 && F > 0.004) {
        tracer(trop); ctx.lineTo(trop[trop.length - 1][0], yl); ctx.lineTo(trop[0][0], yl); ctx.closePath();
        ctx.globalAlpha = F * 0.2; ctx.fillStyle = 'rgb(66 136 255)'; ctx.fill();
      }
      ctx.globalAlpha = force; tracer(pt); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = encre || 'rgb(188 205 232)'; ctx.stroke();
      if (trop.length > 1 && F > 0.004) {
        ctx.globalAlpha = F; ctx.strokeStyle = ctx.fillStyle = 'rgb(92 150 255)'; ctx.lineWidth = 3 * dpr; tracer(trop); ctx.stroke();
        let L = 0; for (let i = 1; i < trop.length; i++) L += Math.hypot(trop[i][0] - trop[i - 1][0], trop[i][1] - trop[i - 1][1]);
        const n = Math.max(1, Math.round(L / (46 * dpr))), ecart = L / n, d = 6.5 * dpr, h = 9 * dpr * vent.fort; let s = 0, k = 0;
        for (let i = 1; i < trop.length; i++) {
          const [ax, ay] = trop[i - 1], [bx, by] = trop[i], e = Math.hypot(bx - ax, by - ay);
          while (k < n && (k + 0.5) * ecart <= s + e) {
            const u = ((k + 0.5) * ecart - s) / e, x = ax + (bx - ax) * u, y = ay + (by - ay) * u, tx = (bx - ax) / e, ty = (by - ay) / e;
            ctx.beginPath(); ctx.moveTo(x - tx * d, y - ty * d); ctx.lineTo(x + tx * d, y + ty * d); ctx.lineTo(x + ty * h, y - tx * h); ctx.closePath(); ctx.fill(); k++;
          }
          s += e;
        }
      }
      // one arrow per hour, where the wind goes; longer when it is stronger
      for (let i = 0; i < 15; i++) {
        const g = air.vu[i], R = Math.min(pas * 0.42, 17 * dpr) * (0.45 + 0.7 * g), a = vent.angle[i], c = Math.cos(a), s = Math.sin(a), x = (i + 0.5) * pas, y = H - 24 * dpr, tete = 6 * dpr;
        const fort = i >= vent.x0 && i < vent.x1 && g > vent.limite ? vent.fort : 0;
        for (const [coul, f] of [[encre || 'rgb(150 176 214)', 1 - fort], ['rgb(92 150 255)', fort]]) {
          if (f < 0.004) continue; ctx.globalAlpha = force * f; ctx.strokeStyle = ctx.fillStyle = coul; ctx.lineWidth = 1.75 * dpr;
          ctx.beginPath(); ctx.moveTo(x - c * R, y + s * R); ctx.lineTo(x + c * (R - tete * 0.6), y - s * (R - tete * 0.6)); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + c * R, y - s * R); ctx.lineTo(x + c * (R - tete) - s * tete * 0.52, y - s * (R - tete) - c * tete * 0.52); ctx.lineTo(x + c * (R - tete) + s * tete * 0.52, y - s * (R - tete) + c * tete * 0.52); ctx.closePath(); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    function peindre() { ctx.clearRect(0, 0, W, H); if (m < 0.996) peindreEau(1 - m); if (m > 0.004) peindreVent(m); }
    function image(now) {
      raf = 0; const pasT = avant ? Math.min(0.034, (now - avant) / 1000) : 0; avant = now; t += pasT;
      const n = Math.max(1, Math.ceil(pasT / 0.004)), W0 = 11.5, dt = pasT / n, vers = (x, but, k) => x + (but - x) * (1 - Math.exp(-pasT * k)); let bouge = false;
      m = Math.abs(mA - m) < 0.01 ? mA : vers(m, mA, 11); if (m !== mA) bouge = true;
      vent.fort = Math.abs(vent.fortA - vent.fort) < 0.01 ? vent.fortA : vers(vent.fort, vent.fortA, 9); if (vent.fort !== vent.fortA) bouge = true;
      const q = mA ? air : eau15;                                   // the one that leaves only fades
      for (let i = 0; i < 15; i++) {
        if (t < q.depart[i]) { bouge = true; continue; }
        for (let k = 0; k < n; k++) { const a = W0 * W0 * (q.cible[i] - q.vu[i]) - 2 * W0 * q.v[i]; q.v[i] += a * dt; q.vu[i] += q.v[i] * dt; }
        bleu[i] = vers(bleu[i], bleuA[i], 14);
        if (Math.abs(q.cible[i] - q.vu[i]) > 0.0006 || Math.abs(q.v[i]) > 0.003 || Math.abs(bleuA[i] - bleu[i]) > 0.01) bouge = true; else { q.vu[i] = q.cible[i]; bleu[i] = bleuA[i]; q.v[i] = 0; }
      }
      peindre(); if (bouge && visible) raf = requestAnimationFrame(image);
    }
    const lancer = () => { if (!raf && S) { avant = 0; raf = requestAnimationFrame(image); } };
    new ResizeObserver(() => { if (taille() && !raf) peindre(); }).observe(cv);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) lancer(); }).observe(cv);
    return {
      // dose: share of the final level to show at once (before the section is seen, the chart already holds some of the day)
      remplir(M, valeurs, bloque, angles, anime, dose = 1) {
        const q = M.vent ? air : eau15, change = mA !== +M.vent; mA = +M.vent;
        if (change) for (let i = 0; i < 15; i++) { q.vu[i] = M.vent ? 0.24 : 0; q.v[i] = 0; }      // a new reading starts from calm air, or from dry tubes
        valeurs.forEach((x, i) => { q.cible[i] = x * dose; q.depart[i] = t + 0.022 * i; bleuA[i] = !M.vent && dose === 1 && bloque[i] ? 1 : 0; });
        if (M.vent) { angles.forEach((a, i) => (vent.angle[i] = a)); Object.assign(vent, { limite: part.rafales(M.limite), x0: M.de - 6, x1: M.a - 6, fortA: dose < 1 ? 0 : 1 }); if (change) vent.fort = 0; }
        if (!anime) { m = mA; vent.fort = vent.fortA; for (let i = 0; i < 15; i++) { q.vu[i] = q.cible[i]; bleu[i] = bleuA[i]; q.v[i] = 0; } if (taille()) peindre(); } else if (taille()) lancer();
      },
    };
  })();
  // where the wind goes, hour by hour, from the pressure of the same model: along the isobars, low pressure on the left,
  // turned by 20° towards it near the ground
  function direction(b, h) {
    const [x, y] = b.xy, t = V.tDe(b.jour, h), d = 6, gx = C.pression(x + d, y, t) - C.pression(x - d, y, t), gy = C.pression(x, y + d, t) - C.pression(x, y - d, t);
    return Math.atan2(gy, gx) + (110 * Math.PI) / 180;
  }
  // the words of the bracket: under its left end, or its right end late in the day, always inside the chart
  let portee = [0, 0];
  function placerTrop() {
    const el = hote.querySelector('.tubes-trop'), mots = el.firstElementChild; if (!mots || el.hidden) return;
    const pas = hote.querySelector('canvas').clientWidth / 15, w = mots.offsetWidth, [a, z] = portee;
    const x = clamp(a > 8 ? (z + 1) * pas - 6 - w : a * pas + 6, 0, Math.max(0, hote.clientWidth - w));
    mots.style.marginLeft = (x - a * pas).toFixed(1) + 'px';
  }
  let releveVu = reduit(), quoiVu = '';                             // releveVu: false until the section has been reached once
  function releve(b, anime = false) {
    const M = mesure(b), G = T.graphe, J = T.jours[b.jour], valeurs = HEURES.map((h) => b.serie[V.tDe(b.jour, h)][M.quoi]);
    // the hours of the work that are over the limit; the chart only blames them when they are what stops it
    const trop = HEURES.map((h, i) => !!b.cle && h >= M.de && h < M.a && valeurs[i] > M.limite), i0 = trop.indexOf(true), i1 = trop.lastIndexOf(true);
    const pic = Math.max(...valeurs), iPic = valeurs.indexOf(pic), dire = (v) => (M.vent ? G.rafale(v) : G.parHeure(+v.toFixed(1)));
    const [a, z] = i0 >= 0 ? [i0, i1] : [iPic, iPic], fort = Math.max(...valeurs.slice(a, z + 1));
    const limite = G.limite(M.tache, dire(M.limite));
    $('#releve-tete').innerHTML = `<span>${enBloc((M.vent ? G.titreVent : G.titre)(J, b.nom), b.nom)}</span>`;
    legende.innerHTML = hote.querySelector('.tubes-limite span').innerHTML = limite.split(' ').map((mot) => `<span class="en-bloc">${mot}</span>`).join(' ');
    hote.style.setProperty('--limite', (1 - part[M.quoi](M.limite)).toFixed(4));
    const creneau = hote.querySelector('.tubes-creneau'); creneau.textContent = G.creneau[M.tache]; creneau.style.left = `calc(var(--pas) * ${M.de - 6})`; creneau.style.width = `calc(var(--pas) * ${M.a - M.de})`;
    const el = hote.querySelector('.tubes-trop');
    el.hidden = pic < 0.05;
    el.innerHTML = i0 >= 0 ? `<span>${(M.vent ? G.tropVent : G.trop)[M.tache]}<span class="tubes-pic">${G.jusqua(dire(fort))}</span></span>` : `<span>${(pic > M.limite ? G.pic(dire(pic)).replace(/ \(.*\)/, '<span class="tubes-pic">$&</span>') : G.pic(dire(pic)))}${pic > M.limite ? (HEURES[iPic] < M.de ? G.avant : G.apres) : ''}</span>`;   // over the limit, but not during the pour: said, since nothing stops
    el.style.left = `calc(var(--pas) * ${a})`; el.style.width = `calc(var(--pas) * ${z - a + 1})`;
    portee = [a, z]; placerTrop();
    hote.setAttribute('aria-label', G.resume(M, J, b.nom, i0 >= 0 ? [HEURES[i0], HEURES[i1] + 1] : null, dire(pic), limite, dire(fort)));
    // another instrument: its limit, its hours and its words come in together
    if (anime && quoiVu && quoiVu !== M.tache) [hote.querySelector('.tubes-limite'), creneau, el].forEach((x) => { x.getAnimations().forEach((y) => y.cancel()); x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.3, 0, .3, 1)' }); });
    quoiVu = M.tache;
    tubes.remplir(M, valeurs.map(part[M.quoi]), trop, M.vent ? HEURES.map((h) => direction(b, h)) : null, anime && releveVu, releveVu ? 1 : 0.45);
  }
  // étiquettes : toutes les 2 h, toutes les 4 h si la place manque
  function heuresVisibles() { const w = hote.clientWidth / 15, tous = w * 2 >= T.graphe.pasMini ? 2 : 4; const vues = $$('.tubes-heure', hote).filter((e) => !(e.hidden = (e.dataset.h - 6) % tous !== 0));
    // a label is centred under its hour, but never leaves the chart
    const L = vues.map((e) => e.offsetWidth / 2), W = hote.clientWidth, pas = hote.querySelector('canvas').clientWidth / 15;
    vues.forEach((e, i) => { const c = (e.dataset.h - 5.5) * pas, d = clamp(c, L[i], W - L[i]) - c; e.style.marginLeft = Math.abs(d) > 0.4 ? d.toFixed(1) + 'px' : ''; });
    placerTrop();
  }
  new ResizeObserver(heuresVisibles).observe(hote);

  // ---------- « À 6 h » : ce que le téléphone dit pour cette ville ----------
  function bulletin(b) {
    const auj = b.jour === 0, J = auj ? T.bulletin.auj : T.jours[b.jour], suite = b.cle ? b.prochain(b.cle) : null, quand = suite !== null ? T.jours[suite] : null;
    const heures = b.types.coulage[b.jour].heures.filter((t) => b.serie[t].pluie > 1), B = T.bulletin;
    const lieu = b.id === 'nantes' ? B.lieuNantes : B.lieu(b.nom);
    $('#notif-lieu').innerHTML = $('#veille-lieu').innerHTML = enBloc(lieu, b.nom);
    ['#notif-ok', '#notif-pb'].forEach((q) => $(q).setAttribute('aria-pressed', 'false')); retour.textContent = ''; retour.classList.remove('visible');   // another message: it has not been read yet
    const de = heures.length ? ((heures[0] + 6) % 24) : 7;
    $('#notif-texte').textContent = b.cle === 'coulage' ? B.coulage(J, de, quand) : b.cle === 'nacelle' ? B.nacelle(J, quand) : b.cle === 'couverture' ? B.toiture(J, auVent(b), quand) : b.cle === 'levage' ? B.levage(J, quand) : B.rien(J, auj);
    $('#veille-texte').textContent = b.cle === 'coulage' ? B.veillePluie(J, auj) : b.cle === 'couverture' && !auVent(b) ? B.veilleToit(J, auj) : b.cle ? B.veilleVent(J, auj) : B.veilleRien;
  }

  // ---------- Planning ----------
  // Au-delà de 1 100 px, l'étape suit la lecture : elle change quand le haut d'une étape passe la mi-hauteur de l'écran,
  // avec une hystérésis (bande de ± 2 % de la hauteur d'écran, 12 px au moins) : un léger va-et-vient sur le seuil ne la
  // fait pas basculer. La position décide, jamais l'inverse : le défilement reste natif. Un défilement rapide qui franchit
  // plusieurs seuils dans la même image va droit à l'étape atteinte, et planning.js y va sans repasser par les autres.
  const plan = A.planning.monter($('#app-grille'), { emis: $('#app-emis'), texte: $('#app-etat'), vu: $('#app-etat-vu') });
  const etapes = $$('.etape');
  const onglets = $$('.onglet');
  const listeEtapes = $('#etapes');
  // le filet de progression est lié au défilement par le navigateur (landing.css) ; sinon, ou en mouvements réduits, ici
  const railNatif = !!(window.CSS && CSS.supports('animation-timeline: view()'));
  // tablet and phone: the four texts share one cell, as high as the longest, so the window under them never moves
  $('#onglet-texte').innerHTML = etapes.map((e) => `<span><b>${e.querySelector('.etape-titre').textContent}</b>${e.querySelector('.etape-texte').innerHTML}</span>`).join('');
  const textes = [...$('#onglet-texte').children];
  let lue = -1;                                      // the step the visitor is reading (the window may still be on its way)
  function marquerEtape(i) {
    lue = i;
    etapes.forEach((e) => { const on = +e.dataset.etape === i; e.classList.toggle('actif', on); e.querySelector('.etape-bouton').setAttribute('aria-current', on ? 'step' : 'false'); });
    onglets.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.etape === i));
    textes.forEach((t, k) => t.classList.toggle('actif', k === i));
  }
  function allerEtape(i, o) {
    annulerMain();
    marquerEtape(i);
    plan.aller(i, o);
    bouton(i);
    suivreRepli(i, o);
  }
  onglets.forEach((b) => b.addEventListener('click', () => { arreterLecture(); allerEtape(+b.dataset.etape); }));

  // The proposal waits for an answer, and the visitor can give it: the button lives in the window, next to "waiting for your
  // approval". A press answers in the same frame: the outlines fill, line after line, and the receipts come back.
  // It answers at every step, and its words say what the press does: before the proposal it brings it (nothing is approved
  // unseen), on the proposal it approves. Once approved it has nothing left to do: the steps are the way back.
  const valider = $('#app-valider'), main = $('#app-curseur');
  let donne = false;                                 // approved by the visitor: it stays so while the proposal is on the reading line
  function bouton(i) {
    valider.classList.toggle('pret', i >= 2); valider.classList.toggle('fait', i === 3);
    if (i === 3) valider.setAttribute('aria-disabled', 'true'); else valider.removeAttribute('aria-disabled');
    [['.app-valider-o', i < 2], ['.app-valider-a', i === 2], ['.app-valider-b', i === 3]].forEach(([q, on]) => { const f = valider.querySelector(q); if (on) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true'); });
  }
  valider.addEventListener('click', () => {
    arreterLecture();
    if (!valider.classList.contains('pret')) versEtape(2);
    else if (!valider.classList.contains('fait')) { donne = true; allerEtape(3); }
  });
  // A visitor who scrolls on to the last step without pressing sees it done: a hand comes in, presses, leaves.
  let mains = null;
  function annulerMain() { if (!mains) return; mains.forEach((x) => (typeof x === 'number' ? clearTimeout(x) : x.cancel())); mains = null; valider.classList.remove('appui'); }
  function parLaMain() {
    annulerMain(); marquerEtape(3);
    const a = main.animate([{ opacity: 0, transform: 'translate(120px, 74px)' }, { opacity: 1, offset: 0.25 }, { opacity: 1, transform: 'translate(0, 0)' }], { duration: 460, easing: 'cubic-bezier(.3, 0, .15, 1)', fill: 'forwards' });
    mains = [a, setTimeout(() => valider.classList.add('appui'), 470), setTimeout(() => {
      mains = null; valider.classList.remove('appui'); plan.aller(3); bouton(3); suivreRepli(3);
      main.animate([{ opacity: 1, transform: 'translate(0, 0)' }, { opacity: 0, transform: 'translate(10px, 14px)' }], { duration: 420, delay: 260, easing: 'ease-in', fill: 'both' }).onfinish = () => main.getAnimations().forEach((x) => x.cancel());
    }, 600)];
  }

  // Sur écran étroit, la grille défile : elle s'ouvre sur le jour de l'étape lue (colonne des chantiers collée à gauche), et
  // le clavier peut la faire défiler. De même quand une rotation la rend étroite.
  const grille = $('#app-grille');
  let etroite = false;
  function ouvrirSurLeJour() {
    const e = grille.scrollWidth > grille.clientWidth + 2;
    if (e !== etroite) { etroite = e; if (e) { grille.tabIndex = 0; suivreRepli(Math.max(0, lue), { anime: false }); } else grille.removeAttribute('tabindex'); }
    auBout();
  }
  // Au téléphone, une seule colonne de jour est visible : après le repli (« Proposé », « Envoyé »), la grille glisse
  // jusqu'à jeudi, où arrivent les tâches déplacées, une fois leur trajet commencé ; aux deux premiers temps, elle revient
  // sur mercredi, le jour du front. Le lecteur peut toujours la faire défiler lui-même.
  let minuterieRepli = 0;
  let doigt = null, jourAuDoigt = -1e4;
  grille.addEventListener('touchstart', (e) => { doigt = e.touches[0]; }, { passive: true });
  grille.addEventListener('touchmove', (e) => { const x = e.touches[0]; if (doigt && Math.abs(x.clientX - doigt.clientX) > 12 && Math.abs(x.clientX - doigt.clientX) > Math.abs(x.clientY - doigt.clientY)) jourAuDoigt = performance.now(); }, { passive: true });
  function suivreRepli(i, o = {}) {
    if (o.lecture && performance.now() - jourAuDoigt < 2500) return;      // the reader is moving the days: they stay where they are
    if (innerWidth >= 800 || grille.scrollWidth <= grille.clientWidth + 2) return;
    const col = $(`.pg-jour:nth-of-type(${i >= 2 ? 4 : 3})`), site = $('.pg-coin');
    if (!col || !site) return;
    const x = col.offsetLeft - site.offsetWidth;
    clearTimeout(minuterieRepli);
    const aller = () => grille.scrollTo({ left: x, behavior: reduit() || o.anime === false ? 'instant' : 'smooth' });
    if (i >= 2 && o.anime !== false && !reduit()) minuterieRepli = setTimeout(aller, 520); else aller();
  }
  // le fondu du bord droit disparaît quand vendredi est atteint
  function auBout() { $('.app-defile').classList.toggle('au-bout', grille.scrollLeft + grille.clientWidth >= grille.scrollWidth - 2); }
  grille.addEventListener('scroll', auBout, { passive: true });

  // Tablet and phone: there is no column of steps to scroll along. The window plays once when it is reached, from Saturday
  // to the proposal (under 4 s), and stops there: the button is the visitor's. A press in the window stops it; a finger that
  // only passes over it to scroll does not.
  let lecture = [], lectureFaite = false;
  function arreterLecture() { lectureFaite = true; lecture.forEach(clearTimeout); lecture = []; }
  function lire() {
    if (lectureFaite || P.large || reduit() || modeManuel) return;
    lectureFaite = true;
    lecture = [[1, 900], [2, 2500]].map(([i, ms]) => setTimeout(() => allerEtape(i, { lecture: true }), ms));
  }
  ['click', 'keydown'].forEach((t) => $('.plan-scene').addEventListener(t, arreterLecture, { passive: true }));
  new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting && !P.large) { lire(); io.disconnect(); } }), { threshold: 0.35 }).observe($('.app-defile'));

  // Un clic (ou Entrée) sur une étape amène son texte sur la ligne de lecture : la page y défile, et le planning passe
  // directement à cette étape. Pendant ce défilement, la position ne décide plus ; elle reprend la main dès qu'il finit
  // ou que le lecteur défile lui-même.
  let modeManuel = false;                            // revue : ?etape=n fige le planning (posé au démarrage)
  let verrou = false, finVerrou = 0, premier = true;
  const lever = () => { if (!verrou) return; verrou = false; clearTimeout(finVerrou); etapeParDefilement(scrollY); };
  function versEtape(i) {
    if (i < 3) donne = false;
    allerEtape(i);
    if (modeManuel || !P.large) return;
    const y = P.etapes[i] - P.vh * 0.5 + Math.max(48, P.vh * 0.06);
    if (Math.abs(y - scrollY) < 2) return;
    verrou = true; clearTimeout(finVerrou); finVerrou = setTimeout(lever, 1600);
    scrollTo({ top: y, behavior: reduit() ? 'instant' : 'smooth' });
  }
  etapes.forEach((e) => e.querySelector('.etape-bouton').addEventListener('click', () => versEtape(+e.dataset.etape)));
  addEventListener('scrollend', lever);
  ['wheel', 'touchstart'].forEach((t) => addEventListener(t, lever, { passive: true }));
  addEventListener('keydown', (ev) => { if (!ev.target.closest || !ev.target.closest('.etape-bouton, .app-valider')) lever(); });
  function etapeParDefilement(y) {
    if (!P.large) return;
    const mid = y + P.vh * 0.5, bande = Math.max(12, P.vh * 0.02), tops = P.etapes;
    if (!modeManuel && !verrou) {
      let c = Math.max(0, lue);
      while (c < etapes.length - 1 && tops[c + 1] < mid - bande) c++;
      while (c > 0 && tops[c] > mid + bande) c--;
      if (donne && c === 2) c = 3; else if (c < 2) donne = false;                       // the press answers in place, the page does not move
      if (c !== lue) {
        // au chargement au milieu de la section, ou fenêtre hors de l'écran : l'étape se pose sans passage
        const enVue = !premier && y + P.vh > P.plan && y < P.tarif;
        if (c === 3 && lue === 2 && plan.etape === 2 && enVue && !reduit()) parLaMain();
        else allerEtape(c, { anime: enVue });
      }
    }
    premier = false;
    if (railNatif && !reduit()) return;
    const c = Math.max(0, lue);
    const v = reduit() ? (c >= etapes.length - 1 ? 1 : (tops[c + 1] - tops[0]) / P.rail) : clamp((mid - tops[0]) / P.rail);
    listeEtapes.style.setProperty('--rail', v.toFixed(4));
  }

  // ---------- Comment ça marche : le téléphone du chef de chantier ----------
  function fondTelephone() {
    // Fond d'écran : une carte de surface en traits fins (isobares autour d'une dépression hors champ, front froid à dents)
    const W = 320, H = 690;
    let d = '';
    for (let k = 0; k < 9; k++) {
      const r = 210 + k * 62, cx = -80, cy = 60;
      let p = '';
      for (let a = -10; a <= 100; a += 2) {
        const t = (a * Math.PI) / 180, w = 1 + 0.06 * Math.sin(3 * t + k);
        p += (a === -10 ? 'M' : 'L') + (cx + Math.cos(t) * r * w * 1.25).toFixed(1) + ' ' + (cy + Math.sin(t) * r * w).toFixed(1);
      }
      d += `<path d="${p}" fill="none" stroke="rgba(220,228,239,.16)" stroke-width="1"/>`;
    }
    const svgTxt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${d}</svg>`;
    $('#tel-ecran').style.setProperty('--fond-tel', `url("data:image/svg+xml,${encodeURIComponent(svgTxt)}")`);
    const icone = A.logo.monogramme({ attrs: 'xmlns="http://www.w3.org/2000/svg"' });
    document.documentElement.style.setProperty('--icone-app', `url("data:image/svg+xml,${encodeURIComponent(icone)}")`);
  }
  // The morning message comes down from the island to its own place, above yesterday's: the pile stands on its lower edge, so
  // nothing else moves and nothing shows through the glass of the other. Transform and opacity only. Before that the phone
  // shows the time and yesterday's message: it is never empty.
  function arriveeBulletin(apres = 0) {
    const n = $('#notif'), ile = $('#tel-ile'), doux = 'cubic-bezier(.2, .7, .2, 1)';
    if (reduit() || n.contains(document.activeElement)) { $('#tel').classList.remove('attente'); return; }   // le clavier y est déjà
    n.getAnimations().forEach((x) => x.cancel());
    n.animate([{ transform: 'translateY(-34px) scale(0.94)' }, { transform: 'none' }], { duration: 620, delay: 40 + apres, easing: doux, fill: 'backwards' });
    n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 40 + apres, easing: 'linear', fill: 'backwards' });
    ile.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(1.14) scaleY(1.05)', offset: 0.4 }, { transform: 'scaleX(1)' }], { duration: 520, delay: apres, easing: 'cubic-bezier(.3,0,.2,1)' });
    $('#tel').classList.remove('attente');
  }
  // Le clavier n'attend pas une animation : si le focus entre dans la notification avant qu'elle soit posée (le focus fait
  // défiler la page, ce qui lance l'arrivée), elle se pose tout de suite et reste à l'écran (contre-revue, P0 : le focus
  // tombait sur des boutons à opacité 0, dans une place de hauteur nulle).
  $('#notif').addEventListener('focusin', (e) => {
    const attendait = $('#tel').classList.contains('attente');
    $('#tel').classList.remove('attente');
    const encours = $('#notif-place').getAnimations().concat($('#notif').getAnimations(), $('#tel-ile').getAnimations());
    if (attendait && !encours.length) e.target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    if (!encours.length) return;
    encours.forEach((x) => x.finish());
    e.target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  const retour = $('#tel-retour');
  function repondre(id, texte) {
    const b = $(id), autre = $(id === '#notif-ok' ? '#notif-pb' : '#notif-ok');
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on); autre.setAttribute('aria-pressed', 'false');
    retour.textContent = on ? texte : ''; retour.classList.toggle('visible', on);
  }
  $('#notif-ok').addEventListener('click', () => repondre('#notif-ok', T.telephone.lu));
  $('#notif-pb').addEventListener('click', () => repondre('#notif-pb', T.telephone.probleme));

  // ---------- Questions : l'ouverture est native (::details-content dans landing.css), plus de script ----------

  // ---------- Essai : validation, envoi, confirmation (rien ne part : la marque est une démonstration) ----------
  // États : repos ; erreur (le champ porte aria-invalid, le message sous le champ dit quoi corriger) ; envoi
  // (aria-busy, la pluie passe dans le carré de la flèche) ; succès (le bouton reste focalisable, aria-disabled).
  // Modifier un champ après une erreur ou un succès remet le formulaire au repos.
  const formEssai = $('#essai'), mail = $('#essai-mail'), envoi = $('.essai-envoi'), retourEssai = $('#essai-retour'), erreurEssai = $('#essai-erreur');
  const texteEnvoi = envoi.querySelector('.bouton-texte'), flecheEnvoi = envoi.querySelector('.bouton-fleche path');
  const FLECHE = flecheEnvoi.getAttribute('d'), COCHE = 'M3.5 8.4l3 3 6-6.8';
  const MAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;
  let minuterieEssai = 0;
  function reposEssai() {
    clearTimeout(minuterieEssai);
    envoi.removeAttribute('aria-busy'); envoi.removeAttribute('aria-disabled'); envoi.classList.remove('fait'); flecheEnvoi.setAttribute('d', FLECHE); texteEnvoi.textContent = T.essai.bouton;
    retourEssai.textContent = erreurEssai.textContent = ''; mail.removeAttribute('aria-invalid');
  }
  [mail, choixEssai].forEach((el) => el.addEventListener('input', () => {
    if (envoi.hasAttribute('aria-disabled') || mail.hasAttribute('aria-invalid')) reposEssai();
  }));
  formEssai.addEventListener('submit', (e) => {
    e.preventDefault();
    if (envoi.hasAttribute('aria-busy') || envoi.hasAttribute('aria-disabled')) return;
    const v = mail.value.trim();
    if (!MAIL.test(v)) {
      mail.setAttribute('aria-invalid', 'true');
      erreurEssai.textContent = v ? T.essai.incomplet : T.essai.vide;
      erreurEssai.style.minHeight = ''; erreurEssai.style.minHeight = erreurEssai.offsetHeight + 'px';   // its place stays: the button does not move under the first letter typed
      mail.focus();
      return;
    }
    const nom = C.VILLES.find((x) => x.id === choixEssai.value).nom;
    retourEssai.textContent = erreurEssai.textContent = '';
    envoi.setAttribute('aria-busy', 'true'); texteEnvoi.textContent = T.essai.envoi;
    if (document.activeElement === mail && matchMedia('(pointer: coarse)').matches) envoi.focus({ preventScroll: true });   // the keyboard of the phone closes
    minuterieEssai = setTimeout(() => {
      envoi.removeAttribute('aria-busy'); envoi.setAttribute('aria-disabled', 'true'); envoi.classList.add('fait'); flecheEnvoi.setAttribute('d', COCHE); texteEnvoi.textContent = T.essai.fait;
      retourEssai.innerHTML = enBloc(T.essai.merci(nom), nom);
      retourEssai.scrollIntoView({ block: 'nearest', behavior: reduit() ? 'instant' : 'smooth' });
    }, reduit() ? 300 : 1100);
  });

  // ---------- Défilement : une seule boucle pour tout ce qui suit la lecture ----------
  // While the page scrolls, only scrollY is read; every height comes from mesurerPage().
  let rafDefile = 0, defile = false;
  function suivre() {
    rafDefile = 0; const y = scrollY;
    contexte(y);
    if (defile !== y > 24) { defile = !defile; tete.classList.toggle('defile', defile); }
    sectionActive(y); etapeParDefilement(y);
  }
  const surDefilement = () => { if (!rafDefile) rafDefile = requestAnimationFrame(suivre); };
  addEventListener('scroll', surDefilement, { passive: true });
  const remesurer = () => { mesurerPage(); surDefilement(); };
  addEventListener('resize', remesurer);

  // ---------- Démarrage ----------
  let gardee = null;
  if (document.documentElement.classList.contains('is-twin')) try { gardee = sessionStorage.getItem(CLE_VILLE); } catch (e) { /* the page opens on Nantes */ }
  const villeInit = connue(q.get('ville')) ? q.get('ville') : connue(gardee) ? gardee : connue(choixVille.value) ? choixVille.value : 'nantes';   // the browser may bring back the last choice
  const premiereVille = V.bilan(villeInit);
  choixVille.value = choixEssai.value = villeInit; ville = villeInit;
  bulletin(premiereVille); releve(premiereVille);
  if (villeInit !== 'nantes') choisirVille(villeInit, false);
  fondTelephone();
  pluie();
  eau.preparer();
  mesurerPage();
  const etapeInit = q.has('etape') ? clamp(+q.get('etape'), 0, 3) : 0;
  if (q.has('etape')) modeManuel = true;
  allerEtape(etapeInit, { anime: false });
  new ResizeObserver(ouvrirSurLeJour).observe(grille);
  ouvrirSurLeJour();
  A.verre.monter();
  suivre();
  new ResizeObserver(remesurer).observe($('#contenu'));
  // First visit of « À 6 h », when half of the tubes are on screen (the water is in the lower half: sooner, nobody would see
  // it rise): the day comes up to its level in 700 ms, then the message arrives (at 900 ms).
  if (!reduit()) $('#tel').classList.add('attente');
  const premierRegard = (el, part, f) => new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); f(); } }, { threshold: part }).observe(el);
  premierRegard(hote.querySelector('canvas'), 0.5, () => { releveVu = true; releve(V.bilan(ville), true); });
  premierRegard($('#notif'), 0.1, () => arriveeBulletin(innerWidth >= 800 ? 900 : 300));      // its own place: a phone lying down never shows half of the phone
  document.fonts && document.fonts.ready.then(() => { remesurer(); A.verre.monter(); });

  // The rain and the first drops wait for the page to be seen: at once on its own, when its curtain lifts inside the
  // portfolio. Coming from the other language (is-twin), the page is already known: no shower.
  function arrivee(go) {
    let fait = false; const partir = () => { if (fait) return; fait = true; go(); };
    if (parent === window) return partir();
    let tenu = false;
    addEventListener('message', (e) => {
      if (e.source !== parent || !e.data) return;
      if (e.data.type === 'portfolio:hold' && !tenu) { tenu = true; setTimeout(partir, 4000); }
      if (e.data.type === 'portfolio:reveal') partir();
    });
    parent.postMessage({ type: 'landing:hello' }, '*');
    setTimeout(() => { if (!tenu) partir(); }, 150);
  }
  // The first time the browser draws the glass, the phone or the schedule, the graphics process stops for 40 to 100 ms (it
  // builds its programs), and the first scroll shows it. So each section to come is painted once, unseen, for four frames,
  // before anything moves on the page: the rain waits for it (half a second at most). The first press or key ends it at once,
  // for good: the answer comes before the preparation.
  function amorcer(suite) {
    const pieces = [['#traduction', 0], ['#traduction', 520], ['#planning', 260], ['#tarif', 500]], limite = setTimeout(suite, 1200);
    let copie = null, fini = false;
    const finir = () => {
      if (fini) return; fini = true; clearTimeout(limite); if (copie) copie.remove(); voilage.style.opacity = '';
      ['pointerdown', 'keydown'].forEach((x) => removeEventListener(x, finir, true)); suite();
    };
    ['pointerdown', 'keydown'].forEach((x) => addEventListener(x, finir, { capture: true, passive: true }));
    const peindre = (i) => {
      if (fini) return;
      voilage.style.opacity = i ? '' : 0.004;                                           // the veil of the header too
      if (i >= pieces.length) { finir(); return; }
      const [s, dy] = pieces[i], b = document.createElement('div'), n = $(s).cloneNode(true);
      b.setAttribute('aria-hidden', 'true'); b.inert = true;
      b.style.cssText = 'position:fixed;inset:0;overflow:hidden;opacity:0.004;pointer-events:none;z-index:-1';
      n.style.cssText = `position:absolute;left:0;right:0;top:${-dy}px`;
      [n, ...n.querySelectorAll('[id]')].forEach((e) => e.removeAttribute('id'));
      n.querySelectorAll('.attente').forEach((e) => e.classList.remove('attente'));
      n.querySelectorAll('.barre').forEach((e, j) => {                                  // the faces of the next steps, on their way
        const f = e.lastElementChild.cloneNode(true); f.className = 'face face--' + ['menacee', 'bloquee', 'deplacee', 'validee', 'surveiller', 'abri'][j % 6];
        e.append(f); f.animate({ clipPath: ['polygon(0 0, 0 0, 12px 100%, 0 100%)', 'polygon(0 0, 100% 0, 112% 100%, 0 100%)'] }, 160);
      });
      // Two drawings the sections never meet: a glass button coming up over the lower edge of the screen (on the page itself, not in
      // the unseen copy: the blur is cut otherwise), a group inside a rounded window.
      const v = $('.bouton--verre').cloneNode(true), plein = 'position:absolute;inset:0;', calque = `<i style="${plein}background:#fff;will-change:transform"></i>`;
      const monterVerre = (k) => { v.style.transform = `translateY(${-3 * (4 * i + k)}px)`; };
      v.setAttribute('aria-hidden', 'true'); v.inert = true; v.style.cssText += ';position:fixed;left:16px;bottom:33px;opacity:0.004;pointer-events:none;z-index:-1;transition:none'; monterVerre(0);
      b.append(n); b.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:24px;top:24px;width:96px;height:96px;border-radius:14px;overflow:hidden"><div style="${plein}clip-path:polygon(0 0,100% 0,100% 100%,0 90%);will-change:opacity">${calque}${calque}</div></div>`);
      copie = document.createElement('div'); copie.append(b, v); document.body.append(copie);
      n.querySelectorAll('.tubes canvas').forEach((e) => {                              // water half way to its blue, cut between two pixels
        const x = e.getContext('2d'); x.globalAlpha = 0.5; x.beginPath(); x.rect(3, 3.4, 90, 60); x.clip(); x.drawImage($('.tubes canvas'), 0, 0);
      });
      const cale = n.querySelector('.app-defile, .notif--neuve'); if (cale) n.style.top = -dy - (cale.getBoundingClientRect().top % 1) + 'px';   // first right on the pixels
      let k = 0; const image = () => { if (fini) return; if (++k < 5) { monterVerre(k); n.style.transform = `translateY(${[0, -173, -346.4, -519, -692.4][k]}px)`; requestAnimationFrame(image); }   // on and between the pixels, as a real scroll
         else { copie.remove(); requestAnimationFrame(() => peindre(i + 1)); } }; requestAnimationFrame(image);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(() => peindre(0)));
  }
  if (!document.documentElement.classList.contains('is-twin')) {
    let pret = false, leve = false, parti = false;
    const partir = () => { if (parti || !pret || !leve || reduit()) return; parti = true; averse(4000); eau.pleuvoir([0.35, 1.25, 1.85, 2.9, 3.6]); };
    amorcer(() => { pret = true; partir(); });
    arrivee(() => { leve = true; partir(); });
  }
})();
