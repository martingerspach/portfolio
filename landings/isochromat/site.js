import { Lab, Room, SODIUM } from './lab.js';
import { Line, KIND, SPOT, START, BEAT, LAG, COOL, ADD, TOP, LOW, no, num, time, french } from './line.js';
import * as V from './views.js';
import EN from './words/en.js';
import { thread, beltAt, fall, run, inverse, STEP, READ, SLIDE, GONE, LEFT, CLOSE, CLEAR, way } from './thread.js';
import SHAPE from './silhouettes.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 900px) and (min-height: 561px), (max-width: 560px)'), hand = matchMedia('(max-width: 640px)'), short = matchMedia('(max-height: 560px) and (min-width: 561px)'), upright = matchMedia('(max-aspect-ratio: 8499/10000)'), paper = matchMedia('print'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, soft = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); }, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const still_ = () => { way.still = calm.matches; }; still_(); calm.addEventListener('change', still_); let SAY = EN; const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]), many = (s, n, o) => { const [a, b = a] = s.split('|'); return fill(SAY.one(n) ? a : b, { n, ...o }); };
const text = (e, t) => { if (e && e.textContent !== t) e.textContent = t; }, cells = t => t.replace(/\d/g, '<i class="d">$&</i>'), figures = (e, t) => { if (e._t !== t) { e._t = t; e.innerHTML = cells(t); } };

/* --- scenes. Each one that changes the light comes up under a slanted edge; edge() says where the right end of that edge is on the screen. The header is cut by that edge like
   everything else: each scene holds a copy of it, in its own light, and comes up over the one that is there. Once the scene covers it whole, the real header takes its light and stands on it. A tall scene (phones) is read to its foot before the next one covers it --- */
