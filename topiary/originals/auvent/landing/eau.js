/* Auvent · the water of the rain gauge (classic script, exposes window.Auvent.eau).
   The picture is the photo of the dry tube (images/tube-sec.webp); everything wet is computed here, pixel by pixel, on a
   2D canvas (no WebGL: no context, no shader to compile, the same picture in every browser). The first image of the page,
   images/pluviometre-15*.webp, was made by this same code (essais/auvent/cuire.py): nothing changes when it takes over.

   What is computed, in the pixels of the photo (1360 × 2048):
   - the body: a cylinder full of water is a lens. A ray that enters at u (−1 to 1 across the tube) is bent by asin(u/n) and
     meets the middle plane, where the rod and the scale are, at u − √(1 − u²)·tan(asin u − asin(u/n)). The rod therefore
     looks a third thicker under water, the scale moves outwards, and at the wall nothing moves: no seam;
   - its colour: water absorbs red first (Beer-Lambert), along the chord the ray crosses, a little denser towards the bottom;
   - the surface: an ellipse (the photo is taken from slightly above), which mirrors the dry tube above it, more at the back;
   - the meniscus: the water climbs along the glass; the contact line catches the light, the bend below it is darker;
   - drops that form under the collar, fall, strike the surface, and the rings they send, up to the wall.
   At rest nothing runs: the loop stops when the water is still. */
