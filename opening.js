/* The opening, « Le relais »: the Work page is built in one take, by one hand that changes names.
   Edited directly (since 2026-12-26; the one before it, « L’équipe », is in the history up to 7d2c953).

   Type types the name, very large, in the page's own header, seen from close. The camera pulls back: the name was in
   its place all along. Motion draws a cover, draws it back by its corner and throws it: it bends onto the reel, the strip
   runs out of its two edges, turns and lands on the first project. The page's texts open from top to bottom while the
   hand goes down with them. Color presses the button, the coral floods it from the point pressed. Martin goes to the
   line under the reel and turns it into the way to use it. Then the hand is the visitor's (« You »): it joins their
   pointer, or the reel when there is none.

   The rule of the score: one thing moves at a time. There is one marker on the screen (a caret with its flag, then an
   arrow with its name), it never leaves it, and a step starts when the one before it has landed (outils of the review:
   design/portfolio/ouverture-2). Where two things move together it is one gesture: the camera and the hand it carries,
   the strip and the hand that throws it, the texts and the hand that opens them.

   Every step is a function of one virtual clock (vt): a click only makes the clock run faster, Escape jumps to the end,
   and frozen-clock films are frame-exact. What the opening touches, all restored at the end: html.op-wip, the header's
   transform and its two texts' clip-paths, the reel (HOLD, morph, span, first, hold, light, lift), and the inline
   translate, clip-path and opacity of the texts it uncovers. */
