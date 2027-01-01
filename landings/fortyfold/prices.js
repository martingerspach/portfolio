/* Example product, example prices, example exchange rates: all invented.
   Real figures: RULES (the country of delivery) and the "tax" of each offer (the country of the shop), written by
   tools/offers.py with their sources. tax null: a local tax exists but no single rate is refunded, so none is taken off. */
(function (root) {
  /* <offers> */
  const FX = {"EUR": 1, "JPY": 160, "PLN": 4.3, "KRW": 1600, "USD": 1.1, "MYR": 4.9, "SGD": 1.45, "CAD": 1.55, "AUD": 1.7, "GBP": 0.86, "NZD": 1.85, "THB": 38, "ISK": 143, "MAD": 10.7, "COP": 4500, "PHP": 64, "AED": 4.0, "TRY": 46, "MXN": 21, "BRL": 6.2, "CLP": 1050, "ZAR": 20, "CHF": 0.94, "DKK": 7.46, "SEK": 11.2, "NOK": 11.8, "CZK": 25, "HUF": 395, "RON": 5.0};
  const OFFERS = [
    {"id": "jp", "pair": 2, "city": "Osaka", "country": "Japan", "cur": "JPY", "zone": "AS", "lang": "Japanese, English", "shelf": 41360, "tax": 0.1},
    {"id": "pl", "pair": 6, "city": "Kraków", "country": "Poland", "cur": "PLN", "zone": "EU", "lang": "Polish, English", "shelf": 1312, "tax": 0.23},
    {"id": "kr", "pair": 3, "city": "Busan", "country": "South Korea", "cur": "KRW", "zone": "AS", "lang": "Korean, English", "shelf": 420600, "tax": 0.1},
    {"id": "us", "pair": 8, "city": "Portland", "country": "United States", "cur": "USD", "zone": "NA", "lang": "English, Spanish", "shelf": 341, "tax": 0.0},
    {"id": "my", "pair": 4, "city": "Penang", "country": "Malaysia", "cur": "MYR", "zone": "AS", "lang": "English, Malay", "shelf": 1500, "tax": null},
    {"id": "sg", "pair": 5, "city": "Singapore", "country": "Singapore", "cur": "SGD", "zone": "AS", "lang": "English, Chinese", "shelf": 444, "tax": 0.09},
    {"id": "fr", "pair": 35, "city": "Lyon", "country": "France", "cur": "EUR", "zone": "EU", "lang": "French, English", "shelf": 379, "tax": 0.2},
    {"id": "de", "pair": 25, "city": "Hamburg", "country": "Germany", "cur": "EUR", "zone": "EU", "lang": "German, English", "shelf": 365, "tax": 0.19},
    {"id": "uk", "pair": 26, "city": "Leeds", "country": "United Kingdom", "cur": "GBP", "zone": "UK", "lang": "English", "shelf": 315, "tax": 0.2},
    {"id": "ca", "pair": 10, "city": "Toronto", "country": "Canada", "cur": "CAD", "zone": "NA", "lang": "English, French", "shelf": 492, "tax": 0.13},
    {"id": "au", "pair": 9, "city": "Melbourne", "country": "Australia", "cur": "AUD", "zone": "OC", "lang": "English", "shelf": 539, "tax": 0.1},
    {"id": "es", "pair": 21, "city": "Valencia", "country": "Spain", "cur": "EUR", "zone": "EU", "lang": "Spanish, English", "shelf": 359, "tax": 0.21},
    {"id": "it", "pair": 29, "city": "Turin", "country": "Italy", "cur": "EUR", "zone": "EU", "lang": "Italian, English", "shelf": 370, "tax": 0.22},
    {"id": "pt", "pair": 27, "city": "Porto", "country": "Portugal", "cur": "EUR", "zone": "EU", "lang": "Portuguese, English", "shelf": 369, "tax": 0.23},
    {"id": "nl", "pair": 19, "city": "Utrecht", "country": "Netherlands", "cur": "EUR", "zone": "EU", "lang": "Dutch, English", "shelf": 358, "tax": 0.21},
    {"id": "be", "pair": 24, "city": "Ghent", "country": "Belgium", "cur": "EUR", "zone": "EU", "lang": "Dutch, French", "shelf": 365, "tax": 0.21},
    {"id": "at", "pair": 23, "city": "Graz", "country": "Austria", "cur": "EUR", "zone": "EU", "lang": "German, English", "shelf": 365, "tax": 0.2},
    {"id": "ie", "pair": 34, "city": "Cork", "country": "Ireland", "cur": "EUR", "zone": "EU", "lang": "English", "shelf": 376, "tax": 0.23},
    {"id": "fi", "pair": 36, "city": "Tampere", "country": "Finland", "cur": "EUR", "zone": "EU", "lang": "Finnish, Swedish", "shelf": 383, "tax": 0.255},
    {"id": "dk", "pair": 38, "city": "Aarhus", "country": "Denmark", "cur": "DKK", "zone": "EU", "lang": "Danish, English", "shelf": 2891, "tax": 0.25},
    {"id": "se", "pair": 33, "city": "Malmö", "country": "Sweden", "cur": "SEK", "zone": "EU", "lang": "Swedish, English", "shelf": 4186, "tax": 0.25},
    {"id": "cz", "pair": 16, "city": "Brno", "country": "Czechia", "cur": "CZK", "zone": "EU", "lang": "Czech, English", "shelf": 8500, "tax": 0.21},
    {"id": "hu", "pair": 20, "city": "Budapest", "country": "Hungary", "cur": "HUF", "zone": "EU", "lang": "Hungarian, English", "shelf": 141700, "tax": 0.27},
    {"id": "ro", "pair": 14, "city": "Cluj", "country": "Romania", "cur": "RON", "zone": "EU", "lang": "Romanian, English", "shelf": 1688, "tax": 0.21},
    {"id": "gr", "pair": 32, "city": "Thessaloniki", "country": "Greece", "cur": "EUR", "zone": "EU", "lang": "Greek, English", "shelf": 373, "tax": 0.24},
    {"id": "ee", "pair": 28, "city": "Tallinn", "country": "Estonia", "cur": "EUR", "zone": "EU", "lang": "Estonian, English", "shelf": 370, "tax": 0.24},
    {"id": "ch", "pair": 18, "city": "Basel", "country": "Switzerland", "cur": "CHF", "zone": "EF", "lang": "German, French, Italian", "shelf": 324, "tax": 0.081},
    {"id": "no", "pair": 39, "city": "Bergen", "country": "Norway", "cur": "NOK", "zone": "EF", "lang": "Norwegian, English", "shelf": 4646, "tax": 0.25},
    {"id": "tr", "pair": 30, "city": "Istanbul", "country": "Turkey", "cur": "TRY", "zone": "ME", "lang": "Turkish, English", "shelf": 17057, "tax": 0.2},
    {"id": "ae", "pair": 0, "city": "Dubai", "country": "UAE", "cur": "AED", "zone": "ME", "lang": "Arabic, English", "shelf": 941, "tax": 0.05},
    {"id": "is", "pair": 37, "city": "Akureyri", "country": "Iceland", "cur": "ISK", "zone": "EF", "lang": "Icelandic, English", "shelf": 55320, "tax": 0.24},
    {"id": "th", "pair": 1, "city": "Chiang Mai", "country": "Thailand", "cur": "THB", "zone": "AS", "lang": "Thai, English", "shelf": 9470, "tax": 0.07},
    {"id": "ma", "pair": 11, "city": "Marrakesh", "country": "Morocco", "cur": "MAD", "zone": "AF", "lang": "French, Arabic", "shelf": 3480, "tax": 0.2},
    {"id": "co", "pair": 15, "city": "Medellín", "country": "Colombia", "cur": "COP", "zone": "LA", "lang": "Spanish, English", "shelf": 1520000, "tax": 0.19},
    {"id": "ph", "pair": 7, "city": "Cebu", "country": "Philippines", "cur": "PHP", "zone": "AS", "lang": "English", "shelf": 19780, "tax": 0.12},
    {"id": "nz", "pair": 13, "city": "Wellington", "country": "New Zealand", "cur": "NZD", "zone": "OC", "lang": "English", "shelf": 619, "tax": 0.15},
    {"id": "mx", "pair": 12, "city": "Puebla", "country": "Mexico", "cur": "MXN", "zone": "NA", "lang": "Spanish, English", "shelf": 6894, "tax": 0.16},
    {"id": "br", "pair": 31, "city": "Curitiba", "country": "Brazil", "cur": "BRL", "zone": "LA", "lang": "Portuguese", "shelf": 1960, "tax": null},
    {"id": "cl", "pair": 22, "city": "Valparaíso", "country": "Chile", "cur": "CLP", "zone": "LA", "lang": "Spanish", "shelf": 382300, "tax": 0.19},
    {"id": "za", "pair": 17, "city": "Cape Town", "country": "South Africa", "cur": "ZAR", "zone": "AF", "lang": "English", "shelf": 6854, "tax": 0.15},
  ];
  /* </offers> */

  /* Only the three destinations whose rules are fully confirmed. */
  const DESTS = [
    { id: 'fr', city: 'Lyon', country: 'France', adj: 'French', cur: 'EUR' },
    { id: 'de', city: 'Hamburg', country: 'Germany', adj: 'German', cur: 'EUR' },
    { id: 'uk', city: 'Leeds', country: 'United Kingdom', adj: 'UK', cur: 'GBP' },
  ];

  /* The only real figures of the page. Source: workstreams/work-trio/veille/1b-regles-confirmees.md, read 2026-12-29.
     vat    France 20 %, Germany 19 %, United Kingdom 20 % (VATCalc, secondary source)
     duty   0 % on headphones, code 8518 30, from any country (EU tariff and trade-tariff.service.gov.uk)
     fee    EU handling fee, 2 euros per item from outside the EU since 2026-11-01, no threshold (Revenue, Ireland);
            it is part of the value on which the VAT is counted (Spanish tax office, 2026-10-09)
     over   the calculation holds above this value only; below it other small parcel rules apply */
  const RULES = {
    fr: { vat: .20, duty: 0, fee: 2, over: 150, src: '1b' },
    de: { vat: .19, duty: 0, fee: 2, over: 150, src: '1b' },
    uk: { vat: .20, duty: 0, fee: 0, over: 135, src: '1b' },
  };

  /* example shipping in euros, by zone of the seller and of the buyer, then the lanes that differ.
     From outside the union of the buyer it includes what the carrier asks for clearance (French customs: it exists and it varies). */
  const SHIP = { EU: { EU: 14.9, UK: 21 }, UK: { EU: 21, UK: 5 }, EF: { EU: 22, UK: 24 }, NA: { EU: 34, UK: 32 }, AS: { EU: 26, UK: 27 }, OC: { EU: 42, UK: 40 }, ME: { EU: 41, UK: 43 }, LA: { EU: 41, UK: 43 }, AF: { EU: 36, UK: 34 } };
  const LANE = { 'jp>fr': 23, 'jp>de': 23, 'jp>uk': 31, 'pl>de': 5.9, 'kr>uk': 19.5, 'ae>fr': 46, 'ae>de': 46, 'ae>uk': 48, 'th>fr': 36, 'th>de': 36, 'th>uk': 37 };

  const byId = (id) => OFFERS.find((o) => o.id === id), zone = (d) => byId(d.id).zone;
  const cents = (v) => Math.round(v * 100) / 100;
  const convert = (v, a, b) => v / FX[a] * FX[b];
  const lang = () => root.FF_COPY?.locale || 'en';
  /* the one place where a price is written, for the whole site. Six currencies have no cents, the others never more than two. The buyer's currency has its sign, the others their code (the faces hold no won and no baht); dec 'auto' leaves out the cents of a whole price */
  const NOCENTS = ['JPY', 'KRW', 'COP', 'ISK', 'CLP', 'HUF'], SIGN = ['EUR', 'GBP', 'JPY', 'USD'], NF = {};
  const money = (v, cur, dec = 2, code = !SIGN.includes(cur)) => {
    const n = NOCENTS.includes(cur) ? 0 : dec === 'auto' ? (Math.abs(v - Math.round(v)) < .005 ? 0 : 2) : dec, fr = lang() === 'fr', digits = { minimumFractionDigits: n, maximumFractionDigits: n };
    const s = (NF[[fr, code || cur, n]] ??= new Intl.NumberFormat(fr ? 'fr-FR' : 'en-GB', code ? digits : { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', ...digits })).format(v).replace(/\u202f/g, '\u00a0'); return !code ? s : fr ? `${s}\u00a0${cur}` : `${cur}\u00a0${s}`;
  };
  const pct = (r) => new Intl.NumberFormat(lang(), { style: 'percent', maximumFractionDigits: 2 }).format(r);

  /* Price at your door, in the buyer's currency, to the cent.
     shelf (the sticker, local tax included) - local tax taken off at export = goods
     goods + shipping + duty + fee, then VAT of the country of delivery on all four.
     Between two EU countries there is no customs; the VAT is still that of the country of delivery. At home nothing changes. */
  function quote(o, d) {
    const r = RULES[d.id], home = o.id === d.id, union = !home && o.zone === 'EU' && zone(d) === 'EU', imported = !home && !union;
    const shelf = cents(convert(o.shelf, o.cur, d.cur)), off = home || !o.tax ? 0 : cents(shelf * o.tax / (1 + o.tax)), goods = cents(shelf - off);
    const ship = home ? 0 : cents(convert(LANE[o.id + '>' + d.id] ?? SHIP[o.zone][zone(d)], 'EUR', d.cur));
    if (imported && goods <= r.over) throw new Error('small parcel rules apply: ' + o.id + ' to ' + d.id);
    const duty = imported ? cents((goods + ship) * r.duty) : 0, fee = imported ? r.fee : 0;
    const vat = home ? 0 : cents((goods + ship + duty + fee) * r.vat);
    return { offer: o, dest: d, sticker: o.shelf, shelf, off, goods, ship, duty, fee, vat, total: cents(goods + ship + duty + fee + vat), home, union, imported,
      rate: r.vat, dutyRate: r.duty, days: home ? 1 : union ? 3 : 8 };
  }
  const quotes = (d) => OFFERS.map((o) => quote(o, d));
  const best = (d) => quotes(d).reduce((a, b) => (b.total < a.total ? b : a));
  const home = (d) => quote(byId(d.id), d);

  /* example: twenty six weeks of the best delivered price, then today. In steps of a third of a percent above today's price */
  const WEEKS = {
    fr: [58, 55, 57, 52, 52, 49, 47, 38, 31, 33, 24, 13, 4, -6, -13, -13, -9, -4, -6, 1, 5, 2, 6, 4, 5, 2],
    de: [46, 48, 48, 41, 43, 38, 35, 36, 29, 31, 24, 25, 19, 21, 14, 15, 9, 11, 6, 7, 3, 4, 1, 1, 0, 0],
    uk: [40, 37, 38, 33, 27, 29, 21, 14, 16, 8, 3, -5, -9, -9, -4, 1, -1, 6, 9, 7, 12, 8, 5, 6, 2, 3],
  };
  function alert(d) {
    const b = best(d), now = b.total, y = [...WEEKS[d.id].map((w) => now + w * now * .0032), now], low = Math.min(...y), at = y.lastIndexOf(low);
    return { y, now, low, at, ago: y.length - 1 - at, target: Math.round((now * .965) / 5) * 5, best: b };
  }

  /* plug and mains voltage by country: World Standards, plug and voltage by country, read 2026-12-29. Only these eleven are used.
     E and F share one plug (CEE 7/7), so France, Germany, Poland and Spain accept each other's. */
  const PLUG = { eu: { volts: 230, in: { fr: 'E', de: 'F', pl: 'E', es: 'F' } }, uk: { volts: 230, in: { uk: 'G', ie: 'G', sg: 'G', my: 'G' } }, us: { volts: 120, in: { us: 'B', ca: 'B' } }, jp: { volts: 100, in: { jp: 'A' } } };
  const plugOf = (id) => Object.keys(PLUG).find((k) => PLUG[k].in[id]);
  const socket = (id) => { const k = plugOf(id); return { plug: k, type: PLUG[k].in[id], volts: PLUG[k].volts }; };
  const fits = (seller, dest) => { const a = socket(seller), b = socket(dest); return a.volts !== b.volts ? 'volts' : a.plug === b.plug ? 'fits' : 'adapter'; };
  const sellers = OFFERS.filter((o) => plugOf(o.id));
  const bestFit = (d) => quotes(d).filter((q) => !q.home && plugOf(q.offer.id) && fits(q.offer.id, d.id) === 'fits').reduce((a, b) => (b.total < a.total ? b : a)).offer;

  root.FF = {
    dests: DESTS, offers: OFFERS, RULES, pct, quote, quotes, best, home, convert, money, alert,
    plugs: Object.keys(PLUG), socket, fits, sellers, bestFit,
    screen: 239, // example price on the console of the range picture, in euros
    range: ['lens', 'espresso', 'watch', 'console'],
    plans: [{ id: 'free', price: 0 }, { id: 'watch', price: 3 }],
  };
  if (typeof module !== 'undefined') module.exports = root.FF;
})(typeof window !== 'undefined' ? window : globalThis);
