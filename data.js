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
  short: 'I make brands, websites, films and business apps with AI.',
  links: [
    { label: 'Topiary, my studio', url: 'https://martingerspach.github.io/topiary/', shown: 'martingerspach.github.io/topiary' },
    { label: 'GitHub', url: 'https://github.com/martingerspach', shown: 'github.com/martingerspach' },
  ],
  availability: 'Open to full-time roles and freelance work.',
  where: 'I live in Metz, France, and I’m happy to work in Luxembourg, Nancy, Strasbourg or Paris.',
  bio: [
    'Hi, I’m Martin. In 2026 I started Topiary, a small production studio where I work with a team of AI agents. I plan each project, give every agent one clear part of it, then review and correct everything myself. Most of the projects you see here come from the studio.',
    'I’m also head of application development at Aleau, a company that installs solar panels, renovates homes and monitors river levels. I design and build the app its team has been using since November 2026, on iPhone and in the browser. It handles quotes, scheduling, site visits, photos, invoices and payments, and saves everything to the company’s ERP.',
    'I studied in Metz: information and communication first, then digital project design. Along the way, I worked on websites, social media and AI films for the World Trade Center Metz-Strasbourg, the Eurométropole de Metz and JCD Groupe.',
  ],
  experience: [
    { at: 'Topiary', role: 'Founder', where: 'Metz', when: 'since 2026', kinds: 'web brand film' },
    { at: 'Aleau', role: 'Head of application development', where: 'Grand Est', when: 'since 2026', kinds: 'app web brand' },
    { at: 'JCD Groupe', role: 'Web design, digital communications, AI films', where: 'Metz', when: '2026', kinds: 'web film' },
    { at: 'Eurométropole de Metz', role: 'Digital communications', where: 'Metz', when: '2025', kinds: 'web', the: true },
    { at: 'World Trade Center Metz-Strasbourg', role: 'Communications specialist', where: 'Metz', when: '2024', kinds: 'brand', the: true },
  ],
  education: [
    { at: 'Master’s degree, digital project design', where: 'Metz', when: '2025–2026' },
    { at: 'Bachelor’s degree, information and communication', where: 'Metz', when: '2021–2024' },
  ],
  skills: [
    ['Generative AI', 'Films, UGC, images and voice'],
    ['Motion design', 'Animation, editing, post-production'],
    ['Websites', 'UI and UX, front-end, SEO and GEO'],
    ['Business apps', 'Phone and desktop, offline mode, ERP sync'],
    ['Visual identity', 'Logos, brand guidelines, design systems'],
    ['AI agents', 'Orchestration, custom harnesses, n8n'],
  ],
  tools: [
    ['Generative media', 'Higgsfield, Sunra (Seedance, Kling), Midjourney, GPT Image, Nano Banana, ElevenLabs, HeyGen'],
    ['Web', 'Figma, Astro, WebGL, Three.js, GSAP'],
    ['Apps', 'TypeScript, React Native, Expo, Dolibarr'],
    ['Agents', 'Claude Code, Codex, MCP'],
    ['Automation', 'n8n'],
  ],
  languages: 'French (native), English (upper intermediate,\u00a0B2)',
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
};

