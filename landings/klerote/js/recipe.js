/* Klerote, the sheet as a list of gestures. Every name on the list is one ring of ink, touched on the water in the
   order of the list; the public number says where the brush lands, how much ink it carries and how the water moves.
   Same list and same number: same gestures, same sheet. No randomness of its own.
   Lengths are in sheet heights. touch {t:0,x,y,q,s,n}  q: area/pi, s: first name, n: names in this touch
                                 shear {t:1,a,l,p,z}    breath: slides the water along a, l: wavelength
                                 swirl {t:2,x,y,r,z}    one turn of the stylus
                                 line  {t:3,a,p,c,z}    the stylus drawn straight across */
(function (root) {
  'use strict';
  var F = Math.fround;
  function r5(v) { return Math.round(v * 65536) / 65536; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* key: Uint8Array(32) from KleroteCore.keyFor. n: names on the list. out: indexes of the names drawn */
  function recipe(C, key, n, out, opt) {
    opt = opt || {};
    var A = opt.aspect || 1.6, cover = opt.cover || .62, zoom = opt.zoom || 1, still = opt.calm == null ? 1 : opt.calm, soft = still * (opt.soft || .72);
    return C.stream(key, 'sheet/2', 96).then(function (s) {
      var i, j, ops = [], PI = Math.PI;
      /* four 32-bit words of the stream start a small generator for the many ring weights */
      var g = mulberry(s.u32() ^ s.u32()), num = function (a, b) { return a + (b - a) * g(); };
      var drawn = {}; (out || []).forEach(function (k, i) { drawn[k] = i + 1; });
      var M = Math.max(1, Math.min(n, opt.touches || 64)), K = Math.max(1, Math.min(M, Math.round((opt.centres || 13) * Math.min(1, .35 + n / 400))));
      /* names shared between touches: some touches carry a handful, others a long run */
      var w = [], tot = 0; for (i = 0; i < M; i++) { var v = Math.exp(num(-1.2, 1.2)); w.push(v); tot += v; }
      var cut = [0], acc = 0; for (i = 0; i < M; i++) { acc += w[i]; cut.push(i === M - 1 ? n : Math.max(cut[i] + 1, Math.min(n - (M - 1 - i), Math.round(acc / tot * n)))); }
      /* ink and clear water of every name. A few brushes are loaded, most leave a hair */
      var ink = new Float64Array(n), gap = new Float64Array(n), sum = 0, load = 0, base = opt.hair || 1;
      for (i = 0; i < M; i++) {
        var wet = Math.exp(num(-.75, .75) * (opt.vary || 1)), dry = Math.exp(num(-.7, .7) * (opt.vary || 1));
        for (j = cut[i]; j < cut[i + 1]; j++) {
          var a = Math.exp(num(-1.15, 1.15) + num(-.9, .9)), b = Math.exp(num(-1, 1) + num(-.8, .8));
          if (g() < .045) a *= num(3, 9); if (g() < .06) b *= num(3, 10);
          a *= wet * base; b *= dry; ink[j] = a; gap[j] = b;
        }
      }
      for (j = 0; j < n; j++) sum += ink[j] + gap[j];
      /* the name that came out carries a full brush, so that its ring can be followed by eye */
      if (out) out.forEach(function (k, i) { var mean = sum / n; var t = i || opt.even ? .9 : 2; ink[k] = Math.max(ink[k], mean * t * (opt.bold || 1)); gap[k] = Math.max(gap[k], mean * .5); });
      for (sum = 0, j = 0; j < n; j++) sum += ink[j] + gap[j];
      var area = cover * (A + .5) * 1.5 / PI, scale = area / sum, edges = new Float32Array(n * 2);
      /* however short the list, no ring is a blot, and a name that came out stays a fine line: what is too much ink becomes clear water */
      var fine = opt.line || .0115;
      for (i = 0; i < M; i++) { var full = 0, gone = 0; for (j = cut[i]; j < cut[i + 1]; j++) full += (ink[j] + gap[j]) * scale; for (j = cut[i]; j < cut[i + 1]; j++) { var ro = Math.sqrt(Math.max(1e-9, full - gone)), wide = drawn[j] && !(opt.one && drawn[j] > 1) ? fine : .085, most = (ro > wide ? 2 * ro * wide - wide * wide : ro * ro) / scale; if (ink[j] > most) { gap[j] += ink[j] - most; ink[j] = most; } /* on a very long list a ring is thinner than the paper can show: the first name keeps a line one can see */ if (opt.least && drawn[j] === 1) ink[j] = Math.max(ink[j], (2 * ro * opt.least - opt.least * opt.least) / scale); gone += (ink[j] + gap[j]) * scale; } }
      for (i = 0; i < M; i++) { var q = 0; for (j = cut[i]; j < cut[i + 1]; j++) { q += ink[j] * scale; edges[j * 2] = drawn[j] && !(opt.one && drawn[j] > 1) ? -F(q) : F(q); q += gap[j] * scale; edges[j * 2 + 1] = F(q); } w[i] = q; }

      var first = out && out.length ? out[0] : -1;
      /* the gestures: where the brushes are held, which one makes which touch, and how the water moves */
      function gestures(s, g, tried) {
        var ops = [], i, num = function (a, b) { return a + (b - a) * g(); }, calm = tried ? soft : still, line = null;
        /* where the brushes are held */
        var ox = s.num(0, 1), oy = s.num(0, 1), pts = [], m = opt.margin == null ? -.03 : opt.margin;
        for (i = 0; i < K; i++) { var x = (ox + (i + 1) * .7548776662466927) % 1, y = (oy + (i + 1) * .5698402909980532) % 1, jj = .34 / Math.sqrt(K); x += s.num(-jj, jj); y += s.num(-jj, jj); pts.push([-m + x * (A + 2 * m), -m + y * (1 + 2 * m), Math.exp(s.num(-1.1, 1.1))]); }
        function shear(l, z) { return { t: 1, a: r5(s.num(0, 2 * PI)), l: r5(l), p: r5(s.num(0, l)), z: r5(z) }; }
        function moved(p) { return carry([0, ops[ops.length - 1]], 0, p[0], p[1]); }
        function air(lo, hi, k) { var l = Math.exp(s.num(Math.log(lo), Math.log(hi))); return shear(l, l * k * s.num(.45, 1) * calm); }
        /* which brush makes which touch; the one that carries the name drawn is held over the middle of the sheet */
        var seq = [], run = 0, c = 0;
        for (i = 0; i < M; i++) { if (run <= 0) { c = s.below(K); run = 1 + s.below(4); } run--; seq.push(c); if (first >= cut[i] && first < cut[i + 1]) { pts[c][0] = A * s.num(.3, .7); pts[c][1] = s.num(.32, .68); } }
        /* a short list lies in the middle of the water */
        if (opt.still && n < 28) pts.forEach(function (p) { var k = Math.min(1, 1 - (n - 8) / 20); p[0] += (A / 2 - p[0]) * k; p[1] += (.5 - p[1]) * k; });
        for (i = 0; i < M; i++) {
          var P = pts[seq[i]], sp = .012 * P[2], x = P[0] + num(-sp, sp), y = P[1] + num(-sp, sp);
          if (line) { /* from the second try on, a touch laid after the drawn name keeps clear of its ring: well inside, or outside */
            var c = middle(line), d = 9, near, r = Math.sqrt(w[i]), on = within(line, x, y); line.forEach(function (p) { var e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; near = p; } });
            if (on) { x += (c[0] - x) * .6; y += (c[1] - y) * .6; } else if (d < r * (opt.off || 1.4)) { var l = Math.hypot(near[0] - c[0], near[1] - c[1]) || 1, go = r * (opt.off || 1.4); x = near[0] + (near[0] - c[0]) / l * go; y = near[1] + (near[1] - c[1]) / l * go; }
          }
          ops.push({ t: 0, x: r5(x), y: r5(y), q: w[i], s: cut[i], n: cut[i + 1] - cut[i] });
          if (tried && first >= cut[i] && first < cut[i + 1]) { var R0 = Math.sqrt(Math.max(1e-7, w[i] - (first > cut[i] ? edges[first * 2 - 1] : 0) / 2 - Math.abs(edges[first * 2]) / 2)); line = []; for (var a = 0; a < 64; a++) line.push([x + R0 * Math.cos(a * .09817477), y + R0 * Math.sin(a * .09817477)]); }
          else if (line) line = line.map(moved);
          /* the water is never still while the rings are laid */
          if (M > 8 && i % 9 === 8) { ops.push(air(.5, 1.8, .035)); if (line) line = line.map(moved); }
          /* and the brushes drift */
          P[0] += num(-.02, .02); P[1] += num(-.02, .02);
        }
        if (!opt.still) {
          for (i = 0; i < 4; i++) ops.push(air(1.1, 2.6, .13));
          ops.push({ t: 3, a: r5(s.num(0, 2 * PI)), p: r5(s.num(.1, .7)), c: r5(s.num(.05, .16)), z: r5(s.num(.16, .34) * calm) });
          for (i = 0; i < 4; i++) ops.push(air(.45, 1.1, .11));
          for (i = 0; i < 3; i++) ops.push({ t: 2, x: r5(s.num(0, A)), y: r5(s.num(0, 1)), r: r5(s.num(.14, .4)), z: r5(s.num(.7, 2.1) * (s.below(2) ? 1 : -1) * calm) });
          for (i = 0; i < 5; i++) ops.push(air(.2, .5, .085));
          for (i = 0; i < 5; i++) ops.push(air(.075, .2, .05));
          for (i = 0; i < 3; i++) ops.push(air(.03, .07, .03));
        }
        return ops;
      }
      function sheet(ops, tried) { if (zoom !== 1) ops.zoom = zoom; return { ops: ops, edges: edges, n: n, lay: opt.lay === false ? [0, 0] : lay(ops, A, first, edges), aspect: A, out: (out || []).slice(), touches: cut, tried: tried }; }
      /* the ring of the first name drawn has to be read at a glance: one open shape in the middle of the paper, without a pin, a point or a
         strangled neck. When the first gestures do not give it, the number is asked for the next ones, and so on until they do: same
         number, same tries, same sheet */
      var R = sheet(gestures(s, g, 0), 0); if (!opt.one || first < 0 || n <= 12) return R;
      var best = R, most = clear(R); if (most >= 6) return R;
      var i0 = cut.findIndex(function (c, i) { return first >= c && first < cut[i + 1]; }), room = .0121 - (w[i0] - Math.abs(edges[first * 2]));
      if (room > 0) { /* a ring laid too small is laid wider, around clear water */ for (edges = edges.slice(), edges[first * 2 + 1] = F(edges[first * 2 + 1] + room), j = first + 1; j < cut[i0 + 1]; j++) { edges[j * 2] = F(edges[j * 2] + (edges[j * 2] < 0 ? -room : room)); edges[j * 2 + 1] = F(edges[j * 2 + 1] + room); } w[i0] += room; }
      var h = mulberry(s.u32() ^ s.u32()), more = { num: function (a, b) { return a + (b - a) * h(); }, below: function (k) { return Math.floor(h() * k); } };
      return (function next(v) { var r = sheet(gestures(more, h, v), v), c = clear(r); if (c > most) { most = c; best = r; } return most >= 6 || v >= 80 ? best : pause().then(function () { return next(v + 1); }); })(1);
    });
  }
  /* where the ink has gone: a point of the bath, carried forward through every gesture made after touch number i */
  function carry(ops, i, x, y) {
    for (i++; i < ops.length; i++) {
      var o = ops[i], dx, dy, t, c, s;
      if (o.t === 0) { dx = x - o.x; dy = y - o.y; t = dx * dx + dy * dy; c = Math.sqrt(1 + o.q / Math.max(t, 1e-9)); x = o.x + dx * c; y = o.y + dy * c; }
      else if (o.t === 1) { c = Math.cos(o.a); s = Math.sin(o.a); t = o.z * Math.sin(2 * Math.PI * (-x * s + y * c - o.p) / o.l); x += c * t; y += s * t; }
      else if (o.t === 2) { dx = x - o.x; dy = y - o.y; t = o.z * Math.exp(-(dx * dx + dy * dy) / (o.r * o.r)); c = Math.cos(t); s = Math.sin(t); x = o.x + c * dx - s * dy; y = o.y + s * dx + c * dy; }
      else { c = Math.cos(o.a); s = Math.sin(o.a); t = -x * s + y * c - o.p; t = o.z * Math.exp(-(Math.sqrt(t * t + 1.44e-4) - .012) / o.c); x += c * t; y += s * t; }
    }
    return [x, y];
  }
  /* how well the ring of the first name drawn reads: six things, each worth one when it is as it should be */
  function clear(R) { var c = reads(R, ring(R, R.out[0], 72)); return c < 5.4 ? c : reads(R, ring(R, R.out[0], 120, .03)); }
  function reads(R, P) {
    var m = shape(P), B = box(P, [9, 9, -9, -9]), x = Math.abs((B[0] + B[2]) / R.aspect - 1) / 2, y = Math.abs(B[1] + B[3] - 1) / 2;
    function one(v, ok) { return Math.min(1, v / ok); } return one(m[0], .48) + one(m[1], .33) + one(105, m[2]) + one(m[3], .24) + one(1.05, Math.max(B[2] - B[0], B[3] - B[1])) + Math.min(1, 1 - Math.max(0, x - .2) - Math.max(0, y - .24));
  }
  /* one try at a time: the page keeps moving */
  function pause() { return new Promise(function (ok) { var c = new MessageChannel(); c.port1.onmessage = function () { c.port1.close(); ok(); }; c.port2.postMessage(0); }); }
  function middle(P) { var x = 0, y = 0; P.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / P.length, y / P.length]; }
  function within(P, x, y) { var on = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; }
  /* a closed line: how round it is (1 for a circle), its narrowest neck for its size, its sharpest turn in degrees */
  function shape(P) {
    var N = P.length, L = 0, a = 0, S = [0], M = 160, Q = [], i, j = 0, k, neck = 9, turn = 0; for (i = 0; i < N; i++) { var p = P[i], q = P[(i + 1) % N]; L += Math.hypot(p[0] - q[0], p[1] - q[1]); S.push(L); a += p[0] * q[1] - p[1] * q[0]; } a = Math.abs(a) / 2;
    for (k = 0; k < M; k++) { var t = k / M * L; while (S[j + 1] < t) j++; var u = (t - S[j]) / (S[j + 1] - S[j] || 1), b = P[j], c = P[(j + 1) % N]; Q.push([b[0] + (c[0] - b[0]) * u, b[1] + (c[1] - b[1]) * u]); }
    for (i = 0; i < M; i++) { for (k = i + 20; k <= i + M - 20; k++) neck = Math.min(neck, Math.hypot(Q[i][0] - Q[k % M][0], Q[i][1] - Q[k % M][1])); var e = Q[(i + M - 5) % M], f = Q[i], g = Q[(i + 5) % M], d = Math.abs(Math.atan2(g[1] - f[1], g[0] - f[0]) - Math.atan2(f[1] - e[1], f[0] - e[0])); if (d > Math.PI) d = 2 * Math.PI - d; turn = Math.max(turn, d); }
    return [4 * Math.PI * a / L / L, neck / Math.sqrt(a), turn * 57.29578, Math.sqrt(a)];
  }
  /* the paper goes down where it catches the most names */
  function lay(ops, A, first, edges) {
    var P = [], best = -1, at = [0, 0];
    ops.forEach(function (o, i) { if (o.t) return; for (var k = 0; k < 12; k++) { var r = Math.sqrt(o.q * (k % 3 + .6) / 3), a = k * 2.399963; P.push(carry(ops, i, o.x + r * Math.cos(a), o.y + r * Math.sin(a)).concat(o.n)); } });
    /* and always the whole ring of the name that came out, if it can be held */
    ops.forEach(function (o, i) { if (o.t || first < o.s || first >= o.s + o.n) return; var r = Math.sqrt(Math.max(0, o.q - (first > o.s ? edges[first * 2 - 1] : 0))); for (var k = 0; k < 24; k++) P.push(carry(ops, i, o.x + r * Math.cos(k * .2618), o.y + r * Math.sin(k * .2618)).concat(edges.length / 48)); });
    for (var j = -16; j <= 16; j++) for (var i = -16; i <= 16; i++) { var x = i * .03, y = j * .03, n = 0; P.forEach(function (p) { var u = Math.min(p[0] - x, A - p[0] + x, p[1] - y, 1 - p[1] + y); if (u > 0) n += p[2] * (.6 + .4 * Math.min(1, u / .06)); }); n *= 1 - .02 * Math.hypot(i, j) / 16; if (n > best) { best = n; at = [x, y]; } }
    return [r5(at[0]), r5(at[1])];
  }
  /* the ring of one name as a line on the paper: where it was laid, half-way through its ink, carried through everything the water did
     after. gap: where the water has stretched it further than that, more points are taken, so that no pin is missed.
     thick: each point also says how much the water has spread or pressed the ink there, across the line (1: as it was laid) */
  function ring(R, i, N, gap, thick) {
    var k = R.ops.findIndex(function (o) { return o.t === 0 && i >= o.s && i < o.s + o.n; }), o = R.ops[k], from = i > o.s ? R.edges[i * 2 - 1] : 0, r = Math.sqrt(Math.max(1e-7, o.q - (from + Math.abs(R.edges[i * 2])) / 2)), P = [], T = 6.283185307;
    function at(a) { var q = carry(R.ops, k, o.x + r * Math.cos(a), o.y + r * Math.sin(a)); return [q[0] - R.lay[0], q[1] - R.lay[1], a]; }
    function add(a, A, b, B, d) { if (gap && d < 9 && Math.hypot(A[0] - B[0], A[1] - B[1]) > gap) { var m = (a + b) / 2, M = at(m); add(a, A, m, M, d + 1); add(m, M, b, B, d + 1); } else P.push(A); }
    for (var j = 0, A = at(0); j < N; j++) { var B = at((j + 1) / N * T); add(j / N * T, A, (j + 1) / N * T, B, 0); A = B; } if (thick) P.forEach(function (q, m) { var a = q[2], e = r * .002, b = r + e, g = P[(m + 1) % P.length], h = P[(m + P.length - 1) % P.length], tx = g[0] - h[0], ty = g[1] - h[1], c = carry(R.ops, k, o.x + b * Math.cos(a), o.y + b * Math.sin(a)); q[3] = Math.abs((c[0] - R.lay[0] - q[0]) * ty - (c[1] - R.lay[1] - q[1]) * tx) / (Math.hypot(tx, ty) || 1) / e; }); return P;
  }
  /* how much of the paper the first ring drawn spans */
  function span(R) { return R.span || (R.span = box(ring(R, R.out[0], 480), [9, 9, -9, -9])); }
  function box(P, B) { P.forEach(function (q) { B[0] = Math.min(B[0], q[0]); B[1] = Math.min(B[1], q[1]); B[2] = Math.max(B[2], q[0]); B[3] = Math.max(B[3], q[1]); }); return B; }
  /* what is seen of a sheet once a name is out: always the whole of its ring, with room around it. v: the view without a name
     [x, y, width], a: height for one of width, room: the margins around the ring, as shares of the width and of the height. A ring that is too long makes the view step back, a small one makes it come closer,
     a ring near the edge pulls it aside. A short list is seen whole: every ring counts */
  function frame(R, v, a, room) {
    var few = R.n <= 12, B = few ? R.all || (R.all = every(R)) : span(R), mx = room ? room[0] : .1, my = room ? room[1] : .1, full = Math.max((B[2] - B[0]) / (1 - 2 * mx), (B[3] - B[1]) / a / (1 - 2 * my)), W = few ? full : Math.max(full, Math.min(v[2], Math.max(full * 3.2, v[2] / 2)));
    function hold(c, lo, hi, l, m) { return few ? (lo + hi) / 2 : Math.max(hi - l * (.5 - m), Math.min(lo + l * (.5 - m), c)); }
    return [hold(v[0] + v[2] / 2, B[0], B[2], W, mx) - W / 2, hold(v[1] + v[2] * a / 2, B[1], B[3], W * a, my) - W * a / 2, W];
  }
  function every(R) { var B = span(R).slice(); R.ops.forEach(function (o, k) { if (o.t) return; for (var P = [], j = 0; j < 96; j++) { var q = carry(R.ops, k, o.x + Math.sqrt(o.q) * Math.cos(j * .06545), o.y + Math.sqrt(o.q) * Math.sin(j * .06545)); P.push([q[0] - R.lay[0], q[1] - R.lay[1]]); } box(P, B); }); return B; }
  function text(R) { return R.ops.map(function (o) { return ['touch', 'shear', 'swirl', 'line'][o.t] + ' ' + Object.keys(o).filter(function (k) { return k !== 't'; }).map(function (k) { return Math.round(o[k] * 1048576); }).join(' '); }).join('\n'); }
  var api = { recipe: recipe, text: text, carry: carry, ring: ring, span: span, frame: frame, shape: shape, clear: clear, mulberry: mulberry };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KleroteRecipe = api;
  /* in the page, the tries are made in a worker: the countdown and the paper never wait for them. Where there is no worker they are made here, one at a time */
  if (!root.document || !document.currentScript) return;
  var beside = document.currentScript.src.replace(/recipe\.js.*$/, 'recipe-worker.js'), hand, jobs = new Map(), last = 0;
  function alone(j) { recipe(j.C, j.key, j.n, j.out, j.opt).then(j.ok, j.no); }
  function give() { hand = null; jobs.forEach(alone); jobs.clear(); }
  function hire() {
    if (hand !== undefined) return hand; try { hand = new Worker(beside); } catch (e) { return hand = null; }
    hand.onmessage = function (e) { var j = jobs.get(e.data.i); jobs.delete(e.data.i); if (j) { if (e.data.R) j.ok(e.data.R); else alone(j); } }; hand.onerror = function (e) { e.preventDefault(); give(); }; return hand;
  }
  api.recipe = function (C, key, n, out, opt) { return new Promise(function (ok, no) { var j = { C: C, key: key, n: n, out: out, opt: opt, ok: ok, no: no }, w = hire(); if (!w) return alone(j); jobs.set(++last, j); w.postMessage({ i: last, key: key, n: n, out: out, opt: opt }); }); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