const head = $('#head'), NATIVE = CSS.supports('animation-timeline: --a') && !new URLSearchParams(location.search).has('plain'), put = (e, k, v) => { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v); }, at = e => Math.round(e.getBoundingClientRect().top + scrollY); let scenes = [], words = [], plates = [], FULL = 0;
/* the copies are pictures: nothing in them is read aloud or reached from the keyboard, and a click goes to the header itself */
const copies = () => $$('.cover').forEach(s => { const old = $('.head--copy', s), e = head.cloneNode(true), own = [...head.querySelectorAll('a, button')]; e.removeAttribute('id'); e.removeAttribute('style'); e.className = 'head head--copy'; e.dataset.tone = s.matches('.desk, .night, .end') ? 'night' : 'paper'; e.dataset.bar = ''; e.setAttribute('aria-hidden', 'true'); $$('a, button', e).forEach((q, i) => { const t = document.createElement('span'); t.className = q.className; if (q.ariaPressed) t.dataset.on = q.ariaPressed; t.innerHTML = q.innerHTML; t.addEventListener('click', () => own[i].click()); q.replaceWith(t); }); $$('[data-t], [data-n]', e).forEach(q => { delete q.dataset.t; delete q.dataset.n; q.removeAttribute('aria-label'); }); old ? old.replaceWith(e) : $('.held', s).prepend(e); });
const press = () => CSS.supports('width', 'round(down, 1px, 1px)') ? Math.floor(FULL * .875) : FULL * .875;      // what one Page Down travels, to the pixel
let low = 0; const last_ = () => upright.matches ? 'tall' : short.matches || low > 3 ? 'side' : 'wide';      // the last scene: everything in one picture, or the question then the form, side by side or one above the other
function measure(own) {      // own: the form has its own screen, or a part would be too small to prove anything
  if (paper.matches) return; $('#find').style.translate = ''; FULL = $('.hero .pinned').offsetHeight; put(price, '--ride', '0px'); const S = parseFloat(getComputedStyle($('.bare .sheet')).paddingTop), P = press(), w = innerWidth, bar = head.offsetHeight; root.toggleAttribute('data-long', send.offsetWidth + $('#sample').offsetWidth + 20 > $('.ask').clientWidth);
  /* wide, one picture holds the question, the part and the form: the first arrangement in which the edge passes under the list and over the form is kept */
  for (low = own === true ? 4 : 0; ; low++) {
    if (root.dataset.low !== String(low)) root.dataset.low = low; if (root.dataset.last !== last_()) root.dataset.last = last_(); if (low > 3 || upright.matches || short.matches) break;
    const l = $('.yours .parts').getBoundingClientRect(), o = $('.yours .pinned').getBoundingClientRect(), n = $('.night .pinned').getBoundingClientRect(), s = $('.say--send'), left = s.getBoundingClientRect().left; let high = 1e9; for (const id in SAY.parts) { text($('#t7'), fill(SAY.send, { part: SAY.parts[id][0] })); high = Math.min(high, s.getBoundingClientRect().top - n.top); }
    if (l.bottom - o.top + 12 - S * (1 - l.right / w) <= high - 18 - S * (1 - left / w)) break;
  }
  const last = last_(), two = last !== 'wide', yours = $('.yours'), night = $('.night'), name_ = $('.name'), end_ = $('.end'), px = v => Math.round(v) + 'px';
  /* The page stands at every press of Page Down (P): the hero, the plain light, the station (one press for each window of its height), the machine, the ten minutes and their price, the part under the filter.
     A crossing takes .6 of a window at most; the scene has just settled when the page stops, and it stays for another quarter of a window */
  const over = Math.max(0, $('.desk .pinned').offsetHeight - FULL), n = Math.max(1, Math.ceil((over + FULL * .62) / P)), A = Math.round((3 + n) * P), e1 = Math.round(FULL * .05), e2 = Math.round(FULL * .06);
  put($('.bare'), '--c', px(at($('.bare')))); put($('.bare'), '--leave', px(P - e1)); put($('.desk'), '--over', px(over)); put($('.desk'), '--leave', px(A - P - e2 - 2 * P + e1 - over));
  /* the last scenes. The price stands alone for half a window. Ten minutes roll away from A + .26 of a window, the part comes once they are gone, and the filter starts on its way. The question stands at A + P. N: the form, one press later where it does not share the picture of the question. Then the name, one press after */
  const box = yours.querySelector('.pinned').getBoundingClientRect(), dark = night.querySelector('.pinned').getBoundingClientRect(), rect = (q, o = box) => { const r = $(q).getBoundingClientRect(); return [r.left, r.top - o.top, r.right, r.bottom - o.top]; };
  let tall = 0, wide = 0, high = 1e9; for (const id in SAY.parts) { name(id); tall = Math.max(tall, $('#find').offsetHeight); wide = Math.max(wide, $('#find').offsetWidth); high = Math.min(high, rect('.say--send', dark)[1]); } name();
  const list = rect('.yours .parts'), act = rect('.to-form'); if (act[3] > act[1]) list[3] = act[3]; const title = lines($('.yours h2')).map(r => [r.left, r.top - box.top, r.right, r.bottom - box.top]), form = rect('.say--send', dark), find = rect('#find', dark), from = A + FULL * .48, end = Math.min(FULL, root.clientHeight), top = [-1e4, -1e4, 1e4, bar + 6], ask = [...title, list].map(r => [...r, 40]); let R, N = A + P, M = N, seatA, seatB; glide = null;
  if (two) {      // the edge goes by without stopping: at the press it stands across the upper third of the part, or under the list
    const tip = [find[0], last === 'tall' ? high - 14 - tall : end - 20 - tall, w, last === 'tall' ? high : 1e4, 22], foot = [-1e4, end - 14, 1e4, 1e4], all = { w, S, R: -1e6, tip };
    seatA = last === 'tall' ? { ...all, walls: [top, ...ask, foot] } : { ...all, walls: [top, ...ask, [form[0], high, form[2], form[3], 40], tip, foot] }; seatB = last === 'tall' ? { ...all, walls: [top, [-1e4, high, 1e4, 1e4, 14], tip] } : seatA;
    R = last === 'side' ? list[3] + 16 - S * (1 - list[2] / w) : list[3] + (end - list[3]) * .3 - S / 2; N = A + 2 * P; M = from + (FULL + S) * (A + P - from) / (FULL - R) / .96; const far = N - FULL * .06; if (M > far) { M = far; R = FULL - (FULL + S) * (A + P - from) / (M - from) / .96; }
  } else {      // it stops across the part: under the list, above the finding and the form
    R = Math.min(list[3] + 12 - S * (1 - list[2] / w), high - 18 - S * (1 - form[0] / w)); const under = R + S * (1 - find[0] / w) + 22;
    seatA = seatB = { w, S, R, mid: .67, pull: .85, side: [find[0], under, find[2], end - 32], walls: [top, ...ask, [-1e4, under, find[0] + wide, 1e4, 40], [form[0], high, 1e4, 1e4, 28], [-1e4, end - 14, 1e4, 1e4]] };
  }
  R = Math.round(R); M = Math.round(M); still = { a: seatA, b: seatB, tall }; if (!two && (fit('bottle').h < FULL * .4 || Object.keys(SAY.parts).some(id => fit(id).h < FULL * .3))) return measure(true);
  const lit = [N + FULL * .14, FULL * .47], cut = N + FULL * .34, Q1 = Math.round(lit[0] + lit[1]), Q2 = N + P, W = $('.end .word'), mid = Math.round(FULL * (last === 'tall' ? .485 : .52)), R2 = Math.round(mid - S / 2);
  for (const e of $$('.word')) put(e, '--at', px(mid - W.offsetHeight / 2));
  put($('.thread'), '--leave', px(Q1 - (A - P - e2))); put(yours, '--wait', px(Q1 - A)); put(yours, '--leave', px(Q1 - A)); put(night, '--c', px(M - from)); put(night, '--stop', px(two ? 0 : R + S)); put(night, '--hold', px(Q1 - M)); put(night, '--leave', px(Q1 - M)); put(name_, '--c', px(Q1 - lit[0])); put(name_, '--leave', px(Q2 - Q1)); put(end_, '--c', px(Q2 - cut)); put(end_, '--stop', px(R2 + S));
  $$('.part').forEach(p => settle(p, p._id || chosen)); point();
  scenes = $$('.cover, .yours').map(e => { const flat = e === yours, C = flat ? 1 : e === night ? M - from : e === name_ ? Q1 - lit[0] : e === end_ ? Q2 - cut : e.id === 'plain' ? at(e) : FULL * .6, rest = at(e); return { e, flat, C, S, from: FULL - .5, stop: e === night && !two ? R + S : e === end_ ? R2 + S : 0, rest, start: rest - C, seat: flat ? A + P : e === night ? N : e === name_ || e === end_ ? Q2 : e.id === 'install' ? A - P : e.id === 'line' ? 2 * P : rest, night: !flat && e.matches('.desk, .night, .end'), z: +getComputedStyle(e).zIndex + (e.id === 'install' ? 15 : 5), sheet: $('.sheet', e), held: $('.held', e) }; });
  if (last === 'tall') { const c = scenes[4], y0 = Math.min(...Object.keys(SAY.parts).map(id => fit(id).y)) - 10, a = Math.min(c.start + (c.from + S - y0) / (c.from + S) * .96 * c.C, N - FULL * .48); glide = [a, a + FULL * .24]; }      // the part goes up once the edge has left it behind
  scenes.forEach((c, i) => { c.leave = c.flat ? A + 2 * P : scenes[i + (scenes[i + 1]?.flat ? 2 : 1)]?.start ?? 1e9; });
  words = [['.hero .say > *', 0, 1], ['.bare .say > *', 1, 2], ['.desk__head > *', 2, 3], ['.panel--live > :not(.strip) > *', 2, 3, 1], ['.price > *', 0, 4], ['.yours h2', 4, 5], ['.yours .parts', 4, 0], ['.to-form', 4, 5], ['#find', 5, 6], ['.send__say > *, .ask > label, .ask input, .ask .btn, .ask__msg, .ask__more, .sent > *', 5, 6], ['.foot > *', 7, 0]].flatMap(([q, after, before, bare]) => q ? $$(q).filter(e => e.offsetWidth > 4).map(e => { const o = e.closest('.pinned').getBoundingClientRect(), r = e.getBoundingClientRect(), y0 = o.top; return { e, after, before, bare, lift: before === 3 ? over : 0, l: Math.max(0, r.left / w), r: Math.min(1, r.right / w), t: r.top - y0, b: r.bottom - y0, away: e.classList.contains('is-away') }; }) : []);
  for (const m of words) { const k = words.find(o => o.after === m.after && !o.bare && o.e.id !== 'find'); m.first = k === m || m.bare || m.after === 7 || m.e.id === 'find' ? null : k; m.wait = glide && m.after === 5 ? m.e.id === 'find' ? .9 : .84 : 0; m.ride = m.before === 4 || !!m.wait; m.past = m.after && scenes[m.after - 1] && !scenes[m.after - 1].flat ? words.find(o => o.before === m.after) : null; m.e.toggleAttribute('data-ride', m.ride); if (!m.ride) m.e.style.opacity = ''; m.k = null; m.come = 0; m.head = m.before === 4 ? words.find(o => o.before === 4) : null; m.with = m.e.matches('.parts') ? k : null; m.asks = !!glide && (m.before === 5 || !!m.with); } quit = glide ? leaving() : 1; $$('.night .is-away, .foot .is-away').forEach(e => { if (!e.matches('.find__lead') && !words.some(m => m.e === e)) e.classList.remove('is-away'); }); { const o = $('.desk .pinned').getBoundingClientRect(), t = $('.desk .tabs').getBoundingClientRect(), s = $('#strip').getBoundingClientRect(), box = (r, top) => ({ l: r.left / w, r: r.right / w, t: top - o.top, b: r.bottom - o.top }); plates = [box(t, t.top), s.height ? box(s, s.bottom - (s.width < 641 ? 30 : 38)) : null]; }
  lie(); if (belt) { $$('.part').forEach(p => { p._lag = lag(p._id); }); const beside = short.matches && !upright.matches, all = beside ? 0 : whole_(), asked = beside ? Math.max(...words.filter(m => m.after === 4).map(m => belt.clear(m.l * w - 6, m.t, m.r * w + 6, m.b))) : 0;      /* held sideways the question, its list and its button come together, while the part ends its way beside them */
    for (const m of words) { if (m.after === 4) m.come = Math.min(.97, asked || Math.max(all, belt.clear(m.l * w - 6, m.t, m.r * w + 6, m.b))); if (m.before === 4) m.go = upright.matches ? Math.max(.08, met(m.b + 14, Math.min(...Object.keys(SHAPE).map(id => fit(id).top)))) : .08; } } tone();
}
/* the part of the last scene takes all the room the words leave it, beside the question (a) and beside the form (b). From its outline (silhouettes.js): the largest size at which it touches nothing while, where the edge stops across it, its whole fault lies under the filter */
let still = null, glide = null; const lines = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; }, seats = new Map();
const TURN = { bottle: 20, glasses: 20, syringe: 20, phone: 16, lens: 0, other: 0 };      // how far a part may be laid down, in degrees: the long ones follow the shape of the room they are given
const turned = (w, h, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return (u, v) => { const x = (u - .5) * w, y = (v - .5) * h; return [w / 2 + x * c - y * s, h / 2 + x * s + y * c]; }; };
function fit(id, at_ = 'a') {
  const { w: W, S, R, walls, mid = .52, pull = .22 } = still[at_], F = FULL, key = id + JSON.stringify([F, still[at_]]), had = seats.get(key); if (had) return had; const { size: [iw, ih], hull: v, flaw } = SHAPE[id], n = v.length / 2, pad = clamp(W * .012, 8, 30), m = clamp(W * .01, 6, 24), wall = walls.map(([a, b, c, d, q = pad]) => [a - q, b - q, c + q, d + q]), E = x => R + S * (1 - x / W);
  const at = (w, t, step, one) => {      // every place that is free at this size and this angle, or the first one
    const h = w * ih / iw, to = turned(w, h, t), P = Array.from({ length: n }, (_, i) => to(v[2 * i], v[2 * i + 1])), Q = Array.from({ length: flaw.length / 2 }, (_, i) => to(flaw[2 * i], flaw[2 * i + 1])), N = P.map(([x, y], i) => { const [X, Y] = P[(i + 1) % n]; let a = Y - y, b = x - X, c = a * x + b * y; const far = Math.max(...P.map(([p, q]) => a * p + b * q)); if (far > c + 1e-6 * Math.abs(c) + 1e-3) { a = -a; b = -b; c = -c; } return [a, b, c]; });
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), l0 = Math.min(...xs), r0 = Math.max(...xs), t0 = Math.min(...ys), b0 = Math.max(...ys), near = wall.map(([l, t, r, b]) => N.map(([a, c]) => Math.min(a * l, a * r) + Math.min(c * t, c * b))), out = [];
    for (let y = -t0; y + b0 < F; y += step) for (let x = m - l0; x + r0 < W - m; x += step) if (Q.every(([a, b]) => y + b > E(x + a) + 8) && wall.every(([l, t, r, b], i) => x + l0 >= r || x + r0 <= l || y + t0 >= b || y + b0 <= t || N.some(([a, c, d], k) => near[i][k] >= d + a * x + c * y))) { out.push([x, y, x + (l0 + r0) / 2, y + t0, b0 - t0, l0]); if (one) return out; } return out;
  };
  let best = null, z = 90; for (let t = 0; t <= TURN[id]; t += 4) {
    if (z > 90 && !at(z * .93, t, 12, true).length) continue; let a = z * .93, b = Math.min(W, 2200); while (b - a > 8) { const c = (a + b) / 2; at(c, t, 12, true).length ? a = c : b = c; } z = Math.max(z, a);
    for (const q of pull > .3 ? [.985, .95, .92, .89, .86, .82] : [.985, .95, .91]) { const w = Math.round(a * q); for (const [x, y, c, top, tall, l] of at(w, t, 10)) { const up = (E(c) - top) / tall, V = w * (1 - .5 * Math.max(0, .3 - up) - pull * Math.abs(c / W - mid)); if (!best || V > best.V) best = { V, x, y, w, h: Math.round(w * ih / iw), t, l: x + l, r: 2 * c - x - l, top }; } }      // a little smaller, if that leaves more of the part in plain light above the edge, or stands it better in the picture
  }
  const r = best || { x: W * .3, y: F * .3, w: z, h: z * ih / iw, t: 0, l: W * .3, r: W * .3 + z, top: F * .3 }; seats.set(key, r); return r;
}
const settle = (p, id) => { const { x, y, w, h, t, l, top } = fit(id), b = fit(id, 'b'); Object.assign(p.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); put(p, '--turn', t + 'deg'); p._id = id; p._x = l; p._top = top; p._lag = lag(id); p._b = [b.x - x, b.y - y, b.w / w, t, b.t]; };
/* the sentence stands level with the fault it speaks of, or under it, and a hairline joins them. The line comes in beside the first words, or straight down over them, and stops twelve pixels short: it never touches a letter */
function point() {
  const g = $('.find__lead'), f = $('#find'), { x, y, w, h, t } = fit(chosen, 'b'), [u, v] = turned(w, h, t)(...SHAPE[chosen].lead), X = Math.round(x + u) + .5, { side: d, tip } = still.b, Y = Math.round(y + v) + .5; f.style.top = '0px'; f.style.translate = ''; let r = lines(f); { const a = Math.min(...r.map(r => r.left)), b = Math.max(...r.map(r => r.right)), far = innerWidth - parseFloat(getComputedStyle(f).right || 0), d = X < a - 26 || X > a + 2 ? 0 : X + 27 - a; if (d) { f.style.translate = Math.round(b + d <= far ? d : X - a - 3) + 'px 0'; r = lines(f); } }      /* a line that falls just before the first letter would hang beside the sentence: the sentence makes room for it to turn */
  const o = f.getBoundingClientRect(), half = (r[0].top + r[0].bottom) / 2 - o.top, left = Math.min(...r.map(r => r.left)), right = Math.max(...r.map(r => r.right)), way = X > right + 28 ? 1 : X < left - 26 ? -1 : 0, [lo, hi] = d ? [d[1], d[3] - f.offsetHeight] : [tip[1], tip[1] + Math.max(0, still.tall - f.offsetHeight)], top = clamp(way ? y + v - half : y + v + 32, lo, Math.max(lo, hi)), m = Math.round(top + half) + .5;
  f.style.top = Math.round(top) + 'px'; const s = words.find(m => m.e === f); if (s) { s.t = top; s.b = top + f.offsetHeight; }
  const path = way ? `M${Math.round(way > 0 ? r[0].right + 14 : left - 12)} ${m}H${X}V${Y}` : `M${X} ${Math.round(top + r[0].top - o.top) - 12}V${Y}`; $$('path', g).forEach(p => p.setAttribute('d', path)); $('circle', g).setAttribute('cx', X); $('circle', g).setAttribute('cy', Y);
}
const pace = { y: 0, t: 0, rest: 0, lead: 0, near: 0, up: false, from: null, rush: false }, edge = (c, y) => y <= c.start ? c.from + c.start - y : c.from - (c.from + c.S - c.stop) * Math.min(1, (y - c.start) / c.C / .96) - Math.max(0, y - c.rest);      // once settled, it goes up with the page
function tone() {
  if (!scenes.length) return; const y = scrollY, h = head.offsetHeight, now = performance.now(); let on = null;
  /* at full speed the words follow the page at once, without their fade: no sentence is left over the next picture. The browser moves the page a frame or two before the words hear of it: near, a sentence has to be clear that much before and after its place too */
  if (now - pace.t > 4) { const past = now - pace.t, w = (y - pace.y) / (past > 100 ? 16 : Math.max(8, past)), v = Math.abs(w); pace.lead = w > 0 ? 0 : Math.max(w < -.2 ? -w * 240 / (frame.gone - frame.roll || 1) : 0, pace.lead * .85); root.classList.toggle('is-back', pace.lead > .02); pace.t = now; pace.y = y; clearTimeout(pace.rest); pace.up = w < 0; pace.near = y <= 0 ? 0 : Math.max(v > 1.2 ? Math.min(v * 24, FULL * .22) : 0, pace.near > 12 ? pace.near * .85 : 0); if (v > .4) root.classList.add('is-moving'); if (v > 2.2) { root.classList.add('is-fast'); pace.from ??= y; } else if (v < 1.2) { root.classList.remove('is-fast'); pace.from = null; } pace.rush = pace.from !== null && Math.abs(y - pace.from) > FULL; pace.rest = setTimeout(() => { root.classList.remove('is-fast', 'is-back', 'is-moving'); pace.from = null; if (pace.lead || pace.rush || pace.near) { pace.lead = pace.near = 0; pace.rush = false; pace.t = 0; tone(); } }, 120); }      // on the way back the question leaves in time for the rows, however fast they return
  for (const c of scenes) { if (c.flat) continue; const E = edge(c, y); if (E + c.S <= .5) on = c; if (!NATIVE) { const t = clamp((y - c.start) / c.C), k = t / .96, a = c.from + c.S - c.C, b = c.stop - c.C * .04; c.sheet.style.transform = `translateY(${t < .96 ? mix(a, b, k) : mix(b, c.stop, (t - .96) / .04)}px)`; c.held.style.transform = `translateY(${t < .96 ? mix(-c.from - c.S, -c.stop, k) : -c.stop}px)`; } }
  const t = !on || on.night ? 'night' : 'paper', z = on ? on.z : 15; if (head.dataset.tone !== t) head.dataset.tone = t; if (head._z !== z) { head._z = z; head.style.zIndex = z; head.toggleAttribute('data-bar', !!on); }
  /* words make way for the edge: they leave as it reaches them, and those of the next scene come once it has gone by, title first; those of a station taller than the window leave as they reach the header. No line of text is ever cut, and no two scenes speak in the same place */
  pose(); for (const m of words) { const k = m.ride || m.asks ? tide(m) : 1, away = k <= 0 || gone(m, y, h) || pace.near > 0 && (gone(m, y + pace.near, h) || gone(m, y - pace.near, h)); if ((m.ride || m.asks) && m.k !== k) { m.k = k; if (m.asks) m.e.toggleAttribute('data-ride', k < 1); m.e.style.opacity = k < 1 ? k.toFixed(3) : ''; if (m.e.id === 'find') { const g = $('.find__lead'); g.dataset.ride = ''; g.style.opacity = m.e.style.opacity; } } if (away !== m.away) { m.away = away; m.e.classList.toggle('is-away', away); if (m.e.id === 'find') $('.find__lead').classList.toggle('is-away', away); } }
  if (scenes[2]) desk?.plates(...plates.map(m => !m || ![scenes[1], scenes[2]].some(c => { const E = edge(c, y), a = E + c.S * (1 - m.r), b = E + c.S * (1 - m.l), d = clamp(y - scenes[1].rest, 0, parseFloat($('.desk').style.getPropertyValue('--over')) || 0); return E > -c.S && a < m.b - d + 48 && b > m.t - d - 48; })));
  desk?.scrolled();
}
/* where a part comes through the place of a sentence, that sentence follows the page and not the clock: it has left before the part gets there, however fast one goes, and it comes back behind it. ride: on its way in, on its way out */
const tide = m => m.asks ? clamp((quit - slid) / .1) : m.before === 4 ? Math.min(clamp((counted - (hand.matches ? .3 : .8) - (m.head === m ? 0 : .04)) / .08), clamp(((m.go || .08) - rolled) / .08)) : clamp((slid - m.wait) / (m.wait > .85 ? .08 : .1));
const gone = (m, y, h) => {
  /* in one long run through several scenes the words come up on their sheet, with it: no scene is ever met empty. But those that leave have always left before the edge, on the way back too, and no title comes beside another */
  const rush = pace.rush, c = m.after && scenes[m.after - 1], a = c && (!rush || c.flat || pace.up) && c, b = m.before && scenes[m.before - 1], line = (c, x) => edge(c, y) + c.S * (1 - x);
  if (rush && m.past && !m.past.away) return true;
  if (a && !m.bare && (a.flat ? rolled < Math.min(.98, m.come + pace.lead) : y < a.rest + 1 && (line(a, m.l) > m.t - 8 || !!m.first?.away))) return true; if (b && (b.flat ? false : y > b.start - FULL && line(b, m.r) < m.b - m.lift + (m.before === 5 ? 6 : 10))) return true;
  if (m.with?.away) return true;      // what the edge has not yet covered of the list goes with its question
  return m.after === 2 && m.lift > 0 && a && b && y < b.rest && m.t - clamp(y - a.rest, 0, m.lift) < h + 4;
};
/* where the part goes up through the question: how far it has come when the first of the six touches the light the question stands in */
let quit = 1; const leaving = () => {
  const list = words.find(m => m.with), c = scenes[4], W = innerWidth; if (!list) return 1; const all = $$('.part').map(p => { const { x, y, w, h, t } = fit(p._id), b = p._b, v = SHAPE[p._id].hull; return s => { const to = turned(w, h, mix(b[3], b[4], s)), z = mix(1, b[2], s); return Array.from({ length: v.length / 2 }, (_, i) => to(v[2 * i], v[2 * i + 1])).map(([u, q]) => [x + b[0] * s + u * z, y + b[1] * s + q * z]); }; });
  for (let g = 0; g < 1; g += .02) { const E = edge(c, mix(...glide, g)), s = g * g * (3 - 2 * g); if (all.some(f => f(s).some(([X, Y]) => Y < Math.min(list.b, E + c.S * (1 - X / W)) + 12))) return Math.max(.1, g); } return 1;
};
let counted = 0, rolled = 0, slid = 1;      // how far the ten minutes of the price have come, and how far they have gone
/* the one belt: where it stands at the station, in the drawing and in the ten minutes, and how far the camera has drawn back */
let belt = null, frame = {}; const plan = $('.plan'), price = $('.price'), stage = $('.thread .pinned');
function lie() {
  const c = scenes[2]; if (!c || !belt) return; const F = FULL, W = stage.clientWidth, H = stage.clientHeight, s = $('#scope').getBoundingClientRect(), d = $('.desk .pinned').getBoundingClientRect(), over = parseFloat($('.desk').style.getPropertyValue('--over')) || 0, g = desk?.frame, small = hand.matches, side = small || short.matches;
  const o = stage.getBoundingClientRect(), v = $('.plan svg').getBoundingClientRect(), mm = v.width / 3200, b = g || { cx: s.width / 2, cy: s.height / 2, k: Math.min(s.width * .9 / 146, s.height * .74 / 51) }, station = { cx: whole(s.left - d.left) + b.cx, cy: whole(s.top - d.top - over) + b.cy, k: b.k, floor: s.top - d.top - over + s.height, out: (s.height - b.cy) / b.k + CLEAR };
  put(price, '--ride', '0px'); const q = price.getBoundingClientRect(), top = head.offsetHeight + (small ? 6 : 0);
  belt.font = getComputedStyle($('.plan svg text')).fontSize.replace(/[\d.]+/, v => v * mm) + ' "Isochromat Sans"';
  belt.lay({ W, H, station, plan: { cx: v.left - o.left + 1600 * mm, cy: v.top - o.top + ((side ? -2.5 : 404) + 430) * mm, k: mm }, side, leads: !small, tens: { stand: side || upright.matches, go: turn_, top, bottom: small ? q.top - o.top - 18 : H, corner: small ? null : { w: q.right - o.left + 40, h: H - (q.top - o.top) + 32 } } });
  /* the camera starts back once the edge has left the whole pair behind it */
  const x0 = Math.max(0, station.cx - 76 * station.k), y0 = station.cy - 26 * station.k, a = clamp(.96 * (c.from + c.S * (1 - x0 / W) - y0 + 6) / (c.from + c.S), 0, .62); frame = { from: c.start + (a + .06) * c.C, to: c.seat - F * (upright.matches ? .07 : .01), back: c.seat + F * (small ? .3 : .32), end: c.seat + F * (small ? .58 : .64), roll: c.seat + press() + F * .28, gone: c.seat + press() + F * .56, start: c.start, leave: c.leave, stands: side || upright.matches, words: $$('.rig__head > *, .needs, .rig__note', plan).filter(e => e.offsetWidth).map(e => { const l = (e.matches('.needs') ? [...e.children].filter(e => e.offsetWidth) : [e.closest('.rig__head')?.firstElementChild || e]).map(e => e.getBoundingClientRect()); return { e, l: Math.max(0, Math.min(...l.map(r => r.left)) / W), t: Math.min(...l.map(r => r.top)) - o.top, z: !side && e.matches('.needs') ? CLOSE : 0 }; }) }; belt.edge = X => edge(c, scrollY) + c.S * (1 - X / W); pose();
}
const whole = v => Math.round(v * devicePixelRatio) / devicePixelRatio;      // a canvas is laid on whole pixels of the screen
const flag = (e, v) => { if (e._v !== v) { e._v = v; e.classList.toggle('is-away', !v); } };
/* from the price to the parts, in one movement. Wide: the ten minutes leave to the left like a belt, the lower rows first, and the part comes right behind them, as the next thing on that belt; it is whole before the last pair has gone, and the question takes the place of that pair.
   Upright: the part comes up from under the price, whose lines and lower rows make way for it one after the other: those that stand beside the price leave to the right. Then the upper rows leave, the first ones first, and the question comes where they were */
