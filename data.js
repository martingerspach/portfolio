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
  where: 'Based in Metz. Ready to work in Luxembourg, Nancy, Strasbourg or Paris.',
  bio: [
    'In 2026 I started Topiary, a small production studio. I split each project into parts, brief an AI agent for each one, and review every delivery myself. Most of the projects on this site come from there.',
    'At Aleau, a solar installer, I am head of application development. I design and build the app the team works in, on phone and desktop: quotes, planning, site visits, photos, invoices and payments, all kept in the company’s ERP. It has been in use since November 2026, in the browser and on iPhone.',
    'I studied information and communication, then digital project design, in Metz. I have since worked on websites, social media and AI films for JCD Groupe, the Eurométropole de Metz and the World Trade Center Metz-Strasbourg.',
  ],
  experience: [
    { at: 'Topiary', role: 'Founder', where: 'Metz', when: 'since 2026', kinds: 'web brand film' },
    { at: 'Aleau', role: 'Head of application development', where: 'Grand Est', when: 'since 2026', kinds: 'app web brand' },
    { at: 'JCD Groupe', role: 'Web design, digital communication, AI films', where: 'Metz', when: '2026', kinds: 'web film' },
    { at: 'Eurométropole de Metz', role: 'Digital communication', where: 'Metz', when: '2025', kinds: 'web', the: true },
    { at: 'World Trade Center Metz-Strasbourg', role: 'Communications officer', where: 'Metz', when: '2024', kinds: 'brand', the: true },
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
};

/* Each project opens on its live page (site, a path inside the artifact), at the top, with no extra text. A project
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
    short: 'My production studio: its brand, its website and a launch film in motion design.',
    year: '2026',
    role: 'Founder. Brand, design, code, film',
    scope: ['Identity', 'Website', 'Motion design'],
    tools: ['WebGL2', 'Canvas 2D', 'Higgsfield', 'Seedance', 'Python'],
    /* the studio's site itself, as it is online (same origin as the portfolio once published): never an old copy */
    site: 'https://martingerspach.github.io/topiary/',
    reveal: 'lift',          // the reel shows the brand, not the page: it lifts away instead of dissolving
    film: { tab: 'Motion design', title: 'Méthode, the launch film', src: 'media/methode/methode-1600.mp4', poster: 'media/methode/poster.webp' },
  },
  {
    id: 'aleau',
    name: 'Aleau',
    kind: 'Company website', nature: 'live',
    tag: 'Real company, live at groupealeau.fr',
    short: 'Solar panels, renovation and river gauges, on a site drawn from real data: the day’s sun, the river’s level, the land.',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original, in French',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original, in French',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original, in French',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
    tag: 'Fictional brand, a Topiary Original, in French',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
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
    kind: 'SaaS landing page', nature: 'fictional brand',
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
