/* Klerote core: the whole draw, from a sealed list and a public seed to names and to a list of marbling gestures.
   No randomness of its own: same list and same seed always give the same output. Runs in the browser and in Node. */
(function (root) {
  'use strict';
  var enc = new TextEncoder();
  var subtle = root.crypto && root.crypto.subtle;

  /* SHA-256 in plain JS, only used where Web Crypto is missing (pages served without https) */
  var K = null;
  function k256() {
    if (K) return K;
    K = []; var n = 2;
    while (K.length < 64) {
      for (var i = 2, p = true; i * i <= n; i++) if (n % i === 0) { p = false; break; }
      if (p) K.push(Math.floor((Math.cbrt(n) % 1) * 4294967296) >>> 0);
      n++;
    }
    return K;
  }
  function soft(bytes) {
    var k = k256(), h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var len = bytes.length, total = ((len + 9 + 63) >> 6) << 6, m = new Uint8Array(total), dv = new DataView(m.buffer), w = new Uint32Array(64);
    m.set(bytes); m[len] = 128; dv.setUint32(total - 8, Math.floor(len / 536870912)); dv.setUint32(total - 4, (len << 3) >>> 0);
    function r(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var o = 0; o < total; o += 64) {
      for (var i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (; i < 64; i++) {
        var a = w[i - 15], b = w[i - 2];
        w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) | 0;
      }
      var s = h.slice();
      for (i = 0; i < 64; i++) {
        var t1 = (s[7] + (r(s[4], 6) ^ r(s[4], 11) ^ r(s[4], 25)) + ((s[4] & s[5]) ^ (~s[4] & s[6])) + k[i] + w[i]) | 0;
        var t2 = ((r(s[0], 2) ^ r(s[0], 13) ^ r(s[0], 22)) + ((s[0] & s[1]) ^ (s[0] & s[2]) ^ (s[1] & s[2]))) | 0;
        s = [(t1 + t2) | 0, s[0], s[1], s[2], (s[3] + t1) | 0, s[4], s[5], s[6]];
      }
      for (i = 0; i < 8; i++) h[i] = (h[i] + s[i]) | 0;
    }
    var out = new Uint8Array(32), od = new DataView(out.buffer);
    for (i = 0; i < 8; i++) od.setInt32(i * 4, h[i]);
    return out;
  }
  function sha256(bytes) {
    if (subtle) return subtle.digest('SHA-256', bytes).then(function (b) { return new Uint8Array(b); });
    return Promise.resolve(soft(bytes));
  }
  function hex(b) { for (var s = '', i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; }
  function unhex(s) { var b = new Uint8Array(s.length / 2); for (var i = 0; i < b.length; i++) b[i] = parseInt(s.substr(i * 2, 2), 16); return b; }
  function digest(text) { return sha256(enc.encode(text)).then(hex); }

  /* A named stream of 32-bit numbers: SHA-256(key, label, 0), SHA-256(key, label, 1), and so on */
  function stream(key, label, blocks) {
    var l = enc.encode(label), jobs = [];
    for (var i = 0; i < blocks; i++) {
      var m = new Uint8Array(32 + l.length + 4);
      m.set(key); m.set(l, 32); new DataView(m.buffer).setUint32(32 + l.length, i);
      jobs.push(sha256(m));
    }
    return Promise.all(jobs).then(function (bs) {
      var words = new Uint32Array(blocks * 8), at = 0;
      bs.forEach(function (b, i) { var d = new DataView(b.buffer, b.byteOffset); for (var j = 0; j < 8; j++) words[i * 8 + j] = d.getUint32(j * 4); });
      var s = {
        u32: function () { if (at >= words.length) throw new Error('stream exhausted'); return words[at++]; },
        /* a fair number from 0 to n - 1: values in the uneven tail are thrown away, never folded back */
        below: function (n) { var lim = 4294967296 - (4294967296 % n), v; do v = s.u32(); while (v >= lim); return v % n; },
        num: function (a, b) { return a + (b - a) * (s.u32() / 4294967296); },
        used: function () { return at; }
      };
      return s;
    });
  }

  function keyFor(listPrint, seed) { return sha256(enc.encode('klerote/1\n' + listPrint + '\n' + seed)); }

  /* First name out wins, the next ones are reserves, in order. Nobody can come out twice. */
  function pick(key, count, places) {
    return stream(key, 'draw', 16).then(function (s) {
      var swap = {}, out = [];
      for (var i = 0; i < places; i++) {
        var j = i + s.below(count - i), v = j in swap ? swap[j] : j;
        swap[j] = i in swap ? swap[i] : i;
        out.push(v);
      }
      return out;
    });
  }

  /* ---- The sheet: gestures in the order a marbler makes them ------------------------------------------------
     Lengths are in sheet heights, rounded to 1/65536 so that every machine starts from the same numbers.
     drop  {t:0, x, y, r, ink, n}          n: private noise offset
     comb  {t:1, a, s, p, z, u, e}         angle, tooth spacing, phase, pull, sharpness, tooth radius
     wave  {t:2, a, l, p, z}               the hand sways: always used in pairs around a comb
     curl  {t:3, x, y, r, z, u}            one turn of a stylus */
  function q(v) { return Math.round(v * 65536) / 65536; }

  var PATTERNS = ['stone', 'gelgit', 'nonpareil', 'bouquet', 'peacock', 'curl', 'shell'];

  function throwInk(s, ops, layers, A, k) {
    var m = 0.22;
    layers.forEach(function (L) {
      var n = L.n, ox = s.num(0, 1), oy = s.num(0, 1);
      for (var i = 0; i < n; i++) {
        /* evenly scattered, then disturbed: a hand shaking a brush, not a grid and not white noise */
        var x = (ox + (i + 1) * 0.7548776662466927) % 1, y = (oy + (i + 1) * 0.5698402909980532) % 1;
        var j = (L.jit == null ? 0.5 : L.jit) / Math.sqrt(n);
        x += s.num(-j, j); y += s.num(-j, j);
        ops.push({ t: 0, x: q(-m + x * (A + 2 * m)), y: q(-m + y * (1 + 2 * m)), r: q(k * s.num(L.r0, L.r1)), ink: L.ink, n: q(s.num(0, 64)) });
      }
    });
  }
  function comb(a, s, p, z, u, e) { return { t: 1, a: q(a), s: q(s), p: q(p), z: q(z), u: q(u), e: q(e || 0) }; }
  function wave(a, l, p, z) { return { t: 2, a: q(a), l: q(l), p: q(p), z: q(z) }; }
  var V = Math.PI / 2;

  function recipe(key, pattern, opt) {
    opt = opt || {};
    var A = opt.aspect || 1, k = opt.scale || 1, dens = 1 / (k * k) * (A + 0.44) / 1.44;
    return stream(key, 'sheet', 420).then(function (s) {
      var ops = [], ph = function (sp) { return s.num(0, sp); };
      var order = opt.inks || [0, 1, 2, 3];
      function N(n) { return Math.max(2, Math.round(n * dens)); }
      if (pattern === 'stone' || pattern === 'shell') {
        throwInk(s, ops, [
          { ink: order[0], n: N(10), r0: .12, r1: .2 }, { ink: order[1], n: N(16), r0: .06, r1: .13 },
          { ink: order[2], n: N(16), r0: .05, r1: .11 }, { ink: order[3], n: N(12), r0: .05, r1: .17 },
          { ink: order[0], n: N(12), r0: .012, r1: .05 }], A, k);
      } else {
        throwInk(s, ops, [
          { ink: order[0], n: N(14), r0: .12, r1: .2 }, { ink: order[1], n: N(24), r0: .06, r1: .12 },
          { ink: order[2], n: N(22), r0: .04, r1: .08 }, { ink: order[3], n: N(26), r0: .06, r1: .12 },
          { ink: order[0], n: N(18), r0: .05, r1: .1 }, { ink: order[1], n: N(12), r0: .03, r1: .06 }], A, k);
      }
      function gelgit(sp, z, u, a) {
        var p = ph(sp);
        ops.push(comb(a, sp, p, z, u, .004 * k), comb(a, sp, p + sp / 2, -z, u, .004 * k));
      }
      if (pattern === 'gelgit') gelgit(.22 * k, .2 * k, .006, V);
      if (pattern === 'nonpareil' || pattern === 'bouquet') {
        gelgit(.2 * k, .2 * k, .01, 0);
        ops.push(comb(V, .062 * k, ph(.062 * k), .07 * k, 1e-5, .006 * k));
      }
      if (pattern === 'peacock') { gelgit(.2 * k, .17 * k, .01, V); gelgit(.16 * k, .16 * k, .01, 0); }
      if (pattern === 'bouquet' || pattern === 'peacock') {
        var sp = (pattern === 'bouquet' ? .3 : .26) * k, L = sp * 1.35, p = ph(sp), w = ph(L), amp = sp * .25;
        ops.push(wave(V, L, w, amp), comb(V, sp, p, .13 * k, .0002, .004 * k), wave(V, L, w, -amp));
        ops.push(wave(V, L, w, -amp), comb(V, sp, p + sp / 2, .13 * k, .0002, .004 * k), wave(V, L, w, amp));
      }
      if (pattern === 'curl') {
        gelgit(.2 * k, .2 * k, .01, 0);
        ops.push(comb(V, .062 * k, ph(.062 * k), .055 * k, 1e-5, .006 * k));
        var g = .34 * k, gx = ph(g), gy = ph(g), row = 0;
        for (var y = -g + gy; y < 1 + g; y += g * .86, row++)
          for (var x = -g + gx + (row % 2 ? g / 2 : 0); x < A + g; x += g)
            ops.push({ t: 3, x: q(x), y: q(y), r: q(g * .2), z: q(g * 1.25), u: q(1e-7 / 1) , l: q(g) });
      }
      ops.aspect = A; ops.pattern = pattern; ops.shell = pattern === 'shell';
      return ops;
    });
  }
  /* Four sets of inks; the first byte of the key says which one this draw gets. */
  var GAMUTS = ['ink red pap och', 'red pink ink och', 'ink sky och pap', 'red sky pap ink'];
  function gamut(key) { return GAMUTS[key[0] % 4]; }
  function recipeText(ops) {
    return ops.map(function (o) { return ['drop', 'comb', 'wave', 'curl'][o.t] + ' ' + Object.keys(o).filter(function (k) { return k !== 't'; }).map(function (k) { return Math.round(o[k] * 65536); }).join(' '); }).join('\n');
  }

  var api = { sha256: sha256, soft: soft, hex: hex, unhex: unhex, digest: digest, stream: stream, keyFor: keyFor, pick: pick, recipe: recipe, recipeText: recipeText, gamut: gamut, PATTERNS: PATTERNS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KleroteCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
