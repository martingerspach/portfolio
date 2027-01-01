/* One place in the page gives one picture: the same on the way down and on the way up, however fast the page goes.
   F.y is that place, the scroll position seen through one critically damped follower, a tenth of a second behind. It smooths the wheel, it starts nothing.
   Every layer is a function of F.y, and the passages are written down once, in places of the page (timeline): morning, order, night, turn, name.
   Three things only have a clock: what the visitor asks for (a shop, a country, an order), the dissolve of a large jump, and the pictures that arrive late.
   One orange pair goes through it all: from the file to its step, from the parcel to the close view, and back into the name, where its cup is the last o. */
(() => {
  const K = window.Core, { P, S, $, $$, t } = K, root = document.documentElement, PL = window.PLACES, phone = K.phone;
  const stage = $('.stage'), box = $('.box'), sky = $('.sky'), chart = $('.chart'), cv = $('.forty'), cx = cv.getContext('2d'), day = $('.daylight'), rise = [$('.rise'), $('.g-rise')], dusk = [$('.dusk'), $('.g-dusk')], example = $('.example'), ground = $('.ground'), cmp = $('.cmp'), eve = $('.eve'), ask = $('.ask'), terms = $('.terms'), say = $('.say'), cups = $$('.cup'), end = $('.end'), wall = $('.wall'), last3 = $$('.end .words, footer'), hero = $('.stage .words'), sunrise = $('.sunrise'), tag = $('.tag'), air = $('.orb'), foam = $('.foam'), boxed = $('.parcel img'), alone = $('.cup.pair');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (v, a, b) => clamp((v - a) / (b - a)), ss = (x, a, b) => { x = part(x, a, b); return x * x * (3 - 2 * x); }, smooth = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, mix = (a, b, k) => a + (b - a) * k, calm = () => K.calm.matches;

  /* ---- the pictures of the sky: one night and one dawn per country ---- */
  const AT = { fr: 2, uk: 3, de: 4 }, lit = $('.lit'), dawn = $('.dawn'), pics = {}, dawns = {};
  function picture(host, f) {
    const e = document.createElement('picture');
    e.innerHTML = `<source media="(max-width: 559px), (max-width: 700px) and (min-height: 481px)" type="image/avif" srcset="${f}-s.avif"><source media="(max-width: 559px), (max-width: 700px) and (min-height: 481px)" srcset="${f}-s.webp"><source type="image/avif" srcset="${f}-m.avif 1920w, ${f}.avif 2560w" sizes="max(100vw, 160svh)"><img src="${f}-m.webp" srcset="${f}-m.webp 1920w, ${f}.webp 2560w" sizes="max(100vw, 160svh)" alt="" width="2560" height="3236">`;
    host.append(e); return $('img', e);
  }
  function lamp() {
    const id = S.to; pics[id] ??= picture(lit, 'img/file-' + id); dawns[id] ??= picture(dawn, 'img/dawn-' + id);
    for (const [set, host] of [[pics, lit], [dawns, dawn]]) {
      const on = () => { if (S.to !== id) return; host.append(set[id].parentNode); void set[id].offsetWidth; for (const k in set) if (k !== id) { const o = set[k]; setTimeout(() => { if (S.to !== k) o.classList.remove('on'); }, 920); } set[id].classList.add('on'); if (host === lit) tag.classList.add('on'); }; // the name waits for the pair it names
      set[id].decode().then(on, on);
    }
  }

  /* ---- the sheets of pairs: thirty turns, from the file (2 degrees) to a profile (78) ---- */
  const CELL = 320, ANCHOR = .9, HEIGHT = .8091, TURN = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 44, 48, 52, 56, 60, 64, 68, 72, 75, 78];
  let near = new Image(); const sheets = {}, INK = 'rgba(74, 77, 82, .12)'; let ready = false, prints = {};
  const half = (src, w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h); if (paint) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = paint; x.fillRect(0, 0, w, h); } return c; };
  const load = (src, i = new Image(), left = 2) => new Promise((ok, no) => { // a picture that is loaded can be drawn, whatever decode() answers
    i.onload = () => { const go = () => ok(i); i.decode().then(go, go); setTimeout(go, 1200); }; i.onerror = () => (left ? setTimeout(() => load(src, i, left - 1).then(ok, no), 600) : no(new Error(src))); i.src = src + (left < 2 ? '?' + left : '');
  });
  const loaded = Promise.all([load('img/turn-alu.webp'), load('img/turn-org.webp'), load('img/turn-blk.webp'), load('img/near.webp', near)]).then(([a, o, b]) => {
    const mips = (i, p) => [1, 2, 4].map((k) => ({ s: CELL / k, c: half(i, 1920 / k, 1600 / k, p) }));
    sheets.file = mips(a); sheets.alu = mips(a, INK); sheets.blk = mips(b); sheets.org = mips(o); near = half(near, near.naturalWidth, near.naturalHeight); ready = true; measure();
  }).catch(() => {}); // without them the steps, the prices and the names are still there
  const turnAt = (yaw) => { let i = 0; while (i < 29 && Math.abs(TURN[i + 1] - yaw) < Math.abs(TURN[i] - yaw)) i++; return i; };
  /* the three pairs that stand in the chart, at their exact size: a pair at rest is drawn pixel for pixel */
  function press() {
    stale = true; prints = {}; if (!ready || !C) return; const n = Math.round(C.f * dpr), i = turnAt(C.yaw);
    for (const k of ['alu', 'org', 'blk']) {
      let src = sheets[k][0].c, x = i % 6 * CELL, y = (i / 6 | 0) * CELL, s = CELL;
      while (s / 2 > n * 1.02) { const c = document.createElement('canvas'); c.width = c.height = s / 2; const z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(src, x, y, s, s, 0, 0, s / 2, s / 2); src = c; x = y = 0; s /= 2; }
      const c = document.createElement('canvas'); c.width = c.height = n; const z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(src, x, y, s, s, 0, 0, n, n); prints[k] = c;
    }
  }

  /* ---- where each pair stands in the file: the camera of tools/hero.py, seen on the page ---- */
  let C = null, U = 1, X0 = 0, Y0 = 0, vh = 900, W = 1440, H = 900, dpr = 1, u = 0; // u: how far the forty are from the file (0) to their steps (1)
  const VIEW = 1216.216, CX = 945, CY = 567, slot = (i) => { const z = 1.3 * i + 4.6, d = 3.3 * .50909 + z * .86072; return { x: CX + VIEW * (3.3 * .86072 - z * .50909) / d, y: CY + VIEW * .46 / d, s: VIEW * 2.2 / d, yaw: Math.atan(3.3 / z) * 57.2958 }; };
  const SLOTS = Array.from({ length: 40 }, (_, i) => slot(i));

  /* ---- the chart: forty steps cut in one block of the grey board of the parcel, dearest on the left. The top of a step is its price against the shop next door.
     Two pairs always stand on it, the shop next door in black and the one you chose in orange. The cheapest stays in grey when you chose another.
     q is the order: 0 by the price on the shelf, 1 by the price at the door. Both are always known, and what is between them is only a mix ---- */
  const W0 = 11.5; // the spring of what the visitor asks for
  const pair = P.offers.map((o) => ({ id: o.id, o, slot: 0, ra: 0, rb: 0, fr: 0, r: 0, dr: 0, vr: 0, out: 0, vout: 0, tout: 0, org: 0, torg: 0, blk: 0, tblk: 0, k: 0 })), by = Object.fromEntries(pair.map((p) => [p.id, p])); // ra, rb: its rank in each order. dr: what is left of a move. fr: its place in the row, in the air
  const step = Array.from({ length: 40 }, () => ({ a: 0, b: 0, h: 0, dh: 0, vh: 0 })), edge = new Float64Array(41);
  let q = 0, vq = 0, order = [], chosen = false, ours = false, hover = null, stale = true; // chosen: the visitor has used the comparison, the page changes its order no more. ours: the page changes it, at its place
  const side = () => (q >= .5 ? 1 : 0), rk = (o) => (o ? 'rb' : 'ra'), key = (o) => (o ? 'total' : 'shelf');
  function blend() { const k = smooth(q); for (const p of pair) p.r = mix(p.ra, p.rb, k) + p.dr; for (const s of step) s.h = mix(s.a, s.b, k) + s.dh; lay(); }
  function plan(jump) {
    if (!C) return; const d = K.dest(), Q = P.quotes(d), best = P.best(d).offer.id, home = P.home(d).total, now = K.picked().offer.id, door = S.sort === 'door'; jump ||= u < .05 || calm();
    const up = Math.max(...Q.map((x) => Math.max(x.total, x.shelf) - home)), low = home - Math.min(...Q.map((x) => Math.min(x.total, x.shelf))); C.m = (C.h - C.top - C.tall - C.low) / (up + low); C.line = C.y + C.top + C.tall + up * C.m;
    const cheap = [...Q].sort((a, b) => a.shelf - b.shelf).map((x) => x.offer.id), dear = [...Q].sort((a, b) => b.total - a.total).map((x) => x.offer.id), was = [pair.map((p) => p.r), step.map((s) => s.h)];
    Q.forEach((x) => { const p = by[x.offer.id]; p.slot = cheap.indexOf(p.id); p.ra = 39 - p.slot; p.rb = dear.indexOf(p.id); step[p.ra].a = (x.shelf - home) * C.m; step[p.rb].b = (x.total - home) * C.m; p.torg = p.id === now ? 1 : 0; p.tblk = x.home ? 1 : 0; p.tout = p.id === best || x.home || p.id === now ? 1 : 0; });
    order = door ? dear : [...cheap].reverse(); inRow(door ? 1 : 0);
    if (jump) { for (const p of pair) { p.dr = p.vr = p.vout = 0; p.out = p.tout; p.org = p.torg; p.blk = p.tblk; } for (const s of step) s.dh = s.vh = 0; blend(); }
    else { for (const p of pair) p.dr = 0; for (const s of step) s.dh = 0; blend(); pair.forEach((p, i) => { p.dr = was[0][i] - p.r; }); step.forEach((s, i) => { s.dh = was[1][i] - s.h; }); blend(); }
    $('.count').textContent = t('count.' + S.sort, { n: Q.filter((x) => x[key(door)] < home).length });
    const x = Q.find((v) => v.offer.id === now), p = by[now], nth = 40 - p[rk(door)];
    chart.setAttribute('aria-valuenow', String(nth)); { const a = K.city(p.o), b = K.country(p.o); chart.setAttribute('aria-valuetext', t(door ? 'chart.value' : 'chart.value.shelf', { city: a, country: b, nth, price: K.money(x[key(door)]) }).replace(`${a}, ${a}`, a)); } // a town that is a country is said once
    bedAt = C.line - (door ? step[p.rb].b : step[p.ra].a) - head; timeline(); stale = true; named = ''; words(); wake(); // bedAt: how far the comparison goes up before its orange pair is under the header
  }
  /* in the air the small pairs keep the order of the file, whatever the order of the prices: they leave in a row and come back in a row */
  function inRow(o) { const k = rk(o), taken = new Set(pair.filter((p) => p.tout).map((p) => p[k])), free = step.map((_, i) => i).filter((i) => !taken.has(i)); pair.filter((p) => !p.tout).sort((m, n) => n.slot - m.slot).forEach((p, i) => { p.fr = free[i]; }); }
  const rank = (p) => (p.tout ? p.r : mix(p.fr, p.r, clamp(p.out * 3)));
  /* the edges of the steps. A pair that stands widens the step it stands on, wherever it is between two of them */
  function lay() {
    let free = 40, wide = 0; for (const p of pair) if (p.out > .001) { free -= p.out; wide += p.out; } const thin = (C.w - 2 * C.pad - wide * C.wide) / free;
    for (let r = 0; r <= 40; r++) { let x = C.x + C.pad + thin * r; for (const p of pair) if (p.out > .001) x += (C.wide - thin) * p.out * clamp(r - p.r); edge[r] = x; }
  }
  const lerp = (A, r) => { const i = clamp(Math.floor(r), 0, A.length - 1); return i >= A.length - 1 ? A[i] : mix(A[i], A[i + 1], r - i); }, middle = (r) => (lerp(edge, r) + lerp(edge, r + 1)) / 2;
  const height = (r) => { const i = Math.min(39, Math.floor(r)), j = Math.min(39, i + 1); return mix(step[i].h, step[j].h, r - i); };
  const topOf = (h) => mix(C.y + C.h, C.line - h, grown); // while the pairs are in the air, the block rises to meet them
  const target = (r, o) => { let free = 40, stand = 0; for (const p of pair) if (p.tout) { free--; stand++; } const thin = (C.w - 2 * C.pad - stand * C.wide) / free; let x = C.x + C.pad + thin * r + C.wide / 2; for (const p of pair) if (p.tout && p[rk(o)] < r) x += C.wide - thin; return x; }; // where the middle of a pair will be, at rest
  let grown = 1;

  /* ---- what is written on the block and beside the pairs. One sentence, on the left, always about the orange pair; the others have their name and their price ---- */
  const read = $('.read'), [gap, where] = $$('b, i', read), names = Object.fromEntries(['next', 'low', 'peek'].map((k) => [k, { e: $('.' + k), s: [1, 1], two: [60, 42], one: [120, 20], on: false, at: null }]));
  let said = '', turning = 0, full = '', brief = '', named = '', inset = 24; const wideOf = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; };
  const write = (n, a, b) => { const [x, y] = $$('b, i', n.e); x.textContent = a; y.textContent = b; for (const [k, y2] of [['two', false], ['one', true]]) { n.e.classList.toggle('over', y2); n[k] = [n.e.offsetWidth + 1, n.e.offsetHeight]; } n.over = null; };
  function words() {
    if (!C) return; const o = side(), d = K.dest(), Q = P.quotes(d), x = K.picked(), k = key(o), h = P.home(d), best = P.best(d), g = Math.round(x[k]) - Math.round(h.total), sign = [S.lang, d.id, o].join(), id = sign + x.offer.id; if (id === said && named) return;
    if (!named) { named = id; inset = read.offsetLeft; write(names.next, K.city(d), K.money(h.total)); names.low.on = !best.home && best.offer.id !== x.offer.id; }
    if (names.low.on) write(names.low, K.city(best.offer), K.money(Q.find((v) => v.offer.id === best.offer.id)[k])); seats();
    const put = () => { const at = { price: K.money(x[k]), city: K.city(x.offer), diff: K.round(Math.abs(g)), home: K.city(d) }; gap.textContent = t(x.home || !o ? 'tag.shelf' : g ? (g < 0 ? 'app.less' : 'app.more') : 'app.same', at); where.textContent = full = t(x.home ? 'tag.next' : o ? 'tag.door' : 'tag.before', at); brief = !o && !x.home ? t('tag.before.s') : ''; fit(o); };
    clearTimeout(turning); if (said && said.startsWith(sign) && said !== id && u >= 1 && !calm()) { read.classList.add('off'); turning = setTimeout(() => { put(); read.classList.remove('off'); }, 200); } else { put(); read.classList.remove('off'); } said = id;
  }
  /* the name of the shop next door stands beside its pair, on the light ground: to its right, where the steps go down; to its left if another pair stands there; above its headband if there is no room on either side. The names of the grey pairs are above theirs, in one line */
  function seats() {
    const n = names.next, p = by[K.dest().id];
    for (const o of [0, 1]) { const x = target(p[rk(o)], o) - C.x, half = C.wide / 2 + C.off, need = n.two[0] + 6; let r = C.w - inset / 2, l = inset / 2;
      for (const z of pair) if (z.tout && z !== p) { const c = target(z[rk(o)], o) - C.x; if (c > x) r = Math.min(r, c - C.wide / 2 - (z.torg ? C.off : 0)); else l = Math.max(l, c + C.wide / 2); }
      n.s[o] = r - x - half >= need ? 1 : x - half - l >= need ? -1 : 0; }
  }
  function nameAt(n, x, y, s, wide) { // x, y: the middle of the pair and its foot, in the chart
    let l, top, w, h, over = !s; const met = () => Object.values(names).find((z) => z !== n && z.at && z.at[0] < l + w + 6 && l < z.at[2] + 6 && z.at[1] < top + h && top < z.at[3]);
    if (!s) { // over its headband, in one line; in two, narrower, where another pair or another name is in the way
      let best = null; for (const one of [true, false]) { [w, h] = one ? n.one : n.two; l = clamp(x - w / 2, 8, Math.max(8, C.w - 8 - w)); const own = top = y - C.tall - h - 7; for (const p of pair) if (p.out > .5) { const c = middle(p.r) - C.x; if (Math.abs(c - l - w / 2) < w / 2 + C.wide * .3) top = Math.min(top, topOf(height(p.r)) - C.y - C.tall - h - 7); } const z = met(); if (z) top = z.at[1] - h - 2; const up = own - top; if (!best || up < best.up - 2) best = { l, top, w, h, up, over: one }; if (up < 2) break; }
      ({ l, top, w, h, over } = best);
    } else { [w, h] = n.two; l = s > 0 ? x + wide / 2 + C.off - 2 : x - wide / 2 - C.off - w; top = y; if (s < 0) for (let i = 0; i < 40; i++) if (edge[i + 1] - C.x > l && edge[i] - C.x < x) top = Math.min(top, topOf(step[i].h) - C.y); top -= C.lip + 6 + h; }
    if (n.over !== over) { n.over = over; n.e.classList.toggle('over', over); } if (s) { const z = met(); if (z) top = z.at[1] - h - 2; } // never one name over another
    n.at = [l, top, l + w, top + h]; const s2 = `translate(${Math.round(l)}px,${Math.round(top)}px)`; if (n.put !== s2) n.e.style.transform = n.put = s2;
  }
  /* the sentence takes a smaller size where a pair stands low beside it: a line runs as far as the block is higher than its own top */
  function fit(o) {
    inset = read.offsetLeft; read.classList.remove('tight', 'two'); gap.style.maxWidth = where.style.maxWidth = ''; where.textContent = full; const tops = step.map((s) => (o ? s.b : s.a));
    const free = (e) => { const top = C.y + read.offsetTop + e.offsetTop + 1; let r = 0; while (r < 40 && C.line - tops[r] <= top) r++; return (r < 40 ? target(r, o) - C.x - C.wide / 2 : C.w) - inset - 4; };
    if (wideOf(gap) > free(gap) || wideOf(where) > free(where)) read.classList.add('tight'); for (const less of brief ? [brief, ''] : []) if (wideOf(where) > free(where)) where.textContent = less; if (wideOf(where) > free(where)) where.style.maxWidth = Math.floor(free(where)) + 'px'; if (wideOf(gap) > free(gap)) { read.classList.add('two'); gap.style.maxWidth = Math.floor(free(gap)) + 'px'; }
  }

  /* ---- the passages, in places of the page. One press of the space bar goes down by .875 of the screen: six pictures stand at its multiples, 0 to 5, each in the middle of a hold.
     0 the file at night, 1 the prices on the shelf, 2 the same prices at the door, 3 the parcel, 4 the orange pair, 5 the name ---- */
  const PAGE = .875, Y = { p0: 8, p1: 400, q0: 800, q1: 900, n0: 1e6, n1: 1e6, m0: 1e6, m1: 1e6, end: 1e6 }, stop = (i) => (i === 5 ? Y.end : Math.round(vh * PAGE * i)); let rests = [], releaseAt = 0, askAt = 1e6, wordsEnd = 400, bedAt = 0;
  const LIST = [.34, .66], ink = (x) => part(x, ...LIST); // the rows change places in the middle of the change of order, once the prices are on their way
  /* the places where nobody can stop: two pictures are there at once, or a word is half written. The picture goes on to the nearer side. They are short, a thumb wide */
  function timeline() {
    const in_ = (a, b, k) => mix(a, b, k), cut = [], on = (a, b) => cut.push([a, b]);
    Y.p0 = Math.round(vh * .012); Y.p1 = Math.round(Math.max(vh * .40, releaseAt - vh * 1.3)); const mid = (Y.p1 + releaseAt) / 2; Y.q0 = Math.max(mid - vh * .15, stop(1) + vh * .02); Y.q1 = Math.max(mid + vh * .15, Y.q0 + vh * .2);
    Y.n0 = Math.round(askAt + vh * .2); Y.n1 = Math.round(Y.n0 + vh * .42); Y.m1 = Math.round(Y.end - vh * .11); Y.m0 = Math.round(Y.m1 - vh * .40);
    on(in_(Y.p0, Y.p1, .86), Y.p1); on(in_(Y.q0, Y.q1, LIST[0]), in_(Y.q0, Y.q1, LIST[1])); on(releaseAt + bedAt - vh * .02, releaseAt + bedAt + vh * .05);
    on(Y.n0, in_(Y.n0, Y.n1, .08)); on(in_(Y.n0, Y.n1, .86), Y.n1); if (film) for (let i = 0; i < LAST; i++) on(in_(Y.n1, Y.m0, i / LAST), in_(Y.n1, Y.m0, (i + 1) / LAST)); on(Y.m0, in_(Y.m0, Y.m1, .09)); on(in_(Y.m0, Y.m1, .88), Y.m1); rests = cut;
  }
  function rest(y) {
    y = clamp(y, 0, Y.end); if (calm()) { for (const [a, b] of [[Y.p0, Y.p1], [Y.q0, Y.q1], [Y.n0, Y.n1], [Y.m0, Y.m1]]) if (y > a && y < b) return y < (a + b) / 2 ? a : b; return y > Y.n1 && y < Y.m0 ? Y.n1 : y; }
    for (const [a, b] of rests) if (y > a && y < b) return y < (a + b) / 2 ? a : b; return y;
  }

  /* ---- sizes: read on load and on resize, never while scrolling ---- */
  let seatAt = null, half1 = false, titleAt = 120, horizon = 567, head = 72, over = 0, lived = false;
  const place = (e) => { let x = 0, y = 0; for (let n = e; n && n !== box; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
  function measure() {
    const small = phone.matches; vh = innerHeight; W = root.clientWidth; dpr = Math.min(devicePixelRatio || 1, small ? 3 : 2); head = $('.top').offsetHeight;
    wordsEnd = $('.stage .acts').getBoundingClientRect().bottom + scrollY + 2; const s = place(sky), c = place(chart); titleAt = place($('.cmp > h2')).y;
    if (small) { U = s.w / 390 * .63089; X0 = s.x + s.w / 390 * 380.68 - U * CX; Y0 = s.y + s.w / 390 * 561.26 - U * CY; } else { U = s.w / 1440; X0 = s.x; Y0 = s.y + 160 * U; }
    const top = small ? 10 : 27, low = small ? 10 : 12, slim = c.w < 640, tall = Math.min(345, (c.h - top - low) * (slim ? .50 : .54)), f = tall / HEIGHT;
    C = { x: c.x, y: c.y, w: c.w, h: c.h, top, low, tall, f, yaw: slim ? 64 : 56, wide: f * (slim ? .70 : .79), pad: slim ? 6 : Math.round(c.w * .014), lip: slim ? 5 : Math.round(clamp(c.h / 28, 7, 16)), rim: slim ? 0 : Math.max(2, Math.round(c.h / 130)), off: slim ? 8 : 14, m: 1, line: 0 };
    H = Math.ceil(Math.max(c.y + c.h, Y0 + U * 690)); if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    const g = PL.ground; ground.style.cssText = `left:${X0 + U * g[0]}px;top:${Y0 + U * g[1]}px;width:${U * g[2]}px;height:${U * g[3]}px`; seen.delete(ground); faded.delete(ground);
    horizon = Y0 + U * CY; band(); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'medium';
    { const st = say.style; st.left = st.top = '0px'; const r = say.getBoundingClientRect(), z = terms.getBoundingClientRect().top; st.left = Math.round(r.left) - r.left + 'px'; st.top = Math.round(r.top - z) - (r.top - z) + 'px'; } // on whole pixels: the letters are the same on the way down and on the way up
    /* the box leaves so that the parcel is in its place at the third stop. An answer that is open makes the parcel's part longer, and the page with it: what stands above does not move */
    const set = (k, v, e = eve) => e.style.setProperty(k, Math.round(v) + 'px'), step = vh * PAGE, tail = Math.max(0, box.offsetHeight - (place($('.win')).y + $('.win').offsetHeight)), open = $$('.q.on .a').reduce((s, e) => s + e.offsetHeight, 0), was = over; over = Math.max(0, ask.offsetHeight - vh); const over0 = Math.max(0, ask.offsetHeight - open - vh), a = ask.getBoundingClientRect().top;
    const room = Math.min($('.says h2').getBoundingClientRect().top - 16, boxed.getBoundingClientRect().top + boxed.offsetHeight * .11) - a + tail, lap = Math.floor(Math.min(head + tail, room));
    releaseAt = Math.round(step * 3 - 6 - over0 - box.offsetHeight + lap); askAt = releaseAt + box.offsetHeight - lap + over; Y.end = Math.round(step * 5) + over - over0; set('--hold', releaseAt, root); set('--at-cmp', step * 2, root); set('--lap', lap); set('--over', over); set('--rest', Y.end - askAt); set('--say', say.offsetHeight);
    /* the evening: three pictures in one place. The pair is whole under the header, or cut in its two arms: its edge never lies on the line */
    if (small) { const c = vh - say.offsetHeight - parseFloat(getComputedStyle(terms).paddingBottom) - 12 - head, k = (c - 26) / 1.2394 / W; const cup = Math.min(1, k >= .8 ? k : Math.max(.66, (c - 16) / .54 / W)); set('--cup', W * cup); eve.classList.toggle('narrow', cup < .8); } else eve.style.removeProperty('--cup');
    set('--at-ask', over + 6); set('--at-price', stop(4) - askAt + over); { const still = askAt - over + was; if (lived && over > was && open && scrollY > still && scrollY < still + vh * .2) { scrollTo({ top: still, behavior: 'instant' }); F.y = still; F.v = 0; } } /* an answer opens under the pointer, which stays on its question */ anchors(); said = named = ''; press(); seat(); timeline(); if (!lived) { lived = true; F.y = rest(scrollY); q = part(F.y, Y.q0, Y.q1); } plan(true); draw();
  }

  /* ---- the orange pair between two pictures. Each says where its near cup stands and how large it is; the frames of tools/vol.py go from one to the next. One frame at a time: two mixed would be a pair with two headbands.
     It leaves once it covers the pair of the picture, still in its place; it is relieved once it has landed, in its place too ---- */
  const O = window.ORB, ax = air.getContext('2d'); let fly1 = null, fly2 = null, from = null, A = null, B = null, N = null, ad = 1;
  function anchors() {
    const small = phone.matches, on = (e, host, a, w, h) => { const r = e.getBoundingClientRect(), z = host.getBoundingClientRect(), k = Math.min(r.width / w, r.height / h), x = r.left - z.left + (r.width - w * k) / 2, y = r.top - z.top + (r.height - h * k) / 2; return { x: x + a.x * w * k, y: y + a.y * h * k, s: a.s * w * k, l: x, t: y, k }; }, host = boxed.parentNode.getBoundingClientRect(), z = ask.getBoundingClientRect();
    A = on(boxed, ask, O.parcel, 1700, 1836); foam.style.cssText = `left:${A.l + z.left - host.left + .24941 * 1700 * A.k}px;top:${A.t + z.top - host.top + .46078 * 1836 * A.k}px;width:${.50294 * 1700 * A.k}px;height:${.27451 * 1836 * A.k}px`; seen.delete(foam); faded.delete(foam); A.y -= over;
    B = small ? on(alone, terms, O.pairS, 1170, 1988) : on(alone, terms, O.pair, 2560, 2951); N = K.tall.matches ? on(sunrise, end, O.nameS, 1080, 3445) : on(sunrise, end, O.name, 2560, 2596);
    ad = Math.min(devicePixelRatio || 1, 2); const w = Math.round(W * ad), h = Math.round(vh * ad); if (air.width !== w || air.height !== h) { air.width = w; air.height = h; air.style.width = W + 'px'; air.style.height = vh + 'px'; from = null; }
  }
  /* they are fetched when the page is quiet, once the first screen is there */
  let asked = '';
  async function wings() {
    const e = phone.matches ? '-s' : K.tall.matches ? '-t' : ''; if (asked === 'x' + e) return; asked = 'x' + e; const f = { '-s': [O.aS, O.bS], '-t': [O.a, O.bT], '': [O.a, O.b] }[e];
    try { const [a, b] = await Promise.all([load(`img/orb-1${e === '-s' ? e : ''}.webp`), load(`img/orb-2${e}.webp`)]), z = window.createImageBitmap ? await Promise.all([a, b].map((i) => createImageBitmap(i))) : [a, b]; if (asked !== 'x' + e) return; fly1 = { i: z[0], f: f[0] }; fly2 = eve.classList.contains('bare') ? null : { i: z[1], f: f[1] }; wake(); } catch { fly1 = fly2 = null; } // without them the pictures follow one another
  }
  for (const i of $$('img', wall)) i.addEventListener('error', () => { eve.classList.add('bare'); fly2 = null; wake(); }); // the picture of the name did not come: the name is written, and the pair stays where it was
  const swift = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function orb(n, m) {
    const set = m > 0 ? fly2 : fly1, on = !!set && !!A && (n > 0 && n < 1 || m > 0 && m < 1); show(air, on); if (!on) { if (from) { ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(...from); from = null; } return; }
    const e = m > 0 ? 1 : swift(part(n, .08, .86)), f = swift(part(m, .09, .80)), c = set.f[Math.round((m > 0 ? f : e) * (set.f.length - 1))], a = m > 0 ? Math.min(ss(m, 0, .05), 1 - ss(m, .96, 1)) : Math.min(ss(n, 0, .04), 1 - ss(n, .93, 1));
    const x = mix(A.x, B.x, e) + (N.x - B.x) * f, y = mix(A.y, B.y, e) + (N.y - B.y) * f, s = Math.exp(mix(Math.log(A.s), Math.log(B.s), e) + (Math.log(N.s) - Math.log(B.s)) * f), z = s / c[6] * ad, l = x * ad - c[4] * z, t2 = y * ad - c[5] * z;
    ax.setTransform(1, 0, 0, 1, 0, 0); if (from) ax.clearRect(...from); ax.imageSmoothingQuality = 'high'; ax.globalAlpha = a; ax.drawImage(set.i, c[0], c[1], c[2], c[3], l, t2, c[2] * z, c[3] * z); from = [Math.floor(l) - 2, Math.floor(t2) - 2, Math.ceil(c[2] * z) + 4, Math.ceil(c[3] * z) + 4];
  }

  /* ---- the orange pair turns while the prices hold: twenty-four pictures over sixteen degrees, one for each place of the page. Between two of them they are mixed; the page at rest shows a whole one.
     The files are fetched while the page is quiet; they are decoded when the parcel comes, and let go when it is far: a hundred megabytes that nobody would see. On a fine screen the picture that stays is changed for its large version ---- */
  const wheel = $('.turn'), wv = $('canvas', wheel), wx = wv.getContext('2d'), later = $('.turned'), PER = { S: 16, M: 24 }; let LAST = 23, film = null, files = null, rolling = false, ripe = 0, filmed = '', at23 = 0, drawn = '', fine = false, sharp = null, wanted = -1; const hem = document.createElement('canvas');
  async function reel() {
    const e = phone.matches ? 'S' : 'M', n = PER[e]; if (filmed === e || calm() || !window.createImageBitmap) return; filmed = e; files = null; loose();
    try { const all = []; for (let i = 0; i < n; i += 6) all.push(...await Promise.all(Array.from({ length: Math.min(6, n - i) }, async (_, j) => { const r = await fetch(`img/turn/${e}${String(i + j).padStart(2, '0')}.avif`); if (!r.ok) throw r; return r.blob(); }))); if (filmed === e) { files = all; LAST = n - 1; fine = e === 'S' || wheel.offsetWidth * .435 * dpr > 936; [wv.width, wv.height] = e === 'S' ? [836, 1440] : fine ? [1114, 1918] : [836, 1440]; frame2(); wake(); } } catch { if (filmed === e) filmed = ''; }
  }
  function frame2() { // its edges melt into the floor of the still picture
    const w = hem.width = 278, h = hem.height = 480, c = hem.getContext('2d'); c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; for (const [x, y, x2, y2] of [[0, 0, w * .05, 0], [0, 0, 0, h * .022], [0, h, 0, h * .975]]) { const g = c.createLinearGradient(x, y, x2, y2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  }
  const nearby = (y) => y > askAt - vh * 1.2, far = (y) => y < askAt - vh * 1.8;
  function loose() { if (film) for (const b of film) b.close(); film = null; sharp?.b.close(); sharp = null; wanted = -1; drawn = ''; ripe = 0; timeline(); }
  async function roll() {
    if (film || rolling || !files) return; rolling = true; const set = files, all = []; try { for (const b of set) { all.push(await createImageBitmap(b)); await new Promise((r) => setTimeout(r, 4)); if (far(scrollY)) break; } } catch { files = null; } rolling = false;
    if (files !== set || film || all.length < set.length || far(scrollY)) { for (const b of all) b.close(); return; }
    film = all; drawn = ''; timeline(); wake();
  }
  function turn(dt) { // pictures that come while the pair is there come over the still one, gently
    if (!film || F.y <= Y.n1) { ripe = film ? 1 : 0; at23 = 0; return false; } at23 = part(F.y, Y.n1, Y.m0) * LAST; if (ripe < 1) ripe = Math.min(1, ripe + dt * 4); paint(at23); return ripe < 1;
  }
  function paint(f) {
    const i = Math.min(LAST, Math.floor(f + 1e-3)), k = f - i < 2e-3 ? 0 : f - i, w = wv.width, h = wv.height, one = (b, a) => { wx.globalAlpha = a; wx.drawImage(b, 0, 0, w, h); }, name = (k ? f.toFixed(3) : i) + (!k && sharp?.i === i ? '+' : ''); if (name === drawn) return; drawn = name;
    wx.globalCompositeOperation = 'source-over'; wx.imageSmoothingQuality = 'high'; one(film[i], 1); if (k) one(film[i + 1], k); else if (sharp?.i === i) one(sharp.b, 1); wx.globalCompositeOperation = 'destination-in'; one(hem, 1);
    if (!k && fine && sharp?.i !== i && wanted !== i) { wanted = i; fetch(`img/turn/${LAST < 23 ? 'P' : 'L'}${String(i).padStart(2, '0')}.avif`).then((r) => r.blob()).then((b) => createImageBitmap(b)).then((b) => { if (wanted !== i) return; sharp?.b.close(); sharp = { i, b }; wake(); }).catch(() => {}); }
  }

  const put = (e, x, y, off, len) => { e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; e.style.setProperty('--len', Math.max(0, Math.round(len)) + 'px'); e.firstChild.style.transform = `translateX(${Math.round(off)}px)`; };
  /* the name on the first screen: over its pair where there is room, under it where there is none */
  function seat() {
    const f = K.facts(), [b, i] = $$('b, i', tag); b.textContent = t('tag.door0', f); i.textContent = t('tag.save', f);
    const a = SLOTS[AT[S.to]], mid = X0 + U * a.x, foot = Y0 + U * (a.y + 6), e = tag.firstChild, w = e.offsetWidth || 160, h = e.offsetHeight || 46, small = phone.matches, dy = scrollY;
    const boxes = $$('.stage .words h1, .stage .words .sub').flatMap((n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; }).concat($$('.stage .acts > *').map((n) => n.getBoundingClientRect()));
    const clear = (l, t2, r, b2) => boxes.every((q) => q.right < l - 22 || q.left > r + 22 || q.bottom + dy < t2 - 12 || q.top + dy > b2 + 12), edge = small ? Math.round($('.stage h1').getBoundingClientRect().left) : 24, roof = parseFloat(getComputedStyle(root).getPropertyValue('--head')) + 6;
    seatAt = null;
    /* the line ends on the orange arch, a little left of its crown: there the next arch already passes in front of it */
    for (const lean of [.1, .055]) if (!seatAt) { const x = mid - U * a.s * lean, top = Y0 + U * (a.y - a.s * (HEIGHT - .4 * lean * lean)), side = x + w > W - edge ? 1 : 0, x0 = side ? Math.max(edge, x - w) : x;
    /* the arches of the nearer pairs rise on the right: the words stay above all those they pass over */
    const over = (l) => { let y = 1e9; for (const s of SLOTS) if (s.s > a.s) for (let i = 0; i <= 12; i++) { const k = (l - 6 + (w + 18) * i / 12 - X0 - U * s.x) / (U * s.s * .33); if (Math.abs(k) < 1) y = Math.min(y, Y0 + U * (s.y - s.s * HEIGHT) + U * s.s * .34 * (1 - Math.sqrt(1 - k * k))); } return Math.ceil(top - y + 4); };
    const lying = vh < 481 ? [x - w / 2, x - w * .75] : []; for (const l of x - w > edge && x0 === x ? [x, x - w, ...lying, ...(lean < .1 ? [mid] : [])] : [x0, ...lying]) { const need = over(l), sure = small ? [46, 34, 24, 16] : [118, 92, 70, 50, 34]; for (const len of [...sure.filter((n) => n >= need), ...(need > sure.at(-1) ? [need] : [])]) if (!seatAt && len < 190 && top - len - h > roof && clear(l, top - len - h - 8, l + w, top)) seatAt = { x, y: top, len, off: l - x, under: false }; } }
    /* no room above: the thread hangs from the foot of the near cup, and the words stand on the free side of its reflection */
    if (!seatAt) { const u = mid - U * a.s * .374, len = [44, 34, 26].find((l) => foot + l + h < vh - 40) ?? 18; seatAt = { x: u, y: foot, len, off: -w - 14, under: true }; }
    const u = seatAt.under; tag.classList.toggle('under', u); example.classList.toggle('far', u); tag.classList.toggle('ends', seatAt.off < -w + 2); put(tag, seatAt.x, u ? foot : seatAt.y - seatAt.len, seatAt.off, seatAt.len); tagY = u ? foot + seatAt.len + 24 : seatAt.y - seatAt.len - h / 2;
  }

  /* ---- one drawing ---- */
  let raf = 0, last = 0, light = '', tagY = 300, tagDark = null, hushed = null, ready2 = 0; // ready2: when everything had been drawn once
  const seen = new Map(), show = (e, y) => { if (seen.get(e) !== y) { seen.set(e, y); e.style.visibility = y ? 'visible' : 'hidden'; } }, faded = new Map(), fade = (e, v) => { const s = v.toFixed(3); if (faded.get(e) !== s) { faded.set(e, s); e.style.opacity = s; show(e, v > .001); } };
  const dim = (e, v) => { const s = v.toFixed(3); if (faded.get(e) !== s) { faded.set(e, s); e.style.opacity = s; } };
  const soft = (e, v) => { const s = v.toFixed(3); if (faded.get(e) !== s) { faded.set(e, s); e.style.opacity = s; e.style.pointerEvents = v > .5 ? 'auto' : 'none'; } }; // out of sight, still in the order of the keyboard
  const tune = (list, k, v) => { const s = v.toFixed(3); for (const e of list) if ((e._own ??= {})[k] !== s) { e._own[k] = s; e.style.setProperty(k, s); } }, titled = $$('.cmp > h2, .cmp > .lede, .cmp .what'), win = [$('.win')], said1 = $$('.ask h2, .ask .lede, .qa'), byDoor = $$('.turns .by-door .own'), byShelf = $$('.turns .by-shelf .own'); // given to the element itself: a value that its children would inherit makes the browser go through four hundred of them at each picture
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function cell(set, yaw, x, y, s, a) {
    if (a <= .004) return; const i = turnAt(yaw), px = s * dpr, z = set[px > 170 ? 0 : px > 88 ? 1 : 2], n = z.s; cx.globalAlpha = a; cx.drawImage(z.c, i % 6 * n, (i / 6 | 0) * n, n, n, x - s / 2, y - s * ANCHOR, s, s);
  }
  function own(k, p, x, y, z, a) { // the pair cut out of its own place in the file
    const c = PL.near[k]; if (!c || a <= .004) return; const f = SLOTS[p.slot];
    cx.globalAlpha = a; cx.drawImage(near, c[0], c[1], c[2], c[3], x + (c[4] - f.x) * U * z, y + (c[5] - f.y) * U * z, c[6] * U * z, c[7] * U * z);
  }
  /* a pair in the air, on its way from the file to its step */
  const small = () => Math.max(phone.matches ? 26 : 34, C.w / 40 * 1.7), foot = (p) => topOf(height(rank(p))) - C.lip * .5;
  function fly(p) {
    const k = p.k, f = SLOTS[p.slot], x = mix(X0 + U * f.x, middle(rank(p)), k), y = mix(Y0 + U * f.y, foot(p), k), s0 = f.s * U, s = Math.exp(mix(Math.log(s0), Math.log(mix(small(), C.f, p.out)), k)), yaw = mix(f.yaw, mix(72, C.yaw, p.out), ss(k, 0, .92));
    const kept = p.slot < 10, turn = kept ? ss(k, .04, .20) : 1, mine = kept ? 1 - ss(k, .20, .42) : 0, dye = ss(k, .5, 1);
    if (p.org < .999) { cell(sheets.file, yaw, x, y, s, turn); cell(sheets.alu, yaw, x, y, s, turn * dye); cell(sheets.blk, yaw, x, y, s, turn * dye * p.blk); own('a' + p.slot, p, x, y, s / s0, mine); }
    if (p.org > .004) { cell(sheets.org, yaw, x, y, s, turn * p.org); own('o' + p.slot, p, x, y, s / s0, mine * p.org); }
  }
  /* a pair that has landed: it stands, or it sinks into the block and becomes its step */
  function stand(p) {
    const sunk = p.out < 1 ? 1 - ss(u, p.at, p.at + .14) : 0, big = p.out, s = mix(small(), C.f, clamp(big * 3)), down = p.out > .001 && u >= 1 ? 1 - big : (1 - sunk) * (1 - big); if (down >= .999) return;
    const x = middle(rank(p)), y = foot(p) + down * (HEIGHT * s + C.lip), still = u >= 1 && big >= 1;
    if (still && prints.alu) { cx.setTransform(1, 0, 0, 1, 0, 0); const n = prints.alu.width, l = Math.round(x * dpr - n / 2), o = Math.round(y * dpr - n * ANCHOR), one = (k, a) => { if (a > .004) { cx.globalAlpha = a; cx.drawImage(prints[k], l, o); } }; if (p.org < 1 && p.blk < 1) one('alu', 1); one('blk', p.blk); one('org', p.org); cx.setTransform(dpr, 0, 0, dpr, 0, 0); return; }
    const yaw = mix(72, C.yaw, clamp(big * 3)); if (p.org < 1 && p.blk < 1) cell(sheets.alu, yaw, x, y, s, 1); cell(sheets.blk, yaw, x, y, s, p.blk); cell(sheets.org, yaw, x, y, s, p.org);
  }
  /* the grey pair under the pointer: the steps below it flatten into a landing of its width, at the price it shows, and its name stands over it. It steps aside for a pair that already stands there */
  const ghost = { x: 0, vx: 0, y: 0, vy: 0, a: 0, to: null };
  const free = (x) => { const w = C.wide, s = pair.filter((p) => p.tout).map((p) => target(p[rk(side())], side())).sort((a, b) => a - b), ends = [C.x + C.pad - w / 2, ...s, C.x + C.w - C.pad + w / 2]; let to = x, far = 1e9; for (let i = 1; i < ends.length; i++) { const a = ends[i - 1] + w, b = ends[i] - w; if (b < a) continue; const c = clamp(x, a, b), d = Math.abs(c - x); if (d < far) { far = d; to = c; } } return far <= w ? to : x; };
  function haunt(dt) {
    const g = ghost, set = q === 0 || q === 1; if (g.to !== null && hover && set && g.of !== tale()) look(under(g.to)); // the shops have moved under a pointer that has not
    const live = g.to !== null && u >= 1 && !!hover && !by[hover].tout && set && F.y < releaseAt + vh * .4; if (!live && !g.a) return false; let busy = false;
    if (live) { const w = C.wide / 2, x = free(clamp(g.to, C.x + C.pad + w, C.x + C.w - C.pad - w)), y = topOf(step[order.indexOf(hover)].h); if (!g.a) { g.x = x; g.y = y; g.vx = g.vy = 0; }
      for (const [k, v, to, w0] of [['x', 'vx', x, 26], ['y', 'vy', y, 20]]) { const n = Math.exp(-w0 * dt), d = g[k] - to, c = g[v] + w0 * d; g[k] = to + (d + c * dt) * n; g[v] = (g[v] - w0 * c * dt) * n; if (Math.abs(g[k] - to) < .2 && Math.abs(g[v]) < 4) { g[k] = to; g[v] = 0; } else busy = true; } }
    const near = pair.some((p) => p.out > .02 && Math.abs(middle(p.r) - g.x) < C.wide * .97), a = live && !near ? 1 : 0; if (g.a !== a) { const st = dt * 7; g.a = Math.abs(a - g.a) <= st ? a : g.a + Math.sign(a - g.a) * st; busy = true; } return busy;
  }
  /* the name of the shop next door leaves where the grey pair comes over it, one text at a time, and while its pair is still too near the side of the chart */
  let beside = 0; const hid = () => { const g = ghost, z = names.next.at; if (!z) return 0; const out = 1 - ss(z[0], 0, 6); if (!g.a) return out; const w = C.wide / 2 + 4, x = g.x - C.x, y = g.y - C.y; return y > z[1] && y - C.tall < z[3] ? ss(Math.min(x + w, z[2]) - Math.max(x - w, z[0]), 0, 10) * ss(g.a, 0, .5) : out; };
  const px = (v) => Math.round(v * dpr) / dpr, west = (r) => r ? px(edge[r]) : C.x - 20, east = (r) => r < 39 ? px(edge[r + 1]) : C.x + C.w + 20; // the first and the last step reach the sides of the window
  /* the top of the block, from left to right: forty steps, and a landing under each pair that is on its way up */
  let skyline = [];
  function survey() {
    const flat = pair.filter((p) => p.out > .001 && p.out < 1 && u >= 1).map((p) => [middle(p.r), topOf(height(p.r)), clamp(p.out * 3)]); if (ghost.a > 0) flat.push([ghost.x, ghost.y, ss(ghost.a, 0, 1)]); skyline = [];
    for (let r = 0; r < 40; r++) {
      const a = west(r), b = east(r), y = topOf(step[r].h), xs = [a, b]; for (const [x] of flat) for (const v of [px(x - C.wide / 2), px(x + C.wide / 2)]) if (v > a && v < b) xs.push(v); xs.sort((m, n) => m - n);
      for (let i = 0; i < xs.length - 1; i++) { let z = y; const m = (xs[i] + xs[i + 1]) / 2; for (const [x, h, k] of flat) if (Math.abs(m - x) < C.wide / 2) z = mix(z, h, k); z = px(z); const e = skyline[skyline.length - 1]; if (e && e[2] === z) e[1] = xs[i + 1]; else skyline.push([xs[i], xs[i + 1], z]); }
    }
  }
  const outline = (dy, c = cx) => { c.beginPath(); c.moveTo(skyline[0][0], C.y + C.h); for (const [a, b, y] of skyline) { c.lineTo(a, y + dy); c.lineTo(b, y + dy); } c.lineTo(skyline[skyline.length - 1][1], C.y + C.h); c.closePath(); };
  /* the block is cut in the board of the parcel, under the same light, high and from the right: a light top, a grain, a face that darkens as it goes down, a clear edge, a seam between two shops, and a soft shadow on the wall behind.
     Greys and grain are those measured on the parcel. The grain is made once; the steps are cut at each picture from their prices */
  const BOARD = { top: 108, face: 68 }; let mats = null, matAt = 0;
  function material(tone, grain, seed) { // a tile of board: a fine tooth, and slow clouds under it
    const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n); let s = seed; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 - .5), w = Float32Array.from({ length: n * n }, rnd), at = (i, j) => w[(j & 255) * n + (i & 255)];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const fine = (at(i, j) * 2 + at(i + 1, j) + at(i - 1, j) + at(i, j + 1) + at(i, j - 1)) / 2.6, slow = at((i >> 4) * 7, (j >> 4) * 5) * .3, v = tone + grain * fine + slow * grain * .5, k = (j * n + i) * 4; d.data[k] = d.data[k + 1] = v; d.data[k + 2] = v + 1.6; d.data[k + 3] = 255; }
    x.putImageData(d, 0, 0); const p = cx.createPattern(c, 'repeat'); p.setTransform?.(new DOMMatrix([1 / matAt, 0, 0, 1 / matAt, 0, 0])); return p;
  }
  const shade = (x0, y, k0) => { for (const v of [-.235, .235]) for (const [dx, w, h, a] of [[-.05, .19, .70, .34], [-.004, .085, .34, .66]]) { cx.save(); cx.translate(x0 - C.rim + (v + dx) * C.f, y + .5); cx.scale(w * C.f, C.lip * h); const g = cx.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [t, k] of [[0, 1], [.35, .8], [.7, .26], [1, 0]]) g.addColorStop(t, `rgba(8, 8, 10, ${Math.min(.9, a * k * 1.5)})`); cx.globalAlpha = k0; cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 1, 0, 7); cx.fill(); cx.restore(); } };
  /* the shadow on the wall: the same outline and the same pairs, drawn very small and brought back to their size, a little to the left */
  const dimmed = document.createElement('canvas'), dx1 = dimmed.getContext('2d'), softer = document.createElement('canvas'), dx2 = softer.getContext('2d');
  function wallShade() {
    if (grown <= .02) return; const z = 1 / 12, w = Math.ceil(C.w * z) + 8, h = Math.ceil((C.h + 40) * z) + 8; if (dimmed.width !== w || dimmed.height !== h) { dimmed.width = w; dimmed.height = h; softer.width = w * 3; softer.height = h * 3; } else { dx1.clearRect(0, 0, w, h); dx2.clearRect(0, 0, w * 3, h * 3); }
    dx1.setTransform(z, 0, 0, z, 4 - C.x * z, 4 - (C.y - 40) * z); dx1.fillStyle = '#1b1a18'; outline(-C.lip, dx1); dx1.fill();
    if (ready) { const one = (x, y, k) => { const i = turnAt(C.yaw), n = sheets.blk[2].s; dx1.globalAlpha = k * .62; dx1.drawImage(sheets.blk[2].c, i % 6 * n, (i / 6 | 0) * n, n, n, x - C.f / 2, y - C.f * ANCHOR, C.f, C.f); }; for (const p of pair) if (p.k >= 1 && p.out > .02) one(middle(p.r), foot(p), p.out); if (ghost.a > .02) one(ghost.x, ghost.y, ghost.a); dx1.globalAlpha = 1; } dx1.setTransform(1, 0, 0, 1, 0, 0);
    dx2.imageSmoothingQuality = 'high'; dx2.drawImage(dimmed, 0, 0, w * 3, h * 3); const e = 12 / 1; cx.save(); cx.globalAlpha = .17 * ss(grown, .02, .5); cx.imageSmoothingQuality = 'high'; cx.drawImage(softer, C.x - 4 * e - C.f * .085, C.y - 40 - 4 * e + C.lip * .6, w * e, h * e); cx.restore();
  }
  function block() {
    if (grown <= 0) return; if (matAt !== dpr || !mats) { matAt = dpr; mats = [material(BOARD.top, 5.5, 11), material(BOARD.face, 5, 29)]; }
    cx.globalAlpha = 1; cx.save(); cx.translate(C.rim, 0); outline(-C.lip); cx.fillStyle = mats[0]; cx.fill(); cx.clip();
    { const g = cx.createLinearGradient(C.x, 0, C.x + C.w, 0); g.addColorStop(0, 'rgba(20, 20, 22, .26)'); g.addColorStop(1, 'rgba(255, 253, 248, .07)'); cx.fillStyle = g; cx.fillRect(C.x - 20, C.y, C.w + 40, C.h); }
    if (ready) { for (const p of pair) if (p.k >= 1 && p.out > .02) shade(middle(p.r), foot(p), p.out); if (ghost.a > .02) shade(ghost.x, ghost.y - C.lip * .5, ghost.a); }
    cx.restore();
  }
  function face() {
    if (grown <= 0) return; cx.globalAlpha = 1; cx.save(); outline(0); cx.fillStyle = mats[1]; cx.fill(); cx.clip(); const deep = C.y + C.h;
    { const g = cx.createLinearGradient(0, C.line - 30, 0, deep); g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, 'rgba(0, 0, 0, .24)'); cx.fillStyle = g; cx.fillRect(C.x, C.y, C.w, C.h); }
    /* the light runs down the face from each edge */
    { const n = 6, d = C.rim ? 26 : 16; cx.fillStyle = 'rgba(255, 252, 246, .017)'; for (let i = 1; i <= n; i++) { cx.save(); cx.beginPath(); for (const [a, b, y] of skyline) cx.rect(a, y, b - a, d * (i / n) ** 1.5); cx.fill(); cx.restore(); } }
    if (C.rim) for (let r = 1; r < 40; r++) { const x = px(edge[r]), y = topOf(Math.max(step[r - 1].h, step[r].h)); const g = cx.createLinearGradient(0, y, 0, y + 46); g.addColorStop(0, 'rgba(0, 0, 0, .30)'); g.addColorStop(1, 'rgba(0, 0, 0, 0)'); if (skyline.some(([a, b]) => Math.abs(a - x) < .6 || Math.abs(b - x) < .6)) { cx.fillStyle = g; cx.fillRect(x - 1 / dpr, y, 1 / dpr, 46); } }
    cx.restore(); cx.fillStyle = 'rgba(255, 253, 248, .30)'; for (const [a, b, y] of skyline) cx.fillRect(a, y, b - a, 1 / dpr); // the edge catches the light
  }
  function line(front) { // the price of the shop next door, across the forty: behind the pairs, in front of the block
    const a = ss(u, .84, 1); if (a <= .004) return; const y = Math.round(C.line * dpr) / dpr; cx.save(); if (front) { outline(0); cx.clip(); } cx.globalAlpha = a; cx.fillStyle = front ? '#8f8f93' : '#8b877f'; cx.fillRect(C.x, y, C.w, 1); cx.restore();
  }
  function gaps() { // what the orange pair costs less, or more, than the shop next door: from the line of the first to the step of the second
    const a = ss(u, .84, 1), y = Math.round(C.line * dpr) / dpr; cx.globalAlpha = 1; cx.fillStyle = '#ff6a1f'; if (a > .004) for (const p of pair) if (p.org > .004) { const e = px(topOf(height(p.r)) - (height(p.r) < 0 ? C.lip : 0)), x = px(lerp(edge, p.r)), h = (e - y) * a * ss(p.org, 0, 1); if (Math.abs(h) >= 2) cx.fillRect(x, Math.min(y, y + h), 2, Math.abs(h)); }
  }
  const glide = (v) => { v = clamp(v); return smooth(v) * .55 + (1 - (1 - v) ** 3) * v * .45; };
  function forty() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.clearRect(0, 0, W, H); if (!C) return; grown = ss(u, .20, .70);
    for (const p of pair) { p.at = .60 + .24 * p.slot / 39; p.k = u >= p.at ? 1 : u <= 0 ? 0 : glide((u - .24 * p.slot / 39) / .60); }
    if (u > 0) { survey(); cx.save(); cx.beginPath(); cx.rect(C.x, 0, C.w, C.y + C.h); cx.clip(); wallShade(); block(); line(false); if (ready) { for (const p of pair) if (p.k >= 1) stand(p); if (ghost.a > .004) cell(sheets.alu, C.yaw, ghost.x, ghost.y - C.lip * .5, C.f, ghost.a); } face(); line(true); gaps(); cx.restore(); }
    if (ready && pair.some((p) => p.k < 1)) pair.filter((p) => p.k < 1).sort((m, n) => mix(X0 + U * SLOTS[m.slot].x, middle(rank(m)), m.k) - mix(X0 + U * SLOTS[n.slot].x, middle(rank(n)), n.k)).forEach(fly);
    if (u > .8) {
      const o = side(), d = K.dest(), h = by[d.id]; for (const n of Object.values(names)) n.at = null; nameAt(names.next, middle(h.r) - C.x, topOf(height(h.r)) - C.y, names.next.s[o], C.wide);
      if (names.low.on) { const p = by[P.best(d).offer.id]; nameAt(names.low, middle(p.r) - C.x, topOf(height(p.r)) - C.y, 0, C.wide); } if (ghost.a > 0) nameAt(names.peek, ghost.x - C.x, ghost.y - C.y, 0, C.wide); tune([names.next.e], '--beside', beside * (1 - hid()));
    }
  }

  /* ---- the follower. Critically damped: it never overshoots, and it is never more than a fifth of a screen behind, so that no part leaves its place before its passage is over ---- */
  const F = { y: 0, v: 0 }, OMEGA = 19, LAG = .2;
  function follow(dt) {
    const y = scrollY, to = rest(y); if (calm() || Math.abs(y - F.y) > vh * 1.5) { F.y = to; F.v = 0; return false; }
    const e = Math.exp(-OMEGA * dt), x = F.y - to, c = F.v + OMEGA * x, lag = vh * LAG; F.y = to + (x + c * dt) * e; F.v = (F.v - OMEGA * c * dt) * e;
    if (Math.abs(F.y - y) > lag) { F.y = clamp(F.y, y - lag, y + lag); F.v = clamp(F.v, -OMEGA * lag, OMEGA * lag); } if (Math.abs(F.y - to) < .05 && Math.abs(F.v) < 2) { F.y = to; F.v = 0; return false; } return true;
  }
  /* the order follows the place. Once the visitor has used the comparison it is theirs: it goes to what they ask for, and the page does not touch it again */
  function arrange(dt) {
    let busy = false; if (!chosen) { q = part(F.y, Y.q0, Y.q1); vq = 0; } else { const to = S.sort === 'door' ? 1 : 0, n = Math.exp(-9 * dt), d = q - to, c = vq + 9 * d; if (d || vq) { if (calm()) { q = to; vq = 0; } else { q = to + (d + c * dt) * n; vq = (vq - 9 * c * dt) * n; if (Math.abs(q - to) < .0015 && Math.abs(vq) < .02) { q = to; vq = 0; } else busy = true; } } }
    if (!chosen && side() !== (S.sort === 'door' ? 1 : 0)) { ours = true; K.set({ sort: side() ? 'door' : 'shelf' }); ours = false; } return busy;
  }
  let taken = false; const hold = () => { if (!chosen && u >= 1) { chosen = true; wake(); } }; // taken: the keyboard is in the comparison, which may still be on its way
  for (const k of ['pointerdown', 'click', 'change']) win[0].addEventListener(k, hold); win[0].addEventListener('focusin', () => { taken = true; wake(); }); win[0].addEventListener('focusout', () => { taken = false; });

  /* ---- the direct dissolve, for a menu, Home and End: the light of the arrival covers everything, the page goes there, the light leaves. The header keeps its words over it.
     No photograph of the page is taken: on a loaded machine nothing can be missing ---- */
  const veils = $$('.veil, .g-veil'), toneAt = (y) => (rest(y) < (Y.p0 + Y.p1) / 2 || rest(y) > (Y.n0 + Y.n1) / 2 ? 'night' : 'day'), frame = () => new Promise((r) => requestAnimationFrame(() => r())), pause = (ms) => new Promise((r) => setTimeout(r, ms)); let going = null, tone = null;
  async function leap(to) {
    const jump = () => { scrollTo({ top: to, behavior: 'instant' }); F.y = rest(scrollY); F.v = 0; arrange(0); draw(); wake(); }; if (calm() || document.hidden) return jump(); if (going) { going.to = to; return; }
    const me = going = { to }; let done = null;
    while (done !== me.to) {
      to = done = me.to; const next = toneAt(to); for (const v of veils) { v.style.background = `var(--${next === 'day' ? 'day' : 'ink'})`; v.style.visibility = 'visible'; } const veil = (a, b, ms) => Promise.all(veils.map((v) => v.animate([{ opacity: a }, { opacity: b }], { duration: ms, easing: 'linear', fill: 'forwards' }).finished.catch(() => {})));
      setTimeout(() => { tone = next; shine(); }, 80); await veil(0, 1, 160); await frame(); jump(); tone = null; shine(); await Promise.race([Promise.all($$('img').filter((i) => i.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false).map((i) => i.decode().catch(() => {}))), pause(500)]); await frame(); await frame(); await veil(1, 0, 260);
      for (const v of veils) { v.getAnimations().forEach((a) => a.cancel()); v.style.visibility = ''; }
    }
    going = null; wake();
  }
  /* a visit: near, the page scrolls and the passage plays on the way; far, it dissolves */
  function visit(y) { if (Math.abs(y - scrollY) < 2) return; if (Math.abs(y - scrollY) > vh * 1.15) leap(y); else scrollTo({ top: y, behavior: calm() ? 'instant' : 'smooth' }); }
  /* « Compare », from the first screen: the prices on the shelf, long enough to be read, then the prices at the door. Any gesture of the visitor ends the visit where it is */
  let tour = 0; function compare() { if (chosen || calm() || scrollY > stop(1) + 8) return visit(stop(2)); visit(stop(1)); const me = ++tour; let since = 0; const go = () => { if (me !== tour || chosen) return; if (F.y !== rest(stop(1)) || F.v) since = 0; else since ||= performance.now(); if (since && performance.now() - since > 1900) return visit(stop(2)); requestAnimationFrame(go); }; go(); }
  for (const k of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(k, () => { tour++; }, { passive: true });

  /* ---- light: in the morning a band of day grows from the horizon until it is the ground of the page, over the photograph. In the evening the night rises.
     The header is painted with the same light, at the same place: what passes under it has no edge ---- */
  const HINT = .002, /* a layer that is all but clear is drawn by the browser before it is needed; one that is clear is drawn when it appears, in the middle of the move */ NIGHT = [8, 11, 13], dawnSky = () => K.tall.matches ? [8, 9, 11] : K.lying.matches ? [58, 54, 53] : [39, 38, 38]; // the sky just under the header, at night and at dawn, read in the pictures
  const share = (d, k) => smooth((500 - Math.abs(d) / k) / 400), HEAD = 36; // how much day there is at a distance from the horizon
  /* the width of the band for a part of the screen in daylight: the light grows evenly, whatever the screen */
  let bands = [];
  function band() { bands = []; const top = Math.max(horizon, vh - horizon) / 98, N = 48; for (let i = 0; i <= N; i++) { const k = .30 * (top / .30) ** (i / N); let c = 0; for (let y = 5; y < vh; y += 10) c += share(y - horizon, k); bands.push([c * 10 / vh, k]); } const [a, b] = [bands[0][0], bands[N][0]]; for (const v of bands) v[0] = (v[0] - a) / (b - a); }
  const widthAt = (c) => { let i = 1; while (i < bands.length - 1 && bands[i][0] < c) i++; const [a, b] = [bands[i - 1], bands[i]]; return a[1] * (b[1] / a[1]) ** clamp((c - a[0]) / ((b[0] - a[0]) || 1)); };
  const gSky = $('.g-sky'), gDay = $('.g-day'), hair = $('.g-hair'), fog = $('.fog'), gInk = $('.g-ink'); let inked = '', away = false;
  function shine() {
    const y = scrollY, s = F.y, p = part(s, Y.p0, Y.p1), n = part(s, Y.n0, Y.n1), m = part(s, Y.m0, Y.m1);
    /* the morning: the light covers the photograph (to .36), then the forty leave for their steps (.38 to .86), then the window opens around them, written */
    const up = part(p, 0, .36), full = up >= 1, k = widthAt(up), o = ss(up, 0, .30), a = ss(p, 0, .24), shown = (at) => (full ? 1 : o * share(at, k)), wash = p > 0 && !full; u = part(p, .38, .86);
    dim(rise[0], wash ? o : 0); if (wash) for (const e of rise) e.style.transform = `translateY(${horizon.toFixed(1)}px) scaleY(${k.toFixed(4)})`;
    fade(example, 1 - ss(Math.max(y, s), 4, 40)); dim(dawn, wash ? a : p > 0 ? HINT : 0); { const v = full ? String(HINT) : ''; if (sky.style.opacity !== v) sky.style.opacity = v; } fade(ground, ss(p, .08, .24) * (1 - ss(u, .04, .30))); fade(cv, ss(p, .08, .24)); fade(tag, 1 - ss(p, .16, .30)); show(day, full && n < 1);
    const words1 = 1 - ss(shown(horizon - wordsEnd + y), .03, .30); soft(hero, words1);
    const i = ink(q), was = 1 - ss(i, 0, .45), now = ss(i, .55, 1), read1 = Math.max(was, now); tune(titled, '--title', ss(p, .86, 1)); tune(win, '--win', ss(p, .87, 1)); tune([read], '--in-win', ss(p, .90, 1) * read1); beside = ss(p, .90, 1) * read1; tune([names.next.e], '--beside', beside * (1 - hid())); tune([names.low.e], '--beside', names.low.on ? ss(p, .90, 1) * read1 * ss(by[P.best(K.dest()).offer.id].org, .5, 0) : 0); tune([names.peek.e], '--beside', ss(ghost.a, .4, 1)); tune(byShelf, '--by', was); tune(byDoor, '--by', now); K.list?.place(i);
    const live = p > .95 && n <= 0; if (live !== hushed) { hushed = live; cmp.classList.toggle('hush', !live); }
    /* the evening: what is written leaves first, the pair comes out of its foam, the dark rises, and the prices are written once it has landed */
    const fall = ss(n, 0, .90) * .25 + part(n, 0, .90) * .75, edgeY = mix(1, -.72, fall) * vh, night = n > 0 ? smooth(clamp((HEAD - edgeY) / (.72 * vh))) : 0, dark = ss(n, .50, .86), flown = !!fly1, bed = releaseAt + bedAt; for (const e of dusk) { show(e, n > 0); if (n > 0) e.style.transform = `translateY(${edgeY.toFixed(1)}px)`; }
    tune(said1, '--says', 1 - ss(n, 0, .08)); ask.classList.toggle('hush', n > 0 || p < 1); const hint = ready2 || p >= 1 ? HINT : 0; dim(terms, Math.max(m >= .70 ? 0 : dark, hint)); fade(gInk, dark * (1 - ss(m, .2, .5)));
    fade(foam, n > 0 ? (flown ? ss(n, .04, .08) : 0) : 1 - ss(Math.min(s, y), bed - vh * .02, bed + vh * .05)); /* one orange pair at a time: the bed is empty as long as the one of the chart is there */
    const held = (flown ? ss(n, .86, .92) : 1) * (1 - (fly2 ? ss(m, .05, .09) : ss(m, .08, .54))), turned = film && n >= 1 ? ss(at23, 0, .6) * ripe : 0, low = n > .4 ? 1 - ss(m, .12, .50) : 0; soft(say, ss(n, .87, 1) * (1 - ss(m, 0, .09)));
    dim(cups[0], Math.max(turned && m > 0 ? 0 : low, hint)); dim(later, Math.max(turned && m > 0 ? low : 0, hint)); fade(wheel, turned * held); dim(alone, turned >= 1 ? 0 : held);
    /* the sun behind the name: the wall first, with the place of its last o still empty; the light once the cup is in it */
    dim(wall, Math.max(ss(m, .30, .56), hint)); dim(sunrise, Math.max(ss(m, .80, .96), hint)); for (const e of last3) soft(e, ss(m, .88, 1)); orb(n, m);
    /* the header changes its words once, where black and white read equally well */
    const day1 = full ? 1 - night : o * share(horizon - HEAD, k), td = (full ? 1 : o * share(horizon - tagY, k)) > .31; if (td !== tagDark) { tagDark = td; tag.classList.toggle('dark', td); }
    const to = tone ?? (day1 > .45 ? 'day' : 'night'), mid = !tone && day1 > .06 && day1 < .94; if (to !== light) { light = to; root.dataset.light = to; } if (mid !== half1) { half1 = mid; root.classList.toggle('mid', mid); }
    if (away !== p > 0) { away = p > 0; root.style.overscrollBehaviorY = away ? 'none' : ''; } // the page does not bounce while the light is on its way: the strip above it is of the night. At rest at the top, a finger still pulls to load again
    const left = y >= releaseAt - 2 && full, under = clamp((y - 16) / 40) * words1; fade(gSky, full ? 0 : under); fade(fog, full ? 0 : under * (1 - a)); dim(rise[1], wash ? under * o : 0); fade(gDay, left && n < 1 ? 1 : 0); fade(dusk[1], n > 0 ? 1 - ss(m, .2, .5) : 0); fade(hair, left && (n <= 0 || n >= 1) ? 1 - ss(m, 0, .3) : 0);
    const inkNow = `rgb(${dawnSky().map((j, z) => Math.round(mix(NIGHT[z], j, a))).join(' ')})`; if (inked !== inkNow) { inked = inkNow; gSky.style.background = fog.style.background = K.lying.matches ? `linear-gradient(90deg, rgb(8 10 12) 21%, ${inked} 47%)` : inked; } // lying down, the picture starts from the black on the left
  }

  /* ---- what has the focus is seen: whoever comes to a part with the keyboard is taken to it. Links and the Home and End keys go the same way, and the next Tab is in the part that was reached ---- */
  const PLACE = [[hero, () => 0, () => u <= 0 && F.y < Y.p1 * .3], [cmp, () => stop(2), () => u >= 1 && scrollY <= releaseAt + 8], [ask, () => askAt + 4, () => F.y <= Y.n0], [terms, () => stop(4), () => F.y >= Y.n1 - 1 && F.y <= Y.m0 + 1], [end, () => Y.end, () => F.y >= Y.m1 - 1]];
  let led = false; addEventListener('focusin', (e) => { const w = led ? null : PLACE.find(([x]) => x.contains(e.target)); if (!w) return; const r = e.target.getBoundingClientRect(); if (w[2]() && r.top >= (w[0] === hero ? 0 : head - 4) && r.bottom <= vh) return; visit(w[1]()); });
  const SPOTS = { top: () => visit(0), compare, questions: () => visit(askAt + 4), price: () => visit(stop(4)), watch: () => visit(Y.end) }, HEADS = { compare: $('h2', cmp), questions: $('h2', ask), price: $('h2', say), watch: $('h2', end) };
  const lead = (id) => { led = true; (HEADS[id] ?? document.getElementById(id)).focus({ preventScroll: true }); led = false; }; for (const [id, h] of Object.entries(HEADS)) { h.tabIndex = -1; const spot = document.getElementById(id); spot.addEventListener('focus', () => lead(id)); if (document.activeElement === spot) lead(id); }
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'), id = a && a.hash.slice(1), go = a && SPOTS[id]; if (!go || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (location.hash !== a.hash) history.pushState(null, '', a.hash); go(); lead(id); });
  addEventListener('keydown', (e) => { const y = { Home: 0, End: Y.end }[e.key]; if (y === undefined || e.defaultPrevented || e.shiftKey || e.altKey || e.metaKey || e.target.closest?.('input, select, textarea, dialog, [role=slider], [role=radiogroup], [role=tablist]')) return; if (Math.abs(y - scrollY) < vh * 1.15) return; e.preventDefault(); visit(y); });

  let was = [];
  function draw() { stale = true; blend(); shine(); forty(); }
  function redraw(moved) { const now = [u, q, ghost.a, ghost.x, ghost.y]; if (!stale && !moved && now.every((v, i) => v === was[i])) return; was = now; stale = false; forty(); }
  function tick(now) {
    raf = 0; const dt = clamp((now - last) / 1000, .001, .05); last = now; if (!C) return; if (film ? far(scrollY) : files && nearby(scrollY)) film ? loose() : roll();
    let busy = follow(dt); if (taken && !chosen && !busy && !going && u >= 1 && F.y <= releaseAt) hold(); if (arrange(dt)) busy = true; if (turn(dt)) busy = true;
    let sprung = false; const n = Math.exp(-W0 * dt), spring = (o, x, v, to, e) => { const d = o[x] - to; if (!d && !o[v]) return; const c = o[v] + W0 * d; o[x] = to + (d + c * dt) * n; o[v] = (o[v] - W0 * c * dt) * n; if (Math.abs(o[x] - to) < e && Math.abs(o[v]) < e * 30) { o[x] = to; o[v] = 0; } else busy = true; sprung = true; };
    for (const p of pair) { spring(p, 'dr', 'vr', 0, .002); spring(p, 'out', 'vout', p.tout, .002); for (const [x, g] of [['org', 'torg'], ['blk', 'tblk']]) if (p[x] !== p[g]) { const d = p[g] - p[x], st = dt / .30; p[x] = Math.abs(d) <= st ? p[g] : p[x] + Math.sign(d) * st; busy = sprung = true; } }
    for (const s of step) spring(s, 'dh', 'vh', 0, .05);
    blend(); words(); if (haunt(dt)) busy = true; shine(); redraw(sprung); if (busy && !raf) raf = requestAnimationFrame(tick); // the clock of the pictures goes on: on a loaded machine the time of the call is already past the next picture, and the light would stand still
  }

  /* ---- the chart as one control: the pointer reads a step, a click or the arrows choose ---- */
  const under = (x) => { let r = 0; while (r < 39 && x >= edge[r + 1]) r++; return order[r]; }, at = (e) => under(e.clientX - box.getBoundingClientRect().left), tale = () => side() + S.to + S.lang, look = (id) => { if (hover === id && ghost.of === tale()) return; hover = id; ghost.of = tale(); if (id) { const o = side(), x = P.quotes(K.dest()).find((v) => v.offer.id === id); write(names.peek, K.city(x.offer), K.money(x[key(o)])); } stale = true; wake(); };
  chart.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { ghost.to = e.clientX - box.getBoundingClientRect().left; look(at(e)); wake(); } else if (e.pressure > 0) K.set({ pick: at(e) }); });
  chart.addEventListener('pointerleave', () => { ghost.to = null; wake(); }); chart.addEventListener('click', (e) => K.set({ pick: at(e) }));
  chart.addEventListener('keydown', (e) => {
    const r = order.indexOf(K.picked().offer.id), n = { ArrowRight: r + 1, ArrowDown: r + 1, ArrowLeft: r - 1, ArrowUp: r - 1, PageUp: r - 5, PageDown: r + 5, Home: 0, End: 39 }[e.key]; if (n === undefined) return; // to the right and down: cheaper
    e.preventDefault(); K.set({ pick: order[clamp(n, 0, 39)] });
  });

  K.on((w) => { if (w.includes('sort') && !ours) chosen = true; if (w.includes('to')) lamp(); if (w.some((x) => x !== 'tab')) plan(); if (w.includes('to') || w.includes('lang')) { seat(); measureSoon(); } });
  let soon = 0; const measureSoon = () => { cancelAnimationFrame(soon); soon = requestAnimationFrame(() => { const A = pair.map((p) => ({ ...p })), B = step.map((s) => ({ ...s })), m = C?.m || 1; measure(); if (u > .05) { const z = C.m / m; pair.forEach((p, i) => { for (const k of ['dr', 'vr', 'out', 'vout', 'org', 'blk']) p[k] = A[i][k]; }); step.forEach((s, i) => { s.dh = B[i].dh * z; s.vh = B[i].vh * z; }); blend(); } wake(); }); }; // a new measure keeps every move where it is
  addEventListener('scroll', wake, { passive: true });
  let wide = 0, tall = 0; new ResizeObserver(() => { const w = root.clientWidth, h = document.body.offsetHeight + ask.offsetHeight; if (w === wide && h === tall) return; wide = w; tall = h; measureSoon(); }).observe(document.body); new ResizeObserver(() => measureSoon()).observe(ask);
  addEventListener('resize', () => { if (!phone.matches) measureSoon(); }); K.calm.addEventListener('change', () => { F.y = rest(scrollY); F.v = 0; plan(true); draw(); });
  /* everything that will be drawn is drawn once, unseen, while the page is still: no picture reaches the graphics card in the middle of a scroll */
  async function warm() {
    const quiet = () => scrollY < 8; await loaded; if (!ready) return void wings(); const clear = '0.004'; let moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
    const back = (e) => { e.style.opacity = e.style.visibility = ''; seen.delete(e); faded.delete(e); }, veiled = async (e, n) => { e.style.visibility = 'visible'; e.style.opacity = clear; for (let i = 0; i < n; i++) await frame(); back(e); if (!quiet()) wake(); }, unveil = async (e, n = 2) => { if (quiet()) await veiled(e, n); }; // whoever scrolls in the meantime finds everything in its place
    for (const j of [...Object.values(sheets).flatMap((m) => m.map((x) => x.c)), near, ...Object.values(prints)]) { if (!quiet()) break; cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = .02; cx.drawImage(j, 0, 0, 64, 64); await unveil(cv, 1); }
    /* the morning first: it is the first passage of whoever scrolls at once */
    for (const e of [dawn, rise[0], day, dusk[0], ground]) await unveil(e, e === dawn ? 4 : 2);
    if (quiet()) { rise[1].style.transform = 'translateY(24px) scaleY(.05)'; await unveil(rise[1], 3); for (const e of [gSky, gDay, dusk[1], gInk]) await unveil(e); } // the same light under the header, all of it at once
    for (const v of [0, .3, .7, 1]) { if (!quiet()) break; u = v; forty(); await unveil(cv, 2); }
    { const p = pair.find((x) => !x.tout); if (p && quiet()) { p.out = .5; for (const v of [0, .5]) { p.org = p.blk = v; lay(); forty(); await unveil(cv, 2); } p.out = p.org = p.blk = 0; lay(); } } // a pair half risen, as when a shop is chosen
    if (quiet() && !chosen) { const sort = (v) => { ours = true; K.set({ sort: v }); ours = false; }; sort('door'); await frame(); await frame(); sort('shelf'); for (let i = 0; raf && i < 60; i++) await frame(); // and one change of order, there and back, with the rows half way: their text at half strength asks the card for a program of its own
      for (const i of [.15, .35, .5, .65, .85]) { if (!quiet() || raf) break; tune(win, '--win', +clear); tune(titled, '--title', +clear); tune([read], '--in-win', i); tune(byShelf, '--by', 1 - i); tune(byDoor, '--by', i); K.list?.place(i); await frame(); await frame(); } draw(); }
    { const i = $('.cup.pair img'); i.loading = 'eager'; await i.decode().catch(() => {}); for (const j of $$('.wall img, .sunrise img', end)) { j.loading = 'eager'; await j.decode().catch(() => {}); }
      await wings(); await reel(); for (const [n, m] of [[.02, 0], [.045, 0], [.2, 0], [.5, 0], [.8, 0], [.97, 0], [1, .03], [1, .3], [1, .55], [1, .8], [1, .98]]) { while (!quiet() && (raf || performance.now() - moved < 260)) await pause(90); if (!fly1 || F.y > releaseAt || calm()) break; orb(n, m); await veiled(air, 2); } if (F.y <= releaseAt) { orb(0, 0); ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, air.width, air.height); } // each size and each light of the flight once, .045 for the moment when it is alone and opaque (a program of its own, 60 ms), while nothing moves: the card prepares its programs now
      for (const [e, inside] of [[terms, [terms, say, alone, cups[0], later]], [end, [wall, sunrise, ...last3]]]) { const c = e.style; if (quiet()) { c.position = 'fixed'; c.top = '0'; c.left = '0'; c.width = '100%'; c.zIndex = 9; for (const x of inside) await unveil(x, 3); } c.position = c.top = c.left = c.width = c.zIndex = ''; } }
    seen.clear(); faded.clear(); draw(); wake(); ready2 = Math.round(performance.now());
  }
  if (document.readyState === 'complete') warm(); else addEventListener('load', () => setTimeout(warm, 200));
  document.fonts.ready.then(() => { said = named = ''; measure(); });
  K.stage = { wake, lamp, measure, plan, loaded, pair, step, edge, middle, height, topOf, names, rest, stop, visit, F, Y, get C() { return C; }, get u() { return u; }, get q() { return q; }, get chosen() { return chosen; }, get skyline() { return skyline; }, get still() { return !raf; }, get flown() { return !!fly1; }, get warm() { return ready2; }, get film() { return film && [film.length, film[0].width, wv.width]; }, get turned() { return [+at23.toFixed(2), sharp?.i ?? -1]; },
    get releaseAt() { return releaseAt; }, get askAt() { return askAt; }, get eve() { return [Y.p1, askAt, releaseAt, Y.end, Y.p1, Y.n1, Y.m0, Y.m0, Y.n1]; }, get t() { return part(F.y, Y.p0, Y.p1) + part(F.y, Y.n0, Y.n1) + part(F.y, Y.n1, Y.m0) + part(F.y, Y.m0, Y.m1); }, order: () => order };
})();