/* Each project opens on its live page (site, a path inside the artifact; sites, one per language, from which i18n.js
   sets site), at the top, with no extra text. A project
   marked external is a site that refuses to be framed: it opens in a new tab.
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
    tag: 'My production studio, site in French',
    short: 'My production studio: its brand, its website and an animated launch film.',
    year: '2026',
    role: 'Founder. Brand, design, code, film',
    scope: ['Identity', 'Website', 'Motion design'],
    tools: ['WebGL2', 'Canvas 2D', 'Higgsfield', 'Seedance', 'Python'],
    /* the studio's site itself, as it is online (same origin as the portfolio once published): never an old copy */
    site: 'https://martingerspach.github.io/topiary/',
    reveal: 'lift',          // the reel shows the brand, not the page: it lifts away instead of dissolving
    film: { tab: 'Motion design', title: 'Méthode, launch film', src: 'media/methode/methode-1920.mp4', poster: 'media/methode/poster.webp' },
  },
  {
    id: 'aleau',
    name: 'Aleau',
    kind: 'Company website', nature: 'live',
    tag: 'Real company, live at groupealeau.fr',
    short: 'A solar, renovation and river monitoring company whose site is drawn from real data: terrain, river level and today’s sun.',
    year: '2026',
    role: 'Brand refresh, design, code, SEO',
    scope: ['Brand guidelines', 'Website', 'SEO'],
    tools: ['Astro', 'Hub’eau and PVGIS', 'IGN terrain data'],
    site: 'https://groupealeau.fr/',
    /* groupealeau.fr refuses to be shown in a frame (frame-ancestors 'none'): the project is the live site, opened
       in a new tab, on every screen (app.js, openExternal) */
    external: true,
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'weft',
    name: 'Weft',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, my own concept',
    short: 'AI agents that run a team’s weekly jobs, shown on satin woven live in WebGL.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['WebGL2 weave shader', 'Canvas 2D', 'Web Animations'],
    sites: { en: 'landings/weft/index.html', fr: 'landings/weft/fr.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'iris',
    name: 'Iris',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, my own concept',
    short: 'Tracing for AI agents: each run plays back like a film, under rippling light drawn live.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['WebGL2 caustics', 'SVG liquid glass', 'Canvas 2D'],
    sites: { en: 'landings/iris/index.html', fr: 'landings/iris/fr.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'redline',
    name: 'Redline',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, my own concept',
    short: 'AI agents that check every file against the brand book, working like designers in a shared file.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['Midjourney', 'Homography compositing', 'Fitts’s law cursors'],
    sites: { en: 'landings/redline/index.html', fr: 'landings/redline/fr.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'auvent',
    name: 'Auvent',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original',
    short: 'A weather planner for construction sites, with interactive demos.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['SVG', 'CSS liquid glass', 'GPT Image'],
    sites: { en: 'topiary/originals/auvent/en.html', fr: 'topiary/originals/auvent/index.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'tiroir',
    name: 'Tiroir',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original',
    short: 'An assistant that answers from your files and shows the exact passage.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['Midjourney', 'WebGL', 'Web Animations'],
    sites: { en: 'topiary/originals/tiroir/en.html', fr: 'topiary/originals/tiroir/index.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'banc',
    name: 'Banc',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original',
    short: 'A research tool whose hero is a school of fish made of text characters.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['WebGL2', 'Boids', 'Glyph rendering'],
    sites: { en: 'topiary/originals/banc/en.html', fr: 'topiary/originals/banc/index.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'quart',
    name: 'Quart',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original',
    short: 'Night shifts for AI coding agents, drawn like an architect’s plan.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['Isometric SVG', 'Spring physics', 'fontTools'],
    sites: { en: 'topiary/originals/quart/en.html', fr: 'topiary/originals/quart/index.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'understudy',
    name: 'Understudy',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, my own concept',
    short: 'An AI agent that replays routine tasks in old software, on a page designed like a theater program.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demo'],
    tools: ['FLUX', 'Canvas 2D', 'Photo compositing in Python'],
    sites: { en: 'landings/understudy/index.html', fr: 'landings/understudy/fr.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
  {
    id: 'glossa',
    name: 'Glossa',
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, my own concept',
    short: 'Localization that ships with the code, printed in pixel type and crimson halftone.',
    year: '2026',
    role: 'Brand, copywriting, design, code',
    scope: ['Identity', 'Landing page', 'Interactive demos'],
    tools: ['Midjourney', 'WebGL halftone', 'Pixel font from Geist'],
    sites: { en: 'landings/glossa/index.html', fr: 'landings/glossa/fr.html' },
    reveal: 'lift',          // its reel frame is the brand cover, not the page
  },
];
