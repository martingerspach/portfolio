/* Martin Gerspach, portfolio: the About page, « the wiring ».
   Chosen on 2026-11-03 from the About pistes (design/portfolio/about-pistes, piste C, v2); drawing, light and layout
   taken up again on 2026-12-26.
   Jobs, skills and tools on three rows of one six-column grid, joined like a dressed cable harness: every wire runs
   straight, turns on a clean radius and keeps its distance from its neighbours (route). Pointing at a job, a skill, a
   tool or a wire sends the light along its path (coral for its own wires, ink further on) and says it in words under
   the tools; a click pins it, Escape or a click beside lets go.
   Phone and tablet: skills and tools face each other in two columns, the tools' names written.
   Data: SITE.experience, SITE.skills, SITE.jobSkills, SITE.skillTools (data.js); TOOLS, the brand marks (logos.js).
   app.js calls AboutPage.mount(main, { ico, copyEmail }) and gets the teardown back. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const PHONE = matchMedia('(max-width: 1000px)');   // the vertical graph: with 22 tools the horizontal one needs about 990 px
  const HOVER = matchMedia('(hover: hover)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // escaped text whose hyphenated words never break at the hyphen (post-production, Metz-Strasbourg), and whose « I »
  // never ends a line on its own (no-break space after it)
  const nw = (s) => esc(s).replace(/ de (?=\S)/g, ' de\u00a0').replace(/(^|\s)I (?=\S)/g, '$1I\u00a0').replace(/([^\s,.()]+-[^\s,.()]+)/g, '<span class="nw">$1</span>');
  const GROUPS = [
    { label: 'Generative media', groups: ['Generation'] },
    { label: 'Web', groups: ['Web'] },
    { label: 'Apps', groups: ['Apps'] },
    { label: 'Agents and automation', groups: ['Agents', 'Automation'] },
  ];

  /* ---------- the marks ---------- */
  let BY = null;
  function toolOf(name) {
    if (!BY) BY = new Map(window.TOOLS.map((t) => [t.name, t]));
    const t = BY.get(name);
    if (!t) throw new Error('No logo for ' + name);
    return t;
  }
  // a mark whose single brand colour needs a lighter value on the night ground (token per theme)
  const THEMED = { WebGL: 'var(--c-webgl)', 'React Native': 'var(--c-react)', Dolibarr: 'var(--c-dolibarr)' };
  // the brand's own colours; marks with no colour vector follow the ink, so they hold in both themes
  function tile(name) {
    const t = toolOf(name);
    const brand = THEMED[name] || (t.dark ? 'var(--ink)' : t.brand);
    const svg = THEMED[name] ? t.mono : (t.color || t.mono);
    const st = THEMED[name] ? ` style="color:${THEMED[name]}"` : '';
    return `<button class="tool cb__t" data-tool="${esc(t.name)}" type="button" aria-pressed="false" aria-label="${esc(t.name)}" tabindex="-1" style="--brand:${brand}"><span class="tool__g"${st}>${svg}</span></button>`;
  }

  /* ---------- the drawing ----------
     Channel routing, as on a wiring plan. u runs along the rows, v from one row to the next. A wire leaves its source
     straight, turns into a lane, turns again above its target and lands on it. The wires of one source stay combed:
     side by side, on concentric bends, the farthest target on the lane nearest to the source, so they never cross
     each other. What is left to choose (which bundle runs above which, where each bundle starts under its node, the
     order of arrival on each target) is settled by a short seeded search: no two wires on top of each other, then as
     many straight ones and as few crossings as possible. Same data and same width, same drawing.
       S: sources { u, lo, hi }   first pin, and how far the bundle may slide
       T: targets { u, mid }      first pin, or the middle of the pins
       E: wires [source, target]; p: pitch between two wires; r: the smallest bend
     from: a drawing worked out beforehand for the same wires (DRAWN below): it is only trued to the width at hand, a
     few milliseconds instead of fifty. base = first lane of each bundle; slide = the wire it sets straight, or its
     pitches past 1000; into = order of arrival on each target. */
  function route(S, T, E, p, r, from, tries = 3600, seed = 7) {
    const n = E.length;
    const out = S.map(() => []), into = T.map(() => []);
    E.forEach(([s, t], i) => { out[s].push(i); into[t].push(i); });
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const base = S.map((_, i) => i * 2), slide = S.map(() => 0);
    into.forEach((l) => l.sort((a, b) => S[E[a][0]].u - S[E[b][0]].u));
    const su = new Float64Array(n), tu = new Float64Array(n), ln = new Int32Array(n), rank = new Int32Array(n);
    function decode() {
      T.forEach((t, j) => { const l = into[j], u0 = t.mid ? t.u - ((l.length - 1) * p) / 2 : t.u; l.forEach((e, k) => { tu[e] = u0 + k * p; }); });
      S.forEach((s, i) => {
        const l = out[i].sort((a, b) => tu[a] - tu[b]);
        const u0 = s.mid ? s.u - ((l.length - 1) * p) / 2 : s.u;
        l.forEach((e, k) => { su[e] = u0 + slide[i] + k * p; });
        const L = l.filter((e) => tu[e] < su[e] - .5), G = l.filter((e) => tu[e] > su[e] + .5);
        l.forEach((e) => { ln[e] = base[i]; rank[e] = 0; });
        L.forEach((e, k) => { ln[e] = base[i] + k; rank[e] = L.length - 1 - k; });
        G.forEach((e, k) => { ln[e] = base[i] + G.length - 1 - k; rank[e] = k; });
      });
    }
    function cost() {
      decode();
      let c = 0, top = 0;
      for (let a = 0; a < n; a++) {
        const la = ln[a], sa = su[a], ta = tu[a], straight = Math.abs(sa - ta) < .5;
        if (la > top) top = la;
        if (straight) c -= 14; else if (Math.abs(sa - ta) < r) c += 24; else if (Math.abs(sa - ta) < 2 * r) c += 6;   // no small kinks
        const a1 = Math.min(sa, ta), a2 = Math.max(sa, ta);
        for (let b = 0; b < n; b++) {
          if (a === b) continue;
          const lb = ln[b], sb = su[b], tb = tu[b], bs = Math.abs(sb - tb) < .5;
          // a leaves where b arrives: a must have turned before b comes down
          const d = Math.abs(sa - tb);
          if (d < p - .5 && E[a][0] !== E[b][0]) {
            if (straight || bs || la >= lb) c += d < p * .6 ? 400 : 60;
            else if (lb - la < 4) c += 30;      // nor look like one wire that goes on
          }
          if (bs || E[a][0] === E[b][0]) continue;
          const b1 = Math.min(sb, tb), b2 = Math.max(sb, tb);
          if (!straight && a < b && la === lb && a1 < b2 + r && b1 < a2 + r) c += 400;
          if (sa > b1 && sa < b2 && (straight || lb < la)) c += 2;
          if (!straight && ta > b1 && ta < b2 && lb > la) c += 2;
        }
      }
      S.forEach((_, i) => { c += Math.abs(slide[i]) * .12; });
      return c + top * (p < 4 ? 16 : 5);
    }
    const warm = !!from && from.wires === n && from.base.length === S.length;
    if (warm) {
      from.base.forEach((b, i) => { base[i] = b; });
      from.into.forEach(([t, ...l]) => { into[t] = l.slice(); });
      decode();
      from.slide.forEach((e, i) => { const to = e >= 1000 ? (e - 1000) * p : tu[e] - su[e]; slide[i] = to >= S[i].lo && to <= S[i].hi ? to : 0; });
    }
    let cur = cost(), best = cur, keep = null;
    const save = () => { keep = [base.slice(), slide.slice(), into.map((l) => l.slice())]; };
    save();
    // most drawings settle in the first pass; one that still holds a conflict is taken up again
    const N = warm ? 260 : tries, hot = warm ? .5 : 26;
    for (let k = 0; k < N * 4 && (k % N || !k || best > 300); k++) {
      const h = 1 - (k % N) / N, heat = hot * h * h + .01, m = rnd();
      let undo;
      if (m < .5) {
        const i = Math.floor(rnd() * S.length), o = base[i];
        base[i] = Math.max(0, m < .3 ? o + (rnd() < .5 ? -1 : 1) * (1 + Math.floor(rnd() * 3)) : Math.floor(rnd() * 16));
        undo = () => { base[i] = o; };
      } else if (m < .8) {
        const i = Math.floor(rnd() * S.length), o = slide[i], e = out[i][Math.floor(rnd() * out[i].length)];
        const to = rnd() < .75 && e !== undefined ? o + tu[e] - su[e] : (Math.floor(rnd() * 7) - 3) * p;   // onto its target, or a few pitches
        if (to < S[i].lo || to > S[i].hi) continue;
        slide[i] = to;
        undo = () => { slide[i] = o; };
      } else {
        const l = into[Math.floor(rnd() * T.length)];
        if (l.length < 2) continue;
        const i = Math.floor(rnd() * l.length), j = Math.floor(rnd() * l.length);
        [l[i], l[j]] = [l[j], l[i]];
        undo = () => { [l[i], l[j]] = [l[j], l[i]]; };
      }
      const c = cost();
      if (c <= cur || rnd() < Math.exp((cur - c) / heat)) { cur = c; if (c < best) { best = c; save(); } } else undo();
    }
    base.splice(0, base.length, ...keep[0]); slide.splice(0, slide.length, ...keep[1]); keep[2].forEach((l, j) => { into[j] = l; });
    decode();
    const used = [...new Set(E.map((_, e) => (Math.abs(su[e] - tu[e]) < .5 ? -1 : ln[e])).filter((x) => x >= 0))].sort((a, b) => a - b);
    // the same drawing, as numbers that do not depend on the width
    const note = () => ({
      wires: n, base: base.slice(), into: into.map((l, t) => [t, ...l]).filter((l) => l.length > 2),
      slide: slide.map((s, i) => { const e = out[i].find((x) => Math.abs(su[x] - tu[x]) < .5); return e !== undefined ? e : 1000 + Math.round(s / p); }),
    });
    return { note, lanes: used.length, cost: best, wires: E.map((_, e) => ({ s: su[e], t: tu[e], lane: Math.max(0, used.indexOf(ln[e])), rank: rank[e] })) };
  }

  /* The drawings worked out beforehand (design/portfolio/outils/cable/), for the data of 2026-12-26: jobs to skills; skills to
     tools when the groups stand on the grid, when they are spread, on a phone and on a narrow phone. With other data they no longer fit
     (the number of wires differs) and route searches for itself. */
  const DRAWN = {
    jobs: {wires:13,base:[3,1,0,7,7],into:[[0,0,6,8,11],[1,1,7,12],[2,9,2],[3,3,10]],slide:[2,7,10,11,1001]},
    grid: {wires:35,base:[6,4,0,8,4,0],into:[[0,0,16],[2,2,17],[3,3,18],[4,4,10],[5,5,11],[6,6,12],[9,9,19],[10,13,23],[11,14,21],[12,15,22],[14,30,31,24],[15,25,32]],slide:[1,12,1003,1000,26,31]},
    free: {wires:35,base:[4,2,10,4,7,0],into:[[0,0,16],[2,2,17],[3,3,18],[4,4,10],[5,5,11],[6,6,12],[9,9,19],[10,23,13],[11,14,21],[12,15,22],[14,30,24,31],[15,25,32]],slide:[1,11,1003,23,1001,1000]},
    slim: {wires:35,base:[4,0,1,6,0,1],into:[[0,0,16],[2,2,17],[3,3,18],[4,4,10],[5,5,11],[6,6,12],[9,9,19],[10,13,23],[11,14,21],[12,15,22],[14,24,30,31],[15,25,32]],slide:[7,1000,1001,1000,29,32]},
    v: {wires:35,base:[3,0,8,4,6,0],into:[[0,0,16],[2,2,17],[3,3,18],[4,4,10],[5,5,11],[6,6,12],[9,9,19],[10,13,23],[11,14,21],[12,15,22],[14,30,24,31],[15,25,32]],slide:[1000,1002,998,20,1000,32]},
  };

  /* One wire as a path: straight runs and quarter bends; v = the graph turned a quarter (phone, tablet).
     Gives back the path, its length and the points the pointer is compared with. */
  const K = .5523;
  function wire(w, v0, y, v1, p, r, v) {
    const P = (u, z) => (v ? `${+z.toFixed(2)} ${+u.toFixed(2)}` : `${+u.toFixed(2)} ${+z.toFixed(2)}`);
    const pts = [], add = (u, z) => pts.push(v ? [z, u] : [u, z]);
    const d = w.t - w.s, g = Math.sign(d), D = Math.abs(d);
    add(w.s, v0);
    if (D < .5) { add(w.t, v1); return { d: `M${P(w.s, v0)}L${P(w.t, v1)}`, len: v1 - v0, pts }; }
    const r2 = Math.min(r, D / 2, v1 - y), r1 = Math.min(r + w.rank * p, D - r2, y - v0);
    const s = w.s, t = w.t;
    const path = `M${P(s, v0)}L${P(s, y - r1)}C${P(s, y - r1 + r1 * K)} ${P(s + g * r1 * (1 - K), y)} ${P(s + g * r1, y)}`
      + `L${P(t - g * r2, y)}C${P(t - g * r2 * (1 - K), y)} ${P(t, y + r2 * (1 - K))} ${P(t, y + r2)}L${P(t, v1)}`;
    const q = (cu, cz, R, a0, a1) => { for (let i = 0; i <= 4; i++) { const a = a0 + ((a1 - a0) * i) / 4; add(cu + R * Math.cos(a), cz + R * Math.sin(a)); } };
    const H = Math.PI / 2;
    if (g > 0) { q(s + r1, y - r1, r1, 2 * H, H); q(t - r2, y + r2, r2, -H, 0); }
    else { q(s - r1, y - r1, r1, 0, H); q(t + r2, y + r2, r2, -H, -2 * H); }
    add(t, v1);
    return { d: path, len: (y - r1 - v0) + H * r1 + (D - r1 - r2) + H * r2 + (v1 - y - r2), pts };
  }
  // the point of the wire nearest to (x, y): how far it is, and where along the wire
  function nearest(pts, x, y) {
    let best = 1e9, at = 0, run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], bx = pts[i][0] - ax, by = pts[i][1] - ay, l = Math.hypot(bx, by);
      if (!l) continue;
      const k = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (l * l)));
      const d = Math.hypot(x - ax - k * bx, y - ay - k * by);
      if (d < best) { best = d; at = run + k * l; }
      run += l;
    }
    return { d: best, at };
  }

  /* critically damped spring, exact step */
  function crit(p, v, T, w, dt) {
    const d = p - T, e = Math.exp(-w * dt), c = v + w * d;
    return [T + (d + c * dt) * e, (v - c * w * dt) * e];
  }

  /* The name of the mark under the pointer, in the line of the group names: it glides from mark to mark. */
  function Tag(row) {
    const el = document.createElement('div');
    el.className = 'cb__tag';
    el.setAttribute('aria-hidden', 'true');
    row.append(el);
    let x = 0, vx = 0, tx = 0, txt = '', span = null, shown = false, raf = 0, last = 0;
    const paint = () => { el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`; };
    function frame(now) {
      const dt = Math.min(.05, Math.max(.001, (now - last) / 1000));
      last = now;
      [x, vx] = crit(x, vx, tx, 26, dt);
      const moving = Math.abs(x - tx) + Math.abs(vx) * .02 > .05;
      if (!moving) { x = tx; vx = 0; }
      paint();
      raf = moving ? requestAnimationFrame(frame) : 0;
    }
    return {
      show(node) {
        const t = node.dataset.tool || '', glide = shown && !RM.matches;
        const r = node.getBoundingClientRect(), R = row.getBoundingClientRect();
        if (t !== txt) {
          txt = t;
          const n = document.createElement('span');
          n.textContent = t;
          if (glide && span) {
            const old = span;
            old.classList.add('is-out');
            setTimeout(() => old.remove(), 260);
            n.classList.add('is-in');
            el.append(n);
            n.getBoundingClientRect();
            n.classList.remove('is-in');
          } else { el.textContent = ''; el.append(n); }
          span = n;
        }
        // centred under its mark, kept inside the page's margins
        const half = span.offsetWidth / 2, c = r.left + r.width / 2 - R.left, right = R.width;
        tx = Math.max(half - parseFloat(getComputedStyle(row).getPropertyValue('--gut') || 0), Math.min(right - half, c));
        if (!glide) { x = tx; vx = 0; paint(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
        shown = true;
        el.classList.add('is-shown');
      },
      hide() { shown = false; txt = ''; el.classList.remove('is-shown'); },
      destroy() { cancelAnimationFrame(raf); el.remove(); },
    };
  }

  /* Every order of the six skills is tried; tools are sorted inside their group by the mean position of their
     skills; jobs keep their chronological order. The order with the fewest wire crossings wins (39 instead of 89
     with the data of 2026-11-03; 62 with Aleau, Business apps and the Apps tools, 2026-12-02). */
  function arrange(jobs, skills, JS, ST) {
    const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
    const cross = (E) => { let c = 0; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) if ((E[i][0] - E[j][0]) * (E[i][1] - E[j][1]) < 0) c++; return c; };
    let best = null;
    perms(skills).forEach((sk) => {
      const sx = {};
      sk.forEach((s, i) => { sx[s] = i / (sk.length - 1); });
      const groups = GROUPS.map((g) => window.TOOLS.filter((t) => g.groups.includes(t.group)).map((t, k) => {
        const own = sk.filter((s) => (ST[s] || []).includes(t.name));
        return { n: t.name, k, b: own.reduce((a, s) => a + sx[s], 0) / Math.max(1, own.length) };
      }).sort((a, b) => a.b - b.b || a.k - b.k).map((o) => o.n));
      const flat = groups.flat(), tx = {};
      flat.forEach((n, i) => { tx[n] = i / (flat.length - 1); });
      const E1 = [], E2 = [];
      jobs.forEach((j, i) => (JS[j] || []).forEach((s) => E1.push([i / Math.max(1, jobs.length - 1), sx[s]])));
      sk.forEach((s) => (ST[s] || []).forEach((t) => E2.push([sx[s], tx[t]])));
      const c = cross(E1) + cross(E2);
      if (!best || c < best.c) best = { c, skills: sk, groups };
    });
    return best;
  }
  /* The order depends on the data alone: worked out once, while the page is idle after loading, so that opening
     About never pays for its 720 trials in the click. */
  let ARRANGED = null;
  function arranged() {
    if (!ARRANGED) ARRANGED = arrange(SITE.experience.map((j) => j.at), SITE.skills.map(([s]) => s), SITE.jobSkills || {}, SITE.skillTools || {});
    return ARRANGED;
  }
  const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1200));
  idle(() => { try { if (window.SITE && window.TOOLS) arranged(); } catch (e) { /* worked out when the page opens */ } });
  // the height of the longest sentence, per width of the reading and state of the fonts (mount.reserve)
  const RESERVED = new Map();
  const low = (s) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
  // "a, b and c"; with a serial comma when an item already holds "and" ("web and apps, and AI agents");
  // two items of which one holds "and" repeat the preposition ("for visual identity and for web and apps")
  const list = (a, pre = '') => {
    if (a.length < 2) return a.join('');
    const inner = a.some((x) => / and /.test(x));
    if (a.length === 2 && inner) return `${a[0]} and ${pre ? pre + ' ' : ''}${a[1]}`;
    return a.slice(0, -1).join(', ') + (inner ? ', and ' : ' and ') + a[a.length - 1];
  };

  /* The other language: names stay the keys of the wiring (a skill is 'AI agents' everywhere), only what is shown is
     translated. French sentences need the preposition of each place and the article of each skill (fr.js, about). */
  const I18N = window.I18N, tr = I18N.t, FR = (window.FR && window.FR.about) || { chez: {}, pour: {} };
  const isFr = () => I18N.lang === 'fr';
  const et = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]);

  function mount(main, h) {
    const JS = SITE.jobSkills || {}, ST = SITE.skillTools || {};
    const jobs = SITE.experience;
    const desc = Object.fromEntries(SITE.skills);
    const ar = arranged();
    const hint = () => tr(HOVER.matches ? 'Hover over a job, a skill or a tool to see what it connects to.' : 'Tap a job, a skill or a tool to see what it connects to.');
    // jobs hang on the columns of the skills; the last one takes the columns left over
    const cols = ar.skills.length, lastSpan = Math.max(1, cols - jobs.length + 1);

    main.innerHTML = `
      <section class="page about cb" aria-labelledby="aboutTitle" style="--cols:${cols}">
        <h1 class="sr" id="aboutTitle">${tr('About Martin Gerspach')}</h1>
        <div class="cb__head">
          <p class="cb__say rise" style="--k:1">${nw(SITE.intro)}</p>
          <div class="cb__act rise" style="--k:2"><p>${esc(SITE.availability)}</p><a class="btn btn--accent" href="#contact">${tr('Get in touch')} ${h.ico('arrow')}</a></div>
        </div>
        <div class="cb__graph">
          <div class="cb__loom">
            <svg class="cb__wires" aria-hidden="true"><g class="cb__w"></g><g class="cb__lit"></g></svg>
            <div class="cb__row cb__row--jobs">
              <h2>${tr('Experience')}</h2>
              <ul>${jobs.map((j, i) => `<li${i === jobs.length - 1 && lastSpan > 1 ? ` style="--span:${lastSpan}"` : ''}><button class="cb__node" type="button" aria-pressed="false" data-k="job:${esc(j.at)}"><b>${nw(j.at)}</b><span>${nw(j.role)}, ${esc(j.when).replace(/ /g, '\u00a0')}</span></button></li>`).join('')}</ul>
            </div>
            <div class="cb__row cb__row--skills">
              <h2>${tr('What I do')}</h2>
              <ul>${ar.skills.map((s) => `<li><button class="cb__node" type="button" aria-pressed="false" data-k="skill:${esc(s)}"><b>${esc(tr(s))}</b><span>${nw(tr(desc[s]))}</span></button></li>`).join('')}</ul>
            </div>
            <div class="cb__row cb__row--tools">
              <h2>${tr('Tools')}</h2>
              <div class="cb__tools">
                ${GROUPS.map((g, i) => `<div class="cb__grp" role="group" aria-label="${tr(g.label)}"><ul class="cb__glist">${ar.groups[i].map((n) => `<li class="cb__tool">${tile(n)}<span class="cb__tname" aria-hidden="true">${esc(n)}</span></li>`).join('')}</ul><span class="cb__glabel" aria-hidden="true">${tr(g.label)}</span></div>`).join('')}
              </div>
            </div>
          </div>
          <p class="cb__read" aria-live="polite"><span class="is-hint">${hint()}</span></p>
        </div>
        <div class="cb__foot">
          <div><h2>${tr('Who I am')}</h2>${SITE.bio.map((b, i) => `<p${i ? ' class="muted"' : ''}>${nw(b)}</p>`).join('')}</div>
          <div><h2>${tr('Education')}</h2><ul class="cb__list">${SITE.education.map((x) => `<li><b>${esc(x.at)}</b><time>${esc(x.when)}</time></li>`).join('')}</ul><h2>${tr('Languages')}</h2><p>${esc(SITE.languages)}</p></div>
          <div>
            <h2>${tr('Elsewhere')}</h2>
            <ul class="links">
              ${SITE.links.map((l) => `<li><a class="lnk" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${h.ico('arrow')}</a></li>`).join('')}
              <li class="mail"><span class="mail__addr">${esc(SITE.email)}</span><button class="copy" type="button" data-copy>${h.ico('copy')}${tr('Copy')}</button></li>
            </ul>
          </div>
        </div>
        ${h.pageEnd ? h.pageEnd() : ''}
      </section>`;
    $$('[data-copy]', main).forEach((b) => b.addEventListener('click', h.copyEmail));

    const loom = $('.cb__loom', main), graph = $('.cb__graph', main), svg = $('.cb__wires', main), gw = $('.cb__w', main), gl = $('.cb__lit', main);
    const toolsRow = $('.cb__row--tools', main), read = $('.cb__read', main);
    $$('.cb__t', main).forEach((t) => { t.dataset.k = 'tool:' + t.dataset.tool; });
    const buttons = $$('[data-k]', main), node = {};
    buttons.forEach((n) => { node[n.dataset.k] = n; });

    /* edges, upper end first; level 1 = job -> skill, level 2 = skill -> tool. Each wire is drawn twice: the wire
       itself, and the light that runs along it */
    const edges = [];
    jobs.forEach((j) => (JS[j.at] || []).forEach((s) => edges.push({ a: 'job:' + j.at, b: 'skill:' + s, lv: 1 })));
    ar.skills.forEach((s) => (ST[s] || []).forEach((t) => edges.push({ a: 'skill:' + s, b: 'tool:' + t, lv: 2 })));
    edges.forEach((e) => {
      e.p = gw.appendChild(document.createElementNS(NS, 'path'));
      e.q = gl.appendChild(document.createElementNS(NS, 'path'));
      e.len = 0; e.pts = [];
    });

    /* ---------- geometry ---------- */
    /* the wires take the height the window has left once the words are set, so that the graph ends with the first
       screen, reading included; under the floor the page scrolls */
    let band = 0;
    // during a page change the sheet is mounted one window lower, its section a little more (transitions.js): the
    // graph's place is measured as if they had landed
    const lift = () => {
      let y = 0;
      for (let n = graph; n; n = n.parentElement) { const t = getComputedStyle(n).transform; if (t !== 'none') y += new DOMMatrixReadOnly(t).m42; }
      return y;
    };
    function fit() {
      if (PHONE.matches) { if (band) { band = 0; graph.style.removeProperty('--band'); } return; }
      const has = parseFloat(getComputedStyle(loom).rowGap) || 0, end = graph.getBoundingClientRect().bottom + window.scrollY - lift();
      const b = Math.round(Math.max(108, Math.min(230, has + (window.innerHeight - 4 - end) / 2)));
      if (b !== band) { band = b; graph.style.setProperty('--band', b + 'px'); }
    }
    let lastW = -1, lastH = -1, lastV = null;
    function layout(force) {
      const v = PHONE.matches;
      loom.classList.toggle('is-v', v);
      reserve();
      fit();
      const L = loom.getBoundingClientRect();
      if (!L.width) return;
      // the observer's first call repeats the mount's own layout: same box, same picture, nothing to do
      if (!force && v === lastV && Math.abs(L.width - lastW) < .5 && Math.abs(L.height - lastH) < .5) return;
      lastV = v; lastW = L.width; lastH = L.height;
      svg.setAttribute('viewBox', `0 0 ${L.width} ${L.height}`);
      svg.setAttribute('width', L.width);
      svg.setAttribute('height', L.height);
      // a hairline is only sharp in the middle of a device pixel: every run is laid on that grid
      const dpr = window.devicePixelRatio || 1, half = dpr % 2 >= 1 ? .5 / dpr : 0;
      const snapX = (x) => Math.round((x + L.left) * dpr) / dpr + half - L.left;
      const top = L.top + window.scrollY - lift(), snapY = (y) => Math.round((y + top) * dpr) / dpr + half - top;
      const box = {};
      Object.entries(node).forEach(([k, n]) => {
        const r = n.getBoundingClientRect();
        // the words of a node are shorter than its button, which fills the whole cell for the pointer
        const w = k.startsWith('tool:') ? null : [...n.children].filter((c) => c.offsetParent).map((c) => { const g = document.createRange(); g.selectNodeContents(c); return g.getBoundingClientRect(); });
        const f = (a, m) => (w ? Math[m](...w.map((x) => x[a])) : r[a]);
        const b = { l: f('left', 'min') - L.left, r: f('right', 'max') - L.left, t: r.top - L.top, b: f('bottom', 'max') - L.top };
        if (w) b.t = w[0].top - L.top;
        b.cx = (b.l + b.r) / 2; b.cy = (b.t + b.b) / 2;
        box[k] = b;
      });
      const room = v ? Math.min(...ar.groups.flat().map((n) => box['tool:' + n].l)) - Math.max(...ar.skills.map((s) => box['skill:' + s].r)) : 0;
      const big = L.width >= 1700, onGrid = getComputedStyle($('.cb__tools', loom)).display === 'grid';
      const bands = v ? [2] : [1, 2];
      // the same pitch between two wires in both bands and in both directions: what the busier band can hold
      const deep = v ? 0 : box['tool:' + ar.groups[0][0]].t - Math.max(...ar.skills.map((s) => box['skill:' + s].b)) - 9;
      const pitch = Math.max(5, Math.min(big ? 8 : 6, Math.floor((deep - (big ? 32 : 26)) / 13)));
      edges.forEach((e) => { e.off = v && e.lv === 1; if (e.off) { e.p.setAttribute('d', ''); e.q.setAttribute('d', ''); } });
      bands.forEach((lv) => {
        const own = edges.filter((e) => e.lv === lv);
        const sk = [...new Set(own.map((e) => e.a))], tk = [...new Set(own.map((e) => e.b))];
        const E = own.map((e) => [sk.indexOf(e.a), tk.indexOf(e.b)]);
        let p, r, S, T, v0, v1;
        if (v) {
          p = room >= 150 ? 6 : room >= 76 ? 4 : 3; r = room >= 150 ? 14 : 7;
          S = sk.map((k) => ({ u: snapY(box[k].cy), mid: true, lo: -14, hi: 14 }));
          T = tk.map((k) => ({ u: snapY(box[k].cy), mid: true }));
          v0 = sk.map((k) => snapX(box[k].r + 9)); v1 = tk.map((k) => box[k].l);
        } else {
          p = pitch; r = big ? 16 : 13;
          S = sk.map((k) => ({ u: snapX(box[k].l + 1), lo: 0, hi: 4 * p }));
          T = tk.map((k) => (lv === 1 ? { u: snapX(box[k].l + 1) } : { u: snapX(box[k].cx - .5), mid: true }));
          v0 = sk.map((k) => box[k].b + 9); v1 = tk.map((k) => (lv === 1 ? box[k].t - 9 : box[k].t));
        }
        const plan = route(S, T, E, p, r, DRAWN[v ? (p < 4 ? 'slim' : 'v') : lv === 1 ? 'jobs' : onGrid ? 'grid' : 'free']);
        const from = Math.max(...v0), to = Math.min(...v1);
        // the lanes sit in the middle of the band; when it is short they close up before the bends do
        const lp = plan.lanes > 1 ? Math.min(p, Math.max(2, Math.floor(((to - from - 2 * r) / (plan.lanes - 1)) * dpr) / dpr)) : p;
        const y0 = from + (to - from - (plan.lanes - 1) * lp) / 2, snap = v ? snapX : snapY;
        own.forEach((e, i) => {
          const w = plan.wires[i], g = wire(w, v0[E[i][0]], snap(y0 + w.lane * lp), v1[E[i][1]], lp, r, v);
          e.len = g.len; e.pts = g.pts;
          e.p.setAttribute('d', g.d);
          e.q.setAttribute('d', g.d);
          e.q.style.strokeDasharray = e.on && !e.grow ? 'none' : '';
        });
      });
    }

    /* ---------- what goes with a key, and how it is said ---------- */
    const skillsOf = (job) => JS[job] || [];
    function reach(k) {
      const i = k.indexOf(':'), type = k.slice(0, i), name = k.slice(i + 1);
      if (type === 'wire') { const e = edges[+name]; return { type, e, keys: new Set([e.a, e.b]), on: new Set([e]) }; }
      const all = ar.groups.flat();
      let J = [], S = [], T = [];
      if (type === 'job') { J = [name]; S = ar.skills.filter((s) => skillsOf(name).includes(s)); T = all.filter((t) => S.some((s) => (ST[s] || []).includes(t))); }
      if (type === 'skill') { S = [name]; J = jobs.map((j) => j.at).filter((j) => skillsOf(j).includes(name)); T = all.filter((t) => (ST[name] || []).includes(t)); }
      if (type === 'tool') { T = [name]; S = ar.skills.filter((s) => (ST[s] || []).includes(name)); J = jobs.map((j) => j.at).filter((j) => skillsOf(j).some((s) => S.includes(s))); }
      const keys = new Set([...J.map((x) => 'job:' + x), ...S.map((x) => 'skill:' + x), ...T.map((x) => 'tool:' + x)]);
      const on = new Set(edges.filter((e) => {
        if (!keys.has(e.a) || !keys.has(e.b)) return false;
        if (type === 'tool' && e.lv === 2) return e.b === k;
        if (type === 'job' && e.lv === 1) return e.a === k;
        return true;
      }));
      return { type, name, J, S, T, keys, on };
    }
    // in running text, a name that takes an article takes it, as in the bio: "at the World Trade Center Metz-Strasbourg"
    const named = (n) => (jobs.some((j) => j.at === n && j.the) ? 'the ' + n : n);
    const bare = (k) => k.slice(k.indexOf(':') + 1);
    function sentence(r) {
      if (isFr()) {
        const at = (n) => FR.chez[n] || 'chez ' + n, to = (s) => FR.pour[s] || low(tr(s));
        if (r.type === 'wire') return r.e.lv === 1 ? `${tr(bare(r.e.b))}, ${at(bare(r.e.a))}.` : `${bare(r.e.b)}, pour ${to(bare(r.e.a))}.`;
        const chez = r.J.map(at), pour = r.S.map(to), own = r.J.filter((n) => FR.chez[n]).map(at), rest = r.J.filter((n) => !FR.chez[n]);
        const places = (rest.length ? 'chez ' + et(rest) : '') + (rest.length && own.length ? (rest.length > 1 ? ', et ' : ' et ') : '') + et(own);
        if (r.type === 'job') { const j = jobs.find((x) => x.at === r.name); return `${chez[0].charAt(0).toUpperCase() + chez[0].slice(1)}, ${/^\d/.test(j.when) ? 'en ' : ''}${j.when}\u00a0: ${et(r.S.map((s) => low(tr(s))))}.`; }
        if (r.type === 'skill') return `${tr(r.name)} avec ${et(r.T)}${places ? `, ${places}` : ''}.`;
        return `${r.name}, pour ${et(pour)}.`;
      }
      if (r.type === 'wire') return r.e.lv === 1 ? `${bare(r.e.b)}, at ${named(bare(r.e.a))}.` : `${bare(r.e.b)}, for ${low(bare(r.e.a))}.`;
      if (r.type === 'job') { const j = jobs.find((x) => x.at === r.name); return `At ${named(j.at)}${/^\d/.test(j.when) ? ' in ' : ', '}${j.when}: ${list(r.S.map(low))}.`; }
      if (r.type === 'skill') return `${r.name} with ${list(r.T)}${r.J.length ? `, at ${list(r.J.map(named), 'at')}` : ''}.`;
      // a tool is tied to skills only: which job it served is not in the CV, so it is not said
      return `${r.name}, for ${list(r.S.map(low), 'for')}.`;
    }

    let said = hint();
    // the reading keeps the height of its longest sentence at this width, so hovering never moves the page
    // (measured once per width, in a probe out of the flow, at the reading's width: its thirty-odd sentences lie on
    // top of one another, so that a single layout gives the tallest)
    let reservedW = 0;
    function reserve() {
      const cs = getComputedStyle(read), w = Math.round(read.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
      if (w <= 0) return;
      const key = I18N.lang + '|' + w + '|' + HOVER.matches + '|' + (document.fonts ? document.fonts.status : '');
      if (!RESERVED.has(key)) {
        const probe = document.createElement('span');
        probe.setAttribute('aria-hidden', 'true');
        probe.style.cssText = `position:absolute;left:0;top:0;width:${w}px;visibility:hidden;pointer-events:none;contain:layout style;display:grid`;
        [hint(), ...Object.keys(node).map((k) => sentence(reach(k)))].forEach((t) => { const n = probe.appendChild(document.createElement('span')); n.style.gridArea = '1 / 1'; n.textContent = t; });
        read.append(probe);
        RESERVED.set(key, Math.ceil(probe.getBoundingClientRect().height));
        probe.remove();
      }
      // at the same width the reserve only grows: Onest arriving (narrower than the fallback) would pull the page up
      // under the reader's eyes; a new width starts afresh
      const prev = w === reservedW ? parseFloat(read.style.getPropertyValue('--room')) || 0 : 0;
      reservedW = w;
      read.style.setProperty('--room', Math.max(prev, RESERVED.get(key)) + 'px');
    }
    function say(t, isHint) {
      if (t === said) return;
      said = t;
      const n = document.createElement('span');
      n.textContent = t;
      if (isHint) n.className = 'is-hint';
      if (RM.matches || !read.lastElementChild) { read.replaceChildren(n); return; }
      [...read.children].forEach((c) => c.classList.add('is-out'));
      n.classList.add('is-in');
      read.append(n);
      n.getBoundingClientRect();
      n.classList.remove('is-in');
      setTimeout(() => { [...read.children].forEach((c) => { if (c !== read.lastElementChild) c.remove(); }); }, 260);
    }

    // while something is lit and the graph goes on under the window, the reading holds to the window's edge
    let holdEnd = null;
    function hold(on) {
      if (holdEnd) { holdEnd.cancel(); holdEnd = null; }
      if (on) { graph.classList.add('is-said'); return; }
      if (!graph.classList.contains('is-said')) return;
      const off = () => { holdEnd = null; graph.classList.remove('is-said'); };
      if (RM.matches || graph.getBoundingClientRect().bottom <= window.innerHeight + 2) { off(); return; }
      holdEnd = read.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'linear' });
      holdEnd.finished.then(off, () => {});
    }

    /* ---------- the light ----------
       It leaves the node in focus as one front: every wire of the bundle is lit at the same distance, the near targets
       are reached first. A node passes it on when it receives it. A change of focus never waits for it: what is
       still lit stays, what is not fades, and the new front starts at once. */
    const POW = 2.4, front = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), POW), when = (y) => 1 - Math.pow(1 - Math.min(1, y), 1 / POW);
    const running = new Set();
    let raf = 0;
    // the lit part of a wire, from a to b along it (the dash starts with an empty one)
    const dash = (p, a, b, len) => { p.style.strokeDasharray = `0 ${a.toFixed(1)} ${Math.max(0, b - a).toFixed(1)} ${(len + 9).toFixed(1)}`; };
    function tick(now) {
      running.forEach((g) => {
        const s = g.D * front((now - g.t0) / g.T), e = g.e;
        if (now >= g.t0 + g.T || s >= (g.from ? e.len : g.D)) { g.p.style.strokeDasharray = 'none'; if (e.grow === g) e.grow = null; running.delete(g); return; }
        dash(g.p, g.from < 0 ? 0 : g.from > 0 ? Math.max(0, e.len - s) : Math.max(0, g.c - s), g.from < 0 ? s : g.from > 0 ? e.len : Math.min(e.len, g.c + s), e.len);
      });
      raf = running.size ? requestAnimationFrame(tick) : 0;
    }
    function run(g, again) {
      running.add(g);
      if (!again) dash(g.p, g.from < 0 ? 0 : g.from > 0 ? g.e.len : g.c, g.from < 0 ? 0 : g.from > 0 ? g.e.len : g.c, g.e.len);
      if (!raf) raf = requestAnimationFrame(tick);
    }
    /* sends a front along wires that leave the same node: from -1 = from their upper end, 1 = from their lower end */
    function send(list, from, t0, T, on) {
      const D = Math.max(1, ...list.map((e) => e.len));
      const time = T(D);
      list.forEach((e) => on(e, { e, from, t0, T: time, D }));
      return (e) => t0 + time * when(e.len / D);     // when the front reaches the far end of a wire
    }

    /* ---------- state ---------- */
    let shown = null, pinned = null, R = null;
    function paint() {
      loom.classList.toggle('is-focus', !!shown);
      buttons.forEach((n) => {
        n.classList.toggle('is-lit', !!R && R.keys.has(n.dataset.k));
        n.classList.toggle('is-off', !!R && !R.keys.has(n.dataset.k));
      });
      $$('.cb__grp', loom).forEach((g) => {
        const has = R && $$('.cb__t', g).some((t) => R.keys.has(t.dataset.k));
        g.classList.toggle('is-off', !!R && !has);
      });
    }
    function show(k, at) {
      if (k === shown) return;
      shown = k;
      R = k ? reach(k) : null;
      paint();
      say(R ? sentence(R) : hint(), !R);
      hold(!!R);
      const now = performance.now(), fresh = [];
      edges.forEach((e) => {
        const on = !!R && R.on.has(e);
        e.q.classList.toggle('is-near', on && (R.type === 'wire' || e.a === k || e.b === k));
        if (on && !e.on) {
          // a wire whose light was still fading out is simply lit again, from where it had stopped
          if (e.offAt && now - e.offAt < 140) { if (e.grow) { e.grow.t0 += now - e.offAt; run(e.grow, true); } }
          else fresh.push(e);
        }
        if (!on && e.on) { e.offAt = now; if (e.grow) running.delete(e.grow); }
        e.on = on;
        e.q.classList.toggle('is-on', on);
      });
      if (!R || !fresh.length) return;
      if (RM.matches) { fresh.forEach((e) => { e.q.style.strokeDasharray = 'none'; e.grow = null; }); return; }
      const start = (e, g) => { if (!fresh.includes(e) || e.off) return; g.p = e.q; e.grow = g; run(g); };
      const near = (D) => Math.min(560, 260 + D * .26), far = (D) => Math.min(460, 240 + D * .24);
      const on = [...R.on];
      if (R.type === 'wire') { const e = R.e, c = Math.min(e.len, Math.max(0, at || 0)); start(e, { e, from: 0, c, t0: now, T: 320, D: Math.max(c, e.len - c) }); return; }
      const down = on.filter((e) => e.a === k), up = on.filter((e) => e.b === k);
      if (down.length) {
        const reached = send(down, -1, now, near, start);
        if (R.type === 'job') down.forEach((n) => { const l = on.filter((e) => e.a === n.b); if (l.length) send(l, -1, reached(n), far, start); });
      }
      if (up.length) {
        const reached = send(up, 1, now, near, start);
        if (R.type === 'tool') up.forEach((n) => { const l = on.filter((e) => e.b === n.a); if (l.length) send(l, 1, reached(n), far, start); });
      }
    }

    /* ---------- pointing, touching, typing ----------
       The rows are paved with their nodes, so that going from one to the next never falls into a gap; leaving the
       graph waits a moment before the light goes out. */
    const tag = Tag(toolsRow);
    let gone = 0;
    const stay = () => clearTimeout(gone);
    const go = (k, at) => {
      stay();
      show(k, at);
      const t = k && k.startsWith('tool:') ? node[k] : null;
      buttons.forEach((b) => b.classList.toggle('is-on', b === t));
      $$('.cb__grp', loom).forEach((g) => g.classList.toggle('is-named', !!t && !PHONE.matches && g.contains(t)));
      if (t && !PHONE.matches) tag.show(t); else tag.hide();
    };
    const leave = (d = 170) => { stay(); gone = setTimeout(() => go(pinned), d); };
    const pin = (k) => { pinned = k; buttons.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.k === pinned))); };
    const keyAt = (n) => { const b = n && n.closest ? n.closest('[data-k]') : null; return b && loom.contains(b) ? b.dataset.k : null; };

    loom.addEventListener('pointerover', (e) => {
      const k = e.pointerType === 'mouse' ? keyAt(e.target) : null;
      if (!k) return;
      drop();
      // the first node answers at once; from one to another, the ones only crossed on the way stay quiet
      if (!shown || k === shown) go(k); else { stay(); gone = setTimeout(() => go(k), 55); }
    });
    loom.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse' && keyAt(e.target) && !keyAt(e.relatedTarget)) leave(); });
    loom.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { drop(); leave(); } });

    /* following one wire: the pointer rests on it for a moment (crossing the band on the way to a node lights nothing) */
    let cand = -1, dwell = 0;
    const drop = () => { clearTimeout(dwell); cand = -1; };
    loom.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || PHONE.matches || keyAt(e.target)) return;
      const L = loom.getBoundingClientRect(), x = e.clientX - L.left, y = e.clientY - L.top;
      let best = 7, at = 0, hit = -1;
      edges.forEach((w, i) => { if (w.off || !w.len) return; const n = nearest(w.pts, x, y); if (n.d < best) { best = n.d; at = n.at; hit = i; } });
      if (hit < 0) { if (cand >= 0 || (shown && shown !== pinned && !gone)) leave(); drop(); return; }
      if (hit === cand) return;
      drop();
      cand = hit;
      dwell = setTimeout(() => { if (cand === hit) go('wire:' + hit, at); }, 90);
    });

    buttons.forEach((b) => {
      const k = b.dataset.k;
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) go(k); });
      // the focus going to another node hands the light over: back to the pinned one only otherwise
      b.addEventListener('blur', (e) => { if (!keyAt(e.relatedTarget) && shown === k && shown !== pinned) leave(0); });
      b.addEventListener('click', () => { const off = pinned === k; pin(off ? null : k); if (off && !HOVER.matches) go(null); else go(k); });
    });
    // one Tab stop for the marks, arrows move between them (Home, End)
    const marks = $$('.cb__t', main);
    marks.forEach((t, i) => { t.tabIndex = i ? -1 : 0; });
    toolsRow.addEventListener('keydown', (e) => {
      const i = marks.indexOf(e.target), keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -1e3, End: 1e3 };
      if (i < 0 || !(e.key in keys)) return;
      e.preventDefault();
      const j = Math.max(0, Math.min(marks.length - 1, i + keys[e.key]));
      marks.forEach((x, n) => { x.tabIndex = n === j ? 0 : -1; });
      marks[j].focus();
    });
    const onKey = (e) => { if (e.key === 'Escape' && (pinned || shown)) { pin(null); go(null); } };
    document.addEventListener('keydown', onKey);
    // a click or a tap beside the graph's nodes lets the pinned one go
    const onDown = (e) => { if (pinned && !keyAt(e.target) && !e.target.closest('a, button')) { pin(null); leave(0); } };
    document.addEventListener('click', onDown);

    /* ---------- entrance ----------
       Arriving by a page change, the sheet brings the texts and the marks: the wires wait under it and draw
       themselves once it has landed (mg:reveal). Arriving directly, the whole graph draws itself, after the
       intro if one is playing. Nothing moves under reduced motion. */
    const ease = 'cubic-bezier(.22,1,.36,1)';
    function entrance(full) {
      loom.classList.remove('is-pre');
      if (RM.matches || loom.getBoundingClientRect().top > innerHeight * .8) return;
      const row = (sel) => $$(sel, main);
      if (full) {
        const fade = (n, delay, y = 8) => n.animate([{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 640, delay, easing: ease, fill: 'backwards' });
        row('.cb__row--jobs .cb__node').forEach((n, i) => fade(n, 60 + i * 45));
        row('.cb__row--skills .cb__node').forEach((n, i) => fade(n, 340 + i * 45));
        row('.cb__t').forEach((n, i) => fade(n, 760 + i * 16, 6));
        row('.cb__glabel').forEach((n, i) => fade(n, 900 + i * 60, 4));
        fade(read, 1100, 4);
      }
      const now = performance.now(), t1 = full ? 200 : 0, T = (D) => Math.min(1150, 620 + D * .5);
      const go1 = (e, g) => { if (e.off) return; g.p = e.p; run(g); };
      const by = (lv) => { const m = new Map(); edges.filter((e) => e.lv === lv && !e.off).forEach((e) => { if (!m.has(e.a)) m.set(e.a, []); m.get(e.a).push(e); }); return [...m.values()]; };
      by(1).forEach((l, i) => send(l, -1, now + t1 + i * 60, T, go1));
      by(2).forEach((l, i) => send(l, -1, now + (PHONE.matches ? t1 : t1 + 420) + i * 50, T, go1));
    }
    let onReveal = null, waitObs = null, revealTimer = 0;
    layout(true);
    if (!RM.matches && !h.still) {      // (still: the same page in the other language, already drawn)
      if (main.classList.contains('tr-own')) {
        loom.classList.add('is-pre');
        onReveal = () => { clearTimeout(revealTimer); document.removeEventListener('mg:reveal', onReveal); onReveal = null; entrance(false); };
        document.addEventListener('mg:reveal', onReveal);
        revealTimer = setTimeout(() => onReveal && onReveal(), 4000);   // never left without its wires
      } else if (main.classList.contains('is-waiting')) {
        loom.classList.add('is-pre');
        waitObs = new MutationObserver(() => { if (!main.classList.contains('is-waiting')) { waitObs.disconnect(); waitObs = null; entrance(true); } });
        waitObs.observe(main, { attributes: true, attributeFilter: ['class'] });
      } else entrance(true);
    }

    const ro = new ResizeObserver(() => layout(false));
    ro.observe(loom);
    // a height that changes alone does not resize the graph: the band is worked out again (never on a phone, whose
    // address bar comes and goes)
    const onResize = () => { if (!PHONE.matches) fit(); };
    addEventListener('resize', onResize);
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (loom.isConnected) layout(true); });
    const onPhone = () => { go(pinned); layout(true); };
    PHONE.addEventListener('change', onPhone);
    return () => {
      ro.disconnect();
      removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
      running.clear();
      stay(); drop();
      tag.destroy();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onDown);
      PHONE.removeEventListener('change', onPhone);
      if (onReveal) document.removeEventListener('mg:reveal', onReveal);
      clearTimeout(revealTimer);
      if (waitObs) waitObs.disconnect();
    };
  }

  window.AboutPage = { mount };
})();
