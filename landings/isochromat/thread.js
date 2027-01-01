/* The belt, from the station to the price. One canvas and one camera over one belt: it stands where the station stands, draws back until the whole machine is in sight, then rises until ten minutes of pairs are.
   Every pair is one photograph, taken face on in plain light (tools/volume/front.json) in the very frame of the station's prints: what lies above and below the edge of the filter is the same object, at the same place. */
export const STEP = 160;                                                               // millimetres from one pair to the next, on the belt as in the drawing
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, soft = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); }, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
/* where the belt is at time t: the pair in view, how far the next step has gone, how far that pair has been blown if it is over the limit. A pair is read while the belt stands, then the belt goes on: if the jet has struck, the next pair comes in behind the one that falls, and the view is never empty.
   SLIDE: seconds for the step. PUFF: the fall, six tenths of a second. GONE: how much of it has passed when the pair has left the belt for good, which is when it is counted */
export const READ = .2, SLIDE = 1.4, PUFF = .8 * .6 / SLIDE, GONE = .3, way = { still: false }, beltAt = t => { const k = Math.floor(t), f = t - k, a = clamp((f - READ) / (1 - READ)); return way.still ? [k, 0, +(f >= READ - 1e-9)] : [k, soft(a), clamp((f - READ) / PUFF)]; };      // way.still: reduced motion, the place is empty at once and the next pair is there after it
/* how the belt runs when it takes the ten minutes away: slowly, fast, slowly. And how long it needs for a given way */
export const run = t => { t = clamp(t); return soft(t) * .7 + t * .3; }, inverse = v => { let a = 0, b = 1; for (let n = 0; n < 14; n++) { const m = (a + b) / 2; run(m) < v ? a = m : b = m; } return b; };
/* the jet strikes the back edge: the pair gathers speed for a moment, then goes on at that speed, turning and tipping forward. How far on its way, how much turned, how flat it looks */
export const fall = u => { const d = u < .3 ? u * u / .51 : (u - .15) / .85; return [d, -.44 * d, Math.cos(.95 * d)]; }, CLEAR = 46;      // millimetres a pair still needs, from its middle, to have wholly left a frame
export const CLOSE = .72;      // where the pairs are drawn as large as the screen, no word stands in their way before they have come this close to their size
export const LEFT = .13;      // the drawing, its figures and its words leave together, in the first eighth of the way to the ten minutes
export const COUNT = 200, OVER = 5;      // ten minutes of the line, three seconds a pair; eleven pairs in 417 go over the limit, the same rate
const chance = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/* halves, down to a few pixels: a small pair is drawn from a small picture, so nothing shimmers while the camera moves */
const halves = im => { const l = [im]; let w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; while (w > 40) { const c = document.createElement('canvas'), x = c.getContext('2d'); w = Math.round(w / 2); h = Math.round(h / 2); c.width = w; c.height = h; x.imageSmoothingQuality = 'high'; x.drawImage(l[l.length - 1], 0, 0, w, h); l.push(c); } return l; };
/* the same picture with its shadows deepened: a clear pair a few centimetres wide would average to nothing, its brow and its rims keep their volume */
const deeper = l => l.filter((im, i) => i > 0).map(im => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const v = (a[i] * .3 + a[i + 1] * .6 + a[i + 2] * .1) / 236, g = Math.min(v, 1) ** 2.7 * 236; a[i] = g; a[i + 1] = g + 1; a[i + 2] = g + 1; } x.putImageData(d, 0, 0); return c; });
const size = im => im.naturalWidth || im.width, pick = (l, w) => { let i = 0; while (i < l.length - 1 && size(l[i + 1]) >= w) i++; return l[i]; };

