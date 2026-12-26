/* The portfolio's two languages. English is the source: it lives in the pages, in data.js and in content.js. French
   lives in fr.js: FR.ui (by English sentence), FR.site, FR.projects and FR.play (by id). I18N.set(lang) swaps the
   texts of SITE, PROJECTS and PLAY in place and dresses the header; app.js then mounts the page again. The choice is
   kept in localStorage (mg-lang), which the landings share (lang.js); ?lang=fr in an address sets it. */
(function () {
  'use strict';
  var html = document.documentElement, FR = window.FR || { ui: {}, site: {}, projects: {}, play: {} };
  var copy = function (o) { return JSON.parse(JSON.stringify(o)); };
  var pick = function (o, keys) { var r = {}; keys.forEach(function (k) { if (k in o) r[k] = copy(o[k]); }); return r; };
  var P_KEYS = ['kind', 'nature', 'tag', 'short', 'role', 'scope', 'tools', 'film'], X_KEYS = ['title', 'note', 'alt'];
  var EN = { site: copy(window.SITE), projects: {}, play: {} };
  window.PROJECTS.forEach(function (p) { EN.projects[p.id] = pick(p, P_KEYS); });
  window.PLAY.forEach(function (x) { EN.play[x.id] = pick(x, X_KEYS); });

  var I18N = window.I18N = {
    lang: html.lang === 'fr' ? 'fr' : 'en',
    missing: [],
    /* t('Previous project: {0}', name): the sentence in the page's language */
    t: function (s) {
      var a = arguments, out = s;
      if (I18N.lang === 'fr') { if (Object.prototype.hasOwnProperty.call(FR.ui, s)) out = FR.ui[s]; else if (I18N.missing.indexOf(s) < 0) I18N.missing.push(s); }
      return out.replace(/\{(\d)\}/g, function (_, i) { return a[+i + 1]; });
    },
    /* a sentence in both languages (what a visitor may have kept in a field before the switch) */
    both: function (s) { return FR.ui[s] ? [s, FR.ui[s]] : [s]; },
    /* a time of day in a sentence: 4:53 PM, or 16 h 53 */
    time: function (h, m) {
      var mm = String(m).padStart(2, '0'), nb = '\u00a0';
      return I18N.lang === 'fr' ? h + nb + 'h' + (m ? nb + mm : '') : (h % 12 || 12) + ':' + mm + nb + (h < 12 ? 'AM' : 'PM');
    },
    set: function (lang) {
      I18N.lang = lang === 'fr' ? 'fr' : 'en';
      try { localStorage.setItem('mg-lang', I18N.lang); } catch (e) { /* the choice lasts this visit only */ }
      apply();
    },
  };

  var DESC = 'Martin Gerspach, creative technologist in Metz, France. Brands, websites, films and business apps made with AI.';   // index.html
  function apply() {
    var fr = I18N.lang === 'fr';
    html.lang = I18N.lang;
    Object.assign(window.SITE, copy(EN.site), fr ? copy(FR.site) : {});
    window.PROJECTS.forEach(function (p) {
      Object.assign(p, copy(EN.projects[p.id]), fr ? copy(FR.projects[p.id] || {}) : {});
      if (p.sites) p.site = p.sites[I18N.lang];
    });
    window.PLAY.forEach(function (x) { Object.assign(x, copy(EN.play[x.id]), fr ? copy(FR.play[x.id] || {}) : {}); });
    // the words already on the page: data-t for a text, data-t-label for an accessible name, data-site for a text of SITE
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = I18N.t(el.getAttribute('data-t')); });
    document.querySelectorAll('[data-t-label]').forEach(function (el) { el.setAttribute('aria-label', I18N.t(el.getAttribute('data-t-label'))); });
    document.querySelectorAll('[data-site]').forEach(function (el) { el.textContent = el.getAttribute('data-site').split('.').reduce(function (o, k) { return o[k]; }, window.SITE); });
    var d = document.querySelector('meta[name="description"]');
    if (d) d.content = I18N.t(DESC);
    I18N.paint(document);
    html.classList.add('is-worded');
  }
  /* the switch: two letters each, the page's language in full ink (the header, the phone menu, the project bar) */
  I18N.html = function () {
    return '<div class="lang" role="group" data-t-label="Language" aria-label="' + I18N.t('Language') + '">'
      + '<button type="button" data-lang="en" lang="en" aria-label="EN, English" aria-pressed="' + (I18N.lang === 'en') + '">EN</button>'
      + '<button type="button" data-lang="fr" lang="fr" aria-label="FR, français" aria-pressed="' + (I18N.lang === 'fr') + '">FR</button></div>';
  };
  I18N.paint = function (root) {
    root.querySelectorAll('button[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === I18N.lang)); });
  };
  apply();
})();
