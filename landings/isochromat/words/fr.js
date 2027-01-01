/* La page en français. Même plan que en.js ; les espaces insécables sont posées à la fin du fichier, par `nb`. */
const nb = v => typeof v === 'string' ? v.replace(/ ([:;?!%€»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/e-mail/g, 'e-\u2060mail').replace(/(au|quelques)-(dessus|uns)/g, '$1-\u2060$2').replace(/(\d) (\d{3})/g, '$1\u00a0$2').replace(/(\d|\{limit\}|\{v\}) (MPa|mm|V|W|s\b|€)/g, '$1\u00a0$2').replace(/(\d)[ \u00a0](?=ans?\b|jours\b|paires\b)/g, '$1\u00a0') : Array.isArray(v) ? v.map(nb) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, nb(w)])) : v;
export default nb({
  code: 'fr', title: 'Isochromat : repérez la pièce qui va casser',
  description: 'Isochromat mesure les contraintes internes de vos pièces transparentes. Sa caméra à filtre polarisant surveille la ligne et écarte les pièces qui risquent de casser.',
  comma: true,
  one: n => n < 2,
  page: {
    skip: 'Aller au contenu', cta: 'Tester une pièce', 'nav.station': 'Contrôle', 'nav.install': 'Installation', 'nav.price': 'Prix',
    h1: 'Repérez la pièce<br>qui va casser', lead: 'Isochromat est une caméra à filtre polarisant. Elle mesure les contraintes internes de chaque pièce transparente et écarte les pièces qui risquent de casser.',
    h2bare: 'Sans le filtre<br>rien ne se voit', bare: 'Voici les mêmes lunettes en lumière ordinaire. Leurs contraintes n’apparaissent qu’en lumière polarisée.',
    h2line: 'Chaque pièce est contrôlée au passage', line: 'Vous fixez la limite. Toute pièce qui la dépasse est écartée par un jet d’air avant l’emballage.',
    'tab.live': 'En direct', 'tab.pulled': 'Écartées', 'tab.causes': 'Causes', 'tab.report': 'Rapport', line3: 'Exemple : lunettes de sécurité sur la ligne\u00a03',
    frame: 'Paire', limit: 'Limite', cooling: 'Refroidissement', seconds: 's', print: 'Imprimer le rapport',
    stamp: 'Exemple de rapport du 29 décembre 2026',
    h2rig: 'Votre convoyeur<br>reste en place', rig: 'Nous y fixons la caméra en une journée. Rien n’est soudé et la ligne garde sa vitesse.',
    'need.power': '100\u00a0à\u00a0240\u00a0V, 300 W', 'need.signal': 'Signal 24 V vers votre automate', 'need.air': 'Air comprimé à 6\u00a0bars', 'need.belt': '60 mm libres entre deux tapis', 'rig.note': 'Cotes en millimètres', 'rig.jet': 'Jet d’air', 'rig.bin': 'Bac',
    h2price: '1 500 € par mois<br>et par ligne', hour: 'La caméra, le logiciel et la pose sont compris. Voici dix minutes de production : 200 paires dont 5 écartées.', 'price.note': 'Prix d’exemple pour un produit fictif',
    h2part: 'Quelle pièce <br>vous inquiète ?', legend: 'Choisissez une pièce', 'p.bottle': 'Bouteille', 'p.glasses': 'Lunettes', 'p.lens': 'Lentille', 'p.syringe': 'Seringue', 'p.phone': 'Écran de téléphone', 'p.other': 'Autre pièce',
    box: 'Nous vous envoyons une boîte. Vous y mettez trois exemplaires et vous nous la renvoyez. L’analyse est gratuite et prend cinq jours ouvrés.',
    mail: 'Votre e-mail professionnel', ask: 'Demander une boîte', sample: 'Voir un exemple de rapport', credit: 'Un produit fictif de Martin Gerspach'
  },
  names: {
    brand: 'Isochromat, haut de page', nav: 'Sections', foot: 'Pied de page', lang: 'Langue', hero: 'Gros plan sur le pont de lunettes de sécurité transparentes entre deux filtres polarisants. Le plastique a des reflets argentés. Des bandes de couleur se resserrent autour d’un point près du nez.',
    bare: 'Les mêmes lunettes en lumière ordinaire. Le plastique est transparent et aucun défaut ne se voit.', tabs: 'Poste de contrôle', scope: 'Des lunettes de sécurité passent une à une sous la caméra. La paire 0417 montre des anneaux serrés près du nez.', limit: 'Limite de contrainte', proofs: 'Paires écartées', row: 'Dernières paires mesurées',
    rig: 'Vue de côté et vue de dessus du portique fixé à un convoyeur. La caméra est à 160 millimètres au-dessus du tapis. La lumière monte par un espace de 60 millimètres entre deux tapis. Le jet d’air se trouve 320 millimètres plus loin et fait face à un bac. Seule la paire 0417 est en couleur sous le filtre.', word: 'Isochromat'
  },
  run: 'Démarrer la ligne', pause: 'Arrêter la ligne', again: 'Revoir le passage', againName: 'Revoir le passage de la paire {no}', none: 'Aucune paire ne dépasse cette limite.', nobody: 'Aucune paire écartée pour cette cause.', lower: 'Baisser la limite', mpa: '{v}\u00a0MPa',
  over: '{by}\u00a0MPa au-dessus de la limite', below: '{by}\u00a0MPa sous la limite', at: 'Juste à la limite', out: 'Écartée', passed: '{n} conforme|{n} conformes', pulled: '{n} écartée|{n} écartées', slider: '{limit} mégapascals, paires écartées : {pulled} sur {read}',
  why: { pin: 'L’éjecteur a poussé avant que le pont soit figé.', bend: 'La paire s’est déformée au démoulage.', hot: 'Les cercles étaient trop chauds au démoulage.', early: 'Le moule s’est ouvert trop tôt.' }, normal: 'Normal pour ce moule.', calm: 'Refroidie {s}\u00a0s dans le moule.', gain: 'Aucune paire écartée depuis la\u00a0{no}.', old: 'Moulée avant la correction.', scene: 'La paire {no} est sous la caméra. Contrainte : {mpa}\u00a0MPa. {why}',
  kinds: { early: ['Ouverture du moule', 'Des bandes entourent les anneaux près du nez.'], pin: ['Éjecteur', 'Des anneaux se resserrent près du nez.'], bend: ['Démoulage', 'Des bandes se resserrent sur le pont.'], hot: ['Température', 'Tout un cercle est coloré.'] },
  frames: '{n} paire écartée|{n} paires écartées', see: 'Voir la paire {no}', frame: 'Paire {no}',
  add: 'Ajouter 2 s', added: 'Ajoutées à {time}',
  record: [['Paire', '{no} à {time}'], ['Pièce', 'Lunettes en polycarbonate épais de 4,6 mm'], ['Contrainte', '{mpa}\u00a0MPa {where}'], ['Limite', '{limit}\u00a0MPa, {result}'], ['Cause', '{cause}'], ['Correction', '{cure}']], isPulled: 'dépassée', isPassed: 'respectée', noCause: 'Aucun défaut relevé', more: 'Ajouter 2 s de refroidissement', added2: '2 s de refroidissement ajoutées à partir de la paire\u00a0{no}', noCure: 'Aucune',
  where: { pin: 'près du nez', bend: 'en travers du pont', hot: 'en haut d’un cercle', early: 'près du nez', none: 'en haut d’un cercle' },
  times: ['', '1\u00a0×\u00a01,5', '2\u00a0×\u00a01,5', '3\u00a0×\u00a01,5', '4\u00a0×\u00a01,5'], whole: '{times} = {mpa}\u00a0MPa', part: '{times} + {rest} = {mpa}\u00a0MPa', short: 'Aucun trait sombre sous 1,5 MPa',
  sodium: 'Sous la lumière jaune, chaque trait sombre vaut 1,5 MPa.', last: 'Le trait n°\u00a0{n} marque le défaut.',
  parts: {
    bottle: ['votre bouteille', 'Le col se colore parce qu’il a refroidi plus vite que le corps.'], glasses: ['vos lunettes', 'L’éjecteur a poussé trop tôt et laissé des anneaux près du nez.'], lens: ['votre lentille', 'Les couleurs partent du point d’injection car la pièce a été trop compactée.'],
    syringe: ['votre seringue', 'L’embout se colore parce qu’il a figé avant que le corps soit plein.'], phone: ['votre écran', 'Les anneaux près d’un coin montrent que la vitre a vrillé au collage.'], other: ['votre pièce', 'Les anneaux au fond de cet étui marquent le point d’injection.']
  },
  /* de la pièce choisie au formulaire (téléphone debout ou couché), puis le titre du formulaire */
  toForm: 'Tester {part}', send: 'Envoyez-nous {part}', note: '',
  wait: 'Un instant', empty: 'Indiquez votre adresse e-mail.', wrong: 'Complétez l’adresse, par exemple nom@usine.fr.',
  /* après l’envoi, ce seul message remplace le titre, la phrase et le champ. {part} vient de `parts`, avec son article */
  done: { title: 'Fin de la démo', text: 'Le produit est fictif et rien n’a été envoyé. Dans la réalité, un e-mail vous demanderait où envoyer la boîte.', again: 'Tester une autre pièce' },
});