const LAST = .24, RISE = .6, turn_ = (y, u, beside) => {      // when a row starts, and how long it takes
  if (!upright.matches) return [LAST * (1 - u), 1 - LAST]; const tops = Object.keys(SHAPE).map(id => fit(id).top), lid = Math.min(...tops); if (y > lid - 24) return [Math.max(0, met(y + 22, lid) - .24), .24, beside ? 1 : -1];
  const first = head.offsetHeight, v = clamp((y - first) / Math.max(1, lid - 24 - first)); return [.36 + .32 * v, .32];
}, met = (y, lid) => RISE * inverse(clamp((FULL + 10 - y) / (FULL + 10 - lid)));      // when the rising part reaches this height
/* how far a part still is from its place */
const lag = id => {      // the part follows the rows as closely as its outline allows
  const { x, y, w, h, t, l } = fit(id), to = turned(w, h, t), v = SHAPE[id].hull, W = innerWidth, P = Array.from({ length: v.length / 2 }, (_, i) => to(v[2 * i], v[2 * i + 1])).map(([a, b]) => [x + a, y + b]);
  for (let a = 0; a < LAST; a += .02) { let ok = true; for (let z = 0; z <= 1 && ok; z += .04) { const off = (1 - run((z - a) / (1 - LAST))) * (W - l + 20); ok = P.every(([X, Y]) => { const u = clamp((Y - head.offsetHeight) / (FULL - head.offsetHeight)); return X + off > W - run((z - LAST * (1 - u)) / (1 - LAST)) * W * 1.04 + 14; }); } if (ok) return Math.min(LAST, a + (short.matches ? .1 : 0)); } return LAST;      // held sideways, a little later: it lands as the question comes in
}, inbound = (p, z) => upright.matches ? [0, (1 - run(z / RISE)) * (Math.max(innerHeight, FULL) - p._top + 10)] : [(1 - run((z - p._lag) / (1 - LAST))) * (innerWidth - p._x + 20), 0];
/* when every part would be whole on the screen */
const whole_ = () => upright.matches ? RISE : Math.max(...Object.keys(SHAPE).map(id => { const { l, r } = fit(id), W = innerWidth; return lag(id) + (1 - LAST) * inverse(clamp(1 - (W - r - 6) / (W - l + 20))); }));
/* reduced motion: nothing draws back, runs or slides. The edge uncovers the finished drawing, then one finished picture takes the place of the other, words and all, halfway between two stops */
const plainly = z => calm.matches ? +(z >= .5) : z;
function pose() {
  if (!belt || !scenes[2]) return; const y = scrollY, f = frame, z1 = calm.matches ? 1 : clamp((y - f.from) / (f.to - f.from)), z2 = plainly(clamp((y - f.back) / (f.end - f.back))), z3 = plainly(clamp((y - f.roll) / (f.gone - f.roll))); counted = z2; rolled = z3; const near = y > f.start - 4 && y < f.leave + FULL, side = near ? 0 : y < f.leave ? -1 : 1; if (near || side !== f.side || !belt.fresh) belt.draw(z1, z2, desk ? desk.out : START, z3); f.side = side;      // out of sight it waits as it will be found, first or last picture: one may come back to it faster than it is drawn
  put(price, '--ride', hand.matches && z2 > 0 ? Math.max(0, belt.low).toFixed(1) + 'px' : '0px');      // on a phone the price comes up under the last row of pairs, as if they were one sheet
  /* the words of the drawing. Wide, they come once the camera has stopped. Where the machine stands on the paper from the start, they come as the edge has gone by, title first. All of them leave with the drawing */
  const c = scenes[2], out = 1 - ease(z2 / LEFT); for (const m of f.words) flag(m.e, z2 < LEFT && (f.stands || calm.matches ? z1 >= m.z && edge(c, y) + c.S * (1 - m.l) < m.t - 8 : z1 > .9)); put(plan, 'opacity', out < 1 ? out.toFixed(3) : '1');
  const g = glide ? plainly(clamp((y - glide[0]) / (glide[1] - glide[0]))) : 0, s = g * g * (3 - 2 * g); slid = glide ? g : 1; for (const p of $$('.part')) { const v = z3 <= 0 ? 'hidden' : '', [tx, ty] = inbound(p, z3), q = tx > .05 || ty > .05 ? `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)` : s > 0 ? `translate3d(${(p._b[0] * s).toFixed(2)}px,${(p._b[1] * s).toFixed(2)}px,0) scale(${mix(1, p._b[2], s).toFixed(4)})` : ''; if (p.style.visibility !== v) p.style.visibility = v; if (p.style.transform !== q) p.style.transform = q; if (glide && p._b[3] !== p._b[4]) put(p, '--turn', mix(p._b[3], p._b[4], s).toFixed(2) + 'deg'); }
}

