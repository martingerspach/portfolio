/* Auvent · landing · le planning en quatre temps (script classique, expose window.Auvent.planning ; requiert scenario.js).
   0 · samedi soir : la prévision à trois jours (faisceau large, front en tirets) ;
   1 · mardi 6 h : la pluie est confirmée (faisceau serré, front plein, quatre tâches bloquées) ;
   2 · mardi 6 h 01 : chaque tâche bloquée passe au premier jour possible, un travail à l'intérieur prend sa place ;
   3 · mardi 6 h 02 : envoyé ; les accusés de lecture arrivent au rythme de leurs heures.

   Grammaire du mouvement (v26). Trois durées, celles des tokens (--av-duration-court 160 ms, -moyen 320 ms, -long 640 ms), et
   240 ms pour un état qui se dévoile ; une seule courbe (--av-ease-standard, aucun dépassement), un pas de 80 ms entre les
   lignes, dans l'ordre où le front atteint les chantiers.
     long  : ce qui voyage (une barre d'un jour à l'autre, les bords du faisceau) ;
     état  : une barre qui change d'état. Son nouveau visage (fond, contour, texte) est posé sur l'ancien et découvert par un
             clip-path, le long de la pente de la pluie (19,5°) ; aucune couleur ne traverse un gris (v25 : 640 ms de fondu) ;
     moyen : les textes de la fenêtre, le trait du front, les accusés ;
     court : ce qui s'efface, et le pas entre deux lignes vaut un demi-court.
   Une barre voyage avec l'état qu'elle quitte et découvre le nouveau en arrivant. Ni soulèvement, ni échelle, ni ombre.

   Chorégraphie. En avançant : la prévision se confirme (le faisceau se resserre), puis le planning change (les barres
   s'échangent, ligne après ligne), puis l'envoi (les accusés). En reculant : l'ordre inverse. Les couches s'enchaînent sur
   leurs horaires réels : la suivante part quand la précédente a fait l'essentiel de son chemin.
   Une étape changée en plein mouvement ne repasse pas par les étapes intermédiaires et ne relance rien de ce qui va déjà au
   bon endroit : chaque élément repart de sa valeur affichée vers la nouvelle cible (FLIP mesuré pour les barres, transitions
   CSS qui repartent de la valeur courante, fondus qui reprennent l'opacité affichée). Rien ne s'empile (WWDC 2018,
   « Designing Fluid Interfaces » : des mouvements interruptibles et réorientables).
   Pendant un passage, seuls transform et opacity bougent (barres, bords du faisceau, trait plein, accusés, textes) ; les
   barres qui changent d'état repeignent leurs couleurs. Mesuré (Performance.getMetrics) : une mise en page au changement
   d'étape (toutes les lectures avant toutes les écritures, aucun getAnimations() qui recalculerait le style dans une
   barre, conteneur de requêtes @container), aucune pendant le passage, une au ménage final (copies de texte effacées).

   Le front froid est une courbe de Catmull-Rom centripète passant, sur chaque ligne, par l'heure où il atteint le chantier
   (modèle lib/carte.js) ; ses dents sont posées à abscisse curviligne constante, tournées vers l'est. Le faisceau couvre les
   heures de passage ± f : chacun de ses bords est la courbe translatée de f heures. Il se resserre donc par une simple
   translation de chaque moitié, découpée par le trait (clip-path) : aucun tracé recalculé à chaque image. */
