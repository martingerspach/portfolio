/* Martin Gerspach, portfolio: router, chrome, the reel stage, page changes and pages. */
(function () {
  'use strict';

  /* ---------- Small tools ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const d = X(t) - x; if (Math.abs(d) < 1e-6) break; const s = dX(t); if (Math.abs(s) < 1e-6) break; t -= d / s; }
      return Y(clamp(t, 0, 1));
    };
  }
  const EASE_OUT = bezier(0.16, 1, 0.3, 1);

  const html = document.documentElement;
  const main = $('#main');
  const P = window.PROJECTS;
  const SITE = window.SITE;
  const I18N = window.I18N, say = I18N.t;   // the page's two languages (i18n.js): the texts of P, SITE and PLAY change in place
  const F = 1;                       // frames per project on the reel
  const GATE = (F - 1) / 2;          // which of a project's frames faces us
  const NP = P.length;
  const NF = NP * F;
  const OMEGA = 10.5;                // the reel's spring (rad/s), critically damped: settles in about 0.6 s
  const SHUTTER = 1 / 70;            // motion blur: the strip's travel during this time, in frames
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  let REDUCE = mqReduce.matches;
  mqReduce.addEventListener('change', (e) => { REDUCE = e.matches; });
  const FINE = matchMedia('(hover: hover) and (pointer: fine)');
  // the covers also come as smaller copies (CONTENT.coil lists them, outils/revue/couvertures.mjs makes them): the
  // smallest at least as wide as asked, or the 1600 px cover itself when there is none
  const COIL = (window.CONTENT && window.CONTENT.coil) || {};
  // the film of each cover, played on the strip while its project rests in the gate (liveCover, in renderWork)
  const LIVE = (window.CONTENT && window.CONTENT.live) || {};
  const coverFor = (url, px) => { const w = (COIL[url] || []).find((x) => x >= px); return w ? url.replace(/\.webp$/, `-${w}.webp`) : url; };

  const ICONS = {
    arrow: '<path d="M7 17 17 7"/><path d="M8.5 7H17v8.5"/>',
    back: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    fwd: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    prev: '<path d="m15 6-6 6 6 6"/>',
    next: '<path d="m9 6 6 6-6 6"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    replay: '<path d="M5 12a7 7 0 1 0 7-7 7.6 7.6 0 0 0-5.2 2.1L5 9"/><path d="M5 5v4h4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  };
  const ico = (n, cls = 'ico') => `<svg class="${cls}${n === 'arrow' ? ' go' : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('is-on'), 2200);
  }
  async function copyEmail() {
    try { await navigator.clipboard.writeText(SITE.email); toast(say('Email address copied')); }
    catch (e) {
      const el = $('.mail__addr');
      if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      toast(say('Address selected, now copy it'));
    }
  }

  /* A giant line (words and a circle) set to the exact width available. */
  function fitRow(row, max = 300) {
    const run = () => {
      if (!row.isConnected) return;
      // measured small, where the line cannot overflow (a centred overflow hides half of its width)
      row.style.setProperty('--fs', '10px');
      const natural = row.getBoundingClientRect().width;
      const cs = getComputedStyle(row.parentElement);
      const avail = row.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (natural > 0 && avail > 0) row.style.setProperty('--fs', Math.min(max, (10 * avail) / natural - 0.05).toFixed(2) + 'px');
    };
    run();
    if (document.fonts) document.fonts.ready.then(run);
    addEventListener('resize', run);
    return () => removeEventListener('resize', run);
  }

  /* ---------- Theme ---------- */
  const mqDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => html.getAttribute('data-theme') === 'dark';   // light unless the visitor chose dark
  function paintThemeUI() {
    const dark = isDark();
    $('#themeLabel').textContent = say(dark ? 'Light' : 'Dark');
    $('#themeBtn').setAttribute('aria-label', say(dark ? 'Switch to the light theme' : 'Switch to the dark theme'));
    $('#themeBtn svg').innerHTML = dark ? ICONS.sun : ICONS.moon;
    $$('[data-theme-label]').forEach((e) => { e.textContent = say(dark ? 'Light theme' : 'Dark theme'); });
    // the browser's own bar (a phone's address bar, an installed app's title bar) takes the page's ground
    const tc = $('meta[name="theme-color"]');
    if (tc) tc.content = getComputedStyle(html).getPropertyValue('--bg').trim() || tc.content;
  }
  function setTheme(t) {
    html.setAttribute('data-theme', t);
    try { localStorage.setItem('mg-theme', t); } catch (e) { /* the choice lasts this visit only */ }
  }
  const hex = (h) => { h = h.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  function readTheme() {
    const cs = getComputedStyle(html);
    return { bg: hex(cs.getPropertyValue('--bg')), ink: hex(cs.getPropertyValue('--ink')), tile: hex(cs.getPropertyValue('--tile')), dark: isDark() ? 1 : 0 };
  }
  const onTheme = () => { paintThemeUI(); document.dispatchEvent(new CustomEvent('mg:theme')); };
  $('#themeBtn').addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  $$('[data-theme-btn]').forEach((b) => b.addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark')));
  mqDark.addEventListener('change', onTheme);
  new MutationObserver(onTheme).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  paintThemeUI();

  /* ---------- Clock (Metz) ---------- */
  const FMT = { en: new Intl.DateTimeFormat('en-US', { timeZone: SITE.tz, hour: 'numeric', minute: '2-digit' }), fr: new Intl.DateTimeFormat('fr-FR', { timeZone: SITE.tz, hour: '2-digit', minute: '2-digit' }) };
  function tick() {
    const t = FMT[I18N.lang].format(new Date());
    $$('#clock, [data-clock]').forEach((e) => { e.textContent = t; });
  }
  tick();
  // on the minute itself, not up to ten seconds after it
  (function next() { setTimeout(() => { tick(); next(); }, 60000 - (Date.now() % 60000) + 40); })();

  /* ---------- Navigation chrome ---------- */
  const navLine = $('#navLine');
  function markNav(name) {
    const key = name === 'project' ? 'work' : name;
    $$('[data-nav]').forEach((a) => {
      if (a.classList.contains('brand') || a.classList.contains('pv-back')) return;
      a.toggleAttribute('aria-current', a.dataset.nav === key);
      if (a.dataset.nav === key) a.setAttribute('aria-current', 'page');
    });
    placeLine();
  }
  let lineLost = false;
  function placeLine() {
    const a = $('#nav a[aria-current="page"]');
    if (!a) { navLine.style.opacity = 0; return; }
    // a hidden nav (phone width, a resize across 760 px) has no size: keep the line, and when the nav comes back put
    // it in place at once rather than sweeping it in from the left edge
    if (!a.offsetWidth) { lineLost = true; return; }
    const x = a.offsetLeft + 14, w = a.offsetWidth - 28;
    navLine.style.opacity = 1;
    if (lineLost) { lineLost = false; navLine.style.transition = 'none'; }
    navLine.style.transform = `translateX(${x}px) scaleX(${w})`;
    if (navLine.style.transition) { navLine.getBoundingClientRect(); navLine.style.transition = ''; }
  }
  addEventListener('resize', placeLine);
  // a page with a scrollbar is narrower than Work, whose bar is hidden: the links stay on the middle of the window
  // (--sb, portfolio.css), so they do not step aside from one page to the next
  new ResizeObserver(() => { html.style.setProperty('--sb', (innerWidth - html.clientWidth) + 'px'); }).observe(html);
  document.fonts && document.fonts.ready.then(placeLine);

  const menu = $('#menu'), menuBtn = $('#menuBtn');
  function setMenu(open) {
    if (open === menu.classList.contains('is-open')) return;
    // the focus leaves the menu before it is hidden (a hidden element must not keep it): to its button, or to the page
    // when the button is gone with the phone layout
    if (!open && menu.contains(document.activeElement)) (menuBtn.offsetWidth ? menuBtn : main).focus({ preventScroll: true });
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    html.classList.toggle('is-menu', open);   // the header's ground stays on while the menu scrolls under it (portfolio.css)
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = say(open ? 'Close' : 'Menu');
    document.body.classList.toggle('is-locked', open);
    main.inert = open;               // the page under the menu is out of reach of Tab and of screen readers
  }
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  // Escape closes the menu and gives the focus back to its button; Tab turns within the header's buttons and the menu
  document.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false); menuBtn.focus(); return; }
    if (e.key !== 'Tab') return;
    const f = [...$$('.lang button', $('#chrome')), menuBtn, ...$$('a, button', menu)];
    const k = f.indexOf(document.activeElement);
    if (k < 0 || (e.shiftKey ? k === 0 : k === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  });
  // the window leaves the phone layout (a rotation, a resize): the menu's button is gone, so the menu closes
  matchMedia('(max-width: 760px)').addEventListener('change', (e) => { if (!e.matches) setMenu(false); });

  /* The header's ground: once a page has scrolled, what passes under the header dissolves into the page's colour
     (portfolio.css, .chrome::before). Work is left out there: its strip fades by itself. */
  let scrolled = false;
  function markScroll() {
    const s = window.scrollY > 4;
    if (s !== scrolled) { scrolled = s; html.classList.toggle('is-scrolled', s); }
  }
  addEventListener('scroll', markScroll, { passive: true });

  /* ---------- Router ---------- */
  const PAGES = {
    work: { label: 'Work', n: '01' },
    playground: { label: 'Playground', n: '02' },
    about: { label: 'About', n: '03' },
    contact: { label: 'Contact', n: '04' },
  };
  function routeOf(token) {
    // what follows ? or & is not a page (a tag added to a shared link): the address is cleaned to the page's name
    token = String(token || '').replace(/^#/, '').split(/[?&]/)[0];
    // own keys only: #constructor or #toString name no page
    if (Object.prototype.hasOwnProperty.call(PAGES, token)) return { name: token, token };
    const p = P.find((x) => x.id === token);
    if (p) return { name: 'project', token, p, tab: 'site' };
    // the Méthode film lives inside Topiary, as its motion design tab
    if (token === 'methode') { const t = P.find((x) => x.film); if (t) return { name: 'project', token, p: t, tab: 'film' }; }
    return { name: 'work', token: 'work' };
  }
  const isRoute = (token) => routeOf(token).token === token;
  const TITLE = document.title;      // the home's title, as the page (or its hosted copy) wrote it
  let current = null;
  let viewer = null;                 // the open project view: { p, ready, setTab }
  let teardown = null;
  let relabel = null;                // the open page's own way to change language in place (else it is mounted again)
  let busy = false;

  function setHash(token, replace) {
    try {
      if (replace) history.replaceState(null, '', '#' + token);
      else history.pushState(null, '', '#' + token);
    } catch (e) { /* the frame may refuse history changes: the page still works */ }
  }

  const setTitle = (r) => { document.title = r.name === 'work' ? TITLE : `${r.name === 'project' ? r.p.name : say(PAGES[r.name].label)} · ${SITE.name}`; };
  function mount(r, opts = {}) {
    if (teardown) {
      const td = teardown;
      teardown = null;
      // Contact's sheet is drawn in WebGL and its teardown gives the context back: during a page change the page
      // is still on screen, leaving, so it is torn down when the change ends (its light went out at the click)
      const tr = window.TR && window.TR.running;
      if (opts.via === 'tr' && tr && current && current.name === 'contact') tr.cleanups.push(td); else td();
    }
    closeLightbox(true);
    current = r;
    viewer = null;
    relabel = null;
    markNav(r.name);
    html.classList.toggle('on-work', r.name === 'work');
    html.classList.toggle('on-project', r.name === 'project');
    html.classList.toggle('on-play', r.name === 'playground');
    // each page has its own title: the tab, the history and a screen reader say where we are
    setTitle(r);
    if (opts.via !== 'tr') main.classList.remove('tr-done', 'tr-own');   // a page mounted without a page change plays its own entrance
    if (opts.via === 'lang') main.classList.add('tr-done');              // the same page in the other language: it is already there
    if (r.name !== 'work') { window.scrollTo(0, 0); }
    if (r.name === 'work') teardown = renderWork(opts);
    else if (r.name === 'project') teardown = renderViewer(r.p, { ...opts, tab: r.tab });
    else if (r.name === 'playground') teardown = renderPlayground(opts);
    else if (r.name === 'about') teardown = renderAbout(opts);
    else if (r.name === 'contact') teardown = renderContact(opts);
    markScroll();
    if (opts.focus !== false) {
      // the focus goes to the page, or, back on Work from a project, to that project's title in the list (Tab goes
      // on from there, and the reel stays on it); during a page change it waits for the end
      const back = r.name === 'work' && opts.from === 'project' ? $(`.w-item[data-i="${wrapP(W.rest)}"] a`) : null;
      const to = back || main;
      if (opts.via === 'tr') focusLater = to; else to.focus({ preventScroll: true });
    }
  }
  let focusLater = null;

  /* Phones: a project opens as its own page. Inside the portfolio (a live landing in a frame, over a fixed page that
     keeps the reel's WebGL), Safari on iPhone dropped the layers and showed a white screen while the landing
     scrolled. As a page of its own the landing scrolls natively; the phone's Back returns to Work, on the same
     project of the reel (sessionStorage mg-reel). Larger screens keep the project view. */
  const PHONE_PAGES = matchMedia('(max-width: 760px) and (pointer: coarse)');
  function openAsPage(r) {
    try { sessionStorage.setItem('mg-reel', String(P.indexOf(r.p))); } catch (e) { /* the reel starts on the first project */ }
    // the film tab opens the studio's site too: Topiary's own Méthode page is still a placeholder, in French
    const url = new URL(r.p.site, location.href).href;
    busy = true;
    [main, $('#reel')].forEach((el) => { el.style.transition = 'opacity .2s linear'; el.style.opacity = 0; });
    setTimeout(() => location.assign(url), REDUCE ? 0 : 200);
  }
  // back from the landing, the browser may show this page as it was left (back-forward cache): show it again, in the
  // language chosen meanwhile on the landing
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    try { const l = localStorage.getItem('mg-lang'); if (l) setTimeout(() => setLang(l)); } catch (x) { /* it keeps its own */ }
    [main, $('#reel')].forEach((el) => { el.style.transition = ''; el.style.opacity = ''; });
    busy = false;
  });

  /* A site that refuses to be framed (Aleau, p.external) is not shown inside the portfolio: pressed, it opens live in
     a new tab and the portfolio stays where it is. An address that names it (one typed by hand, the history) is no
     gesture that may open a tab: Work, with the reel on that project. */
  function openExternal(p, opts) {
    if (!opts.pop) {
      const w = window.open(p.site, '_blank');
      if (w) { w.opener = null; return; }
      location.assign(p.site);           // a blocked tab: the site in this one, Back returns here
      return;
    }
    if (!current || current.name !== 'work') { W.rest = W.target = W.eased = P.indexOf(p); W.first = false; }
    navigate('work', { pop: true });
  }

  let pendingPop = false, pendingNav = null;
  async function navigate(token, opts = {}) {
    const r = routeOf(token);
    if (r.name === 'project' && r.p.external) { openExternal(r.p, opts); return; }
    // an address typed by hand that names nothing is Work's
    if (opts.pop && location.hash.length > 1 && r.token !== location.hash.slice(1)) setHash(r.token, true);
    setMenu(false);
    // during a page change, the browser's back and forward are played once it ends (the address already moved), and
    // so is the last link pressed: a visitor who changes their mind mid-change is not ignored
    if (busy) {
      const tr = window.TR && window.TR.running;
      // back to the page we are leaving, before the next one is mounted (Back, Escape): the change goes back
      if (tr && tr.from && r.token === tr.from.token && tr.abort && tr.abort()) {
        if (!opts.pop) { if (tr.pushed) history.back(); else setHash(r.token, true); }
        return;
      }
      if (opts.pop) pendingPop = true;
      // the project bar's arrows add up: Next pressed twice during a change goes two projects on from where it lands
      else if (opts.dir && tr && tr.to && tr.to.name === 'project') pendingNav = { step: ((pendingNav && pendingNav.step) || 0) + opts.dir };
      else pendingNav = { token, opts };
      return;
    }
    if (r.name === 'project' && PHONE_PAGES.matches) { openAsPage(r); return; }
    // Topiary's two tabs (its site, its film) are one project: switch in place
    if (viewer && r.name === 'project' && r.p === viewer.p) {
      if (!opts.pop) setHash(r.token, opts.replace);
      current = r;
      viewer.setTab(r.tab, !opts.quiet);
      return;
    }
    if (current && r.token === current.token && r.name !== 'work') { window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); return; }
    if (current && r.name === 'work' && current.name === 'work') return;
    if (!opts.pop) setHash(r.token, opts.replace);
    if (REDUCE) {
      busy = true;
      main.style.transition = 'opacity .18s linear';
      main.style.opacity = 0;
      await sleep(180);
      mount(r, { from: current && current.name });
      main.style.opacity = 1;
      await sleep(180);
      main.style.transition = '';
      busy = false;
      afterChange();
      return;
    }
    // every page change is one of transitions.js; from one project to another, it follows the way we go
    // (the arrow pressed, else the shorter way round the reel)
    const from = current;
    // a film with its sound stops at the click, not under the change
    $$('video', main).forEach((v) => { if (!v.paused && !v.muted) v.pause(); });
    let dir = opts.dir || 0;
    if (!dir && from && from.name === 'project' && r.name === 'project') dir = shortestP(P.indexOf(r.p) - P.indexOf(from.p)) >= 0 ? 1 : -1;
    busy = true;
    try {
      await window.TR.go({ from, to: r, origin: opts.origin || null, dir, pushed: !opts.pop && !opts.replace, mount: () => mount(r, { from: from && from.name, via: 'tr' }) });
    } finally {
      busy = false;
      if (focusLater) { const f = focusLater; focusLater = null; if (f.isConnected) f.focus({ preventScroll: true }); }
      document.dispatchEvent(new CustomEvent('mg:reveal'));
      afterChange();
    }
  }
  function afterChange() {
    if (pendingLang) { const l = pendingLang; pendingLang = null; setLang(l); }
    const next = pendingNav;
    pendingNav = null;
    if (pendingPop) {
      pendingPop = false;
      if (routeOf(location.hash).token !== (current && current.token)) navigate(location.hash, { pop: true });
    } else if (next && next.step) {
      if (current && current.name === 'project') {
        let j = P.indexOf(current.p);
        for (let k = Math.abs(next.step); k > 0; k--) j = stepP(j, Math.sign(next.step));
        navigate(P[j].id, { dir: Math.sign(next.step) });
      }
    } else if (next && routeOf(next.token).token !== (current && current.token)) navigate(next.token, next.opts);
  }
  // Escape during the change into a project: back to Work (called off if the project is not mounted yet)
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !busy || e.defaultPrevented) return;
    const tr = window.TR && window.TR.running;
    if (tr && tr.to && tr.to.name === 'project') navigate('work');
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-skip')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const token = a.getAttribute('href').slice(1);
    if (!isRoute(token)) return;
    e.preventDefault();
    if (a.dataset.open !== undefined && current && current.name === 'work') return workOpen(P.findIndex((p) => p.id === token), a);
    if (a.classList.contains('brand') && current && current.name === 'work') return replayIntro();
    press(a);
  });
  // a link pressed (or pressed through the sheet that covers the page, voile.js); the project bar's arrows set the way
  // the next project comes in
  function press(a) {
    const dir = a.classList.contains('pv-arrow') ? (a.classList.contains('pv-arrow--prev') ? -1 : 1) : 0;
    navigate(a.getAttribute('href').slice(1), { origin: a, dir });
  }
  addEventListener('popstate', () => navigate(location.hash, { pop: true }));
  $('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });

  /* ---------- The reel (shared across visits) ---------- */
  let reel = null, reelFailed = false;
  function getReel() {
    if (reel || reelFailed) return reel;
    try { reel = new window.Reel($('#reel'), P.flatMap((p) => p.frames)); reel.pick = coverFor; }
    catch (e) { reelFailed = true; console.warn('Reel unavailable:', e.message); }
    if (reel) { const t = readTheme(); themeNow = t; reel.setTheme(t); }
    return reel;
  }
  let themeNow = null;
  const W = { rest: 0, eased: 0, vel: 0, target: 0, first: true };   // reel state, kept between visits
  let entranceInit = null;                 // the reel's entrance as the opening wants it (__APP.setEntrance)
  const HELD = { reel: false, e: null };   // a page change draws the reel itself (e: its position, for the texts)
  const wrapP = (i) => ((i % NP) + NP) % NP;
  const shortestP = (v) => { const m = ((v % NP) + NP) % NP; return m >= NP / 2 ? m - NP : m; };
  // the project view's previous and next: the projects shown inside the portfolio (a site in a new tab is skipped)
  const stepP = (i, d) => { let j = i; do j = wrapP(j + d); while (P[j].external && j !== i); return j; };
  const hostOf = (p) => new URL(p.site).host.replace(/^www\./, '');
  let workOpen = () => {};
  let lastTap = null;                      // where the last press on the reel was (a project opens from there)

  /* The reel's place on screen for the current window (the work page and the page changes share it). */
  // The top of the texts under the reel on the phone: the tallest project's name (whatever its wrap) and the counter.
  // Read on the work page; kept for the changes of page that draw the reel once it is gone (transitions.js).
  let textAt = { vw: 0, vh: 0, y: 0 }, sayAt = 126;   // sayAt: where the statement above the reel ends (two lines, or three in French on 320 px)
  function textTop(vw, vh) {
    const list = $('#wList'), num = $('.w-count'), st = $('.w-say');
    if (st && st.offsetHeight) sayAt = Math.round(st.offsetTop + st.offsetHeight) + 2;
    if (list && main.contains(list)) {
      const below = (el) => parseFloat(getComputedStyle(el).bottom) || 0;
      let y = vh - below(list) - Math.max(0, ...$$('.w-item', list).map((el) => el.offsetHeight));
      if (num && num.offsetHeight) y = Math.min(y, vh - below(num) - num.offsetHeight);
      textAt = { vw, vh, y };
    }
    return textAt.vw === vw && textAt.vh === vh ? textAt.y : 0;
  }
  function reelGeom() {
    const vw = html.clientWidth, vh = innerHeight;
    // a small phone on its side (from 540 px wide, under 520 px high) takes the tablet's layout, list on the right: in
    // the phone's, the reel would run over the project's name (portfolio.css, the same bounds)
    const side = vw <= 760 && vw >= 540 && vh < 520;
    const mode = vw <= 760 && !side ? 'phone' : vw <= 1100 ? 'mid' : 'wide';
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let cx, cy, Rr, fade, STEP, SP;
    // the radius sets the size of the frame in the gate (about R high, 4R/3 wide)
    if (mode === 'phone') {
      cx = vw / 2; cy = vh * 0.395;
      Rr = clamp(Math.min(vw * 0.54, vh * 0.3), 120, 260);   // the strip runs off both sides of the screen
      fade = [vh * 0.05 + 90, vh * 0.12 + 102, vh * 0.59, vh * 0.69];   // under the statement
      STEP = clamp(vh * 0.2, 130, 190);
      SP = 1;
      // a very low narrow window (a page zoomed to 400 %): a smaller coil between the header and the project's name,
      // which rises to 128 px from the bottom there (portfolio.css, the same bounds)
      if (vh < 460) { const a = 52, b = vh - 128; cy = (a + b) / 2; Rr = clamp((b - a) * 0.85, 56, Rr); fade = [a - 6, a + 6, b - 6, b + 6]; }
      else {
        // a short phone (320 × 568): the whole coil draws up and in, its strip gone 12 px above the tallest name
        const t = textTop(vw, vh) - 12;
        // and it stays under the statement, wherever its lines end
        if (t > 0 && fade[3] > t) { const k = Math.max(t / fade[3], 0.6), a = sayAt; cy = (a + t) / 2; Rr = Math.min(Rr * k, (t - a) * 0.66); fade = [a, a + (t - a) * 0.17, t - (t - a) * 0.2, t]; }
      }
    } else if (mode === 'mid') {
      const listW = 300 + 48;
      cx = (vw - listW) / 2 + 12; cy = vh / 2;
      Rr = clamp(Math.min(cx - 40, vh * 0.36), 140, 340);
      // the strip is gone before the counter (bottom left, about 140 px high), the frame in the gate stays whole
      let f3 = Math.min(vh * 0.95, vh - 140), f2 = Math.max(Math.min(vh * 0.78, f3 - vh * 0.15), cy + Rr * 0.62);
      f3 = Math.max(f3, f2 + 40);
      fade = [vh * 0.09, vh * 0.25, f2, f3];
      STEP = clamp(vh * 0.24, 160, 260);
      SP = clamp(vh * 0.29, 140, 236);   // the neighbours stand clear of the description and its link, and of the button
    } else {
      cx = vw / 2; cy = vh / 2;
      // a large screen (portfolio.css, 2200 px): the texts are larger and their columns wider, the reel may be too
      const big = vw >= 2200 && vh >= 1100;
      Rr = clamp(Math.min(cx - (big ? 400 : 300), vw - (big ? 540 : 380) - cx, vh * 0.43) - 14, 180, big ? 640 : 480);
      fade = [vh * 0.09, vh * 0.25, vh * 0.79, vh * 0.94];
      STEP = clamp(vh * 0.24, 170, big ? 320 : 270);
      SP = clamp(vh * 0.26, 140, big ? 300 : 250);   // the neighbours stand clear of the description and its link
    }
    // a low window (a phone on its side): one title at a time, like the phone's, or its neighbours meet the header and the button
    const solo = mode !== 'phone' && vh < 520;
    if (solo) { cy = vh * 0.5 + 8; Rr = clamp(Math.min(Rr, vh * 0.33), 110, 340); fade = [vh * 0.16, vh * 0.3, vh * 0.72, vh * 0.86]; }
    return { vw, vh, mode, dpr, cx, cy, R: Rr, fade, STEP, SP, solo };
  }

  // what the project is, and whether its brand exists: said on the reel, before the project is opened
  const catOf = (p) => (p.nature ? `${p.kind}, ${p.nature}` : p.kind);
  function renderWork(opts) {
    main.innerHTML = `
      <section class="work" aria-labelledby="workTitle">
        <h1 class="sr" id="workTitle">${say('Selected work')}</h1>
        <div class="work__spacer" id="spacer"></div>
        <div class="stage" id="stage">
          <p class="w-say">${esc(SITE.short)} <span>${esc(SITE.availability)}</span></p>
          <dl class="w-meta" id="wMeta" aria-hidden="true">
            ${[['Role', (p) => esc(p.role)],
               ['Scope', (p) => p.scope.map((s) => `<span>${esc(s)}</span>`).join('')],
               ['Made with', (p) => p.tools.map((s) => `<span>${esc(s)}</span>`).join('')]].map(([k, v]) => `
              <div class="w-meta__row"><dt>${say(k)}</dt><dd>${P.map((p) => `<span class="w-val">${v(p)}</span>`).join('')}</dd></div>`).join('')}
          </dl>
          <ol class="w-list" id="wList">
            ${P.map((p, i) => `
              <li class="w-item" data-i="${i}">
                <a href="#${p.id}" data-open aria-describedby="wd${i}">
                  <span class="w-cat">${esc(catOf(p))}</span>
                  <span class="w-title">${esc(p.name)}</span>
                  <span class="w-more"><span class="w-desc">${esc(p.short)}</span><span class="w-go" aria-hidden="true"><span>${p.external ? say('Visit {0}', esc(hostOf(p))) : say('View the project')}</span>${ico(p.external ? 'arrow' : 'fwd')}</span></span>
                </a>
                <span class="sr" id="wd${i}">${say('Role: {0}. Year: {1}. Scope: {2}. Tools: {3}.', esc(p.role), esc(p.year), p.scope.map(esc).join(', '), p.tools.map(esc).join(', '))}${p.external ? say(' Opens {0} in a new tab.', esc(hostOf(p))) : ''}</span>
              </li>`).join('')}
          </ol>
          <div class="w-count">
            <span class="w-count__num" id="wNum" aria-hidden="true"><span>01</span><span>02</span></span>
            <span class="w-count__tot" aria-hidden="true">/ ${pad2(NP)}</span>
            <button class="w-pause" type="button" id="wPause" hidden></button>
          </div>
          <p class="w-hint" id="wHint" style="opacity:${W.first ? 1 : 0}"><i aria-hidden="true"></i>${say(matchMedia('(pointer: coarse)').matches && !FINE.matches ? 'Swipe to turn the reel' : 'Scroll to turn the reel')}</p>
          <div class="w-cta">
            <a class="btn btn--line w-open" id="wOpen" href="#${P[0].id}" data-open><span id="wOpenLab">${say('View {0}', esc(P[0].name))}</span></a>
            <a class="btn btn--accent" href="#contact">${say('Get in touch')} ${ico('arrow')}</a>
          </div>
        </div>
      </section>`;

    const R = getReel();
    const spacer = $('#spacer'), meta = $('#wMeta'), numEl = $('#wNum'), hint = $('#wHint'), openBtn = $('#wOpen');
    const items = $$('.w-item');
    const canvas = $('#reel');
    // Without WebGL there is no reel: the project's cover stands still where the reel's gate would be, turns over
    // with the titles, and opens the project when pressed; the View button shows at every size (portfolio.css)
    html.classList.toggle('no-reel', !R);
    const flat = R ? null : Object.assign(document.createElement('div'), { className: 'w-flat' });
    if (flat) {
      flat.setAttribute('aria-hidden', 'true');
      flat.innerHTML = '<img alt="" decoding="async" draggable="false">';
      // a copy that does not come: the cover itself
      flat.firstChild.addEventListener('error', () => { const o = P[+flat.dataset.i] && P[+flat.dataset.i].frames[0]; if (o && !flat.firstChild.src.endsWith(o)) flat.firstChild.src = o; });
      $('#stage').appendChild(flat);
      flat.addEventListener('click', () => { if (!frozen && !busy) open(wrapP(Math.round(W.target))); });
    }
    const tag = $('#cursorTag');
    let vw = 0, vh = 0, STEP = 200, MID = 0, LOOP = 0, SP = 170, mode = 'wide', solo = false;
    let raf = 0, snapT = 0, liveT = 0, last = performance.now();
    let shown = -1, lastPos = NaN, lastState = '';
    let entrance = null;
    let frozen = false;
    let themeFrom = null, themeTo = null, themeT0 = 0;
    const cache = items.map(() => ({ y: NaN, o: NaN, f: NaN, g: NaN }));
    // the meta column: one stack of values per row (one value per project), under labels that never move
    const vals = $$('.w-meta__row', meta).map((row) => $$('.w-val', row).map((el) => ({ el, o: NaN, y: NaN })));
    const nums = $$('span', numEl), openLab = $('#wOpenLab');
    let numW = [], numK = NaN, numY = NaN, hintO = W.first ? 1 : 0, hint0 = NaN;

    // the counter's figures keep their own widths (a « 1 » set as wide as a « 0 » left holes in 11): what follows them
    // glides to each number's end as the counter rolls
    function measureNums() {
      const s = document.createElement('span');
      s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      numEl.appendChild(s);
      const ls = -parseFloat(getComputedStyle(numEl).letterSpacing) || 0;   // the last figure's own share, or its edge is cut
      numW = P.map((_, i) => { s.textContent = pad2(i + 1); return s.getBoundingClientRect().width + ls; });
      s.remove();
      numY = NaN;
      lastState = '';
    }
    document.fonts && document.fonts.ready.then(() => { if (numEl.isConnected) measureNums(); });
    function measure() {
      measureNums();
      const g = reelGeom();
      vw = g.vw; vh = g.vh; mode = g.mode; STEP = g.STEP; SP = g.SP; solo = g.solo;
      if (R) R.layout({ vw, vh, cx: g.cx, cy: g.cy, R: g.R, fade: g.fade, dpr: g.dpr });
      if (flat) {
        const fw = g.R * 4 / 3;
        Object.assign(flat.style, { left: (g.cx - fw / 2).toFixed(1) + 'px', top: (g.cy - g.R / 2).toFixed(1) + 'px', width: fw.toFixed(1) + 'px', height: g.R.toFixed(1) + 'px' });
      }
      LOOP = NP * STEP;
      MID = LOOP * 6;
      spacer.style.height = Math.round(LOOP * 12 + vh) + 'px';
    }

    // The page scrolls natively; the reel follows the scroll on a critically damped spring. When the page comes
    // to rest, the scroll is set on the nearest project at once and the spring carries the reel there, so every
    // move is one continuous curve, whatever the input.
    function jump(top) {
      if (Math.abs(window.scrollY - top) > 0.5) window.scrollTo({ top, behavior: 'instant' });
    }
    function settleScroll() {
      jump(MID + W.rest * STEP);
      W.target = (window.scrollY - MID) / STEP;
    }

    function onScroll() {
      if (frozen) return;
      const y = window.scrollY;
      W.target = (y - MID) / STEP;
      if (W.first && Math.abs(y - (MID + W.rest * STEP)) > 24) { W.first = false; hint.classList.add('is-gone'); }
      clearTimeout(snapT);
      snapT = setTimeout(snap, REDUCE ? 60 : 150);
    }
    // A mouse wheel moves in notches: each notch is one project, however fast they come, and the reel heads
    // for it from the first notch instead of following the page's partial scroll.
    let notches = 0, aim = null;
    function onWheel(e) {
      if (frozen || e.ctrlKey) return;
      // (at a browser zoom other than 100 % a notch is no longer a whole number of pixels, 90.9 at 110 %: the older
      // wheelDelta field still counts whole notches, 120 each, whatever the zoom)
      const dy = Math.abs(e.deltaY), ticks = Math.abs(e.wheelDeltaY || 0) / 120;
      const notch = e.deltaMode === 1 || (dy >= 50 && Number.isInteger(e.deltaY))
        || (dy >= 25 && !Number.isInteger(e.deltaY) && ticks >= 1 && Number.isInteger(ticks));
      if (notch && e.deltaY) { notches += Math.sign(e.deltaY); aim = W.rest + notches; }
      else { notches = 0; aim = null; }
    }
    function snap() {
      if (frozen || dragging) return;
      const y = window.scrollY;
      const d = (y - (MID + W.rest * STEP)) / STEP;
      const ad = Math.abs(d);
      if (notches) W.rest += notches;                   // mouse: one project per notch, from the last aim
      else if (ad >= 0.1) W.rest += Math.sign(d) * Math.max(1, Math.floor(ad + 0.6));   // trackpad, touch, drag
      notches = 0; aim = null;
      if (Math.abs(W.rest) >= NP * 2) {
        // far from the middle: jump back whole loops. The strip repeats every loop, so nothing moves.
        const n = Math.round(W.rest / NP) * NP;
        W.rest -= n; W.eased -= n; lastE -= n;
      }
      W.target = W.rest;
      jump(MID + W.rest * STEP);
      clearTimeout(liveT);
      liveT = setTimeout(() => {
        const p = P[wrapP(W.rest)];
        $('#live').textContent = say('{0}, {1}. Project {2} of {3}.', p.name, catOf(p), wrapP(W.rest) + 1, NP);
      }, 500);
    }
    function stepTo(i) {
      W.rest = i; W.target = i; aim = null;
      if (W.first) { W.first = false; hint.classList.add('is-gone'); }
      jump(MID + W.rest * STEP);
    }
    const goTo = (j) => stepTo(W.rest + shortestP(j - wrapP(W.rest)));

    /* Touch screens: the page itself does not scroll (scrolling it made the browser's address bar slide away, the
       window grow and the reel jump in the middle of the gesture). The finger turns the reel directly, one project
       per STEP of travel as the scroll did, and a flick carries on with its speed before the reel settles on a
       project. Pinch-zoom stays (CSS: touch-action: pinch-zoom on the page, none on the reel and its stage). */
    const TOUCH = matchMedia('(pointer: coarse)').matches && !FINE.matches;
    let swipe = null;
    function onTDown(e) {
      if (e.pointerType !== 'touch' || frozen || busy || swipe) return;
      swipe = { id: e.pointerId, x0: e.clientX, y0: e.clientY, e0: W.target, moved: false, samples: [[performance.now(), W.target]] };
    }
    function onTMove(e) {
      if (!swipe || e.pointerId !== swipe.id || frozen) return;
      const dx = e.clientX - swipe.x0, dy = e.clientY - swipe.y0;
      if (!swipe.moved && Math.hypot(dx, dy) < 10) return;
      swipe.moved = true;
      const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      W.target = swipe.e0 - d / STEP;
      aim = null; notches = 0; clearTimeout(snapT);
      if (W.first) { W.first = false; hint.classList.add('is-gone'); }
      const now = performance.now();
      swipe.samples.push([now, W.target]);
      while (swipe.samples.length > 2 && now - swipe.samples[0][0] > 90) swipe.samples.shift();
    }
    function onTUp(e) {
      if (!swipe || e.pointerId !== swipe.id) return;
      const s = swipe;
      swipe = null;
      if (!s.moved || frozen) return;                 // a tap: the reel's own handler opens or winds to the frame
      const [t0, a] = s.samples[0], [t1, b] = s.samples[s.samples.length - 1];
      const v = t1 > t0 && performance.now() - t1 < 120 ? (b - a) / ((t1 - t0) / 1000) : 0;   // projects per second
      const glide = clamp(v * 0.22, -3, 3);
      let rest = Math.round(W.target + glide) || 0;
      if (rest === W.rest && Math.abs(W.target - W.rest) > 0.12) rest = W.rest + Math.sign(W.target - W.rest);
      W.rest = rest;
      if (Math.abs(W.rest) >= NP * 2) { const n = Math.round(W.rest / NP) * NP; W.rest -= n; W.eased -= n; W.target -= n; lastE -= n; }
      W.target = W.rest;
      jump(MID + W.rest * STEP);
      clearTimeout(liveT);
      liveT = setTimeout(() => {
        const p = P[wrapP(W.rest)];
        $('#live').textContent = say('{0}, {1}. Project {2} of {3}.', p.name, catOf(p), wrapP(W.rest) + 1, NP);
      }, 500);
    }

    function onKey(e) {
      if (busy || frozen || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.defaultPrevented || menu.classList.contains('is-open')) return;   // the opening or the menu took the key
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      const k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); stepTo(W.rest + 1); }
      else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); stepTo(W.rest - 1); }
      // the first and the last project, the short way round (the page's own Home and End ran the whole strip)
      else if (k === 'Home' || k === 'End') { e.preventDefault(); goTo(k === 'Home' ? 0 : NP - 1); }
      else if (k === 'Enter' || k === ' ') {
        // away from any control (a link or a button keeps its own Enter and Space): Space turns the reel by one
        // project, as the arrows do (the page's own Space would run through four of them), Enter opens the one in the gate
        if (e.target.closest && e.target.closest('a, button, [role="tab"], summary')) return;
        e.preventDefault();
        if (k === ' ') stepTo(W.rest + (e.shiftKey ? -1 : 1));
        else open(wrapP(Math.round(W.target)));
      }
    }

    /* Every text of the page is a function of the reel's position as drawn this frame (e, in projects), on
       one clock and one curve, so nothing runs ahead of the strip or lags behind it. A project's texts fade on
       the reel's own smootherstep, over FADE of a step on each side of the gate: two projects never show their
       texts at once. While the strip runs fast (a flick through several projects), the details of the projects
       it passes stay out, as its frames blur (calm), and come back as it slows down on the last one. */
    const FADE = 0.45;
    const LAG = 0.03;          // meta rows: phase offset from one row to the next, so the column turns over in the direction of travel
    const HOLD = LAG * 1.5;    // texts stay whole this close to the gate, so every meta row is whole at rest (HOLD + FADE < 0.5)
    const DRIFT = 24;          // meta values: travel per step, in px, the way the list goes
    const ease5 = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
    const fadeAt = (d) => 1 - ease5(HOLD, HOLD + FADE, Math.abs(d));
    let labO = '';

    function updateList(e, calm, landed) {
      // the list: titles ride with the strip; size, weight and colour follow the distance to the gate on a bell
      for (let i = 0; i < NP; i++) {
        const dd = shortestP(i - e);
        const ad = Math.abs(dd);
        const f = (1 - ease5(0, 1, ad)).toFixed(3);
        const o = (mode === 'phone' || solo ? fadeAt(dd) : 1 - ease5(1.15, 1.75, ad)).toFixed(3);
        const g = (mode === 'phone' ? calm : fadeAt(dd) * calm).toFixed(3);   // category, rule, description
        const c = cache[i], it = items[i];
        const y = (mode === 'phone' ? dd * 56 : dd * SP).toFixed(2);
        if (c.y !== y) {
          it.style.transform = mode === 'phone' ? `translate3d(${y}px, 0, 0)` : `translate3d(0, calc(-50% + ${y}px), 0)`;
          c.y = y;
        }
        if (c.o !== o) {
          it.style.opacity = o;
          it.style.pointerEvents = +o < 0.2 ? 'none' : '';   // still focusable: focus winds it into view
          c.o = o;
        }
        if (c.f !== f) {
          it.style.setProperty('--f', f); c.f = f;
          // the weight goes by steps of ten (of 140, unseen): a variable font is built anew for every weight it
          // is asked, and a weight that changed every frame cost a layout of 20 to 40 ms on a slow machine
          const w = 460 + Math.round(+f * 14) * 10;
          if (c.w !== w) { it.style.setProperty('--w', w); c.w = w; }
        }
        if (c.g !== g) { it.style.setProperty('--g', g); c.g = g; }
      }
      // the meta column: values cross under fixed labels, on the same window as the list's details
      const rows = vals.length;
      for (let r = 0; r < rows; r++) {
        const lag = (r - (rows - 1) / 2) * LAG;
        for (let i = 0; i < NP; i++) {
          const x = shortestP(i - e) + lag, ax = Math.abs(x);
          const o = (fadeAt(x) * calm).toFixed(3);
          const v = vals[r][i];
          if (v.o !== o) { v.el.style.opacity = o; v.el.style.visibility = +o > 0 ? 'visible' : 'hidden'; v.o = o; }
          if (+o > 0) {
            const y = (Math.sign(x) * Math.max(0, ax - HOLD) * DRIFT).toFixed(2);
            if (v.y !== y) { v.el.style.transform = `translate3d(0, ${y}px, 0)`; v.y = y; }
          }
        }
      }
      // the counter: an odometer geared to the reel, project k leaving upward as k + 1 comes up from below
      // (the two spans take turns by parity: a number keeps its span from entering to leaving, so the one in
      // view never changes text or element)
      const k = Math.floor(e), fr = e - k;
      const na = nums[k & 1], nb = nums[(k + 1) & 1];
      if (k !== numK) {
        const ta = pad2(wrapP(k) + 1), tb = pad2(wrapP(k + 1) + 1);
        if (na.textContent !== ta) na.textContent = ta;
        if (nb.textContent !== tb) nb.textContent = tb;
        numK = k;
      }
      const ny = k + ':' + (fr * 100).toFixed(3);
      if (ny !== numY) {
        na.style.transform = `translate3d(0, ${(-fr * 100).toFixed(3)}%, 0)`;
        nb.style.transform = `translate3d(0, ${(100 - fr * 100).toFixed(3)}%, 0)`;
        const wa = numW[wrapP(k)], wb = numW[wrapP(k + 1)];
        numEl.style.width = (wa + (wb - wa) * fr).toFixed(1) + 'px';
        numY = ny;
      }
      // the phone's button names the project in the gate: its label turns over with the titles
      const idx = wrapP(Math.round(e));
      if (idx !== shown) {
        openBtn.setAttribute('href', '#' + P[idx].id);
        items.forEach((it, i) => it.classList.toggle('is-gate', i === idx));
        openLab.textContent = say(P[idx].external ? 'Visit {0}' : 'View {0}', P[idx].name);
        shown = idx;
      }
      const lo = fadeAt(e - Math.round(e)).toFixed(3);
      if (lo !== labO) { openLab.style.opacity = lo; labO = lo; if (flat) flat.style.opacity = lo; }
      if (flat && flat.dataset.i !== String(idx)) {
        flat.dataset.i = idx;
        const px = flat.offsetWidth * (window.devicePixelRatio || 1);
        flat.firstChild.src = coverFor(P[idx].frames[0], px);
        // its neighbours load now: the next cover is there when the titles turn over
        [1, -1].forEach((d) => { new Image().src = coverFor(P[wrapP(idx + d)].frames[0], px); });
      }
      // the hint comes in as the reel lands, and leaves with the first turn, for good
      if (hintO > 0) {
        if (landed >= 1 && Number.isNaN(hint0)) hint0 = W.eased;
        if (!Number.isNaN(hint0)) hintO = Math.min(hintO, 1 - ease5(0, 0.35, Math.abs(W.eased - hint0)));
      }
      hint.style.opacity = (hintO * landed).toFixed(3);
    }

    function tweenTheme(now) {
      if (!themeTo) return false;
      const t = clamp((now - themeT0) / 500, 0, 1), k = EASE_OUT(t);
      const mix = (a, b) => a.map((v, j) => v + (b[j] - v) * k);
      themeNow = { bg: mix(themeFrom.bg, themeTo.bg), ink: mix(themeFrom.ink, themeTo.ink), tile: mix(themeFrom.tile, themeTo.tile), dark: themeTo.dark };
      R.setTheme(themeNow);
      if (t >= 1) themeTo = null;
      return true;
    }
    function onThemeChange() {
      if (!R) return;
      themeFrom = themeNow || readTheme();
      themeTo = readTheme();
      themeT0 = performance.now();
    }

    /* The living cover. Once the reel has rested on a project for a moment, the film of its cover comes in over the
       still, on the strip itself: it starts on the still's own picture, so it seems to wake up. It goes back to the
       still as the strip turns away, and starts again from there next time. Nothing plays under reduced motion or
       data saving, nor while a page change or the opening draws the reel; the button beside the counter stops them all,
       with the Playground's videos (one switch, playPaused). True: a new picture is there to draw. */
    if (playPaused === null) playPaused = saveData();
    const pauseBtn = $('#wPause');
    pauseBtn.hidden = REDUCE || !R || !Object.keys(LIVE).length;
    const paintPause = () => { pauseBtn.innerHTML = ico(playPaused ? 'play' : 'pause'); pauseBtn.setAttribute('aria-label', say(playPaused ? 'Play the covers' : 'Pause the covers')); };
    paintPause();
    pauseBtn.addEventListener('click', () => {
      playPaused = !playPaused;
      paintPause();
      if (film) { if (playPaused) film.v.pause(); else film.v.play().catch(() => {}); }
    });
    let film = null, restT = 0;
    const REST = 420, WAKE = 0.5;            // ms at rest before the film is asked for, s for it to come in
    function dropFilm() {
      if (!film) return;
      film.v.pause(); film.v.removeAttribute('src'); film.v.load(); film.v.parentNode.remove();
      film = null;
      R.film(-1);
    }
    function liveCover(now, dt, e) {
      const i = wrapP(Math.round(e)), off = Math.abs(e - Math.round(e));
      if (film && (film.i !== i || off > 0.49)) dropFilm();
      const still = off < 0.002 && speed < 0.02 && !entrance && !HELD.reel && !frozen && !document.hidden;
      if (!still) restT = now;
      if (!film && still && now - restT > REST && LIVE[P[i].id] && !REDUCE && !playPaused) {
        const v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
        // in the page, out of sight and at its own size: Safari gives black pictures for a film that is not in the page
        const box = document.createElement('div'); box.className = 'reel-film'; box.setAttribute('aria-hidden', 'true'); box.append(v); document.body.append(box);
        const f = film = { i, v, k: 0, on: false };
        const pic = () => { if (film !== f) return; R.live.fresh = true; f.on = true; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(pic); };
        if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(pic);
        else v.addEventListener('timeupdate', () => { f.on = true; });
        v.addEventListener('error', () => { if (film === f) { film = null; box.remove(); R.film(-1); LIVE[P[i].id] = ''; } }, { once: true });
        v.src = LIVE[P[i].id];
        R.film(i, v);
        v.play().catch(() => { /* a phone saving power: the still stays */ });
      }
      // during a page change the strip keeps the picture it has: no film decodes while the next page comes in
      if (film) { const hold = frozen || HELD.reel || playPaused; if (hold !== film.v.paused && film.on) { if (hold) film.v.pause(); else film.v.play().catch(() => {}); } }
      if (!film || !film.on) return false;
      if (!film.v.requestVideoFrameCallback) R.live.fresh = true;
      film.k = Math.min(1, film.k + dt / WAKE);
      const k = ease5(0, 1, film.k) * (1 - ease5(0.06, 0.46, off));
      const moved = Math.abs(k - R.live.k) > 1e-4;
      R.live.k = k;
      return moved || R.live.fresh;
    }

    let lastE = NaN, speed = 0, lastBlur = 0;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!frozen) {
        const goal = aim !== null ? aim : W.target;
        if (REDUCE || !dt) { if (REDUCE) { W.eased = goal; W.vel = 0; } }
        else {
          // exact step of a critically damped spring: no overshoot, and the speed never jumps
          const x = W.eased - goal, ex = Math.exp(-OMEGA * dt), m = (W.vel + OMEGA * x) * dt;
          W.eased = goal + (x + m) * ex;
          W.vel = (W.vel - OMEGA * m) * ex;
          if (Math.abs(W.eased - goal) < 2e-5 && Math.abs(W.vel) < 2e-3) { W.eased = goal; W.vel = 0; }
        }
      }
      let e = HELD.e !== null ? HELD.e : W.eased;
      if (entrance) {
        const t = clamp((now - entrance.t0) / entrance.dur, 0, 1);
        e -= entrance.from * (1 - EASE_OUT(t));
        if (R) R.morph.others = Math.max(entrance.o0 || 0, now < entrance.t0 ? 0 : smooth(0, 0.3, t));
        if (t >= 1) { entrance = null; if (R) R.morph.others = 1; }
      }
      // speed of the strip as drawn (spring, entrance, drag alike), lightly smoothed: it drives the motion blur
      // and a slight pull-back of the camera, which settle with the reel
      const v = dt && Number.isFinite(lastE) ? Math.abs(e - lastE) / dt : 0;
      lastE = e;
      speed += (v - speed) * (1 - Math.exp(-dt * 28));
      if (speed < 0.02) speed = 0;
      if (R && !HELD.reel) {
        R.blur = REDUCE ? 0 : Math.min(0.2, speed * F * SHUTTER);
        R.zoom = REDUCE ? 1 : 1 - 0.035 * smooth(0.6, 9, speed);
      }
      const pos = e * F + GATE;
      const th = R && tweenTheme(now);
      const blurMoved = R && Math.abs(R.blur - lastBlur) > 1e-4;
      const alive = R && liveCover(now, dt, e);
      if (R && !HELD.reel && (pos !== lastPos || R.dirty || th || entrance || blurMoved || alive)) { R.render(pos); lastBlur = R.blur; }
      lastPos = pos;
      // the texts read the same frame: position, speed (details hold back while the strip blurs), landing
      const calm = REDUCE ? 1 : 1 - ease5(3.5, 6, speed);
      const landed = entrance ? ease5(0.5, 1, clamp((now - entrance.t0) / entrance.dur, 0, 1)) : 1;
      const st = e.toFixed(4) + mode + calm.toFixed(3) + landed.toFixed(3);
      if (st !== lastState) { updateList(e, calm, landed); lastState = st; if (pointer) hover(); }
      raf = requestAnimationFrame(frame);
    }

    /* Pointer: hover names the frame, click opens or winds, a mouse drag turns the reel. */
    let dragging = false, down = null, moved = 0;
    const curPos = () => W.eased * F + GATE;
    function projectAt(x, y) {
      if (!R) return -1;
      const fr = R.hit(x, y, curPos());
      if (fr === null) return -1;
      return Math.floor((((fr % NF) + NF) % NF) / F);
    }
    function onMove(e) {
      if (frozen) return;
      if (down) {
        const dx = e.clientX - down.x, dy = e.clientY - down.y;
        moved = Math.max(moved, Math.hypot(e.clientX - down.x0, e.clientY - down.y0));
        if (moved > 6) {
          dragging = true;
          const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          window.scrollBy(0, -d * (STEP / 220));
          down.x = e.clientX; down.y = e.clientY;
        }
      }
      if (!FINE.matches) return;
      pointer = { x: e.clientX, y: e.clientY };
      hover();
    }
    // The label under the pointer is worked out again whenever the reel moves under a still pointer.
    let pointer = null;
    function hover() {
      if (!pointer || frozen) return;
      const j = dragging ? -1 : projectAt(pointer.x, pointer.y);
      canvas.classList.toggle('is-hover', j >= 0);
      if (j >= 0) {
        const txt = j === wrapP(Math.round(W.target)) ? (P[j].external ? say('Visit {0}', hostOf(P[j])) : say('View {0}', P[j].name)) : say('Go to {0}', P[j].name);
        if (tag.textContent !== txt) tag.textContent = txt;
        tag.classList.add('is-on');
        tag.style.transform = `translate3d(${pointer.x + 18}px, ${pointer.y + 20}px, 0)`;
      } else tag.classList.remove('is-on');
    }
    let touch = null;
    function onDown(e) {
      if (frozen) return;
      if (e.pointerType === 'touch') { touch = { x: e.clientX, y: e.clientY, t: performance.now() }; return; }
      if (e.button !== 0) return;
      aim = null; notches = 0;
      down = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
      moved = 0;
      canvas.setPointerCapture(e.pointerId);
    }
    function onUp(e) {
      lastTap = { x: e.clientX, y: e.clientY };
      if (e.pointerType === 'touch') {
        // a tap on a frame (a swipe scrolls the page and cancels the pointer instead)
        const t = touch; touch = null;
        if (!t || frozen || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10 || performance.now() - t.t > 450) return;
        const j = projectAt(e.clientX, e.clientY);
        if (j < 0) return;
        if (j === wrapP(Math.round(W.eased))) open(j); else goTo(j);
        return;
      }
      if (!down) return;
      const wasDrag = dragging;
      down = null; dragging = false;
      if (wasDrag) { snap(); return; }
      const j = projectAt(e.clientX, e.clientY);
      if (j < 0) return;
      if (j === wrapP(Math.round(W.eased)) && Math.abs(W.target - Math.round(W.target)) < 0.35) open(j);
      else goTo(j);
    }
    function onLeave() { pointer = null; tag.classList.remove('is-on'); canvas.classList.remove('is-hover'); }
    function onCancel() { touch = null; }

    items.forEach((it, i) => {
      const a = $('a', it);
      a.addEventListener('focus', () => { if (wrapP(W.rest) !== i) goTo(i); });
    });

    /* Opening a project: its cover comes off the reel as a sheet of satin, and is pulled away (voile.js);
       the reel holds still under it. */
    function open(j, from) {
      if (busy) return;
      clearTimeout(snapT); aim = null;
      tag.classList.remove('is-on');
      frozen = true;
      const origin = from || lastTap;
      lastTap = null;
      navigate(P[j].id, { origin }).finally(() => { frozen = false; });
    }
    workOpen = (j, from) => (j >= 0 ? (j === wrapP(Math.round(W.eased)) ? open(j, from) : goTo(j)) : null);

    measure();
    settleScroll();
    if (W.first && opts.via !== 'tr') W.eased = W.target;
    const doEntrance = !REDUCE && R && (opts.entrance || (W.first && !opts.via));
    if (opts.via === 'tr' || opts.via === 'pop') W.eased = W.target;
    const init = entranceInit;               // the opening's waiting state (__APP.setEntrance), for this mount only
    entranceInit = null;
    if (doEntrance) {
      entrance = Object.assign({ t0: performance.now() + 9e9, dur: 2100, from: 1.6, o0: 0 }, init || {});
      if (R) R.morph.others = 0;
      // the opening's promise may resolve with the entrance it hands over to: { from, dur, o0 }
      const go = (o) => { if (entrance) { if (o && typeof o === 'object') Object.assign(entrance, o); entrance.t0 = performance.now(); } };
      if (opts.entrance) opts.entrance.then(go); else go();
    }
    updateList(W.eased, 1, entrance ? 0 : 1);
    if (R) R.render(W.eased * F + 1);

    const onResize = () => { measure(); window.scrollTo(0, MID + W.rest * STEP); W.target = W.rest; lastState = ''; };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('wheel', onWheel, { passive: true });
    addEventListener('resize', onResize);
    addEventListener('keydown', onKey);
    document.addEventListener('mg:theme', onThemeChange);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointercancel', onCancel);
    if (TOUCH) {
      html.classList.add('work-touch');
      addEventListener('pointerdown', onTDown, true);
      addEventListener('pointermove', onTMove, true);
      addEventListener('pointerup', onTUp, true);
      addEventListener('pointercancel', onTUp, true);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(snapT); clearTimeout(liveT);
      removeEventListener('scroll', onScroll);
      removeEventListener('wheel', onWheel);
      removeEventListener('resize', onResize);
      removeEventListener('keydown', onKey);
      document.removeEventListener('mg:theme', onThemeChange);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onCancel);
      if (TOUCH) {
        html.classList.remove('work-touch');
        removeEventListener('pointerdown', onTDown, true);
        removeEventListener('pointermove', onTMove, true);
        removeEventListener('pointerup', onTUp, true);
        removeEventListener('pointercancel', onTUp, true);
        swipe = null;
      }
      tag.classList.remove('is-on');
      canvas.classList.remove('is-hover');
      W.eased = W.target = W.rest; W.vel = 0;
      if (R) { dropFilm(); R.blur = 0; R.zoom = 1; }
    };
  }

  /* ---------- Project view: the live page itself, from its top, under a thin bar ----------
     A site that refuses to be framed (Aleau, p.external) has no view: it opens in a new tab (openExternal). */
  function renderViewer(p, opts) {
    const i = P.indexOf(p), prev = P[stepP(i, -1)], next = P[stepP(i, 1)];
    let tab = p.film && opts.tab === 'film' ? 'film' : 'site';
    const arriving = opts.via === 'morph';
    main.innerHTML = `
      <section class="pv${arriving ? ' is-arriving' : ''}" data-id="${p.id}" aria-labelledby="pvTitle">
        <header class="pv-bar">
          <a class="pv-back" href="#work" data-nav="work">${ico('back')}<span data-t="All work">${say('All work')}</span></a>
          <div class="pv-id">
            <h1 class="pv-name" id="pvTitle">${esc(p.name)}</h1>
            <p class="pv-tag">${esc(p.tag)}</p>
          </div>
          <div class="pv-end">
            ${I18N.html()}
            ${p.film ? `
            <div class="pv-tabs" role="tablist" aria-label="${esc(p.name)}">
              <button type="button" role="tab" id="pvTabSite" aria-controls="pvSite" data-t="Website">${say('Website')}</button>
              <button type="button" role="tab" id="pvTabFilm" aria-controls="pvFilm">${esc(p.film.tab)}</button>
            </div>` : ''}
            <span class="pv-count" aria-hidden="true">${pad2(i + 1)}<span> / ${pad2(NP)}</span></span>
            <a class="pv-arrow pv-arrow--prev" href="#${prev.id}" aria-label="${say('Previous project: {0}', esc(prev.name))}">${ico('prev')}</a>
            <a class="pv-arrow" href="#${next.id}" aria-label="${say('Next project: {0}', esc(next.name))}">${ico('next')}</a>
          </div>
        </header>
        <div class="pv-stage">
          <div class="pv-panel pv-site" id="pvSite"${p.film ? ' role="tabpanel" aria-labelledby="pvTabSite"' : ''}>
            <iframe class="pv-frame" title="${say('{0}, the live page', esc(p.name))}" allow="autoplay; fullscreen"></iframe>
          </div>
          ${p.film ? `
          <div class="pv-panel pv-film is-off" id="pvFilm" role="tabpanel" aria-labelledby="pvTabFilm" inert>
            <video src="${esc(p.film.src)}" poster="${esc(p.film.poster)}" controls playsinline preload="metadata" aria-label="${esc(p.film.title)}"></video>
          </div>` : ''}
        </div>
      </section>`;
    const root = $('.pv');
    const frame = $('.pv-frame', root);
    const film = $('.pv-film video', root);
    // Escape closes the project from inside the landing too (same origin), unless the landing used it: a menu or a
    // dialog of its own was open, it took the key, or the focus is in one of its fields
    frame.addEventListener('load', () => {
      let w = null;
      try { w = frame.contentWindow; if (!w || !w.document) return; } catch (e) { return; }
      // a link of the landing to another site opens in a new tab: most sites refuse to be framed (groupealeau.fr,
      // from Topiary's cards, would leave an error in the frame)
      w.document.addEventListener('click', (e) => {
        const a = e.target.closest && e.target.closest('a[href]');
        if (a && /^https?:$/.test(a.protocol) && a.origin !== w.location.origin && !a.target) { a.target = '_blank'; a.rel = 'noopener'; }
      }, true);
      let had = false;
      w.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') had = !!w.document.querySelector('[aria-expanded="true"], [aria-modal="true"], dialog[open]');
      }, true);
      w.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || e.defaultPrevented || had) return;
        if (e.target && e.target.closest && e.target.closest('input, textarea, select, video, [contenteditable]')) return;
        onKey({ key: 'Escape', target: frame });
      });
    });
    // the reel will show this project when we go back to it
    W.rest += shortestP(i - wrapP(W.rest));
    W.eased = W.target = W.rest;

    let loaded = false, waiting = arriving, go = () => {}, watchT = 0;
    const ready = new Promise((res) => {
      go = res;
      const done = () => { loaded = true; root.classList.add('is-loaded'); res(); };
      frame.addEventListener('load', done, { once: true });
    });
    // the landing shows as soon as its document is parsed (it paints once its styles are in), not once its last film
    // or image has arrived: on a phone network that took seconds, and the page stood white after the curtain left
    const watch = () => {
      let d = null;
      try { d = frame.contentDocument; } catch (e) { root.classList.add('is-loaded'); return; }
      if (d && d.URL !== 'about:blank' && d.body && d.body.firstElementChild) { root.classList.add('is-loaded'); return; }
      if (!loaded) watchT = setTimeout(watch, 80);
    };
    // when the reel's frame is flying in, the page waits for it to land (start), then loads behind it
    const loadSite = () => {
      if (waiting || frame.getAttribute('src')) return;
      frame.setAttribute('src', p.site);
      watchT = setTimeout(watch, 80);
      setTimeout(go, 4500);                      // a slow page never holds the transition longer than this
    };

    function setTab(t, user) {
      tab = p.film && t === 'film' ? 'film' : 'site';
      if (!p.film) { loadSite(); return; }
      $('#pvTabSite').setAttribute('aria-selected', String(tab === 'site'));
      $('#pvTabFilm').setAttribute('aria-selected', String(tab === 'film'));
      $('#pvTabSite').tabIndex = tab === 'site' ? 0 : -1;
      $('#pvTabFilm').tabIndex = tab === 'film' ? 0 : -1;
      // panels stay laid out at full size; the one not shown is hidden from sight, focus and screen readers
      [['#pvSite', 'site'], ['#pvFilm', 'film']].forEach(([s, k]) => { const el = $(s); el.classList.toggle('is-off', tab !== k); el.inert = tab !== k; });
      if (tab === 'site') { loadSite(); film.pause(); }
      else if (user !== false) {
        // a click on the tab is a gesture: the film can start with its sound
        film.muted = false;
        film.play().catch(() => {});
      }
    }
    setTab(tab, false);
    if (p.film) {
      const tabs = $('.pv-tabs', root);
      tabs.addEventListener('click', (e) => {
        const b = e.target.closest('[role="tab"]');
        if (!b) return;
        navigate(b.id === 'pvTabFilm' ? 'methode' : p.id, { replace: true });
      });
      tabs.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const t = tab === 'site' ? 'film' : 'site';
        // the arrows move between the tabs: the film is shown, not started (its sound would surprise)
        navigate(t === 'film' ? 'methode' : p.id, { replace: true, quiet: true });
        $(t === 'film' ? '#pvTabFilm' : '#pvTabSite').focus();
      });
    }
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy && !lb && !e.target.closest('video')) navigate('work');
    };
    addEventListener('keydown', onKey);
    viewer = {
      p,
      start: () => { waiting = false; if (tab === 'site') loadSite(); else go(); return ready; },
      setTab: (t, user = true) => setTab(t, user),
      arrived: () => root.classList.remove('is-arriving'),
    };
    if (!arriving) root.classList.remove('is-arriving');
    // the other language: the bar's words change in place, and the landing in the frame turns to its twin by itself,
    // where the reader was (lang.js); a landing not there yet is asked for in the new language
    relabel = () => {
      $('.pv-tag', root).textContent = p.tag;
      const [a, b] = $$('.pv-arrow', root);
      a.setAttribute('aria-label', say('Previous project: {0}', prev.name));
      b.setAttribute('aria-label', say('Next project: {0}', next.name));
      frame.title = say('{0}, the live page', p.name);
      if (p.film) { $('#pvTabFilm').textContent = p.film.tab; film.setAttribute('aria-label', p.film.title); }
      if (!p.sites || !frame.getAttribute('src')) return;
      let w = null, there = false;
      try { w = frame.contentWindow; there = !!(w.__LANG && w.document.querySelector(`a[data-lang="${I18N.lang}"]`)); } catch (e) { w = null; }
      if (there) w.postMessage({ type: 'portfolio:lang', lang: I18N.lang }, location.origin);
      else if (w) w.location.replace(new URL(p.site, location.href).href);
    };
    return () => {
      removeEventListener('keydown', onKey);
      clearTimeout(watchT);
      if (film) film.pause();
      if (!loaded && frame) frame.removeAttribute('src');
    };
  }

  /* ---------- The end of a page that scrolls: one line, and the way to Contact (the path always goes on) ---------- */
  const ASK = 'Tell me about your project or the role you’re filling. I’ll ask a few questions, then send you a plan.';
  const pageEnd = () => `
    <footer class="page-end">
      <p class="page-end__line" data-t="${ASK}">${say(ASK)}</p>
      <a class="page-end__go" href="#contact"><span data-t="Get in touch">${say('Get in touch')}</span>${ico('arrow')}</a>
    </footer>`;

  /* ---------- Playground ----------
     One mixed grid, no categories. Loops play while on screen; a piece that animates when a visitor reaches it
     (a footer, a hero's entrance) is a film that plays from its start each time it comes into view, then rests on
     its last image. A click zooms the piece, alone, to the middle of the screen. */
  let playPaused = null;             // one switch stops every video of the page (WCAG 2.2.2); paused from the start
                                     // when the visitor asks to save data (null: not decided yet)
  /* The wall is hung in rows, newest first from left to right: every row fills the page's width, so all the edges are
     flush, down to the last one. A row's height follows from what hangs in it: two pieces make a tall row, four a low
     one, and the rhythm below alternates them (a row's target is the sum of its pieces' proportions, width / height).
     The pieces are shared out once per width range; the style sheet picks the range (portfolio.css, .play-grid). */
  const WALL = { p: [1.7, 3.5, 1.7, 3.4], t: [3.4, 1.8, 3.5, 5.1], d: [3.45, 5.2, 3.5, 6.9, 5.2], x: [5.2, 6.9, 5.2, 8.6] };
  function wallRows(a, rhythm, min) {     // min: the fewest pieces in a row (on a wide screen, never one alone)
    const n = a.length, K = rhythm.length, best = Array.from({ length: n + 1 }, () => Array(K).fill(null));
    best[0][0] = { c: 0 };
    for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) {
      const b = best[i][k];
      if (!b) continue;
      for (let j = i, sum = 0; j < n; j++) {
        sum += a[j];
        if (j - i + 1 < min) continue;
        const off = (sum - rhythm[k]) / rhythm[k], c = b.c + off * off, kn = (k + 1) % K;
        if (!best[j + 1][kn] || best[j + 1][kn].c > c) best[j + 1][kn] = { c, from: i, k, sum };
        if (off > 0.8) break;
      }
    }
    let end = n, k = best[n].reduce((m, b, q) => (b && (m < 0 || b.c < best[n][m].c) ? q : m), -1);
    const out = [];
    while (end > 0) {
      const b = best[end][k];
      for (let i = b.from; i < end; i++) out[i] = { r: a[i] / b.sum, n: end - b.from - 1 };
      end = b.from; k = b.k;
    }
    return out;
  }
  const WALL_NOTE = 'Home pages, footers and films from my projects, plus some style experiments. New work shows up here first.';
  function renderPlayground() {
    const items = window.PLAY;
    if (playPaused === null) playPaused = saveData();
    const ratios = items.map((x) => x.w / x.h);
    const rows = Object.fromEntries(Object.entries(WALL).map(([k, rhythm]) => [k, wallRows(ratios, rhythm, k === 'd' || k === 'x' ? 2 : 1)]));
    const share = (i, k) => rows[k][i].r.toFixed(5);
    const sizes = (i) => `(max-width: 560px) calc((100vw - 32px) * ${share(i, 'p')}), (max-width: 1100px) calc((100vw - 48px) * ${share(i, 't')}), (max-width: 2199px) calc((100vw - 64px) * ${share(i, 'd')}), calc((100vw - 64px) * ${share(i, 'x')})`;
    const at = innerWidth <= 560 ? 'p' : innerWidth <= 1100 ? 't' : innerWidth < 2200 ? 'd' : 'x';
    // a video's poster: the small one, or the full one where the tile is wide
    const poster = (x, i) => (REDUCE && x.end ? small(i) && x.endS || x.end : rows[at][i].r * innerWidth * Math.min(2, devicePixelRatio || 1) > 800 && !saveData() ? x.src || x.small : x.small);
    // so does its film: a small tile plays the light cut, 720 px wide (the zoom goes on with the full one)
    const small = (i) => rows[at][i].r * innerWidth * Math.min(2, devicePixelRatio || 1) <= (at === 'p' ? 900 : 640) || saveData();
    main.innerHTML = `
      <section class="page play" aria-labelledby="playTitle">
        <header class="play-head"><div class="play-head__in">
          <h1 class="play-title rise" id="playTitle">${say('Playground')} <span aria-hidden="true">${pad2(items.length)}</span></h1>
          <div class="play-side rise" style="--k:1">
            <p class="play-note" data-t="${WALL_NOTE}">${say(WALL_NOTE)}</p>
            <button class="play-pause" type="button" id="playPause"></button>
          </div>
        </div></header>
        <div class="play-grid" id="playGrid">
          ${items.map((x, i) => `
            <figure style="--a:${ratios[i].toFixed(4)};${Object.keys(WALL).map((k) => `--r${k}:${share(i, k)};--n${k}:${rows[k][i].n}`).join(';')}">
              <button type="button" data-i="${i}" aria-label="${say('Enlarge: {0}', esc(x.title))}">
                ${x.video
                  ? `<video src="${esc(small(i) && x.videoS || x.video)}" data-poster="${esc(poster(x, i))}" muted${x.once ? '' : ' loop'} playsinline preload="none" data-auto${x.once ? ' data-once' : ''}${x.end ? ` data-end="${esc(small(i) && x.endS || x.end)}"` : ''} width="${x.w}" height="${x.h}" aria-hidden="true"></video>`
                  : `<img src="${esc(x.small)}"${x.sw ? ` srcset="${esc(x.small)} ${x.sw}w, ${x.mid ? `${esc(x.mid)} ${x.mw}w, ` : ''}${esc(x.src)} ${x.w}w" sizes="${sizes(i)}"` : ''} alt="${esc(x.alt || x.title)}" width="${x.w}" height="${x.h}" loading="lazy" decoding="async">`}
              </button>
            </figure>`).join('')}
        </div>
        ${pageEnd()}
      </section>`;
    const grid = $('#playGrid');
    grid.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) { name(null); openZoom(+b.dataset.i, b); } });
    // under a mouse, the piece says its name beside the pointer (the tag of the Work page)
    const tag = $('#cursorTag');
    let named = null, tagW = 0;
    const name = (b, e) => {
      if (b !== named) {
        named = b;
        if (b) { tag.textContent = items[+b.dataset.i].title; tagW = tag.offsetWidth; }
        tag.classList.toggle('is-on', !!b);
      }
      // it stays inside the window: past the middle it hangs on the pointer's other side
      if (b) tag.style.transform = `translate3d(${e.clientX + 18 + tagW > html.clientWidth - 12 ? e.clientX - 14 - tagW : e.clientX + 18}px, ${Math.min(e.clientY + 20, innerHeight - 48)}px, 0)`;
    };
    const point = (e) => { if (e.pointerType === 'mouse' && !lb && !main.classList.contains('tr-own')) name(e.target.closest('button[data-i]'), e); };
    const unname = () => name(null);
    grid.addEventListener('pointermove', point);
    grid.addEventListener('pointerleave', unname);
    addEventListener('scroll', unname, { passive: true });
    // the large image is fetched as the visitor settles on a piece, or presses it, so that the zoom opens on it
    let dwell = 0;
    const ahead = (e) => { const b = e.target.closest('button[data-i]'), x = b && items[+b.dataset.i]; if (!x || x.video || saveData()) return null; return () => { new Image().src = x.src; }; };
    const settle = (e) => { clearTimeout(dwell); const get = e.pointerType === 'touch' ? null : ahead(e); if (get) dwell = setTimeout(get, 400); };
    grid.addEventListener('pointerover', settle);
    grid.addEventListener('pointerleave', () => clearTimeout(dwell));
    grid.addEventListener('focusin', settle);
    grid.addEventListener('pointerdown', (e) => { const get = e.pointerType === 'touch' ? null : ahead(e); if (get) get(); });
    const vids = $$('video[data-auto]', grid);
    const ready = new Set();          // on screen enough to play
    const once = (v) => v.dataset.once !== undefined;
    // while a page change brings the wall in, no video starts (decoders starting mid-motion cost frames, and an
    // arrival film would begin before its piece has landed): they start when it ends (mg:reveal)
    const sync = (v) => {
      if (ready.has(v) && v._shown && !REDUCE && !playPaused && !v._held && !main.classList.contains('tr-own')) {
        if (once(v) && v.ended && !v._fresh) return;      // it has played: it rests on its last image until it leaves the screen
        if (!v.paused || queue.includes(v)) return;
        queue.push(v);
        if (!turn) next();
      } else { const q = queue.indexOf(v); if (q >= 0) queue.splice(q, 1); v.pause(); if (playPaused || saveData()) still(v); }
    };
    // a row that comes in starts its films one after the other: three decoders opening on the same frame cost up to 80 ms
    const queue = [];
    let turn = 0;
    const next = () => {
      const v = queue.shift();
      turn = v ? setTimeout(next, 120) : 0;
      if (!v || main.classList.contains('tr-own')) return;
      v.preload = 'auto';
      if (once(v) && v._fresh) { v._fresh = false; v.currentTime = 0; }
      v.play().catch(() => { still(v); });
    };
    // a piece that does not play (paused, or its playing refused: a phone saving power) shows its last frame when
    // it has one: an arriving piece starts from nothing, and its first frame was empty or black
    const still = (v) => {
      if (!v.dataset.end) return;
      if (v.readyState < 2) { v.dataset.poster = v.dataset.end; if (v._shown) v.poster = v.dataset.end; }
      else if (v._fresh && v.duration) v.currentTime = v.duration;
    };
    // a poster is asked as its tile comes within a screen of view (the attribute knows no loading="lazy": the 24 of
    // the wall left at once, and on a phone the first tile came after them); a video starts once its poster is there
    // (or 2.5 s later), so that the two do not share a slow line
    const showPoster = (v, high) => {
      if (v._asked) return;
      v._asked = true;
      const show = () => { if (v._shown || !v.isConnected) return; v._shown = true; if (v.dataset.poster) v.poster = v.dataset.poster; sync(v); };
      const im = new Image();
      if (high) im.fetchPriority = 'high';
      im.onload = im.onerror = show;
      im.src = v.dataset.poster;
      setTimeout(show, 2500);
    };
    const near = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { near.unobserve(en.target); showPoster(en.target); }
    }), { rootMargin: '100% 0px' });
    const vio = new IntersectionObserver((ents) => ents.forEach((en) => {
      const v = en.target;
      // an arriving piece waits until half of it is on screen; a loop starts as soon as it shows
      if (en.intersectionRatio >= (once(v) ? 0.5 : 0.15)) ready.add(v); else ready.delete(v);
      // fully gone: it plays from its start next time, and is already back on its first image when it returns
      if (!en.isIntersecting) { v._fresh = true; if (once(v) && v.currentTime && !playPaused) v.currentTime = 0; }
      sync(v);
    }), { threshold: [0, 0.15, 0.5] });
    vids.forEach((v) => { v._fresh = true; vio.observe(v); near.observe(v); });
    // the first screen's posters are asked now, in the page's order and ahead of the wall's images (a slow line
    // serves a few files at a time: the first tile came after six images below it)
    const vh = innerHeight;
    vids.forEach((v) => { const r = v.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) showPoster(v, true); });
    playSync = () => vids.forEach(sync);
    const pauseBtn = $('#playPause');
    const paintPause = () => {
      pauseBtn.innerHTML = playPaused ? `${ico('play')}<span>${say('Play the videos')}</span>` : `${ico('pause')}<span>${say('Pause the videos')}</span>`;
    };
    paintPause();
    // the other language: the wall stays as it is, its films go on, only its words change
    relabel = () => {
      $('.play-title', main).firstChild.data = say('Playground') + ' ';
      $$('button[data-i]', grid).forEach((b) => {
        const x = items[+b.dataset.i], im = $('img', b);
        b.setAttribute('aria-label', say('Enlarge: {0}', x.title));
        if (im) im.alt = x.alt || x.title;
      });
      unname();
      paintPause();
    };
    pauseBtn.hidden = REDUCE || !vids.length;
    pauseBtn.addEventListener('click', () => { playPaused = !playPaused; paintPause(); vids.forEach(sync); });
    const onReveal = () => vids.forEach(sync);
    document.addEventListener('mg:reveal', onReveal);
    return () => { clearTimeout(dwell); clearTimeout(turn); vio.disconnect(); near.disconnect(); playSync = () => {}; document.removeEventListener('mg:reveal', onReveal); removeEventListener('scroll', unname); unname(); };
  }
  let playSync = () => {};

  /* Zoom: the piece leaves its place in the grid and grows, alone, to the middle of the screen; it goes back the same way. */
  let lb = null, lbReturn = null;
  const saveData = () => !!(navigator.connection && navigator.connection.saveData);
  const ZOOM_IN = 'cubic-bezier(.22, 1, .36, 1)', ZOOM_OUT = 'cubic-bezier(.5, 0, .2, 1)';
  function zoomRect(w, h, below = 0) {
    // a phone on its side: the height is what it lacks, the width keeps the close button clear of the piece
    const vw = html.clientWidth, vh = innerHeight, low = vh < 560 && vw > vh;
    // (its buttons stand 18 px from the edge, or past a phone's notch: 44 px wide, and 18 px of air)
    const mx = vw < 760 && !low ? 16 : low ? parseFloat(getComputedStyle($('.zoom__bar', lb)).right) + 62 : 64, top = vw < 760 && !low ? 64 : low ? 16 : 56, bottom = (vw < 760 || low ? 16 : 40) + below;
    const s = Math.min((vw - 2 * mx) / w, (vh - top - bottom) / h);
    // the piece and its caption sit together in the middle of what the close button leaves
    return { x: (vw - w * s) / 2, y: top + (vh - top - bottom - h * s) / 2, w: w * s, h: h * s };
  }
  const flip = (from, to) => `translate(${from.left - to.x}px, ${from.top - to.y}px) scale(${from.width / to.w}, ${from.height / to.h})`;
  /* From one piece to the next without going back to the wall: the buttons, the arrow keys, a swipe. Under the veil the
     wall follows, so that closing lands on the piece in view. */
  function stepZoom(d) {
    if (!lb) return;
    const n = window.PLAY.length, i = ((lb._i + d) % n + n) % n, btn = $(`#playGrid button[data-i="${i}"]`);
    if (!btn) return;
    const old = $('.zoom__media:not(.zoom__out)', lb), on = document.activeElement && document.activeElement.dataset.step;
    $$('video', old).forEach((v) => v.pause());
    closeZoom(true, true);
    const r = btn.getBoundingClientRect();
    if (r.top < 80 || r.bottom > innerHeight - 24) btn.scrollIntoView({ block: 'center', behavior: 'instant' });
    openZoom(i, btn, d);
    if (on) $(`[data-step="${on}"]`, lb).focus({ preventScroll: true });
    if (REDUCE) return;
    old.classList.add('zoom__out');
    lb.insertBefore(old, $('.zoom__media', lb));
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * 40}px)` }], { duration: 150, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
  }
  function openZoom(i, btn, step = 0) {
    if (lb) return;
    if (lbShut) lbShut();               // the one still on its way back lands at once
    const x = window.PLAY[i];
    const tile = btn.querySelector('img, video');
    const from = tile.getBoundingClientRect();
    lbReturn = btn;
    lb = document.createElement('div');
    lb._i = i;
    lb.className = 'zoom';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', x.title);
    // what the piece is, under it: its title, a note, and the way to its project
    const proj = x.project && P.find((p) => p.id === x.project);
    lb.setAttribute('aria-describedby', 'zoomNote');
    lb.innerHTML = `<div class="zoom__scrim"></div><div class="zoom__media"></div>
      <div class="zoom__cap"><p class="zoom__title">${esc(x.title)}</p><p class="zoom__note" id="zoomNote">${esc(x.note || '')}</p>${proj ? `<a class="zoom__proj" href="#${proj.id}">${proj.external ? `${say('Visit {0}', esc(hostOf(proj)))}<span class="sr">${say(' (opens in a new tab)')}</span>` : say('View {0}', esc(proj.name))}</a>` : ''}</div>
      <div class="zoom__bar"><p class="zoom__count" aria-hidden="true">${pad2(i + 1)} / ${pad2(window.PLAY.length)}</p>
        ${x.video && x.loop !== false ? '<button class="zoom__btn zoom__play" type="button" data-play></button>' : ''}<button class="zoom__btn" type="button" data-step="-1" aria-label="${say('Previous piece')}">${ico('prev')}</button><button class="zoom__btn" type="button" data-step="1" aria-label="${say('Next piece')}">${ico('next')}</button>
        <button class="zoom__btn zoom__close" type="button" aria-label="${say('Close')}">${ico('close')}</button></div>`;
    const box = $('.zoom__media', lb), cap = $('.zoom__cap', lb);
    const film = x.video && x.loop === false;   // a film with its sound (also one that plays once in the grid)
    const hush = !film && (REDUCE || playPaused);    // nothing starts by itself: the piece opens at rest, with its button
    const playBtn = $('.zoom__play', lb);
    let media, rest;
    const el = lb, opened = new Promise((r) => { rest = r; });
    if (x.video) {
      media = document.createElement('video');
      media.playsInline = true;
      media.src = film ? x.full || x.video : hush && !saveData() ? x.video : tile.currentSrc || x.video;   // the grid plays a light, silent cut; opened, the film itself
      // it opens on the very image its tile shows, held under the film until its first frame (the poster blinked there)
      if (tile.readyState >= 2 && tile.videoWidth) {
        const shot = document.createElement('canvas');
        shot.className = 'zoom__shot';
        shot.width = tile.videoWidth; shot.height = tile.videoHeight;
        shot.getContext('2d').drawImage(tile, 0, 0);
        box.appendChild(shot);
      } else media.poster = hush && x.end ? x.end : tile.poster || x.small;
      if (film) media.controls = true;      // a silent piece has one button, in the bar: the browser's own controls darkened its last image
      if (!film) { media.muted = true; media.loop = !x.once; }
      media.setAttribute('aria-label', x.title);
      const over = x.once && (tile.ended || (tile.duration && tile.currentTime >= tile.duration - 0.1));
      try { media.currentTime = film || over ? 0 : tile.currentTime || 0; } catch (e) { /* set once metadata arrives */ }
      // a video that cannot load says so under it (the controls alone stood at 0:00)
      media.addEventListener('error', () => {
        const whole = new URL(x.video, document.baseURI).href;
        // the light cut alone is missing: the full one takes its place
        if (!film && media.src !== whole) { $$('.zoom__hd', box).forEach((v) => v.remove()); media.src = whole; if (!hush) media.play().catch(() => {}); return; }
        if ($('.zoom__err', cap)) return;
        if (playBtn) playBtn.hidden = true;
        cap.insertAdjacentHTML('beforeend', '<p class="zoom__err" role="status">' + say('This video didn’t load. Close it and try again later.') + '</p>');
      });
      tile.pause();
    } else {
      media = new Image();
      media.alt = x.alt || x.title;
      const shown = tile.complete && tile.naturalWidth ? tile.currentSrc : '';
      media.src = shown || x.small;                      // the file already on screen: the zoom starts at once
      if (shown !== new URL(x.src, document.baseURI).href) {
        const full = new Image();                        // the large one settles over it, decoded and the piece at rest
        full.className = 'zoom__full';
        full.alt = '';
        full.fetchPriority = 'high';
        full.src = x.src;
        Promise.all([full.decode(), opened]).then(() => {
          if (!media.isConnected || lb !== el) return;
          box.appendChild(full);
          if (!REDUCE) full.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'linear' });
        }).catch(() => {});
      }
    }
    box.appendChild(media);
    document.body.appendChild(lb);
    // the caption is measured first (its width is the screen's, up to a reading measure), the piece takes the room left
    const place = () => {
      const vw = html.clientWidth, low = innerHeight < 560 && vw > innerHeight, m = vw < 760 ? 16 : 64;
      cap.hidden = low;
      cap.style.width = Math.min(vw - 2 * m, 680) + 'px';
      const ch = low ? 0 : cap.offsetHeight + 18;
      const r = lb._rect = zoomRect(x.w, x.h, ch);
      box.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
      // under the piece, on its left edge; under a narrow one it runs past the right edge only
      const cw = cap.offsetWidth;
      cap.style.left = Math.round(clamp(r.x, m, Math.max(m, vw - m - cw))) + 'px';
      cap.style.top = Math.round(r.y + r.h + 18) + 'px';
      return r;
    };
    const to = place();
    if (playBtn) {
      // one button for a silent piece: pause it, play it, or see it again once it has ended
      const now = () => $('.zoom__hd.is-on', box) || media;
      const paint = () => { const v = now(), k = v.ended ? ['replay', 'Replay'] : v.paused ? ['play', 'Play'] : ['pause', 'Pause']; if (playBtn._k !== k[0]) { playBtn._k = k[0]; playBtn.innerHTML = ico(k[0]); playBtn.setAttribute('aria-label', say(k[1])); } };
      playBtn._go = () => { const v = now(); if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };
      playBtn._paint = paint;
      ['play', 'pause', 'ended', 'seeked'].forEach((n) => box.addEventListener(n, paint, true));      // (they do not bubble)
      playBtn._k = hush ? 'play' : 'pause'; playBtn.innerHTML = ico(playBtn._k); playBtn.setAttribute('aria-label', say(hush ? 'Play' : 'Pause'));
      const dense = to.w * (devicePixelRatio || 1), cut = tile.videoWidth || (x.videoS && media.src === new URL(x.videoS, document.baseURI).href ? 720 : x.w);
      const finer = x.hd && dense > x.w * 1.2 ? x.hd : dense > cut * 1.1 && media.src !== new URL(x.video, document.baseURI).href ? x.video : null;
      if (finer && !saveData() && !(hush && x.once)) sharpen(box, media, finer);
    }
    document.body.classList.add('is-locked');
    html.classList.add('is-zoomed');                      // the scrollbar's gutter takes the veil's tone (portfolio.css)
    tile.style.visibility = 'hidden';                     // the piece itself leaves the grid
    const dur = REDUCE ? 0 : 680;
    if (dur && step) {
      box.animate([{ opacity: 0, transform: `translateX(${step * 56}px)` }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120, easing: ZOOM_IN, fill: 'backwards' }).finished.then(rest, rest);
      cap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 200, easing: 'linear', fill: 'backwards' });
    } else if (dur) {
      // under the pointer the piece is a little larger than its tile, which crops it: it leaves with that crop
      const f = btn.getBoundingClientRect(), k = to.w / from.width;
      const crop = [f.top - from.top, from.right - f.right, from.bottom - f.bottom, f.left - from.left].map((v) => `${Math.max(0, v * k)}px`).join(' ');
      box.animate([{ transform: flip(from, to), clipPath: `inset(${crop})` }, { transform: 'none', clipPath: 'inset(0px)' }], { duration: dur, easing: ZOOM_IN }).finished.then(rest, rest);
      $('.zoom__scrim', lb).animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur * 0.75, easing: 'linear', fill: 'both' });
      $('.zoom__bar', lb).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: dur * 0.55, easing: 'linear', fill: 'both' });
      cap.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: dur * 0.5, easing: ZOOM_IN, fill: 'both' });
    } else rest();
    if (x.video && !REDUCE && !hush) media.play().catch(() => { if (playBtn) playBtn._paint(); });   // opened by a click: a film starts with its sound
    lb.addEventListener('click', (e) => {
      if (film && e.target === media) return;
      if (e.target.closest('[data-play]')) { playBtn._go(); return; }
      const s = e.target.closest('[data-step]');
      if (s) { stepZoom(+s.dataset.step); return; }
      const a = e.target.closest('.zoom__proj');
      // to the project: the veil goes at once, the page change takes over
      if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); closeZoom(true); navigate(a.getAttribute('href').slice(1)); return; }
      closeZoom();
    });
    // a finger's swipe turns to the next piece (not on a film: its own controls slide)
    let sx = 0, sy = 0, sid = null;
    lb.addEventListener('pointerdown', (e) => { sid = e.pointerType === 'touch' && !(film && e.target === media) && e.isPrimary ? e.pointerId : null; sx = e.clientX; sy = e.clientY; });
    lb.addEventListener('pointerup', (e) => { const dx = e.clientX - sx; if (e.pointerId === sid && Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(e.clientY - sy)) stepZoom(dx < 0 ? 1 : -1); sid = null; });
    // the neighbours' images are fetched once this one is open
    if (!saveData()) opened.then(() => setTimeout(() => { if (lb === el) [i + 1, i - 1].forEach((j) => { const y = window.PLAY[(j + window.PLAY.length) % window.PLAY.length]; if (!y.video) new Image().src = y.src; }); }, 400));
    lb._resize = () => { box.getAnimations().forEach((a) => a.finish()); place(); };
    addEventListener('resize', lb._resize);
    document.addEventListener('keydown', zoomKeys);
    // the page under it is out of reach (focus, screen readers); two edges send the focus round, so Tab goes through
    // the film's own controls (play, sound, full screen) instead of jumping over them
    main.inert = true; $('#chrome').inert = true;
    const edge = () => Object.assign(document.createElement('span'), { tabIndex: 0, className: 'zoom__edge' });
    const head = edge(), tail = edge();
    lb.prepend(head); lb.append(tail);
    const stops = () => $$('video[controls], a[href], button', lb).filter((n) => n.getClientRects().length);   // (a low window hides the caption and its link)
    head.addEventListener('focus', () => { const f = stops(); f[f.length - 1].focus(); });
    tail.addEventListener('focus', () => stops()[0].focus());
    $('.zoom__close', lb).focus({ preventScroll: true });
  }
  let lbShut = null;                     // the viewer on its way back to its tile (closeZoom)
  /* The full cut (or, on a dense screen, the one filmed at twice the density) loads behind the one on screen (the grid's
     file, already there); once it can play through, it waits a little ahead, and takes over as the light one reaches that
     image: the piece does not stop meanwhile. */
  function sharpen(box, base, src) {
    const hd = document.createElement('video');
    hd.className = 'zoom__hd';
    hd.muted = true; hd.playsInline = true; hd.loop = base.loop; hd.preload = 'auto';
    hd.setAttribute('aria-hidden', 'true');
    hd.src = src;
    const gone = () => !base.isConnected || !hd.isConnected;
    const show = () => { hd.classList.add('is-on'); base.pause(); box.dispatchEvent(new Event('seeked')); };   // (the bar's button follows the sharp one)
    const meet = () => {
      if (gone()) return;
      const still = base.paused || base.ended, d = Math.min(base.currentTime, hd.duration) - hd.currentTime;
      if (still ? Math.abs(d) > 0.04 : d > 0.2 || d < -1) aim();           // paused, replayed or looped meanwhile
      else if (still) show();
      else if (d < -0.008) requestAnimationFrame(meet);
      else hd.play().catch(() => {}).then(() => { if (gone()) return; if (base.paused) hd.pause(); show(); });
    };
    const aim = () => {
      if (gone()) return;
      const still = base.paused || base.ended, at = base.currentTime + (still ? 0 : 0.35);
      if (!still && at > base.duration - 0.1) { setTimeout(aim, 500); return; }      // too near the end: after the loop, or on the last image
      hd.addEventListener('seeked', meet, { once: true });
      hd.currentTime = at;
    };
    hd.addEventListener('canplaythrough', aim, { once: true });
    box.appendChild(hd);
  }
  function zoomKeys(e) {
    if (!lb) return;
    if (e.key === 'Escape') { e.preventDefault(); closeZoom(); }
    // (on a film's own controls the arrows seek)
    else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.altKey && !e.metaKey && !e.ctrlKey && e.target.tagName !== 'VIDEO') { e.preventDefault(); stepZoom(e.key === 'ArrowRight' ? 1 : -1); }
    else if (e.key === 'Tab' && !lb.contains(document.activeElement)) { e.preventDefault(); $('.zoom__close', lb).focus(); }
  }
  function closeZoom(silent, keep) {     // keep: another piece takes its place at once (stepZoom)
    if (!lb) return;
    const el = lb, btn = lbReturn;
    lb = null;
    if (!keep) { main.inert = false; $('#chrome').inert = false; }
    el.style.pointerEvents = 'none';      // the page answers at once: a click on another piece is not lost
    $$('video', el).forEach((v) => { if (!v.muted) v.pause(); });   // a film's sound stops with the gesture
    const box = $('.zoom__media:not(.zoom__out)', el);      // (after a step, the piece before it is still on its way out)
    const midway = box.getAnimations().some((a) => a.playState === 'running');
    if (!keep) html.classList.remove('is-zoomed');
    document.removeEventListener('keydown', zoomKeys);
    removeEventListener('resize', el._resize);
    const tile = btn && btn.isConnected ? btn.querySelector('img, video') : null;
    const scrim = $('.zoom__scrim', el), shut = $('.zoom__bar', el), note = $('.zoom__cap', el);
    // a silent piece goes on in its tile from the image the zoom leaves (it lands about half a second later)
    const seen = $('.zoom__hd.is-on', box) || $('video', box);
    if (seen && window.PLAY[el._i].loop !== false && tile && tile.duration && seen.currentTime) {
      const t = seen.currentTime + (seen.paused || silent || REDUCE ? 0 : 0.6);
      tile._fresh = false;
      tile.currentTime = seen.ended ? tile.duration : seen.loop ? t % tile.duration : Math.min(t, tile.duration);
    }
    let landed = false;
    const land = () => {
      if (landed) return;
      landed = true;
      if (lbShut === done) lbShut = null;
      if (!lb && !keep) document.body.classList.remove('is-locked');   // (another viewer may have opened meanwhile)
      if (tile) tile.style.visibility = '';
      playSync();
    };
    const done = () => { el.remove(); land(); };
    lbShut = done;
    if (!silent && btn && btn.isConnected) btn.focus({ preventScroll: true });
    if (silent || REDUCE || !tile) { done(); return; }
    // it starts from where it is, also when it is closed before it has finished opening, and lands on the tile at rest
    const now = getComputedStyle(box), veil = getComputedStyle(scrim).opacity, cross = getComputedStyle(shut).opacity;
    const dur = 560;
    // once landed, the piece in the grid takes over under it (it may be behind the header's fade)
    const over = () => {
      land();
      box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'linear', fill: 'forwards' }).finished.then(() => el.remove(), () => el.remove());
    };
    box.animate([{ transform: now.transform, clipPath: now.clipPath === 'none' ? 'inset(0px)' : now.clipPath }, { transform: flip(btn.getBoundingClientRect(), el._rect), clipPath: 'inset(0px)' }], { duration: dur, easing: midway ? 'cubic-bezier(0.2, 0.55, 0.3, 1)' : ZOOM_OUT, fill: 'forwards' }).finished.then(over, done);
    scrim.animate([{ opacity: veil }, { opacity: 0 }], { duration: dur, easing: 'linear', fill: 'forwards' });
    shut.animate([{ opacity: cross }, { opacity: 0 }], { duration: 160, easing: 'linear', fill: 'forwards' });
    if (note) note.animate([{ opacity: getComputedStyle(note).opacity }, { opacity: 0 }], { duration: 140, easing: 'linear', fill: 'forwards' });
  }
  const closeLightbox = (silent) => closeZoom(silent);

  /* ---------- About: the wiring (about.js; the page before 2026-11-03 is in archive/about-v1/) ---------- */
  function renderAbout(opts) {
    return window.AboutPage.mount(main, { ico, copyEmail, pageEnd, still: opts.via === 'lang' });
  }

  /* ---------- Contact: « L’empreinte » (contact.js; the page before 2026-11-05 is in archive/contact-v1/) ---------- */
  function renderContact() {
    return window.ContactPage.mount(main);
  }

  /* ---------- Opening: « La porte » (opening.js; « Le relais », before it, is in the history). The name is cut out of a
     wall, its letters open and the camera walks through one of them into the Work page. Once per
     visit, only when the visit starts on Work (a link to another page goes straight there); the brand replays it.
     It returns a promise: the reel's entrance starts when it resolves, with the parameters it resolves with. ---------- */
  function playIntro(r) {
    let seen = true;
    try { seen = sessionStorage.getItem('mg-intro') === '1'; sessionStorage.setItem('mg-intro', '1'); } catch (e) { seen = true; }
    if (seen || !r || r.name !== 'work' || !W.first || !window.Opening) return null;
    try { return window.Opening.play() || null; } catch (e) { console.warn('Opening unavailable:', e.message); return null; }
  }
  function replayIntro() {
    try { sessionStorage.removeItem('mg-intro'); } catch (e) { /* nothing to reset */ }
    W.first = true;
    const go = () => {
      const p = playIntro(routeOf('work'));
      if (p) mount(routeOf('work'), { entrance: p, focus: false });
    };
    if (REDUCE || !document.startViewTransition || document.hidden) { go(); return; }
    html.classList.add('is-turning');                // the page melts into the wall
    const vt = document.startViewTransition(go);
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).then(() => html.classList.remove('is-turning'));
  }

  /* ---------- Language ----------
     The switch of the header, of the project bar and of the phone's header (I18N.html). Every text changes at once, on
     the page as it stands: Work and About are written again (the reel and the scroll stay where they are), the other
     pages change their words in place, and a landing shown in its frame turns to its twin. The browser cross-fades the
     two states, so what is the same in both does not blink. */
  let pendingLang = null;
  function setLang(lang) {
    if (lang === I18N.lang) return;
    if (busy) { pendingLang = lang; return; }       // during a page change: as it ends
    closeLightbox(true);
    const swap = () => {
      const y = window.scrollY;
      I18N.set(lang);
      paintThemeUI();
      menuBtn.textContent = say(menu.classList.contains('is-open') ? 'Close' : 'Menu');
      tick();
      setTitle(current);
      document.dispatchEvent(new CustomEvent('mg:lang'));
      if (relabel) relabel();
      else if (current.name === 'work' || current.name === 'about') {
        mount(current, { via: 'lang', focus: false });
        if (current.name !== 'work') window.scrollTo({ top: y, behavior: 'instant' });
      }
      placeLine();
      $('#live').textContent = say('The site is now in English.');
    };
    if (REDUCE || !document.startViewTransition || current.name === 'project' || document.hidden) { swap(); return; }
    html.classList.add('is-turning');
    const vt = document.startViewTransition(swap);
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).then(() => html.classList.remove('is-turning'));
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('button[data-lang]'); if (b) setLang(b.dataset.lang); });

  /* ---------- What the page changes (transitions.js) and the opening (opening.js) may use ---------- */
  window.__APP = {
    F, GATE, W, HOLD: HELD, SHUTTER,
    getReel, reelGeom, readTheme, esc,
    viewer: () => viewer,
    press: (a) => press(a),
    // the reel's entrance as the next Work page will start it (it waits under the opening): { from, dur, o0 }
    setEntrance: (o) => { entranceInit = Object.assign({}, entranceInit || {}, o); },
  };

  /* ---------- Boot ---------- */
  try { history.scrollRestoration = 'manual'; } catch (e) { /* older browsers */ }
  let first = routeOf(location.hash);
  // an address that names nothing (a mistyped or outdated link) is Work, and says so
  if (location.hash.length > 1 && first.token !== location.hash.slice(1)) setHash(first.token, true);
  // back from a project opened as a page (phones): the reel shows that project again
  try {
    const k = sessionStorage.getItem('mg-reel');
    sessionStorage.removeItem('mg-reel');
    if (k !== null && P[+k]) { W.rest = W.target = W.eased = +k; W.first = false; }
  } catch (e) { /* the reel starts on the first project */ }
  // a project's address opened on a phone (a shared link): Work, with the reel on that project (opening the landing
  // by itself would be a redirect, and the phone's Back would skip the portfolio); so on every screen for a site
  // that opens in a new tab (openExternal)
  if (first.name === 'project' && (PHONE_PAGES.matches || first.p.external)) {
    W.rest = W.target = W.eased = P.indexOf(first.p); W.first = false;
    setHash('work', true);
    first = routeOf('work');
  }
  const intro = playIntro(first);
  html.classList.remove('op-boot');        // the head's script hid the static name for the opening, which has it now
  if (intro) { main.classList.add('is-waiting'); intro.then(() => main.classList.remove('is-waiting')); }
  mount(first, { entrance: first.name === 'work' ? (intro || null) : undefined, focus: false });
  // arriving on another page: the reel (its WebGL program, its covers) is made while the page is idle, so the
  // first page change to Work does not stall on it
  if (first.name !== 'work') {
    const warm = () => { if (current && current.name !== 'work') getReel(); };
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 }); else setTimeout(warm, 2000);
  }
})();