/* links stop where a scene is complete, whatever is pinned or on its way at that moment */
const seat = id => { const e = $(id), c = scenes.find(c => c.e.contains(e)), o = q => $(q).offsetTop; return id === '#top' ? 0 : id === '#desk' ? c.seat + Math.min(phone.matches ? o('#desk') - head.offsetHeight : 0, $('.desk .pinned').offsetHeight - FULL) : id === '#price' ? c.seat + press() : c ? c.seat : at(e); };
/* a scene or so away, the page scrolls there. Farther, it does not run through everything on the way: the edge of the filter crosses the screen once, in the direction one travels, and the place one goes to stands on its other side (site.css, sweep) */
const leap = top => {
  const put = () => { root.classList.add('is-swift'); scrollTo({ top, behavior: 'instant' }); tone(); }, done = () => requestAnimationFrame(() => root.classList.remove('is-swift')); if (calm.matches || !document.startViewTransition) { put(); return done(); }
  root.dataset.way = top > scrollY ? 'down' : 'up';
  const t = document.startViewTransition(put); t.ready.catch(() => 0); t.finished.catch(() => 0).then(done); for (const k of ['wheel', 'touchstart', 'keydown']) addEventListener(k, () => t.skipTransition(), { once: true, passive: true });
};
const ask = () => { const c = scenes.find(c => c.flat); if (c && scrollY > frame.roll && scrollY < c.seat - 2) go('#part'); };      // a part chosen while the picture is still on its way: the page goes on to where that picture is complete
const go = (id, how) => { const top = clamp(seat(id), 0, root.scrollHeight - innerHeight); if (!how && Math.abs(top - scrollY) > FULL * 1.2) return leap(top); scrollTo({ top, behavior: how || (calm.matches ? 'instant' : 'smooth') }); };
addEventListener('keydown', e => {
  const up = e.key === 'Home' || e.metaKey && e.key === 'ArrowUp', down = e.key === 'End' || e.metaKey && e.key === 'ArrowDown', top = up ? 0 : root.scrollHeight - innerHeight; if (!up && !down || e.defaultPrevented || e.shiftKey || e.altKey || !scenes.length || e.target.closest('input:not([type="radio"]), textarea, [role="slider"], [role="tab"]') || Math.abs(top - scrollY) <= FULL * 1.2) return; e.preventDefault(); leap(top);
});
let led = false;      // the page is already on its way to what takes the focus
/* Back and Forward. Every link adds a step to the history and leaves in the last one where the page was and what had the focus: Back returns there, with the form as it was. An address with a # opens where its scene is complete, not at the top of its section:
   until the visitor moves, the page goes back to that place each time something is measured again */
history.scrollRestoration = 'manual'; addEventListener('pagehide', () => { if (location.hash.length < 2) history.scrollRestoration = 'auto'; }); addEventListener('pageshow', () => { history.scrollRestoration = 'manual'; });
const leaf = () => { const id = location.hash.slice(1); return id && document.getElementById(id)?.closest('main') ? '#' + id : null; }, places = new Map(), doors = 'a[href^="#"]', keep = () => { const e = document.activeElement; return { y: Math.round(scrollY), at: e && e !== document.body ? [...$$(`${doors}, input, button, [tabindex="0"]`)].filter(q => !q.closest('.head--copy')).indexOf(e) : -1 }; };
let step = history.state?.step ?? 0; const trail = id => { if (id === location.hash) return; const had = keep(); places.set(step, had); history.replaceState({ step, ...had }, ''); step++; for (const k of places.keys()) if (k >= step) places.delete(k); history.pushState({ step }, '', id); };
addEventListener('popstate', e => {
  if (e.state?.step === undefined) return aim_(leaf());      // typed in the address bar
  places.set(step, keep()); step = e.state.step; const p = places.get(step) || (e.state.y === undefined ? null : e.state); aimed = null; if (!p) { const id = leaf(); return id ? go(id) : leap(0); }
  if (Math.abs(p.y - scrollY) > FULL * 1.2) leap(p.y); else scrollTo({ top: p.y, behavior: calm.matches ? 'instant' : 'smooth' }); const t = $$(`${doors}, input, button, [tabindex="0"]`).filter(q => !q.closest('.head--copy'))[p.at]; if (t) { led = true; t.focus({ preventScroll: true }); led = false; }
});
let aimed = null; const aim_ = id => { aimed = id; if (!id || !scenes.length) return; root.classList.add('is-swift'); const put_ = () => aimed && go(aimed, 'instant'); put_(); requestAnimationFrame(() => { put_(); requestAnimationFrame(() => { put_(); root.classList.remove('is-swift'); }); }); };
for (const k of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(k, () => { aimed = null; }, { passive: true, capture: true });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || a.matches('.skip')) return; e.preventDefault(); const id = a.getAttribute('href'), t = id === '#part' ? $('input[name="part"]:checked') : $(id); trail(id); go(id);      // « Send us a part » goes to the question, whose list takes the keyboard. The form comes after it
  if (id !== '#part') t.tabIndex = -1; led = true; t.focus({ preventScroll: true }); led = false; });
new ResizeObserver(() => { measure(); if (aimed) aim_(aimed); }).observe(document.body); addEventListener('resize', measure); let inked = 0; addEventListener('beforeprint', () => { inked = scrollY; }); addEventListener('afterprint', () => { measure(); if (Math.abs(scrollY - inked) > 1) scrollTo({ top: inked, behavior: 'instant' }); }); addEventListener('scroll', tone, { passive: true });

/* --- the photographs --- */
let lab = null, room = null, raf = 0, last = 0; const jobs = [];                      // jobs: things that move; each returns true while it needs another frame
const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
function tick(t) { const ms = last ? t - last : 16; last = t; raf = 0; let more = false; for (const j of jobs) more = j(Math.min(ms, 100) / 1000) || more; if (room) more = room.step(ms) || more; if (more && !raf) raf = requestAnimationFrame(tick); }
let chosen = 'bottle', early = false;                                                   // early: once the first photograph is finished, the station is exposed ahead of the visitor
const print = (name, o) => room.add($(`canvas[data-print="${name}"]`), o);
function photographs() {
  room.wake = wake; print('hero', { ondone: () => { early = true; wake(); }, piece: 'spectacles', view: V.hero, look: V.opening, spp: 288, first: 48, once: true });
}
/* the parts: two pictures of the same photograph, in plain light and under the filter. The new part comes in under the same slanted edge as every scene of the page, and the old one leaves above it.
   The edge travels over the two outlines and no farther. A part chosen on the way starts an edge of its own behind the first: nothing jumps, and each part shows between its edge and the next */
const files = id => [['clear', `img/${id}-clear`], ['lit', `img/${id}`]], warm = new Set(), preload = id => { if (warm.has(id)) return; warm.add(id); for (const [, f] of files(id)) new Image().src = `${f}.webp`; };
let layers = null, passing = 0, before = 0; const SWEEP = 420;
const reach = id => { const { x, y, w, h, t } = fit(id), to = turned(w, h, t), v = SHAPE[id].hull, S = scenes[0]?.S || 0; return Array.from({ length: v.length / 2 }, (_, i) => to(v[2 * i], v[2 * i + 1])).map(([a, b]) => y + b - S * (1 - (x + a) / innerWidth)); };      // where the right end of the edge stands as it touches each point of an outline
async function choose(id) {
  if (id === chosen) return; chosen = id; preload(id); $('#p-' + id).checked = true; if (asked !== 'note' && !send.hasAttribute('aria-busy')) tell('note');
  layers ??= [{ id: $$('.part')[0]._id, t: 1, els: $$('.part') }];
  const l = { id, t: 0, els: files(id).map(([k, f]) => { const old = $$(`.part[data-still="${k}"]`), p = old[0].cloneNode(true), img = $('img', p); p.style.clipPath = 'inset(0 0 100% 0)'; settle(p, id); img.loading = 'eager'; img.src = `${f}.webp`; old[old.length - 1].after(p); return p; }) }; pose();
  await Promise.all(l.els.map(p => $('img', p).decode().catch(() => 0))); if (chosen !== id) return l.els.forEach(p => p.remove());
  layers.push(l); if (calm.matches) l.t = 1; if (!passing) { before = 0; passing = requestAnimationFrame(sweep); }
}
function sweep(now) {
  const dt = before ? Math.min(34, now - before) : 0, all = layers.flatMap(l => reach(l.id)), foot = Math.max(...all) + 1, top = Math.min(...all) - 1, S = scenes[0]?.S || 0, W = innerWidth; before = now; let past = -1e9;
  for (const l of layers) { l.t = Math.min(1, l.t + dt / SWEEP); l.R = l.t < 1 ? Math.max(past, mix(foot, top, .4 * l.t + .6 * l.t * l.t * (3 - 2 * l.t))) : -1e5; past = l.R; }
  while (layers.length > 1 && layers[1].t >= 1) layers.shift().els.forEach(p => p.remove());
  layers.forEach((l, i) => { const { x, y, w } = fit(l.id), d = Math.round(w * .25), at = (R, x) => (R + S * (1 - x / W) - y).toFixed(1) + 'px', a = l.R, b = layers[i + 1]?.R, cut = a < -9e4 && b === undefined ? '' : `polygon(-${d}px ${at(a, x - d)}, calc(100% + ${d}px) ${at(a, x + w + d)}, calc(100% + ${d}px) ${b === undefined ? `calc(100% + ${d}px)` : at(b, x + w + d)}, -${d}px ${b === undefined ? `calc(100% + ${d}px)` : at(b, x - d)})`; for (const p of l.els) p.style.clipPath = cut; });
  const l = layers[layers.length - 1]; if (!l.said && l.id === chosen && l.t >= .55) { l.said = true; name(); }      // the words change as the edge goes by
  passing = layers.length > 1 || l.t < 1 ? requestAnimationFrame(sweep) : 0;
}
let posted = null; function name(id = chosen) { const [n, c] = SAY.parts[id]; text($('#t7'), fill(SAY.send, { part: n })); text($('#to-form').firstElementChild, fill(SAY.toForm, { part: n })); text($('#sent-title'), SAY.done.title); text($('#sent-text'), fill(SAY.done.text, { part: SAY.parts[posted || id][0] })); text($('#sent-again').firstElementChild, SAY.done.again); text($('#find'), c); if (still && id === chosen) point(); }
$$('input[name="part"]').forEach(i => { i.addEventListener('change', () => { choose(i.value); ask(); }); i.parentNode.addEventListener('pointerenter', () => preload(i.value)); });

new IntersectionObserver((e, o) => { if (e.some(e => e.isIntersecting)) { o.disconnect(); Object.keys(EN.parts).forEach((id, i) => setTimeout(preload, 300 + 250 * i, id)); } }).observe($('.yours .pinned'));

/* --- the control station ------------------------------------------------------------------------------------------------------
   One camera looks at one part. Each tab gives it somewhere to look: the belt, a fault close up, the same fault in yellow light.
   Everything it shows (framing, stress, lamp) is a list of numbers that glides from where it is to where it is asked to be.
   And one state for the four tabs: `line` (the limit, the added cooling, what each pair reads), T (where the belt is), on (it runs), sel (the pair opened in Pulled and in the report). */
