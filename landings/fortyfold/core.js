/* State, sentences, sums. No drawing here. Every figure comes from prices.js. */
(() => {
  /* the quotes of a country never change: they are worked out once */
  const F = window.FF, once = (f, m = {}) => (d) => (m[d.id] ??= f(d)), forty = once(F.quotes), P = { ...F, quotes: (d) => forty(d).slice(), best: once(F.best), home: once(F.home), alert: once(F.alert) };
  const T = window.FF_COPY, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ask = new URLSearchParams(location.search), keep = { get: (k) => { try { return sessionStorage.getItem('ff.' + k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem('ff.' + k, v); } catch {} } };
  /* the upright telephone has its own composition, in the styles, the pictures and the scripts */
  const phone = matchMedia('(max-width: 559px), (max-width: 700px) and (min-height: 481px)');
  const lying = matchMedia('(max-height: 480px) and (min-width: 560px)'), tall = matchMedia('(max-width: 559px), (max-width: 700px) and (min-height: 481px), (max-aspect-ratio: 1/1)'); // the telephone on its side; every screen that stands
  const S = { lang: ask.get('lang') || keep.get('lang') || 'en', to: ask.get('to') || keep.get('to') || 'fr', sort: 'shelf', pick: null };
  if (!T[S.lang]) S.lang = 'en';
  if (!P.dests.some((d) => d.id === S.to)) S.to = 'fr';
  const dest = () => P.dests.find((d) => d.id === S.to), C = () => T[S.lang];
  Object.defineProperty(window.FF_COPY, 'locale', { get: () => (S.lang === 'fr' ? 'fr' : 'en') }); // prices.js reads it
  const t = (k, v = {}) => (C()[k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '')
    .replace(S.lang === 'fr' ? /(^|[^\wà-ÿ])(à|de)([ \u00a0])Le /g : /$^/, (_, a, b, c) => a + (b === 'à' ? 'au' : 'du') + c).replace(S.lang === 'fr' ? /\b([Dd]|[Qq]u)e (?=[AEIOUYÀÂÉÈÊÎÔÛ][a-zà-ÿ])/g : /$^/, '$1\u2019'); // d’Osaka, qu’Aarhus, au Cap: one place for every sentence that names a town
  const city = (o) => C()['city.' + o.id] ?? o.city, country = (o) => C()['country.' + o.id] ?? o.country;
  /* prices are written by prices.js: the buyer's in their currency, the price of a shop with the code of its own */
  const money = (v, cur = dest().cur, dec = 2) => P.money(v, cur, dec), coded = (v, cur) => P.money(v, cur, 'auto', true);
  const round = (v, cur = dest().cur) => money(Math.round(v), cur, 0), diff = (v) => (v > 0 ? '+\u00a0' : v < 0 ? '\u2212\u00a0' : '') + money(Math.abs(v));

  /* facts of the current country, used by the static sentences: <span data-t="key"> */
  function facts() {
    const d = dest(), b = P.best(d), h = P.home(d), a = P.alert(d), save = Math.round(h.total - b.total);
    return { city: city(b.offer), country: country(b.offer), nowExact: a.now, there: t('in.' + d.id), home: city(d), homeland: t('dest.' + d.id), total: money(b.total), round: round(b.total), now: round(a.now), save: round(save),
      sticker: money(b.sticker, b.offer.cur, 0), n: b.days, fee: money(3, d.cur, 0), zero: money(0, d.cur, 0), target: round(a.target), low: round(a.low), less: round(Math.round(a.now) - Math.round(a.low)), ago: a.ago, sheet: t('sheet.to', { home: city(d) }) };
  }
  /* the forty offers in the order of the visitor */
  const order = (sort = S.sort, d = dest()) => { const k = sort === 'door' ? 'total' : 'shelf'; return P.quotes(d).sort((a, b) => a[k] - b[k]); };
  const far = (q) => !q.home && !q.union; // far: outside the union of the buyer
  const nth = () => P.quotes(dest()).sort((a, b) => a.shelf - b.shelf).findIndex((q) => q.offer.id === P.best(dest()).offer.id) + 1;
  const picked = () => P.quotes(dest()).find((q) => q.offer.id === S.pick) ?? P.best(dest());
  /* the sum in three lines, then line by line: [sentence, amount]. Both make the total, to the cent */
  function sum(q) {
    const a = q.home ? Math.round(q.shelf / (1 + q.rate) * 100) / 100 : q.goods, v = Math.round((q.total - a - q.ship) * 100) / 100;
    return [[t(q.home ? 'three.home' : q.off ? 'three.net' : q.offer.tax === 0 ? 'three.free' : 'three.kept', { price: coded(q.sticker, q.offer.cur) }), money(a)], [t(far(q) ? 'sum.ship.far' : 'sum.ship', { home: city(q.dest) }), diff(q.ship)], [t(q.fee || q.duty ? 'three.vatfee' : 'three.vat'), diff(v)]];
  }
  const steps = (q) => { const a = q.home ? q.shelf / (1 + q.rate) : q.goods; return [a, a + q.ship, q.total]; }; // the amount reached after each of the three
  function lines(q) {
    const c = q.offer.cur, r = [[q.home ? t('sum.home') : t('sum.shelf', { price: coded(q.sticker, c) }), money(q.shelf), '']];
    if (q.home) return r;
    r.push(q.off ? [t(q.union ? 'sum.off.union' : 'sum.off', { rate: P.pct(q.offer.tax) }), diff(-q.off), 'less'] : [t(q.offer.tax === 0 ? 'sum.off.none' : 'sum.off.kept'), money(0), 'nil']);
    r.push([t(q.union ? 'sum.ship' : 'sum.ship.far', { home: city(q.dest) }), diff(q.ship), '']);
    r.push(q.union ? [t('sum.union'), money(0), 'nil'] : [t('sum.duty', { rate: P.pct(q.dutyRate) }), money(q.duty), 'nil']);
    if (q.fee) r.push([t('sum.fee'), diff(q.fee), '']);
    r.push([t('sum.vat', { rate: P.pct(q.rate) }), diff(q.vat), '']);
    return r;
  }
  const days = (q) => t(q.days > 1 ? 'days.n' : 'days.1', { n: q.days, home: city(q.dest) });
  const verdict = (q) => { const g = q.total - P.home(dest()).total, v = { diff: round(Math.abs(g)), home: city(dest()) }; return q.home ? t('app.home', v) : t(g < 0 ? 'app.less' : 'app.more', v); };
  /* the offer once you ask to see it: who is paid, and when. No shop exists behind it. Inside the union the shop charges the VAT; from elsewhere the carrier brings it */
  const recap = (q) => { const c = q.offer.cur, shop = q.home || q.union ? q.total - q.ship : q.goods, there = c === dest().cur ? money(shop, c) : coded(q.sticker * shop / q.shelf, c); return [[t('go.shop'), there], ...(q.home ? [] : [[t(q.union ? 'go.ship' : 'go.carrier'), money(q.total - shop)]]), [t('sheet.to', { home: city(q.dest) }), money(q.total)]]; };
  /* the sum in one short sentence, on the chosen line of the list */
  const why = (q, shelf = S.sort === 'shelf') => { const [[, net]] = sum(q); return q.home ? t('row.home') : shelf ? t('row.shelf', { total: money(q.total) }) : t('row.why', { net, rest: money(q.total - q.goods) }); };
  /* what people type for a price: 299.50, 299,50, 1,200, 1 200, 1.200,50, €299. The last mark followed by one or two figures is for the cents, by three for the thousands */
  function read(text) {
    const s = String(text).replace(/[€£$\s\u00a0\u202f'\u2019]|euros?|pounds?|livres?|dollars?|EUR|GBP|USD/gi, ''), m = /^(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d{1,2})?)?$/.exec(s); if (!m) return NaN; return Number(m[1].replace(/[.,]/g, '') + '.' + (m[2] || 0));
  }

  /* one change, one event */
  const subs = [];
  const on = (f) => { subs.push(f); }, tell = (what) => { say(); subs.forEach((f) => f(what)); };
  function set(v) { const what = Object.keys(v); if (what.every((k) => S[k] === v[k])) return; Object.assign(S, v); if ('to' in v) { S.pick = null; keep.set('to', v.to); } if ('lang' in v) keep.set('lang', v.lang); tell(what); }
  function say() {
    document.documentElement.lang = S.lang; const f = facts();
    $$('[data-t]').forEach((e) => { const s = t(e.dataset.t, f); if (e.textContent !== s) e.textContent = s; });
    $$('[data-t-attr]').forEach((e) => e.dataset.tAttr.split(';').forEach((p) => { const [a, k] = p.split(':'); e.setAttribute(a, t(k, f)); }));
    $$('select[data-to]').forEach((s) => { [...s.options].forEach((o) => { o.textContent = t('dest.' + o.value); }); s.value = S.to; });
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    document.documentElement.classList.remove('wait'); document.title = t('title'); $('meta[name=description]').content = t('desc');
  }

  /* tab lists and radio groups: arrows move, one stop in the page order, a marker that slides on transform only */
  function bar(root, get, put) {
    const B = $$('button', root), mark = $('.mark', root), radio = root.getAttribute('role') === 'radiogroup', att = radio ? 'aria-checked' : 'aria-selected';
    const draw = (still) => { const v = get(); B.forEach((b) => { const y = b.dataset.v === v; b.setAttribute(att, String(y)); b.tabIndex = y ? 0 : -1; if (y && mark && !radio) { mark.style.transition = still ? 'none' : ''; mark.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth / 100})`; } }); };
    B.forEach((b, i) => { b.addEventListener('click', () => put(b.dataset.v)); b.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key], j = e.key === 'Home' ? 0 : e.key === 'End' ? B.length - 1 : k ? (i + k + B.length) % B.length : -1; if (j < 0) return; e.preventDefault(); B[j].focus(); put(B[j].dataset.v); }); });
    new ResizeObserver(() => draw(true)).observe(root); document.fonts?.ready.then(() => draw(true)); return draw;
  }
  /* rows change places: they glide from where they are, even in the middle of a move */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function glide(items, change, ms = 320, axis = 'Y') {
    const was = new Map(items().map((e) => [e, e.getBoundingClientRect()])); change();
    if (calm.matches) return;
    items().forEach((e) => { const a = was.get(e); e.getAnimations().forEach((x) => x.id === 'glide' && x.cancel()); const b = e.getBoundingClientRect(), dx = a ? a.left - b.left : 0, dy = a ? a.top - b.top : 0; if (!a || (!dx && !dy)) return; e.animate([{ transform: `translate(${axis === 'Y' ? 0 : dx}px,${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.7,.1,1)' }).id = 'glide'; });
  }
  document.addEventListener('change', (e) => { if (e.target.matches('select[data-to]')) set({ to: e.target.value }); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) set({ lang: b.dataset.lang }); });
  window.Core = { P, S, $, $$, t, set, on, say, tell, dest, facts, order, nth, picked, sum, steps, lines, verdict, days, recap, why, phone, lying, tall, read, money, coded, round, city, country, bar, glide, calm };
})();
