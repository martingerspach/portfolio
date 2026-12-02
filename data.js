/* Portfolio content: the only place to edit texts.
   Sources: design/cv/cv-data.js and the project journals (fact sheet of 2026-11-01).
   The four SaaS brands are fictional (Topiary Originals): never present them as clients. */
window.SITE = {
  name: 'Martin Gerspach',
  role: 'Creative technologist',
  city: 'Metz',
  tz: 'Europe/Paris',
  email: 'martin.gerspach@gmail.com',
  statement: 'Creative technologist in Metz, France. I make brands, websites, films and business apps with AI, and I build the agents that help me make them.',
  intro: 'I make brands, websites, films and business apps with AI, and I build the agents that help me make them.',
  links: [
    { label: 'Topiary, my studio', url: 'https://martingerspach.github.io/topiary/', shown: 'martingerspach.github.io/topiary' },
    { label: 'GitHub', url: 'https://github.com/martingerspach', shown: 'github.com/martingerspach' },
  ],
  availability: 'Open to full-time roles and freelance work.',
  where: 'Based in Metz. Ready to work in Luxembourg, Nancy, Strasbourg or Paris.',
  bio: [
    'I studied information and communication, then digital project design, in Metz. I have since worked on websites, social media and AI films for JCD Groupe, the Eurométropole de Metz and the World Trade Center Metz-Strasbourg.',
    'In 2026 I started Topiary, a small production studio. I split each project into parts, brief an AI agent for each one, and review every delivery myself. Most of the projects on this site come from there.',
    'At Aleau, a solar installer, I am head of application development. I design and build the app the team works in, on phone and desktop: quotes, planning, site visits, photos, invoices and payments, all kept in the company’s ERP. It has been in use since November 2026, in the browser and on iPhone.',
  ],
  experience: [
    { at: 'Topiary', role: 'Founder', where: 'Metz', when: '2026', kinds: 'web brand film' },
    { at: 'Aleau', role: 'Head of application development', where: 'Grand Est', when: '2026', kinds: 'app web brand' },
    { at: 'JCD Groupe', role: 'Web design, digital communication, AI films', where: 'Metz', when: '2026', kinds: 'web film' },
    { at: 'Eurométropole de Metz', role: 'Digital communication', where: 'Metz', when: '2025', kinds: 'web' },
    { at: 'World Trade Center Metz-Strasbourg', role: 'Communications officer', where: 'Metz', when: '2024', kinds: 'brand' },
  ],
  education: [
    { at: 'Master’s degree, digital project design', where: 'Metz', when: '2025–2026' },
    { at: 'Bachelor’s degree, information and communication', where: 'Metz', when: '2021–2024' },
  ],
  skills: [
    ['Generative AI', 'Films, UGC, images and voice'],
    ['Motion design', 'Animation, editing, post-production'],
    ['Websites', 'UI and UX, front-end, SEO and GEO'],
    ['Business apps', 'Phone and desktop, offline, wired to the ERP'],
    ['Visual identity', 'Logos, brand guidelines, design systems'],
    ['AI agents', 'Orchestration, custom harnesses, n8n'],
  ],
  tools: [
    ['Generation', 'Higgsfield, Sunra (Seedance, Kling), Midjourney, GPT Image, Nano Banana, ElevenLabs, HeyGen'],
    ['Web', 'Figma, Astro, WebGL, Three.js, GSAP'],
    ['Apps', 'TypeScript, React Native, Expo, Dolibarr'],
    ['Agents', 'Claude Code, Codex, MCP'],
    ['Automation', 'n8n'],
  ],
  languages: 'French (native), English (B2)',
  /* The About page's wiring: which skills each job used (from its kinds; Topiary also runs on agents) and which
     tools serve each skill. A reading of the CV, to be confirmed by Martin. Aleau (2026-12-02): Martin is its head of
     application development; its website and brand refresh are in Work. Automation joined AI agents the same day. */
  jobSkills: {
    'Topiary': ['Websites', 'Visual identity', 'Generative AI', 'Motion design', 'AI agents'],
    'Aleau': ['Business apps', 'Websites', 'Visual identity'],
    'JCD Groupe': ['Websites', 'Generative AI', 'Motion design'],
    'Eurométropole de Metz': ['Websites'],
    'World Trade Center Metz-Strasbourg': ['Visual identity'],
  },
  skillTools: {
    'Generative AI': ['Higgsfield', 'Sunra', 'Seedance', 'Kling', 'Midjourney', 'GPT Image', 'Nano Banana', 'ElevenLabs', 'HeyGen'],
    'Motion design': ['GSAP', 'WebGL', 'Three.js', 'Higgsfield', 'Seedance', 'Kling'],
    'Websites': ['Figma', 'Astro', 'WebGL', 'Three.js', 'GSAP', 'Claude Code', 'Codex'],
    'Business apps': ['TypeScript', 'React Native', 'Expo', 'Dolibarr', 'Claude Code'],
    'Visual identity': ['Figma', 'Midjourney', 'GPT Image', 'Nano Banana'],
    'AI agents': ['Claude Code', 'Codex', 'MCP', 'n8n'],
  },
  /* About, under the graph (about-app.js): one business app at work. The screens are redrawn for the page with made-up
     customers and amounts; each sentence says what the app really does (read in its code and journal, 2026-12-01).
     Screen rows: t text, v value on the right, i note under it, check ticked or not, warn, sum. */
  app: {
    title: 'One job, from the quote to the payment',
    hint: 'Tap a step to see its screen.',
    lanes: ['Management', 'Office', 'Planner', 'Technician'],
    erp: 'ERP (Dolibarr)',
    inErp: 'In the ERP',
    note: 'Screens redrawn for this page, with made-up customers and amounts.',
    open: 4,
    steps: [
      { n: 'Quote', lane: 1, rec: 'Proposal',
        say: 'A quote in Word, Excel or PDF is dropped in. Customer, lines and terms fill themselves; whatever the file does not say stays empty.',
        screen: { title: 'New quote', file: ['quote-colin.docx', 'read in the browser'], rows: [
          { t: 'Colin, 14 rue du Pré', i: 'matched to a known customer' }, { t: 'Solar panel, 500 W', v: '12 × 165.00' },
          { t: 'Micro-inverter', v: '6 × 140.00' }, { t: 'Fitting', v: '1 × 1,900.00' }, { t: 'VAT rate', v: 'not in the file', warn: true },
          { t: 'Total before VAT, same as the file', v: '4,720.00', sum: true }] } },
      { n: 'Schedule', lane: 2, rec: 'Agenda event',
        say: 'The job is dragged onto a technician’s week, around the leave recorded in the ERP. Phones show the week once it is published.',
        screen: { title: 'Week of 7 December', week: { days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], rows: [
          ['Leroy', [['Muller', 2, 'job'], ['', 1], ['Colin', 2, 'drag']]],
          ['Petit', [['', 1], ['Roux', 1, 'job'], ['Leave', 2, 'off'], ['', 1]]],
          ['Simon', [['Noll', 1, 'job'], ['', 1], ['', 1], ['Klein', 1, 'job'], ['', 1]]]] }, act: ['Publish the week'] } },
      { n: 'My day', lane: 3, rec: 'Same event',
        say: 'The published week becomes the technician’s day: address, team and note from the planner, with the call and the directions one tap away.',
        screen: { phone: true, title: 'Thursday 10 December', sub: 'One visit', rows: [
          { t: 'Colin, solar roof', v: '8:00', i: '14 rue du Pré, two days' }, { t: 'From the planner', i: 'Ladder on the van, dog in the yard' },
          { t: 'Call the customer' }, { t: 'Directions' }, { t: 'Quote and documents' }], act: ['Start the visit', true] } },
      { n: 'Photos', lane: 3, rec: 'Files',
        say: 'The phone proposes the job within 300 metres. The photo is filed under it with its author, time and place.',
        screen: { phone: true, title: 'You are at this job', sub: 'Colin, solar roof, 40 m away', wells: ['10:42', '10:43', '10:51'], rows: [
          { t: 'Call the customer' }, { t: 'Directions' }, { t: 'Quote and documents' }], act: ['Take a photo', true] } },
      { n: 'Visit', lane: 3, rec: 'Service sheet', held: true, more: 'Cut the wire yourself',
        say: 'No signal on the roof. The hours, the notes and the new stage wait on the phone, then leave in order, once each.',
        screen: { phone: true, title: 'No signal', sub: '3 entries kept on this phone', rows: [
          { t: 'Photo of the meter', v: '15:52', i: 'waiting' }, { t: 'Visit closed, 6 h 30', v: '16:10', i: 'waiting' },
          { t: 'Stage: installed', v: '16:10', i: 'waiting' }], after: 'They go out as soon as the ERP answers.', act: ['Add a note'] } },
      { n: 'Invoice', lane: 3, rec: 'Invoice',
        say: 'The invoice starts from the planned service or the signed quote. The technician ticks what was really fitted, and approves it if the ERP gives them the right.',
        screen: { phone: true, title: 'Invoice, Colin', sub: 'From the signed quote', rows: [
          { t: 'Solar panel', v: '12', check: true }, { t: 'Micro-inverter', v: '6', check: true }, { t: 'Fitting', v: '1', check: true },
          { t: 'Extra cable', v: '0', check: false }, { t: 'VAT, 10 %', v: '472.00' }, { t: 'To pay', v: '5,192.00', sum: true }], act: ['Approve', true] } },
      { n: 'Payment', lane: 1, rec: 'Payment',
        say: 'Part by cheque, the rest in cash: one entry, two payments, one settled invoice.',
        screen: { title: 'Record a payment', sub: 'Invoice, Colin', rows: [
          { t: 'Cheque', v: '5,000.00' }, { t: 'Cash', v: '192.00' }, { t: 'Left to pay', v: '0.00', sum: true }], act: ['Record both'] } },
      { n: 'Figures', lane: 0, rec: 'Read only',
        say: 'What is invoiced, due, late or still to invoice, read from the same records. The app keeps no database of its own.',
        screen: { title: 'December', rows: [
          { t: 'Invoiced', v: '38,400.00' }, { t: 'To collect', v: '11,250.00' }, { t: 'Late', v: '2 invoices', warn: true },
          { t: 'Fitted, not invoiced', v: '3 jobs' }, { t: 'Quotes out', v: '9' }] } },
    ],
  },
  /* « Cut the wire »: a working copy of the app's sending rules (lib/horsligne/actions.ts in the app): each entry has its
     own reference, leaves in order, is looked up before a second try, and never overwrites a newer stage. */
  cut: {
    title: 'Cut the wire',
    intro: 'A phone on a job site, the company’s ERP, and the network between them. Cut it, keep working, join it again.',
    cut: 'Cut the wire', join: 'Join the wire', lose: 'Lose the next reply', clash: 'Change the stage at the office',
    job: 'Colin, solar roof', online: 'Online', offline: 'No signal',
    acts: { photo: 'Take a photo', note: 'Write a note', visit: 'Close the visit, 6 h 30', stage: 'Set the stage to installed' },
    labels: { photo: 'Photo', note: 'Note', visit: 'Visit closed, 6 h 30', stage: 'Stage: installed' },
    none: 'Nothing waiting', some: '{n} waiting on this phone', one: '1 waiting on this phone',
    erp: 'ERP, history of the job', erpSub: 'Dolibarr, the only database',
    start: [['8:05', 'Visit scheduled', 'by the office', ''], ['9:12', 'Visit started', '', 'M00']],
    hold: 'Stage: on hold', holdBy: 'set at the office', notApplied: 'not applied, the office changed it first',
    say: {
      cut: 'No network. Use the phone as usual.',
      first: 'Kept on the phone with its own reference. The technician carries on.',
      more: 'It waits behind the others. Nothing asks for a retry.',
      back: 'Back online. The phone sends what it kept.',
      backEmpty: 'Back online.',
      done: 'Everything arrived, in the order it was entered, once each.',
      armed: 'The next reply will be lost between the ERP and the phone.',
      lost: '{r} was written, and its reply lost on the way back.',
      ask: 'The reply to {r} never came. Before sending again, the app asks the ERP whether {r} is already there.',
      found: 'It is there. Nothing is written twice.',
      clashOn: 'The office put the job on hold. Cut the wire first to see the two disagree.',
      clashOff: 'The office put the job on hold while the phone was offline. Set the stage on the phone, then join the wire.',
      late: 'The office changed the stage while the phone was offline. The field entry does not overwrite it; it is kept in the history as not applied.',
    },
    note: 'The queue here is a small working copy of the app’s rules; the customer is made up.',
  },
};