function station(line, piece) {
  const desk = $('.desk'), body = $('.desk__body'), scope = $('.scope'), cv = $('#scope'), row = $('#row'), x = cv.getContext('2d', { alpha: false }), strip = $('#strip'), sx = strip.getContext('2d', { alpha: false }), limit = $('#limit'), track = $('#track'), mark = $('#mark'), run = $('#run'), night = '#060606', BLACK = [-.0012, -.0012, -.0012];
  let W = 0, H = 0, D = 1, G = {}, tab = 'live', T = START, on = false, touched = false, ended = false, look = null, idle = 0, under = -1, held = false, glow = 0, seen = false, near = false, shut = false, cur = START, sel = START, plate = null, dirty = true, thin = true, clean = 0, seq = 0;
  const outline = new Path2D($('#frame').getAttribute('d')), keys = ['x', 'y', 'k', 'cx', 'cy', 'a', 'b', 'c', 'd', 'sod'], sprites = new Map(), small = new Map(); let now = null, from = null, goal = null, p = 1, view = 'live'; const clear = m => { for (const s of m.values()) lab.free(s); m.clear(); };
  const lay = () => {
    const w = scope.clientWidth, h = scope.clientHeight; if (!w || !h) return; $('#pulled').classList.remove('is-empty'); W = w; H = h; scope.style.setProperty('--shape', w / h); D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D); const tiny = phone.matches, top = strip.offsetHeight, open = H - top, rest = tiny ? H : H - $('#pulled .told').offsetHeight, noted = tiny ? H : H - $('#report .told').offsetHeight;
    G = { tiny, belt: { cx: W / 2, cy: top + open / 2, k: Math.min(W * (tiny ? 1.1 : .9) / 146, open * .74 / 51) }, close: { cx: W / 2, cy: rest / 2, w: W, h: rest }, count: { cx: W / 2, cy: noted / 2, w: W, h: noted } };
    strip.width = Math.round(strip.clientWidth * D); strip.height = Math.round(top * D); G.slim = strip.clientWidth < 641; G.n = G.slim ? 3 : 5; G.pad = (G.slim ? 10 : 16) * D; G.x0 = Math.round(parseFloat(getComputedStyle($('.desk__head')).paddingLeft) * D) - G.pad; G.cw = (strip.width - 2 * G.x0) / G.n; G.label = Math.round((G.slim ? 30 : 38) * D); G.ch = strip.height - G.label - Math.round(D); row.hidden = !top || getComputedStyle(strip).visibility === 'hidden'; row.style.inset = `0 ${G.x0 / D}px auto`; while (row.children.length < G.n) { const e = document.createElement('span'); e.setAttribute('role', 'option'); e.id = 'r' + row.children.length; row.append(e); } while (row.children.length > G.n) row.lastChild.remove();
    settle(); clear(sprites); clear(small); if (plate) { lab.free(plate); plate = null; } aim(true); dirty = thin = true; gate(); options(); place(); if (tab === 'pulled') listing(); if (tab === 'causes') grouping(); if (desk) lie(); wake();
  };
  /* the edge of the frame is rounded, so thinner than the 4.6 mm the reading is given for: in yellow light the picture makes up for it, and a whole number of lines ends on a dark one */
  const yellow = n => Object.fromEntries(Object.entries(load(n)).map(([k, v]) => [k, v * 1.07])), load = n => { const l = line.part(n).load; return { a: l[0], b: l[1] || 0, c: l[2] || 0, d: l[3] || 0 }; }, of = n => KIND[line.part(n).kind || 'hot'];
  const target = () => {
    if (view === 'live' || view === 'causes') return { x: 0, y: 4, ...G.belt, ...load(look ?? cur), sod: 0 };
    const K = of(sel); if (view === 'pulled') return { x: K.x, y: K.y, k: Math.min(G.close.w / K.w, G.close.h / 36), cx: G.close.cx, cy: G.close.cy, ...load(sel), sod: 0 };
    if (G.tiny) { const h = Math.min(H, $('#report .told').offsetTop || H); G.count = { cx: W / 2, cy: h / 2, w: W, h }; } const k = Math.min(G.count.w / (G.tiny ? 19 : 26), G.count.h / 15); return { x: K.at[0] + .5 * K.walk[0], y: K.at[1] + (G.tiny && G.count.h < 200 ? -.14 : .1) * G.count.h / k, k, cx: G.count.cx, cy: G.count.cy, ...yellow(sel), sod: 1 };
  };
  const aim = snap => { view = tab === 'pulled' && !order().length ? 'live' : tab; if (!W) return; rings = tab === 'report' ? lines(sel) : []; goal = target(); if (!now || snap || calm.matches) { now = { ...goal }; p = 1; } else { from = { ...now }; p = 0; } clean = 0; dirty = true; marks(p >= 1); wake(); };
  const to = (e, q) => { e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; }, onScreen = (mx, my, c = now) => [c.cx + (mx - c.x) * c.k, c.cy + (my - c.y) * c.k];
  const marks = s => {
    if (!now) return;
    const n = view === 'live' ? look ?? cur : view === 'pulled' ? sel : 0, P = n && line.part(n), yes = s && P && P.kind && line.over(n) && (view !== 'live' || look !== null || T % 1 < READ - 1e-9); if (yes) to(mark, onScreen(KIND[P.kind].at[0], KIND[P.kind].at[1])); mark.classList.toggle('is-on', !!yes);
    const r = s && tab === 'report' && rings.length > 0, c = $('#count'), lead = $('#leads'); if (r) {      // the figures stand in the black above the part, each with a line down to the dark line it counts
      const w = G.tiny ? 34 : 46, P = rings.map(q => onScreen(...q)), xs = P.map((p, i) => clamp(P[P.length - 1][0] - (P.length - 1 - i) * w + w * .4, 24, W - 24)), rim = X => { let v = 0; while (v < H && !x.isPointInPath(outline, now.x + (X - now.cx) / now.k, now.y + (v - now.cy) / now.k)) v += 3; return v; }, y = Math.max(20, Math.min(...xs.map(rim)) - (G.tiny ? 22 : 30));
      c.innerHTML = P.map((p, i) => `<li style="left:${xs[i] / W * 100}%;top:${y / H * 100}%">${i + 1}</li>`).join(''); lead.setAttribute('viewBox', `0 0 ${W} ${H}`); lead.innerHTML = P.map((p, i) => `<path d="M${xs[i]} ${y + 14}L${p[0]} ${p[1]}"/><circle cx="${p[0]}" cy="${p[1]}" r="2.5"/>`).join('');
    } c.classList.toggle('is-on', r); lead.classList.toggle('is-on', r);
  };
  /* in yellow light, one dark line for each whole order: where they cross the walk from the spot to unstressed plastic. When the stress is a whole number of lines, the spot itself is the last */
  const count = n => { const m = line.part(n).mpa, k = Math.floor(m / 1.5 + 1e-6); return { k, rest: Math.round((m - 1.5 * k) * 10) / 10 }; };
  const lines = n => { const { k } = count(n), K = of(n), l = Object.values(yellow(n)), r = Array(k).fill(null); for (let d = 0; d < 14; d += .04) { const q = [K.at[0] + K.walk[0] * d, K.at[1] + K.walk[1] * d], N = lab.at(piece, ...q, l) * 560 / 589.3; for (let m = k; m; m--) if (!r[m - 1] && N < m) r[m - 1] = q; } return r.filter(Boolean); };
  let rings = [];

  /* one frame on its own small plate, exposed once and then slid along the belt */
  const sprite = n => { let s = sprites.get(n); if (!s) { const k = G.belt.k * D; s = lab.open(piece, { x: 0, y: 4, w: 152, load: line.part(n).load, room: .7 }, 152 * k, 60 * k); sprites.set(n, s); } if (s.n < 32) lab.add(s, 8); return s; };
  /* a pair on its way out is cut from its own photograph: it passes in front of whatever it meets, a label or another pair */
  const rim = new Path2D($('#frame').getAttribute('d').split('Z')[0] + 'Z'), cut = new Map(), loose = (id, n, s, k, low, look) => {
    let c = cut.get(id); if (c && c.n === n && c.s === s && c.done) return c.e; if (!c || c.e.width !== s.W || c.e.height !== s.H) { c = { e: document.createElement('canvas') }; c.e.width = s.W; c.e.height = s.H; cut.set(id, c); } c.n = n; c.s = s; c.done = s.n >= 32;
    const g = c.e.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, s.W, s.H); g.setTransform(k, 0, 0, k, s.W / 2, s.H / 2 - low * k); g.fill(rim); g.lineWidth = .9 / k; g.stroke(rim); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(lab.develop(s, look), 0, 0, s.W, s.H, 0, 0, s.W, s.H); return c.e;
  }, blow = (g, e, X, Y, far, u) => { const [d, a, tip] = fall(u); g.save(); g.translate(X, Y + d * far); g.rotate(a); g.scale(1, tip); g.drawImage(e, -e.width / 2, -e.height / 2); g.restore(); };
  function belt(alpha = 1, skip) {      // a pair one has asked to see again stands there alone
    const [k, e, u] = look === null ? beltAt(T) : [look, 0, 0], step = STEP * G.belt.k, h = 60 * G.belt.k, w = 152 * G.belt.k; let more = false;
    for (let n = look ?? k - 1; n <= (look ?? k + 2); n++) {
      if (n === skip || n < 1) continue; const bad = n <= k && line.over(n); if (bad && (n < k || u >= 1)) continue; const X = G.belt.cx + (n - k - e) * step, Y = G.belt.cy; if (X + w / 2 < 0 || X - w / 2 > W) continue;
      const s = sprite(n), look = { lift: BLACK, fall: [(G.belt.cx - X + w / 2) * D, w * .42 * D, step * .92 * D] }; if (s.n < 32) more = true; if (bad) { const c = loose('view', n, s, G.belt.k * D, 4, look); if (u > 0) { blow(x, c, X * D, Y * D, (H - Y + CLEAR * G.belt.k) * D, u); continue; } }
      const pic = lab.develop(s, look); x.globalAlpha = alpha; x.globalCompositeOperation = 'lighter';
      x.drawImage(pic, 2, 2, s.W - 4, s.H - 4, (e ? (X - w / 2) * D : Math.round((X - w / 2) * D)) + 2, Math.round((Y - h / 2) * D) + 2, s.W - 4, s.H - 4);      // two pixels in: at a fraction of a pixel the edge would pick up what lies next to it on the shared sheet
    }
    for (const [n, s] of sprites) if (Math.abs(n - Math.floor(T)) > 3 && n !== look) { lab.free(s); sprites.delete(n); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return more;
  }
  function draw() {
    const paint = () => { x.fillStyle = night; x.fillRect(0, 0, cv.width, cv.height); };
    if (view === 'live' && p >= 1) { paint(); return belt(); }
    const c = now, q = p < 1 ? Math.min(1, Math.sqrt(7e5 / (cv.width * cv.height))) : 1, w = Math.round(cv.width * q), h = Math.round(cv.height * q);      // while the camera travels, a large plate is exposed a little smaller
    plate = lab.open(piece, { x: c.x - (c.cx - W / 2) / c.k, y: c.y - (c.cy - H / 2) / c.k, w: W / c.k, load: [c.a, c.b, c.c, c.d], room: .7 * (1 - c.sod) }, w, h, plate); if (p >= 1) plate.n = clean; lab.add(plate, p < 1 ? 4 : clamp(Math.floor(6e6 / (w * h)), 2, 8)); if (p >= 1) clean = plate.n; paint(); if (p < 1) belt(clamp(1 - (view === 'live' ? 1 - p : p) * 4), cur);
    const s = c.sod; x.globalCompositeOperation = 'lighter'; x.drawImage(lab.develop(plate, { lift: BLACK, tone: s, lamp: [1, mix(1, SODIUM[1] * 1.12, s), mix(1, .02, s)] }), 0, 0, w, h, 0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-over'; return p < 1 || clean < 48;
  }
  let white = 1, whiter = 1; const plates = (a, b) => { bar.classList.toggle('is-out', !a); if (whiter !== +b) { whiter = +b; wake(); } };      // a white plate goes dark while the edge of a light sheet is next to it
  /* the strip: the last frames read, newest on the right, each with its figure */
  function ribbon() {
    if (!strip.width) return false;      // a phone on its side has no room for the strip
    const [k, e, u] = beltAt(T), n0 = G.n, pad = G.pad, y = G.ch + G.label / 2; let more = false; sx.fillStyle = night; sx.fillRect(0, 0, strip.width, strip.height); sx.textBaseline = 'middle';
    for (let n = k - n0; n <= k + 2; n++) {
      if (n < 1) continue; const X = G.x0 + (n0 - 1 + n - k - e) * G.cw, w = Math.ceil(G.cw), side = clamp(1 - Math.max(G.x0 - X, X - G.x0 - (n0 - 1) * G.cw) / (G.cw * .3)); if (X >= strip.width || X + w <= 0) continue; let s = small.get(n);
      if (!s) { s = lab.open(piece, { x: 0, y: 3.5, w: Math.max(146 * 1.16, 57 * G.cw / G.ch), load: line.part(n).load, room: .7 }, G.cw, G.ch); small.set(n, s); } if (s.n < 48) { lab.add(s, 8); more = true; }
      /* a pair over the limit leaves the row at the very moment it leaves the view: it falls behind its own label, and its empty place goes on with the others */
      const bad = line.over(n), off = !bad || n > k ? 0 : n < k ? 1 : u, plate = look !== null ? white * (n === look) : bad && n === k ? white * (1 - clamp(e / .4)) : 0, mm = G.cw / Math.max(146 * 1.16, 57 * G.cw / G.ch);
      if (!off) { sx.globalCompositeOperation = 'lighter'; sx.drawImage(lab.develop(s, { lift: BLACK }), 2, 0, s.W - 4, s.H - 1, X + 2, 0, s.W - 4, s.H - 1); sx.globalCompositeOperation = 'source-over'; }
      if (bad && n === k && s.n >= 32) { const c = loose('row', n, s, mm, 3.5, { lift: BLACK }); if (off > 0 && off < 1) { sx.save(); sx.beginPath(); sx.rect(0, 0, strip.width, G.ch); sx.clip(); blow(sx, c, X + G.cw / 2, G.ch * .5, G.ch * .5 + CLEAR * mm, off); sx.restore(); } }
      if (side <= 0) continue; if (glow > 0 && plate < 1 && !e && n - k + n0 - 1 === under) { sx.globalAlpha = glow; sx.fillStyle = held ? '#2c2c2b' : '#1b1b1b'; sx.fillRect(Math.round(X), G.ch, w, G.label); } if (plate > 0) { sx.globalAlpha = plate * side; sx.fillStyle = '#efefed'; sx.fillRect(Math.round(X), G.ch, w, G.label); } sx.globalAlpha = side; sx.fillStyle = plate > .5 ? '#0c0c0c' : '#a6a6a4';
      const size = (G.slim ? 15 : 16) * D, heavy = plate ? 500 : 400, told = n > upTo() ? '' : off >= GONE || off && way.still ? SAY.out : G.slim ? num(line.part(n).mpa) : fill(SAY.mpa, { v: num(line.part(n).mpa) }), font = q => { sx.font = `${heavy} ${q}${size}px "Isochromat Sans"`; }; font(''); if (sx.measureText(no(n)).width + sx.measureText(told).width > w - 2 * pad - 9 * D) font('condensed ');      // on a narrow phone the number and the word would touch
      sx.textAlign = 'left'; sx.fillText(no(n), X + pad, y); sx.textAlign = 'right'; sx.fillText(told, X + w - pad, y); sx.globalAlpha = 1;
    }
    for (const [n, s] of small) if (n < k - n0 || n > k + 3) { lab.free(s); small.delete(n); } return more;
  }

  /* reading: the figures, the counts and the pulled pairs all change at the moment the next pair takes the place of the last one under the camera */
  const gain = n => { const l = line.pulled(n - 1).pop(); return l ? fill(SAY.gain, { no: no(l) }) : fill(SAY.calm, { s: COOL + ADD }); };      // what the added time has changed, counted on the belt itself
  const settle = () => { for (const [q, l] of [['#verdict', [fill(SAY.over, { by: num(2.2) }), fill(SAY.below, { by: num(2.8) }), SAY.at, SAY.out]], ['#why', [...Object.values(SAY.why), SAY.normal, SAY.old, fill(SAY.calm, { s: COOL + ADD }), fill(SAY.gain, { no: '0417' })]]]) { const e = $(q), was = e.textContent; let h = 0; e.style.minHeight = ''; for (const t of l) { e.textContent = t; h = Math.max(h, e.offsetHeight); } e.textContent = was; e.style.minHeight = h + 'px'; } };
  let told_ = 0; const show = force => {
    const n = look ?? upTo(), k = Math.floor(T), out = n <= blown() && line.over(n), key = out ? -n : n; cur = Math.min(k, line.end); if (key === told_ && !force) return; told_ = key;
    const P = line.part(n), bad = line.over(n), by = Math.abs(P.mpa - line.limit); figures($('#no'), no(n)); text($('#mpa'), num(P.mpa)); text($('#verdict'), out ? SAY.out : bad ? fill(SAY.over, { by: num(by) }) : by < .05 ? SAY.at : fill(SAY.below, { by: num(by) }));
    text($('#why'), bad ? SAY.why[P.kind] : P.fresh ? gain(n) : line.fix !== null && n >= line.fix ? SAY.old : P.kind ? SAY.why[P.kind] : SAY.normal); figures($('#clock'), time(n)); cv.setAttribute('aria-label', fill(SAY.scene, { no: no(n), mpa: num(P.mpa), why: $('#why').textContent }));
  };
  const upTo = () => Math.min(Math.floor(T + .24), line.end), blown = () => { const [k, , u] = beltAt(T); return u < GONE ? k - 1 : k; }, sums = () => { const r = upTo(), q = line.pulled(blown()).length; text($('#passed'), many(SAY.passed, r - line.pulled(r).length));      // a pair over the limit counts as pulled at the moment it leaves the belt, in the same frame as the word says so
    text($('#blown'), many(SAY.pulled, q)); limit.setAttribute('aria-valuenow', line.limit); limit.setAttribute('aria-valuetext', fill(SAY.slider, { limit: num(line.limit), pulled: q, read: r })); };
  const gate = () => { const X = Math.round((line.limit - LOW) / (TOP - LOW) * track.clientWidth); limit.style.transform = `translateX(${X}px)`; $('.gate__over').style.left = X + 'px'; text($('b', limit), num(line.limit)); };
  const setLimit = v => { line.limit = Math.round(clamp(v, LOW, TOP) * 10) / 10; gate(); refresh(); thin = dirty = true; wake(); };
  const refresh = () => { show(true); sums(); record(); options(); if (tab === 'pulled') listing(); if (tab === 'causes') grouping(); marks(p >= 1); };      // whatever changes, every tab reads the same line again
  { let grab = null; track.addEventListener('pointerdown', e => { if (e.button) return; touched = true; if (!limit.contains(e.target)) setLimit(LOW + (e.clientX - track.getBoundingClientRect().left) / track.clientWidth * (TOP - LOW)); grab = { x: e.clientX, v: line.limit }; track.setPointerCapture(e.pointerId); limit.classList.add('is-held'); limit.focus({ preventScroll: true }); }); track.addEventListener('pointermove', e => { if (grab) setLimit(grab.v + (e.clientX - grab.x) / track.clientWidth * (TOP - LOW)); }); for (const n of ['pointerup', 'pointercancel']) track.addEventListener(n, () => { grab = null; limit.classList.remove('is-held'); }); }
  limit.addEventListener('keydown', e => { const d = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: .5, PageDown: -.5, Home: -9, End: 9 }[e.key]; if (d) { e.preventDefault(); touched = true; setLimit(line.limit + d); } });

  /* the press */
  let cool = COOL; const cures = $$('[data-cure]'), says = () => { const f = line.fix; cures.forEach(b => { f === null ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true'); text(b.firstElementChild, f === null ? SAY.add : fill(SAY.added, { time: time(f) })); }); };
  const cure = n => { if (line.fix !== null) return; line.cure(n); for (const m of [sprites, small]) for (const [k, s] of m) if (k >= n + LAG) { lab.free(s); m.delete(k); } says(); record(); wake(); };
  cures.forEach(b => b.addEventListener('click', () => { if (line.fix !== null) return; touched = true; cure(upTo()); ended = false; if (!on) play(true); }));      // time added brings new parts: the belt starts again
  const label = () => { text(run.firstElementChild, ended ? SAY.again : on ? SAY.pause : SAY.run); ended ? run.setAttribute('aria-label', fill(SAY.againName, { no: no(START) })) : run.removeAttribute('aria-label'); }, play = v => { on = v; if (v && look !== null) peek(null); const k = Math.floor(T); if (v && T < k + READ) { T = k + READ; show(); sums(); options(); marks(p >= 1); } label(); wake(); };      // the belt leaves on the frame after the click, or the jet blows
  /* the last pairs of the belt can be seen again, like the sheet of the pulled ones: the photograph turns into theirs, in the same frame, and the reading is theirs. The counts are still those of the line */
  const nth = i => Math.floor(T) - G.n + 1 + i, options = () => { [...row.children].forEach((e, i) => { const n = nth(i), P = n > 0 && line.part(n); e.style.visibility = P ? '' : 'hidden'; if (P) { e.setAttribute('aria-label', `${no(n)}, ${n <= blown() && line.over(n) ? SAY.out : fill(SAY.mpa, { v: num(P.mpa) })}`); e.setAttribute('aria-selected', n === (look ?? cur)); } }); row.setAttribute('aria-activedescendant', 'r' + clamp((look ?? cur) - nth(0), 0, G.n - 1)); };
  const peek = n => { if (n === cur) n = null; if (n === look) return; if (p >= 1 && now) now = { ...now, ...load(look ?? cur) }; look = n; show(true); options(); aim(); thin = true; };
  const ask_ = n => { touched = true; clearTimeout(idle); if (n < 1) return; if (on) play(false); peek(n); };
  row.addEventListener('click', e => { const i = [...row.children].indexOf(e.target.closest('span')); if (i >= 0) ask_(nth(i)); });
  const cell = e => [...row.children].indexOf(e.target.closest('span')), point_ = (i, down = false) => { if (i >= 0) under = i; if (i < 0 !== !hot_ || down !== held) { hot_ = i >= 0; held = down; } thin = true; wake(); }; let hot_ = false;
  row.addEventListener('pointermove', e => { const i = cell(e); if (e.pointerType === 'mouse' && (i !== under || !hot_)) point_(i, held); }); row.addEventListener('pointerleave', () => point_(-1)); row.addEventListener('pointerdown', e => point_(cell(e), true)); for (const n of ['pointerup', 'pointercancel']) row.addEventListener(n, e => point_(e.pointerType === 'mouse' ? cell(e) : -1));
  row.addEventListener('keydown', e => { const i = (look ?? cur) - nth(0), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: G.n - 1 }[e.key]; if (j === undefined) return; e.preventDefault(); ask_(nth(clamp(j, 0, G.n - 1))); });
  const rewind = go => {      // the incident again: pair 0417 is back in its place, over the limit, and the reading is on the first tab
    ended = false; T = START; sel = START; look = null; if (line.fix !== null) { line.uncure(); clear(sprites); clear(small); } if (go && !line.over(START)) { line.limit = 4; gate(); } says(); on = go; label(); refresh(); dirty = thin = true; tab === 'live' ? aim(true) : open('live'); wake();
  };
  run.addEventListener('click', () => { touched = true; clearTimeout(idle); ended ? rewind(true) : play(!on); });

  /* the pulled frames, on a contact sheet of their own; each is photographed when it comes into view */
  const proofs = $('#proofs'), order = () => line.pulled(blown()).reverse(); let tray = [], shot_ = START;
  const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { tray.push(e.target); eye.unobserve(e.target); wake(); } }), { root: proofs, rootMargin: '160px 0px' });
  const develop = () => { if (!tray.length) return false; if (!room.free()) return true; const c = tray.shift(); if (c.isConnected) { const P = line.part(+c.dataset.n), K = of(P.n); c.width = Math.round(c.clientWidth * D); c.height = Math.round(c.clientHeight * D); const s = lab.open(piece, { x: K.x, y: K.y, w: Math.max(K.w * .8, 33 * c.width / c.height), load: P.load, room: .7 }, c.width, c.height); lab.add(s, 16); lab.add(s, 16); lab.print(s, { lift: V.NIGHT }, c); lab.free(s); room.mark(); } return tray.length > 0; };
  const card = n => { const v = num(line.part(n).mpa), e = document.createElement('div'); e.className = 'proof'; e.id = 'p' + n; e.dataset.n = n; e.setAttribute('role', 'option'); e.setAttribute('aria-label', `${no(n)}, ${time(n)}, ${fill(SAY.mpa, { v })}, ${SAY.kinds[line.part(n).kind || 'hot'][0]}`); e.innerHTML = `<canvas data-n="${n}"></canvas><p><span>${cells(no(n))}</span><span>${v}</span></p>`; return e; };
  const listing = () => {      // cards already there stay; the newest takes whatever the last row leaves free, so that the sheet has no hole
    const l = order(), had = new Map($$('.proof', proofs).map(e => [+e.dataset.n, e])); if (!l.includes(sel) && l.length) sel = l[0]; if (l.length ? view === 'live' || sel !== shot_ : view !== 'live') { shot_ = sel; aim(); } for (const [n, e] of had) if (!l.includes(n) || e._v !== line.part(n).mpa + SAY.code) { e.remove(); had.delete(n); }
    l.forEach((n, i) => { let e = had.get(n); if (!e) { e = card(n); e._v = line.part(n).mpa + SAY.code; } if (proofs.children[i] !== e) proofs.insertBefore(e, proofs.children[i] || null); e.setAttribute('aria-selected', n === sel); });
    proofs.dataset.rest = hand.matches ? 0 : phone.matches ? l.length % 2 : l.length % 3; proofs.toggleAttribute('data-odd', l.length % 2 > 0); for (const c of $$('canvas', proofs)) { const z = c.clientWidth + 'x' + c.clientHeight; if (c._z !== z) { c._z = z; eye.observe(c); } }
    l.length ? proofs.setAttribute('aria-activedescendant', 'p' + sel) : proofs.removeAttribute('aria-activedescendant'); told(l.length);
  };
  const told = ok => { const P = line.part(sel); $('#pulled').classList.toggle('is-empty', !ok); text($('#lower'), SAY.lower); if (!ok) { text($('#told-no'), SAY.none); text($('#told-why'), ''); return; } text($('#told-no'), `${fill(SAY.frame, { no: no(sel) })}, ${fill(SAY.mpa, { v: num(P.mpa) })}`); text($('#told-why'), P.kind ? `${SAY.why[P.kind]} ${SAY.kinds[P.kind][1]}` : SAY.normal); };
  $('#lower').addEventListener('click', () => { touched = true; open('live'); const land = n => getComputedStyle(limit).visibility === 'visible' ? limit.focus({ preventScroll: true }) : n && requestAnimationFrame(() => land(n - 1)); land(40); if (!limit.checkVisibility() || limit.getBoundingClientRect().bottom > innerHeight - 8) limit.scrollIntoView({ block: 'nearest' }); });      // no pair over the limit: the belt goes on passing, and one word leads to the limit, which takes the focus as soon as its panel has come
  const pick = n => { if (n === sel) return; shot_ = n; $('#p' + sel)?.setAttribute('aria-selected', 'false'); sel = n; cause = line.part(n).kind || cause; record(); const r = $('#p' + n); r.setAttribute('aria-selected', 'true'); if (r.offsetTop < proofs.scrollTop) proofs.scrollTop = r.offsetTop; else if (r.offsetTop + r.offsetHeight > proofs.scrollTop + proofs.clientHeight) proofs.scrollTop = r.offsetTop + r.offsetHeight - proofs.clientHeight; if (r.offsetLeft < proofs.scrollLeft) proofs.scrollLeft = r.offsetLeft; else if (r.offsetLeft + r.offsetWidth > proofs.scrollLeft + proofs.clientWidth) proofs.scrollLeft = r.offsetLeft + r.offsetWidth - proofs.clientWidth; proofs.setAttribute('aria-activedescendant', 'p' + n); told(true); aim(); };
  proofs.addEventListener('click', e => { const r = e.target.closest('.proof'); if (r) pick(+r.dataset.n); }); proofs.addEventListener('keydown', e => { const l = order(), i = l.indexOf(sel), one = hand.matches && phone.matches, t = phone.matches, d = { ArrowRight: t && !one ? 2 : 1, ArrowLeft: t && !one ? -2 : -1, ArrowDown: t ? 1 : 3, ArrowUp: t ? -1 : -3, Home: -1e4, End: 1e4 }[e.key]; if (!d || !l.length) return; e.preventDefault(); pick(l[clamp(i + d, 0, l.length - 1)]); });

  /* the causes: four photographs, one of them chosen, and only its sentence. LOOK: where each is taken, how much of the pair it shows, how high the fault stands in it. An early opening shows its lines all round a lens, an ejector its rings and nothing else.
      The pair opened in Pulled chooses its own */
  const kinds = $('#kinds'), FIRST = { early: 304, pin: 417, bend: 259, hot: 351 }, LOOK = { early: [-29, 1.18, .42], pin: [-9, .68, .3], bend: [0, 1], hot: [-50, 1] }, stills = []; let cause = 'pin';
  kinds.innerHTML = Object.keys(FIRST).map(k => `<button type="button" role="radio" class="cause" data-k="${k}"><canvas aria-hidden="true"></canvas><p><span class="cause__name"></span><span class="n"></span></p></button>`).join('');
  const worst = k => line.pulled(blown()).filter(n => line.part(n).kind === k).sort((a, b) => line.part(b).mpa - line.part(a).mpa);
  const grouping = () => { for (const b of $$('.cause', kinds)) { const k = b.dataset.k, l = worst(k), is = k === cause, c = $('canvas', b), z = c.clientWidth + 'x' + c.clientHeight; text($('.cause__name', b), SAY.kinds[k][0]); text($('.n', b), String(l.length)); b.setAttribute('aria-label', `${SAY.kinds[k][0]}, ${many(SAY.frames, l.length)}`); b.setAttribute('aria-checked', is && line.pulled(blown()).length > 0); b.tabIndex = is ? 0 : -1; if (is) { text($('#remedy'), l.length ? SAY.why[k] : line.pulled(blown()).length ? SAY.nobody : SAY.none); text($('#see'), fill(SAY.see, { no: no(l[0] || FIRST[k]) })); $('#see').style.visibility = l.length ? '' : 'hidden'; } if (c._z !== z && c.clientWidth) { c._z = z; stills.push(c); } } wake(); };
  const blame = (k, focus) => { touched = true; cause = k; grouping(); if (focus) $(`[data-k="${k}"]`, kinds).focus(); };
  kinds.addEventListener('click', e => { const b = e.target.closest('.cause'); if (b) blame(b.dataset.k); }); kinds.addEventListener('keydown', e => { const l = Object.keys(FIRST), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); blame(l[(l.indexOf(cause) + d + 4) % 4], true); } });
  $('#see').addEventListener('click', () => { const l = worst(cause); if (!l.length) return; sel = l[0]; record(); $('#tab-pulled').focus({ preventScroll: true }); open('pulled'); });
  const still = () => { if (!stills.length) return false; if (!room.free()) return true; const c = stills.shift(), k = c.parentNode.dataset.k, r = c.clientHeight / c.clientWidth, [X, z, up] = LOOK[k], w = (r > 1 ? 52 / r : clamp(52 / r, 46, 58)) * z, Y = up ? (k === 'early' ? 3.5 : SPOT[1] + (.5 - up) * w * r) : Math.min(2, w * r / 2 - 26); c.width = Math.round(c.clientWidth * D); c.height = Math.round(c.clientHeight * D); const s = lab.open(piece, { x: X, y: Y, w, load: line.part(FIRST[k]).load, room: .7 }, c.width, c.height); for (let i = 0; i < 4; i++) lab.add(s, 8); lab.print(s, { lift: V.NIGHT }, c); lab.free(s); room.mark(); return stills.length > 0; };

  /* the report follows the pair chosen, the limit and the added time */
  const record = () => {
    const P = line.part(sel), bad = line.over(sel), mpa = num(P.mpa), { k, rest } = count(sel), o = { no: no(sel), time: time(sel), mpa, limit: num(line.limit), where: SAY.where[P.kind || 'none'], result: bad ? SAY.isPulled : SAY.isPassed, cause: P.kind ? SAY.why[P.kind].replace(/\.$/, '') : SAY.noCause, cure: !bad ? SAY.noCure : line.fix === null ? SAY.more : fill(SAY.added2, { no: no(line.fix + LAG) }) };
    $('#record').innerHTML = SAY.record.map(([k, v]) => `<div><dt>${k}</dt><dd>${fill(v, o)}</dd></div>`).join(''); text($('#lines'), k ? fill(rest ? SAY.part : SAY.whole, { times: SAY.times[k], rest: num(rest), mpa }) : SAY.short); text($('#sodium'), rest || !k ? SAY.sodium : `${SAY.sodium} ${fill(SAY.last, { n: k })}`);
  }; $('#print').addEventListener('click', () => window.print());

  /* tabs */
  const tabs = $$('[role="tab"]', desk), bar = $('.tabs__on'), place = () => { const t = $(`#tab-${tab}`), o = bar.parentNode.getBoundingClientRect(), r = t.getBoundingClientRect(); bar.style.setProperty('--x', r.left - o.left + 'px'); bar.style.setProperty('--k', Math.min(r.width, o.right - r.left) / 100); };
  function open(id) {
    if (id === tab) return; if (view === 'live' && p >= 1 && now) { const [k, e] = beltAt(T); now = { ...now, ...load(look ?? cur), cx: G.belt.cx + (look === null ? cur - k - e : 0) * STEP * G.belt.k }; }      // the camera leaves from where the belt has brought the pair
    clearTimeout(idle); look = null; { const k = Math.floor(T), f = T - k; if (T < line.end && (id === 'live' ? f >= READ - 1e-9 : line.over(k))) { T = on && id !== 'live' ? Math.max(T, k + READ + (1 - READ) / 2) : k + 1; if (T >= line.end) { ended = true; on = false; label(); } } if (id === 'pulled' && sel < k && line.over(k)) sel = k; refresh(); }      // a pair over the limit does not wait for the other tabs to be read: it is already among the pulled ones
    tab = id; desk.dataset.tab = id; tabs.forEach(t => { const s = t.id === 'tab-' + id; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !s; }); record(); if (id === 'pulled') listing(); if (id === 'causes') grouping(); if (id === 'live') thin = true; place(); aim();
  }
  tabs.forEach((t, i) => { t.addEventListener('click', () => { touched = true; open(t.id.slice(4)); }); t.addEventListener('keydown', e => { const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 3 }[e.key]; if (j === undefined) return; e.preventDefault(); touched = true; const n = tabs[(j + 4) % 4]; n.focus(); open(n.id.slice(4)); }); });

  /* time */
  jobs.push(dt => {
    if (!W || !seen && !(early && (dirty || thin))) return false; let more = false, moved = false;
    const f0 = T % 1, k0 = Math.floor(T), off = f0 >= READ - 1e-9; if (T < line.end && (on && !shut || off || shut && (f0 > 0 || T > START && line.over(k0 - 1))) && (view !== 'live' || look !== null || p >= 1)) {      // the belt runs whichever tab is open; paused on its way, it finishes its step first
      const k = k0, r = upTo(), b = blown(), pace = shut ? scrollY > frame.from ? 14 : 6 : off ? (1 - READ) * BEAT / SLIDE : READ * BEAT / 1.5; if (shut && !f0) T = k + READ; else if (shut && !off) T = k; else T += dt / BEAT * pace; const j = Math.floor(T); if ((shut || !on) && j > k) T = j; if (calm.matches && T - k >= READ + .25) T = k + 1;      // a pair is read for a second and a half. Once the station is covered, the belt ends its step at once, and takes one more if the last pair was blown: the drawing always finds a pair under the filter, and the empty place no nearer than the jet
      if (T >= line.end) { T = line.end; on = false; ended = true; label(); } show(); if (upTo() > r || blown() > b) { sums(); options(); if (tab === 'pulled' && line.over(blown())) listing(); if (tab === 'causes') grouping(); }
      if (view === 'live') { marks(p >= 1); dirty = thin = true; } moved = more = true;
    }
    if (p < 1) { p = Math.min(1, p + dt / .6); const t = soft(p); for (const q of keys) now[q] = q === 'k' ? from.k * (goal.k / from.k) ** t : mix(from[q], goal[q], t); if (p >= 1) { now = { ...goal }; clean = 0; marks(true); } dirty = more = true; }
    { const to = hot_ ? 1 : 0; if (glow !== to) { glow = calm.matches ? to : clamp(glow + Math.sign(to - glow) * dt / (to ? .16 : .3)); thin = more = true; } }
    if (white !== whiter) { white = calm.matches ? whiter : white + Math.sign(whiter - white) * Math.min(Math.abs(whiter - white), dt / .16); thin = true; more = true; }
    if (line.cooling !== cool) { const d = line.cooling - cool; cool = Math.abs(d) < .02 || calm.matches ? line.cooling : cool + Math.sign(d) * Math.min(Math.abs(d), dt); $$('[data-cool]').forEach(e => text(e, num(cool))); more = more || cool !== line.cooling; }
    const moving = p < 1 || view === 'live' && (on || T % 1 > 0); if ((dirty || thin) && !moving && (!room.free() || !seen && room.busy)) more = true;
    else if (dirty || thin) { let drawn = false; if (thin && (tab === 'live' || !seq)) { thin = ribbon(); drawn = true; } if (dirty) { dirty = tab === 'causes' && p >= 1 ? false : draw(); drawn = true; } if (drawn && !moving) room.mark(); more = more || dirty || thin && tab === 'live'; if (!seq++) { cv.classList.add('is-printed'); marks(true); } }
    if (moved) pose(); if (tab === 'pulled') more = develop() || more; if (tab === 'causes') more = still() || more; return more;
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }, { rootMargin: '20% 0px' }).observe(body); new ResizeObserver(lay).observe(body); document.fonts.ready.then(() => { thin = true; place(); wake(); });
  const speak = () => { settle(); $$('[data-cool]').forEach(e => text(e, num(cool))); gate(); says(); label(); refresh(); thin = true; requestAnimationFrame(place); wake(); }; speak();
  /* pair 0417 waits for the visitor. The line starts by itself only after six seconds without a move, once the whole station can be read, never after a gesture in it and never with reduced motion. Whoever leaves without a gesture finds the station as it was: the pair goes back to its place while the next scene hides it */
  const wait = () => { clearTimeout(idle); if (near && !touched && !on && !ended && !calm.matches) idle = setTimeout(() => touched ? 0 : document.hidden || !seen ? wait() : play(true), 6000); }; let y_ = -1;
  const scrolled = () => {
    const c = scenes[1], n = scenes[2]; if (!c) return; const y = scrollY, over = parseFloat(desk.style.getPropertyValue('--over')) || 0, v = y >= c.rest + over - FULL * .08 && y <= n.start, w = y > n.start; if (v !== near || y !== y_) { near = v; y_ = y; wait(); }
    if (!touched && T !== START && (y <= c.start || y >= n.rest)) rewind(false); if (w !== shut) { shut = w; if (w && on && !touched) { on = false; label(); } wake(); }
  };
  const shot = (n, w) => { const s = lab.open(piece, { x: 0, y: 4, w: 152, load: line.part(n).load, room: .7 }, Math.round(w), Math.round(w * 60 / 152)); lab.add(s, 32); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = s.W; c.height = s.H; g.fillStyle = night; g.fillRect(0, 0, s.W, s.H); g.globalCompositeOperation = 'lighter'; g.drawImage(lab.develop(s, { lift: BLACK }), 0, 0, s.W, s.H, 0, 0, s.W, s.H); lab.free(s); return c; };
  return { speak, open, line, shot, scrolled, plates, get frame() { return G.belt; }, set: setLimit, get T() { return T; }, get out() { return T === START + 1 || !touched && T % 1 === 0 ? START : T; }, set T(v) { T = v; refresh(); dirty = thin = true; wake(); }, get tab() { return tab; }, get on() { return on; }, get sel() { return sel; }, get ended() { return ended; }, report() { touched = true; sel = START; record(); if (tab === 'report') aim(); else open('report'); }, get busy() { return dirty || thin && tab === 'live' || p < 1 || tray.length || stills.length; }, hold() { touched = true; play(false); } };
}

