/* The list, the sheet that takes its place on a telephone, the questions, the link that leads to the alert. */
(() => {
  const K = window.Core, { P, S, $, $$, t } = K, T = K.phone;

  /* the title says which prices are in order. Its two sentences share one place: the words they have in common stay, the others change with the order */
  const [one, two] = $$('.turns > span'), bare = (x) => x.replace(/[,\u00a0 ]+$/, '');
  function title() {
    const a = t('a.cmp.h.shelf'), b = t('a.cmp.h'), A = a.split(' '), B = b.split(' '); let n = 0; while (n < A.length && n < B.length && bare(A[n]) === bare(B[n])) n++;
    const put = (same) => { for (const [e, x] of [[one, a], [two, b]]) { $('.same', e).textContent = same; $('.own', e).textContent = x.slice(same.length); } }, box = (e) => [...$('.same', e).getClientRects()].map((q) => [q.left, q.top, q.width].map(Math.round)).join();
    put(bare(A.slice(0, n).join(' '))); if (box(one) !== box(two)) put(''); one.ariaHidden = String(S.sort === 'door'); two.ariaHidden = String(S.sort !== 'door'); // on a narrow screen the two sentences may turn elsewhere: then they change whole
  }

  /* forty rows, each at its place by a transform; the window shows five. One price only: the one the order follows */
  const ol = $('.rows'), node = new Map(), view = $('.view'), split = $('.split'), list = $('.list'), panel = $('.sheet'); let first = 0, SEEN = 5, open = false, shown = 0; // shown: the order that the rows are in, 0 the shelf, 1 the door
  function item(q) { // on a telephone one tap chooses the offer and opens it
    const id = q.offer.id; if (node.has(id)) return node.get(id);
    const li = document.createElement('li'); li.dataset.id = id; li.innerHTML = '<button type="button" class="row"><span class="who"><b></b><i></i></span><span class="num"></span><span class="why"></span><svg viewBox="0 0 9 14" aria-hidden="true"><path d="M1.5 1.5L7 7l-5.500 5.500"/></svg></button>';
    $('button', li).addEventListener('click', () => { K.set({ pick: id }); if (T.matches) sheet(true, true); }); node.set(id, li); return li;
  }
  function fill() {
    const rows = K.order(shown ? 'door' : 'shelf'), at = rows.findIndex((q) => q.offer.id === K.picked().offer.id), now = K.picked().offer.id, held = document.activeElement, door = !!shown; ranks = null;
    rows.forEach((q, i) => {
      const li = item(q), b = $('button', li), o = q.offer, own = K.city(o) === K.country(o), num = $('.num', li);
      $('b', li).textContent = K.city(o); $('i', li).textContent = own ? '' : K.country(o); num.textContent = K.money(door ? q.total : q.shelf); $('.why', li).textContent = i === at ? K.why(q, !shown) : ''; li.classList.toggle('now', i === at); li.classList.toggle('past', i > at);
      b.setAttribute('aria-pressed', String(o.id === now)); b.setAttribute('aria-label', `${own ? '' : K.city(o) + ', '}${K.country(o)}. ${t('col.shelf')} ${K.money(q.shelf)}. ${t('col.door')} ${K.money(q.total)}.${T.matches && i === at ? ` ${K.why(q, !shown)}. ${t('more')}.` : ''}`);
      li.style.setProperty('--i', i); li._i = i; if (ol.children[i] !== li) ol.insertBefore(li, ol.children[i] || null);
    });
    if (held && held !== document.activeElement && ol.contains(held)) held.focus({ preventScroll: true });
  }
  function turn(to) { // the list shows a few offers around the one chosen; the others leave the tab order
    SEEN = +getComputedStyle(ol).getPropertyValue('--seen') || 5; first = Math.min(40 - SEEN, Math.max(0, to)); ol.style.setProperty('--first', first);
    [...ol.children].forEach((li) => { li.inert = li._i < first || li._i >= first + SEEN; });
  }
  const follow = () => { const i = node.get(K.picked().offer.id)._i; turn(i < first ? i : i >= first + SEEN ? i - SEEN + 1 : first); };
  ol.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; const li = e.target.closest('li'), to = li && ol.children[li._i + d]; if (!to) return; e.preventDefault(); if (to._i < first) turn(to._i); else if (to._i >= first + SEEN) turn(first + 1); $('button', to).focus({ preventScroll: true }); });

  /* the order changes with the place in the page (stage.js): i goes from 0, the shelf, to 1, the door. Each row goes from its place to the next one, opaque, over the others. Whoever leaves the five goes out by the side of its new rank, whoever comes in arrives from the side of the old one */
  let ranks = null, trip = null, last = null; const mark = $('.sort .mark');
  function journey() {
    ranks ??= ['shelf', 'door'].map((k) => new Map(K.order(k).map((q, i) => [q.offer.id, i]))); const now = K.picked().offer.id, css = getComputedStyle(ol), row = parseFloat(css.getPropertyValue('--row')), more = parseFloat(css.getPropertyValue('--more')) || 0, from = ranks.map((m) => Math.max(0, m.get(now) - SEEN + 1));
    const y = (id, k) => { const i = ranks[k].get(id), n = i - from[k]; return n < 0 ? -1 : n >= SEEN ? 1 : { y: n * row + (i > ranks[k].get(now) ? more : 0) }; }, all = [...ol.children].map((li) => ({ li, num: $('.num', li), why: $('.why', li), at: [y(li.dataset.id, 0), y(li.dataset.id, 1)] })).filter((m) => m.at.some((a) => a.y !== undefined));
    for (const k of [0, 1]) { const out = all.filter((m) => m.at[k].y === undefined).sort((a, b) => a.at[1 - k].y - b.at[1 - k].y), up = out.filter((m) => m.at[k] < 0), low = out.filter((m) => m.at[k] > 0); up.forEach((m, i) => { m.at[k] = { y: -row * (up.length - i) - more }; }); low.forEach((m, i) => { m.at[k] = { y: SEEN * row + more + i * row }; }); }
    return { all, row, more, now };
  }
  function place(i) {
    if (i === last) return; last = i; const s = i >= .5 ? 1 : 0, k = i * i * (3 - 2 * i), busy = i > 0 && i < 1;
    mark.style.transform = `translateX(${(k * 100).toFixed(2)}%)`;
    if (busy || s !== shown) ol.classList.add('cut'); if (s !== shown) { shown = s; fill(); turn(0); follow(); }
    if (!busy) { if (trip) for (const m of trip.all) { m.li.style.translate = m.num.style.opacity = m.why.style.opacity = ''; m.li.classList.remove('out'); } trip = null; void ol.offsetWidth; requestAnimationFrame(() => { if (!trip) ol.classList.remove('cut'); }); return; }
    if (!trip) { trip = journey(); for (const m of trip.all) { m.li.classList.add('out'); m.li.getAnimations().forEach((a) => a.id === 'swap' && a.cancel()); } }
    const ink = Math.max(0, 1 - i / .4, (i - .6) / .4).toFixed(3); for (const m of trip.all) { const n = m.li._i, base = (n - first) * trip.row + (n > node.get(trip.now)._i ? trip.more : 0); m.li.style.translate = `0 ${(m.at[0].y + (m.at[1].y - m.at[0].y) * k - base).toFixed(1)}px`; m.num.style.opacity = m.why.style.opacity = ink; }
  }
  const again = () => { if (trip) { const i = last; for (const m of trip.all) { m.li.style.translate = ''; m.li.classList.remove('out'); } trip = null; last = null; place(i); } }; // a choice in the middle of the change
  K.list = { place };

  /* the country changes: the rows go to their new place in the same way, once */
  function swap(change) {
    if (K.calm.matches || !view.offsetHeight || view.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false) return change();
    const top = (li) => li.getBoundingClientRect().top - view.getBoundingClientRect().top, H = view.offsetHeight, was = new Map([...ol.children].map((li) => [li, { y: li.inert ? null : top(li), i: li._i }])), old = first; ol.classList.add('cut'); for (const li of ol.children) { li.classList.remove('out'); li.getAnimations().forEach((a) => a.id === 'swap' && a.cancel()); }
    change(); const row = ol.children[SEEN - 1].offsetHeight, all = [...ol.children], side = { a: 0, b: 0, c: 0, d: 0 }, edge = (up, k) => (side[k]++, up ? -row * side[k] : H + row * (side[k] - 1));
    for (const li of all) {
      const w = was.get(li), y = top(li); let a = w.y, b = y; if (li.inert && a === null) continue; if (a === null) a = edge(w.i < old, w.i < old ? 'a' : 'b'); else if (li.inert) { b = edge(li._i < first, li._i < first ? 'c' : 'd'); li.classList.add('out'); }
      const m = li.animate([{ translate: `0 ${a - y}px` }, { translate: `0 ${b - y}px` }], { duration: 600, easing: 'cubic-bezier(.45,0,.12,1)' }); m.id = 'swap'; m.onfinish = () => li.classList.remove('out');
    }
    void ol.offsetWidth; requestAnimationFrame(() => ol.classList.remove('cut'));
  }

  /* all forty shops, in the order of the moment: a panel over the comparison, never a list that scrolls inside the page */
  const every = document.createElement('button'); every.type = 'button'; every.className = 'every'; every.dataset.t = 'every'; every.setAttribute('aria-haspopup', 'dialog'); $('.under').append(every);
  const book = document.createElement('dialog'), COL = () => Math.round(40 / (+getComputedStyle(book).getPropertyValue('--cols') || 1)); book.className = 'book'; book.setAttribute('aria-labelledby', 'book-h'); book.innerHTML = '<div class="bk-top"><h3 id="book-h" data-t="every"></h3><p></p><button type="button" class="bk-x" data-t="close"></button></div><ol class="bk-rows"></ol>'; $('.win').append(book);
  const page = $('.bk-rows', book); K.book = () => {
    const mine = K.picked().offer.id, door = S.sort === 'door', r = $('.win').getBoundingClientRect(), roof = $('.top').offsetHeight + 8, h = Math.min(r.height, innerHeight - roof - 8); $('p', book).textContent = t((T.matches ? 'col.' : 'sort.') + S.sort);
    book.style.cssText = `--l:${r.left}px;--t:${Math.min(Math.max(r.top, roof), innerHeight - h - 8)}px;--w:${r.width}px;--h:${h}px`;
    page.replaceChildren(...K.order().map((q) => { const li = document.createElement('li'), o = q.offer, own = K.city(o) === K.country(o); li.innerHTML = '<button type="button" class="row"><span class="who"><b></b><i></i></span><span class="num"></span></button>'; $('b', li).textContent = K.city(o); $('i', li).textContent = own ? '' : K.country(o); $('.num', li).textContent = K.money(door ? q.total : q.shelf); li.classList.toggle('now', o.id === mine); const b = li.firstChild; b.dataset.id = o.id; b.setAttribute('aria-pressed', String(o.id === mine)); return li; }));
    book.showModal(); const now = $('[aria-pressed="true"]', page); now.focus({ preventScroll: true }); page.scrollTop = now.parentNode.offsetTop - page.offsetTop - page.clientHeight / 2 + now.offsetHeight / 2;
  };
  every.addEventListener('click', () => K.book()); $('.bk-x', book).addEventListener('click', () => book.close());
  book.addEventListener('click', (e) => { const b = e.target.closest('.row'); if (b) { book.close(); K.set({ pick: b.dataset.id }); } else if (e.target === book) book.close(); });
  book.addEventListener('keydown', (e) => { const B = $$('.row', page), i = B.indexOf(document.activeElement), n = COL(), to = { ArrowDown: i + 1, ArrowUp: i - 1, ArrowRight: n < 40 ? i + n : i + 1, ArrowLeft: n < 40 ? i - n : i - 1, PageDown: i + 10, PageUp: i - 10, Home: 0, End: 39 }[e.key]; if (to === undefined) return; e.preventDefault(); if (i < 0) B[0].focus(); else if (to >= 0 && to < 40) B[to].focus(); else if (e.key.startsWith('Page')) B[to < 0 ? 0 : 39].focus(); });
  for (const k of ['wheel', 'touchmove']) book.addEventListener(k, (e) => { if (!page.contains(e.target) || page.scrollHeight <= page.clientHeight + 1) e.preventDefault(); }, { passive: false }); // the page behind stays where it is
  addEventListener('resize', () => { if (book.open && !T.matches) book.close(); });

  /* on a telephone the offer slides over the list, in the same place, and goes back under the finger */
  function sheet(y, focus) {
    open = y; const small = T.matches; split.classList.toggle('slid', small && y); split.style.removeProperty('--pull'); panel.inert = small && !y; list.inert = small && y;
    if (y && focus && small) { const low = split.getBoundingClientRect().bottom - innerHeight; if (low > 0) scrollBy({ top: low, behavior: K.calm.matches ? 'instant' : 'smooth' }); } // all of the offer in view, its button under the thumb
    if (focus && small) (y ? $('.back') : $('button', node.get(K.picked().offer.id))).focus({ preventScroll: true });
  }
  let from = null, pull = 0;
  panel.addEventListener('pointerdown', (e) => { if (T.matches && e.pointerType !== 'mouse' && !e.target.closest('input')) { from = [e.clientX, e.clientY, 0]; pull = 0; } });
  panel.addEventListener('pointermove', (e) => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (!from[2]) { if (Math.abs(y) > 10) { from = null; return; } if (x < 10) return; from[2] = 1; panel.setPointerCapture(e.pointerId); split.classList.add('pulled'); } pull = Math.max(0, x - 10); split.style.setProperty('--pull', pull + 'px'); });
  for (const n of ['pointerup', 'pointercancel']) panel.addEventListener(n, () => { if (!from) return; const y = from[2]; from = null; split.classList.remove('pulled'); if (y) sheet(!(pull > 64)); });
  const home = () => { const to = $('.win .to'), what = $('.cmp .what'); if (T.matches) $('.under').prepend(to); else $('.tool').append(to); if (K.tall.matches || K.lying.matches) $('.cmp > .lede').after(what); else $('.tool').prepend(what); sheet(open); }; for (const m of [K.tall, K.lying]) m.addEventListener('change', home); T.addEventListener('change', () => { home(); fill(); turn(first); }); addEventListener('resize', () => { turn(first); follow(); });

  /* three questions, closed. Each opens in its place and leaves the others alone, so that nothing moves under the finger */
  const qa = $('.qa');
  qa.innerHTML = [2, 4, 1].map((n) => `<div class="q"><h3><button type="button" id="q${n}" aria-controls="a${n}"><span data-t="q${n}"></span><i aria-hidden="true"></i></button></h3><div class="a" id="a${n}" role="region" aria-labelledby="q${n}"><div><p data-t="a${n}"></p></div></div></div>`).join('');
  const parcel = $('.parcel'); let bring = 0; // the parcel keeps its size when an answer opens, and an answer that opens under the screen is brought into it
  const says = $('.says'), asks = $('.ask'), stay = (y) => { // beside the parcel the words are centred: they keep their top while an answer is open, so that no question leaves the pointer
    asks.style.alignContent = asks.style.paddingTop = says.style.alignSelf = says.style.marginTop = ''; if (!y || getComputedStyle(says).display === 'contents') return;
    const a = $('.wrap', asks).offsetTop, b = says.offsetTop - $('.wrap', asks).offsetTop; asks.style.alignContent = says.style.alignSelf = 'start'; asks.style.paddingTop = a + 'px'; says.style.marginTop = b + 'px';
  }; addEventListener('resize', () => stay(false));
  for (const q of $$('.q', qa)) { const show = (y) => { q.classList.toggle('on', y); $('button', q).setAttribute('aria-expanded', String(y)); $('.a', q).inert = !y; }; $('button', q).addEventListener('click', () => { const y = !q.classList.contains('on'); if (!$('.q.on', qa)) stay(true); if (parcel.offsetParent && getComputedStyle(parcel).flexGrow !== '0' && !$('.q.on', qa)) parcel.style.flex = `0 0 ${parcel.offsetHeight}px`; show(y); clearTimeout(bring); bring = setTimeout(() => { if (!$('.q.on', qa)) { parcel.style.flex = ''; stay(false); } const low = q.getBoundingClientRect().bottom + 16 - innerHeight; if (y && low > 0) scrollBy({ top: low, behavior: K.calm.matches ? 'instant' : 'smooth' }); }, 380); }); show(false); }

  const sort = K.bar($('.sort'), () => S.sort, (v) => K.set({ sort: v })), offer = K.sheet(panel), alert = K.watch($('#alert'));
  $('.back').addEventListener('click', () => sheet(false, true));
  K.on((w) => {
    const next = () => { fill(); if (w.includes('to')) turn(0); follow(); }; if (w.includes('to')) swap(next); else if (w.some((x) => x !== 'sort')) next(); again();
    if (w.includes('to')) sheet(false); if (w.includes('sort')) sort(); if (w.includes('sort') || w.includes('lang')) title();
  });
  K.say(); fill(); sort(true); offer(); alert(); K.say(); title(); home(); turn(0); K.stage.lamp(); K.stage.measure(); addEventListener('resize', title); document.fonts?.ready.then(title);
  document.documentElement.classList.add('ready');
  /* the large pictures below are read and decoded one by one while nothing moves, so that none arrives during a scroll */
  addEventListener('load', async () => { for (const i of $$('img[loading=lazy]')) { await new Promise((r) => (window.requestIdleCallback || setTimeout)(r, { timeout: 1500 })); i.loading = 'eager'; await i.decode().catch(() => {}); } });
})();
