/* Klerote, the posters. A poster shows the bath of a draw from above. When another draw is chosen, a drop of clear water
   pushes the old ink over the edge while the new rings are laid: one single movement of the same water. */
window.KlerotePoster = (function () {
  'use strict';
  var C = window.KleroteCore, S = window.KleroteSheet, REC = window.KleroteRecipe, LOOK = { ground: '#0b0c0c', ink: '#ece7db', deep: '#8d897f', rare: '#dc3a25' };
  /* the red line of a name that came out: at least this many pixels on each side of its thread of ink */
  var RING = .75;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(u) { return u * u * u * (u * (u * 6 - 15) + 10); }
  /* one bath: gestures written in poster widths, so that two baths can share the same water */
  function bath(R, view) {
    var k = 1 / view[2], ox = view[0] + R.lay[0], oy = view[1] + R.lay[1], e = new Float32Array(R.edges.length), i; for (i = 0; i < e.length; i++) e[i] = R.edges[i] * k * k;
    return { edges: e, n: R.n, ops: R.ops.map(function (o, i) { var q = Object.assign({ i: i }, o); if (o.t === 0 || o.t === 2) { q.x = (o.x - ox) * k; q.y = (o.y - oy) * k; } if (o.t === 0) q.q = o.q * k * k; else if (o.t === 2) q.r = o.r * k; else { q.p = (o.p - (-ox * Math.sin(o.a) + oy * Math.cos(o.a)) * 1) * k; q.z = o.z * k; if (o.t === 1) q.l = o.l * k; else { q.c = o.c * k; q.e = .012 * k; } } return q; }) };
  }
  /* the ring of the first name, followed through everything the water did after it was laid */
  function loop(R) { var i = R.out[0], k = R.ops.findIndex(function (o) { return o.t === 0 && i >= o.s && i < o.s + o.n; }), o = R.ops[k], from = i > o.s ? R.edges[i * 2 - 1] : 0, r = Math.sqrt(Math.max(1e-7, o.q - (from + Math.abs(R.edges[i * 2])) / 2)), P = [], a, p; for (a = 0; a < 1440; a++) { p = REC.carry(R.ops, k, o.x + r * Math.cos(a * .00436332), o.y + r * Math.sin(a * .00436332)); P.push([p[0] - R.lay[0], p[1] - R.lay[1]]); } return P; }
  /* where the poster of a draw is taken: around the ring of the first name, as high as the ink allows, and never without the whole of that ring above the words */
  function view(R) { var i = R.out[0], k = R.ops.findIndex(function (o) { return o.t === 0 && i >= o.s && i < o.s + o.n; }), o = R.ops[k], r = Math.sqrt(Math.max(1e-7, o.q - Math.abs(R.edges[i * 2]))), x = 0, y = 0, a, p; for (a = 0; a < 24; a++) { p = REC.carry(R.ops, k, o.x + r * Math.cos(a * .2618), o.y + r * Math.sin(a * .2618)); x += p[0] / 24; y += p[1] / 24; } x -= R.lay[0]; y -= R.lay[1]; var w = Math.min(1.1, R.aspect); var v = [Math.max(-.05, Math.min(R.aspect + .05 - w, x - w * .52)), Math.max(-.2, Math.min(.30, y - w * .36)), w], B = [9, 9, -9, -9]; loop(R).forEach(function (q) { B[0] = Math.min(B[0], q[0]); B[1] = Math.min(B[1], q[1]); B[2] = Math.max(B[2], q[0]); B[3] = Math.max(B[3], q[1]); }); var W = Math.max(w, (B[2] - B[0]) / .88, (B[3] - B[1]) / .74); v[0] -= (W - w) / 2; return [Math.max(B[2] - .94 * W, Math.min(B[0] - .06 * W, v[0])), Math.max(B[3] - .8 * W, Math.min(B[1] - .06 * W, v[1])), W]; }
  /* the poster itself. One drawing for the desk, the wall and the file that is saved: the same water, the same ring of ink,
     the same words at the same places. Everything is measured on the width of the paper: a smaller poster is the same poster, smaller.
     o: {water: {ops, edges, n} or a picture, w: width in pixels, k: pixels for one pixel of the page, words: {big, small, title: [], date, round, print}} */
  var veil = null; function shade() { return veil || (veil = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = (window.Klerote ? window.Klerote.root : '') + 'img/veil.png'; })); }
  function print(o) {
    var w = o.w, h = w === 1754 ? 2480 : Math.round(w * 1.41452), k = o.k || w / 528, T = o.words, serif = '"Noto Serif Display Narrow"', sans = '"Klerote Figures", "Libre Franklin"';
    return Promise.all([o.water.ops ? S.fine({ R: { ops: o.water.ops, edges: o.water.edges, n: o.water.n, lay: [0, 0], aspect: 1 }, view: [0, 0, 1], w: w, h: h, ss: w > 1200 ? 40 : 48, px: k, look: LOOK, grain: .05, widen: RING * k }) : o.water, shade(), document.fonts.load('320 200px "Noto Serif Display Narrow"'), document.fonts.load('400 40px "Libre Franklin"')]).then(function (r) {
      var c = document.createElement('canvas'), x, u = w / 100, m = 6.4 * u, W = w - 2 * m, f = Math.max(3.3 * u, o.least || 0), large = f > 3.4 * u, L, s = 15.4 * u, y, i, g; c.width = w; c.height = h; x = c.getContext('2d'); if (r[0]) x.drawImage(r[0], 0, 0, w, h); if (r[1]) x.drawImage(r[1], 0, h * .38, w, h * .62 * .78);
      g = x.createLinearGradient(0, h * .752, 0, h * .8636); g.addColorStop(0, '#0b0c0c00'); g.addColorStop(1, '#0b0c0c'); x.fillStyle = g; x.fillRect(0, h * .752, w, h); if (!T) return c;
      function wrap(text, max) { var out = [], l = ''; text.replace(/-(?=\S)/g, '-\u200b').split(/[ \u200b]/).forEach(function (q) { while (x.measureText(q).width > max) { var n = q.length; while (n > 1 && x.measureText(q.slice(0, n)).width > max) n--; if (l) { out.push(l); l = ''; } out.push(q.slice(0, n)); q = q.slice(n); } var z = l ? l + (/-$/.test(l) ? '' : ' ') + q : q; if (x.measureText(z).width > max) { out.push(l); l = q; } else l = z; }); if (l) out.push(l); return out; }
      function face(weight, size, family) { x.font = weight + ' ' + size + 'px ' + family; }
      x.textBaseline = 'alphabetic'; x.letterSpacing = '0px'; var bare = w / k < 250;
      /* a name is never cut: on one line if it can be large, else on two or three */
      do { face(320, s, serif); x.letterSpacing = -.025 * s + 'px'; L = s > 9.4 * u ? [T.big] : wrap(T.big, W); s -= .3 * u; } while (s > 3.7 * u && (L.length * s * 1.1 > (bare ? 34 : 17.9) * u || L.length > 3 || x.measureText(L[0]).width > W)); s += .3 * u;
      x.fillStyle = '#f0ece3'; y = h * .604 + s * .87 + Math.max(0, 17.9 * u - L.length * s * 1.16) * .5; var up = 0; if (large && !bare) { /* on a small sheet, where two lines of small words would touch the foot, everything goes up by what is missing */ face(400, f, sans); x.letterSpacing = '0px'; var few = T.small ? Math.min(2, wrap(T.small, W).length) : 0, foot = [T.title.join(' '), T.date, T.round].reduce(function (n, t) { return n + wrap(t, W).length; }, 0); up = Math.max(0, y + (L.length - 1) * s * 1.1 + s * .29 + 1.8 * u + f * (1.06 + (few - 1) * 1.45) + f * 1.9 - (h - 6 * u - f * .52 - (foot - 1) * f * 1.5)); y -= up; face(320, s, serif); x.letterSpacing = -.025 * s + 'px'; } L.forEach(function (l, j) { x.fillText(l, m - s * .04, y + j * s * 1.1); }); y += (L.length - 1) * s * 1.1 + s * .29; x.letterSpacing = '0px'; if (bare) return c;
      if (T.small) { face(400, f, sans); x.fillStyle = '#b5b1a8'; wrap(T.small, W).slice(0, 2).forEach(function (l, j) { x.fillText(l, m, y + 1.8 * u + f * (1.06 + j * 1.45)); }); }
      /* at the foot: what was drawn and when, and the fingerprint of the list */
      var hf = 3.79 * u, step = hf * 2.62, hw = step * 3 + hf * 1.86, left = large ? W : W - hw - 2 * u, B = [], when; face(400, f, sans); (large || T.title.reduce(function (n, t) { return Math.max(n, x.measureText(t).width); }, 0) > left ? wrap(T.title.join(' '), left) : T.title).forEach(function (t) { B.push([t, 1]); });
      when = T.date; wrap(when, left).forEach(function (t) { B.push([t]); }); wrap(T.round, left).forEach(function (t) { B.push([t]); }); y = h - 6 * u - f * .52;
      for (i = B.length - 1; i >= 0; i--) { x.fillStyle = B[i][1] ? '#f0ece3' : '#b5b1a8'; x.fillText(B[i][0], m, y); y -= f * 1.5; }
      face(330, hf, serif); x.fillStyle = '#f0ece3'; /* on a small sheet the words are kept readable, and the fingerprint stays in the file */ if (!large) for (i = 0; i < 16; i++) x.fillText(T.print.substr(i * 4, 4), w - m - hw + i % 4 * step, h - 6 * u - hf * .28 - (3 - (i / 4 | 0)) * hf * 1.2); return c;
    });
  }
  return { print: print, RING: RING, bath: bath, view: view, loop: loop, LOOK: LOOK };
})();