/* Each project opens on its live page (site, a path inside the artifact), at the top, with no extra text.
   Reel frames and the playground come from content.js (built by outils/contenu.py). */
window.PROJECTS = [
  /* Order of the reel (2026-11-07, the user asked for the most coherent sequence of the ten covers): one loop of colour,
     warm dark and coral (Topiary), green (Weft), black (Iris), night blues (Redline, Auvent), cobalt (Tiroir), whites
     (Banc, Quart), cream (Understudy), crimson (Glossa), and back to the coral. Topiary stays first: the opening lands on it.
     Aleau (2026-11-26), the one real company of the reel, comes second: its dawn cover, a warm glow over teal mist,
     carries Topiary's coral on to Weft's green. */
  {
    id: 'topiary',
    name: 'Topiary',
    kind: 'Studio brand and website',
    tag: 'My production studio',
    short: 'My production studio: its brand, its website and a launch film in motion design.',
    year: '2026',
    role: 'Founder. Brand, design, code, film',
    scope: ['Identity', 'Website', 'Motion design'],
    tools: ['WebGL2', 'Canvas 2D', 'Higgsfield', 'Seedance', 'Python'],
    site: 'topiary/index.html',
    reveal: 'lift',          // the reel shows the brand, not the page: it lifts away instead of dissolving
    film: { tab: 'Motion design', title: 'Méthode, the launch film', src: 'media/methode/methode-1600.mp4', poster: 'media/methode/poster.webp' },
  },
  {
    id: 'aleau',
    name: 'Aleau',
    kind: 'Company website',
    tag: 'Real company, live at aleausolaire.fr',
    short: 'Solar panels, renovation and river gauges, on a site drawn from real data: the day’s sun, the river’s level, the land.',
    year: '2026',
    role: 'Brand refresh, design, code, SEO',
    scope: ['Brand guidelines', 'Website', 'SEO'],
    tools: ['Astro', 'Hub’eau and PVGIS', 'IGN terrain data'],
    site: 'https://aleausolaire.fr/',
    /* aleausolaire.fr refuses to be shown in a frame (frame-ancestors 'none'): its view shows a capture of the home
       page, taken from the live site on 2026-11-26, under a link to the site itself. On a phone the project opens the
       live site, as every project opens its landing there. */
    shot: {
      src: 'media/aleau/accueil-1440.webp', src2x: 'media/aleau/accueil-2880.webp', w: 1440, h: 5437,
      tablet: 'media/aleau/accueil-tablette.webp', tw: 1640, th: 12744,
      phone: 'media/aleau/accueil-telephone.webp', pw: 780, ph: 14266,
      alt: 'The home page of aleausolaire.fr, captured on 26 November 2026',
    },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'weft',
    name: 'Weft',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, my own concept',
    short: 'Agents that run a team’s weekly jobs, shown on a satin woven live in WebGL.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['WebGL2 weave shader', 'Canvas 2D', 'Web Animations'],
    site: 'landings/weft/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'iris',
    name: 'Iris',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, my own concept',
    short: 'Tracing for AI agents: each run is played back as a film, lit by live caustics.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['WebGL2 caustics', 'SVG liquid glass', 'Canvas 2D'],
    site: 'landings/iris/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'redline',
    name: 'Redline',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, my own concept',
    short: 'Agents that check every file against its brand book, at work like designers in a shared file.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['Midjourney', 'Homography inlay', 'Fitts’s law cursors'],
    site: 'landings/redline/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'auvent',
    name: 'Auvent',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, a Topiary Original',
    short: 'A weather planner for building sites, with playable demos.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['SVG', 'CSS liquid glass', 'GPT Image'],
    site: 'topiary/originals/auvent/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'tiroir',
    name: 'Tiroir',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, a Topiary Original',
    short: 'An assistant that answers from your files and shows the exact passage.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['Midjourney', 'WebGL', 'Web Animations'],
    site: 'topiary/originals/tiroir/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'banc',
    name: 'Banc',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, a Topiary Original',
    short: 'A research tool whose hero is a school of fish drawn in characters.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['WebGL2', 'Boids', 'Glyph rendering'],
    site: 'topiary/originals/banc/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'quart',
    name: 'Quart',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, a Topiary Original',
    short: 'Night shifts for AI coding agents, drawn like an architect’s plan.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['Isometric SVG', 'Spring physics', 'fontTools'],
    site: 'topiary/originals/quart/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'understudy',
    name: 'Understudy',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, my own concept',
    short: 'An agent that replays routines in old software, staged as a theatre programme.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['FLUX', 'Canvas 2D', 'Photo inlay in Python'],
    site: 'landings/understudy/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'glossa',
    name: 'Glossa',
    kind: 'SaaS landing page',
    tag: 'Fictional brand, my own concept',
    short: 'Localisation that ships with the code, printed in pixel type and crimson halftone.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['Midjourney', 'WebGL halftone', 'Pixel font from Geist'],
    site: 'landings/glossa/index.html',
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
];