export function thread(cv, svg, { line, lit, pulled }) {
  const x = cv.getContext('2d', { alpha: false }), plain = new Image(), hot = new Image(), draws = [], outline = new Path2D(svg.querySelector('#frame').getAttribute('d')); let pics = null, deep = null, W = 0, H = 0, D = 1, A = null, B = null, C = null, side = false, paper = '#ebeded', ink = '#0c0c0c', field = null, hots = null;
  plain.onload = () => { pics = halves(plain); deep = deeper(pics); api.ready = true; api.wake(); }; plain.src = 'img/front.webp'; hot.onload = () => { hots = hot; field = null; api.wake(); }; hot.src = pulled;
  /* the drawing is read from the page's own SVG, with the styles it has there */
  const read = () => {
    draws.length = 0; let slabs = false;
    for (const e of svg.children) {
      const c = getComputedStyle(e), k = e.classList; if (e.tagName === 'defs' || c.display === 'none' || k.contains('lit')) continue;
      if (k.contains('part')) { if (!slabs) draws.push({ is: 'slabs', y: 0 }); slabs = true; continue; } if (e.tagName === 'g') { draws.push({ is: 'row', y: 400 }); continue; } if (e.tagName === 'use') { draws.push({ is: 'bin', y: 582 }); continue; }
      const style = { stroke: c.stroke === 'none' ? null : c.stroke, w: parseFloat(c.strokeWidth), fill: c.fill === 'none' ? null : c.fill };
      if (e.tagName === 'text') { if (e.textContent) draws.push({ is: 'text', under: e.textContent === '160', y: +e.getAttribute('y'), x: +e.getAttribute('x'), name: k.contains('part-name'), t: e.textContent, a: { middle: 'center', end: 'right' }[c.textAnchor] || 'left', mid: e.hasAttribute('dy'), halo: k.contains('gap'), fill: c.fill }); continue; }
      const d = e.getAttribute('d'), run = /^M(-?[\d.]+) -40(H(-?[\d.]+)|L)/.exec(d); if (run && [+run[1], +(run[3] ?? run[1]) + (run[3] ? 0 : 130)].some(v => { const X = B.cx + v * B.k; return X < 16 || X > W - 16; })) continue;      // an arrow the window would cut says nothing
      draws.push({ is: 'path', y: +/^M\s*-?[\d.]+[ ,]?(-?[\d.]+)/.exec(d)[1], beam: /^M-84 346H84/.test(d), lead: /^M(236 -300|22 62)/.test(d), p: /^M-62 -160/.test(d) && side ? aside(d) : new Path2D(d), ...style });
    }
  };
  const aside = d => { const p = new Path2D(/V0$/.test(d) ? 'M-106 -160H-90' : ''); p.addPath(new Path2D(d), new DOMMatrix([1, 0, 0, 1, -38, 0])); return p; };      // on a phone the pair stands where this dimension was
  /* A: the station. B: the drawing. C: the ten minutes. Each says where the pair under the camera stands on the screen, and how many pixels a millimetre takes */
  const lay = o => { W = o.W; H = o.H; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D); A = o.station; B = o.plan; side = !!o.side; leads = o.leads; C = null; field = null; tens = o.tens; read(); api.fresh = false; };
  let tens = null, leads = true; const KINDS = 5;      // tens.stand: on an upright screen, or a phone on its side, the machine does not come with the camera. It is drawn on the paper from the start, and the pairs settle into it
  /* ten minutes: 200 cells from edge to edge of the screen, full rows only, around a clean corner for the price. Every way of laying 200 cells is tried: the one that fits the corner best is kept */
  const plot = () => {
    const { top, bottom, corner } = tens, high = bottom - top; let best = null, cost = 1e9;
    for (let cols = 5; cols < 30; cols++) for (let rows = 5; rows < 46; rows++) {
      const p = W / cols, r = high / rows, q = r / p; if (q < .37 || q > .9) continue;
      const C0 = corner ? Math.ceil(corner.w / p - .02) : 0; if (C0 > cols - 2) continue;
      for (let U = corner ? Math.ceil(corner.h / r - .02) : 0, e = corner ? U + 3 : 1; U < e && U <= rows; U++) for (let c = C0; c <= C0 + (corner ? 2 : 0) && c < cols - 1; c++) {
        if (rows * cols - U * c !== COUNT) continue; const v = Math.abs(q - (corner ? .53 : .44)) * 1.4 + (corner ? (U * c * p * r - corner.w * corner.h) / (W * high) * 2 : 0); if (v < cost) { cost = v; best = { p, r, cols, rows, C0: c, R0: rows - U }; } }
    }
    if (!best) { const cols = 10, rows = 20; best = { p: W / cols, r: high / rows, cols, rows, C0: 0, R0: rows }; }
    const { p, r, cols, rows, C0, R0 } = best, j = clamp(Math.round(B.cx / p - .5), (R0 ? 0 : C0) + 1, cols - 2); C = { cx: (j + .5) * p, cy: top + r / 2, k: p / STEP }; return { ...best, j, cells: Array.from({ length: rows }, (_, i) => i < R0 ? [0, cols] : [C0, cols - C0]), go: Array.from({ length: rows }, (_, i) => tens.go(top + (i + .5) * r, i / (rows - 1), i >= R0 && C0 > 0)) };
  };
  const print = kk => {      // one row, printed once at the size it has at the end, and the windows of the pairs over the limit
    const f = field, k = C.k * D, w = f.p * D, h = Math.round(f.r * D), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(W * D); c.height = h; f.k = kk; for (let i = 0; i < f.cols; i++) pair(g, (i + .5) * w, h / 2, k, 1); f.row = c;
    /* the pairs over the limit: those the line has really pulled on the first row, the others spread over the ten minutes */
    f.hot = []; for (let i = f.cells[0][0]; i <= f.j; i++) { const n = kk - f.j + i; if (n > 0 && line.over(n)) f.hot.push([i, 0]); } const rest = COUNT - f.cells[0][1], m = OVER - f.hot.length;
    for (let i = 0; i < m; i++) {      // one in each fifth of what is left, never two side by side, never against the edge of the screen
      const l = []; let q = 0; for (let R = 1; R < f.cells.length; R++) for (let C = 0; C < f.cells[R][1]; C++, q++) if (q >= i * rest / m && q < (i + 1) * rest / m && C > 0 && C < f.cells[R][1] - 1) l.push([C + f.cells[R][0], R]);
      const ok = l.filter(([a, b]) => !f.hot.some(([c, d]) => Math.abs(a - c) < f.cols * .16 || Math.abs(b - d) < 2)); f.hot.push((ok.length ? ok : l)[Math.floor(chance(i + 11) * (ok.length || l.length))]);
    }
    f.win = Array.from({ length: KINDS }, (_, i) => { const e = document.createElement('canvas'), y = e.getContext('2d'); e.width = Math.round(w); e.height = h; y.fillStyle = '#060606'; y.fillRect(0, 0, e.width, h); if (hots) { const s = size(hots) / KINDS, t = hots.naturalHeight; y.imageSmoothingQuality = 'high'; y.globalCompositeOperation = 'lighter'; y.drawImage(hots, i * s, 0, s, t, w / 2 - 76 * k, h / 2 - 30 * k, 152 * k, 60 * k); } return e; });
  };
  /* one pair, centred on (X, Y), in pixels of the canvas. As it gets small its shadows deepen, and on a phone its outline is inked in */
  const pair = (g, X, Y, k, flat = 1, snap) => {
    const w = snap ? Math.round(152 * k) : 152 * k, h = snap ? Math.round(60 * k) : 60 * k * flat, im = pick(pics, w * .9), a = snap ? Math.round(X - 76 * k) : X - w / 2, b = snap ? Math.round(Y - 30 * k) : Y - h / 2; g.imageSmoothingQuality = 'high'; g.drawImage(im, a, b, w, h);
    const s = ease((1.9 * D - k) / (1.3 * D)), l = .42 * ease((.42 * D - k) / (.2 * D)); if (s > .01) { const v = g.globalAlpha; g.globalAlpha = v * s * .85; g.drawImage(pick(deep, w * .9), a, b, w, h); g.globalAlpha = v; }
    if (l > .01 && flat > .1) { g.save(); g.translate(X, Y); g.scale(k, k * flat); g.translate(0, -4); g.globalAlpha *= l; g.lineWidth = .8 * Math.min(D, 1.5) / k; g.strokeStyle = '#2c3031'; g.stroke(outline); g.restore(); }
  };
  let shots = []; const colours = n => { const s = shots.find(s => s.n === n && s.k === B.k); if (s) return s.l; const c = lit(n, 152 * Math.max(B.k, .5) * 2 * D); if (!c) return null; shots = [{ n, k: B.k, l: halves(c) }, ...shots].slice(0, 2); return shots[0].l; };
  const state = { z1: 0, z2: 0, T: 0, z3: 0 };
  /* the ten minutes leave as one belt, to the left, each row in its turn (tens.go: when it starts, how long it takes, which way it goes if not to the left), and the next part comes behind them */
  const roll = (i, z) => { const [a, d, way = -1] = field.go[i]; return way * run((z - a) / d) * W * 1.04; };
  /* when the last pair has left a box of the screen: words wait for it */
  const clear = (l, t, r, b) => { if (!field) field = plot(), field.k = -1; let z = 0; field.cells.forEach(([c, m], i) => { const y = C.cy + (i - .5) * field.r, [s, d, way] = field.go[i]; if (y > b || y + field.r < t) return; const need = (way > 0 ? r - c * field.p : (c + m) * field.p - l) / (W * 1.04); if (need > 0) z = Math.max(z, s + d * (need >= 1 ? 1 : inverse(need))); }); return z; };
  function draw(z1, z2, T, z3 = 0) {
    Object.assign(state, { z1, z2, T, z3 }); if (!pics || !A || !W) return; api.fresh = true; const [n0, e, u] = beltAt(T); if (!field) { field = plot(); field.k = -1; } if (z2 > 0 && field.k !== n0) print(n0);
    const from = z2 > 0 ? B : A, to = z2 > 0 ? C : B, t = ease(z2 > 0 ? z2 : z1), k = from.k * (to.k / from.k) ** t, q = from.k === to.k ? t : (k - from.k) / (to.k - from.k), px = mix(from.cx, to.cx, q) + (z3 > 0 ? roll(0, z3) : 0);      // a straight pull back: the screen shrinks towards one point
    const leave = 1 - ease(z2 / LEFT), stand = z2 <= 0 && z1 < 1 && !!tens.stand, turn = side ? (z2 > 0 ? 1 - ease((z2 - .04) / .24) : ease((z1 - .14) / .5)) * Math.PI / 2 : 0, flat = Math.cos(turn), thick = Math.sin(turn), py = side && stand ? mix(A.cy, B.cy - 26 * k * flat, ease(z1 / .4)) : mix(from.cy, to.cy, q), Y0 = side ? -2.5 : 404, K = k * D, see = side ? ease((z1 - .5) / .3) : ease((z1 - .1) / .5), shown = stand ? 1 : see * leave, say = (stand ? 1 : ease((z1 - .84) / .16)) * leave, ground = side ? 84 : 200, still = z1 <= 0 && !e;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = paper; x.fillRect(0, 0, cv.width, cv.height); const world = () => x.setTransform(K, 0, 0, K, px * D, (py - Y0 * k) * D), machine = () => stand ? x.setTransform(B.k * D, 0, 0, B.k * D, B.cx * D, (B.cy - Y0 * B.k) * D) : world(), mm = stand ? B.k : k, mx = stand ? B.cx : px, my = stand ? B.cy : py;
    const each = f => { const o = z3 > 0 ? field.cells[0] : 0, a = o ? n0 - field.j + o[0] : Math.max(1, Math.floor(n0 + e - px / k / STEP - .6)), b = o ? a + o[1] - 1 : Math.ceil(n0 + e + (W - px) / k / STEP + .6); for (let n = a; n <= b; n++) { const bad = n <= n0 && line.over(n); if (bad && (n < n0 || u >= 1)) continue; f(n, (n - n0 - e) * STEP, bad ? u : 0); } };
    const row = () => { x.setTransform(1, 0, 0, 1, 0, 0); each((n, d, out) => { const [far, turned, tip] = fall(out), X = (px + d * k) * D, Y = (py + far * A.out * k) * D; if (out && flat > .02) { x.save(); x.translate(X, Y); x.rotate(turned); pair(x, 0, 0, K, flat * tip); x.restore(); } else if (flat > .02) pair(x, X, Y, K, flat, still); }); lanes(); if (!side) beam(); };
    /* held upright, the sheet comes up from far below the belt: other lanes of pairs lie there, until the camera has drawn back */
    const lanes = () => { const a = tens.stand || tens.corner && W > H ? 0 : 1 - ease((z1 - .08) / .55); if (a <= 0) return; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a; for (let i = 1, Y; Y = py + i * 76 * k, Y - 30 * k < H; i++) each((n, d, out) => { if (!out) pair(x, (px + d * k) * D, Y * D, K, flat, still); }); x.globalAlpha = 1; };
    const slabs = a => { a *= side ? 1 : stand ? 1 : leave; if (a < .02) return; const own = stand && !side, k = own ? B.k : K / D; own ? machine() : world(); x.globalAlpha = a; x.lineWidth = 1.1 / k; x.strokeStyle = ink; x.fillStyle = paper; each((n, d, out) => { const h = 5 * a; x.beginPath(); x.rect(d - 73, -2.5 - h / 2 + fall(out)[0] * 70, 146, h); x.fill(); x.stroke(); }); x.globalAlpha = 1; };
    /* under the machine's own filter the pair shows its colours again: the window opens from the gap between the two belts. In the side view the others lie flat and one sees their edge; this one stands on the belt, as the camera sees it */
    const beam = () => {
      const keep = line.over(n0) ? 1 : 1 - ease((z2 - .1) / .4), a = ease((z1 - .66) / .34) * keep; if (a <= 0) return; const end = ease(z2), hw = mix(side ? 80 : 84, 80, end), hh = mix(side ? 42 : 58, field.r / C.k / 2, end), w = hw * (z1 < 1 ? a : 1), Y = py - hh * thick * k; x.setTransform(1, 0, 0, 1, 0, 0); x.save(); x.beginPath(); x.rect((px - w * k) * D, (Y - hh * k) * D, 2 * w * K, 2 * hh * K); x.clip(); x.globalAlpha = keep; x.fillStyle = '#060606'; x.fillRect((px - hw * k) * D - 1, (Y - hh * k) * D - 1, 2 * hw * K + 2, 2 * hh * K + 2);
      x.imageSmoothingQuality = 'high'; for (const n of e ? [n0, n0 + 1] : [n0]) { const l = colours(n); if (l) x.drawImage(pick(l, 152 * K), (px + ((n - n0 - e) * STEP - 76) * k) * D, (Y - 30 * k) * D, 152 * K, 60 * K); } x.restore(); x.globalAlpha = 1;
    };
    if (shown <= .004) { row(); if (side) { slabs(thick); beam(); } }
    else {
      if (side) { x.save(); x.beginPath(); x.rect(0, 0, cv.width, (my + 190 * mm) * D); x.clip(); } if (stand) row();
      for (const s of draws) {
        const see = shown; if (side && (s.y > 200 && s.is !== 'row' || s.lead && !leads)) continue; if (s.is === 'row') { if (!side && !stand) row(); continue; } if (s.is === 'slabs') { x.globalAlpha = 1; if (side) { if (!stand) row(); slabs(thick); } else slabs(see); continue; } if (see <= .004 || s.beam) continue;
        machine(); if (s.is === 'bin') { x.globalAlpha = see; x.setTransform(1, 0, 0, 1, 0, 0); x.translate((mx - 322 * mm) * D, (my + (582 - Y0) * mm) * D); x.rotate(-9 * Math.PI / 180); pair(x, 0, 4 * mm * D, mm * D, 1); x.globalAlpha = 1; continue; }
        if (s.is === 'text') { if (say <= 0) continue; x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = say; x.font = api.font; x.textAlign = s.a; x.textBaseline = s.mid ? 'middle' : 'alphabetic'; const half = s.name && side ? 14 + x.measureText(s.t).width / 2 : 0, X = Math.max(half, mx + (s.x + (s.under && side ? -38 : 0)) * mm), Y = my + (s.y - Y0 + (s.under && side ? -40 : 0)) * mm; if (stand && (Y - 20 < api.edge(Math.max(0, X - 30)) || (side ? flat > .2 && (s.under || s.name && s.y < 0) : z1 < CLOSE))) { x.globalAlpha = 1; continue; }/* on a phone the jet and the bin are cut by the edge of the screen, their names are not */ if (s.halo) { x.lineWidth = 8; x.strokeStyle = paper; x.lineJoin = 'round'; x.strokeText(s.t, X, Y); } x.fillStyle = s.fill; x.fillText(s.t, X, Y); x.globalAlpha = 1; continue; }
        x.globalAlpha = see; if (s.fill) { x.fillStyle = s.fill; x.fill(s.p); } if (s.stroke) { x.strokeStyle = s.stroke; x.lineWidth = s.w / mm; x.lineJoin = 'round'; x.stroke(s.p); } x.globalAlpha = 1;
      }
      if (side) { x.restore(); beam(); } else { x.setTransform(1, 0, 0, 1, 0, 0); const a = ease((z1 - .9) / .1) * leave; if (a > 0) { x.globalAlpha = a; x.fillStyle = '#efefed'; for (const s of [-30, 30]) x.fillRect(Math.round((px + s * k) * D), (py - 58 * k) * D, D, 116 * K); x.globalAlpha = 1; } }      // the slice read at one moment, as wide as the gap
    }
    api.low = 1e9; if (z2 > 0) {      // the minutes before and after come up under the belt while the drawing makes room; its own row stays, and becomes the first
      const f = field, s = k / C.k, w = f.p * s * D, h = f.r * s * D, X0 = (px - (f.j + .5) * f.p * s) * D, Y0_ = (py - f.r * s / 2) * D, full = z2 >= 1, cell = f.p * D, L = f.cells.length; x.imageSmoothingQuality = 'high'; x.setTransform(1, 0, 0, 1, 0, 0); api.low = Y0_ / D + L * f.r * s - tens.bottom;
      const at = (i, h) => full ? Math.round(Y0_ + i * h) : Y0_ + i * h;
      const come = i => ease((z2 - .02 - (side ? .2 : .26) * i / L) / (side ? .13 : .16)), away = 1 - ease((z2 - .7) / .25);
      if (flat > .02 && away > 0) for (let i = 1; at(-i, h) + h > tens.top * D; i++) { const a = come(i) * away; if (a <= 0) break; x.globalAlpha = a; x.drawImage(f.row, 0, 0, f.cols * cell, f.row.height, X0 + (1 - come(i)) * w * .8, at(-i, h) + h * (1 - flat) / 2, f.cols * w, h * flat); }      // the belt has other minutes above too: they pass under the header as the camera rises, and no part of the paper is ever left bare
      if (flat > .02) for (let i = 1; i < L; i++) { const a = come(i); if (a <= 0) break; const [c, m] = f.cells[i], X = X0 + c * w + (1 - a) * w * .8 + (z3 > 0 ? (roll(i, z3) - roll(0, z3)) * D : 0); x.globalAlpha = a; x.drawImage(f.row, c * cell, 0, m * cell, f.row.height, X, at(i, h) + h * (1 - flat) / 2, m * w, full ? f.row.height : h * flat); }
      if (f.cells[0][0] && !z3) { x.globalAlpha = ease((z2 - .5) / .4); x.fillStyle = paper; x.fillRect(0, at(0, h) - 2, X0 + f.cells[0][0] * w, h + 4); x.globalAlpha = 1; }      // where the price takes the whole height, the belt ends beside it
      beam(); f.hot.forEach(([c, i], q) => { if (c === f.j && !i) return; const a = ease((z2 - .56 - .3 * i / L) / .14); if (a <= 0) return; x.globalAlpha = a; const X = X0 + c * w + (z3 > 0 ? (roll(i, z3) - roll(0, z3)) * D : 0); x.drawImage(f.win[q % KINDS], X, at(i, h), w, full ? f.row.height : h); }); x.globalAlpha = 1;
    }
  }
  /* the first drawing of each kind costs the graphics card up to 70 ms: it is done once while the reader is still at the top, one kind at a time, and thrown away */
  const rehearse = async free => {
    const bin = document.createElement('canvas').getContext('2d'), rest = () => new Promise(r => setTimeout(r, 20));
    for (const [a, b, c = 0] of [[0, 0], [.3, 0], [.6, 0], [.95, 0], [1, 0], ...[.1, .15, .25, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .95, 1].map(b => [1, b]), [1, 1, .15], [1, 1, .4], [1, 1, .7]]) { while (!api.ready) await rest(); if (!free()) break; const { z1, z2, T, z3 } = state; draw(a, b, T || 417, c); bin.drawImage(cv, 0, 0, 1, 1); Object.assign(state, { z1, z2, T, z3 }); await rest(); }
    api.again();
  };
  const api = { fresh: false, edge: () => -1e9, lay, draw, rehearse, clear, ready: false, wake: () => { }, font: '15.5px "Isochromat Sans"', again: () => draw(state.z1, state.z2, state.T, state.z3), get at() { return { A, B, C, field, ...state }; } }; return api;
}
