/* Understudy: Act II: the empty house, lit by the screen alone (after Hiroshi Sugimoto's « Theaters »).
   The house is a picture, img/house*.webp: one room in metres, one light (the screen), computed once by a path tracer. Its
   camera is solved so that the screen of the room falls exactly on the glass; so it is only laid there, at the glass's
   scale: PLATE gives the picture's half width and top edge, in widths of the glass, from the middle of the glass's top,
   then the light of the barest screen and how fast the house follows above it.
   Two pictures: the hall for the 80-column screen, a narrower one for the phone's upright screen.
   The film grain of the cover is laid on it at the display's own pixels. The light then follows what the screen shows
   (its opacity alone): a full page of fields lights the stalls, the bare menu leaves them darker; when the performance
   stops, the house goes down with it. Reduced motion: the same picture, still. */
(() => {
  'use strict';
  const act = document.querySelector('.act--2');
  const screen = document.querySelector('[data-screen]');
  if (!act || !screen) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const PLATE = { wide: { src: 'img/house.webp?v=1', x: 1.5, y: -0.3, lo: 0.071, gain: 9.5 }, phone: { src: 'img/house-phone.webp?v=1', x: 0.62, y: -0.42, lo: 0.086, gain: 6.5 } };

  const cv = document.createElement('canvas'); cv.className = 'house'; cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d', { alpha: false });
  if (!g) return;
  act.prepend(cv);

  // fine film grain, made once: a still tile, it never shimmers
  let GRAIN = null;
  function grain() {
    if (GRAIN) return GRAIN;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), im = x.createImageData(256, 256);
    let s = 7;
    const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = clamp(0.5 + (r() + r() + r() - 1.5) * 0.55) * 255; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0);
    return (GRAIN = g.createPattern(c, 'repeat'));
  }

  let drawn = '', on = false, ready = false, plate = PLATE.wide;
  function draw() {
    const W = act.clientWidth, H = act.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !H) return;
    const a = act.getBoundingClientRect(), s = screen.getBoundingClientRect(), upright = s.height > s.width, P = PLATE[upright ? 'phone' : 'wide'];
    if (!P.img) {
      P.img = new Image(); P.img.decoding = 'async'; P.img.fetchPriority = 'low'; P.img.src = P.src;
      P.img.decode().then(() => { P.ok = true; drawn = ''; draw(); }, () => { P.img = null; });
    }
    if (!P.ok) return;
    const x = s.left - a.left + s.width / 2, y = s.top - a.top, w = s.width;
    const key = [W, H, dpr, x, y, w].map((n) => Math.round(n * 100)).join(',');
    if (key === drawn) return;
    drawn = key;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#100E0B'; g.fillRect(0, 0, cv.width, cv.height);
    g.imageSmoothingQuality = 'high';
    const pw = 2 * P.x * w, ph = pw * P.img.naturalHeight / P.img.naturalWidth;
    g.drawImage(P.img, (x - P.x * w) * dpr, (y + P.y * w) * dpr, pw * dpr, ph * dpr);
    // the grain lives in what is lit: it hardly lifts the black
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.2; g.fillStyle = grain(); g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    plate = P; ready = true; run();
  }

  // ---------- the light follows the screen ----------
  let raf = 0, last = 0, sm = -1, down = 0, dim = 0, shown = -1, onAt = 0;
  addEventListener('us:house', (e) => { down = e.detail; });   // the performance stops (understudy.js)
  // the screen comes on: the house appears with it, in seven tenths of a second
  const glow = (now) => { if (!screen.__on) return 0; if (!onAt) onAt = now; const u = clamp((now - onAt) / 700); return 1 - Math.pow(1 - u, 3); };
  function tick(now) {
    raf = 0;
    if (!on || !ready || RM.matches) return;
    const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    const lum = screen.__lum || 0.05;   // the screen's mean light, counted by understudy.js as it writes (no read-back)
    if (sm < 0) sm = lum;
    sm += (lum - sm) * (1 - Math.exp(-dt / 0.28));
    dim += (down - dim) * (1 - Math.exp(-dt / 0.32));
    const o = Math.round(clamp(0.6 + (sm - plate.lo) * plate.gain, 0.55, 1) * (1 - 0.45 * dim) * glow(now) * 500) / 500;
    if (o !== shown) { cv.style.opacity = String(o); shown = o; }
    raf = requestAnimationFrame(tick);
  }
  function run() {
    if (RM.matches) { cancelAnimationFrame(raf); raf = 0; cv.style.opacity = '0.9'; shown = -1; return; }
    if (on && ready && !raf) { last = 0; raf = requestAnimationFrame(tick); }
  }
  new IntersectionObserver((es) => { for (const e of es) on = e.isIntersecting; run(); }, { rootMargin: '10% 0px' }).observe(act);
  RM.addEventListener('change', run);

  // laid once, before the act is reached, then on every change of layout, in the same frame as the layout (a ResizeObserver
  // runs before paint): the room never lags behind the screen
  const ro = new ResizeObserver(draw);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { ro.observe(act); ro.observe(screen); });
})();
