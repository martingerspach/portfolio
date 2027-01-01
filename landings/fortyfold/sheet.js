/* The sheet of the offer: its price line by line, its delivery time, then the recap of the order. And the alert of the last screen. */
(() => {
  const K = window.Core, { $, $$, t, P } = K;

  /* the only thing that is sold: a price, an address, a button. What was typed stays when the language or the country changes; a price is brought to the new currency, always from the one that was typed */
  K.watch = (host) => {
    host.innerHTML = `<div class="wish"><p class="lede"><span data-t="al.what"></span> <span class="vow" data-t="al.vow"></span></p>
      <form novalidate>
        <div class="cell c-price"><label class="box-in"><span data-t="al.price"></span><input id="al-price" type="text" inputmode="decimal" autocomplete="off" aria-describedby="al-price-n al-proof"></label><p class="note" id="al-price-n"></p></div>
        <p class="proof" id="al-proof"></p>
        <div class="cell c-mail"><label class="box-in"><span data-t="al.mail"></span><input id="al-mail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" aria-describedby="al-mail-n"></label><p class="note" id="al-mail-n"></p></div>
        <div class="cell c-go"><button type="submit" class="btn btn-1"></button><p class="fee" data-t="al.fee"></p></div>
      </form></div>
      <div class="done"><p class="d-set" tabindex="-1"></p><p class="d-demo"></p><button type="button" class="btn btn-2" data-t="al.change"></button></div><p class="sr" role="status"></p>`;
    const E = (s) => $(s, host), price = E('#al-price'), mail = E('#al-mail'), send = E('.c-go .btn'), done = E('.done'), wish = E('.wish'), live = E('.sr'), F = {}; let set = false, wait = 0, typed = null; // typed: the price as it was written, and its currency
    const NOTE = { price: () => t('al.eg', K.facts()), mail: () => '' };
    const worth = () => K.read(price.value), text = (n) => (n % 1 ? K.money(n) : K.round(n));
    const fault = { price: () => { const n = worth(), f = K.facts(); return !(n >= 0) ? t('al.e.none', f) : !n ? t('al.e.zero', f) : n >= f.nowExact ? t('al.e.now', f) : ''; }, mail: () => { const v = mail.value.trim(); return !v ? t('al.m.none') : !v.includes('@') ? t('al.m.at') : !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v) ? t('al.m.end') : ''; } };
    function note(k) { const e = E(`#al-${k}-n`), inp = k === 'price' ? price : mail, bad = F[k] ? fault[k]() : ''; if (!bad) F[k] = false; e.classList.toggle('is-bad', !!bad); inp.setAttribute('aria-invalid', String(!!bad)); e.textContent = bad || NOTE[k](); E('form').classList.toggle('no-' + k, !!bad); }
    function draw() {
      const now = K.facts(); note('price'); note('mail'); E('.proof').textContent = t(now.ago ? 'al.proof' : 'al.proof.now', now); send.textContent = t(wait ? 'al.wait' : 'al.go'); if (wait) send.setAttribute('aria-disabled', 'true'); else send.removeAttribute('aria-disabled');
      if (set && fault.price()) { set = false; F.price = true; note('price'); } // in the new country a shop is already below it
      host.classList.toggle('set', set); wish.inert = set; done.inert = !set; if (set) { const v = { ...K.facts(), want: text(worth()), mail: mail.value.trim() }; E('.d-set').textContent = t('al.set', v); E('.d-demo').textContent = t('al.demo', v); }
    }
    for (const [k, inp] of [['price', price], ['mail', mail]]) inp.addEventListener('input', () => { if (k === 'price') typed = null; if (F[k]) { F[k] = false; note(k); } });
    E('form').addEventListener('submit', (e) => {
      e.preventDefault(); if (wait) return; F.price = F.mail = true; draw(); const bad = F.price ? price : F.mail ? mail : null; if (bad) { live.textContent = [F.price && fault.price(), F.mail && fault.mail()].filter(Boolean).join(' '); return bad.focus(); }
      wait = setTimeout(() => { wait = 0; set = true; draw(); live.textContent = ''; E('.d-set').focus({ preventScroll: true }); }, 500); draw();
    });
    E('.done .btn').addEventListener('click', () => { set = false; draw(); price.focus({ preventScroll: true }); price.select(); });
    let cur = K.dest().cur; K.on((w) => {
      if (w.includes('to') && K.dest().cur !== cur) { const n = worth(); if (n > 0) { typed ??= [n, cur, price.value]; const back = typed[1] === K.dest().cur; price.value = back ? typed[2] : String(Math.round(P.convert(typed[0], typed[1], K.dest().cur))); } cur = K.dest().cur; }
      if (w.includes('to') || w.includes('lang')) draw();
    });
    return draw;
  };

  K.sheet = (root) => {
    root.innerHTML = `
      <div class="sh-top"><button type="button" class="back" data-t-attr="aria-label:list.back"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M9 1.5L3.5 7 9 12.5"/></svg></button>
        <h3 class="sh-city"></h3><p class="sh-days"></p><h3 class="go-h" tabindex="-1" data-t="go.h"></h3></div>
      <div class="sh-pans">
        <div class="pan" id="pan-sum"><svg class="climb" aria-hidden="true"><path/></svg><dl class="lines sum"></dl></div>
        <div class="pan" id="pan-all"><dl class="lines all"></dl></div>
        <div class="pan" id="pan-go"><dl class="lines recap"></dl></div>
      </div>
      <div class="sh-foot"><button type="button" class="sh-more" aria-controls="pan-all"></button><p class="sh-say sr" role="status"></p><p class="sh-sum"></p><button type="button" class="btn btn-1 sh-go"></button></div>`;
    const E = (s) => $(s, root); let going = false, all = false; // going: the offer has been asked for; all: every line of the sum instead of three
    const lines = (dl, L) => { dl.innerHTML = L.map(([a, b, k = '']) => `<div class="${k}"><dt>${a}</dt><dd>${b}</dd></div>`).join(''); };
    function show() {
      const now = going ? 'go' : all ? 'all' : 'sum'; for (const p of ['sum', 'all', 'go']) { const y = p === now, e = E('#pan-' + p); e.classList.toggle('on', y); e.inert = !y; }
      root.classList.toggle('going', going); root.dataset.now = now; const m = E('.sh-more'); m.disabled = K.picked().home; m.textContent = t(all ? 'less' : 'more'); m.setAttribute('aria-expanded', String(all));
    }
    /* the amount reached so far, as one line that goes up from step to step: the goods, the shipping, the VAT */
    function climb(q) {
      const svg = E('.climb'), H = E('.sum').offsetHeight, W = svg.clientWidth; if (!H || !W) return;
      const at = K.steps(q), lo = at[0], hi = at[2], pad = Math.round(Math.min(26, H * .16)), Y = (v) => Math.round(hi === lo ? H / 2 : H - pad - (v - lo) / (hi - lo) * (H - 2 * pad)), X = [0, Math.round(W / 3), Math.round(W * 2 / 3), Math.round(W)], y = at.map(Y), bar = (x, t2, r, b) => `M${x} ${t2}H${r}V${b}H${x}z`;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); $('path', svg).setAttribute('d', [0, 1, 2].map((i) => bar(Math.max(0, X[i] - 1), y[i] - 1, Math.min(X[3], X[i + 1] + 1), y[i] + 1) + (i ? bar(X[i] - 1, Math.min(y[i - 1], y[i]) - 1, X[i] + 1, Math.max(y[i - 1], y[i]) + 1) : '')).join('')); // two whole pixels, filled: a stroked line asks the graphics card for a program of its own, in the middle of a scroll
    }
    /* see the offer: a short order takes the place of the sum, the button leads back */
    function go(y) { if (going === y) return; going = y; const b = E('.sh-go'); b.textContent = t(y ? 'go.back' : 'go'); b.classList.toggle('btn-1', !y); b.classList.toggle('btn-2', y); show(); if (y) E('.go-h').focus({ preventScroll: true }); }
    function offer(why) {
      const q = K.picked(), one = K.city(q.offer) === K.country(q.offer), c = E('.sh-city'), n = document.createElement('span'), lying = K.lying.matches; go(false); if (q.home) all = false; E('.sh-go').textContent = t('go');
      /* on a telephone on its side the list has no room: the name of the shop opens it */
      const b = lying ? document.createElement('button') : c; n.textContent = one ? '' : `, ${K.country(q.offer)}`; if (lying) { b.type = 'button'; b.className = 'sh-shop'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', `${K.city(q.offer)}. ${t('every')}`); b.addEventListener('click', () => K.book()); } b.replaceChildren(K.city(q.offer), n); if (lying) c.replaceChildren(b);
      E('.sh-say').textContent = K.verdict(q); E('.sh-days').textContent = K.days(q); lines(E('.sum'), K.sum(q)); lines(E('.all'), K.lines(q)); lines(E('.recap'), K.recap(q)); E('.sh-sum').textContent = K.money(q.total); climb(q); show();
      if (why && !K.calm.matches) [c, E('.sh-days'), E('.sum'), E('.climb'), E('.all'), E('.sh-sum')].forEach((e) => e.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.3,.7,.1,1)' }));
    }
    E('.sh-go').addEventListener('click', () => go(!going)); E('.sh-more').addEventListener('click', () => { all = !all; show(); }); // every line of the sum takes the place of the three
    new ResizeObserver(() => climb(K.picked())).observe(E('.sum')); K.lying.addEventListener('change', () => offer());
    K.on((w) => { if (w.includes('to') || w.includes('lang')) offer('to'); else if (w.includes('pick')) offer('pick'); });
    return () => offer();
  };
})();
