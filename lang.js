/* The two languages of a landing (index.html and its twin, fr.html or en.html). Loaded in the head, before the page
   paints. The language link is a plain link to the twin; this file makes the change keep the reader's place, remembers
   the choice for the portfolio (mg-lang), and lets the portfolio's own bar drive it when the landing is shown in its
   frame: html.is-framed is then set, and the landing hides its link (the bar above has the same one). */
(function () {
  'use strict';
  var html = document.documentElement, KEY = 'mg-place', here = html.lang === 'fr' ? 'fr' : 'en';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function framed() {
    try { return parent !== window && !!parent.document.getElementById('chrome') && !!parent.__APP; } catch (e) { return false; }
  }
  window.__LANG = true;                  // the portfolio's bar looks for it (app.js, relabel)
  if (framed()) html.classList.add('is-framed');

  // one short cross-fade between the twins, and only between them
  // (none in Safari: its page process crashed on it, on every try with Iris)
  function fade() {
    if (calm || /^Apple/.test(navigator.vendor)) return null;
    var s = document.createElement('style');
    s.textContent = '@view-transition{navigation:auto}::view-transition-group(root){animation-duration:.22s}';
    document.head.appendChild(s);
    return s;
  }

  /* The place: the block of the page crossing the upper third of the window, and how far into it. The twins have the
     same blocks in the same order, so the place holds although their heights differ. */
  function blocks() {
    var m = document.querySelector('main') || document.body;
    return [].slice.call(m.children).concat([].slice.call(document.querySelectorAll('body > footer')))
      .filter(function (b) { return !m.contains(b) || b.parentNode === m; })
      .filter(function (b) { return b.offsetHeight > 1 && getComputedStyle(b).position !== 'fixed'; });
  }
  function place() {
    if (scrollY < 8) return null;
    if (scrollY + innerHeight > html.scrollHeight - 8) return { end: true };   // at the very bottom: the bottom again
    var line = innerHeight / 3, all = blocks(), k = -1;
    all.forEach(function (b, i) { if (b.getBoundingClientRect().top <= line) k = i; });
    if (k < 0) return null;
    var r = all[k].getBoundingClientRect();
    return { k: k, n: all.length, at: (line - r.top) / r.height };
  }
  function twin(lang) {
    var a = document.querySelector('a[data-lang="' + lang + '"]');
    return a ? a.href : '';
  }
  function go(lang) {
    var url = twin(lang);
    if (!url || lang === here) return;
    try {
      localStorage.setItem('mg-lang', lang);
      sessionStorage.setItem(KEY, JSON.stringify({ url: url, place: place() }));
    } catch (e) { /* the page still changes, from its top */ }
    fade();
    location.replace(url);               // Back leaves the landing, it does not undo the language
  }
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(a.getAttribute('data-lang'));
  });
  addEventListener('message', function (e) {
    if (e.source === parent && e.origin === location.origin && e.data && e.data.type === 'portfolio:lang') go(e.data.lang);
  });

  // the twin opens where the reader was: set before its first frame, set again each time a script, a font or an image
  // changes its height, and left alone from the reader's first gesture
  var kept = null;
  try { kept = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) { kept = null; }
  if (!kept || kept.url.split('#')[0] !== location.href.split('#')[0]) return;
  html.classList.add('is-twin');         // arrived from the other language: a landing may skip its entrance
  var once = fade();                     // for this arrival only: leaving for another page is not a cross-fade
  if (once) addEventListener('load', function () { setTimeout(function () { once.remove(); }, 600); });
  if (!kept.place) return;
  try { history.scrollRestoration = 'manual'; } catch (e) { /* older browsers */ }
  var mine = true, stop = function () {
    mine = false;
    try { history.scrollRestoration = 'auto'; } catch (e) { /* older browsers */ }   // leaving and coming back finds the place again
  };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, stop, { passive: true, once: true }); });
  function restore() {
    if (!mine) return;
    if (kept.place.end) { scrollTo({ top: html.scrollHeight, behavior: 'instant' }); return; }
    var b = blocks()[kept.place.k];
    if (!b) return;
    var r = b.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + r.height * kept.place.at - innerHeight / 3, behavior: 'instant' });
  }
  /* No frame before the place is found, or the top of the twin would flash. The link waits for an anchor that no page
     has: the browser paints nothing until the page is parsed (one that does not know this link ignores it), and the first
     restore runs at that very moment. The observer then answers between the layout and the paint of the same frame. */
  var hold = document.createElement('link');
  hold.rel = 'expect'; hold.href = '#mg-parsed'; hold.setAttribute('blocking', 'render');
  document.head.appendChild(hold);
  document.addEventListener('readystatechange', function () {
    restore();
    new ResizeObserver(restore).observe(document.body);
  }, { once: true });
  addEventListener('load', function () { restore(); setTimeout(restore, 300); setTimeout(stop, 700); });
})();