(function () {
  const A = (window.Auvent = window.Auvent || {});
  const S = A.scenario, V = A.ville;
  const NB = ' ';
  const H0 = 7, H1 = 17;                       // axe d'une journée dans sa colonne : 7 h à 17 h
  const revue = new URLSearchParams(location.search);
  const reduit = () => revue.has('rm') || revue.has('fige') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = getComputedStyle(document.documentElement);
  // durées lues dans les tokens, unités comprises (un minifieur écrit « .16s ») ; nulles en mouvements réduits, où rien ne bouge
  const duree = (nom, d) => { const v = css.getPropertyValue(nom).trim(), n = parseFloat(v); return !(n > 0) ? d : /ms$/.test(v) ? n : /s$/.test(v) ? n * 1000 : n; };
  const D = { court: duree('--av-duration-court', 160), moyen: duree('--av-duration-moyen', 320), long: duree('--av-duration-long', 640) };
  const PAS = D.court / 2;                      // décalage d'une ligne à la suivante
  const ETAT = 240, PENTE = 26;                 // a new face is uncovered in 240 ms, along a slope of 19.5° (26 px over a bar)
  const MINUTE = 110;                           // une minute de lecture des accusés = 110 ms à l'écran
  const COURBE = css.getPropertyValue('--av-ease-standard').trim() || 'cubic-bezier(.2, 0, 0, 1)';

  // ---------- Textes : français dans index.html, anglais (États-Unis) dans en.html ----------
  // Noms courts des barres étroites (1 100 à 1 399 px, et au téléphone) : ce qu'un chef de chantier écrirait sur son
  // planning mural. La v20 affichait le type (« Nacelle », « Intérieur ») : un engin n'est pas une tâche, et trois
  // « Intérieur » se lisaient comme des doublons.
  const deux = (n) => String(n).padStart(2, '0');
  const T = document.documentElement.lang !== 'en' ? {
    chantier: 'Chantier',
    jours: ['mar. 13', 'mer. 14', 'jeu. 15', 'ven. 16'],
    joursDits: ['mardi', 'mercredi', 'jeudi', 'vendredi'],     // read aloud with each task: its column cannot be heard
    front: ', pluie et vent',
    lu: (m) => `Lu à 6${NB}h${NB}${deux(m)}`,
    emis: ['Prévisions de samedi soir', `Prévisions de mardi 6${NB}h`, 'Planning proposé', `Envoyé à 6${NB}h${NB}02`],
    etats: { prevue: 'Prévu*', surveiller: 'À surveiller', abri: 'À l’abri', bloquee: 'Bloqué*', menacee: 'À risque', vent: '(vent)', pluie: '(pluie)', deplacee: 'Reporté*', avancee: 'Avancé*', avanceeAbri: '(à l’abri)' },
    // un état s'accorde avec sa tâche (« Coulage : bloqué », « Cloisons : avancées ») : l'astérisque reçoit la terminaison
    accord: (nom, etat) => etat.replace('*', { Charpente: 'e', Plomberie: 'e', 'Électricité': 'e', Pose: 'e', 'Étanchéité': 'e', 'Prédalles': 'es', Cloisons: 'es', Menuiseries: 'es', Fouilles: 'es' }[nom.split(' ')[0]] || ''),
    titre: (nom, etat, jour) => nom + NB + ': ' + etat.charAt(0).toLowerCase() + etat.slice(1) + (jour ? ' à ' + jour : ''),
    statuts: (i, n) => [
      `${n.bloquees} tâches à risque, ${n.surveiller} à surveiller`,
      `${n.bloquees} tâches bloquées mercredi, ${n.surveiller} à surveiller`,
      `${n.deplacees} tâches reportées, ${n.avancees} avancées. En attente de votre accord.`,
      'Envoyé aux 5 chefs de chantier. Tous l’ont lu.',
    ][i],
    court: {
      'Charpente métallique': 'Charpente', 'Bardage façade nord': 'Bardage nord', 'Ferraillage du dallage': 'Ferraillage', 'Ferraillage des longrines': 'Ferraillage',
      'Bardage façade sud': 'Bardage sud', 'Prédalles du plancher R+2': 'Prédalles', 'Coulage de la dalle R+2': 'Coulage',
      'Cloisons du RDC': 'Cloisons', 'Ferraillage des voiles R+2': 'Ferraillage', 'Terrassement VRD': 'VRD',
      'Enduit façade ouest': 'Enduit', 'Plomberie intérieure': 'Plomberie', 'Électricité intérieure': 'Électricité',
      'Échafaudage, aile B': 'Échafaudage', 'Pose du zinc, aile B': 'Pose du zinc', 'Menuiseries intérieures': 'Menuiseries',
      'Étanchéité toiture-terrasse': 'Étanchéité', 'Fouilles des semelles': 'Fouilles', 'Coulage des semelles': 'Coulage',
      'Coulage des longrines': 'Coulage',
    },
  } : {
    chantier: 'Job site',
    jours: ['Tue 13', 'Wed 14', 'Thu 15', 'Fri 16'],
    joursDits: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    front: ', rain and wind',
    lu: (m) => `Read 6:${deux(m)}`,
    emis: ['Saturday evening forecast', `Tuesday 6${NB}a.m. forecast`, 'Proposed schedule', `Sent at 6:02${NB}a.m.`],
    etats: { prevue: 'Planned', surveiller: 'Watch', abri: 'Indoors', bloquee: 'Blocked', menacee: 'At risk', vent: '(wind)', pluie: '(rain)', deplacee: 'Postponed', avancee: 'Moved up', avanceeAbri: '(indoors)' },
    accord: (nom, etat) => etat,
    titre: (nom, etat, jour) => nom + ': ' + etat + (jour ? ' to ' + jour : ''),
    statuts: (i, n) => [
      `${n.bloquees} tasks at risk, ${n.surveiller} to watch`,
      `${n.bloquees} tasks blocked Wednesday, ${n.surveiller} to watch`,
      `${n.deplacees} tasks postponed, ${n.avancees}${NB}moved${NB}up. Waiting for your approval.`,
      'Sent to all 5 foremen. Everyone has read it.',
    ][i],
    court: {
      'Steel erection': 'Steel', 'North wall siding': 'North siding', 'Slab-on-grade rebar': 'Rebar', 'Grade beam rebar': 'Rebar',
      'South wall siding': 'South siding', '3rd-floor precast planks': 'Planks', '3rd-floor slab pour': 'Slab pour',
      '1st-floor partitions': 'Partitions', '3rd-floor wall rebar': 'Rebar', 'Grading and utilities': 'Grading',
      'West wall stucco': 'Stucco', 'Interior plumbing': 'Plumbing', 'Interior electrical': 'Electrical',
      'Scaffolding, wing B': 'Scaffolding', 'Zinc roofing, wing B': 'Roofing', 'Finish carpentry': 'Carpentry',
      'Flat roof membrane': 'Membrane', 'Footing excavation': 'Excavation', 'Footing pour': 'Footings',
      'Grade beam pour': 'Beam pour',
    },
  };

  // Chantiers dans l'ordre où le front les atteint
  const SITES = S.CHANTIERS.map((c) => ({ ...c, passage: V.passage(c.xy) })).sort((a, b) => a.passage - b.passage);
  const LIGNE = new Map(SITES.map((s, i) => [s.id, i]));
  const ETAPES = [
    { avance: 72, emis: T.emis[0], faisceau: 3.2, tirets: true },
    { avance: 0, emis: T.emis[1], faisceau: 0.8, tirets: false },
    { avance: 0, emis: T.emis[2], faisceau: 0.8, tirets: false, repli: true },
    { avance: 0, emis: T.emis[3], faisceau: 0.8, tirets: false, repli: true, envoi: true },
  ];
  // accusés de lecture, dans l'ordre des lignes : l'heure affichée et les minutes après l'envoi de 6 h 02
  const VUS = [[3, 1], [4, 2], [4, 2], [7, 5], [11, 9]];

  const texteSeul = (html) => { const t = document.createElement('span'); t.innerHTML = html; return t.textContent; };
  // Étiquettes de la fenêtre (source de la météo, ligne d'état). Les quatre textes sont posés une fois, superposés dans la
  // même case (.fondu) : la case garde sa taille d'une étape à l'autre, et un passage les enchaîne couche après couche
  // (au saut de samedi à l'envoi, la fenêtre dit « mardi », puis « proposé », puis « envoyé »), par l'opacité seule, sans
  // mise en page. Une étape changée en plein fondu repart des opacités affichées.
  function etiquettes(el, textes) {
    if (!el) return () => {};
    el.innerHTML = textes.map((t) => `<span class="etiquette">${t}</span>`).join('');
    const spans = [...el.children];
    let anims = [];
    return function montrer(suite, anime) {          // suite : [[délai (ms), étape], …], dans l'ordre du temps
      const finale = suite[suite.length - 1][1];
      const vis = anime ? spans.map((x) => +getComputedStyle(x).opacity) : null;
      anims.forEach((a) => a.cancel()); anims = [];
      spans.forEach((x, i) => { x.style.opacity = anime ? vis[i] : (i === finale ? 1 : 0); if (i === finale) x.removeAttribute('aria-hidden'); else x.setAttribute('aria-hidden', 'true'); });
      if (!anime) return;
      const fondu = (x, de, a, delai, duree) => anims.push(x.animate([{ opacity: de }, { opacity: a }], { duration: duree, delay: delai, easing: COURBE, fill: 'forwards' }));
      for (const [delai, e] of suite.slice().sort((a, b) => a[0] - b[0])) {
        spans.forEach((x, i) => {
          if (i === e) { if (vis[i] < 0.99) fondu(x, vis[i], 1, delai + D.court / 2, D.moyen); vis[i] = 1; }
          else if (vis[i] > 0.01) { fondu(x, vis[i], 0, delai, D.court); vis[i] = 0; }
        });
      }
    };
  }

  function monter(hote, etat) {
    const grille = document.createElement('div');
    grille.className = 'pg';
    let html = `<div class="pg-coin">${T.chantier}</div>` + T.jours.map((j, i) => `<div class="pg-jour"><b>${j}</b>${i === 1 ? `<span class="pg-jour-suf">${T.front}</span>` : ''}</div>`).join('');
    // for a screen reader: one group per site, its four tasks in a list (the wrappers have no box, the grid sees their cells)
    SITES.forEach((s, i) => {
      html += `<div class="pg-ligne" role="group" aria-label="${s.nom}, ${s.ville}"><div class="pg-site" data-site="${s.id}"><b>${s.nom}</b><span class="pg-ville">${s.ville.replace(/^Saint-/, '<i class="long">Saint</i><i class="court">St</i>-')}</span><span class="vu">${T.lu(VUS[i][0])}</span></div><div class="pg-ligne" role="list">`;
      for (let j = 0; j < 4; j++) html += `<div class="pg-case" role="listitem" data-site="${s.id}" data-jour="${j}"></div>`;
      html += '</div></div>';
    });
    grille.innerHTML = html;
    hote.replaceChildren(grille);
    const sites = [...grille.querySelectorAll('.pg-site')];
    function caseDe(site, jour) { return grille.querySelector(`.pg-case[data-site="${site}"][data-jour="${jour}"]`); }

    // ---------- Le front : quatre calques (deux moitiés de faisceau, trait en tirets, trait plein) ----------
    const front = document.createElement('div');
    front.className = 'pg-front'; front.setAttribute('aria-hidden', 'true');
    front.innerHTML = '<div class="pf-moitie pf-moitie--g"><svg class="pf-bande pf-bande--g"><path class="pf-fond"/><path class="pf-bord"/></svg></div>'
      + '<div class="pf-moitie pf-moitie--d"><svg class="pf-bande pf-bande--d"><path class="pf-fond"/><path class="pf-bord"/></svg></div>'
      + '<svg class="pf-trait pf-trait--tirets"><path class="pf-ligne"/><g class="pf-dents"></g></svg>'
      + '<svg class="pf-trait pf-trait--plein"><path class="pf-ligne"/><g class="pf-dents"></g></svg>';
    grille.appendChild(front);
    const $f = (s) => front.querySelector(s);

    // Barres : une par tâche, enfant de la case de son jour d'origine ; un déplacement change seulement sa position (left),
    // jamais son parent : un élément réinséré perdrait ses transitions CSS en cours (une couleur qui saute au retour)
    // MARGE: a bar never touches the line of its column, even when it starts with the day
    const barres = new Map(), MARGE = 5;
    for (const t of S.TACHES) {
      const b = document.createElement('div');
      b.className = 'barre';
      b.dataset.tache = t.id;
      if ((T.court[t.nom] || '').length > 11) b.classList.add('barre--deux');   // a short name that takes two lines
      // le dernier mot court reste attaché au précédent (« aile B » ne se coupe plus)
      const nom = t.nom.replace(/ (\S{1,2})$/, NB + '$1');
      const libelle = `<span class="barre-nom"><span class="barre-nom-long">${nom}</span><span class="barre-nom-court" aria-hidden="true">${T.court[t.nom] || S.TYPES[t.type].nom}</span></span>`;
      b.title = t.nom;
      barres.set(t.id, { el: b, libelle, faces: [], t, jour: t.jour });
      b.style.width = `max(92px, ${(t.fin - t.debut) / (H1 - H0)} * (100% - ${2 * MARGE}px))`;   // never narrower than its words
      caseDe(t.chantier, t.jour).appendChild(b);
      placer(barres.get(t.id));
    }
    // les cases d'une ligne sont jointives et de même largeur : k jours plus loin = k × (largeur de la case + son filet)
    function placer(o) {
      const x = (o.t.debut - H0) / (H1 - H0), k = o.jour - o.t.jour;
      o.el.style.left = `calc(${MARGE}px + ${x} * (100% - ${2 * MARGE}px)${k ? ` + ${k} * (100% + 1px)` : ''})`;
    }

    let geo = null;
    function mesurer() {
      const R = grille.getBoundingClientRect();
      if (!R.width) { geo = null; return; }
      const lignes = SITES.map((s) => {
        const c = caseDe(s.id, 1).getBoundingClientRect();
        const xh = (h) => c.left - R.left + MARGE + ((h - H0) / (H1 - H0)) * (c.width - 2 * MARGE);
        return { y: c.top - R.top + c.height / 2, xh, h: s.passage - 24 + 6 };
      });
      const m = caseDe(SITES[0].id, 1).getBoundingClientRect();
      geo = { w: R.width, h: R.height, lignes, haut: m.top - R.top, merL: m.width - 2 * MARGE, bord: m.right - R.left };
    }
    // Courbe de Catmull-Rom centripète (α = 0,5) -> Bézier cubiques ; points prolongés au-delà de la première et de la dernière ligne
    function courbe(pts) {
      const P = [pts[0].map((v, i) => 2 * v - pts[1][i]), ...pts, pts[pts.length - 1].map((v, i) => 2 * v - pts[pts.length - 2][i])];
      let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
      for (let i = 1; i < P.length - 2; i++) {
        const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
        const t = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || 1e-4;
        const t01 = t(p0, p1), t12 = t(p1, p2), t23 = t(p2, p3);
        const m1 = [0, 1].map((k) => (p2[k] - p1[k] + t12 * ((p1[k] - p0[k]) / t01 - (p2[k] - p0[k]) / (t01 + t12))));
        const m2 = [0, 1].map((k) => (p2[k] - p1[k] + t12 * ((p3[k] - p2[k]) / t23 - (p3[k] - p1[k]) / (t12 + t23))));
        const c1 = [p1[0] + m1[0] / 3, p1[1] + m1[1] / 3], c2 = [p2[0] - m2[0] / 3, p2[1] - m2[1] / 3];
        d += `C${c1.map((v) => v.toFixed(2)).join(' ')} ${c2.map((v) => v.toFixed(2)).join(' ')} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
      }
      return d;
    }
    function pointsFront(decal = 0) {
      const L = geo.lignes;
      const pts = L.map((l) => [l.xh(l.h + decal), l.y]);
      // prolongement jusqu'au bord haut des cases et au bas de la grille, dans la direction des deux premières/dernières lignes
      const a = pts[0], b = pts[1], z = pts[pts.length - 1], y = pts[pts.length - 2];
      const debut = [a[0] - ((b[0] - a[0]) * (a[1] - geo.haut)) / (b[1] - a[1]), geo.haut];
      // the foot of the tightened beam stays in Wednesday: past the line, its tip showed as a stray mark in the corner of Thursday
      const bord = geo.bord - 1 + (decal > 0 ? ((decal - ETAPES[1].faisceau) * geo.merL) / (H1 - H0) : 0);
      const fin = [Math.min(z[0] + ((z[0] - y[0]) * (geo.h - z[1])) / (z[1] - y[1]), Math.max(z[0], bord)), geo.h];
      return [debut, ...pts, fin];
    }
    // Géométrie du front, sans animation (au montage et quand la grille change de taille)
    function dessiner() {
      if (!geo) return;
      const { w, h } = geo;
      for (const s of front.querySelectorAll('svg')) { s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h); }
      const z = pointsFront(0), ligne = courbe(z);
      front.querySelectorAll('.pf-ligne').forEach((p) => p.setAttribute('d', ligne));
      // faisceau : moitié gauche entre la courbe à −F et le trait, moitié droite entre le trait et la courbe à +F (F = samedi) ;
      // chaque moitié est découpée par le trait, et la translation de (F − f) heures vers lui la resserre à ± f
      const F = ETAPES[0].faisceau, f = ETAPES[1].faisceau;
      const g = pointsFront(-F), dr = pointsFront(F);
      const retour = (pts) => courbe(pts.slice().reverse()).replace(/^M/, 'L');
      const bout = (p) => `L${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
      $f('.pf-bande--g .pf-fond').setAttribute('d', courbe(g) + bout(z[z.length - 1]) + retour(z) + 'Z');
      $f('.pf-bande--g .pf-bord').setAttribute('d', courbe(g));
      $f('.pf-bande--d .pf-fond').setAttribute('d', courbe(z) + bout(dr[dr.length - 1]) + retour(dr) + 'Z');
      $f('.pf-bande--d .pf-bord').setAttribute('d', courbe(dr));
      const corps = ligne.replace(/^M/, 'L'), loin = 99999;
      $f('.pf-moitie--g').style.clipPath = `path('M${-loin} ${geo.haut.toFixed(2)}${corps}L${-loin} ${h.toFixed(2)}Z')`;
      $f('.pf-moitie--d').style.clipPath = `path('M${loin} ${geo.haut.toFixed(2)}${corps}L${loin} ${h.toFixed(2)}Z')`;
      grille.style.setProperty('--decal', ((F - f) * geo.merL / (H1 - H0)).toFixed(2) + 'px');
      // dents (triangles du front froid), espacées de 34 px le long de la courbe, tournées vers l'est
      const tr = $f('.pf-trait--plein .pf-ligne');
      const L = tr.getTotalLength(), pas = 34, base = 9, haut = 7.5;
      let dents = '';
      for (let s = 18; s < L - 10; s += pas) {
        const p = tr.getPointAtLength(s), q = tr.getPointAtLength(Math.min(L, s + 0.5));
        let tx = q.x - p.x, ty = q.y - p.y; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
        const nx = ty, ny = -tx;                  // normale tournée vers l'est (x croissants quand le trait descend)
        const a = tr.getPointAtLength(Math.max(0, s - base / 2)), b2 = tr.getPointAtLength(Math.min(L, s + base / 2));
        dents += `<path d="M${a.x.toFixed(2)} ${a.y.toFixed(2)}L${(p.x + nx * haut).toFixed(2)} ${(p.y + ny * haut).toFixed(2)}L${b2.x.toFixed(2)} ${b2.y.toFixed(2)}Z"/>`;
      }
      front.querySelectorAll('.pf-dents').forEach((g2) => { g2.innerHTML = dents; });
    }
    // Pose sans transition (montage, redimensionnement, mouvements réduits) : les transitions CSS ne partent pas
    function sansTransition(f) {
      grille.classList.add('pg--fixe');
      f();
      void getComputedStyle($f('.pf-trait--plein')).opacity;   // calcul du style avant de rendre les transitions
      grille.classList.remove('pg--fixe');
    }

    // ---------- États des barres ----------
    const ROLES = { bloquee: 'face--bloquee', menacee: 'face--menacee', surveiller: 'face--surveiller', abri: 'face--abri', prevue: 'face--prevue', deplacee: 'face--deplacee', validee: 'face--validee' };
    // État d'une barre : l'essentiel et un suffixe, masqué dans les barres étroites (« Bloquée », sans la cause) ; le texte
    // entier va dans le titre. Une tâche incertaine n'a pas de pourcentage : la page ne montre pas de probabilités.
    const suf = (c, x) => `${c}<span class="etat-suf"> ${x}</span>`;
    function texteEtat(t, ev, deplacee, avance) {
      if (deplacee) return T.accord(t.nom, T.etats.deplacee);
      if (ev.etat === 'abri') return T.etats.abri;
      if (ev.etat === 'bloquee') return suf(avance ? T.etats.menacee : T.accord(t.nom, T.etats.bloquee), ev.causes[0] && ev.causes[0].g === 'rafales' ? T.etats.vent : T.etats.pluie);
      if (ev.etat === 'surveiller') return T.etats.surveiller;
      return T.accord(t.nom, T.etats.prevue);
    }
    const repli = S.repli(0);
    // paires de l'échange (la tâche bloquée, le travail qui prend sa place), de la première ligne touchée à la dernière
    const paires = repli.moves.map((m) => ({ tache: m.tache, echange: m.echange && m.echange.tache, ligne: LIGNE.get(m.chantier), vide: !m.echange }))
      .sort((a, b) => a.ligne - b.ligne);
    const rang = new Map();
    paires.forEach((p) => { rang.set(p.tache, [p.ligne, 0]); if (p.echange) rang.set(p.echange, [p.ligne, 1]); });
    // place laissée vide par une tâche déplacée sans échange (aucune dans cet exemple : chaque tâche bloquée a son échange)
    const fantomes = paires.filter((p) => p.vide).map((p) => {
      const t = S.TACHES.find((x) => x.id === p.tache), f = document.createElement('div');
      f.className = 'fantome'; f.style.left = ((t.debut - H0) / (H1 - H0)) * 100 + '%'; f.style.width = barres.get(p.tache).el.style.width;
      caseDe(t.chantier, t.jour).appendChild(f);
      return { el: f, i: p.ligne };
    });
    function etatBarres(etape) {
      const E = ETAPES[etape];
      const deplacements = new Map();
      if (E.repli) for (const mv of repli.moves) {
        deplacements.set(mv.tache, { vers: mv.vers });   // la colonne dit le jour ; l'heure ne change pas
        if (mv.echange) deplacements.set(mv.echange.tache, { vers: mv.echange.vers, avance: true, texte: T.accord(mv.echange.nom, mv.echange.abri ? suf(T.etats.avancee, T.etats.avanceeAbri) : T.etats.avancee) });
      }
      let bloquees = 0, surveiller = 0;
      for (const [id, o] of barres) {
        const dep = deplacements.get(id);
        const jour = dep ? dep.vers : o.t.jour;
        const ev = S.evaluer(o.t, { ...o.t, jour }, E.avance);
        if (!dep) { if (ev.etat === 'bloquee') bloquees++; if (ev.etat === 'surveiller') surveiller++; }
        // three days ahead a task is at risk, not blocked: an outline; approved, a moved task fills with the signal
        const role = dep ? (ev.etat === 'abri' ? 'abri' : E.envoi ? 'validee' : 'deplacee') : ev.etat === 'bloquee' && E.avance ? 'menacee' : ev.etat;
        const texte = dep && dep.avance ? dep.texte : texteEtat(o.t, ev, !!dep, E.avance > 0);
        o.cible = { jour, role, texte, reporte: !!dep && !dep.avance };
      }
      return { bloquees, surveiller };
    }
    // A new state is a new face over the old one. Faces that have not started to show yet leave (a step changed in full
    // movement goes straight to the new state); the one being uncovered stays where it is and the new one passes over it.
    function poserEtat(o, delai, anime, sens) {
      const cle = o.cible.role + '|' + o.cible.texte, b = o.el;
      if (o.vise === cle) return;
      o.vise = cle;
      if (!anime) { o.faces.forEach((f) => f.el.remove()); o.faces = []; }
      else o.faces = o.faces.filter((f) => { if (f.anim && f.anim.playState !== 'finished' && (f.anim.currentTime || 0) < f.retard) { f.anim.cancel(); f.el.remove(); return false; } return true; });
      const dessus = o.faces[o.faces.length - 1];
      b.title = T.titre(o.t.nom, texteSeul(o.cible.texte), o.cible.reporte && T.joursDits[o.cible.jour]);
      if (dessus && dessus.cle === cle) return;
      if (dessus) dessus.el.setAttribute('aria-hidden', 'true');
      const el = document.createElement('div'); el.className = 'face ' + (ROLES[o.cible.role] || '');
      el.innerHTML = `${o.libelle}<span class="barre-etat">${o.cible.texte}<span class="sr">, ${T.joursDits[o.cible.jour]}</span></span>`;
      const f = { el, cle, anim: null, retard: delai }; o.faces.push(f); b.appendChild(el);
      if (!anime) return;
      const p = PENTE, de = sens > 0 ? `polygon(-${2 * p}px 0, -${p}px 0, 0px 100%, -${2 * p}px 100%)` : `polygon(100% 0, calc(100% + ${2 * p}px) 0, calc(100% + ${2 * p}px) 100%, calc(100% + ${p}px) 100%)`;
      const a = sens > 0 ? `polygon(-${2 * p}px 0, 100% 0, calc(100% + ${p}px) 100%, -${2 * p}px 100%)` : `polygon(-${p}px 0, calc(100% + ${2 * p}px) 0, calc(100% + ${2 * p}px) 100%, 0px 100%)`;
      f.anim = el.animate([{ clipPath: de }, { clipPath: a }], { id: 'face', duration: ETAT, delay: delai, easing: 'cubic-bezier(.3, 0, .3, 1)', fill: 'both' });
    }
    // Once everything has landed: the covered faces leave together, in a single layout
    function menage() {
      for (const o of barres.values()) {
        if (o.faces.length > 1 && o.faces[o.faces.length - 1].anim.playState === 'finished') o.faces.splice(0, o.faces.length - 1).forEach((f) => f.el.remove());
        const f = o.faces[0]; if (f.anim && f.anim.playState === 'finished') { f.anim.cancel(); f.anim = null; }
        if (!o.trajet || o.trajet.playState !== 'running') o.el.style.zIndex = '';
      }
    }
    // FLIP : « avant » est la position affichée de chaque barre (transformation en cours comprise), lue avant qu'on la
    // place à son nouveau jour ; elle repart de là. Seules les barres dont le jour change sont touchées.
    function voyager(liste, avant) {
      const apres = liste.map(({ o }) => o.el.getBoundingClientRect());
      liste.forEach(({ o, delai, dessus }, i) => {
        const n = apres[i], a = avant[i];
        const dx = a.left - n.left, dy = a.top - n.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
        o.el.style.zIndex = dessus ? 4 : 3;     // la tâche bloquée passe par-dessus le travail qui prend sa place
        o.trajet = o.el.animate([{ transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)` }, { transform: 'none' }],
          { id: 'trajet', duration: D.long, delay: delai, easing: COURBE, fill: 'backwards' });
      });
    }

    // Les étiquettes : la source de la météo, et la ligne d'état de chaque étape (comptée une fois, au montage)
    const statuts = ETAPES.map((E, i) => {
      return T.statuts(i, { ...etatBarres(i), deplacees: repli.moves.length, avancees: repli.moves.filter((m) => m.echange).length });
    });
    const montrerEmis = etiquettes(etat.emis, ETAPES.map((E) => E.emis));
    // once sent, the line says so at once; its second sentence (everyone has read it) waits for the last receipt
    const montrerEtat = etiquettes(etat.vu, statuts.map((s, i) => (ETAPES[i].envoi ? s.replace(/\. (.+)$/, '. <span class="etat-tous">$1</span>') : s)));

    // ---------- Le chef d'orchestre ----------
    // Trois couches, dans cet ordre en avançant : le front (la prévision se confirme), le trajet (le planning change),
    // l'envoi (les accusés). Chacune garde l'horaire de son dernier passage, pour que la suivante parte au bon moment même
    // quand une étape arrive en plein mouvement.
    let cible = -1, minuteurMenage = 0;
    const couches = { front: { debut: -1e9, fin: -1e9 }, trajet: { debut: -1e9, fin: -1e9 }, vu: { debut: -1e9, fin: -1e9 } };
    const dureeTrajet = (Math.max(0, ...paires.map((p) => p.ligne)) + 1) * PAS + D.long;
    const dureeVus = Math.max(...VUS.map((v) => v[1] - 1)) * MINUTE + 2 * D.moyen;   // the outlines fill first, the receipts follow
    function aller(etape, o = {}) {
      if (etape === cible) return;
      const de = cible; cible = etape;
      const anime = o.anime !== false && de >= 0 && !reduit() && !!geo;
      const E = ETAPES[etape], E0 = de >= 0 ? ETAPES[de] : null;
      const avance = de < etape;
      const ch = { front: !E0 || E0.tirets !== E.tirets, trajet: !E0 || !!E0.repli !== !!E.repli, vu: !E0 || !!E0.envoi !== !!E.envoi };
      const now = performance.now();
      const t = { front: now, trajet: now, vu: now };
      if (anime && avance) {
        const front = ch.front ? now : couches.front.debut;
        t.trajet = Math.max(now, front + D.moyen);
        const finTrajet = ch.trajet ? t.trajet + dureeTrajet : couches.trajet.fin;
        t.vu = Math.max(now, front + D.moyen, finTrajet - D.moyen);
      } else if (anime) {
        const vu = ch.vu ? now : couches.vu.debut;
        t.trajet = Math.max(now, vu + D.court);
        const finTrajet = ch.trajet ? t.trajet + dureeTrajet : couches.trajet.fin;
        t.front = Math.max(now, vu + D.court, finTrajet - D.moyen);
      }
      if (ch.front) couches.front = { debut: t.front, fin: t.front + (anime ? D.long : 0) };
      if (ch.trajet) couches.trajet = { debut: t.trajet, fin: t.trajet + (anime ? dureeTrajet : 0) };
      if (ch.vu) couches.vu = { debut: t.vu, fin: t.vu + (anime ? (E.envoi ? dureeVus : D.court) : 0) };
      const dans = (x) => Math.max(0, x - now);

      const poser = () => {
        // Ce qui change : l'état cible des barres (calcul pur), le délai de chacune dans la chorégraphie.
        // 2 · les barres : celles qui changent de jour voyagent (long), paire après paire, et changent d'état en arrivant
        // (elles voyagent avec l'état qu'elles quittent) ; celles qui changent sur place suivent le front, ligne après ligne
        etatBarres(etape);
        const liste = [], delais = new Map();
        for (const o2 of barres.values()) {
          let d = 0;
          if (o2.cible.jour !== o2.jour) {
            const [i, second] = rang.get(o2.t.id) || [0, 0];
            const premier = avance ? !second : !!second;   // en avançant la tâche bloquée part d'abord ; en reculant, l'autre
            const depart = dans(t.trajet) + i * PAS + (premier ? 0 : PAS);
            liste.push({ o: o2, delai: depart, dessus: !second });
            // the new state is uncovered while the bar lands (88 % of the way)
            d = depart + Math.round(D.long * 0.5);
          } else if (ch.front) d = dans(t.front) + (avance ? D.court : 0) + LIGNE.get(o2.t.chantier) * PAS;
          else if (ch.vu) d = dans(t.vu) + (avance ? LIGNE.get(o2.t.chantier) * PAS : 0);
          delais.set(o2, anime ? d : 0);
        }
        // Lectures, toutes avant la première écriture (une seule mise en page au changement d'étape) : où chaque barre qui
        // part est affichée.
        const avant = anime ? liste.map(({ o: o2 }) => o2.el.getBoundingClientRect()) : [];
        // Écritures.
        // 1 · le front : les bords du faisceau glissent vers le trait (long) ; le trait plein se pose sur les tirets (moyen)
        if (ch.front) {
          const d = dans(t.front);
          grille.style.setProperty('--t-front', d + 'ms');
          grille.style.setProperty('--t-plein', (d + (avance ? D.court : 0)) + 'ms');
          grille.style.setProperty('--t-tirets', (avance ? d + D.court + D.moyen : d) + 'ms');
          grille.classList.toggle('pg--sure', !E.tirets);
        }
        // 2 · les barres : on les place à leur nouveau jour, puis FLIP depuis la position lue ; l'état change ensuite (la
        // transition de couleur part du style courant)
        for (const { o: o2 } of liste) { o2.jour = o2.cible.jour; if (o2.trajet) o2.trajet.cancel(); placer(o2); }
        if (anime) voyager(liste, avant);
        for (const [o2, d] of delais) poserEtat(o2, d, anime, avance ? 1 : -1);
        fantomes.forEach((f) => { f.el.style.setProperty('--d', (anime ? dans(t.trajet) + f.i * PAS : 0) + 'ms'); f.el.classList.toggle('visible', !!E.repli); });
        // 3 · les accusés : chaque nom remonte d'une ligne et son accusé arrive à l'heure de sa lecture ; au retour, tous
        // s'effacent ensemble
        if (ch.vu) sites.forEach((el, i) => {
          el.style.setProperty('--d', (anime && E.envoi ? dans(t.vu) + D.moyen + (VUS[i][1] - 1) * MINUTE : 0) + 'ms');
          el.classList.toggle('lu', !!E.envoi);
        });
        // 4 · les étiquettes suivent les couches : la source de la météo change quand une couche part, la ligne d'état
        // tout de suite, avec le bouton à côté d'elle (« Tous l'ont lu » attend le dernier accusé), comme le lecteur d'écran.
        const ordre = avance ? [['front', 1], ['trajet', 2], ['vu', 3]] : [['vu', 2], ['trajet', 1], ['front', 0]];
        const couchesPassage = ordre.filter(([c]) => ch[c]);
        montrerEmis(anime ? couchesPassage.map(([c, e]) => [dans(t[c]), e]) : [[0, etape]], anime);
        montrerEtat([[0, etape]], anime);
        if (ch.vu && etat.vu) { etat.vu.style.setProperty('--d', (anime && E.envoi ? dans(couches.vu.fin - D.moyen) : 0) + 'ms'); etat.vu.classList.toggle('tous', !!E.envoi); }
        if (etat.texte && etat.texte.textContent !== statuts[etape]) etat.texte.textContent = statuts[etape];
      };
      if (anime) poser(); else sansTransition(poser);
      // ménage des copies de texte effacées, en une mise en page, quand tout est posé
      clearTimeout(minuteurMenage);
      const fin = Math.max(couches.front.fin, couches.trajet.fin + ETAT, couches.vu.fin) - now + D.court;
      minuteurMenage = setTimeout(menage, Math.max(0, fin));
    }

    const ro = new ResizeObserver(() => { mesurer(); sansTransition(dessiner); });
    ro.observe(grille);
    mesurer(); sansTransition(dessiner);
    return { aller, get etape() { return cible; } };
  }

  A.planning = { monter, SITES, ETAPES };
})();
