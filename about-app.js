/* Martin Gerspach, portfolio: About, under the graph, one business app at work (2026-12-02).
   Chosen from propositions/about (ideas 1 and 2 of 2026-12-01).
   « One job »: a single wire passes from hand to hand (office, planner, technician, management) like a melody on a staff;
   the ERP is the ground, each step drops a wire to the record it writes. Pointing at a step shows its screen and says it.
   Phone: the wire runs down on the left, changing lanes; the step touched opens under its name.
   « Cut the wire »: a phone, a hanging wire (Verlet points, asleep as soon as they are still) and the ERP's history. The
   queue behind it is a small working copy of the app's rules: one reference per entry, sent in order, looked up before a
   second try, and a stage set offline never overwrites a newer one.
   Data: SITE.app and SITE.cut (data.js). about.js calls AboutApp.html() in its markup and AboutApp.mount(main) after it,
   and gets the teardown back. No dependency; colours from the portfolio's tokens. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const NARROW = matchMedia('(max-width: 860px)');   // the step list and the vertical wire
  const HOVER = matchMedia('(hover: hover)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6"/></svg>';
  const ICO = {
    photo: '<path d="M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>',
    note: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>',
    visit: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    stage: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  };

  /* ---------- a screen, from its description in data.js ---------- */
  function screen(s) {
    const rows = (s.rows || []).map((r) => {
      const box = 'check' in r ? `<span class="ap-box${r.check ? ' is-on' : ''}">${r.check ? TICK : ''}</span>` : '';
      return `<div class="ap-r${r.sum ? ' ap-r--sum' : ''}"><span>${box}${esc(r.t)}</span>${r.v ? `<em${r.warn ? ' class="ap-warn"' : ''}>${esc(r.v)}</em>` : ''}${r.i ? `<i>${esc(r.i)}</i>` : ''}</div>`;
    }).join('');
    const file = s.file ? `<div class="ap-file">${DOC}<span>${esc(s.file[0])}<small>${esc(s.file[1])}</small></span></div>` : '';
    const wells = s.wells ? `<div class="ap-wells">${s.wells.map((w) => `<span>${esc(w)}</span>`).join('')}</div>` : '';
    let week = '';
    if (s.week) {
      const head = `<span class="ap-wk__h"></span>${s.week.days.map((d) => `<span class="ap-wk__h">${esc(d)}</span>`).join('')}`;
      const body = s.week.rows.map(([who, cells]) => `<span class="ap-wk__n">${esc(who)}</span>${cells.map(([t, n, k]) => `<span class="${k ? 'is-' + k : ''}" style="grid-column:span ${n}">${esc(t)}</span>`).join('')}`).join('');
      week = `<div class="ap-wk">${head}${body}</div>`;
    }
    const act = s.act ? `<div class="ap-act${s.act[1] ? ' is-accent' : ''}">${esc(s.act[0])}</div>` : '';
    return `<div class="ap-ui${s.phone ? ' ap-ui--phone' : ''}" aria-hidden="true"><b class="ap-ui__t">${esc(s.title)}</b>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}${file}${wells}${week}${rows ? `<div class="ap-list">${rows}</div>` : ''}${s.after ? `<p class="ap-after">${esc(s.after)}</p>` : ''}${act}</div>`;
  }

  function html() {
    const A = window.SITE && SITE.app, C = window.SITE && SITE.cut;
    if (!A || !C) return '';
    const acts = Object.keys(C.acts).map((k) => `<li><button type="button" data-act="${k}">${esc(C.acts[k])}<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg></button></li>`).join('');
    return `
      <section class="ap" aria-labelledby="apTitle">
        <div class="ap__head">
          <div><h2 id="apTitle">${esc(A.title)}</h2><p class="ap__hint">${esc(A.hint)}</p></div>
          <p class="ap__read" aria-live="polite"></p>
        </div>
        <div class="ap__body">
          <div class="ap__score">
            <svg class="ap__wires" aria-hidden="true"></svg>
            <ul class="ap__lanes" aria-hidden="true">${A.lanes.map((l) => `<li>${esc(l)}</li>`).join('')}<li class="is-erp">${esc(A.erp)}</li></ul>
            <ol class="ap__steps">${A.steps.map((s, i) => `<li style="--r:${s.lane + 1};--c:${i + 1}"><button class="ap__step" type="button" aria-pressed="false" data-i="${i}"><b>${esc(s.n)}</b><span>${esc(A.lanes[s.lane])}</span></button></li>`).join('')}</ol>
            <ul class="ap__recs" aria-hidden="true">${A.steps.map((s) => `<li>${esc(s.rec)}</li>`).join('')}</ul>
          </div>
          <div class="ap__screen"></div>
        </div>
        <p class="ap__note">${esc(A.note)}</p>
      </section>
      <section class="cw" id="cutWire" tabindex="-1" aria-labelledby="cwTitle">
        <div class="cw__head">
          <div>
            <h2 id="cwTitle">${esc(C.title)}</h2>
            <div class="cw__bar">
              <button class="btn btn--accent" type="button" data-cut>${esc(C.cut)}</button>
              <button class="btn btn--line" type="button" data-lose aria-pressed="false">${esc(C.lose)}</button>
              <button class="btn btn--line" type="button" data-clash>${esc(C.clash)}</button>
            </div>
          </div>
          <p class="cw__read" aria-live="polite"></p>
        </div>
        <div class="cw__stage">
          <svg class="cw__wire" aria-hidden="true"><path class="cw__hit"/><path class="cw__rope" data-a/><path class="cw__rope" data-b/><line class="cw__sock" data-sa/><line class="cw__sock" data-sb/><line class="cw__tip" data-ta/><line class="cw__tip" data-tb/><g data-parcels></g></svg>
          <div class="cw__phone">
            <b class="cw__t">${esc(C.job)}</b><p data-net>${esc(C.online)}</p>
            <ul class="cw__acts">${acts}</ul>
            <div class="cw__wait"><p data-count>${esc(C.none)}</p><ul class="cw__queue" aria-hidden="true"></ul></div>
          </div>
          <div class="cw__gap"><button class="btn btn--line cw__rejoin" type="button" data-rejoin>${esc(C.join)}</button></div>
          <div class="cw__erp"><b class="cw__t">${esc(C.erp)}</b><p>${esc(C.erpSub)}</p><ol class="cw__log"></ol></div>
        </div>
        <p class="ap__note">${esc(C.note)}</p>
      </section>`;
  }

  /* ---------- « One job » ---------- */
  function job(root) {
    const A = SITE.app;
    const score = $('.ap__score', root), svg = $('.ap__wires', root), read = $('.ap__read', root), shot = $('.ap__screen', root);
    const btn = $$('.ap__step', root), lanes = $$('.ap__lanes li', root), recs = $$('.ap__recs li', root);
    const el = (t, c) => { const n = document.createElementNS(NS, t); n.setAttribute('class', c); svg.appendChild(n); return n; };
    const ground = el('path', 'is-ground');
    const drops = A.steps.map((s) => el('path', 'is-drop' + (s.held ? ' is-held' : '')));
    const go = A.steps.slice(1).map(() => el('path', 'is-go'));
    const bars = A.steps.map(() => el('line', 'is-bar')), feet = A.steps.map(() => el('line', 'is-bar is-foot'));
    let cur = -1;
    const ln = (n, x1, y1, x2, y2) => { n.setAttribute('x1', x1.toFixed(1)); n.setAttribute('y1', y1.toFixed(1)); n.setAttribute('x2', x2.toFixed(1)); n.setAttribute('y2', y2.toFixed(1)); };

    function layout() {
      const L = score.getBoundingClientRect();
      if (!L.width) return;
      svg.setAttribute('width', L.width); svg.setAttribute('height', L.height);
      svg.setAttribute('viewBox', `0 0 ${L.width} ${L.height}`);
      const pos = btn.map((b) => {
        const r = b.getBoundingClientRect(), w = $('b', b).getBoundingClientRect().width;
        return { x: (r.left + r.right) / 2 - L.left, hw: Math.max(17, w / 2 + 2), t: r.top - L.top, b: r.bottom - L.top };
      });
      if (!NARROW.matches) {
        const cs = getComputedStyle(score), lane = parseFloat(cs.getPropertyValue('--lane')), x0 = parseFloat(cs.paddingLeft);
        const gy = lane * 4 + 22;
        ground.setAttribute('d', `M${x0} ${gy}H${L.width}`);
        A.steps.forEach((s, i) => {
          const p = pos[i];
          p.y = (s.lane + 1) * lane - 12;
          ln(bars[i], p.x - p.hw, p.y, p.x + p.hw, p.y);
          feet[i].style.display = '';
          ln(feet[i], p.x - 9, gy, p.x + 9, gy);
          drops[i].setAttribute('d', `M${p.x.toFixed(1)} ${(p.y + 8).toFixed(1)}V${(gy - 7).toFixed(1)}`);
        });
        // the wire turns in the gap between two words, never over one
        go.forEach((g, i) => {
          const a = pos[i], b = pos[i + 1], x1 = a.x + a.hw, x2 = b.x - b.hw, d = (x2 - x1) * .72;
          g.setAttribute('d', `M${x1.toFixed(1)} ${a.y}C${(x1 + d).toFixed(1)} ${a.y} ${(x2 - d).toFixed(1)} ${b.y} ${x2.toFixed(1)} ${b.y}`);
        });
      } else {
        ground.setAttribute('d', '');
        const col = (l) => 7 + l * 22;
        A.steps.forEach((s, i) => {
          const p = pos[i];
          p.bx = col(s.lane); p.cy = p.t + 32;
          ln(bars[i], p.bx, p.cy - 9, p.bx, p.cy + 9);
          feet[i].style.display = 'none';
          drops[i].setAttribute('d', '');
        });
        // in its lane down to just above the next step, then over to the next lane
        go.forEach((g, i) => {
          const a = pos[i], b = pos[i + 1], y1 = a.cy + 9, y2 = b.cy - 9, turn = Math.max(y1, y2 - 46), k = Math.min(30, (y2 - turn) * .5);
          g.setAttribute('d', `M${a.bx} ${y1.toFixed(1)}V${turn.toFixed(1)}C${a.bx} ${(turn + k).toFixed(1)} ${b.bx} ${(y2 - k).toFixed(1)} ${b.bx} ${y2.toFixed(1)}`);
        });
      }
    }
    function place() {
      $$('.ap__open', root).forEach((n) => n.remove());
      const s = A.steps[cur];
      const more = s.more ? `<button class="lnk ap__more" type="button" data-more>${esc(s.more)}</button>` : '';
      if (NARROW.matches) {
        shot.innerHTML = '';
        const o = document.createElement('div');
        o.className = 'ap__open';
        o.innerHTML = `<p class="ap__say">${esc(s.say)}</p>${screen(s.screen)}<p class="ap__rec">${esc(A.inErp)}: ${esc(s.rec.toLowerCase())}</p>${more}`;
        btn[cur].parentNode.appendChild(o);
      } else shot.innerHTML = screen(s.screen) + more;
      layout();
    }
    function show(i) {
      if (i === cur) return;
      cur = i;
      const s = A.steps[i];
      btn.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === i)); b.parentNode.classList.toggle('is-ahead', k > i); });
      go.forEach((g, k) => g.classList.toggle('is-on', k < i));
      bars.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.classList.toggle('is-past', k < i); });
      feet.forEach((b, k) => b.classList.toggle('is-on', k === i));
      drops.forEach((d, k) => d.classList.toggle('is-on', k === i));
      lanes.forEach((n, k) => n.classList.toggle('is-on', k === s.lane || k === 4));
      recs.forEach((n, k) => n.classList.toggle('is-on', k === i));
      read.textContent = s.say;
      place();
    }
    const offs = [];
    const on = (n, t, f) => { n.addEventListener(t, f); offs.push(() => n.removeEventListener(t, f)); };
    btn.forEach((b, i) => {
      on(b, 'click', () => show(i));
      on(b, 'pointerenter', (e) => { if (e.pointerType === 'mouse' && HOVER.matches && !NARROW.matches) show(i); });
      on(b, 'focus', () => { if (!NARROW.matches) show(i); });
      on(b, 'keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -1e3, End: 1e3 }[e.key];
        if (!d) return;
        e.preventDefault();
        btn[Math.max(0, Math.min(btn.length - 1, i + d))].focus();
      });
    });
    on(root, 'click', (e) => {
      if (!e.target.closest('[data-more]')) return;
      const cw = document.getElementById('cutWire');
      if (!cw) return;
      cw.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      cw.focus({ preventScroll: true });
    });
    show(Math.max(0, Math.min(A.steps.length - 1, A.open || 0)));
    const ro = new ResizeObserver(() => layout());
    ro.observe(score);
    const onNarrow = () => place();
    NARROW.addEventListener('change', onNarrow);
    if (document.fonts) document.fonts.ready.then(() => { if (score.isConnected) layout(); });
    return () => { ro.disconnect(); NARROW.removeEventListener('change', onNarrow); offs.forEach((f) => f()); };
  }

  /* ---------- « Cut the wire » ---------- */
  function wire(root) {
    const C = SITE.cut;
    const stage = $('.cw__stage', root), hit = $('.cw__hit', root), pa = $('[data-a]', root), pb = $('[data-b]', root), parcels = $('[data-parcels]', root);
    const phone = $('.cw__phone', root), erp = $('.cw__erp', root), read = $('.cw__read', root), log = $('.cw__log', root), queueEl = $('.cw__queue', root);
    const cutBtn = $('[data-cut]', root), loseBtn = $('[data-lose]', root);
    const say = (t) => { read.textContent = t; };
    let alive = true;

    /* the rope: points joined at a fixed length, three held straight at each socket so the ends leave it level */
    const N = 34, PIN = 3;
    let P = [], A, B, seg = 1, cut = -1, raf = 0, calm = 0;
    const hold = (p, x, y) => { p.x = p.px = x; p.y = p.py = y; };
    function ends() {
      const S = stage.getBoundingClientRect(), a = phone.getBoundingClientRect(), b = erp.getBoundingClientRect(), v = NARROW.matches;
      if (v) { A = { x: a.left - S.left + a.width * .5, y: a.bottom - S.top + 9 }; B = { x: b.left - S.left + b.width * .5, y: b.top - S.top - 9 }; }
      else { A = { x: a.right - S.left + 10, y: a.top - S.top + 150 }; B = { x: b.left - S.left - 10, y: b.top - S.top + 150 }; }
      const sock = (n, p) => { const h = 13; n.setAttribute('x1', p.x - (v ? h : 0)); n.setAttribute('x2', p.x + (v ? h : 0)); n.setAttribute('y1', p.y - (v ? 0 : h)); n.setAttribute('y2', p.y + (v ? 0 : h)); };
      sock($('[data-sa]', root), A); sock($('[data-sb]', root), B);
      seg = Math.hypot(B.x - A.x, B.y - A.y) * (v ? 1.03 : 1.1) / (N - 1);
    }
    function step() {
      const v = NARROW.matches;
      let e = 0;
      P.forEach((p, i) => {
        if (i < PIN || i > N - 1 - PIN) return;
        const vx = (p.x - p.px) * .968, vy = (p.y - p.py) * .968;
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + .42;
        e += Math.abs(vx) + Math.abs(vy);
      });
      for (let k = 0; k < 26; k++) {
        for (let j = 0; j < PIN; j++) {
          const o = j * seg * .96, dip = j * j * seg * .07;
          hold(P[j], v ? A.x : A.x + o, v ? A.y + o : A.y + dip);
          hold(P[N - 1 - j], v ? B.x : B.x - o, v ? B.y - o : B.y + dip);
        }
        for (let i = 0; i < N - 1; i++) {
          if (i === cut) continue;
          const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - seg) / d * .5;
          const ra = i < PIN || i > N - 1 - PIN, rb = i + 1 < PIN || i + 1 > N - 1 - PIN, fa = ra ? 0 : rb ? 2 : 1, fb = rb ? 0 : ra ? 2 : 1;
          a.x += dx * f * fa; a.y += dy * f * fa; b.x -= dx * f * fb; b.y -= dy * f * fb;
        }
      }
      return e;
    }
    const curve = (q) => {
      if (q.length < 2) return '';
      let d = `M${q[0].x.toFixed(1)} ${q[0].y.toFixed(1)}`;
      for (let i = 1; i < q.length - 1; i++) d += `Q${q[i].x.toFixed(1)} ${q[i].y.toFixed(1)} ${((q[i].x + q[i + 1].x) / 2).toFixed(1)} ${((q[i].y + q[i + 1].y) / 2).toFixed(1)}`;
      const z = q[q.length - 1];
      return d + `L${z.x.toFixed(1)} ${z.y.toFixed(1)}`;
    };
    function tip(n, p, q) {
      const d = Math.hypot(p.x - q.x, p.y - q.y) || 1, x = -(p.y - q.y) / d * 7, y = (p.x - q.x) / d * 7;
      n.setAttribute('x1', (p.x - x).toFixed(1)); n.setAttribute('y1', (p.y - y).toFixed(1)); n.setAttribute('x2', (p.x + x).toFixed(1)); n.setAttribute('y2', (p.y + y).toFixed(1));
    }
    function paint() {
      if (cut < 0) { const d = curve(P); pa.setAttribute('d', d); pb.setAttribute('d', ''); hit.setAttribute('d', d); return; }
      const low = NARROW.matches ? N - PIN : cut + 1;   // on a phone the lower end shrinks to its stub
      pa.setAttribute('d', curve(P.slice(0, cut + 1))); pb.setAttribute('d', curve(P.slice(low)));
      tip($('[data-ta]', root), P[cut], P[cut - 1]); tip($('[data-tb]', root), P[low], P[low + 1]);
    }
    function reset() {
      ends();
      const v = NARROW.matches;
      P = Array.from({ length: N }, (_, i) => { const t = i / (N - 1), x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t + Math.sin(Math.PI * t) * (v ? 0 : 60); return { x, y, px: x, py: y }; });
      for (let i = 0; i < (cut < 0 ? 240 : 900); i++) step();
      paint();
    }
    function frame() {
      const e = step(); paint();
      calm = e < 1.2 ? calm + 1 : 0;
      raf = calm > 20 || !alive ? 0 : requestAnimationFrame(frame);
    }
    function wake() {
      calm = 0;
      if (RM.matches) { for (let i = 0; i < 900; i++) step(); paint(); return; }
      if (!raf) raf = requestAnimationFrame(frame);
    }
    const at = (t) => { const f = Math.max(0, Math.min(1, t)) * (N - 1), i = Math.min(N - 2, Math.floor(f)), k = f - i; return { x: P[i].x + (P[i + 1].x - P[i].x) * k, y: P[i].y + (P[i + 1].y - P[i].y) * k }; };

    /* the queue */
    let online = true, busy = false, lose = false, clash = false, n = 0, clock = 15 * 60 + 52, gen = 0;
    const queue = [];
    const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    const wait = (ms) => new Promise((r) => setTimeout(r, RM.matches ? 0 : ms));
    function write(at, text, sub, ref, fresh) {
      const li = document.createElement('li');
      li.dataset.ref = ref || '';
      if (fresh) li.className = 'is-new';
      li.innerHTML = `<time>${esc(at)}</time><span>${esc(text)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><i>${esc(ref || '')}</i>`;
      log.append(li);
    }
    function list() {
      queueEl.innerHTML = queue.map((q) => `<li class="${q.sent ? 'is-sent' : ''}">${q.ref}</li>`).join('');
      $('[data-count]', root).textContent = !queue.length ? C.none : queue.length === 1 ? C.one : fill(C.some, { n: queue.length });
      $('[data-net]', root).textContent = online ? C.online : C.offline;
    }
    function travel(text, from, to, ask, stop = to) {
      if (RM.matches) return Promise.resolve(true);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'cw__parcel' + (ask ? ' is-ask' : ''));
      const w = 14 + text.length * 8.2;
      g.innerHTML = `<rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="7"/><text>${esc(text)}</text>`;
      const put = (t) => { const p = at(t); g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); };
      parcels.append(g);
      const mine = gen, T = 820, t0 = performance.now();
      return new Promise((done) => {
        const run = (now) => {
          if (mine !== gen || !alive) { g.remove(); done(false); return; }
          const k = Math.min(1, (now - t0) / T), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, t = from + (to - from) * e;
          put(t);
          if (stop !== to && Math.abs(t - from) >= Math.abs(stop - from)) { g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => { g.remove(); done(true); }); return; }
          if (k < 1) requestAnimationFrame(run); else { g.remove(); done(true); }
        };
        put(from); requestAnimationFrame(run);
      });
    }
    function flash(li) { li.classList.remove('is-new'); li.getBoundingClientRect(); li.classList.add('is-new'); }
    async function flush() {
      if (busy || !online || !queue.length) return;
      busy = true;
      while (online && alive && queue.length) {
        const q = queue[0];
        if (q.sent) {   // tried already: ask before sending again
          say(fill(C.say.ask, { r: q.ref }));
          await wait(900);
          if (!(await travel(q.ref + ' ?', 0, 1, true))) break;
          const li = log.querySelector(`[data-ref="${q.ref}"]`);
          if (li) {
            flash(li);
            if (!(await travel('yes', 1, 0, true))) break;
            queue.shift(); list(); say(C.say.found);
            continue;
          }
        }
        q.sent = true; list();
        if (!(await travel(q.ref, 0, 1))) break;
        const late = q.kind === 'stage' && clash && q.before;
        if (late) write(hm(q.at), C.labels.stage, C.notApplied, q.ref, true);
        else write(hm(q.at), C.labels[q.kind], '', q.ref, true);
        if (lose) {
          lose = false; loseBtn.setAttribute('aria-pressed', 'false');
          say(fill(C.say.lost, { r: q.ref }));
          await travel('ok', 1, 0, true, .5);
          await wait(700);
          continue;
        }
        if (!(await travel('ok', 1, 0, true))) break;
        queue.shift(); list();
        if (late) say(C.say.late);
        else if (!queue.length) say(C.say.done);
      }
      busy = false;
      if (alive) list();
    }
    function add(kind) {
      n += 1; clock += 3;
      queue.push({ ref: 'M' + String(n).padStart(2, '0'), kind, at: clock, sent: false, before: !online });
      list();
      if (!online) say(queue.length === 1 ? C.say.first : C.say.more);
      flush();
    }
    function setCut(on, where) {
      if (on === (cut >= 0)) return;
      gen += 1; online = !on; busy = false;
      cutBtn.textContent = on ? C.join : C.cut;
      stage.classList.toggle('is-cut', on);
      if (on) {
        cut = Math.max(6, Math.min(N - 8, where == null ? Math.round(N * .5) : where));
        [P[cut], P[cut + 1]].forEach((p, i) => { p.px = p.x + (i ? -7 : 7); p.py = p.y + 2; });
        say(C.say.cut);
      } else {
        cut = -1;
        ends();
        const v = NARROW.matches;
        P.forEach((p, i) => { const t = i / (N - 1); p.x += (A.x + (B.x - A.x) * t - p.x) * .55; p.y += (A.y + (B.y - A.y) * t + (v ? 0 : 50) * Math.sin(Math.PI * t) - p.y) * .55; p.px = p.x; p.py = p.y; });
        say(queue.length ? C.say.back : C.say.backEmpty);
        setTimeout(() => { if (alive) flush(); }, RM.matches ? 0 : 620);
      }
      wake(); list();
    }
    const offs = [];
    const on = (node, t, f) => { node.addEventListener(t, f); offs.push(() => node.removeEventListener(t, f)); };
    $$('[data-act]', root).forEach((b) => on(b, 'click', () => add(b.dataset.act)));
    on(cutBtn, 'click', () => setCut(cut < 0));
    // on a phone the bar has scrolled away by the time the queue fills: the wire's own gap offers to join it
    on($('[data-rejoin]', root), 'click', () => setCut(false));
    on(hit, 'click', (e) => {
      const S = stage.getBoundingClientRect(), x = e.clientX - S.left, y = e.clientY - S.top;
      let best = 0, bd = 1e9;
      P.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } });
      setCut(true, best);
    });
    on(loseBtn, 'click', () => { lose = !lose; loseBtn.setAttribute('aria-pressed', String(lose)); if (lose) say(C.say.armed); });
    on($('[data-clash]', root), 'click', () => {
      clock += 2; clash = true;
      write(hm(clock), C.hold, C.holdBy, '', true);
      say(online ? C.say.clashOn : C.say.clashOff);
    });
    C.start.forEach(([t, text, sub, ref]) => write(t, text, sub, ref, false));
    say(C.intro);
    list(); reset();
    const ro = new ResizeObserver(() => { ends(); if (cut < 0) reset(); else wake(); });
    ro.observe(stage);
    const onNarrow = () => reset();
    NARROW.addEventListener('change', onNarrow);
    if (document.fonts) document.fonts.ready.then(() => { if (alive && cut < 0) reset(); });
    return () => {
      alive = false; gen += 1;
      cancelAnimationFrame(raf);
      ro.disconnect(); NARROW.removeEventListener('change', onNarrow); offs.forEach((f) => f());
    };
  }

  function mount(main) {
    const ap = $('.ap', main), cw = $('.cw', main);
    if (!ap || !cw) return () => {};
    const a = job(ap), b = wire(cw);
    return () => { a(); b(); };
  }

  window.AboutApp = { html, mount };
})();