/* --- the form: checks the address, sends nothing --- */
const form = $('.ask'), mail = $('#mail'), msg = $('#ask-msg'), sent = $('#sent'), send = $('button', form); let asked = 'note'; const ghosts = [0, 1].map(() => { const e = document.createElement('p'); e.className = 'ask__msg ask__ghost'; e.setAttribute('aria-hidden', 'true'); msg.after(e); return e; });      // unseen, in the place of the answer: they keep room for the longest one
const tell = (k, bad) => { asked = k; text(msg, SAY[k]); msg.classList.toggle('is-wrong', !!bad); bad ? mail.setAttribute('aria-invalid', 'true') : mail.removeAttribute('aria-invalid'); };
form.addEventListener('submit', e => { e.preventDefault(); if (send.hasAttribute('aria-busy')) return; const v = mail.value.trim(); if (!v || !/^[^\s@.,;<>()]+(\.[^\s@.,;<>()]+)*@([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+\p{L}[\p{L}\p{N}-]*[\p{L}\p{N}]$/u.test(v)) { tell(v ? 'wrong' : 'empty', 1); mail.focus({ preventScroll: true }); return; } send.style.minWidth = send.getBoundingClientRect().width + 'px'; send.setAttribute('aria-busy', 'true'); text(send.firstElementChild, SAY.wait); setTimeout(() => { send.removeAttribute('aria-busy'); send.style.minWidth = ''; send.firstElementChild.innerHTML = SAY.page.ask; tell('note'); thank(chosen); }, 700); });
/* the answer takes the place of the title, of the sentence and of the field. It names the part that was sent, and stays until another one is asked for, whichever part is looked at meanwhile */
const thank = id => { posted = id; form.parentNode.classList.toggle('is-done', !!id); sent.inert = !id; form.inert = $('.send__say').inert = !!id; name(); if (id) sent.focus({ preventScroll: true }); };
$('#sent-again').addEventListener('click', () => { thank(null); go('#part'); led = true; $('input[name="part"]:checked').focus({ preventScroll: true }); led = false; });
mail.addEventListener('input', () => { if (asked !== 'note') tell('note'); });

/* --- words: English is in the page, another language replaces it from its own file --- */
let desk = null;
const plain = () => { figures($('#no'), no(START)); text($('#mpa'), num(6)); text($('#verdict'), fill(SAY.over, { by: num(2) })); text($('#why'), SAY.why.pin); figures($('#clock'), time(START)); };      // the reading of pair 0417, before the station starts, or without WebGL
async function speak(l) {
  try { SAY = l === 'en' ? EN : (await import(`./words/${l}.js`)).default; } catch { return; }
  root.lang = SAY.code; document.title = SAY.title; $('meta[name="description"]').content = SAY.description; french(SAY.comma);
  if (l !== 'en' || root.dataset.said) { for (const e of $$('[data-t]')) e.innerHTML = e.matches('.price .lead') ? SAY.page.hour.split(/(?<=\.) (?=\p{Lu})/u).map(t => `<span>${t}</span>`).join(' ') : SAY.page[e.dataset.t]; for (const e of $$('[data-n]')) e.setAttribute(e.tagName === 'IMG' ? 'alt' : 'aria-label', SAY.names[e.dataset.n]); } root.dataset.said = l;
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); name(); text(msg, SAY[asked]); ghosts.forEach((e, i) => text(e, SAY[['empty', 'wrong'][i]])); copies(); desk ? desk.speak() : plain(); measure();
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => { speak(b.dataset.lang); try { localStorage.isochromat = b.dataset.lang; } catch {} const u = new URL(location); u.searchParams.delete('lang'); history.replaceState(history.state, '', u); }));      // the choice made here is worth more than the one in the address
{ let l = new URLSearchParams(location.search).get('lang'); try { l ||= localStorage.isochromat; } catch {} speak(l === 'fr' ? 'fr' : 'en'); }

