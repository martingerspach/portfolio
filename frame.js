/* A landing that keeps its two languages to itself (Isochromat, Fortyfold: buttons; Klerote: a link to its own twin), shown
   in the portfolio's frame or opened alone. Loaded in the head, before the page paints. In the frame, html.is-framed hides
   the landing's language control (the bar above has the same one) and the bar drives it; alone, the choice made here is
   remembered for the portfolio (mg-lang). lang.js does the same for the landings made of two pages of the same folder. */
(function () {
  'use strict';
  var html = document.documentElement, framed = false;
  try { framed = parent !== window && !!parent.document.getElementById('chrome') && !!parent.__APP; } catch (e) { /* another origin */ }
  window.__LANG = true;                  // the portfolio's bar looks for it (app.js, relabel)
  if (framed) html.classList.add('is-framed');
  addEventListener('message', function (e) {
    if (e.source !== parent || e.origin !== location.origin || !e.data || e.data.type !== 'portfolio:lang' || e.data.lang === html.lang) return;
    var b = document.querySelector('[data-lang="' + e.data.lang + '"]');
    if (b) b.click();
  });
  // last, once the landing has done its own part (Klerote notes the reader's place): Back then leaves the landing, it does not undo the language
  addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (!b || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try { localStorage.setItem('mg-lang', b.getAttribute('data-lang')); } catch (x) { /* the page still changes */ }
    if (b.href) { e.preventDefault(); location.replace(b.href); }
  });
})();
