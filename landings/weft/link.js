/* Weft · link.js
   What ties the parts of a job together: straight one-pixel lines, drawn only from one part to the next. Each one is a
   box scaled by the compositor, so a frame costs nothing. One number drives them all, P: every leg shows the share P has
   reached. P follows its goal on a critically damped spring: a pull can be changed or stopped at any time, never bounces.
   A leg without a box is a rest in the story: it takes its time and draws nothing. */
(() => {
  'use strict';
  class Link {
    constructor(host) {
      this.host = host; this.legs = []; this.P = 0; this.V = 0; this.goal = 0; this.max = 900; this.cap = 80; this.w = 9;
      this.waits = []; this.raf = 0; this.t = 0; this.held = false; this.els = new Map();
    }
    /* legs: {id, len (what it counts for in the story), gap (a rest before it), box: {x, y, w, h}, or none} */
    route(legs) {
      const had = this.legs.length, where = had && this.locate(this.P), goal = had && this.locate(this.goal), waits = had ? this.waits.map(([P]) => this.locate(P)) : [];
      let s = 0;
      this.legs = legs.map((l) => { const from = s + (l.gap || 0); s = from + l.len; return { ...l, from, to: s }; });
      this.els.forEach((el, id) => { if (!this.leg(id)?.box) { el.remove(); this.els.delete(id); } });
      this.legs.forEach((l) => {
        if (!l.box) return;
        let el = this.els.get(l.id);
        if (!el) { el = document.createElement('i'); el.className = `tie tie--${l.id}`; el.append(document.createElement('i')); this.els.set(l.id, el); this.host.append(el); }
        el.classList.toggle('is-down', l.box.h > l.box.w);
        Object.assign(el.style, { left: `${l.box.x}px`, top: `${l.box.y}px`, width: `${l.box.w}px`, height: `${l.box.h}px` });
      });
      if (had) { this.P = this.at(...where); this.goal = this.at(...goal); waits.forEach((w, i) => { this.waits[i][0] = this.at(...w); }); }
      this.draw();
    }
    leg(id) { return this.legs.find((l) => l.id === id); }
    at(id, f = 1) { const l = this.leg(id) || this.legs[this.legs.length - 1]; return l ? l.from + (l.to - l.from) * f : 0; }
    locate(P) {
      let k = this.legs[0];
      for (const l of this.legs) if (l.from <= P + .01) k = l;
      return [k.id, Math.max(0, Math.min(1, (P - k.from) / (k.to - k.from)))];
    }
    /* the goal can move ahead while the line runs: it only slows down where it has to stop */
    pull(P, max = 900) {
      this.goal = P; this.max = max; if (this.w > 9) { this.w = 9; this.cap = 80; }
      this.wake();
      return this.reach(P - 6);
    }
    reach(P) { return this.still || this.P >= P ? Promise.resolve() : new Promise((go) => { this.waits.push([P, go]); }); }
    // taken back in one go, however far it went
    back(P) { if (P < this.P) { this.V = 0; this.waits = []; this.w = 15; this.goal = P; this.max = this.cap = 1e4; this.wake(); } }
    set(P) { this.P = this.goal = P; this.V = 0; this.waits = []; this.draw(); }
    hold(v) { this.held = v; if (!v) this.wake(); }
    wake() { if (!this.raf && !this.held) { this.t = 0; this.raf = requestAnimationFrame((n) => this.frame(n)); } }
    frame(now) {
      this.raf = 0;
      if (this.held) return;
      const dt = this.t ? Math.min(.034, (now - this.t) / 1000) : 1 / 120; this.t = now;
      this.cap += (this.max - this.cap) * (1 - Math.exp(-dt / .14));       // the speed limit rises gently: no jerk at the start
      for (let i = 0; i < 2; i++) {      // two half steps: stiff enough to stay exact at 60 Hz
        const h = dt / 2, w = this.w;
        this.V += (w * w * (this.goal - this.P) - 2 * w * this.V) * h;
        this.V = Math.max(-this.cap, Math.min(this.cap, this.V));
        this.P += this.V * h;
      }
      this.waits = this.waits.filter(([P, go]) => { if (this.P >= P) { go(); return false; } return true; });
      const rest = Math.abs(this.goal - this.P) < .15 && Math.abs(this.V) < 2;
      if (rest) { this.P = this.goal; this.V = 0; this.cap = 80; }
      this.draw();
      if (!rest) this.raf = requestAnimationFrame((n) => this.frame(n));
    }
    draw() {
      for (const l of this.legs) {
        const el = l.box && this.els.get(l.id);
        if (!el) continue;
        const f = Math.max(0, Math.min(1, (this.P - l.from) / l.len)), v = f < .03 ? 0 : f;
        if (el._v === v) continue;
        el._v = v; el.style.transform = l.box.h > l.box.w ? `scaleY(${v})` : `scaleX(${v})`;
        el.classList.toggle('is-done', v === 1);
      }
    }
  }
  window.Link = Link;
})();