$('#sample').addEventListener('click', () => desk?.report());
(async () => {
  /* the belt of the drawing is there first: it does not wait for the live exposures, and without WebGL it colours pair 0417 from pulled.webp, where it is the third */
  let stored = null; belt = thread($('#belt'), $('.plan svg'), { line: { over: n => desk ? desk.line.over(n) : n === START || n === 396 }, lit: (n, w) => desk ? desk.shot(n, w) : stored, pulled: 'img/pulled.webp' }); belt.wake = pose; measure(); belt.rehearse(() => scrollY < frame.start - innerHeight / 2);
  try {
    if (new URLSearchParams(location.search).has('still')) throw new Error('stills only'); lab = await new Lab().ready(); lab.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); room = null; jobs.length = 0; }); room = new Room(lab); photographs(); const pc = await lab.load('spectacles'); desk = station(new Line(lab, pc), pc);
    /* a handle for the checks and for storing the pictures */ window.iso = { get words() { return words; }, get quit() { return [quit, glide, slid]; }, lab, room, desk, belt, pose, get frame() { return frame; }, wake, choose, V, go, seat, fit, shape: SHAPE, get scenes() { return scenes; }, edge, measure, choices: Object.keys(EN.parts), stills: [['hero', 'hero']] };
  } catch (e) {
    root.classList.add('is-still'); const pic = new Image(); pic.onload = () => { const c = document.createElement('canvas'); c.width = 456; c.height = 180; c.getContext('2d').drawImage(pic, 912, 0, 456, 180, 0, 0, 456, 180); stored = c; pose(); }; pic.src = 'img/pulled.webp'; console.info('Isochromat: stored pictures, no live exposure.', e.message); }
  measure(); aim_(leaf()); addEventListener('load', () => aim_(aimed)); document.fonts.ready.then(() => aim_(aimed)); root.classList.add('is-ready'); wake();
  /* what the last scenes need is prepared while the reader is still above them */
  const ripe = () => { if (scrollY < frame.back) return; removeEventListener('scroll', ripe); $$('.part img, .word img').forEach(i => { i.loading = 'eager'; i.decode().catch(() => 0); }); }; addEventListener('scroll', ripe, { passive: true }); $$('.part img').forEach(i => i.loading = 'eager');
})();

