/* Glossa landing: plates, masthead, product demos, workflow walkthrough, the wall of languages. */
(function () {
  'use strict';

  var root = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(mq && mq.matches);
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  /* reduced motion turned on during the visit: what was playing goes straight to its end */
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, reduced ? 0 : ms); }); };
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  /* ---------------------------------------------------------------------------------------------------------- */
  /* every text this script writes, in the language of the page (index.html: en, fr.html: fr) */
  var T = {
    en: {
      menu: 'Menu', close: 'Close',
      draft: 'Draft', drafting: 'Drafting',
      draftingOf: function (n) { return 'Drafting ' + n + ' of 24'; },
      drafted: '24 of 24 drafted',
      terms: function (n) { return n + ' terms'; },
      after: [
        'Pull request #482 adds 3 strings and changes 1.',
        '21 of 24 languages approved. Korean, Thai and Hebrew are in review.',
        'Merged 98 minutes after the pull request opened.'
      ],
      found: function (n) { return n + (n === 1 ? ' string found' : ' strings found'); },
      approved: function (n) { return n + ' of 24 approved'; },
      wall: function () { return 'of 24 languages approved'; },
      pause: 'Pause the walkthrough', play: 'Play the walkthrough',
      emailWrong: 'Enter a valid email address, such as you@company.com.',
      emailDone: 'Thanks. Glossa is a fictional product, so nothing was sent.',
      files: ['src/checkout/Cart.tsx', 'Release 4.2', 'Release 4.2'], ready24: '24 languages approved', merged: 'Merged into main'
    },
    fr: {
      menu: 'Menu', close: 'Fermer',
      draft: 'À\u00a0relire', drafting: 'En cours',
      draftingOf: function (n) { return 'Traduction\u00a0' + n + ' sur\u00a024'; },
      drafted: '24\u00a0traductions à\u00a0relire',
      terms: function (n) { return n + '\u00a0termes'; },
      after: [
        'La pull request\u00a0#482 ajoute 3\u00a0textes et en modifie\u00a0un.',
        '21\u00a0langues prêtes sur\u00a024. Le coréen, le thaï et l’hébreu sont en relecture.',
        'Tout est fusionné 98\u00a0minutes après l’ouverture de la pull request.'
      ],
      /* in French, 0 and 1 are both singular */
      found: function (n) { return n + (n < 2 ? '\u00a0texte trouvé' : '\u00a0textes trouvés'); },
      approved: function (n) { return n + (n < 2 ? '\u00a0langue prête' : '\u00a0langues prêtes'); },
      wall: function (n) { return (n < 2 ? 'langue prête' : 'langues prêtes') + ' sur\u00a024'; },
      pause: 'Mettre la démonstration en pause', play: 'Reprendre la démonstration',
      emailWrong: 'Saisissez une adresse e-mail valide (exemple\u00a0: prenom@entreprise.fr).',
      emailDone: 'Merci. Glossa est un produit fictif\u00a0: rien\u00a0n’a été envoyé.',
      files: ['src/checkout/Cart.tsx', 'Version\u00a04.2', 'Version\u00a04.2'], ready24: '24\u00a0langues prêtes', merged: 'Pull request fusionnée'
    }
  }[root.lang === 'fr' ? 'fr' : 'en'];

  /* a page opened at an anchor starts there: Safari would travel down to it, and could stop short */
  if (location.hash) {
    root.style.scrollBehavior = 'auto';
    addEventListener('load', function () { setTimeout(function () { root.style.scrollBehavior = ''; }, 400); }, { once: true });
  }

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
    from: [0.56, 0.6], seed: 0.085, wide: 0.5,   // the tower, already on the page (glossaSeed)
    /* the picture hangs from the right edge; its box is set by glossaHero, in the page */
    place: function (w, h, iw, ih) {
      var s = h / ih;
      return { x: (w - iw * s) * (w < 600 ? 0.8 : w < 1024 ? 0.78 : 1), y: 0, s: s };
    }
  });
  if (window.glossaHero) {
    window.addEventListener('resize', window.glossaHero);
    if (document.fonts) document.fonts.ready.then(window.glossaHero);
    /* a reader may space the text out: the picture follows the words down */
    if (window.ResizeObserver) (function () {
      var cta = $('.hero__cta'), at = cta.offsetTop, ro = new ResizeObserver(function () {
        if (cta.offsetTop !== at) { at = cta.offsetTop; requestAnimationFrame(window.glossaHero); }
      });
      $$('.hero__title, .hero__lede').forEach(function (el) { ro.observe(el); });
    })();
  }

  (function () {
    var el = $('[data-screen="footer"]'), api = null;
    if (!el) return;
    var opts = { tone: 'img/footer-tone.webp', bg: '#ce0f3d', ink: '#fffafb', reduced: reduced, developed: twin, from: [0.42, 0.12], fail: fallback, mend: mended };
    /* the footer is one screen tall, so the plate's height varies: keep the orator's raised fist 28 px under the
       plate's top edge (it sits 6.6 % down the 2048 x 1232 tone), cropping sky first and city last */
    opts.place = function (w, h, iw, ih) {
      var s = Math.max(w / iw, h / ih), dh = ih * s;
      return { x: (w - iw * s) * (w < 760 ? 0.24 : 0.4), y: dh - h < 1 ? 0 : Math.min(0, Math.max(h - dh, 28 - 0.066 * dh)), s: s };
    };
    try { if (window.GlossaScreen && root.classList.contains('has-gl')) api = window.GlossaScreen.press.add(el, opts); } catch (e) { api = null; }
    if (!api) { fallback(el); return; }
    screens.push(api);
    onView(el, function () { return api.develop(1500); }, 0.12);
  })();

  /* the scenes: one engraving per card, each with its own framing. `top` is where the instrument starts, `copy` where the
     words start (both measured when the card changes size, never while something moves) */
  var press = {};
  function scene(name, opts) {
    var el = document.querySelector('[data-plate="' + name + '"]'), api = null;
    if (!el) return null;
    var box = el.parentElement, ui = $('.ui', box), copy = $('.card__copy, .flow__live', box);
    opts.tone = 'img/tone-' + name + '.webp' + (opts.v || '');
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
  scene('babel', { from: [0.68, 0.1], frame: function (w, h, top, copy) {
    var side = window.innerWidth > 760, s = side ? Math.max(0.8, Math.min(1.02, (w - 460) / 354)) : Math.max((top - 34) / 470, w / 1150);
    /* the plain always reaches both edges of the card */
    var c = side ? w - 24 - 172 * s : Math.min(786 * s, Math.max(w * 0.55, w - 370 * s));
    /* on a phone the picture ends beside the drafts: it goes out in the dots there */
    var end = Math.min(copy - 14, 16 + 785 * s);
    return { x: c - 786 * s, y: Math.max((side ? 40 : 18) - 31 * s, side ? h - 816 * s : -h), s: s, fade: side ? [copy - 110, copy - 16, 456, 560] : [end - 76, end] };
  } });
  /* the sage sits beside the screen he reads, whole down to the hand that writes; nothing is printed under the words */
  scene('sage', { v: '?v=2', from: [0.36, 0.42], frame: function (w, h, top, copy) {
    if (w > 660) {
      var s = Math.min(0.85, Math.max(0.72, (w - 520) / 845)), end = 32 + $('.ui--screen').offsetWidth;
      return { x: Math.max(w - 14 - 836 * s, end - 190 * s), y: 24, s: s, fade: [copy - 110, copy - 24, end - 4, end + 86] };
    }
    var k = Math.min(w / 850, (top + 16) / 660);
    return { x: w * 0.5 - 430 * k, y: 16 - 15 * k, s: k, fade: [top, top + 90] };
  } });
  /* the stone and its name, whole. The glossary stands beside it, or on the lines that time has worn out */
  scene('stele', { from: [0.48, 0.22], frame: function (w, h, top, copy) {
    var side = w > 860, room = side ? $('.ui--glossary').offsetLeft + $('#card-glossary .card__stage').offsetLeft : w;
    var s = side ? Math.min(1.12, (room - 72) / 640) : Math.min((w - 28) / 650, (top + 150) / 480), end = Math.min(copy - 16, 20 + 1162 * s);
    return { x: (side ? room * 0.5 : w * 0.5) - 412 * s, y: (side ? 44 : 22) - 28 * s, s: s, fade: side ? [h - 96, h - 4, room - 30, room - 10] : [end - 94, end] };
  } });
  /* the aqueduct crosses the window and comes out of the paper; the light goes further along it at each step */
  scene('aqueduct', { light: reduced ? null : [0.34, 0.1, 0.4, 1], from: [0.0, 0.3], ratio: 0.08, frame: function (w, h) {
    var phone = w < 700, up = -parseFloat(getComputedStyle($('.flow__plate')).top) || 0, words = $('.flow__title').getBoundingClientRect().top - $('.flow__plate').getBoundingClientRect().top;
    var s = Math.max(w / 1408, (words + 30) / (phone ? 600 : 560));
    return { x: phone ? -60 * s : 0, y: 0, s: s, top: up, fade: phone ? [words - 110, words - 8] : [words - 170, words + 40] };
  } });
  /* the scribe writes over the month: his sleeve comes out of the dark under the title, the scroll ends before the rail */
  scene('scribe', { v: '?v=4', from: [0.8, 0.5], ratio: 0.2, frame: function (w, h) {
    var c = $('.cal').offsetTop, s = w > 700 ? w / 848 : 0.8;
    return { x: w > 700 ? 0 : w - 830 * s, y: w > 700 ? c - 292 * s : c - 330 * s, s: s, fade: [c - 72, c - 2] };
  } });
  /* Hermes looks at the bill, whole: his nose starts right of it, and the bust gets smaller before the bill reaches it */
  scene('hermes', { from: [0.45, 0.45], bg: '#ce0f3d', ink: '#fffafb', frame: function (w, h) {
    var bill = $('.bill'), beside = bill && getComputedStyle(bill).position === 'absolute', s = h / (w < 560 ? 900 : 1060);
    /* under it the bill hides the end of the bust; what passes on its sides goes out in the dots */
    if (!beside) return { x: w < 560 ? w * 0.5 - 436 * s : w - 868 * s - Math.max(0, (w - 760) / 3), y: 14, s: s, fade: [h - 34, h - 4] };
    var edge = bill.offsetLeft + bill.offsetWidth + 20;
    s = Math.min(h / 1060, Math.max(0.5, (w - edge) / 500));
    return { x: Math.max(edge - 208 * s, w - 868 * s - Math.max(0, (w - 760) / 3)), y: Math.max(14, h - 1170 * s), s: s };
  } });

  /* ---------------------------------------------------------------------------------------------------------- */
  /* masthead: transparent at the top of the hero; then it takes the colour of the ground that passes under its middle */
  var mast = $('.mast'), hero = $('.hero');
  (function () {
    if (!mast || !hero) return;
    var grounds = $$('[data-ground]'), ticking = false, now = '';
    function update() {
      ticking = false;
      var y = window.scrollY, line = mast.offsetHeight / 2, ground = 'crimson';
      grounds.forEach(function (el) {
        /* a seam before the ground (--lead) belongs half to it */
        if (el.getBoundingClientRect().top - (parseFloat(el.dataset.lead) || 0) / 2 <= line) ground = el.dataset.ground;
      });
      var open = mast.classList.contains('is-open'), tone = open ? 'paper' : ground;
      if (tone !== now) { now = tone; mast.dataset.on = tone; mast.classList.toggle('is-solid', tone === 'paper'); }
      mast.classList.toggle('is-over', y > 2 || open);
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
    $$('[data-main], #demo').forEach(function (el) { io.observe(el); });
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
      window.glossaMast();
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

  /* run `fn` once when `el` is well in view */
  function onView(el, fn, ratio) {
    if (!el) return;
    var ran = false, io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !ran) { ran = true; io.disconnect(); fn(); } });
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
      if (reduced) { store.forEach(function (r) { r.li.className = ''; }); state.textContent = T.drafted; return; }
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

  /* the review: a native speaker selects the cut button on the live screen, then approves a shorter label with one click */
  (function () {
    var ui = $('[data-demo="review"]');
    if (!ui) return;
    var cur = $('[data-cursor]', ui), target = $('[data-target]', ui), note = $('[data-note]', ui), ok = $('[data-do]', note);
    var longL = $('[data-long]', target), shortL = $('[data-short]', target);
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
    /* the arrow itself shrinks, towards its tip: scaled, its box would take the whole way back with it */
    function tap() { cur.firstElementChild.animate([{ scale: 1 }, { scale: .86 }, { scale: 1 }], { duration: 260, easing: 'ease-out' }); }
    function spots() {
      var u = ui.getBoundingClientRect(), b = target.getBoundingClientRect(), k = ok.getBoundingClientRect();
      var bx = b.left - u.left, by = b.top - u.top;
      return {
        /* inside the screen, top right, where nothing is written */
        rest: [u.width - 66, 24],
        /* the tip on the button's lower edge, left of the label, so it covers nothing */
        btn: [bx + 10, by + b.height + 1],
        /* on the approval, under its word */
        ok: [k.left - u.left + k.width * 0.62, k.top - u.top + k.height - 7]
      };
    }
    function finalState() {
      label(true); target.classList.remove('is-marked'); note.classList.remove('is-hidden');
      ok.classList.add('is-done'); cur.classList.remove('is-on');
    }
    function startState() {
      label(false); note.classList.add('is-hidden'); target.classList.remove('is-marked');
      ok.classList.remove('is-done'); cur.classList.remove('is-on');
    }
    async function play() {
      if (reduced) { finalState(); return; }
      var s = spots();
      place(s.rest[0], s.rest[1]);
      cur.classList.add('is-on');
      await wait(300);
      await glide(s.btn[0], s.btn[1], 1050);
      await wait(150);
      tap();
      target.classList.add('is-marked');
      await wait(450);
      note.classList.remove('is-hidden');
      /* the time to read her note */
      await wait(1300);
      s = spots();
      await glide(s.ok[0], s.ok[1], 500);
      await wait(120);
      tap();
      ok.classList.add('is-down');
      await wait(160);
      ok.classList.remove('is-down');
      ok.classList.add('is-done');
      await wait(80);
      label(true);
      await wait(900);
      cur.classList.remove('is-on');
      target.classList.remove('is-marked');
    }
    if (reduced) finalState(); else startState();
    inRow('b', ui, 'sage', play);
  })();

  /* the glossary: one more term */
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
      if (reduced) { text.nodeValue = word; count.textContent = T.terms(48); return; }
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
    inRow('a', ui, 'stele', play);
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  /* workflow: three scenes in one panel, played in turn; tabs, arrows and a pause button */
  (function () {
    var tabs = $$('.step'), list = $('.steps'), stage = $('#workflow');
    if (!tabs.length || !stage) return;
    var scenes = $$('[data-scene]', stage), live = $('[data-live]', stage), panel = $('#flow-panel');
    var pauseBtn = $('[data-pause]', stage), pauseLabel = $('[data-pause-label]', stage), file = $('[data-file]', stage), result = $('[data-result]', stage), key = $('[data-key]', stage), ui = $('.flow__ui', stage);
    var idx = 0, timer = 0, paused = false, inView = false, run = 0, over = false;
    /* the pause holds the scene where it is */
    var held = [];
    function beat(ms) { return wait(ms).then(function () { if (paused) return new Promise(function (go) { held.push(go); }); }); }
    var READ = 2600, SWAP = 240;   // a scene stays READ after its last change; it leaves in 180 ms, 60 ms of white, then the next one

    /* 24 languages x 4 strings */
    var codes = ['FR', 'DE', 'ES', 'IT', 'PT', 'NL', 'PL', 'SV', 'DA', 'FI', 'NO', 'CS', 'TR', 'EL', 'RO', 'HU', 'UK', 'AR', 'HE', 'HI', 'JA', 'KO', 'ZH', 'TH'];
    var waiting = { KO: 2, TH: 1, HE: 1 };
    var grid = $('[data-grid]', stage), cells = [];
    codes.forEach(function (c) {
      var b = document.createElement('div');
      b.className = 'grid__lang';
      b.innerHTML = '<span class="grid__code">' + c + '</span><span class="grid__sq">' + '<i class="sq sq--empty"></i>'.repeat(4) + '</span>';
      $$('i', b).forEach(function (q, i) { cells.push({ q: q, code: c, i: i }); });
      grid.appendChild(b);
    });
    var lit = $$('[data-hl]', stage), logs = $$('.ship__log li', stage);

    function finalOf(cell) {
      var w = waiting[cell.code];
      return w && cell.i >= 4 - w ? 'sq sq--draft' : 'sq sq--ok';
    }
    /* scene n before it plays, and after */
    function open(n) {
      file.textContent = T.files[n];
      if (n === 0) { lit.forEach(function (b) { b.classList.remove('is-lit'); }); result.textContent = T.found(0); }
      /* the first languages are drafted when the scene opens: never an empty grid */
      if (n === 1) { cells.forEach(function (c, i) { c.q.className = i < 32 ? 'sq sq--draft' : 'sq sq--empty'; }); result.textContent = T.approved(0); }
      if (n === 2) { logs.forEach(function (l) { l.classList.add('is-next'); }); result.textContent = T.approved(21); }
    }
    function settle(n) {
      file.textContent = T.files[n];
      if (n === 0) { lit.forEach(function (b) { b.classList.add('is-lit'); }); result.textContent = T.found(4); }
      if (n === 1) { cells.forEach(function (c) { c.q.className = finalOf(c); }); result.textContent = T.approved(21); }
      if (n === 2) { logs.forEach(function (l) { l.classList.remove('is-next'); }); result.textContent = T.merged; }
    }
    async function animate(n, token) {
      var alive = function () { return token === run; };
      await beat(620);
      if (!alive()) return;
      if (n === 0) {
        for (var i = 0; i < lit.length && alive(); i++) {
          if (i) await beat(520);
          if (!alive()) return;
          lit[i].classList.add('is-lit');
          result.textContent = T.found(i + 1);
        }
      }
      if (n === 1) {
        for (var k = 32; k < cells.length && alive(); k += 4) {
          for (var j = 0; j < 4; j++) cells[k + j].q.className = 'sq sq--draft';
          await beat(28);
        }
        await beat(420);
        var done = 0;
        for (var L = 0; L < codes.length && alive(); L++) {
          for (var m = 0; m < 4; m++) cells[L * 4 + m].q.className = finalOf(cells[L * 4 + m]);
          if (!waiting[codes[L]]) done++;
          result.textContent = T.approved(done);
          await beat(90);
        }
      }
      if (n === 2) {
        for (var a = 0; a < logs.length && alive(); a++) {
          if (a) await beat(620);
          if (!alive()) return;
          logs[a].classList.remove('is-next');
          if (a === 2) result.textContent = T.ready24;
        }
        result.textContent = T.merged;
      }
      if (alive()) { over = true; schedule(); }
    }
    function show(n, user) {
      var from = idx;
      idx = n;
      var token = ++run;
      over = false;
      clearTimeout(timer);
      tabs.forEach(function (t, i) {
        t.setAttribute('aria-selected', i === n ? 'true' : 'false');
        t.tabIndex = i === n ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tabs[n].id);
      if (press.aqueduct) press.aqueduct.light([[0.34, 0.66, 1.3][n], 0.1, 0.4, 1], 1600);
      function turn() { scenes.forEach(function (s, i) { s.classList.toggle('is-on', i === n); }); key.classList.toggle('is-on', n === 1); ui.classList.remove('is-turning'); }
      if (reduced) { turn(); settle(n); live.textContent = T.after[n]; }
      else {
        if (user) live.textContent = T.after[n];
        /* a step picked during the pause shows its result */
        function begin() { if (paused) { settle(n); over = true; } else { open(n); animate(n, token); } }
        if (n === from) { turn(); begin(); }
        else {
          ui.classList.add('is-turning');
          setTimeout(function () { if (token !== run) return; begin(); turn(); }, SWAP);
        }
      }
    }
    function schedule() {
      clearTimeout(timer);
      if (!over || paused || reduced || !inView) return;
      timer = setTimeout(function () { show((idx + 1) % tabs.length); }, READ);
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
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pauseLabel.textContent = paused ? T.play : T.pause;
      if (!paused) held.splice(0).forEach(function (go) { go(); });
      schedule();
    });
    if (reduced) { pauseBtn.hidden = true; settle(0); return; }
    open(0);
    new IntersectionObserver(function (es) {
      var was = inView;
      inView = es[es.length - 1].isIntersecting;
      if (inView && !was && !stage.dataset.started) { stage.dataset.started = '1'; printed('aqueduct').then(function () { if (idx === 0) show(0); }); }
      else schedule();
    }, { threshold: 0.5 }).observe(panel);
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  /* a cell turns to paper: the front is a strip of the page's own dots that moves by whole cells of the screen (6 px), so each
     dot grows where it stands; it follows the way the language is read (`back`: from right to left). The style sheet hangs
     the strip on the edge of the cell, so it moves exactly like the paper behind it, whatever the width of the cell */
  var finals = [];
  function toPaper(li, name, ms, back) {
    if (reduced) { li.classList.add('is-ok'); return Promise.resolve(); }
    var ok = document.createElement('span'), inside = document.createElement('span'), copy = name.cloneNode(true), front = document.createElement('i');
    ok.className = 'tongue__ok'; inside.className = 'tongue__in'; front.className = 'tongue__front' + (back ? ' is-back' : '');
    inside.appendChild(copy); ok.appendChild(inside); li.append(front, ok);
    var way = back ? -1 : 1, go = Math.ceil((li.offsetWidth + 72) / 6) * 6, opts = { duration: ms, easing: 'steps(' + go / 6 + ')', fill: 'both' };
    ok.animate([{ transform: 'translateX(' + -way * go + 'px)' }, { transform: 'none' }], opts);
    inside.animate([{ transform: 'translateX(' + way * go + 'px)' }, { transform: 'none' }], opts);
    return front.animate([{ transform: 'translateX(' + -way * go + 'px)' }, { transform: 'none' }], opts).finished.then(function () {
      li.classList.add('is-ok');
      ok.remove(); front.remove();
    });
  }

  /* the wall: every language waits in crimson, then turns to paper as it is approved. Three languages still wait when the
     wall comes to rest */
  (function () {
    var wall = $('[data-wall]'), count = $('[data-count-wall]'), said = $('[data-count-said]');
    if (!wall || reduced || twin || !wall.animate) return;
    var tongues = $$('.tongue.is-ok', wall), total = tongues.length;
    tongues.forEach(function (li) { li.classList.remove('is-ok'); });
    function tell(n) { if (reduced) n = total; count.textContent = n; said.textContent = T.wall(n); }
    tell(0);
    finals.push(function () { tongues.forEach(function (li) { li.classList.add('is-ok'); }); tell(total); });
    function approve(li) { return toPaper(li, $('.tongue__name', li), 620, /^(ar|he)$/.test(li.dataset.code)); }
    /* not in reading order: approvals come in as reviewers answer */
    var order = tongues.map(function (li, i) { return { li: li, k: (i * 0.618034) % 1 + i / total * 0.9 }; }).sort(function (a, b) { return a.k - b.k; });
    onView(wall, async function () {
      var n = 0;
      await wait(200);
      for (var i = 0; i < order.length; i++) {
        approve(order[i].li).then(function () { tell(++n); });
        await wait(i < 3 ? 260 : 110);
      }
    }, window.innerWidth < 700 ? 0.22 : 0.45);
  })();

  /* the month: the 8th turns to paper, then the days go by in crimson, one every 95 ms, until the translations come back */
  (function () {
    var cal = $('[data-cal]');
    if (!cal || reduced || twin || !cal.animate) return;
    var ends = $$('.cal__d.is-ok', cal), says = $$('.cal__say', cal), weeks = $$('.cal__bars i', cal), DAY = 95;
    cal.classList.add('is-ready');
    ends.forEach(function (d) { d.classList.remove('is-ok'); });
    function merge(i) { says[i].classList.add('is-said'); return toPaper(ends[i], $('b', ends[i]), 380); }
    /* one week of waiting, at the pace of the days it holds */
    function passes(bar) {
      if (reduced) return Promise.resolve();
      var w = bar.offsetWidth, run = document.createElement('b'), go = Math.ceil((w + 72) / 6) * 6;
      run.className = 'cal__run';
      bar.appendChild(run);
      return run.animate([{ transform: 'translateX(' + -go + 'px)' }, { transform: 'none' }], { duration: go / (cal.offsetWidth / 7) * DAY, easing: 'steps(' + go / 6 + ')', fill: 'both' }).finished;
    }
    onView($('.cal__grid', cal), async function () {
      await wait(350);
      await merge(0);
      await wait(500);
      for (var i = 0; i < weeks.length; i++) {
        var gone = passes(weeks[i]);
        /* the next week starts when the front reaches the end of the line, while its last dots leave */
        if (i < weeks.length - 1) await wait(weeks[i].offsetWidth / (cal.offsetWidth / 7) * DAY); else await gone;
      }
      await merge(1);
      cal.classList.remove('is-ready');
      $$('.cal__run', cal).forEach(function (b) { b.remove(); });
    }, 0.4);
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
    var input = $('#demo-email'), msg = $('#demo-msg'), first = msg.textContent, MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    /* the buttons of the page lead here: the field takes the focus on arrival, and the action that was asked for leads */
    $$('a[href="#demo"]').forEach(function (a) {
      a.addEventListener('click', function () {
        form.classList.toggle('wants-demo', a.matches('.btn--second, .link'));
        var ok = false;
        function arrive() { if (ok) return; ok = true; removeEventListener('scrollend', arrive); input.focus({ preventScroll: true }); }
        addEventListener('scrollend', arrive);
        setTimeout(arrive, 1400);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!MAIL.test(v)) {
        input.setAttribute('aria-invalid', 'true');
        msg.textContent = T.emailWrong;
        input.focus();
        /* over an open keyboard, the answer may be off the screen */
        msg.scrollIntoView({ block: 'nearest' });
        return;
      }
      input.removeAttribute('aria-invalid');
      msg.textContent = T.emailDone;
    });
    /* the error leaves as soon as the address is right */
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') !== 'true' || !MAIL.test(input.value.trim())) return;
      input.removeAttribute('aria-invalid');
      msg.textContent = first;
    });
  })();

  /* ---------------------------------------------------------------------------------------------------------- */
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function (e) {
      reduced = e.matches;
      root.classList.toggle('reduced', reduced);
      screens.forEach(function (s) { s.reduced = reduced; });
      if (reduced) finals.forEach(function (end) { end(); });
    });
  }
})();