(function () {
  'use strict';
  const say = window.I18N.t;   // the page's two languages (i18n.js)

  /* ---------- Small tools ---------- */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const seg = (t, w) => clamp((t - w[0]) / (w[1] - w[0]), 0, 1);
  const jerk = (t) => t * t * t * (t * (t * 6 - 15) + 10);          // minimum jerk: the stroke of a hand
  const s5 = (w, x) => jerk(seg(x, w));
  function bezier(x1, y1, x2, y2) {
    const f = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0, hi = 1;
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (f(m, x1, x2) < x) lo = m; else hi = m; }
      return f((lo + hi) / 2, y1, y2);
    };
  }
  // a critically damped spring that lands exactly at the end of its window (transitions.js, spr): a = its first push
  function spring(x, a = 0, K = 9) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const f = (y) => 1 - (1 + K * (1 - a) * y) * Math.exp(-K * y);
    return f(x) / f(1);
  }
  // from p0 at speed v0 to p1 at rest, in T: position, speed and acceleration are all continuous at the end
  function glide(p0, v0, p1, T, t) {
    const x = clamp(t / T, 0, 1), d = p1 - p0, v = v0 * T;
    return p0 + v * x + (10 * d - 6 * v) * x ** 3 + (-15 * d + 8 * v) * x ** 4 + (6 * d - 3 * v) * x ** 5;
  }
  const CAMERA = bezier(0.62, 0, 0.12, 1);     // the pull-back: it leaves with weight, and lands for a long time
  const DRAW = bezier(0.4, 0, 0.18, 1);        // the cover drawn: a decided stroke
  const BEND = bezier(0.45, 0, 0.3, 1);        // the cover bending onto the reel
  const RUN = bezier(0.3, 0, 0.5, 1);          // the strip running out of the cover's edges
  const tidy = (el) => { if (el && !el.getAttribute('style')) el.removeAttribute('style'); };   // no empty style="" left

  /* ---------- Reduced motion: the page finished at once, one line credits the team for a moment ---------- */
  function credit(ctx) {
    const html = document.documentElement;
    const line = document.createElement('p');
    line.className = 'op-credit';
    line.setAttribute('aria-hidden', 'true');
    line.textContent = say('I built this page with my agents: Type, Motion and Color.');
    // the reel's hint gives its line to the credit from the first frame (no hint that shows, then goes)
    if (ctx.geom().mode !== 'phone') html.classList.add('op-rm', 'op-rm-hide');
    ctx.mounted.then(() => {
      const hint = document.getElementById('wHint');
      const g = ctx.geom();
      document.body.appendChild(line);
      if (hint && getComputedStyle(hint).display !== 'none') {
        const r = hint.getBoundingClientRect();
        line.style.left = (r.left + r.width / 2).toFixed(1) + 'px';
        line.style.top = (r.top + (r.height - 21) / 2).toFixed(1) + 'px';
      } else {
        html.classList.remove('op-rm', 'op-rm-hide');
        // phone: between the reel and the project, wrapped if it must
        line.style.top = (g.vh * 0.6 + 4).toFixed(1) + 'px';
        line.style.whiteSpace = 'normal';
        line.style.width = Math.min(g.vw - 32, 360) + 'px';
      }
      requestAnimationFrame(() => line.classList.add('is-on'));
      setTimeout(() => {
        line.classList.remove('is-on');
        html.classList.remove('op-rm-hide');
        setTimeout(() => { line.remove(); html.classList.remove('op-rm'); }, 260);
      }, 2600);
    });
  }

  /* ---------- The take ---------- */
  function play(ctx) {
    const A = window.__APP;
    const html = document.documentElement;
    const chrome = document.getElementById('chrome');
    const brand = chrome && chrome.querySelector('.brand');
    const bName = brand && brand.querySelector('b'), bRole = brand && brand.querySelector('span');
    if (ctx.reduce || !A || !bName) {
      html.classList.remove('op-boot');
      credit(ctx);
      return Promise.resolve({ from: 0 });
    }
    const R = ctx.reel();
    const g0 = ctx.geom();
    const PHONE = g0.mode === 'phone';
    const MOUSE = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const j = Math.round(A.W.rest);
    const FR = j * A.F + A.GATE;                     // the frame that rests in the gate
    const TURN = 2;                                  // the throw: two projects run past before the reel lands
    const FT = FR + TURN * A.F;                      // the cover that is drawn, then thrown
    const RIBBON = 1.4;                              // the strip leaves the cover in its own plane, and winds from there (frames)

    html.classList.add('op-wip');                    // nothing of the page shows yet, but the header, from close
    html.classList.remove('op-boot');
    ctx.entrance({ from: 0, o0: 1 });                // the reel will be in place when the page takes it back
    let held = false;
    const layerOf = (f) => ((f % R.N) + R.N) % R.N;
    if (R) {
      R.first = layerOf(FT);                         // this cover is fetched before the others (reel.js)
      R.layout({ vw: g0.vw, vh: g0.vh, cx: g0.cx, cy: g0.cy, R: g0.R, fade: g0.fade, dpr: g0.dpr });
      A.HOLD.reel = true; A.HOLD.e = j; held = true;
      R.blur = 0; R.zoom = 1; R.hold = false;
      R.span = [FT, FT];                             // no strip yet
      R.morph = { frame: FT, k: 1, rect: [0, 0, 1, 1], others: 1, crop: [0, 0, 1, 1], ribbon: RIBBON };
    }

    /* The layer: the marker, the frame of the cover, the line under the reel, the button's coral. */
    const layer = ctx.layer('op-take');
    layer.setAttribute('aria-label', say('Introduction: my agents Type, Motion and Color build this page, then hand it to you. Click or press Enter to speed it up, Escape to go straight to the work.'));
    const NAMES = [['type', say('Type')], ['motion', say('Motion')], ['color', say('Color')], ['martin', 'Martin'], ['you', say('You')]];
    layer.innerHTML = `
      <svg class="op-frame" aria-hidden="true"><polygon/><rect width="8" height="8"/><rect width="8" height="8"/><rect width="8" height="8"/><rect width="8" height="8"/></svg>
      <p class="op-line" aria-hidden="true"><span>${say('My agents and I are building this page.')}</span></p>
      <div class="op-mark" aria-hidden="true">
        <i class="op-caret"></i>
        <svg class="op-arrow" viewBox="0 0 22 22"><path d="M2 2 17.6 8.2 10.2 10.2 8.2 17.6Z"/></svg>
        <div class="op-tag"><i class="op-tag__ink"></i><i class="op-tag__paint is-martin"></i><i class="op-tag__paint is-you"></i>${NAMES.map(([k, n]) => `<span class="is-${k}">${n}</span>`).join('')}</div>
      </div>`;
    const $ = (s) => layer.querySelector(s);
    const frameSvg = $('.op-frame'), poly = $('polygon'), knobs = [...layer.querySelectorAll('.op-frame rect')];
    const line = $('.op-line'), lineIn = $('.op-line span');
    const mark = $('.op-mark'), caret = $('.op-caret'), arrow = $('.op-arrow'), tag = $('.op-tag');
    const paintM = $('.is-martin'), paintY = $('.is-you');
    const words = [...tag.querySelectorAll('span')];

    /* ---------- The score (virtual ms) ---------- */
    const S = {};
    const nName = [...bName.textContent].length;
    const ROLE_ON = !!(bRole && bRole.textContent && getComputedStyle(bRole).display !== 'none');
    const nRole = ROLE_ON ? [...bRole.textContent].length : 0;
    S.caretIn = [0, 200]; S.tagIn = [80, 340]; S.lineIn = [110, 370];
    // 1. Type
    S.name = [380, 380 + nName * 40];
    S.role = [S.name[1] + 50, S.name[1] + 50 + nRole * 16];
    S.typed = ROLE_ON ? S.role[1] : S.name[1];
    // 2. the camera pulls back, and carries the hand to the corner of the cover
    S.morph = [S.typed + 110, S.typed + 250];                    // the caret folds into an arrow
    S.camera = [S.morph[1] - 60, S.morph[1] + 760];
    S.toCover = [S.camera[0] + 20, S.camera[0] + 740];
    S.isMotion = [S.toCover[1] - 180, S.toCover[1] + 50];
    // 3. Motion draws the cover, then throws it
    S.draw = [S.isMotion[1] + 20, S.isMotion[1] + 580];          // once the camera is at rest
    S.grip = [S.draw[1] + 40, S.draw[1] + 210];                  // it draws back a little first: every throw does
    S.throw = [S.grip[1], S.grip[1] + 980];
    S.bend = [S.throw[0], S.throw[0] + 500];                     // wound by the time its far end goes round
    S.run = [S.throw[0], S.throw[0] + 860];                      // the strip runs out of the cover's left edge, where the throw pulls it from,
    S.runR = [S.throw[0] + 340, S.throw[0] + 900];               // then out of the right one, once it has gone round the back
    S.letGo = S.throw[0] + 130;                                  // the cover leaves the hand as it gathers speed; the hand goes on, and stops
    S.carry = 430;
    S.light = [S.throw[0], S.throw[0] + 180, S.throw[0] + 430, S.throw[0] + 860];      // the print catches the light while it bends and runs
    S.lift = [S.grip[0], S.throw[0] + 220, S.throw[0] + 470, S.throw[0] + 940];        // off the page, then gone round the coil
    // 4. the reel is at rest: the texts open from top to bottom, and the hand goes down with them, to the button
    S.texts = [S.throw[1] - 160, S.throw[1] + 460];
    S.toButton = [S.texts[0] - 20, S.texts[0] + 540];
    // 5. Color
    S.isColor = [S.toButton[1] - 180, S.toButton[1] + 50];
    S.press = Math.max(S.isColor[1], S.texts[1] - 150);
    S.flood = [S.press + 60, S.press + 520];
    // 6. the coral runs on into the name: Martin goes to the line under the reel, and turns it into the hint
    S.isMartin = [S.flood[1] - 170, S.flood[1] + 60];
    S.coral = [S.isMartin[0] - 90, S.isMartin[0] + 110];         // the plate is coral before the name is on it
    // 7. the hand is the visitor's: it goes to their pointer, or onto the reel, which waits to be turned
    S.isYou = [0, 0];
    const ending = (hintOn) => {                                 // no line to turn into the hint: Martin goes straight to the last step
      S.toHint = [S.flood[1] - 60, S.flood[1] + 370];
      S.sign = hintOn ? S.toHint[1] - 100 : S.isMartin[1];       // it presses as it arrives
      S.hint = [S.sign + 50, S.sign + 340];
      S.isYou[0] = hintOn ? S.hint[1] - 90 : S.isMartin[1] + 160; S.isYou[1] = S.isYou[0] + 230;
      S.toYou = [S.isYou[0] + 90, S.isYou[0] + 610];
      S.out = [S.toYou[1] + 60, S.toYou[1] + 280];
      S.end = S.out[1] + 20;
    };
    ending(true);
    const CHANGES = [S.isMotion, S.isColor, S.isMartin, S.isYou];

    /* ---------- Geometry (measured once, and again after a resize) ---------- */
    const G = { ok: false };
    let btn = null, hint = null, coral = null, texts = [];
    const ENDS = (el) => {   // the right edge of each letter, from the left of its text, in the header's own pixels
      const node = el.firstChild, r = document.createRange(), box = el.getBoundingClientRect(), out = [0];
      for (let i = 0; i < node.length; i++) { r.setStart(node, i); r.setEnd(node, i + 1); out.push(r.getBoundingClientRect().right - box.left); }
      return out;
    };
    function measure() {
      const g = ctx.geom();
      G.vw = g.vw; G.vh = g.vh;
      chrome.style.transform = 'none';
      const k = clamp(g.vw / 1440, 1, 1.25);
      G.k = PHONE ? 0.9 : k;
      layer.style.setProperty('--op-s', G.k.toFixed(3));
      // the header's line, and the camera on it: the line fills the screen between two equal margins
      const n = bName.getBoundingClientRect(), r = ROLE_ON ? bRole.getBoundingClientRect() : n;
      G.name = { x: n.left, y: n.top, w: n.width, h: n.height, ends: ENDS(bName) };
      G.role = { x: r.left, y: r.top, w: r.width, h: r.height, ends: ROLE_ON ? ENDS(bRole) : [0] };
      const x0 = Math.min(n.left, r.left), x1 = Math.max(n.right, r.right), y0 = Math.min(n.top, r.top), y1 = Math.max(n.bottom, r.bottom);
      const edge = Math.max(g.vw * 0.07, 20);
      G.S = clamp((g.vw - 2 * edge) / (x1 - x0), 1.5, 9);
      // one fixed point for the whole move (the page is seen through a lens that only changes its distance)
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, tx = g.vw / 2, ty = g.vh * 0.47;
      G.F = { x: cx + (tx - cx) / (1 - G.S), y: cy + (ty - cy) / (1 - G.S) };
      // the cover, flat, where the reel's gate will be
      const h = Math.min(g.vh * (PHONE ? 0.3 : 0.5), (g.vw - (PHONE ? 48 : 96)) * 0.75, g.R * 1.5), w = h * 4 / 3;
      G.flat = [Math.round(g.cx - w / 2), Math.round(g.cy - h / 2), Math.round(w), Math.round(h)];
      // the page's texts: each opens in its own window
      btn = document.querySelector('.w-cta .btn--accent');
      hint = document.getElementById('wHint');
      // the line sits where the hint will be, and rolls into it, if it has the room there; if not it leaves before the texts
      const shown = !!hint && getComputedStyle(hint).display !== 'none';
      const lb = line.getBoundingClientRect(), hb = shown ? hint.getBoundingClientRect() : null;
      G.hintOn = shown && [...document.querySelectorAll('.w-count, .w-cta .btn')].every((el) => {
        const b = el.getBoundingClientRect(), m = hb.left + hb.width / 2;
        return !b.width || b.left > m + lb.width / 2 + 16 || b.right < m - lb.width / 2 - 16;
      });
      if (vt < S.flood[0]) ending(G.hintOn);
      const pick = [...document.querySelectorAll('.w-say, .w-meta__row, .w-count, .w-cta .btn, .w-flat')];
      if (shown && !G.hintOn) pick.push(hint);
      document.querySelectorAll('.w-item').forEach((it) => {
        if (it.classList.contains('is-gate')) pick.push(it.querySelector('.w-cat'), it.querySelector('.w-title'), it.querySelector('.w-more'));
        else if (+it.style.opacity > 0.01) pick.push(it.querySelector('.w-title'));
      });
      const keep = new Set(pick);
      texts.forEach((t) => { if (!keep.has(t.el)) clear(t.el); });
      const seen = pick.filter((el) => el && el.getClientRects().length).map((el) => {
        el.style.translate = 'none'; el.style.opacity = '';
        const b = el.getBoundingClientRect();
        return { el, y: b.top, h: b.height, o: +getComputedStyle(el).opacity, from: b.height > 40 && b.height < 90 ? 0.46 : 0.3, last: '' };
      }).sort((a, b) => a.y - b.y);
      // the wave goes down the page: a text starts when it reaches its top
      const top = seen.length ? seen[0].y : 0, bot = seen.length ? seen[seen.length - 1].y : 1;
      seen.forEach((t) => { t.at = (t.y - top) / Math.max(1, bot - top); });
      texts = seen;
      G.btn = btn ? btn.getBoundingClientRect() : { left: g.vw / 2, top: g.vh * 0.9, right: g.vw / 2, bottom: g.vh * 0.9, width: 0, height: 0 };
      // where the button is pressed: low on it, but the name under the arrow stays on the screen
      G.tagH = tag.offsetHeight;
      G.press = { x: G.btn.right - 15 * G.k, y: Math.max(G.btn.top + 4, Math.min(G.btn.top + G.btn.height * 0.62, g.vh - 5 - 24 * G.k - G.tagH)) };
      // where Martin stands to turn the line into the hint, and where the hand leaves when there is no pointer: on the reel
      G.sign = G.hintOn ? { x: Math.max(hb.right, hb.left + hb.width / 2 + lb.width / 2) + 8 * G.k, y: Math.min(hb.top + hb.height * 0.62, g.vh - 5 - 24 * G.k - G.tagH) } : null;
      G.mid = { x: Math.round(g.cx), y: Math.round(g.cy + G.flat[3] * 0.31) };
      // the button's coral: the finished button itself, laid over the empty one and cut to a circle that grows
      if (coral) coral.remove();
      if (btn) {
        coral = btn.cloneNode(true);
        coral.removeAttribute('href'); coral.classList.add('op-coral');
        coral.style.cssText = `left:${G.btn.left}px;top:${G.btn.top}px;width:${G.btn.width}px;height:${G.btn.height}px;`;
        const px = G.press.x - G.btn.left, py = G.press.y - G.btn.top;
        G.flood = { x: px, y: py, r: Math.hypot(Math.max(px, G.btn.width - px), Math.max(py, G.btn.height - py)) + 2 };
        layer.insertBefore(coral, mark);
        coral.style.clipPath = `circle(0 at ${px}px ${py}px)`;
      }
      let lx = g.vw / 2 - lb.width / 2, ly = g.vh - lb.height - 32;
      if (G.hintOn) { lx = hb.left + hb.width / 2 - lb.width / 2; ly = hb.top + (hb.height - lb.height) / 2; G.hintH = hb.height; }
      line.style.transform = `translate(${Math.round(lx)}px, ${Math.round(ly)}px)`;
      G.lineH = lb.height;
      G.words = words.map((w2) => w2.offsetWidth);
      last.key = '';
      G.ok = true;
    }
    const clear = (el) => { el.style.translate = ''; el.style.clipPath = ''; el.style.opacity = ''; tidy(el); };

    /* ---------- The camera and the typed line ---------- */
    const camK = (vt) => Math.pow(G.S, 1 - CAMERA(seg(vt, S.camera)));   // the distance runs on a logarithmic scale: one steady pull
    const seen = (p, k) => ({ x: G.F.x + (p.x - G.F.x) * k, y: G.F.y + (p.y - G.F.y) * k });
    // a letter comes whole, as its key goes down, and the caret slides past it
    function typedX(ends, w, vt) {
      const n = ends.length - 1, u = seg(vt, w) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i;
      if (n < 1) return 0;
      return mix(ends[i], ends[i + 1], jerk(Math.min(1, f / 0.6)));
    }
    const typedTo = (ends, w, vt) => ends[Math.min(ends.length - 1, Math.ceil(seg(vt, w) * (ends.length - 1)))];
    const last = { key: '', n: '', r: '', cam: '' };
    function drawHeader(vt) {
      const k = camK(vt), done = vt >= S.camera[1];
      const t = done ? '' : `matrix(${k.toFixed(5)}, 0, 0, ${k.toFixed(5)}, ${(G.F.x * (1 - k)).toFixed(3)}, ${(G.F.y * (1 - k)).toFixed(3)})`;
      if (t !== last.cam) { chrome.style.transform = t; last.cam = t; }
      const xn = typedX(G.name.ends, S.name, vt), xr = ROLE_ON ? typedX(G.role.ends, S.role, vt) : 0;
      const n = vt >= S.name[1] ? '' : `inset(-30% ${(G.name.w - typedTo(G.name.ends, S.name, vt)).toFixed(2)}px -30% -2px)`;
      const r = vt >= S.role[1] || !ROLE_ON ? '' : `inset(-30% ${vt < S.role[0] ? '100%' : (G.role.w - typedTo(G.role.ends, S.role, vt)).toFixed(2) + 'px'} -30% -2px)`;
      if (n !== last.n) { bName.style.clipPath = n; last.n = n; }
      if (r !== last.r) { if (bRole) bRole.style.clipPath = r; last.r = r; }
      // the foot of the caret, on the screen
      let x, y;
      if (vt < S.name[1] || !ROLE_ON) { x = G.name.x + xn; y = G.name.y + G.name.h; }
      else if (vt < S.role[0]) {
        const q = s5([S.name[1], S.role[0]], vt);
        x = mix(G.name.x + G.name.w, G.role.x, q); y = mix(G.name.y + G.name.h, G.role.y + G.role.h, q);
      } else { x = G.role.x + xr; y = G.role.y + G.role.h; }
      G.foot = seen({ x: x + 0.6, y: y }, k);
      G.caretH = (vt < S.name[1] || !ROLE_ON ? G.name.h : mix(G.name.h, G.role.h, s5([S.name[1], S.role[0]], vt))) * k;
    }

    /* ---------- The cover and the strip ---------- */
    // a throw: it takes off from rest, is at its fastest at a fifth of the way, and lands without creeping;
    // it goes a hair too far (1 %) and falls back into the gate, as a heavy reel does
    const thrown = (vt) => { const t = vt - S.throw[0], w = Math.PI / 660, a = w * 1.466; return t <= 0 ? 0 : 1 - Math.exp(-a * t) * (Math.cos(w * t) + a / w * Math.sin(w * t)) * (1 - s5([S.throw[0] + 700, S.throw[1]], vt)); };
    const hump = (w, vt) => s5([w[0], w[1]], vt) * (1 - s5([w[2], w[3]], vt));
    const posAt = (vt) => FT - TURN * A.F * thrown(vt);
    const bendAt = (vt) => 1 - BEND(seg(vt, S.bend));
    const gripAt = (vt) => s5(S.grip, vt) * (1 - s5([S.throw[0], S.throw[0] + 160], vt));
    function rectAt(vt) {
      const [x, y, w, h] = G.flat, g = 0.02 * gripAt(vt), u = seg(vt, [S.throw[0], S.throw[0] + 320]);
      const dx = w * (0.24 * u * u - 0.055 * s5(S.grip, vt)), dy = h * (0.05 * u * u - 0.02 * s5(S.grip, vt));      // drawn back, then flung
      return [x + w * g / 2 + dx, y + h * g / 2 + dy, w * (1 - g), h * (1 - g)];
    }
    // the hand's stroke across the cover: its width leads its height a little, as a hand does
    const strokeAt = (vt) => { const u = seg(vt, S.draw); return { x: DRAW(u), y: mix(DRAW(u), jerk(u), 0.35) }; };
    // a point of the drawn cover (s along, v across) on the screen, wherever the cover is between flat and wound
    function coverPt(s, v, vt) {
      const c = R.project(FT - posAt(vt) - 0.5 + s, v), r = rectAt(vt), k = bendAt(vt);
      return { x: mix(c.x, r[0] + s * r[2], k), y: mix(c.y, r[1] + (1 - v) / 2 * r[3], k) };
    }
    let lastPos = NaN, lastNow = 0, lastReel = '';
    function drawReel(vt, now) {
      if (!R || !held || !R.L) return;
      const q = strokeAt(vt), k = bendAt(vt), pos = posAt(vt), r = rectAt(vt);
      const dt = lastNow ? (now - lastNow) / 1000 : 0;
      const v = dt > 0 && Number.isFinite(lastPos) ? Math.abs(pos - lastPos) / dt : 0;
      lastNow = now;
      const drawn = vt >= S.draw[0];
      const m = R.morph;
      m.k = k;
      if (vt < S.draw[1]) { m.rect = [r[0], r[1], Math.max(0.01, r[2] * q.x), Math.max(0.01, r[3] * q.y)]; m.crop = [0, 0, Math.max(1e-4, q.x), Math.max(1e-4, q.y)]; }
      else { m.rect = r; m.crop = [0, 0, 1, 1]; }
      if (k <= 0) m.frame = -1e6;                    // wholly on the reel: a cover like the others
      else m.frame = FT;
      const out = 11 * RUN(seg(vt, S.run)), outR = 11 * RUN(seg(vt, S.runR));
      R.span = vt >= S.runR[1] ? [-1e6, 1e6] : drawn ? [FT - out, FT + 1 + outR] : [FT, FT];
      R.soft = vt >= S.runR[1] || vt < S.throw[0] ? [0, 0] : [Math.min(0.9, out * 0.75), Math.min(0.9, outR * 0.75)];      // the strip comes out of the light, not out of scissors
      // the shutter opens as the cover leaves (it is drawn sharp until then)
      R.blur = Math.min(0.15, v * A.SHUTTER) * s5([S.throw[0] + 60, S.throw[0] + 260], vt);
      R.light = hump(S.light, vt); R.lift = hump(S.lift, vt);
      R.hold = vt >= S.name[0] - 60 && vt < S.throw[1] && !(vt < S.draw[0] && !allHere());
      const key = [vt < S.draw[0] ? 0 : vt < S.throw[0] ? q.x.toFixed(4) + gripAt(vt).toFixed(4) : 1, pos.toFixed(5), k.toFixed(4), out.toFixed(3), outR.toFixed(3), R.blur.toFixed(4), R.light.toFixed(3), R.lift.toFixed(3)].join();
      if (key !== lastReel || R.dirty) R.render(pos);
      lastReel = key; lastPos = pos;
    }
    const allHere = () => !R || (!R.queue.length && R.loaded >= R.N);
    function releaseReel() {
      if (!held) return;
      held = false;
      A.HOLD.reel = false; A.HOLD.e = null;
      R.span = [-1e6, 1e6]; R.soft = [0, 0];
      R.morph = { frame: -1e6, k: 0, rect: [0, 0, 1, 1], others: 1, crop: [0, 0, 1, 1], ribbon: 0 };
      R.blur = 0; R.zoom = 1; R.light = 0; R.lift = 0; R.hold = false; R.dirty = true;
      // the wheel or a key turned the reel under the opening: it leaves from the gate, at rest, towards its target
      if (rushed && A.W) { A.W.eased = j; A.W.vel = 0; }
    }
    let frameKey = '';
    function drawFrame(vt) {
      const o = R && vt >= S.draw[0] ? 1 - s5([S.throw[0], S.throw[0] + 140], vt) : 0;
      let q = null;
      if (o > 0) {
        const r = rectAt(vt), s = vt < S.draw[1] ? strokeAt(vt) : { x: 1, y: 1 };
        q = vt < S.throw[0] ? [[r[0], r[1]], [r[0] + r[2] * s.x, r[1]], [r[0] + r[2] * s.x, r[1] + r[3] * s.y], [r[0], r[1] + r[3] * s.y]]
          : [coverPt(0, 1, vt), coverPt(1, 1, vt), coverPt(1, -1, vt), coverPt(0, -1, vt)].map((p) => [p.x, p.y]);
      }
      const key = o.toFixed(3) + (q ? q.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') : '');
      if (key === frameKey) return;
      frameKey = key;
      frameSvg.style.opacity = o.toFixed(3);
      if (!q) return;
      poly.setAttribute('points', q.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '));
      knobs.forEach((h, i) => { h.setAttribute('x', (q[i][0] - 4).toFixed(1)); h.setAttribute('y', (q[i][1] - 4).toFixed(1)); });
    }

    /* ---------- The page's texts: a window opens on each, downwards, as the text rises into place ---------- */
    const WAVE = 0.42;                               // the share of the time the wave takes to go down the page
    function drawTexts(vt) {
      const u = seg(vt, S.texts);
      for (const t of texts) {
        const p = spring(clamp((u - t.at * WAVE) / (1 - WAVE), 0, 1), 0.5, 7);
        const d = Math.min(t.h, 22);
        const key = p >= 1 ? 'in' : p.toFixed(4);
        if (key === t.last) continue;
        t.last = key;
        if (p >= 1) { t.el.style.translate = ''; t.el.style.clipPath = ''; t.el.style.opacity = ''; continue; }
        t.el.style.translate = `0 ${(d * (1 - p)).toFixed(2)}px`;
        t.el.style.opacity = (t.o * clamp((p - t.from) / 0.35, 0, 1)).toFixed(3);      // the first sliver of a line is not a row of dashes
        t.el.style.clipPath = p <= 0 ? 'inset(50%)' : `inset(-8px -8px ${((1 - p) * (t.h + d) - 8 * p).toFixed(2)}px -8px)`;
      }
    }

    /* ---------- Color: the coral floods the button from the point pressed ---------- */
    let floodKey = '', btnKey = '';
    const pressAt = (vt, t) => { const d = vt - t; return d <= 0 || d >= 240 ? 0 : d < 80 ? jerk(d / 80) : 1 - jerk((d - 80) / 160); };
    function drawButton(vt) {
      if (!btn || !coral) return;
      const f = 1 - Math.pow(1 - Math.pow(seg(vt, S.flood), 1.35), 2.3), r = mix(0, G.flood.r, f);      // it spreads from the point, fast then slower
      const k = r.toFixed(2);
      if (k !== floodKey) { floodKey = k; coral.style.clipPath = f >= 1 ? 'none' : `circle(${k}px at ${G.flood.x}px ${G.flood.y}px)`; html.classList.toggle('op-full', f >= 1); coral.style.visibility = f >= 1 ? 'hidden' : ''; }
      const p = (1 - 0.035 * pressAt(vt, S.press)).toFixed(4);
      if (p !== btnKey) { btnKey = p; btn.style.scale = coral.style.scale = p === '1.0000' ? '' : p; }
    }

    /* ---------- The line under the reel, then the hint in its place: one roll in one window ---------- */
    let lineKey = '';
    function drawLine(vt) {
      const a = spring(seg(vt, S.lineIn), 0.4, 7);
      const w = G.hintOn ? S.hint : [S.texts[0] - 260, S.texts[0]];   // no hint, or no room on its line: this one leaves before the texts
      const d = w[1] - w[0], b0 = s5(G.hintOn ? [w[0], w[0] + d * 0.55] : w, vt), b = s5([w[0] + d * 0.45, w[1]], vt);      // the line is out before the hint is in
      const key = a.toFixed(3) + b0.toFixed(3) + b.toFixed(3);
      if (key === lineKey) return;
      lineKey = key;
      lineIn.style.transform = `translateY(${((1 - a) * 110 - b0 * 110).toFixed(2)}%)`;
      if (!G.hintOn) return;
      const H = G.hintH + 6;
      if (b >= 1) { hint.style.translate = ''; hint.style.clipPath = ''; }
      else { hint.style.translate = `0 ${(H * (1 - b)).toFixed(2)}px`; hint.style.clipPath = `inset(0 0 ${(H * (1 - b)).toFixed(2)}px 0)`; }
    }

    /* ---------- The marker ---------- */
    let you = null, aim = null, aimAt = 0, rel = null;
    const bow = (a, b, u, bend) => {   // a stroke from a to b, on a slight arc
      const e = jerk(clamp(u, 0, 1)), q = 1 - e;
      const cx = (a.x + b.x) / 2 - (b.y - a.y) * bend, cy = (a.y + b.y) / 2 + (b.x - a.x) * bend;
      return { x: q * q * a.x + 2 * q * e * cx + e * e * b.x, y: q * q * a.y + 2 * q * e * cy + e * e * b.y };
    };
    const corner = () => ({ x: G.flat[0], y: G.flat[1] });
    function handAt(vt) {
      if (vt < S.morph[0]) return G.foot;
      if (vt < S.toCover[1]) {
        // it leaves from where the caret stood on the screen, not from the line that shrinks away
        const a = G.hand0 || (G.hand0 = G.foot), u = (vt - S.toCover[0]) / (S.toCover[1] - S.toCover[0]);
        return bow(a, R ? corner() : G.press, u, 0.1);
      }
      if (!R) return G.press;
      if (vt < S.draw[0]) return corner();
      if (vt < S.draw[1]) { const q = strokeAt(vt); return { x: G.flat[0] + G.flat[2] * q.x, y: G.flat[1] + G.flat[3] * q.y }; }
      if (vt < S.letGo) return coverPt(1, -1, vt);
      if (!rel) {
        const a = coverPt(1, -1, S.letGo - 4), b = coverPt(1, -1, S.letGo);
        rel = { p: b, v: { x: (b.x - a.x) / 4, y: (b.y - a.y) / 4 } };
      }
      if (vt < S.toButton[1]) {
        // the gesture ends of itself, a little further; then one trip to the button
        const t = vt - S.letGo, far = { x: rel.p.x + (PHONE ? 20 : 120 * G.k), y: rel.p.y + (PHONE ? 14 : 30 * G.k) };
        if (vt < S.toButton[0]) return { x: glide(rel.p.x, rel.v.x, far.x, S.carry, t), y: glide(rel.p.y, rel.v.y, far.y, S.carry, t) };
        return bow(far, G.press, (vt - S.toButton[0]) / (S.toButton[1] - S.toButton[0]), -0.1);
      }
      const from = G.sign || G.press;
      if (vt < S.toYou[0]) { aim = null; return G.sign ? bow(G.press, G.sign, (vt - S.toHint[0]) / (S.toHint[1] - S.toHint[0]), 0.07) : from; }
      // the pointer may start to move on the way: the hand turns to it, without a jump
      const goal2 = (MOUSE && you) || G.mid;
      if (!aim) aim = { x: goal2.x, y: goal2.y };
      else { const q = 1 - Math.exp(-Math.max(0, vt - aimAt) / 45); aim.x += (goal2.x - aim.x) * q; aim.y += (goal2.y - aim.y) * q; }
      aimAt = vt;
      return bow(from, aim, (vt - S.toYou[0]) / (S.toYou[1] - S.toYou[0]), -0.09);
    }
    let mk = { p: '', c: '', a: '', t: '', w: '', words: '', pm: '', py: '', o: '' };
    const put = (k, v, fn) => { if (mk[k] !== v) { mk[k] = v; fn(v); } };
    function drawMark(vt) {
      const s = G.k, hand = handAt(vt);
      // the end: the arrow and its name close together on the tip, in one piece (a transform alone: nothing is drawn again)
      const out = s5(S.out, vt);
      const lim = G.vw - 12;                         // a cover larger than a phone takes its corner off the screen: not the hand
      const over = (lim - hand.x) / 6, p = { x: over > 40 ? hand.x : lim - 6 * Math.log1p(Math.exp(over)), y: hand.y };
      put('p', `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)${out > 0 ? ` scale(${(1 - out).toFixed(4)})` : ''}`, (v) => { mark.style.transform = v; });
      // caret, then arrow: the bar folds down onto its foot, the arrow grows from its tip, at the same point
      const m = s5(S.morph, vt), up = spring(seg(vt, S.caretIn), 0.3, 7);
      const w = Math.max(2, Math.min(5, G.caretH / 26));
      put('c', m >= 1 ? '0' : `${w.toFixed(1)},${(G.caretH * up * (1 - m)).toFixed(1)}`, (v) => {
        if (v === '0') { caret.style.visibility = 'hidden'; return; }
        const [cw, ch] = v.split(',');
        caret.style.cssText = `width:${cw}px;height:${ch}px`;
      });
      // while nothing is typed, the caret beats (it waits for its font, or for the camera)
      const idle = vt < S.name[0] ? waited : 0;
      put('b', idle && Math.floor(idle / 530) % 2 ? '0' : '1', (v) => { caret.style.opacity = v; });
      let press = 0;
      if (vt >= S.draw[0] && vt < S.letGo + 160) press = s5([S.draw[0] - 60, S.draw[0] + 20], vt) * (1 - s5([S.letGo, S.letGo + 160], vt));
      press = Math.max(press, 2 * pressAt(vt, S.press), G.sign ? 2 * pressAt(vt, S.sign) : 0);
      put('a', (m * (1 - 0.14 * press)).toFixed(3), (v) => { arrow.style.transform = `scale(${v})`; });
      // the name: one plate whose width follows the word, the words turn over in it
      let i = 0;
      for (const c of CHANGES) if (vt >= c[0]) i++;
      const q = i ? spring(seg(vt, CHANGES[i - 1]), 0.35, 8) : 1;
      const from = i ? i - 1 : 0;
      const open = spring(seg(vt, S.tagIn), 0.4, 7);
      const width = mix(G.words[from], G.words[i], q);
      put('w', width.toFixed(1), (v) => { tag.style.width = v + 'px'; });
      const cut = 1 - open;
      const tx0 = mix(0, 15 * s, m), txm = Math.min(tx0, G.vw - 8 - p.x - width);   // by the edge the name slides back under the arrow
      put('t', `${txm.toFixed(1)},${(mix(6, 19 * s, m) + 5 * s * clamp((tx0 - txm) / 12, 0, 1)).toFixed(1)},${cut.toFixed(3)}`, (v) => {
        const [tx, ty, c] = v.split(',');
        tag.style.transform = `translate(${tx}px, ${ty}px)`;
        tag.style.clipPath = +c > 0 ? `inset(0 ${(100 * c).toFixed(1)}% ${(100 * c).toFixed(1)}% 0 round 0 ${(6 * s).toFixed(1)}px ${(6 * s).toFixed(1)}px ${(6 * s).toFixed(1)}px)` : '';
      });
      put('words', i + ':' + q.toFixed(3), () => {
        words.forEach((el, n) => {
          const y = n === i ? (i ? (1 - q) * 100 : 0) : n === from && i ? -q * 100 : 100;
          el.style.transform = `translateY(${y.toFixed(1)}%)`;
          el.style.visibility = y >= 100 || y <= -100 ? 'hidden' : 'visible';
        });
      });
      // the plate takes the coral for Martin, then the page's own colour for the visitor
      const far = Math.hypot(Math.max(...G.words), G.tagH) + 4;
      const flood = (el, w2) => { const f = s5(w2, vt); el.style.clipPath = `circle(${(far * f).toFixed(1)}px at 0 0)`; };
      put('pm', seg(vt, S.coral).toFixed(3) + (vt >= S.isYou[1]), () => { flood(paintM, S.coral); paintM.style.visibility = vt >= S.isYou[1] ? 'hidden' : ''; });   // no coral rim under the last plate
      put('py', seg(vt, S.isYou).toFixed(3), () => flood(paintY, S.isYou));
    }

    /* ---------- One frame ---------- */
    function draw(vt, now) {
      if (!G.ok) measure();
      drawHeader(vt);
      drawReel(vt, now);
      drawFrame(vt);
      drawTexts(vt);
      drawButton(vt);
      drawLine(vt);
      drawMark(vt);
    }

    /* ---------- The graphics card, warmed ----------
       The first time a kind of shape is drawn (a text cut by a window, a circle opening, the ribbon), the card compiles
       its program, and a browser that has just started stops for up to a quarter of a second. So while the caret waits,
       the later moments are drawn once, in a few frames, under a sheet of the page's own colour that lets less than
       one level of grey through; a still copy of the caret and of the line stands on the sheet. */
    // The first instant of a gesture is a shape of its own (a circle that does not reach the edges of the button yet).
    //              camera, reel,           frame, texts, coral, name of the hand
    const MOMENTS = [
      [0.5, S.draw, 0.03, 0.03, 0.12, 0.04, S.isMotion, 0.5], [0.55, S.draw, 0.5, 0.5, 0.2, 0.09, S.isMotion, 0.5], [0.6, S.bend, 0.35, 0.9, 0.3, 0.2, S.isColor, 0.5],
      [0.7, S.bend, 0.6, 0.9, 0.4, 0.3, S.isColor, 0.5], [0.75, S.bend, 0.9, 0.9, 0.46, 0.45, S.isMartin, 0.5], [0.8, S.throw, 0.5, 0.9, 0.52, 0.6, S.isYou, 0.5],
      [0.9, S.throw, 0.6, 0.9, 0.64, 0.8, S.out, 0.1], [0.95, S.throw, 0.7, 0.9, 0.8, 0.95, S.out, 0.5],
    ];
    const at = (w, u) => w[0] + (w[1] - w[0]) * u;
    let warm = R ? 0 : 99, sheet = null, calm = 0;
    // true while it is at work
    function warming(now, dt) {
      if (warm >= 99) return false;
      if (goal > 1) { warm = 99; if (sheet) { sheet.also.forEach((el) => el.remove()); sheet.remove(); } return false; }   // hurried: no time for it
      if (!G.ok) { draw(vt, now); return true; }
      if (!sheet) {
        sheet = document.createElement('div');
        sheet.className = 'op-sheet';
        const m = mark.cloneNode(true), l = line.cloneNode(true);
        m.querySelector('.op-caret').style.opacity = '';
        layer.append(sheet, l, m);
        sheet.also = [l, m];
      }
      if (warm < MOMENTS.length) {
        const [cu, reel, ru, fu, tu, bu, tagW, nu] = MOMENTS[warm];
        drawHeader(at(S.camera, cu)); drawReel(at(reel, ru), now); drawFrame(at(S.draw, fu));
        drawTexts(at(S.texts, tu)); drawButton(at(S.flood, bu)); drawLine(at(G.hintOn ? S.hint : [S.texts[0] - 260, S.texts[0]], 0.5)); drawMark(at(tagW, nu));
        warm++;
        return true;
      }
      // the card has answered when three frames follow at their pace
      calm = dt < 30 ? calm + 1 : 0;
      warm++;
      lastPos = NaN; lastNow = 0; G.hand0 = null; rel = null; aim = null;
      draw(vt, now);
      if (calm < 3 && warm < 60) return true;
      warm = 99;
      sheet.also.forEach((el) => el.remove());
      sheet.remove();
      return false;
    }

    /* ---------- The page's own controls stay usable ---------- */
    // The header's links and buttons and the page's two buttons work through the opening: a click there ends it and goes
    // on to the control. Anywhere else a click hurries it.
    function controlAt(x, y) {
      layer.style.pointerEvents = 'none';
      const el = document.elementFromPoint(x, y);
      layer.style.pointerEvents = '';
      const c = el && el.closest('.chrome a[href], .chrome button, .w-cta a[href]');
      return c && !c.closest('.brand') && vt >= S.camera[1] ? c : null;
    }
    let overControl = false;
    function onMove(e) {
      if (e.pointerType !== 'mouse') return;
      you = { x: e.clientX, y: e.clientY };
      const over = !!controlAt(e.clientX, e.clientY);
      if (over !== overControl) { overControl = over; layer.style.cursor = over ? 'pointer' : ''; }
    }

    /* ---------- Time ---------- */
    let raf = 0, lastT = 0, clock = 0, frameDt = 0, vt = 0, speed = 1, goal = 1, waited = 0, over = false, released = false, rushed = false, fontsIn = false, needMeasure = false;
    let resolveP;
    const promise = new Promise((r) => { resolveP = r; });
    const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('600 18px Onest', 'Martin'), document.fonts.load('400 16px Onest', 'Martin')]) : Promise.resolve();
    fonts.catch(() => {}).then(() => { fontsIn = true; needMeasure = true; });
    /* The clock waits, the caret beating, for the type (the name is never typed in another face), then at the cover's
       corner for the cover, and before the throw for the others: nothing is decoded or sent to the graphics card while
       something moves. Each wait has a limit. */
    function gate(dt) {
      let hold = false;
      if (vt < S.name[0] && vt + dt >= S.name[0]) hold = (!fontsIn && waited < 1500) || (!allHere() && waited < 700) || warming(clock, frameDt);
      else if (R && vt < S.draw[0] && vt + dt >= S.draw[0]) {
        hold = !(R.ready[layerOf(FT)] > 0);
        if (hold && waited > 3500) { finish('late'); credit(ctx); return true; }
      } else if (R && vt < S.throw[0] && vt + dt >= S.throw[0]) { R.hold = false; hold = !allHere() && waited < 1200; }
      if (hold) waited += dt; else if (vt >= S.name[0]) waited = 0;
      return hold;
    }
    function giveBack(kind) {
      if (released) return;
      released = true;
      resolveP({ from: 0, dur: 1, o0: 1 });
    }
    function finish(kind) {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      removeEventListener('keydown', onKey, true);
      removeEventListener('wheel', onWheel, true);
      removeEventListener('hashchange', onHash);
      removeEventListener('resize', onResize);
      giveBack(kind);
      if (R) releaseReel();                          // from here the page draws its reel, and its cover may come to life
      // the page, exactly as it is without an opening
      chrome.style.transform = ''; tidy(chrome);
      [bName, bRole].forEach((el) => { if (el) { el.style.clipPath = ''; tidy(el); } });
      texts.forEach((t) => clear(t.el));
      if (hint) { hint.style.translate = ''; hint.style.clipPath = ''; }
      // the button is already coral under its double: it must not fade from empty to coral when the class goes
      if (btn) { btn.style.scale = ''; btn.style.transition = 'none'; }
      html.classList.remove('op-wip', 'op-full');
      if (btn) { void btn.offsetWidth; getComputedStyle(btn).backgroundColor; btn.style.transition = ''; tidy(btn); }
      layer.remove();
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = lastT ? Math.min(50, now - lastT) : 0;
      clock = now; frameDt = lastT ? now - lastT : 0;
      lastT = now;
      if (needMeasure) { needMeasure = false; G.ok = false; }
      if (dt) {
        speed += (goal - speed) * (1 - Math.exp(-dt / 70));
        if (!gate(dt * speed)) vt += dt * speed;
        if (over) return;
      }
      if (!sheet || warm >= 99) draw(vt, now);
      if (vt >= S.hint[0] - 40) giveBack('auto');    // the page has its reel and its hint back; the hand has a last thing to do
      if (vt >= S.end) finish('auto');
    }
    const onResize = () => { needMeasure = true; G.hand0 = null; rel = null; };
    function hurry() { goal = Math.max(goal, 5); }
    // the wheel and the reel's own keys: the opening runs to its end in 300 ms at most (no cut), and they act
    function rush() { rushed = true; speed = Math.max(speed, 10); goal = 30; }
    function onKey(e) {
      if (over) return;
      if (e.key === 'Escape') { e.preventDefault(); finish('key'); return; }
      if (e.key === 'Tab') { finish('key'); return; }   // the keyboard takes the page: focus moves on as usual
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hurry(); return; }
      if (/^(Arrow|Page|Home$|End$)/.test(e.key)) rush();
    }
    function onWheel() { if (!over) rush(); }
    // another page is asked for by its address (Back, a typed hash): the opening ends there, it does not play over it
    function onHash() { if (!over) finish('nav'); }
    layer.addEventListener('pointerdown', (e) => { if (e.button === 0 && !controlAt(e.clientX, e.clientY)) hurry(); });
    layer.addEventListener('click', (e) => {
      const c = controlAt(e.clientX, e.clientY);
      if (!c) return;
      finish('click');
      c.click();
    });
    layer.addEventListener('pointermove', onMove);
    layer.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', onKey, true);
    addEventListener('wheel', onWheel, { capture: true, passive: true });
    addEventListener('hashchange', onHash);
    addEventListener('resize', onResize);
    try { layer.focus({ preventScroll: true }); } catch (e) { /* the keys still reach the window */ }
    raf = requestAnimationFrame(frame);
    window.__OPENING = { S, get vt() { return vt; }, finish };   // films and checks: the clock, read only
    return promise;
  }

  /* ---------- What the opening asks the portfolio (window.__APP) ---------- */
  function makeCtx() {
    const A = window.__APP;
    let resolveMounted;
    const mounted = new Promise((r) => { resolveMounted = r; });
    // play() returns, then app.js mounts Work synchronously: two frames later the reel is laid out and drawn
    requestAnimationFrame(() => requestAnimationFrame(() => resolveMounted()));
    return {
      reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
      layer(cls) {
        const el = document.createElement('div');
        el.className = 'op-layer ' + cls;
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-modal', 'true');
        el.tabIndex = -1;
        // first in the page: removed at the first Tab, it leaves the focus where Tab starts, and Tab goes to the skip link
        document.body.prepend(el);
        return el;
      },
      mounted,
      geom() { return A.reelGeom(); },
      reel() { return A.getReel(); },
      entrance(o) { A.setEntrance(o); },
    };
  }
  window.Opening = {
    play() {
      if (!window.__APP || !window.__APP.setEntrance) return null;
      return play(makeCtx());
    },
  };
})();