/* keyboard: whatever is reached is brought where it can be seen and clicked. What already is stays where it is */
const free = e => { const t = e.matches('input[type="radio"]') ? e.parentNode : e, r = t.getBoundingClientRect(), y = clamp((r.top + r.bottom) / 2, 0, innerHeight - 1), top = document.elementFromPoint(clamp(r.left + Math.min(r.width, 60) / 2, 0, innerWidth - 1), y); return r.top >= head.offsetHeight + 4 && r.bottom <= innerHeight - 4 && !!top && (t.contains(top) || top.contains(t) && top !== document.body && !top.matches('main, .held, .sheet')); };
const seen = e => free(e) && !e.closest('.is-away'), bring = e => {
  const s = e.closest('.hero, .cover, .yours'), c = scenes.find(c => c.e === s); if (!s) return;
  root.classList.add('is-swift'); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-swift')));
  scrollTo({ top: !c ? 0 : e.closest('.price') ? seat('#price') : c.seat, behavior: 'instant' }); const r = e.getBoundingClientRect(), h = head.offsetHeight; if (!c || e.closest('.end, .price') || r.top >= h + 4 && r.bottom <= innerHeight - 4) return;      // the station is taller than a phone: it is read down to its foot
  scrollTo({ top: clamp(scrollY + (r.bottom > innerHeight - 8 ? r.bottom - innerHeight + 24 : r.top - h - 24), c.rest, c.leave), behavior: 'instant' });
};
$('#main').addEventListener('focusin', e => {
  const t = e.target; if (led || !t.matches(':focus-visible') || !scenes.length) return; if (!seen(t)) return bring(t);
  const y = scrollY, stay = () => { if (t !== mail) scrollTo({ top: y, behavior: 'instant' }); };      // it can be seen already: the browser, which would glide on and carry it under the next scene, is held where it is. Not for the field: a phone may have to make room for its keyboard
  requestAnimationFrame(() => { if (document.activeElement !== t) return; stay(); requestAnimationFrame(() => { if (document.activeElement !== t) return; stay(); if (!seen(t)) bring(t); }); });
});