(function () {
  const A = (window.Auvent = window.Auvent || {});
  // Landmarks of the photo; TUBE is the crop images/tube-sec.webp
  const TUBE = { x: 490, y: 446, w: 380, h: 1110 };
  const G = { axe: 680, r: 177, haut: 470, zero: 1509.6, grad: 29.6, tige: 681, rt: 18.5, fond: 1522 };
  const N = 1.33;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lisse = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  // height of the ellipse over its width: the camera sees the bottom from higher than the collar
  const aplat = (y) => 0.074 + 0.036 * clamp((y - 455) / 1070);
  const niveau = (mm) => G.zero - mm * G.grad;
  const lentille = (u) => {
    const a = Math.min(0.99999, Math.abs(u)), t = Math.asin(a), x = a - Math.sqrt(1 - a * a) * Math.tan(t - Math.asin(a / N));
    return u < 0 ? -x : x;
  };

  // The two still pictures at the resolution of the screen: the dry tube, and the tube full of water.
  // ech: pixels of the canvas per pixel of the photo; ox, oy: where the photo's (0, 0) falls on the canvas.
  // A generator: it pauses every few rows, so that the page can spread the work over several frames.
  function* preparation(photo, W, H, ech, ox, oy) {
    const sec = document.createElement('canvas'); sec.width = W; sec.height = H;
    const cs = sec.getContext('2d', { willReadFrequently: true });
    cs.imageSmoothingEnabled = true; cs.imageSmoothingQuality = 'high';
    // halve first when the photo is much larger than the screen: a single bilinear pass would skip pixels
    let src = photo, sw = TUBE.w, sh = TUBE.h, f = 1;
    while (ech * f < 0.5) {
      const c = document.createElement('canvas'); c.width = Math.round(sw / 2); c.height = Math.round(sh / 2);
      const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height);
      src = c; sw = c.width; sh = c.height; f *= 2;
    }
    cs.drawImage(src, ox + TUBE.x * ech, oy + TUBE.y * ech, TUBE.w * ech, TUBE.h * ech);
    const ds = cs.getImageData(0, 0, W, H), s = ds.data;
    // soft edges: outside the glass the canvas shows nothing, the picture below goes on
    const bord = new Float32Array(W);
    for (let i = 0; i < W; i++) { const u = Math.abs((i + 0.5 - ox) / ech - G.axe) / G.r; bord[i] = 1 - lisse(0.982, 1.004, u); }
    // each column of the wet picture reads the dry one through the lens, averaged over what it covers
    const K = 8, plis = new Float32Array(W * K), long = new Float32Array(W), cote = new Float32Array(W), fen = new Float32Array(W);
    for (let i = 0; i < W; i++) {
      for (let k = 0; k < K; k++) {
        const u = clamp(((i + (k + 0.5) / K - ox) / ech - G.axe) / G.r, -1, 1);
        plis[i * K + k] = ox + (G.axe + lentille(u) * G.r) * ech - 0.5;
      }
      const u = clamp(Math.abs(((i + 0.5 - ox) / ech - G.axe) / G.r));
      long[i] = Math.sqrt(1 - (u / N) * (u / N)); cote[i] = u;
      const X = ((i + 0.5 - ox) / ech - G.axe) / G.r; fen[i] = 0.34 * Math.exp(-(((X + 0.72) / 0.07) ** 2)) + 0.16 * Math.exp(-(((X - 0.76) / 0.06) ** 2));
    }
    const plein = document.createElement('canvas'); plein.width = W; plein.height = H;
    const cp = plein.getContext('2d', { willReadFrequently: true }), dp = cp.createImageData(W, H), p = dp.data;
    for (let j = 0; j < H; j++) {
      if (j % 24 === 0) yield;
      const y = (j + 0.5 - oy) / ech, prof = clamp((y - 480) / 1040), dens = 0.42 + 1.3 * Math.pow(prof, 1.3);
      const bas = lisse(1496, 1524, y);                                   // the floor of the tube keeps its own reflections
      for (let i = 0; i < W; i++) {
        let r = 0, g = 0, b = 0;
        for (let k = 0; k < K; k++) {
          const x = clamp(plis[i * K + k], 0, W - 1.001), x0 = x | 0, t = x - x0, q = (j * W + x0) * 4;
          r += s[q] + (s[q + 4] - s[q]) * t; g += s[q + 1] + (s[q + 5] - s[q + 1]) * t; b += s[q + 2] + (s[q + 6] - s[q + 2]) * t;
        }
        r /= K; g /= K; b /= K;
        const o = (j * W + i) * 4, u = cote[i];
        // the outer skin of the glass reflects the same room, wet or dry
        const peau = 0.62 * lisse(0.78, 0.95, u);
        r += (s[o] - r) * peau; g += (s[o + 1] - g) * peau; b += (s[o + 2] - b) * peau;
        const L = long[i] * dens * (1 - 0.35 * bas);
        // the lens gathers the light in the middle and leaves the sides dark; the window of the photo comes through on the left
        const ombre = (1 - 0.5 * lisse(0.52, 0.99, u)) * (1 + 0.1 * Math.exp(-(u * u) / 0.14) + fen[i]);
        p[o] = Math.min(255, r * Math.exp(-0.94 * L) * ombre); p[o + 1] = Math.min(255, g * Math.exp(-0.41 * L) * ombre); p[o + 2] = Math.min(255, b * Math.exp(-0.085 * L) * (0.3 + 0.7 * ombre));
        p[o + 3] = 255;
      }
    }
    // same soft edge on both, and at the floor
    const pied = new Float32Array(H);
    for (let j = 0; j < H; j++) { const y = (j + 0.5 - oy) / ech; pied[j] = lisse(G.haut - 4, G.haut + 2, y); }
    yield;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const o = (j * W + i) * 4, y = (j + 0.5 - oy) / ech, u = cote[i], sol = G.fond + 19 * Math.sqrt(1 - u * u);
      const a = Math.min(s[o + 3] / 255, bord[i]) * pied[j] * (1 - lisse(sol - 5, sol + 1, y));
      s[o + 3] = p[o + 3] = Math.round(255 * a);
    }
    cs.putImageData(ds, 0, 0); cp.putImageData(dp, 0, 0);
    return { W, H, ech, ox, oy, sec, plein, s, p, bord, cote, goutte: goutte(ech) };
  }

  function preparer(...a) { const g = preparation(...a); let e; do e = g.next(); while (!e.done); return e.value; }

  // A falling drop: a small lens that shows the room upside down (dark above, light below), with a rim and one glint
  function goutte(ech) {
    const R = 10 * ech, m = 2, n = Math.ceil(2 * R + 2 * m), c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data, q = 4;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let k = 0; k < q * q; k++) {
        const X = (i + ((k % q) + 0.5) / q - n / 2) / R, Y = (j + (((k / q) | 0) + 0.5) / q - n / 2) / R, l = X * X + Y * Y;
        if (l > 1) continue;
        const z = Math.sqrt(1 - l), v = 0.5 + 0.5 * Y, bordure = 1 - 0.72 * Math.pow(1 - z, 1.6);
        const e = Math.exp(-((X + 0.36) ** 2 + (Y + 0.42) ** 2) / 0.035) * 0.95;
        r += (28 + 172 * v * v) * bordure + 225 * e; g += (74 + 146 * v) * bordure + 210 * e; b += (150 + 96 * v) * bordure + 170 * e; a++;
      }
      if (!a) continue;
      const o = (j * n + i) * 4; d[o] = Math.min(255, r / a); d[o + 1] = Math.min(255, g / a); d[o + 2] = Math.min(255, b / a); d[o + 3] = (255 * a) / (q * q);
    }
    x.putImageData(im, 0, 0);
    return { c, n, R };
  }

  // ---------- Waves: height (photo pixels) and slope of the surface at (x, z), in tube radii, at time t (s) ----------
  // Each drop sends a short packet of rings; what the wall sends back is the tube's own round mode, which dies slower.
  // What depends on the time alone is computed once per picture (actifs), the rest at every point (onde).
  function actifs(chocs, t) {
    const paquets = []; let mode = 0;
    for (const c of chocs) {
      const T = t - c.t; if (T < 0 || T > 1.7) continue;
      paquets.push(c.x, c.z, 2.1 * T, c.a * Math.exp(-T / 0.34) * (T < 0.06 ? T / 0.06 : 1));
      // round mode: J0-like, one hump in the middle, amplitude rises once the packet has met the wall
      mode += c.a * 0.5 * lisse(0.12, 0.42, T) * Math.exp(-T / 0.42) * Math.cos(13.5 * T);
    }
    return { paquets, mode };
  }
  function onde(A, x, z, out) {
    let h = 0, dx = 0, dz = 0; const q = A.paquets, k = 15;
    for (let i = 0; i < q.length; i += 4) {
      const X = x - q[i], Z = z - q[i + 1], r = Math.sqrt(X * X + Z * Z) + 1e-4, front = r - q[i + 2], f2 = front * front;
      if (f2 > 0.45) continue;                                            // the packet is elsewhere (under 1/8000 of its height)
      const a = q[i + 3] * Math.exp(-f2 / 0.05), f = k * front;
      h += a * Math.cos(f);
      const pente = -a * k * Math.sin(f) * 0.12;
      dx += (pente * X) / r; dz += (pente * Z) / r;
    }
    if (A.mode) {
      const R2 = Math.sqrt(x * x + z * z), p2 = -A.mode * 5.4 * Math.sin(5.4 * R2) * 0.2;
      h += A.mode * Math.cos(5.4 * R2);
      dx += (p2 * x) / (R2 + 1e-3); dz += (p2 * z) / (R2 + 1e-3);
    }
    out[0] = h; out[1] = dx; out[2] = dz;
  }

  // ---------- One picture ----------
  // etat: { mm, t, chocs, gouttes, houle }; houle: { a, p } a slow tilt left by a level that moved
  const tmp = [0, 0, 0];
  function peindre(ctx, P, etat) {
    const { W, H, ech, ox, oy, s, p, bord } = P;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(P.sec, 0, 0);
    const vide = lisse(0.02, 0.6, etat.mm);                               // under half a millimetre, the film of water thins out
    if (vide <= 0) { chutes(ctx, P, etat, 1e9); return; }
    const yc = niveau(etat.mm), ry = aplat(yc) * G.r, men = 9.5;
    const chocs = actifs(etat.chocs || [], etat.t || 0), ho = etat.houle || { a: 0, p: 0 };
    const j0 = Math.max(0, Math.floor(oy + (yc - ry - men - 16) * ech)), j1 = Math.min(H, Math.ceil(oy + (yc + ry + 40) * ech));
    if (j1 < H) { ctx.clearRect(0, j1, W, H - j1); ctx.drawImage(P.plein, 0, j1, W, H - j1, 0, j1, W, H - j1); }
    const im = ctx.createImageData(W, Math.max(1, j1 - j0)), d = im.data;
    const SS = ech < 0.6 ? 4 : 3, larg = 1 / ech;
    for (let i = 0; i < W; i++) {
      if (bord[i] <= 0) continue;
      const x = ((i + 0.5 - ox) / ech - G.axe) / G.r, X = clamp(x, -1, 1), c = Math.sqrt(1 - X * X);
      const incl = ho.a * X * Math.cos(ho.p);
      onde(chocs, X, c, tmp); const hf = tmp[0] + incl;
      onde(chocs, X, -c, tmp); const hb = tmp[0] + incl;
      const yf = yc + ry * c - hf, yb = yc - ry * c - hb;                 // where the flat surface meets the front and back walls
      const cf = yf - men, cb = yb - men * 0.8;                           // contact lines: the water climbs the glass
      const dansTige = Math.abs((i + 0.5 - ox) / ech - G.tige) < G.rt;
      const lum = Math.exp(-((X + 0.52) ** 2) / 0.05) + 0.4 * Math.exp(-((X - 0.7) ** 2) / 0.02);   // the window of the photo, left; its echo, right
      for (let j = j0; j < j1; j++) {
        const q = (j * W + i) * 4; let r = 0, g = 0, b = 0;
        for (let k = 0; k < SS; k++) {
          const y = (j + (k + 0.5) / SS - oy) / ech;
          let R, V, B;
          if (y < cb) { R = s[q]; V = s[q + 1]; B = s[q + 2]; }           // dry glass
          else if (y < cf) {
            if (dansTige && y < yc + 1.5) { R = s[q]; V = s[q + 1]; B = s[q + 2]; }                     // the rod goes through
            else {
              // the surface, seen at a low angle: a mirror of the dry tube, and the water below it at the front
              const v = c > 0.02 ? clamp((y - yc) / (ry * c), -1, 1) : 0, z = v * c;
              onde(chocs, X, z, tmp);
              const miroir = 0.44 + 0.3 * (0.5 - 0.5 * v);
              // reflection: the dry picture just above, upside down, shifted by the slope of the wave
              const yr = cb - 6 - (y - cb) * 2.2 - tmp[2] * 42, jr = clamp(Math.round(oy + yr * ech), 0, H - 1), ir = clamp(Math.round(i + tmp[1] * 22 * ech), 0, W - 1), qr = (jr * W + ir) * 4;
              const eclat = clamp(1 + 0.42 * tmp[2] + 0.22 * tmp[1], 0.5, 1.5);
              R = (s[qr] * miroir + 46 * (1 - miroir)) * eclat; V = (s[qr + 1] * miroir * 1.02 + 104 * (1 - miroir)) * eclat; B = (s[qr + 2] * miroir * 1.03 + 196 * (1 - miroir)) * eclat;
              const pres = Math.exp(-(y - cb) / 3.2);                     // the back of the meniscus, in shade
              R *= 1 - 0.45 * pres; V *= 1 - 0.34 * pres; B *= 1 - 0.18 * pres;
            }
          } else {
            // under the contact line: the bend of the meniscus darkens the light, then the body of the water
            const u = y - cf, q2 = q, courbe = Math.exp(-((u - 5.5) * (u - 5.5)) / 26), halo = Math.exp(-((u - 19) * (u - 19)) / 90);
            const e = 1 - 0.46 * courbe + 0.13 * halo;
            R = p[q2] * (e - 0.12 * courbe); V = p[q2 + 1] * e; B = p[q2 + 2] * (e + 0.16 * courbe);
          }
          // the contact lines catch the light: a fine bright thread, brightest where the window is
          const ef = larg * 0.62, lf = Math.exp(-(((y - cf) / Math.max(1.5, ef)) ** 2)) * (0.34 + 0.62 * lum) * (0.35 + 0.65 * c);
          const lb = Math.exp(-(((y - cb) / Math.max(1.1, ef * 0.8)) ** 2)) * (0.12 + 0.3 * lum) * c * (dansTige ? 0 : 1);
          const li = clamp(lf + lb); R += (250 - R) * li; V += (253 - V) * li; B += (255 - B) * li;
          r += R; g += V; b += B;
        }
        const o = ((j - j0) * W + i) * 4;
        d[o] = s[q] + (r / SS - s[q]) * vide; d[o + 1] = s[q + 1] + (g / SS - s[q + 1]) * vide; d[o + 2] = s[q + 2] + (b / SS - s[q + 2]) * vide; d[o + 3] = s[q + 3];
      }
    }
    ctx.putImageData(im, 0, j0);
    chutes(ctx, P, etat, yc);
  }

  // Drops: they swell under the collar, fall (v = g·t, stretched by their speed), and throw a small column when they strike
  const PESANTEUR = 5200, NAISSANCE = 0.34;                               // photo pixels per s²; s
  const tombee = (yc) => Math.sqrt((2 * Math.max(1, yc - G.haut - 12)) / PESANTEUR);
  function chutes(ctx, P, etat, yc) {
    const { ech, ox, oy, goutte: g } = P, t = etat.t || 0;
    for (const c of etat.gouttes || []) {
      const T = t - c.t; if (T < 0) continue;
      const cx = ox + (G.axe + c.x * G.r) * ech, fin = NAISSANCE + tombee(yc > 1e8 ? G.fond : yc);
      if (T < fin) {
        const nee = clamp(T / NAISSANCE), chute = Math.max(0, T - NAISSANCE), y = G.haut + (T < NAISSANCE ? 9 * nee - 2 : 7 + 0.5 * PESANTEUR * chute * chute);
        const v = PESANTEUR * chute, et = 1 + Math.min(0.9, v / 2600), k = (c.r || 0.85) * (0.35 + 0.65 * nee * (2 - nee));
        const w = g.n * k / Math.sqrt(et), h = g.n * k * et;
        ctx.save();
        ctx.beginPath(); ctx.rect(0, oy + (G.haut - 2) * ech, P.W, P.H); ctx.clip();
        ctx.drawImage(g.c, cx - w / 2, oy + y * ech - h / 2, w, h);
        ctx.restore();
      } else if (yc < 1e8) {
        // the rebound: a thread of water that rises, pinches and falls back within a third of a second
        const u = (T - fin - 0.07) / 0.34; if (u <= 0 || u >= 1) continue;
        const haut = 27 * (c.r || 0.85) * Math.sin(Math.PI * u), base = yc + c.z * aplat(yc) * G.r;
        const X = cx, Y = oy + base * ech, hh = haut * ech, w = (6.2 - 3 * u) * ech;
        const gr = ctx.createLinearGradient(X - w, 0, X + w, 0);
        gr.addColorStop(0, 'rgba(24,70,140,.85)'); gr.addColorStop(0.35, 'rgba(236,245,255,.95)'); gr.addColorStop(1, 'rgba(70,120,196,.85)');
        ctx.fillStyle = gr; ctx.beginPath();
        ctx.moveTo(X - w * 1.7, Y); ctx.quadraticCurveTo(X - w * 0.8, Y - hh * 0.2, X - w * 0.6, Y - hh * 0.66);
        ctx.arc(X, Y - hh, w * 0.95, Math.PI * 0.86, Math.PI * 0.14); ctx.quadraticCurveTo(X + w * 0.8, Y - hh * 0.2, X + w * 1.7, Y); ctx.fill();
      }
    }
  }

  // ---------- The instrument on the page ----------
  // cv: the canvas, inside the figure `hote`, which has the proportions of the photo. The level follows a critically damped
  // spring (no overshoot, may be sent elsewhere at any moment); the surface tilts with the acceleration, as in a glass that
  // is being filled, and calms down by itself. o: { mm, source, calme(), surNiveau(mm) }.
  function monter(cv, hote, o) {
    const ctx = cv.getContext('2d');
    const e = { mm: o.mm, t: 0, chocs: [], gouttes: [], houle: { a: 0, p: 0 } };
    let P = null, photo = null, cible = o.mm, v = 0, vh = 0, raf = 0, avant = 0, visible = true, tour = 0, vive = false, attente = 0;
    const lire = () => new Promise((ok, non) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = non; im.src = o.source; }).then((im) => im.decode().then(() => im));
    async function preparerIci() {
      const jeton = ++tour;
      try { photo = photo || await lire(); } catch (_) { return; }
      const R = hote.getBoundingClientRect(); if (!R.height || jeton !== tour) return;
      // the canvas sits on whole pixels of the screen; ox and oy say where the photo really starts
      const dpr = devicePixelRatio || 1, ech = (R.height / 2048) * dpr, X = (R.left + scrollX) * dpr, Y = (R.top + scrollY) * dpr;
      const cx = Math.floor(X + TUBE.x * ech), cy = Math.floor(Y + TUBE.y * ech), W = Math.ceil(TUBE.w * ech) + 2, H = Math.ceil(TUBE.h * ech) + 2;
      const g = preparation(photo, W, H, ech, X - cx, Y - cy);
      let r = g.next();
      while (!r.done) {
        await new Promise((ok) => requestAnimationFrame(ok)); if (jeton !== tour) return;
        const fin = performance.now() + 3; do r = g.next(); while (!r.done && performance.now() < fin);
      }
      P = r.value; cv.width = W; cv.height = H;
      Object.assign(cv.style, { left: (cx - X) / dpr + 'px', top: (cy - Y) / dpr + 'px', width: W / dpr + 'px', height: H / dpr + 'px' });
      peindre(ctx, P, e); if (vive) cv.classList.add('vive'); reveiller();
    }
    const bouge = () => Math.abs(cible - e.mm) > 0.003 || Math.abs(v) > 0.02 || Math.abs(e.houle.a) > 0.03 || Math.abs(vh) > 0.3 || e.chocs.length || e.gouttes.length;
    function reveiller() { if (raf || !visible || !bouge()) return; avant = 0; raf = requestAnimationFrame(image); }
    function image(now) {
      raf = 0;
      let dt = avant ? Math.min(0.034, (now - avant) / 1000) : 0; avant = now; e.t += dt;
      const W0 = 5.4, WH = 13, n = Math.ceil(dt / 0.004) || 0; if (n) dt /= n;
      for (let i = 0; i < n; i++) {
        const a = W0 * W0 * (cible - e.mm) - 2 * W0 * v; v += a * dt; e.mm += v * dt;
        const ah = -WH * WH * e.houle.a - 2 * 0.13 * WH * vh + clamp(a, -160, 160) * 3.4; vh += ah * dt; e.houle.a += vh * dt;
      }
      const yc = e.mm < 0.05 ? G.fond : niveau(e.mm);
      for (const g of e.gouttes) if (!g.fin && e.t - g.t >= NAISSANCE + tombee(yc)) { g.fin = e.t; if (e.mm > 0.4) e.chocs.push({ x: g.x, z: g.z, t: e.t, a: g.a }); }
      e.gouttes = e.gouttes.filter((g) => !g.fin || e.t - g.fin < 0.45); e.chocs = e.chocs.filter((c) => e.t - c.t < 1.6);
      if (!bouge()) { e.mm = cible; v = vh = e.houle.a = 0; }
      if (P) { peindre(ctx, P, e); montrer(); }
      o.surNiveau(e.mm);
      if (bouge() && visible) raf = requestAnimationFrame(image);
    }
    function montrer() { if (!vive) { vive = true; cv.classList.add('vive'); } }
    function poser(mm) { cible = e.mm = mm; v = vh = e.houle.a = 0; e.gouttes = []; e.chocs = []; cancelAnimationFrame(raf); raf = 0; vive = true; if (P) { peindre(ctx, P, e); cv.classList.add('vive'); } o.surNiveau(mm); }
    // drops on the clock of the water: they fall beside the rod, never twice at the same place
    const LIEUX = [[-0.34, 0.42], [0.3, 0.5], [-0.52, 0.16], [0.46, 0.2], [-0.24, 0.6], [0.56, 0.38]]; let lieu = 0;
    function pleuvoir(instants) {
      if (o.calme()) return;
      for (const s of instants) { const [x, z] = LIEUX[lieu++ % LIEUX.length]; e.gouttes.push({ x, z, t: e.t + s, a: 4.6, r: 0.8 + 0.1 * (lieu % 3) }); }
      reveiller();
    }
    function aller(mm) { cible = mm; if (o.calme()) poser(mm); else reveiller(); }
    new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible) reveiller(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } }).observe(hote);
    let h0 = hote.clientHeight, w0 = innerWidth;
    new ResizeObserver(() => { const h = hote.clientHeight; if (h === h0 && innerWidth === w0) return; h0 = h; w0 = innerWidth; clearTimeout(attente); attente = setTimeout(preparerIci, 160); }).observe(hote);
    return { aller, poser, pleuvoir, preparer: preparerIci, get mm() { return e.mm; } };
  }

  A.eau = { TUBE, G, niveau, preparer, peindre, tombee, NAISSANCE, monter,
    // the mouth of the funnel, for the rain of the hero
    IMG: { w: 1360, h: 2048, bordG: 265, bordD: 1095, bordY: 82 } };
})();
