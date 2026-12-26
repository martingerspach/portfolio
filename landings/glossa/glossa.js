/* Glossa landing: plates, masthead, product demos, workflow walkthrough, dashboard. */
(function () {
  'use strict';

  var root = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(mq && mq.matches);
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  /* ---------------------------------------------------------------------------------------------------------- */
  /* every text this script writes, in the language of the page (index.html: en, fr.html: fr) */
  var T = {
    en: {
      menu: 'Menu', close: 'Close',
      draft: 'Draft', drafting: 'Drafting',
      draftingOf: function (n) { return 'Drafting ' + n + ' of 6'; },
      drafted: '6 of 6 drafted',
      reviewer: 'Hana, German reviewer', approvedBy: 'Approved by Hana',
      terms: function (n) { return n + ' terms'; },
      queued: 'Queued',
      fits: 'Fits', tooLong: function (px) { return px + ' px too long'; }, applied: 'Applied',
      before: ['Glossa reads pull request #482.', 'Drafting 96 translations.', 'Merging into main.'],
      after: [
        'Pull request #482 adds 3 strings and changes 1.',
        '21 of 24 languages approved. Korean, Thai and Hebrew are in review.',
        'Merged 98 minutes after the pull request opened.'
      ],
      found: function (n) { return n + (n === 1 ? ' string found' : ' strings found'); },
      approved: function (n) { return n + ' of 24 approved'; },
      pause: 'Pause the walkthrough', play: 'Play the walkthrough',
      months: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
      week: function (n) { return 'Week ' + n; },
      words: function (n) { return n.toLocaleString('en-US') + ' words'; },
      percent: function (n) { return n + '%'; },
      emailWrong: 'Please enter a work email address, like name@company.com.',
      emailDone: 'Thanks. Glossa is a fictional product, so nothing was sent.',
      merged: 'Merged', inMain: '96 translations in main',
      names: { HE: 'Hebrew', KO: 'Korean', TH: 'Thai' },
      complete: function (n) { return n + ' languages complete'; },
      inReview: function (n) { return n + ' in review'; }, allIn: 'Complete', noneLeft: 'None for release 4.2', ready: 'Ready to ship',
      strings: function (n) { return n + ' strings'; },
      langsOk: function (n) { return n + ' of 24 languages approved'; }
    },
    fr: {
      menu: 'Menu', close: 'Fermer',
      draft: 'Brouillon', drafting: 'En cours',
      draftingOf: function (n) { return 'Brouillon\u00a0' + n + ' sur\u00a06'; },
      drafted: '6\u00a0brouillons prêts',
      reviewer: 'Hana relit l’allemand', approvedBy: 'Validé par Hana',
      terms: function (n) { return n + '\u00a0termes'; },
      queued: 'En attente',
      fits: 'Ça tient', tooLong: function (px) { return px + '\u00a0px de trop'; }, applied: 'Appliqué',
      before: ['Glossa lit la pull request\u00a0#482.', 'Glossa prépare 96\u00a0traductions.', 'Glossa fusionne les traductions dans main.'],
      after: [
        'La pull request\u00a0#482 ajoute 3\u00a0chaînes et en modifie une.',
        '21\u00a0langues validées sur\u00a024. Le coréen, le thaï et l’hébreu sont en relecture.',
        'Tout est fusionné 98\u00a0minutes après l’ouverture de la pull request.'
      ],
      /* in French, 0 and 1 are both singular */
      found: function (n) { return n + (n < 2 ? '\u00a0chaîne trouvée' : '\u00a0chaînes trouvées'); },
      approved: function (n) { return n + (n < 2 ? '\u00a0validée sur\u00a024' : '\u00a0validées sur\u00a024'); },
      pause: 'Mettre la démonstration en pause', play: 'Reprendre la démonstration',
      months: ['Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.'],
      week: function (n) { return 'Semaine\u00a0' + n; },
      /* the fonts have U+00A0, not the U+202F that fr-FR puts between thousands */
      words: function (n) { return n.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0') + '\u00a0mots'; },
      percent: function (n) { return n + '\u00a0%'; },
      emailWrong: 'Saisissez une adresse e-mail professionnelle, par exemple prenom@entreprise.fr.',
      emailDone: 'Merci. Comme Glossa est un produit fictif, rien n’a été envoyé.',
      merged: 'Fusionnée', inMain: '96\u00a0traductions dans main',
      names: { HE: 'Hébreu', KO: 'Coréen', TH: 'Thaï' },
      complete: function (n) { return n + '\u00a0langues à 100\u00a0%'; },
      inReview: function (n) { return n + '\u00a0en relecture'; }, allIn: 'Terminée', noneLeft: 'Aucune pour la 4.2', ready: 'Prête à sortir',
      strings: function (n) { return n + '\u00a0chaînes'; },
      langsOk: function (n) { return n + '\u00a0langues validées sur\u00a024'; }
    }
  }[root.lang === 'fr' ? 'fr' : 'en'];

  /* ---------------------------------------------------------------------------------------------------------- */
  /* plates (WebGL halftone, image fallback) */
  var screens = [];
  function fallback(el) {
    el.classList.add('is-fallback');
    $$('img[data-src]', el).forEach(function (img) {
      img.srcset = img.getAttribute('data-srcset') || '';
      img.src = img.getAttribute('data-src');
    });
  }
  function mended(el) { el.classList.remove('is-fallback'); }
  function mountPlate(name, opts) {
    var el = document.querySelector('[data-screen="' + name + '"]');
    if (!el) return;
    var s = null;
    opts.fail = fallback; opts.mend = mended;
    try { if (window.GlossaScreen && root.classList.contains('has-gl')) s = window.GlossaScreen.mount(el, opts); } catch (e) { s = null; }
    if (!s) { fallback(el); return; }
    screens.push(s);
  }
  /* opened in the portfolio, the hero's print waits until the portfolio's curtain leaves, so the visitor sees it
     develop: the page asks its parent; told to hold, it waits for the cue (4 s at most); with no answer within 150 ms
     (alone, or in any other frame) it starts as before */
  var cue = new Promise(function (go) {
    if (window.parent === window) return go();
    var held = false;
    function done() { removeEventListener('message', on); go(); }
    function on(e) {
      var k = e.source === parent && e.data && e.data.type;
      if (k === 'portfolio:hold' && !held) { held = true; setTimeout(done, 4000); } else if (k === 'portfolio:reveal') done();
    }
    addEventListener('message', on);
    try { parent.postMessage({ type: 'landing:hello' }, '*'); } catch (e) { done(); }
    setTimeout(function () { if (!held) done(); }, 150);
  });
  /* arrived from the other language: the engravings are already printed, the change of language stays a cross-fade */
  var twin = root.classList.contains('is-twin');
  mountPlate('hero', {
    tone: 'img/hero-tone.webp', bg: '#ce0f3d', ink: '#fffafb', reduced: reduced, developed: twin, gate: cue, seam: 120, reach: true,
    /* the picture hangs from the right edge; its box is set by glossaHero, in the page */
    place: function (w, h, iw, ih) {
      var s = h / ih;
      return { x: (w - iw * s) * (w < 600 ? 0.8 : w < 1024 ? 0.78 : 1), y: 0, s: s };
    }
  });
  if (window.glossaHero) {
    window.addEventListener('resize', window.glossaHero);
    if (document.fonts) document.fonts.ready.then(window.glossaHero);
  }

  (function () {
    var el = $('[data-screen="footer"]'), api = null;
    if (!el) return;
    var opts = { tone: 'img/footer-tone.webp', bg: '#ce0f3d', ink: '#fffafb', reduced: reduced, developed: twin, fail: fallback, mend: mended };
    /* the footer is one screen tall, so the plate's height varies: keep the orator's raised fist 28 px under the
       plate's top edge (it sits 6.6 % down the 2048 x 1232 tone), cropping sky first and city last */
    opts.place = function (w, h, iw, ih) {
      var s = Math.max(w / iw, h / ih), dh = ih * s;
      return { x: (w - iw * s) * (w < 760 ? 0.24 : 0.4), y: dh - h < 1 ? 0 : Math.min(0, Math.max(h - dh, 28 - 0.066 * dh)), s: s };
    };
    try { if (window.GlossaScreen && root.classList.contains('has-gl')) api = window.GlossaScreen.press.add(el, opts); } catch (e) { api = null; }
    if (!api) { fallback(el); return; }
    screens.push(api);
    onView(el, function () { return api.develop(1800); }, 0.12);
  })();

  /* the scenes: one engraving per card, each with its own framing. `top` is where the instrument starts, `copy` where the
     words start (both measured when the card changes size, never while something moves) */
  var press = {};
  function scene(name, opts) {
    var el = document.querySelector('[data-plate="' + name + '"]'), api = null;
    if (!el) return null;
    var box = el.parentElement, ui = $('.ui', box), copy = $('.card__copy, .flow__live', box);
    opts.tone = 'img/tone-' + name + '.webp';
    opts.bg = opts.bg || '#1e0a33';
    opts.ink = opts.ink || '#b9a7e6';
    opts.reduced = reduced;
    opts.developed = twin;
    opts.fail = fallback; opts.mend = mended;
    var frame = opts.frame;
    opts.place = function (w, h) {
      var b = box.getBoundingClientRect(), t = ui ? ui.getBoundingClientRect().top - b.top : h, c = copy ? copy.getBoundingClientRect().top - b.top : h;
      return frame(w, h, t, c);
    };
    try { if (window.GlossaScreen && root.classList.contains('has-gl')) api = window.GlossaScreen.press.add(el, opts); } catch (e) { api = null; }
    if (!api) { fallback(el); return null; }
    screens.push(api);
    press[name] = api;
    onView(el, function () { return api.develop(1200); }, opts.ratio || 0.06);
    return api;
  }
  function printed(name) { return press[name] ? press[name].develop(1200) : Promise.resolve(); }

  /* Babel stands whole beside the drafts (above them on a phone): the tower is 344 px wide and 494 px tall in the tone */
  scene('babel', { frame: function (w, h, top, copy) {
    var side = w > 700, s = side ? Math.min(1.02, (w - 460) / 354) : (top - 34) / 470;
    return { x: (side ? w - 24 - 172 * s : w * 0.55) - 786 * s, y: (side ? 40 : 18) - 31 * s, s: s, fade: side ? [copy - 110, copy - 16, 456, 560] : [copy - 90, copy - 14] };
  } });
  /* the sage bends over the screen he is reading */
  scene('sage', { frame: function (w, h, top, copy) {
    var s = Math.max(w / 860, (top + 8) / 360);
    return { x: w * 0.5 - 440 * s, y: top + 8 - 368 * s, s: s, fade: [copy - 80, copy - 14] };
  } });
  /* the shaft of light and the ladder, above the glossary */
  scene('library', { frame: function (w, h, top, copy) {
    var s = w / 928;
    return { x: 0, y: -40 * s, s: s, fade: [copy - 80, copy - 14] };
  } });
  /* the instrument is set into the stone, which is wider than it */
  scene('stele', { frame: function (w, h, top, copy) {
    var s = Math.min((w - 14) / 672, (top - 34) / 300);   // the name stays above the instrument, however wide the card
    return { x: w * 0.5 - 408 * s, y: 26 - 28 * s, s: s, fade: [copy - 80, copy - 14] };
  } });
  /* the whole ship, sailing on the edge of the pull request; the sky clears when it is merged */
  scene('galley', { light: reduced ? null : [2, 0.1, 0.72, 0.72], frame: function (w, h, top) {
    /* from the prow to the lighthouse: 1060 px of the picture; the deck is level with the panel's edge */
    var s = Math.max(w / 1060, (top + 14) / 592);
    return { x: -190 * s, y: top + 14 - 594 * s, s: s, fade: [top + 24, top + 24 + 120 * s] };
  } });
  /* the aqueduct crosses the stage; the light goes further along it at each step */
  scene('aqueduct', { light: reduced ? null : [0.3, 0.16, 0.42, 1], frame: function (w, h, top, copy) {
    var s = Math.max(w / 1120, 0.5);
    return { x: 0, y: 0, s: s, fade: [Math.min(copy - 120, 470 * s), Math.min(copy - 20, 750 * s)] };
  } });
  scene('scribe', { frame: function (w, h) {
    var s = Math.min(w / 596, 0.92);   // the arm enters from the left edge, above the name; the scroll ends inside the column
    return { x: w > 548 ? 0 : -122 * s, y: 0, s: s };
  } });
  /* Hermes looks at the bill, whole: his nose starts right of it, and the bust gets smaller before the bill reaches it */
  scene('hermes', { bg: '#ce0f3d', ink: '#fffafb', frame: function (w, h) {
    var bill = $('.bill'), beside = bill && getComputedStyle(bill).position === 'absolute', s = h / (w < 560 ? 900 : 1060);
    if (!beside) return { x: w < 560 ? w * 0.5 - 436 * s : w - 868 * s - Math.max(0, (w - 760) / 3), y: 14, s: s };
    var edge = bill.offsetLeft + bill.offsetWidth + 20;
    s = Math.min(h / 1060, Math.max(0.5, (w - edge) / 500));
    return { x: Math.max(edge - 208 * s, w - 868 * s - Math.max(0, (w - 760) / 3)), y: Math.max(14, h - 1170 * s), s: s };
  } });

  /* ---------------------------------------------------------------------------------------------------------- */
  /* masthead: transparent at the top of the hero, a crimson band while the hero scrolls under it, paper after */
  var mast = $('.mast'), hero = $('.hero');
  (function () {
    if (!mast || !hero) return;
    var ticking = false;
    function update() {
      ticking = false;
      if (mast.classList.contains('is-open')) return;
      var y = window.scrollY, mh = mast.offsetHeight;
      var past = hero.getBoundingClientRect().bottom <= mh;
      mast.classList.toggle('is-solid', past);
      mast.classList.toggle('is-over', !past && y > 2);
    }
    window.glossaMast = update;
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();
  /* one main action per screen: the header's steps back while the page shows its own */
  (function () {
    var on = new Set(), io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) on.add(e.target); else on.delete(e.target); });
      mast.classList.toggle('is-quiet', on.size > 0);
    }, { rootMargin: '-72px 0px 0px' });
    $$('[data-main]').forEach(function (el) { io.observe(el); });
  })();
  var menuBtn = $('.mast__menu'), sheet = $('#sheet');
  if (menuBtn && sheet) {
    var closeTimer = 0;
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var lab = menuBtn.querySelector('[data-menu-label]');
      if (lab) lab.textContent = open ? T.close : T.menu;
      clearTimeout(closeTimer);
      if (open) {
        sheet.hidden = false;
        requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-open'); }); });
      } else {
        sheet.classList.remove('is-open');
        closeTimer = setTimeout(function () { sheet.hidden = true; }, reduced ? 0 : 360);
      }
      root.classList.toggle('is-locked', open);
      /* the page behind the open sheet leaves the tab order */
      ['main', '.foot'].forEach(function (sel) { var el = $(sel); if (el) el.inert = open; });
      mast.classList.toggle('is-open', open);
      if (open) mast.classList.add('is-solid');
      else if (window.glossaMast) { mast.classList.remove('is-solid'); window.glossaMast(); }
    };
    window.addEventListener('resize', function () {
      if (menuBtn.getAttribute('aria-expanded') === 'true' && getComputedStyle(menuBtn).display === 'none') setMenu(false);
    });
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', sheet).forEach(function (a) {
      a.addEventListener('click', function () {
        setMenu(false);
        var t = document.querySelector(a.getAttribute('href'));
        if (t) { t.setAttribute('tabindex', '-1'); setTimeout(function () { t.focus({ preventScroll: true }); }, 10); }
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
    });
  }

  /* run `fn` once when `el` is well in view; `again` replays on hover after it finished */
  function onView(el, fn, ratio) {
    if (!el) return;
    var busy = false, done = false;
    var run = function () {
      if (busy) return;
      busy = true;
      Promise.resolve(fn()).then(function () { busy = false; done = true; });
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); run(); } });
    }, { threshold: ratio || 0.45 });
    io.observe(el);
  }
  /* the demos of one row play one after the other, from left to right, so there is one thing to look at; stacked (phones),
     each plays when it arrives */
  var rowsOf = {}, stacked = window.matchMedia ? matchMedia('(max-width: 760px)') : { matches: false };
  function inRow(row, el, plate, fn) {
    var list = rowsOf[row] || (rowsOf[row] = []);
    var me = { go: function () { return me.ran || (me.ran = printed(plate).then(function () { return wait(250); }).then(fn).catch(function () {})); } };
    list.push(me);
    onView(el, function () {
      if (stacked.matches) return me.go();
      return list.reduce(function (before, d) { return before.then(d.go); }, Promise.resolve());
    }, 0.55);
  }

  /* ---------------------------------------------------------------------------------------------------------- */
  /* card 1: drafts typed in six languages */
  (function () {
    var ui = $('[data-demo="drafts"]');
    if (!ui) return;
    var rows = $$('.drafts li', ui), state = $('[data-state]', ui);
    var store = rows.map(function (li) {
      var el = $('[data-type]', li);
      var nodes = [];
      (function walk(n) { n.childNodes.forEach(function (c) { if (c.nodeType === 3) nodes.push({ n: c, t: c.nodeValue }); else walk(c); }); })(el);
      return { li: li, el: el, nodes: nodes, len: nodes.reduce(function (a, b) { return a + Array.from(b.t).length; }, 0) };
    });
    /* three languages are there when the card arrives; the other three get written */
    var FROM = 3;
    var caret = document.createElement('i');
    caret.className = 'caret';
    function show(r, k) {
      var left = k;
      r.nodes.forEach(function (o) {
        var chars = Array.from(o.t);
        var take = Math.max(0, Math.min(chars.length, left));
        o.n.nodeValue = chars.slice(0, take).join('');
        left -= take;
      });
    }
    function reset() {
      store.forEach(function (r, i) { r.li.className = i < FROM ? '' : 'is-wait'; show(r, r.len); });
      state.textContent = T.draftingOf(FROM);
    }
    async function play() {
      if (reduced) return;
      for (var i = FROM; i < store.length; i++) {
        var r = store[i];
        r.li.className = 'is-typing';
        $('.drafts__tag', r.li).textContent = T.drafting;
        show(r, 0);
        r.el.appendChild(caret);
        state.textContent = T.draftingOf(i + 1);
        for (var k = 1; k <= r.len; k++) {
          show(r, k);
          await wait(18 + Math.random() * 22);
        }
        await wait(120);
        caret.remove();
        r.li.className = '';
        $('.drafts__tag', r.li).textContent = T.draft;
      }
      state.textContent = T.drafted;
    }
    if (!reduced) reset();
    inRow('a', ui, 'babel', play);
  })();

  /* card 2: a reviewer selects the cut button on the live screen and approves a shorter label */
  (function () {
    var ui = $('[data-demo="review"]');
    if (!ui) return;
    var cur = $('[data-cursor]', ui), target = $('[data-target]', ui), note = $('[data-note]', ui);
    var longL = $('[data-long]', target), shortL = $('[data-short]', target), who = $('[data-who]', note);
    function label(isShort) { longL.classList.toggle('is-on', !isShort); shortL.classList.toggle('is-on', isShort); }
    var pos = { x: 0, y: 0 };
    function place(x, y) { pos.x = x; pos.y = y; cur.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)'; }
    function glide(x, y, ms) {
      return new Promise(function (res) {
        var x0 = pos.x, y0 = pos.y, t0 = performance.now();
        /* a slight arc, like a hand */
        var mx = (x0 + x) / 2 + (y - y0) * 0.18, my = (y0 + y) / 2 - (x - x0) * 0.12;
        (function step(now) {
          var t = Math.min(1, (now - t0) / ms), e = ease(t), a = 1 - e;
          place(a * a * x0 + 2 * a * e * mx + e * e * x, a * a * y0 + 2 * a * e * my + e * e * y);
          if (t < 1) requestAnimationFrame(step); else res();
        })(t0);
      });
    }
    function spots() {
      var u = ui.getBoundingClientRect(), b = target.getBoundingClientRect();
      var bx = b.left - u.left, by = b.top - u.top;
      return {
        /* inside the screen, top right, where nothing is written */
        rest: [u.width - 66, 24],
        /* the tip on the button's lower edge, left of the label, so the name tag hangs below and covers nothing */
        btn: [bx + 10, by + b.height + 1],
        /* then out of the way, over the order details, while the note opens below */
        away: [bx + b.width * 0.45, by - 48]
      };
    }
    function finalState() {
      label(true); target.classList.remove('is-marked'); note.classList.remove('is-hidden');
      who.textContent = T.approvedBy; who.classList.add('is-ok'); cur.classList.remove('is-on');
    }
    function startState() {
      label(false); note.classList.add('is-hidden'); target.classList.remove('is-marked');
      who.textContent = T.reviewer; who.classList.remove('is-ok'); cur.classList.remove('is-on');
    }
    async function play() {
      if (reduced) { finalState(); return; }
      var s = spots();
      place(s.rest[0], s.rest[1]);
      cur.classList.add('is-on');
      await wait(300);
      await glide(s.btn[0], s.btn[1], 1050);
      await wait(150);
      cur.animate([{ scale: 1 }, { scale: .86 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
      target.classList.add('is-marked');
      await wait(450);
      s = spots();
      glide(s.away[0], s.away[1], 800);
      await wait(350);
      note.classList.remove('is-hidden');
      await wait(1100);
      label(true);
      await wait(800);
      target.classList.remove('is-marked');
      who.textContent = T.approvedBy;
      who.classList.add('is-ok');
      await wait(500);
      cur.classList.remove('is-on');
    }
    if (reduced) finalState(); else startState();
    inRow('a', ui, 'sage', play);
  })();

  /* card 3: a reviewer adds a term to the glossary */
  (function () {
    var ui = $('[data-demo="glossary"]');
    if (!ui) return;
    var row = $('[data-new]', ui), dd = $('[data-type]', row), count = $('[data-count]', ui);
    var word = dd.textContent;
    var text = document.createTextNode(word);
    var caret = document.createElement('i');
    caret.className = 'caret';
    dd.textContent = '';
    dd.appendChild(text);
    if (!reduced) { text.nodeValue = ''; count.textContent = T.terms(47); }
    async function play() {
      if (reduced) return;
      await wait(100);
      row.classList.add('is-lit');
      dd.appendChild(caret);
      for (var k = 1; k <= word.length; k++) {
        text.nodeValue = word.slice(0, k);
        await wait(90 + Math.random() * 60);
      }
      await wait(380);
      dd.removeChild(caret);
      count.textContent = T.terms(48);
      await wait(500);
      row.classList.remove('is-lit');
    }
    inRow('b', ui, 'library', play);
  })();

  /* measured buttons (fit card, compare): the width the label needs, so the overflow is drawn to the pixel */
  function measureFit(b) {
    var lab = $('[data-long]', b);
    if (!lab) return 0;
    var r = document.createRange();
    r.selectNodeContents(lab);
    var text = r.getBoundingClientRect().width;
    var bw = parseFloat(getComputedStyle(b).getPropertyValue('--bw')) || 164;
    var need = Math.ceil(text + 28);
    b.style.setProperty('--need', need + 'px');
    var em = $('[data-over]', b);
    if (em) em.textContent = '+' + (need - bw) + '\u00a0px';
    var rule = $('.bfit__rule em', b);
    if (rule) rule.textContent = bw + '\u00a0px';
    b.setAttribute('data-over-px', need - bw);
    return need - bw;
  }
  function measureAll() { $$('[data-bfit]').forEach(measureFit); }
  measureAll();
  window.addEventListener('resize', measureAll);

  /* card 4: a German string measured in its button; Glossa offers a shorter one, then applies it */
  (function () {
    var ui = $('[data-demo="fit"]');
    if (!ui) return;
    var b = $('[data-bfit]', ui), verdict = $('[data-verdict]', ui), alt = $('.fit__alt', ui), tag = $('.fit__now em', ui);
    function verdictOver(on) {
      verdict.classList.toggle('is-bad', on);
      verdict.textContent = on ? T.tooLong(b.getAttribute('data-over-px') || '') : T.fits;
    }
    if (reduced) { b.classList.remove('is-over'); verdictOver(false); alt.classList.add('is-struck', 'is-on'); tag.textContent = T.applied; }
    else { b.classList.add('is-over'); verdictOver(true); }
    if (document.fonts) document.fonts.ready.then(function () { measureAll(); if (b.classList.contains('is-over')) verdictOver(true); });
    window.addEventListener('resize', function () { if (b.classList.contains('is-over')) verdictOver(true); });
    async function play() {
      if (reduced) return;
      await wait(400);
      alt.classList.add('is-struck');
      await wait(600);
      alt.classList.add('is-on');
      await wait(1000);
      b.classList.remove('is-over');
      await wait(380);
      verdictOver(false);
      tag.textContent = T.applied;
    }
    inRow('b', ui, 'stele', play);
  })();

  /* card 5: the pull request's checks pass, the button is pressed, the translations are in main */
  (function () {
    var ui = $('[data-demo="pr"]');
    if (!ui) return;
    var checks = $$('[data-check]', ui), merge = $('[data-merge]', ui), tag = $('[data-pr]', ui), sum = $('[data-pr-sum]', ui);
    function merged() {
      merge.textContent = T.merged;
      merge.classList.remove('is-off', 'is-down');
      merge.classList.add('is-done');
      tag.textContent = T.merged;
      tag.classList.add('is-merged');
      sum.textContent = T.inMain;
      if (press.galley) press.galley.light([2, 0.1, 1, 1], 1800);
    }
    if (reduced) { merged(); return; }
    merge.classList.add('is-off');
    checks.forEach(function (li) { li.classList.add('is-queued'); $('em', li).textContent = T.queued; });
    async function play() {
      if (reduced) return merged();
      checks.forEach(function (li) { li.classList.remove('is-queued'); li.classList.add('is-run'); $('em', li).textContent = '0 s'; });
      await wait(200);
      var t0 = performance.now();
      await new Promise(function (res) {
        (function step(now) {
          /* one CI second every 140 ms */
          var s = (now - t0) / 140, left = 0;
          checks.forEach(function (li) {
            var end = +li.getAttribute('data-check'), em = $('em', li), v = Math.max(0, Math.min(end, Math.floor(s))) + ' s';
            if (em.textContent !== v) em.textContent = v;
            if (s >= end) li.classList.remove('is-run'); else left++;
          });
          if (left) requestAnimationFrame(step); else res();
        })(t0);
      });
      await wait(300);
      merge.classList.remove('is-off');
      await wait(700);
      merge.classList.add('is-down');
      await wait(160);
      merged();
    }
    inRow('b', ui, 'galley', play);
  })();

  /* compare: each column plays once when its drawing is in view (both together when they sit side by side) */
  (function () {
    var cells = $$('.versus td');
    if (!cells.length) return;
    if (reduced) { cells.forEach(function (c) { c.classList.add('is-played'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var td = e.target.closest('td');
        td.classList.add('is-played');
        io.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    cells.forEach(function (c) { var d = $('.inst', c); if (d) io.observe(d); });
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  /* workflow: three scenes, played in turn; tabs, arrows and a pause button */
  (function () {
    var tabs = $$('.step'), list = $('.steps'), stage = $('.flow__stage');
    if (!tabs.length || !stage) return;
    var scenes = $$('[data-scene]', stage), live = $('[data-live]', stage), pauseBtn = $('[data-pause]', stage);
    var pauseLabel = $('[data-pause-label]', stage);
    var box = document.createElement('span');
    box.className = 'steps__box';
    box.setAttribute('aria-hidden', 'true');
    list.prepend(box);
    var idx = 0, timer = 0, paused = false, inView = false, run = 0;
    var DWELL = 7000;

    /* grid of 24 languages x 4 strings */
    var codes = ['FR', 'DE', 'ES', 'IT', 'PT', 'NL', 'PL', 'SV', 'DA', 'FI', 'NO', 'CS', 'TR', 'EL', 'RO', 'HU', 'UK', 'AR', 'HE', 'HI', 'JA', 'KO', 'ZH', 'TH'];
    /* the four strings of the pull request: these four translations are the review queue of the dashboard */
    var waiting = { KO: 2, TH: 1, HE: 1 };
    var grid = $('[data-grid]', stage), cells = [];
    grid.innerHTML = '';
    codes.forEach(function (c) {
      var b = document.createElement('div');
      b.className = 'grid__lang';
      b.innerHTML = '<span class="grid__code">' + c + '</span>';
      var row = document.createElement('span');
      row.className = 'grid__sq';
      for (var i = 0; i < 4; i++) {
        var q = document.createElement('i');
        q.className = 'sq sq--empty';
        row.appendChild(q);
        cells.push({ q: q, code: c, i: i });
      }
      b.appendChild(row);
      grid.appendChild(b);
    });
    var approvedEl = $('[data-approved]', stage);
    var lit = $$('[data-hl]', stage), countEl = $('[data-count]', stage), logs = $$('.ship__log li', stage), chips = $$('.ship__langs span', stage);

    function finalOf(cell) {
      var w = waiting[cell.code];
      if (w && cell.i >= 4 - w) return 'sq sq--draft';
      return 'sq sq--ok';
    }
    function settle(n) {
      /* the end state of scene n, shown at once (reduced motion, tab jumps) */
      if (n === 0) { lit.forEach(function (b) { b.classList.add('is-lit'); }); countEl.textContent = T.found(4); }
      if (n === 1) { cells.forEach(function (c) { c.q.className = finalOf(c); }); approvedEl.textContent = T.approved(21); }
      if (n === 2) { logs.forEach(function (l) { l.style.opacity = 1; }); chips.forEach(function (c) { c.style.opacity = 1; }); }
    }
    async function animate(n, token) {
      var alive = function () { return token === run; };
      if (n === 0) {
        lit.forEach(function (b) { b.classList.remove('is-lit'); });
        countEl.textContent = T.found(0);
        await wait(500);
        for (var i = 0; i < lit.length && alive(); i++) {
          lit[i].classList.add('is-lit');
          countEl.textContent = T.found(i + 1);
          await wait(520);
        }
      }
      if (n === 1) {
        /* the first languages are drafted when the scene opens: never an empty grid */
        var FIRST = 32;
        cells.forEach(function (c, i) { c.q.className = i < FIRST ? 'sq sq--draft' : 'sq sq--empty'; });
        approvedEl.textContent = T.approved(0);
        await wait(300);
        for (var k = FIRST; k < cells.length && alive(); k += 4) {
          for (var j = 0; j < 4; j++) cells[k + j].q.className = 'sq sq--draft';
          await wait(28);
        }
        await wait(420);
        var done = 0;
        for (var L = 0; L < codes.length && alive(); L++) {
          var full = true;
          for (var m = 0; m < 4; m++) {
            var c = cells[L * 4 + m];
            c.q.className = finalOf(c);
            if (c.q.className !== 'sq sq--ok') full = false;
          }
          if (full) done++;
          approvedEl.textContent = T.approved(done);
          await wait(90);
        }
      }
      if (n === 2) {
        logs.forEach(function (l) { l.style.opacity = .18; });
        chips.forEach(function (c) { c.style.opacity = .25; });
        await wait(60);
        for (var a = 0; a < logs.length && alive(); a++) {
          logs[a].animate([{ opacity: .18 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.22,.7,.18,1)' });
          logs[a].style.opacity = 1;
          if (a === 1) chips.forEach(function (c, ci) { setTimeout(function () { if (alive()) c.style.opacity = 1; }, ci * 22); });
          await wait(560);
        }
      }
    }
    function moveBox() {
      var t = tabs[idx], r = t.getBoundingClientRect(), lr = list.getBoundingClientRect();
      box.style.transform = 'translateY(' + (r.top - lr.top) + 'px)';
      box.style.height = r.height + 'px';
    }
    function show(n, user) {
      idx = n;
      run++;
      tabs.forEach(function (t, i) {
        var on = i === n;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      stage.setAttribute('aria-labelledby', tabs[n].id);
      scenes.forEach(function (s, i) { s.classList.toggle('is-on', i === n); });
      if (user) live.setAttribute('aria-live', 'polite');
      if (press.aqueduct) press.aqueduct.light([[0.3, 0.62, 1.3][n], 0.16, 0.42, 1], user === 'jump' ? 0 : 1600);
      moveBox();
      if (reduced || user === 'jump') { live.textContent = T.after[n]; if (reduced || n !== 0) settle(n); }
      else {
        live.textContent = T.before[n];
        var token = run;
        animate(n, token).then(function () { if (token === run) live.textContent = T.after[n]; });
      }
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || reduced || !inView) return;
      timer = setTimeout(function () { show((idx + 1) % tabs.length); }, DWELL);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i, true); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = idx;
        if (k === 'ArrowDown' || k === 'ArrowRight') n = (idx + 1) % tabs.length;
        else if (k === 'ArrowUp' || k === 'ArrowLeft') n = (idx + tabs.length - 1) % tabs.length;
        else if (k === 'Home') n = 0;
        else if (k === 'End') n = tabs.length - 1;
        else return;
        e.preventDefault();
        show(n, true);
        tabs[n].focus();
      });
    });
    function setPaused(p) {
      paused = p;
      pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
      pauseLabel.textContent = p ? T.play : T.pause;
      schedule();
    }
    pauseBtn.addEventListener('click', function () { setPaused(!paused); });
    if (reduced) { pauseBtn.hidden = true; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var was = inView;
        inView = e.isIntersecting;
        if (inView && !was && !reduced && !stage.dataset.started) { stage.dataset.started = '1'; show(0); }
        else schedule();
      });
    }, { threshold: 0.4 }).observe(stage);
    new ResizeObserver(moveBox).observe(list);
    show(0, 'jump');
    if (reduced) settle(0);
    else { lit.forEach(function (b) { b.classList.remove('is-lit'); }); countEl.textContent = T.found(0); live.textContent = T.before[0]; }
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  /* dashboard: the last three languages of release 4.2 get approved once, then it rests */
  (function () {
    var fit = $('[data-fit]');
    if (!fit) return;
    var cover = $('[data-cover]', fit);
    var LAST = [{ code: 'TH', at: 95, n: 5, li: 2 }, { code: 'HE', at: 90, n: 9, li: 3 }, { code: 'KO', at: 85, n: 14, li: 0 }];
    /* coverage: a square for every 5 % */
    cover.innerHTML = LAST.map(function (l) {
      var sq = '';
      for (var i = 0; i < 20; i++) sq += '<i' + (i * 5 >= l.at ? ' class="is-off"' : '') + '></i>';
      return '<div class="cover__row" data-lang="' + l.code + '"><span class="cover__name">' + T.names[l.code] + '</span><span class="cover__sq">' + sq +
        '</span><span class="cover__pc">' + T.percent(l.at) + '</span></div>';
    }).join('') + '<div class="cover__done"><svg viewBox="0 0 7 6"><use href="#yes"/></svg><span data-done>' + T.complete(21) + '</span></div>';
    var queue = $$('.queue li', fit);
    queue.forEach(function (li) { li.insertAdjacentHTML('beforeend', '<svg class="queue__ok" viewBox="0 0 7 6"><use href="#yes"/></svg>'); });

    /* words shipped: a module for every 500 words */
    var chart = $('[data-chart]', fit), tip = $('[data-tip]', fit);
    var weeks = [3.1, 3.4, 2.9, 3.8, 4.2, 3.6, 4.4, 4.9, 4.1, 5.2, 4.8, 5.6, 5.1, 4.6, 5.9, 6.4, 5.5, 6.1, 6.8, 6.2, 7.1, 6.6, 7.4, 8.0];
    /* x 1530 words: 10,800 a week over the last five weeks, the pace of the 48,210 words billed for October, in Pricing */
    var WORDS = 1530;
    chart.insertAdjacentHTML('beforeend', weeks.map(function (v, i) {
      return '<span class="chart__col' + (i === weeks.length - 1 ? ' is-last' : '') + '" data-i="' + i + '" style="--n:' + Math.round(v * WORDS / 500) + '"></span>';
    }).join(''));
    var cols = $$('.chart__col', chart), last = cols.length - 1, hidden = 0;
    /* from week 18 to week 41 of 2026, the week release 4.2 ships (Thursday 8 October, as in the compare calendar); the weeks
       that hold the first day of each month */
    var months = [0, 5, 9, 13, 18, 22];
    $('[data-months]', chart).innerHTML = months.map(function (at, i) {
      return '<span style="left:' + (at / weeks.length * 100).toFixed(2) + '%">' + T.months[i] + '</span>';
    }).join('');
    var at = -1;
    function point(i, force) {
      if (i === at && !force) return;
      at = i;
      cols.forEach(function (c, k) { c.classList.toggle('is-hot', k === i); });
      $('[data-tip-week]', tip).textContent = T.week(18 + i);
      $('[data-tip-val]', tip).textContent = T.words(Math.round(weeks[i] * WORDS) - (i === last ? hidden * 500 : 0));
      var w = chart.offsetWidth, x = cols[i].offsetLeft + cols[i].offsetWidth / 2 - tip.offsetWidth / 2;
      tip.style.transform = 'translateX(' + Math.round(Math.max(0, Math.min(w - tip.offsetWidth, x))) + 'px)';
    }
    chart.addEventListener('pointermove', function (e) {
      var t = e.target.closest('.chart__col');
      if (t) point(+t.getAttribute('data-i'));
    });
    chart.addEventListener('pointerleave', function () { point(last); });
    new ResizeObserver(function () { point(at < 0 ? last : at, true); }).observe(chart);

    var waits = $$('[data-wait]', fit), left = 37, done = 21;
    function approve(l) {
      var row = $('[data-lang="' + l.code + '"]', cover);
      $$('i', row).forEach(function (q) { q.classList.remove('is-off'); });
      $('.cover__pc', row).textContent = T.percent(100);
      row.classList.add('is-ok');
      queue.forEach(function (li, i) { if (i === l.li || (l.code === 'KO' && i === 1)) li.classList.add('is-ok'); });
      $$('.next__left span', fit).forEach(function (s) { if ($('b', s) && $('b', s).textContent === l.code) s.classList.add('is-ok'); });
      left -= l.n; done++;
      waits.forEach(function (b) { b.textContent = left; });
      $('[data-queue-state]', fit).textContent = T.strings(left);
      $('[data-done]', cover).textContent = T.complete(done);
      $('[data-next-langs]', fit).textContent = T.langsOk(done);
      hidden = Math.max(0, hidden - 2);
      cols[last].style.setProperty('--hide', hidden);
      if (at === last) point(last, true);
      $('[data-cover-state]', fit).textContent = done === 24 ? T.allIn : T.inReview(24 - done);
      if (done === 24) {
        $('[data-wait-ko]', fit).textContent = T.noneLeft;
        $('[data-next-state]', fit).textContent = T.ready;
      }
    }
    if (reduced) { LAST.forEach(approve); return; }
    hidden = LAST.length * 2;
    cols[last].style.setProperty('--hide', hidden);
    onView($('.dash__row', fit), async function () {
      await wait(900);
      for (var i = 0; i < LAST.length; i++) { approve(LAST[i]); await wait(1500); }
    }, 0.6);
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  /* decode the plates below the fold while the page is idle, so their first raster does not cost a frame */
  (function () {
    var imgs = $$('main img[src]').filter(function (im) { return im.decode; });
    var go = function () {
      var i = 0;
      (function next() {
        if (i >= imgs.length) return;
        var im = imgs[i++];
        var done = function () { setTimeout(next, 30); };
        if (im.complete && im.naturalWidth) im.decode().then(done, done);
        else im.addEventListener('load', function () { im.decode().then(done, done); }, { once: true });
      })();
    };
    var later = window.requestIdleCallback || function (f) { return setTimeout(f, 600); };
    window.addEventListener('load', function () { later(go, { timeout: 2500 }); }, { once: true });
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  /* demo form: honest answer */
  (function () {
    var form = $('#demo');
    if (!form) return;
    var input = $('#demo-email'), msg = $('#demo-msg');
    /* the buttons of the page lead here: the field takes the focus on arrival, and the action that was asked for leads */
    $$('a[href="#demo"]').forEach(function (a) {
      a.addEventListener('click', function () {
        form.classList.toggle('wants-demo', a.classList.contains('btn--second'));
        var ok = false;
        function arrive() { if (ok) return; ok = true; removeEventListener('scrollend', arrive); input.focus({ preventScroll: true }); }
        addEventListener('scrollend', arrive);
        setTimeout(arrive, 1400);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        input.setAttribute('aria-invalid', 'true');
        msg.textContent = T.emailWrong;
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      msg.textContent = T.emailDone;
    });
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function (e) {
      reduced = e.matches;
      root.classList.toggle('reduced', reduced);
      screens.forEach(function (s) { s.reduced = reduced; });
    });
  }
})();
