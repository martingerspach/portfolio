/* Line 3, safety glasses, on the morning pair 0417 was pulled. One record for the whole page: what each pair reads, why, and what the press did next.
   Figures come from the stress field itself, read under the spot where each fault shows. A load says how much of each field is in the plastic: [cooling, ejector, bending, flow in the lenses]. */
export const SPOT = [-9.3, -13.3, 2.3], MPA = 560 / 4.6 / 84;                         // MPa for one order, 4.6 mm of polycarbonate
/* at: where the fault is read. x, y, w: how the station frames it. walk: the way from the spot to unstressed plastic. load: the fault, c times */
export const KIND = {
  pin: { at: SPOT, x: -7, y: -5, w: 58, walk: [-.866, .5], load: c => [1, c, 0, 1] }, bend: { at: [.6, -10.6], x: 0, y: -4, w: 66, walk: [-.42, .91], load: c => [1, 0, c, 1] },
  hot: { at: [-35.3, -18.9], x: -44, y: -3, w: 74, walk: [-.42, .91], load: c => [c, 0, 0, c * .7] }, early: { at: SPOT, x: -30, y: 3, w: 104, walk: [-.866, .5], load: c => [2.9, c, 0, 2.2] }
};
const PULL = { 420: ['bend', 5.2], 427: ['hot', 4.9], 434: ['pin', 5.3], 441: ['bend', 5], 447: ['hot', 5.1] };
/* the ten pairs pulled since six o'clock: one every forty or so, the rate the price speaks of (5 in 200) */
const PAST = { 12: ['early', 4.1], 47: ['hot', 4.4], 96: ['bend', 4.2], 131: ['pin', 4.6], 168: ['early', 4.8], 207: ['hot', 4.3], 259: ['bend', 4.9], 304: ['early', 5.4], 351: ['hot', 4.7], 396: ['pin', 5.1] }, NAMES = ['early', 'hot', 'bend', 'pin'];
/* no two pairs leave a mould quite alike: a cavity a little hotter, one that fills faster, one that opens a touch askew. All of them well under any limit the slider can set */
const CAVITY = [[.98, .03, 0, 1], [1.2, .02, .04, .72], [.82, 0, .09, 1.45], [1.1, .09, 0, 1.15]];
export const START = 417, BEAT = 3, LAG = 5, COOL = 12, ADD = 2, TOP = 6.5, LOW = 2;
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
let comma = false; export const french = v => { comma = v; };
export const no = n => String(n).padStart(4, '0'), num = v => comma ? v.toFixed(1).replace('.', ',') : v.toFixed(1);
export const time = n => { const s = Math.floor(n * BEAT + 1e-6); return `06:${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

export class Line {
  constructor(lab, piece) { this.read = (kind, load) => lab.at(piece, ...KIND[kind].at.slice(0, 2), load) * MPA; this.memo = {}; this.limit = 4; this.fix = null; }
  get end() { return this.fix === null ? START + 1 : this.fix + LAG + 14; }           // the incident is one pair and the one behind it. Time added to the cooling brings new parts
  get cooling() { return COOL + (this.fix === null ? 0 : ADD); }
  fresh(n) { return this.fix !== null && n >= this.fix + LAG; }                       // parts already in the mould keep the old setting
  ease(n) { return this.fresh(n) ? 1 - .5 * (1 - Math.exp(-(n - this.fix - LAG + 1) / 3.2)) : 1; }      // the mould takes a dozen parts to settle: the stress goes down little by little, to a half
  share(kind, m) { let a = 0, b = 5; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; this.read(kind, KIND[kind].load(c)) < m ? a = c : b = c; } return KIND[kind].load(a); }
  part(n) {
    return this.memo[n] ||= (() => {
      const slight = n < 412 && rnd(n + 5) > .93, [kind, m] = n === START ? ['pin', 6] : PULL[n] || PAST[n] || (slight ? [NAMES[Math.floor(rnd(n + 3) * 4)], 2.1 + 1.8 * rnd(n + 7)] : [null, 0]), g = this.ease(n), q = .95 + .1 * rnd(n);
      const load = (n === START ? [1, 1, 0, 1] : kind ? this.share(kind, m) : CAVITY[(n + Math.floor(n / 7)) % 4].map(c => c * q)).map(c => c * g); return { n, load, kind, fresh: this.fresh(n), mpa: +this.read(kind || 'hot', load).toFixed(1) };
    })();
  }
  over(n) { return this.part(n).mpa > this.limit; }
  pulled(to) { const r = []; for (let i = 1; i <= to; i++) if (this.over(i)) r.push(i); return r; }
  cure(n) { if (this.fix !== null) return; this.fix = n; this.clean(n + LAG); }
  uncure() { this.fix = null; this.clean(START + 1); }
  clean(from) { for (const k in this.memo) if (+k >= from) delete this.memo[k]; }
}
